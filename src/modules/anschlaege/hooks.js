// ============================================================
//  Hooks Schwarzes Brett (Anschläge) — TanStack Query + Broadcast temps réel.
//  useAnschlaege : lecture filtrée par lecteur + accusés + actions.
// ============================================================
import { useEffect, useMemo, useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { subscribeBroadcast } from "../../data/broadcast.js";
import {
  anschlaegeRepository, ANSCHLAEGE_QK, LESUNGEN_QK, ANSCHLAEGE_TOPIC,
} from "./repository.js";
import {
  anschlaegeFuer, alleAnschlaege, leserTokens, leserId as leserIdOf,
  hatGueltigGelesen, lesungenBilanz, ungeleseneAnzahl, anschlagEmpfaenger, anschlagZiel,
  offeneLeser, dispoGelesenAnzahl, istGueltig, lesungGueltig, maGelesenAnzahl,
} from "./logic.js";
import { notificationsRepository } from "../notifications/repository.js"; import { pontEnde } from "../../lib/vernetzung/pontHoerer.js";   // LOT 60 (vernetzung:pont_1218)
import { anschlagNotif } from "../notifications/ereignisse.js"; import { glockeImHintergrund } from "./glockeHintergrund.js"; import { gesehenerStand } from "./versionSigniert.js"; import { aushangAnforderungSchliessen } from "./anforderungSchliessen.js";   // NUIT 21.11 (n°87) : un geste n'attend pas sa cloche

// ------------------------------------------------------------
//  05.09.2026 — S62 · LA RELANCE PART À L'ADRESSE DU PORTEUR, PAS À UNE
//  ADRESSE RECOMPOSÉE.
//
//  Le geste ③ collait « ma: » devant l'id de chaque personne ouverte. Tant que
//  `offeneLeser` ne rendait que des ouvriers, c'était juste ; dès qu'il nomme
//  aussi les profils de bureau (logic.js, `leserAdresse`), c'était FAUX deux
//  fois — une cloche adressée à `ma:einsatzleiter`, qui n'atteint personne, et
//  un `ziel` d'ouvrier posé sur un lecteur de bureau.
//
//  L'adresse et l'écran d'arrivée viennent donc de `anschlagNotif`, la MÊME
//  fabrique que la publication : un ouvrier lit ses Aushänge dans son onglet
//  « Chat », un profil de bureau dans son écran « Mitteilungen ». Deux
//  fabriques de cible finissent toujours par diverger — et c'est alors la
//  cloche qui survit à son écran.
//
//  Pure et exportée pour être MESURÉE : un hook ne se joue pas au banc.
// ------------------------------------------------------------
/** Les cloches d'un rappel « Lesebestätigung fehlt » — une par porteur encore
 *  ouvert, à SON adresse et vers SON écran. L'id est déterministe par annonce
 *  × destinataire : un second rappel REMPLACE le premier au lieu d'empiler
 *  deux avis identiques. */
// ------------------------------------------------------------
//  07.11.2026 — LAUF 4, lot notation-brett (audit C.aud-doku B-1, Majeur) :
//  LES CLOCHES D'UN AUSHANG QUI N'EST PLUS À LIRE TOMBENT.
//  Avant : rien dans ce module ne retirait une cloche. Aushang retiré,
//  Zielgruppe resserrée, « außer Kraft » (Gültig bis passé), signature faite :
//  « Neuer Aushang » / « Lesebestätigung fehlt » restaient, et une cloche
//  « Anschlag geändert · wichtig » partait pour un avis que personne ne voit.
//  Les trois ids sont déterministes (anschlagNotif, erinnerungNotifs, aendern) :
//  on les retire, best-effort, chez qui l'avis ne vise plus.
//  Banc : src/__tests__/notation-brett/brett-glocken-nach-loeschen-und-ablauf.test.js
// ------------------------------------------------------------
const GLOCKEN_ARTEN = ["anschlag", "anschlag_erinnerung", "anschlag_geaendert"];
/** Les ids des cloches d'un Aushang chez ces adresses (ma:<id>, dispo:<drole>). */
export function anschlagGlockenIds(anschlagId, adressen = [], arten = GLOCKEN_ARTEN) {
  if (!anschlagId) return [];
  return (adressen || []).filter(Boolean).flatMap((an) => arten.map((art) => art + ":" + anschlagId + ":" + an));
}
/** Toutes les adresses qu'un Aushang PEUT viser (Zielgruppe « alle ») ; sakra compris. */
const alleAdressen = (Q) => anschlagEmpfaenger({ zielgruppe: "alle" }, Q || {});
/** Les adresses que l'avis vise AUJOURD'HUI (rien s'il n'est plus en vigueur). */
const heuteVisiert = (anschlag, Q) => (anschlag && istGueltig(anschlag) ? anschlagEmpfaenger(anschlag, Q || {}) : []);
async function glockenZurueckziehen(ids) {
  if (!ids.length) return;
  try { await notificationsRepository.zurueckziehenAlle(ids); }
  catch (e) { console.warn("[anschlaege] Glocken zurückziehen", e); }
}

export function erinnerungNotifs(anschlag, offen = []) {
  const id = (anschlag && anschlag.id) || "";
  return (offen || []).filter((p) => p && p.an).map((p) => ({
    ...anschlagNotif(p.an, anschlag || {}),
    typ: "anschlag_erinnerung",
    id: "anschlag_erinnerung:" + id + ":" + p.an,
    prioritaet: "wichtig",
    titel: "Lesebestätigung fehlt",
    text: (anschlag && anschlag.titel) || "", seit: new Date().toISOString(),   // NUIT 21.11 : l'instant de l'ACTE — sans lui, un 2e rappel réémet la même cloche (id et texte fixes), que `sende` et glocke_senden gardent LUE
  }));
} /** NUIT 21.11 — « Anschlag geändert » : UN fabricant, avec l'instant de l'acte (même raison que le rappel). */ export const geaendertNotif = (an, anschlag) => ({ ...anschlagNotif(an, anschlag), id: "anschlag_geaendert:" + anschlag.id + ":" + an, prioritaet: "wichtig", titel: "Anschlag geändert", text: anschlag.titel || "", seit: new Date().toISOString() });

/**
 * @param leser   { istDispo, drole, istSakra, id, name } — descripteur du lecteur.
 * @param opts    { verwalten: bool } — vue gestion (voit TOUTES les annonces).
 */
export function useAnschlaege(leser = {}, { verwalten = false, empfaengerQuellen = null } = {}) {
  const storeQ = useQuery({ queryKey: ANSCHLAEGE_QK, queryFn: () => anschlaegeRepository.list() });
  const lesQ = useQuery({ queryKey: LESUNGEN_QK, queryFn: () => anschlaegeRepository.lesungen() });

  // Temps réel : une annonce créée/lue ailleurs rafraîchit les deux stores.
  useEffect(() => subscribeBroadcast(ANSCHLAEGE_TOPIC, [ANSCHLAEGE_QK, LESUNGEN_QK]), []);

  const tokens = useMemo(
    () => leserTokens({ istDispo: !!leser.istDispo, drole: leser.drole, istSakra: !!leser.istSakra }),
    [leser.istDispo, leser.drole, leser.istSakra]
  );
  const mId = leserIdOf(leser);
  // R3.3 · Signatur je Person : on SIGNE sous `mId`, on reconnaît aussi les
  // anciennes clés de la même personne (`leser.frueher`, voir `dispoLeser`).
  const frueherKey = Array.isArray(leser.frueher) ? leser.frueher.join("|") : "";
  const mKeys = useMemo(() => [mId, ...(frueherKey ? frueherKey.split("|") : [])].filter(Boolean), [mId, frueherKey]);

  // Vue gestion = toutes les annonces ; vue lecteur = filtrées par Zielgruppe/validité.
  const liste = useMemo(
    () => (verwalten ? alleAnschlaege(storeQ.data) : anschlaegeFuer(storeQ.data, tokens)),
    [storeQ.data, tokens, verwalten]
  );
  const lesungen = useMemo(() => lesQ.data || {}, [lesQ.data]);
  const ungelesen = useMemo(() => ungeleseneAnzahl(liste, lesungen, mKeys), [liste, lesungen, mKeys]);

  const ref = useRef({});
  // 12.08 — LA LISTE DE DESTINATAIRES POUVAIT VIEILLIR DANS LE `ref`.
  //
  // Ce ref existe pour qu'`erstellen` lise TOUJOURS l'état courant sans se
  // recréer. Mais il ne se rafraîchissait que sur `[leser, mId]`, alors qu'il
  // mémorise AUSSI `empfaengerQuellen` — reconstruit à chaque rendu dans
  // App.jsx à partir de `data.stammdaten.mitarbeiter`.
  //
  // Conséquence : publier une annonce prévenait les destinataires tels qu'ils
  // étaient au dernier changement de lecteur. Un Mitarbeiter embauché depuis
  // n'était pas prévenu, un parti l'était encore — sans que rien ne le dise.
  // Même famille que les n°53 et n°56 : une liste de destinataires qui cesse
  // d'être vraie, en silence.
  //
  // Pas de tableau de dépendances : « garder un ref à jour » veut dire à
  // CHAQUE rendu. Une liste partielle rouvrirait le même trou au premier
  // champ ajouté — le lint le dit, et il avait raison.
  useEffect(() => {
    ref.current = { leser, mId, mKeys, empfaengerQuellen, liste };   // n°94 : la liste AFFICHÉE, dont la signature porte la version
  });

  // BA09-G7c (11.11) : le `ref` n'est posé qu'APRÈS le premier rendu (effet) — un écran ouvert sur des données déjà en
  // cache ne se re-rend pas, et ses compteurs (« 0/5 gelesen ») partaient d'une liste de destinataires vide. On prend
  // donc ceux du rendu courant tant que le `ref` ne les a pas.
  const quellenJetzt = empfaengerQuellen;
  return useMemo(() => {
    const refetch = () => Promise.all([storeQ.refetch(), lesQ.refetch()]).then(() => {}, (e) => console.warn("[anschlaege] Auffrischung", e));
    return {
      laedt: storeQ.isLoading,
      liste,
      lesungen,
      ungelesen,
      leserId: mId,
      // S72 — « lu » veut dire « lu DANS SA VERSION ACTUELLE » : la signature
      // posée avant le dernier changement de fond ne compte plus (elle reste,
      // elle date un fait — voir logic.js `lesungGueltig`). D'où l'annonce
      // passée à la place de son seul id : le verdict a besoin d'elle.
      anschlagVon: (id) => (liste || []).find((x) => x && x.id === id) || null,
      hatGelesen: (id) => hatGueltigGelesen((liste || []).find((x) => x && x.id === id), lesungen, mKeys),
      bilanz: (id, gesamt) => lesungenBilanz(lesungen, id, gesamt,
        (liste || []).find((x) => x && x.id === id) || null),
      erstellen: async (payload) => {
        const { leser: L } = ref.current, Q = ref.current.empfaengerQuellen || quellenJetzt;
        // S72 — la porte relit la MEME matrice que l'écran, surcharges des
        // Stammdaten comprises : elles voyagent avec le lecteur.
        const r = await anschlaegeRepository.erstellen({
          ...payload, von: payload.von || L.name || "—", vonRolle: payload.vonRolle || L.drole || null,
          schreibRechte: (L && L.schreibRechte) || null,
        });
        // n°52 : l'annonce PRÉVIENT ceux qu'elle vise. Best-effort — un échec
        // de cloche ne doit jamais annuler une publication déjà écrite.
        try {
          // R16 A13 (02.09.2026, agents) — « l'Aushang publié arrivait à la
          // cloche sans son identité ». On lisait `r.id` ; `erstellen` rend
          // { store, anschlag } : la cible partait sans id, et une cloche sans
          // id s'EMPILE au lieu de remplacer (banc n°52 ⑬). La cible se bâtit
          // désormais sur l'annonce telle qu'écrite — voir anschlagZiel().
          const cible = anschlagZiel(payload, r);   // rev-anschlaege 1111 : rien d'écrit (`leer`) → aucune cloche (elle partait sans id, vers toute la maison)
          const adressen = r && r.anschlag ? anschlagEmpfaenger(cible, Q || {}) : [];
          if (adressen.length) {
            glockeImHintergrund("[anschlaege] Benachrichtigung", () => notificationsRepository.sendeAlle(adressen.map((an) => anschlagNotif(an, cible))));
          }
        } catch (e) { console.warn("[anschlaege] Benachrichtigung", e); }
        await refetch();
        return r;
      },
      // 02.09.2026 — décision de Proprietaire, les 245 : le retrait d'un Aushang
      // écrit au Verlauf. Un journal qui dit « System » ne répond pas à la
      // question pour laquelle il existe ; on lui passe donc la personne qui
      // a cliqué, comme `erstellen` le fait déjà pour l'auteur.
      // 04.09.2026 — RÈGLE (1) : la boîte demande maintenant un MOTIF avant
      // d'effacer. Un motif qui s'arrête à l'écran n'est pas une trace : il
      // traverse la porte et devient la colonne `grund` du Verlauf (n°158).
      // 14.10.2026 (LAUF 4, D-IDEM — forme (a)) — cet adaptateur TRANSPORTE la
      // clef de l'envoi, il ne la fabrique pas : il est traverse a chaque
      // livraison, donc une clef frappee ici serait neuve a chaque clic et la
      // porte ne verrait jamais rien. Elle vient de l'ecran, qui l'a frappee
      // une fois.
      loeschen: async (id, grund, clientRequestId = null) => {
        const { leser: L } = ref.current, Q = ref.current.empfaengerQuellen || quellenJetzt;
        await anschlaegeRepository.loeschen({ id, grund: grund || null,
          von: (L && L.name) || null, vonRolle: (L && L.drole) || null,
          schreibRechte: (L && L.schreibRechte) || null, clientRequestId });
        // B-1 : l'avis retiré ne laisse aucune de ses cloches, chez personne.
        const weg = anschlagGlockenIds(id, alleAdressen(Q)); glockeImHintergrund("[anschlaege] Glocken zurückziehen", () => glockenZurueckziehen(weg));
        await refetch();
      },
      alsGelesen: async (id) => {
        const { mId: id2, leser: L } = ref.current;
        if (!id2) return;
        await anschlaegeRepository.alsGelesen({ id, leserId: id2, stand: gesehenerStand(ref.current.liste, id) });
        // B-1 : signé — « Neuer Aushang » et « Lesebestätigung fehlt » de SA
        // propre adresse tombent. HYPOTHÈSE notée : chez la Dispo, la cloche
        // vise un RÔLE (dispo:<drole>) que d'autres porteurs n'ont peut-être
        // pas signé ; elle reste.
        if (!(L && L.istDispo)) {
          const weg = anschlagGlockenIds(id, ["ma:" + id2], GLOCKEN_ARTEN); glockeImHintergrund("[anschlaege] Glocken zurückziehen", () => glockenZurueckziehen(weg)); glockeImHintergrund("[anschlaege] Anforderung", () => aushangAnforderungSchliessen({ anschlagId: id }));   // AUDIT2-1113 A2-gestes-12 : « Anschlag geändert » tombe aussi à la re-signature   // L7 v2 (C48) : clé anschlaege:anforderung_schliessen_1130, AUS = rien
        }
        await refetch();
      },
      // ------------------------------------------------------------
      //  04.09.2026 — R7 · LES TROIS GESTES QUI MANQUAIENT AU BRETT.
      // ------------------------------------------------------------
      //  ① CORRIGER un avis SANS perdre les signatures : l'annonce garde son
      //  id, donc ses accusés ; ceux qui l'ont signée sont RE-PRÉVENUS, parce
      //  qu'ils ont signé un texte qui vient de changer. La cloche est
      //  best-effort — un avis corrigé et écrit ne se dé-écrit pas parce
      //  qu'une notification est tombée.
      aendern: async (id, felder, grund) => {
        const { leser: L } = ref.current, Q = ref.current.empfaengerQuellen || quellenJetzt;
        const r = await anschlaegeRepository.aendern({
          ...felder, id, grund,
          von: (L && L.name) || null, vonRolle: (L && L.drole) || null,
          schreibRechte: (L && L.schreibRechte) || null,
        });
        // B-1 : qui l'avis ne vise plus (Zielgruppe resserrée, « außer Kraft »)
        // perd ses cloches ; la cloche « geändert » ne part que vers qui le voit.
        const visiert = heuteVisiert(r && r.anschlag, Q);
        if (r && r.anschlag && r.anschlag.id) {
          const weg = anschlagGlockenIds(r.anschlag.id,
            alleAdressen(Q).filter((an) => !visiert.includes(an))); glockeImHintergrund("[anschlaege] Glocken zurückziehen", () => glockenZurueckziehen(weg));
        }
        try {
          const adressen = visiert;
          if (adressen.length) {
            glockeImHintergrund("[anschlaege] Änderungs-Benachrichtigung", () => notificationsRepository.sendeAlle(adressen.map((an) => ({
              ...geaendertNotif(an, r.anschlag),   // NUIT 21.11 : porte `seit` ; les quatre champs ci-dessous restent écrits ici (mêmes valeurs, lignes citées par numéro)
              id: "anschlag_geaendert:" + r.anschlag.id + ":" + an,
              prioritaet: "wichtig",
              titel: "Anschlag geändert",
              text: r.anschlag.titel || "",
            }))));
          }
        } catch (e) { console.warn("[anschlaege] Änderungs-Benachrichtigung", e); }
        await refetch();
        return r;
      },
      //  ② RETIRER une signature posée par erreur (la sienne, ou celle qu'un
      //  gestionnaire doit corriger sur la fiche de quelqu'un).
      lesungZuruecknehmen: async (id, leserId, grund) => {
        const { leser: L, mId: id2, mKeys: K } = ref.current, fuer = (lesungen || {})[id] || {}, a = (liste || []).find((x) => x && x.id === id) || null;
        const r = await anschlaegeRepository.lesungZuruecknehmen({   // rev-anschlaege 1111 : la signature qui fait « gelesen ✓ » peut dormir sous une ANCIENNE clé (frueher, R3.3) — c'est elle qu'on retire
          id, leserId: leserId || (K || []).find((k) => fuer[k] && lesungGueltig(a, fuer[k])) || (K || []).find((k) => fuer[k]) || id2, grund,
          von: (L && L.name) || null, vonRolle: (L && L.drole) || null,
        });
        await refetch();
        return r;
      },
      //  ③ RAPPELER nommément ceux qui n'ont pas signé (S62). Ce n'est pas
      //  une écriture sur l'Aushang : c'est une cloche, avec un id
      //  déterministe par personne et par annonce — un second rappel REMPLACE
      //  le premier au lieu d'empiler deux avis identiques.
      //  05.09.2026, S62 — et elle atteint LES DEUX populations que l'avis
      //  vise : les ouvriers et les profils de bureau. Le compte rendu au
      //  toast (« N Erinnerung gesendet ») est donc enfin celui du
      //  dénominateur « N ohne Lesebestätigung », et non sa moitié.
      erinnern: async (id) => {
        const Q = ref.current.empfaengerQuellen || quellenJetzt;
        const a = (liste || []).find((x) => x && x.id === id);
        if (!a) return { erinnert: 0 };
        const offen = offeneLeser(a, lesungen, Q || {});
        const notifs = erinnerungNotifs(a, offen);
        if (!notifs.length) return { erinnert: 0 };
        await notificationsRepository.sendeAlle(notifs); pontEnde("D2.anschlaege.erinnern", String(id));   // LOT 60 : le pont (clé AUS : rien)
        return { erinnert: notifs.length };
      },
      dispoGelesen: (id) => {
        const Q = ref.current.empfaengerQuellen || quellenJetzt;
        const a = (liste || []).find((x) => x && x.id === id);
        return a ? dispoGelesenAnzahl(a, lesungen, Q || {}) : 0;
      }, maGelesen: (id) => { const a = (liste || []).find((x) => x && x.id === id); return a ? maGelesenAnzahl(a, lesungen, ref.current.empfaengerQuellen || quellenJetzt || {}) : 0; },   // 11.11 : numérateur des Mitarbeiter VISÉS
      offeneLeser: (id) => {
        const Q = ref.current.empfaengerQuellen || quellenJetzt;
        const a = (liste || []).find((x) => x && x.id === id);
        return a ? offeneLeser(a, lesungen, Q || {}) : [];
      },
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [liste, lesungen, ungelesen, mId, mKeys, storeQ.isLoading]);
}
