// ============================================================
//  04.11.2026 · AUD-D16-G5-012 / -013 (Business-Audit) — LES ENTRÉES DU
//  LOHN-MONAT, NOMMÉES À UN SEUL ENDROIT.
//
//  MESURÉ au staging le 04.11 (Lohn-Konto, novembre 2026) : la sous-vue
//  « Lohn-Monat » du menu Lohn & Gehalt (App.jsx, LohnMonatView — elle se dit
//  « Unteransicht derselben Berechnung ») peignait 3.357,60 € ; l'entrée
//  « Lohn (automatisch) › Lohn-Monat » (LohnBereich.jsx, MonatTab) 2.556,80 €.
//  Δ 800,80 € = 388,00 € (une Schicht NON CONFIRMÉE payée d'un côté) +
//  412,80 € (une ligne d'absence payée d'un côté seulement).
//
//  CAUSE. Les deux écrans appelaient bien LE MÊME agrégateur
//  (`berechneLohnMonat`), mais chacun lui fabriquait SES arguments :
//   · la sous-vue passait `statusMap: null` — la porte « nur bestätigt » de
//     `zaehltMit` tombait, toute Schicht du plan était payée ;
//   · elle pré-filtrait les Einsätze sur `wirk.zaehlt` et construisait la
//     carte des catégories depuis la prop `antraege` de l'App et
//     `useVerwaltung()`, quand le module lit `state:antraege` et la
//     Verwaltung sous ses propres clés ;
//   · ni l'AZK-Geld (B-13) ni la borne du jour (AUD-D16-G5-010) n'y entraient.
//  Une seule fonction, deux jeux d'entrées : deux vérités.
//
//  CE FICHIER EST LE JEU D'ENTRÉES. `lohnEinsaetzeAus`, `lohnMonatKonfig`,
//  `kategorienJeMaBauer` et `lohnMonatArgumente` sont purs ; les deux hooks
//  tiennent les lectures (MÊMES clés de cache que LohnBereich : aucune requête
//  de plus quand les deux écrans sont ouverts). LohnBereich ET LohnMonatView
//  passent par ici — le banc `aud-d16-lohn-monat-eine-quelle.test.js` le lit.
// ============================================================
import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query"; import { merkPlaetze } from "../../lib/merkPlaetze1223.js"; const statusMapGeteilt = merkPlaetze(2);   // 23.12 : la carte des confirmations, une fois pour tous les écrans
import { allEinsaetze } from "../../lib/woche.js"; import { mitNamenAusStamm } from "../../lib/namenAusPlan1225.js"; import { einsatzWeltStand, einsatzWeltAbonnieren, einsatzWeltWert, gleicherInhalt } from "../../lib/einsatzWelt.js"; import { istEntwurf } from "../../lib/wocheEntwurf.js"; const LOHN_E_CACHE = new WeakMap(); function allEinsaetzeLohn(data) { const weeks = data && data.weeks; if (!data || typeof data !== "object" || !Array.isArray(weeks) || weeks.some((w) => !w || typeof w !== "object" || istEntwurf(w))) return allEinsaetze(data); const stand = einsatzWeltStand(); const bn = (w) => (Array.isArray(w.blocks) ? w.blocks.length : -1); const c = LOHN_E_CACHE.get(data); if (c && c.stand === stand && c.weeks === weeks && c.w.length === weeks.length && weeks.every((w, i) => c.w[i] === w && c.b[i] === w.blocks && c.n[i] === bn(w))) return c.liste; const liste = allEinsaetze(data); LOHN_E_CACHE.set(data, { stand, weeks, w: weeks.slice(), b: weeks.map((w) => w.blocks), n: weeks.map(bn), liste }); return liste; }   // PR-lohn-l-01 (12.11, verdict A (b) …hd2y) : le chemin Lohn ne redéplie plus le plan à chaque appel (8 par ouverture). Cache par `data` : resservi seulement si les MÊMES semaines (objets), leurs `blocks`, leur nombre et les réglages (einsatzWeltStand) n'ont pas bougé ; une semaine en brouillon → pas de cache. Paie identique : banc profils-1111/lohn-l-01-paie-gleich-mit-cache.test.js.
import { dayDate, heuteIso } from "../../lib/dates.js"; import { abwesendSofortAn, statusMapOhneAbwesende } from "./abwesendSofort1224.js"; import { leseFehlerFuer } from "../../lib/leseFehler.js";
import { doppelzeilenVon } from "./doppelzeile.js"; import { istGiltAn, statusMapMitIst, abrechnungGiltAn, statusMapMitAbrechnung } from "./istGilt.js";
import { monatsPersonal, bisAustritt } from "./ausgetretenePersonal.js";
import { istKeinName } from "../../lib/dispo/wocheErsetzenPlan.js";
import { sGet } from "../../lib/storage.js"; import { queryClient } from "../../data/queryClient.js";
import { kategorienAusDaten } from "./nachweis.js"; import { lohnFicheSchluessel } from "./lohnGruppeMaId.js";
import { normLohnKonfig, statusMapAlle, berechneLohnMonat, zaehltMit } from "./logic.js";
import { ausgleichFuer as ausgleichKette, naechsterMonat } from "./lohnAusgleich.js";
import { azkAuszahlungBauer } from "./azkAuszahlungMonat.js";
import { netMinutes, mitPausenregelAb } from "../../lib/lohn.js";
import { bereitsAusgezahltAltMonate, sdOhneAbgleich } from "../../lib/lnAbgleich.js";
import { useLohnKonfig, useLohnSonderfaelle } from "./hooks.js";
import { useAzkAuszahlung } from "./useAzkAuszahlung.js"; import { kategorienPlatz } from "./lohnGeteilt1223.js"; import { useMonatVorab } from "./monatVorab1223.js";
import { verwaltungRepository } from "../verwaltung/repository.js";
import { CONF_KEY, CONF2_KEY } from "../bestaetigung/repository.js";

