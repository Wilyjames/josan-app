// ============================================================
//  L3b · 01.10.2026 — LA LECTURE COMPLÈTE DU POSTFACH, CALCULÉE UNE FOIS
//  (concept Postfach v1, §7 et §8).
//
//  POURQUOI CE FICHIER. Le §8 exige que « la file du Postfach et la file de
//  décision générale pointent sur cette même tâche ». Deux écrans la
//  montrent : le Leistungsnachweis-Postfach (`LnPostfach.jsx`) et la file du
//  cockpit (`GfCockpit.jsx`). S'ils composaient chacun leur monde, le premier
//  correctif les ferait diverger ; ils appellent donc TOUS LES DEUX
//  `postfachRechnen`, la même composition des mêmes fonctions pures :
//
//    plan ──► kaestenAusWochen ──► postfachLesen ─────────────┐
//    plan ──► schichtenAusWochen ──► erwartungenBilden ──► attentenAusPlan
//                                         ▲                    │
//              lnPostfachRepository.stand().erwartungen        ▼
//                                                 deckung (+ ausnahmen)
//                                                              │
//                                                  postfachQuellen ──► file
//
//  CE QUI LANCE : `LnPostfach.jsx` (à chaque lecture de ses trois requêtes)
//  et `useLnPostfachQuellen` (dans `GfCockpit.jsx`, sur la semaine ouverte).
//  CE QUI REÇOIT : la vue « Zu tun » (par `postfachAufgaben`), la vue
//  « Deckung », la clôture, et le monde de la file unique (`welt`).
//
//  TROIS ÉTATS, PARTOUT. `dokumente`, `lnState`, `weeks`, `stand` à `null` :
//  pas lus. La composition ne remplace jamais un manque par un vide : les
//  Zeiger de la couverture et les décisions du manager non lues rendent le
//  radar « nicht gemessen », pas une couverture amputée présentée comme
//  complète.
// ============================================================
import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { weekEinsaetze } from "../../lib/woche.js";
import { postfachLesen, attentenAusPlan, deckung, postfachQuellen } from "./postfach.js";
import { kaestenAusWochen } from "./postfachAdapter.js";
import { schichtenAusWochen, erwartungenBilden } from "./postfachRadar.js";
import { lnPostfachRepository, LN_POSTFACH_STAND_QK } from "./postfachRepository.js";
import { registerRepository, REGISTER_QK } from "../datencenter/registerRepository.js";
import { lnMenueQuellen } from "./menueQuellen.js";
import { dokumenteKoepfe, DOKUMENTE_KOEPFE_QK } from "../../lib/dokument/koepfe.js";
import { LN_ESKALATION_SCHWELLE } from "./managementRepository.js";

/** Les Zeiger du registre documentaire (K1), sous le préfixe du registre :
 *  une écriture du registre qui invalide son préfixe rafraîchit cette lecture. */
export const LN_ZEIGER_QK = [...REGISTER_QK, "zeiger"];

/** Le magasin du Postfach tel que `stand()` le rend, ou `null` quand il n'a
 *  pas été lu ou qu'il n'a pas cette forme. Une liste brute (l'ancienne
 *  lecture `list()`) n'est PAS un stand : on ne la devine pas. */
export function standAus(roh) {
  if (!roh || typeof roh !== "object" || Array.isArray(roh)) return null;
  if (!Array.isArray(roh.kwAbschluesse) || !Array.isArray(roh.erwartungen)
    || !Array.isArray(roh.ausnahmen) || !roh.prioritaeten || typeof roh.prioritaeten !== "object") return null;
  return roh;
}

/**
 *  `postfachRechnen({ dokumente, lnState, weeks, stand, zeiger, schichten, einsaetzeVon })`
 *
 *  `schichten` : `undefined` = les tirer du plan (`weeks`) ; un tableau = les
 *  lignes déjà tirées par l'appelant ; `null` = « pas lues ».
 *  `zeiger` : les Zeiger du registre (`null` = pas lus). « Un Zeiger non
 *  confirmé ne prouve aucune couverture » : `deckung` ne compte que ceux que
 *  `zeigerBeweisend` déclare probants, et montre les autres comme proposés.
 */
