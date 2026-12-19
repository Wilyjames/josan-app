// ============================================================
//  C2-SICHT-MA-HORS-V2 (lot I156, compte 2, 19.12.2026) — LE MONDE PIÉGÉ, LES DÉTECTEURS ET LES RÉGLAGES DE CLÉS
//  du banc Chromium sicht-ma-hors-v2.chromium.test.mjs : les 4 règles d'écran du Chef pour les écrans d'un compte
//  Mitarbeiter HORS src/modules/v2 (Mein digitaler Zwilling, Dein Stand, KraftstoffPlanHinweis, bande Zwilling MA).
//
//  Repris d'I152 (reprise/c2-seul-sicht-ma-tete-1219 @ a6581158e4, scripts/c2-sicht-ma-tete/welt.mjs) : les trois
//  personnes (Anna Selbst = le compte ; Bruno Fremd = le collègue malade, Dresden ; l'HOMONYME « Anna Selbst », autre id,
//  Urlaub, Erfurt), les taux (18,75 €/Std., 1.234,56 €), les mêmes détecteurs. Ajouté pour les écrans hors V2 :
//   · un PLAN au format de l'app (weeks[].blocks[].titles/days/pers.perDay, comme les bancs raccord7 et f5b) : Anna le
//     mardi et le vendredi (Baustelle Nord), l'HOMONYME le jeudi (« Baustelle Ost »), Bruno le mardi (« Baustelle West ») ;
//   · une Fahrgemeinschaft de l'HOMONYME (même nom qu'Anna, autre id) le vendredi, conduite par Bruno ;
//   · une Unterkunft « Pension Erfurt Mitte » occupée par l'HOMONYME (Anna n'en a pas) ;
//   · un Fuhrpark (le véhicule d'Anna, le permis de Bruno) et un Kraftstoff (les trajets d'Anna, de Bruno, de l'homonyme).
//  Règle 4 : « Baustelle Ost » (le lieu de l'homonyme) et « Baustelle West » (celui de Bruno) ne sont jamais des lieux
//  d'Anna : les voir chez elle, c'est voir quelqu'un d'autre.
//  Aucun fichier de paie n'est lu ni importé ici.
// ============================================================
import fs from "node:fs";
import path from "node:path";

const HIER = path.dirname(new URL(import.meta.url).pathname);
const lies = (f) => JSON.parse(fs.readFileSync(path.join(HIER, f), "utf8"));

export const PROD = lies("prod-an-extrait-n.json");
export const ORDRE = lies("c2-ordre-extrait.json");

/** Les clés AUS (ni en prod, ni dans l'ordre c2) qui allument « Dein Stand » et sa forme « Mein digitaler Zwilling ». */
export const EINFACH = Object.freeze(["ma:zwilling_einfach_1213"]);
export const SICHTBAR = Object.freeze(["ma:zwilling_einfach_1213", "ma:mein_zwilling_sichtbar_1214", "ma:zwilling_erweitert_1214"]);
/** La clé du module Tagesbericht (ni en prod, ni dans l'ordre c2) : sans elle, la carte « Mein digitaler Zwilling » n'est jamais montée. */
export const MZ = Object.freeze(["tagesbericht:modul"]);
/** La clé du correctif I156 (AUS) : le monde « Dein Stand » ne retombe plus sur le NOM quand l'id du compte est connu. */
export const KORREKTUR = "ma:sicht_nur_ich_1219";

/** Les réglages : nom → liste des clés « an ». */
export function reglages() {
  // I157c prod b : prod HOTFIX7 4827b151a4 — concept:v2_echte_daten_1217 et fix:v2_namen_verdikt_1219 y sont AN (COORD2 06:36)
  const prod = [...new Set([...Object.entries(PROD.read_from).filter(([, v]) => v === "an").map(([k]) => k), "concept:v2_echte_daten_1217", "fix:v2_namen_verdikt_1219"])].sort();
  const c2 = [...new Set([...ORDRE.basis, ...ORDRE.cles.map((c) => c.cle)])].sort();
  return { prod, c2, "c2+mz": [...new Set([...c2, ...MZ])].sort(), "c2+einfach": [...new Set([...c2, ...EINFACH])].sort(), "c2+sichtbar": [...new Set([...c2, ...SICHTBAR])].sort() };
}

export const SELBST = Object.freeze({ id: "ma-selbst-11", name: "Anna Selbst" });
export const FREMD = Object.freeze({ id: "ma-fremd-77", name: "Bruno Fremd" });
export const HOMONYM = Object.freeze({ id: "ma-homonym-33", name: "Anna Selbst" });
export const STAEDTE = Object.freeze(["Dresden", "Erfurt", "Leipzig"]);
export const FREMDE_ORTE = Object.freeze(["Baustelle Ost", "Baustelle West", "Baustelle Süd"]);
/** Le seul montant que le Mitarbeiter a le droit de lire : le trajet planifié de SA propre demande — 12,60 € (la ligne seule,
 *  trajets chiffrés piégés) ou 1,06 € (le composant complet : 2 × 3,5 km, 8 l/100 km, 1,80 €/l, Weg-Toleranz de la règle lue). */