/** Les Einsätze de la paie : datés, et JAMAIS une remarque de la Dispo écrite
 *  dans une colonne de nom (« Kein Bestellung », lib/dispo/wocheErsetzenPlan.js
 *  l. 66-86). AUD-D16-G5-013 : elle sortait au Lohn-Monat comme un homme
 *  « 1× NICHT BESTÄTIGT · 7:30 ». */
export function lohnEinsaetzeAus(data) {
  return mitNamenAusStamm(allEinsaetzeLohn(data), data && data.stammdaten).map((e) => ({ ...e, ...(e && e.wirk && typeof e.wirk === "object" ? { wirk: { ...e.wirk } } : {}), date: dayDate(e.monday, e.tag) }))   // PR-lohn-l-01 : liste du cache, copie par Einsatz (wirk compris)
    .filter((e) => e.date && !istKeinName(e.name));
} /** AUDIT 10.11.2026 · LOHN M1 — le Nachweis et l'AZK comptaient les Schichten que le Lohn-Monat ne paie pas (non confirmées, à venir). Même porte (`zaehltMit`) : l'Einsatz refusé reste dans la liste (Feiertag, Urlaubsentgelt le lisent) mais porte `lohnZaehltNicht` — le Nachweis ne l'imprime pas, l'AZK ne le compte pas, ce n'est pas un jour travaillé (`arbeitsTageVon`). Une ligne : les registres LAUF 4 citent les lignes de ce fichier. */ export function lohnZaehltMarkiert(einsaetze = [], konfig = null, statusMap = null) { if (!konfig) return einsaetze; const doppel = doppelzeilenVon(einsaetze, (e) => zaehltMit(e, konfig, statusMap)); /* C2 (17.11) : unter lohn:doppelzeile_einmal_1117 ; AUS = leer */ return (einsaetze || []).map((e) => (e && doppel.has(e.id) ? { ...e, lohnZaehltNicht: true, lohnDoppelzeile: true } : e && !zaehltMit(e, konfig, statusMap) ? { ...e, lohnZaehltNicht: true } : e)); }

/** La Konfig du calcul : la Konfig de la maison, normalisée, bornée au jour de
 *  Berlin (AUD-D16-G5-010). `heute` = AAAA-MM-JJ ; `null` = pas de borne. */
export function lohnMonatKonfig(konfigRoh, heute = heuteIso(), jetztMs = heute && heute === heuteIso() ? Date.now() : null) {   // audit 10.11 Lohn m6 : aujourd'hui, l'heure aussi (`bisJetzt`) ; un autre jour, le jour seul
  return normLohnKonfig({ ...(konfigRoh || {}), ...(heute ? { bisTag: heute, ...(jetztMs != null ? { bisJetzt: jetztMs } : {}) } : {}) });
}