export function postfachRechnen({
  dokumente = null, lnState = null, weeks = null, stand = null, zeiger = null,
  schichten = undefined, einsaetzeVon = weekEinsaetze, varianteFuer = null,   // OF-1 (03.12) : le lecteur de la variante Büro (projektBuero.js#bueroVarianteLeser) ; null = aujourd'hui
} = {}) {
  const kaesten = kaestenAusWochen(weeks);
  const lesung = postfachLesen(varianteFuer ? { dokumente, klassisch: lnState, kaesten, weeks, varianteFuer } : { dokumente, klassisch: lnState, kaesten, weeks });   // R35 PF1 : le statut de la tafel, par sa fonction
  const zeilen = schichten !== undefined ? schichten : schichtenAusWochen(weeks, { einsaetzeVon });
  const st = standAus(stand);
  // Les décisions du manager NON LUES rendent le radar non mesuré : sans
  // elles, une attente confirmée à la main passerait pour « à confirmer ».
  const erw = st ? erwartungenBilden(zeilen, st.erwartungen) : null;
  const erwartungen = erw ? attentenAusPlan(erw.zeilen) : null;
  const deck = deckung(erwartungen, lesung.dossiers, { ausnahmen: st ? st.ausnahmen : null, zeiger });
  return { kaesten, lesung, schichten: zeilen, stand: st, erw, erwartungen, deck,
    zeigerGelesen: Array.isArray(zeiger),
    quellen: postfachQuellen(lesung, deck) };
}

/**
 *  LE CROCHET DU COCKPIT. Rend les six sources du Postfach pour le monde de
 *  la file unique, ou `undefined` pour chacune tant qu'une requête n'a pas
 *  répondu : `weltFuerKoordination` laisse alors la clé ABSENTE, et la file
 *  écrit « nicht gemessen ». Les deux requêtes sont celles de l'écran du
 *  Postfach (mêmes clés) : le cache de react-query les partage.
 */
// R3.4 · 28.10.2026 (perf boot) : `aktiv` false → rien n'est lu (le catalogue
// entier, 8 Mo au boot-bank), chaque source reste `undefined` (non mesurée).
export function useLnPostfachQuellen({ weeks = null, lnState = null, aktiv = true } = {}) {
  // R3.4 · 28.10.2026 (perf boot) : les TÊTES des fiches (koepfe.js) — ce que
  // ces sources lisent, sans le contenu (r34-ln-menue-koepfe).
  const dokQ = useQuery({ queryKey: DOKUMENTE_KOEPFE_QK, queryFn: () => dokumenteKoepfe(), enabled: aktiv });
  const standQ = useQuery({ queryKey: LN_POSTFACH_STAND_QK, queryFn: () => lnPostfachRepository.stand(), enabled: aktiv });
  const zeigerQ = useQuery({ queryKey: LN_ZEIGER_QK, queryFn: () => registerRepository.zeiger(), enabled: aktiv });
  return useMemo(() => {
    const leer = {
      lnScanOhneZuordnung: undefined, lnFreigabeOhneEmpfaenger: undefined,
      lnUnterschriftFehlt: undefined, lnRuecklaufZuPruefen: undefined,
      lnZuordnungAbweichung: undefined, lnLeistungOhneNachweis: undefined,
    };
    if (dokQ.data === undefined || standQ.data === undefined || lnState == null) return leer;
    const r = postfachRechnen({ dokumente: dokQ.data || [], lnState, weeks, stand: standQ.data,
      zeiger: Array.isArray(zeigerQ.data) ? zeigerQ.data : null });
    // Une source rendue `null` (pas mesurée) devient ABSENTE : la file a ainsi
    // une chance de lire la source de repli de sa règle (`lnFehlt`), au lieu
    // d'un « nicht gemessen » qui la masquerait.
    const out = {};
    for (const [k, v] of Object.entries(r.quellen)) out[k] = v === null ? undefined : v;
    return out;
  }, [dokQ.data, standQ.data, zeigerQ.data, lnState, weeks]);
}

/**
 *  01.10.2026 · CLAUSE 305 (mission MENU-305) : LE CROCHET DU MENU.
 *
 *  La coque (`App.jsx`, `menueWelt`) n'avait qu'une source du Leistungsnachweis
 *  sur neuf. Ce crochet lui rend les huit autres, d'une seule composition :
 *   · les six du Postfach par `useLnPostfachQuellen`, le MÊME crochet que le
 *     cockpit GF, sur la MÊME semaine ouverte, avec les mêmes clés de requête
 *     (le cache de react-query les partage, rien n'est relu ni recompté) ;
 *   · l'escalade des refus et les demandes de correction par
 *     `menueQuellen.js#lnMenueQuellen`, pur.
 *
 *  Chaque clé vaut `undefined` tant que sa donnée n'a pas répondu : la file
 *  écrit « nicht gemessen », jamais zéro.
 */
export function useLnMenueQuellen({ week = null, lnState = null, aktiv = true } = {}) {
  const wochen = useMemo(() => (week ? [week] : null), [week]);
  const postfach = useLnPostfachQuellen({ weeks: wochen, lnState, aktiv });
  const dokQ = useQuery({ queryKey: DOKUMENTE_KOEPFE_QK, queryFn: () => dokumenteKoepfe(), enabled: aktiv });
  return useMemo(() => (aktiv ? lnMenueQuellen({
    postfach, dokumente: dokQ.data, lnState, schwelle: LN_ESKALATION_SCHWELLE,
  }) : {}), [aktiv, postfach, dokQ.data, lnState]);
}