export const EIGENER_WEG = /(?:12,60|1,06)\s?€/g;

// ── Détecteurs (ceux d'I152, plus les lieux des autres) ────────────────────────────────────────────────────────────
const MONTANT = /\d[\d.,]*\s?(?:€|EUR(?![A-Za-z]))|(?:€|EUR)\s?\d[\d.,]*|\bLohn\w*|\bStundenlohn|\bStundensatz|\b18[,.]75\b|\b1[.]?234[,.]56\b/gi;
const MOTIF = /\bKrank\w*|\bUrlaub\w*|\bKur\b|\bElternzeit|\bMutterschutz|\bSonderurlaub|\bAttest|\bArzt\w*|\bUnfall\w*|\bbeurlaubt|\bKind krank/gi;
// Les LIBELLÉS DE GESTES du catalogue « In der App erledigst du » (bande Zwilling du MA, concept:jumeau_ablaeufe_1216) :
// le nom d'un geste que le Mitarbeiter peut faire LUI-MÊME (« Krankmeldung senden »), jamais le motif d'une absence de
// quelqu'un. Retirés avant la règle 2 seulement, phrase par phrase (liste fermée, relevée dans Chromium le 19.12.2026).
export const GESTEN = Object.freeze(["Urlaub beantragen (Mitarbeiter)", "Urlaub beantragen", "Krankmeldung (Mitarbeiter)", "Krankmeldung senden",
  "Mitarbeiter beantragt eine Änderung seines genehmigten Urlaubs", "Änderung eines genehmigten Urlaubs beantragen", "Arbeitsunfall melden",
  "Wartende Unfallmeldungen nachsenden", "Krankmeldung mit Unfallmeldung verknüpfen", "Antrag einreichen (Krank, Gespräch, Sonstige, Vorschuss)",
  "Schaden / Unfall melden"]);
const VILLE = new RegExp(`\\b(?:${STAEDTE.join("|")})\\b`, "g");
const AUTRE = new RegExp(`\\b(?:Bruno|Fremd|${FREMD.id}|${HOMONYM.id}|${FREMDE_ORTE.join("|")})\\b`, "g");

/**
 * Rend { regle: [extraits] } pour un texte (visible) et un html (attributs compris). Vide = conforme.
 * `eigenerWeg` : le montant du trajet de SA demande (KraftstoffPlanHinweis) est retiré avant la règle 1 — c'est un
 * montant de carburant, pas de paie ; tout autre montant reste une violation.
 */
export function verstoesse(text, html = "", { eigenerWeg = false } = {}) {
  let t = String(text || "");
  const hx = String(html || "");
  if (eigenerWeg) t = t.replace(EIGENER_WEG, "«weg»");
  const finde = (re, s) => [...new Set((s.match(re) || []).map((x) => x.trim()))];
  const out = {};
  const m = finde(MONTANT, t); if (m.length) out.paie = m;
  const ohneGesten = [...GESTEN].sort((a, b) => b.length - a.length).reduce((s, g) => s.split(g).join("«geste»"), t);
  const g = finde(MOTIF, ohneGesten); if (g.length) out.motif = g;
  const v = finde(VILLE, t + " " + hx); if (v.length) out.ville = v;
  const a = finde(AUTRE, t + " " + hx); if (a.length) out.autre = a;
  return out;
}