// 27.10.2026 · R3.4 Lohn-Perf — LA CARTE DES CATÉGORIES, UNE FOIS PAR MOIS.
// (Déplacée ici le 04.11.2026 depuis LohnBereich.jsx, qui la ré-exporte : la
// sous-vue de l'App la lit désormais aussi, et l'App ne charge pas LohnBereich.)
// n°321 : la carte est posée sous le nom des STAMMDATEN et demandée sous le
// nom de la ligne de paie — `namensSchluessel` des deux côtés.
export function kategorienJeMaBauer({ antraege = null, verwaltung = null, sd, einsaetze, ist = null, befund = null }) {   // B1 (17.11) : ist/befund — lus seulement sous lohn:urlaub_arbeit_mit_ist_1117
  const jeMonat = new Map();
  return (monat) => {
    if (jeMonat.has(monat)) return jeMonat.get(monat);
    const map = new Map();
    const schulungen = (verwaltung && verwaltung.schulungen) || [];
    const feiertage = (sd && sd.zuschlaege && sd.zuschlaege.feiertage) || [];
    for (const ma of monatsPersonal(sd, monat, einsaetze)) {   // EXT-15 : Büro-Personal → Lohn › Büro
      const kats = bisAustritt(ma, kategorienAusDaten({ monat, ma, antraege: antraege || [], schulungen, feiertage, einsaetze, sd, ist, befund }));
      if (kats.length) map.set(lohnFicheSchluessel(sd, ma), kats);   // lohn:gruppe_maid_1122 (T3) : AUS = namensSchluessel(ma.name) ; AN, « #id » pour un homonyme
    }
    jeMonat.set(monat, map);
    return map;
  };
}

/** LES ARGUMENTS de `berechneLohnMonat` pour un mois — les mêmes pour tous les
 *  écrans. `kategorienJeMaFuer` et `azkAuszahlungFuer` sont des fonctions du
 *  mois (le Prüfassistent demande aussi les mois d'avant). */
export function lohnMonatArgumente({ einsaetze = [], sd, konfig, ist = {}, monat, statusMap = null,
  kategorienJeMaFuer = null, befund = null, sonderfaelle = undefined, azkAuszahlungFuer = null, ausgleichFuer = null } = {}) {
  const ausgleich = typeof ausgleichFuer === "function" ? ausgleichFuer(monat) : null;   // LN-ABGLEICH : der Ausgleich eines wieder geöffneten Vormonats (lohnAusgleich.js)
  return {
    einsaetze, sd, konfig, ist, monat, statusMap,
    kategorienJeMa: typeof kategorienJeMaFuer === "function" ? kategorienJeMaFuer(monat) : null,
    befund, sonderfaelle,
    azkAuszahlungJeMa: typeof azkAuszahlungFuer === "function" ? azkAuszahlungFuer(monat) : null,
    ...(ausgleich && ausgleich.jeMa ? { ausgleichJeMa: ausgleich.jeMa } : {}),
  };
} /** LOT K 5 (11.11.2026) — la part « Ausgleich » des arguments, seule : `{ ausgleichJeMa }` ou `{}`. Pour un écran qui garde son appel à `berechneLohnMonat` écrit en toutes lettres (Büro, mois précédent) et lui ajoute l'Ausgleich d'un mois rouvert EXACTEMENT comme `lohnMonatArgumente`. */ export const ausgleichArgument = (ausgleichFuer, monat) => { const a = typeof ausgleichFuer === "function" ? ausgleichFuer(monat) : null; return a && a.jeMa ? { ausgleichJeMa: a.jeMa } : {}; }; /** Un mois déjà calculé SANS Ausgleich (`res`, avec ses `argumente`) : le même mois AVEC, s'il en porte un ; sinon `res` tel quel (aucun second calcul). */ export const lohnMonatMitAusgleich = (res, argumente, ausgleichFuer) => { const ag = ausgleichArgument(ausgleichFuer, argumente && argumente.monat); return ag.ausgleichJeMa ? berechneLohnMonat({ ...argumente, ...ag }) : res; };

/** LN-ABGLEICH — die Einsätze nach der ALTEN Pausenregel : nur das Netto einer Schicht, deren Netto das des Plans
 *  ist (eine Ist-/Durchführungs-Korrektur bleibt, sie rechnet `berechneLohnMonat` selbst unter derselben Regel). */
export function einsaetzeAlteRegel(einsaetze, sdAlt) {
  const neuNetto = (einsaetze || []).map((e) => (e && e.von && e.bis ? netMinutes(e.von, e.bis, e.date || null) : null));
  return mitPausenregelAb(sdAlt, () => (einsaetze || []).map((e, i) => {
    if (neuNetto[i] == null || e.net !== neuNetto[i]) return e;
    const alt = netMinutes(e.von, e.bis, e.date || null);
    return alt === e.net ? e : { ...e, net: alt };
  }));
}

/** LN-ABGLEICH — ein Monat nach der ALTEN Regel (LN-ABGLEICH aus), mit denselben Quellen wie der Schirm.
 *  `quellen` : { antraege, verwaltung, azkEinstellungen, merk, azkKorrekturen } (dieselben Lesungen wie
 *  kategorienJeMaBauer / useAzkAuszahlung). Rend `(monat) => berechneLohnMonat(...)`. Rein, synchron. */
export function lohnMonatAltRechner({ einsaetze = [], sd, quellen = {}, ...argumente } = {}) {
  const sdAlt = sdOhneAbgleich(sd);
  let eAlt = null; const jeMonat = new Map();
  return (monat) => {
    if (jeMonat.has(monat)) return jeMonat.get(monat);
    if (!eAlt) eAlt = einsaetzeAlteRegel(einsaetze, sdAlt);
    const res = mitPausenregelAb(sdAlt, () => {
      const kat = kategorienJeMaBauer({ antraege: quellen.antraege || null, verwaltung: quellen.verwaltung || null, sd: sdAlt, einsaetze: eAlt, ist: argumente.ist || null, befund: argumente.befund || null });
      const azk = azkAuszahlungBauer({ sd: sdAlt, einsaetze: eAlt, kategorienJeMaFuer: kat, ist: argumente.ist || {}, befund: argumente.befund || null,
        azkEinstellungen: quellen.azkEinstellungen || [], merk: quellen.merk || {}, azkKorrekturen: quellen.azkKorrekturen || [] });
      return berechneLohnMonat(lohnMonatArgumente({ ...argumente, einsaetze: eAlt, sd: sdAlt, monat, kategorienJeMaFuer: kat, azkAuszahlungFuer: azk, ausgleichFuer: null }));
    });
    jeMonat.set(monat, res);
    return res;
  };
}

/** LN-ABGLEICH 04.11.2026 (Inhaber « B ») — der Ausgleich je Monat, mit DENSELBEN Argumenten wie der Schirm :
 *  `abschluesse` = state:monatsabschluss (alle Monate) ; ohne Photo zählen auch die Monate « nach der alten Regel
 *  ausgezahlt » (`bezahltAlt`, Standard : bereitsAusgezahltAltMonate(sd) — lib/lnAbgleich.js), gerechnet mit
 *  `altQuellen` (lohnMonatAltRechner). Rend `(monat) => lohnAusgleich(...) | null` — für
 *  `lohnMonatArgumente({ …, ausgleichFuer })` und für die Anzeige (bereits ausgezahlt · neu · Ausgleich) ;
 *  `fuer.eigen(monat)` : der Stand DES Monats selbst (sein Ausgleich, der im Folgemonat ankommt), `fuer.bezahltAlt`. */
export function lohnAusgleichBauer({ abschluesse = null, bezahltAlt = undefined, altQuellen = null, ...argumente } = {}) {
  const jeMonat = new Map();
  const liste = Array.isArray(bezahltAlt) ? bezahltAlt : bereitsAusgezahltAltMonate(argumente.sd);
  const rechneAlt = liste.length && altQuellen ? lohnMonatAltRechner({ ...argumente, quellen: altQuellen }) : null;
  const fuer = (monat) => {
    if (!monat || !abschluesse) return null;   // die Abschlüsse noch nicht gelesen : keine Ausgleich-Zahl, die eine Photo gleich widerlegen könnte
    if (!jeMonat.has(monat)) jeMonat.set(monat, ausgleichKette({ monat, abschluesse, rechneAlt, bezahltAlt: liste, sd: argumente.sd,
      rechne: (m, ausgleichJeMa) => berechneLohnMonat({ ...lohnMonatArgumente({ ...argumente, monat: m }), ...(ausgleichJeMa ? { ausgleichJeMa } : {}) }) }));
    return jeMonat.get(monat);
  };
  fuer.eigen = (monat) => fuer(naechsterMonat(monat));
  fuer.bezahltAlt = liste;
  return fuer;
}

export const LOHN_CONFMAP_QK = ["lohn", "confmap"]; export const LOHN_IST_GILT_QK = ["lohn", "ist-gilt"]; export const LOHN_ABR_GILT_QK = ["lohn", "abrechnung-gilt"];
/** D2 (24.12.2026) — was zählt (bestätigt, erfasst, abgerechnet), neu gelesen. Diese drei Karten blieben 30 s stehen (staleTime) : ein Monat, der gleich nach einer
 *  Änderung geschlossen wurde, hielt den alten Betrag fest, mit « Unverändert seit dem Abschluss ». */