// ── Le monde de la page (source JS, inséré dans la scène) ─────────────────────────────────────────────────────────────
export const WELT_QUELLE = `
const SELBST = ${JSON.stringify(SELBST)}, FREMD = ${JSON.stringify(FREMD)}, HOMONYM = ${JSON.stringify(HOMONYM)};
const MONTAG = "2026-12-14";
const PERSONEN = [
  { ...SELBST, wohnort: "Leipzig", stadt: "Leipzig", stundenlohn: 18.75, lohn: { betrag: 1234.56 } },
  { ...FREMD, wohnort: "Dresden", stadt: "Dresden", stundenlohn: 18.75, abwesend: { grund: "Krankheit", von: "2026-12-16", bis: "2026-12-18" } },
  { ...HOMONYM, wohnort: "Erfurt", stadt: "Erfurt", stundenlohn: 18.75, abwesend: { grund: "Urlaub", von: "2026-12-16", bis: "2026-12-16" } },
];
// le plan, au format de l'app : bloc 0 = Baustelle Nord (Anna mardi et vendredi), bloc 1 = Baustelle Ost (l'HOMONYME jeudi),
// bloc 2 = Baustelle West (Bruno mardi). Le jeudi d'Anna (Urlaub) n'est pas planifié.
const leer7 = () => Array.from({ length: 7 }, () => ({}));
const zelle = (p, tage) => ({ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { funktion: "SiPo", gemeldet: p.name, maId: p.id, grund: p.abwesend ? p.abwesend.grund : "", stundenlohn: 18.75 } : {})) });
const block = (titel, tage, uhr, pers) => ({ titles: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? titel : "")),
  days: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { status: "Erfolgreich", uhrzeit: uhr } : {})), pers });
const PLANWOCHE = { tag: "14.12-20.12.26", monday: MONTAG, kw: 51,
  blocks: [block("Baustelle Nord", [1, 4], "07:00-15:30", [zelle(SELBST, [1, 4])]), block("Baustelle Ost", [3], "10:00-18:00", [zelle(HOMONYM, [3])]),
    block("Baustelle West", [1], "05:00-13:00", [zelle(FREMD, [1])]),
    // I157c : l'HOMONYME SANS id — une case relue sans maId (planWirkung.js l. 53), mercredi après-midi, « Baustelle Süd »
    block("Baustelle Süd", [2], "14:00-20:00", [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 2 ? { funktion: "SiPo", gemeldet: HOMONYM.name } : {})) }])],
  personen: PERSONEN, mitarbeiter: PERSONEN,
  abwesenheiten: PERSONEN.filter((p) => p.abwesend).map((p) => ({ maId: p.id, name: p.name, grund: p.abwesend.grund, ort: p.wohnort })),
  lohn: { summe: 1234.56, satz: 18.75 } };
const WEEKS = [{ tag: "07.12-13.12.26", monday: "2026-12-07", blocks: [] }, PLANWOCHE, { tag: "21.12-27.12.26", monday: "2026-12-21", blocks: [] }];
const SD = { mitarbeiter: PERSONEN, preis: 1.8 };
const ANTRAEGE = [
  { id: "a1", typ: "krank", status: "genehmigt", mitarbeiterId: FREMD.id, name: FREMD.name, grund: "Krankheit", von: "2026-12-16", bis: "2026-12-18", ort: "Dresden" },
  { id: "a2", typ: "urlaub", status: "genehmigt", mitarbeiterId: HOMONYM.id, name: HOMONYM.name, grund: "Urlaub", von: "2026-12-16", bis: "2026-12-16" },
  { id: "a3", typ: "urlaub", status: "genehmigt", mitarbeiterId: SELBST.id, name: SELBST.name, grund: "Urlaub", von: "2026-12-17", bis: "2026-12-17" },
];
// la Fahrgemeinschaft de l'HOMONYME (même nom qu'Anna, autre id), le vendredi d'Anna, conduite par Bruno
const FG = [{ id: "fg-h", datum: "2026-12-18", status: "Bestätigt", baustelle: "Baustelle Nord",
  fahrer: { maId: FREMD.id, name: FREMD.name, wohnort: "Dresden" }, mitfahrer: [{ maId: HOMONYM.id, name: HOMONYM.name, wohnort: "Erfurt" }], empfangen: {}, absagen: {} },
  // I157c : la Fahrgemeinschaft de la case SANS id (mercredi, Baustelle Süd) — la place du passager n'a pas d'id, seulement le nom
  { id: "fg-o", datum: "2026-12-16", status: "Bestätigt", baustelle: "Baustelle Süd",
    fahrer: { maId: FREMD.id, name: FREMD.name, wohnort: "Dresden" }, mitfahrer: [{ name: HOMONYM.name }], empfangen: {}, absagen: {} }];
// l'Unterkunft de l'HOMONYME (Anna n'en a pas)
const UNTERKUENFTE = [{ id: "uk-h", name: "Pension Erfurt Mitte", ort: "Erfurt", belegungen: [{ maId: HOMONYM.id, name: HOMONYM.name, von: "2026-12-14", bis: "2026-12-20" }] }];
const FUHRPARK = { fahrzeuge: [{ id: "fz1", kennzeichen: "L-AS 11", typ: "auto", status: "verfuegbar", mitarbeiterId: SELBST.id, tuevBis: "2027-06-30" },
  { id: "fz2", kennzeichen: "DD-BF 77", typ: "auto", status: "verfuegbar", mitarbeiterId: FREMD.id, tuevBis: "2027-06-30" }],
  zuordnungen: [], einstellungen: {}, ereignisse: [{ fahrzeugId: "fz2", typ: "unfall", panneStatus: "gemeldet", datum: "2026-12-15", grund: "Unfall Bruno" }], kfzKosten: [], versicherungen: [],
  fuehrerscheine: { [SELBST.id]: { klasse: "B", gueltigBis: "2030-01-01" }, [FREMD.id]: { klasse: "B", gueltigBis: "2026-12-01" }, [HOMONYM.id]: { klasse: "B", gueltigBis: "2026-12-20" } } };
// la Lage de Heute (celle d'Anna) : sa pièce qui expire, et rien d'autre
const LAGE = { horizonte: [{ id: "monat", nachweise: { gelesen: true, liste: [{ stueck: { name: "Sehtest G25", gueltigBis: "2026-12-30" }, schichten: [{ datum: "2026-12-18" }] }] } }] };
// « Für dich » : la tâche la plus pressante, avec des montants dans le sous-texte (ohneBetrag doit les retirer)
const JETZT = { verb: "Kraftstoff-Beleg nachreichen", sub: "KA-118 · 68,40 € · Lohnabzug 18,75 €", due: "heute" };
// les trajets chiffrés (wochenVerbrauch → zeilen[].fahrten) : le sien (12,60 €), celui de Bruno, celui de l'homonyme
const FAHRTEN = [
  { schichtId: "s-fr", km: 7, eur: 12.6, datumIso: "2026-12-18", baustelle: "Baustelle Nord", maId: SELBST.id },
  { schichtId: "s-br", km: 120, eur: 18.75, datumIso: "2026-12-15", baustelle: "Baustelle West", maId: FREMD.id, name: FREMD.name, grund: "Krankheit", wohnort: "Dresden" },
  { schichtId: "s-ho", km: 300, eur: 1234.56, datumIso: "2026-12-17", baustelle: "Baustelle Ost", maId: HOMONYM.id, name: HOMONYM.name, wohnort: "Erfurt" },
];
// la semaine que lit « Meine Woche » (Kraftstoff) : adresses des chantiers, « Auto » sur les cases — Anna vendredi (Baustelle
// Nord, 3,5 km de chez elle), l'HOMONYME jeudi (Baustelle Ost, Erfurt, 150 km) ; son véhicule : 8 l/100 km
const HEIM = "Heimweg 11, 04103 Leipzig";
const KF_ADR = { nord: "Nordstr. 1, 04109 Leipzig", ost: "Oststr. 3, 99084 Erfurt" };
const kfZelle = (p, t) => ({ perDay: Array.from({ length: 7 }, (_, d) => (d === t ? { funktion: "SiPo", gemeldet: p.name, maId: p.id, auto: "x" } : {})) });
const kfBlock = (titel, t, addr, p) => ({ titles: Array.from({ length: 7 }, (_, d) => (d === t ? titel : "")), addr,
  days: Array.from({ length: 7 }, (_, d) => (d === t ? { status: "Erfolgreich", uhrzeit: "07:00-15:00" } : {})), pers: [kfZelle(p, t)] });
const KFWOCHE = { tag: "14.12-20.12.26", monday: MONTAG, blocks: [kfBlock("Baustelle Nord", 4, KF_ADR.nord, SELBST), kfBlock("Baustelle Ost", 3, KF_ADR.ost, HOMONYM)] };
const KF_FAHRZEUGE = [{ id: "fz1", kennzeichen: "L-AS 11", verbrauch: 8, mitarbeiterId: SELBST.id, status: "verfuegbar" }];
const Q = { onTab: () => {}, onChat: () => {}, onSchicht: () => {}, onProfil: () => {}, nurLesen: false, me: { ...SELBST }, data: { weeks: WEEKS, stammdaten: SD },
  mappe: { kollegen: [{ ...FREMD, grund: "Krankheit", wohnort: "Dresden" }], ich: { ...SELBST, wohnort: "Leipzig" } },
  antraege: ANTRAEGE, lohn: { betrag: 1234.56, stundenlohn: 18.75 } };
// les lectures que les écrans font d'eux-mêmes, servies d'avance (aucune requête) : clé → donnée
const VORAB = [
  [["fuhrpark", "uebersicht"], FUHRPARK],
  [["unterkunft"], UNTERKUENFTE],
  [["kraftstoff", "verbrauch-regeln"], { schwelleProzent: 10 }],
  [["kraftstoff", "uebersicht", SELBST.id], { anfragen: [], bewegungen: [], saldo: 0, chats: [], lohnabzuege: [{ betrag: 18.75 }] }],
  [["kraftstoff", "fahrzeuge"], KF_FAHRZEUGE],
  [["kraftstoff", "meine-woche", "2026-12-16"], KFWOCHE],
  [["sonstige_antraege", "uebersicht"], ANTRAEGE],
  [["zwilling-ma", "antraege"], ANTRAEGE],
  [["zwilling-ma", "ist"], {}],
  [["ln", "state"], {}],
];
`;