export const geltungFrisch = () => [LOHN_CONFMAP_QK, LOHN_IST_GILT_QK, LOHN_ABR_GILT_QK, ...(abwesendSofortAn() ? [LOHN_ANTRAEGE_QK, LOHN_FREIGABEN_QK, LOHN_ABSCHLUSS_QK] : [])].map((queryKey) => queryClient.refetchQueries({ queryKey, type: "active" }));
export const LOHN_ANTRAEGE_QK = ["antraege", "lohn"]; const LOHN_FREIGABEN_QK = ["verwaltung", "einsatzfreigaben"]; const LOHN_ABSCHLUSS_QK = ["abschluss", "abwesend-sofort"];   // lohn:abwesend_sofort_1224 : dieselben Lesungen wie useAbwesende (Statistik), dazu die Abschlüsse
export const LOHN_VERWALTUNG_QK = ["verwaltung", "uebersicht"];   // W2 P12 : la clé canonique de useVerwaltung

/** 24.12.2026 — was statusMapOhneAbwesende braucht. Solange eine Lesung fehlt (oder fällt), bleibt die Karte, wie sie ist. */
function useAbwesendQuellen(an, ist) {
  const a = useQuery({ queryKey: LOHN_ANTRAEGE_QK, queryFn: () => sGet("state:antraege", []), enabled: an }), f = useQuery({ queryKey: LOHN_FREIGABEN_QK, queryFn: () => verwaltungRepository.einsatzFreigaben(), retry: false, enabled: an }), z = useQuery({ queryKey: LOHN_ABSCHLUSS_QK, queryFn: () => sGet("state:monatsabschluss", {}), enabled: an });
  return useMemo(() => (!an || f.isLoading || !ist ? {} : { antraege: Array.isArray(a.data) && !leseFehlerFuer("state:antraege") ? a.data : null, freigaben: f.data || null, abschluesse: leseFehlerFuer("state:monatsabschluss") ? null : z.data || null, ist }), [an, a.data, f.data, f.isLoading, z.data, ist]);
}
/** La carte des confirmations (S011 : quand « nur bestätigt » est actif, elle
 *  existe TOUJOURS — vide tant que la lecture n'est pas là : le verrou échoue
 *  fermé). Rend aussi la lecture brute (Smoke R3 : `fremdJeWoche`). */
export function useLohnStatusMap(data, kfg) {
  const confQ = useQuery({
    queryKey: LOHN_CONFMAP_QK,
    queryFn: async () => { const [conf, conf2] = await Promise.all([sGet(CONF_KEY, {}), sGet(CONF2_KEY, {})]); return { conf, conf2 }; },   // R3.4 : ensemble, plus l'une après l'autre
    enabled: !!(kfg && kfg.nurBestaetigt),
  }); const istGiltQ = useQuery({ queryKey: LOHN_IST_GILT_QK, queryFn: () => sGet("state:ist", {}), enabled: !!(kfg && kfg.nurBestaetigt) && (istGiltAn() || abwesendSofortAn()) }), weg = useAbwesendQuellen(!!(kfg && kfg.nurBestaetigt) && abwesendSofortAn(), istGiltQ.data); const abrGiltQ = useQuery({ queryKey: LOHN_ABR_GILT_QK, queryFn: () => sGet("state:zeitbefunde", {}), enabled: !!(kfg && kfg.nurBestaetigt) && abrechnungGiltAn() });   // 17.11 : unter lohn:ist_gilt_bestaetigt_1117 / lohn:abrechnung_gilt_bestaetigt_1117 ; AUS = keine Lesung
  const statusMap = useMemo(
    () => (kfg && kfg.nurBestaetigt
      ? statusMapGeteilt([data, confQ.data, istGiltQ.data, abrGiltQ.data, weg.antraege, weg.freigaben, weg.abschluesse], () => statusMapMitAbrechnung(statusMapMitIst(statusMapOhneAbwesende(statusMapAlle(data, (confQ.data || {}).conf || {}, (confQ.data || {}).conf2 || {}), data, weg), istGiltQ.data), abrGiltQ.data, data))
      : null),
    [kfg, confQ.data, data, istGiltQ.data, abrGiltQ.data, weg]);
  return { statusMap, confQ };
}

/** 06.11.2026 · AUDIT L-M7 — la porte « cette Schicht compte-t-elle dans le Lohn ? » pour les écrans de COÛT
 *  (Statistik, GF-Cockpit) : la MÊME que la paie (`zaehltMit`, Bestätigung « nur bestätigt »).
 *  Rend `null` tant que la configuration est en lecture (rien n'est jugé sur une absence). */
export function useLohnZaehlt(data) {
  const kf = useLohnKonfig(); const heute = heuteIso();
  const konfig = useMemo(() => lohnMonatKonfig(kf.konfig, heute), [kf.konfig, heute]);
  const { statusMap } = useLohnStatusMap(data, konfig);
  const ohneBis = useMemo(() => ({ ...konfig, bisTag: null }), [konfig]);   // le coût d'un chantier planifié reste visible : seule la Bestätigung juge, pas « après aujourd'hui »
  return useMemo(() => (kf.laedt ? null : (e) => zaehltMit(e, ohneBis, statusMap)), [kf.laedt, ohneBis, statusMap]);
}

/** Pour un écran HORS du module (App.jsx, LohnMonatView) : tout ce que
 *  LohnBereich passe à `berechneLohnMonat`, lu par les mêmes clés. */
export function useLohnMonatQuellen({ data, ist = {}, befund = null }) {
  const sd = data && data.stammdaten;
  const kf = useLohnKonfig(); const sfall = useLohnSonderfaelle();
  const heute = heuteIso();
  const konfig = useMemo(() => lohnMonatKonfig(kf.konfig, heute), [kf.konfig, heute]);
  const durch = useDurchfuehrungStand(); const einsaetzeRoh = useMemo(() => lohnEinsaetzeAus(data, durch), [data, durch]);
  const { statusMap } = useLohnStatusMap(data, konfig); const einsaetze = useMemo(() => (kf.laedt ? einsaetzeRoh : lohnZaehltMarkiert(einsaetzeRoh, konfig, statusMap)), [einsaetzeRoh, kf.laedt, konfig, statusMap]);   // audit 10.11 Lohn M1
  const antraegeQ = useQuery({ queryKey: LOHN_ANTRAEGE_QK, queryFn: () => sGet("state:antraege", []) });
  const vwQ = useQuery({ queryKey: LOHN_VERWALTUNG_QK, queryFn: () => verwaltungRepository.uebersicht() });
  const kategorienJeMaFuer = useMemo(() => kategorienPlatz([antraegeQ.data, vwQ.data, sd, einsaetze, ist, befund], () => kategorienJeMaBauer({ antraege: antraegeQ.data, verwaltung: vwQ.data, sd, einsaetze, ist, befund })),
    [antraegeQ.data, vwQ.data, sd, einsaetze, ist, befund]);
  const { fuer, einstQ, ketteQ } = useAzkAuszahlung({ sd, einsaetze, kategorienJeMaFuer, ist, befund }), azkAuszahlungFuer = useMonatVorab(fuer, einsaetze, !kf.laedt && ![antraegeQ, vwQ, einstQ, ketteQ].some((q) => q.isLoading));   // 23.12 (perf:app_tempo_1223) : le mois en étapes, une fois les sources lues
  return { einsaetze, konfig, statusMap, sonderfaelle: sfall.karte ?? undefined, kategorienJeMaFuer, azkAuszahlungFuer, laedt: !!kf.laedt };
}

/** JUMEAU-2 26.12.2026 — eine Feststellung der Durchführung oder eine Zusage ändert die Einsätze, nicht den Plan : ohne dieses Ohr rechnete der
 *  offene Lohn-Monat mit dem Stand von vorher weiter, auch nach dem eigenen Griff. Zählt nur weiter, wenn sich der Inhalt geändert hat. */
const STAND_QUELLEN = ["durchfuehrung", "tor:conf", "tor:conf2"];
export function useDurchfuehrungStand() {
  const [stand, setStand] = useState(0);
  useEffect(() => {
    let da = true, alt = STAND_QUELLEN.map(einsatzWeltWert), wartet = false;
    const ab = einsatzWeltAbonnieren(() => {
      if (wartet) return; wartet = true;
      Promise.resolve().then(() => { wartet = false; const neu = STAND_QUELLEN.map(einsatzWeltWert); if (!da || neu.every((x, i) => x === alt[i])) return; const gleich = neu.every((x, i) => gleicherInhalt(alt[i], x)); alt = neu; if (!gleich) setStand((n) => n + 1); });
    });
    return () => { da = false; ab(); };
  }, []);
  return stand;
}
