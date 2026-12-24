// ============================================================
//  JUMEAU-3 · 24.12.2026 — « ZIEL UMGEKEHRT » ET « STRATEGIE » LISENT LES MÊMES SOURCES QUE LE MOTEUR.
//  Clé `zwilling:ziel_alle_quellen_1224` (AUS par défaut ; fiche docs/schalter/zwilling-ziel-alle-quellen-1224.md). AUS : rien n'est
//  lu ni calculé ici, les deux cartes rendent ce qu'elles rendaient hier, à l'octet.
//
//  LE DÉFAUT : ces deux cartes partaient de `realZustand`, qui écrivait en dur « Fahrzeuge, Unterkunft, Material : nicht gelesen » et ne
//  recevait pas les Mitarbeiter-Dokumente. L'écran le disait à chaque fois, même quand l'app avait tout chargé ; aucune variante ne pouvait
//  devenir « bereit ».
//  LA RÈGLE : la lecture du moteur (anschlussLesen, les 15 sources) et son calcul (gesamtPruefen), sur l'horizon de la carte. De là :
//   · l'état VRAI de chaque source (lue ou non) ;
//   · pour chaque Schicht, ce que disent véhicule, lit et matériel : « bereit », « zu bestätigen », « nicht möglich » ;
//   · une variante dont une Schicht n'est pas « bereit » dans un de ces trois domaines n'est jamais « bereit » : elle est « zu bestätigen »,
//     et la ligne du domaine dit combien de Schichten et d'heures sont « nicht möglich » telles que planifiées. Les heures de la variante ne changent pas.
//  La recherche elle-même (qui replace des personnes) ne change pas : les véhicules, lits et articles restent ceux du plan.
//  Rien n'est écrit. Aucun nom, aucun montant de paie (juges RICHTER_OHNE_LOHN).
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";
import { anschlussLesen } from "../../anschluss/lesen.js";
import { gesamtRechnen, DOMAENE_NAME, SCHICHT_DOMAENEN } from "../../anschluss/gesamtEcht.js";
import { RICHTER_OHNE_LOHN, hfAbdeckungAn, serverSperreAn } from "../../anschluss/juges/richter.js";
import { v2Werkzeuge } from "../../anschluss/werkzeugTor.js";
import { fahrerEchtAn } from "../../anschluss/fahrerEchtSchalter1219.js"; import { fahrerAusApp } from "../../ressourcen/lesen/fahrzeugeLesen.js";
import { schlechtester } from "../../kern/verdikt.js"; import { stundenText, berlinMinuten, berlinTeile } from "../../kern/zeit.js";

export const ZIEL_ALLE_QUELLEN_SCHALTER = "zwilling:ziel_alle_quellen_1224";
export const zielAlleQuellenAn = (an = schalterAn) => { try { return an(ZIEL_ALLE_QUELLEN_SCHALTER) === true; } catch { return false; } };
//  DEUXIÈME PAS (24.12, clé `zwilling:ziel_mittel_suche_1224`, AUS par défaut ; fiche docs/schalter/zwilling-ziel-mittel-suche-1224.md) :
//  véhicule, lit et matériel sont recalculés par le moteur AVEC L'ÉQUIPE DE CHAQUE VARIANTE (plus « wie geplant »), et la Langzeitmiete
//  est une option calculée. N'a de sens qu'avec la première clé allumée.
export const ZIEL_MITTEL_SUCHE_SCHALTER = "zwilling:ziel_mittel_suche_1224";
export const zielMittelSucheAn = (an = schalterAn) => { try { return an(ZIEL_ALLE_QUELLEN_SCHALTER) === true && an(ZIEL_MITTEL_SUCHE_SCHALTER) === true; } catch { return false; } };

//  TROISIÈME PAS (24.12, clé `zwilling:ziel_mittel_stunden_1224`, AUS par défaut ; fiche docs/schalter/zwilling-ziel-mittel-stunden-1224.md) :
//  les heures « möglich » d'un plan ne comptent plus une Schicht que véhicule, lit ou matériel refusent avec l'équipe de ce plan.
//  N'a de sens qu'avec les deux premières clés allumées.
export const ZIEL_MITTEL_STUNDEN_SCHALTER = "zwilling:ziel_mittel_stunden_1224";
export const zielMittelStundenAn = (an = schalterAn) => { try { return zielMittelSucheAn(an) && an(ZIEL_MITTEL_STUNDEN_SCHALTER) === true; } catch { return false; } };

//  QUATRIÈME PAS (24.12, clé `zwilling:ziel_fahrer_zuerst_1224`, AUS par défaut ; fiche docs/schalter/zwilling-ziel-fahrer-zuerst-1224.md) :
//  à valeur égale, la recherche essaie d'abord, sur un poste ouvert, une personne qui a un véhicule dans la période (Zuordnung du Fuhrpark),
//  puis une personne au permis valable. Ne vaut qu'avec les deux premières clés.
export const ZIEL_FAHRER_ZUERST_SCHALTER = "zwilling:ziel_fahrer_zuerst_1224";
export const zielFahrerZuerstAn = (an = schalterAn) => { try { return zielMittelSucheAn(an) && an(ZIEL_FAHRER_ZUERST_SCHALTER) === true; } catch { return false; } };

/** Le nom que `realZustand` donne à la source ← les sources du registre qui la portent. */
export const MITTEL_QUELLEN = Object.freeze({ Fahrzeuge: ["Fahrzeuge", "Fahrzeug-Zuordnungen"], Unterkunft: ["Unterkünfte"], Material: ["Material", "Material-Bewegungen"] });
const WORT = Object.freeze({ bereit: "bereit", zu_bestaetigen: "zu bestätigen", nicht_moeglich: "nicht möglich" });
const FELDER = ["weeks", "sd", "verf", "antraege", "qualis", "fuhrpark", "material", "unterkuenfte", "katalog", "schulungen", "maDokumente", "dokumentTypen", "vertretungsplan", "fuehrerscheine", "bestaetigungen"];
const L = (v) => (Array.isArray(v) ? v : null);
let ZULETZT = null;   // une lecture par état de l'app et par horizon (les deux cartes et leurs lignes la partagent)

/** Les verdicts du moteur, rangés : par Schicht (`je`), par domaine (`zeilen`), et l'état d'ensemble. `nur` : seulement ces Schichten. */
function auswerten(g, nur = null) {
  const je = new Map(), zahl = Object.fromEntries(SCHICHT_DOMAENEN.map((d) => [d, { bereit: 0, zu_bestaetigen: 0, nicht_moeglich: 0, minuten: 0 }]));
  for (const e of g.jeEngagement || []) {
    if (nur && !nur.has(e.engagementId)) continue;
    const d = e.domaene || {}, da = SCHICHT_DOMAENEN.filter((x) => d[x]);
    for (const x of da) if (zahl[x][d[x].zustand] != null) { zahl[x][d[x].zustand] += 1; if (d[x].zustand === "nicht_moeglich") zahl[x].minuten += (e.minuten && e.minuten.gefordert) || 0; }
    je.set(e.engagementId, { zustand: da.length ? schlechtester(da.map((x) => d[x].zustand)) : "bereit",
      offen: da.filter((x) => d[x].zustand === "zu_bestaetigen").map((x) => DOMAENE_NAME[x]), blockiert: da.filter((x) => d[x].zustand === "nicht_moeglich").map((x) => DOMAENE_NAME[x]),
      fahrzeug: d.fahrzeug ? d.fahrzeug.zustand : null, fahrerFehlt: !!(d.fahrzeug && Array.isArray(d.fahrzeug.fehlend) && d.fahrzeug.fehlend.some((f) => f && f.funktion === "fahrer")), domaene: Object.fromEntries(da.map((x) => [x, { zustand: d[x].zustand }])), minuten: (e.minuten && e.minuten.gefordert) || 0, baustelle: e.baustelle, segment: e.segment });
  }
  const zeilen = SCHICHT_DOMAENEN.filter((d) => zahl[d].bereit + zahl[d].zu_bestaetigen + zahl[d].nicht_moeglich > 0)
    .map((d) => `${DOMAENE_NAME[d]}: ${["bereit", "zu_bestaetigen", "nicht_moeglich"].filter((z) => zahl[d][z] || z === "bereit").map((z) => `${zahl[d][z]} ${WORT[z]}${z === "nicht_moeglich" && zahl[d].minuten ? ` (${stundenText(zahl[d].minuten)})` : ""}`).join(", ")}`);
  return { je, zeilen, zustand: je.size ? schlechtester([...je.values()].map((x) => x.zustand)) : "bereit" };
}

/**
 * La lecture du moteur sur l'horizon. → null (clé AUS, ou plan non chargé), sinon
 *   { quellen: { Fahrzeuge|Unterkunft|Material: "gelesen"|"nicht gelesen" }, je: Map(engagementId → { zustand, offen: [Name], blockiert: [Name] }),
 *     zeilen: [« Fahrzeug: 24 bereit, 2 zu bestätigen, 1 nicht möglich »], zustand }
 */
export function mittelImHorizont(stand, von, bis, { an = zielAlleQuellenAn, lesen = anschlussLesen, rechnen = gesamtRechnen } = {}) {
  if (!an() || !stand || !L(stand.weeks) || !stand.weeks.length || !von || !bis) return null;
  const k = [...FELDER.map((f) => stand[f] ?? null), von, bis];
  if (ZULETZT && ZULETZT.k.length === k.length && ZULETZT.k.every((x, i) => x === k[i])) return ZULETZT.wert;
  let wert;
  try {
    const W = v2Werkzeuge(), s = stand;
    const a = lesen({ weeks: s.weeks ?? null, sd: s.sd ?? null, verf: s.verf ?? null, antraege: s.antraege ?? null, qualis: s.qualis ?? null,
      fuhrpark: s.fuhrpark ?? null, material: s.material ?? null, unterkuenfte: s.unterkuenfte ?? null, katalog: s.katalog ?? null, schulungen: s.schulungen ?? null,
      maDokumente: s.maDokumente ?? null, dokumentTypen: s.dokumentTypen ?? null, vertretungsplan: s.vertretungsplan ?? null, fuehrerscheine: fahrerEchtAn() ? s.fuehrerscheine ?? null : null, bestaetigungen: s.bestaetigungen ?? null },
    { von, bis, richter: RICHTER_OHNE_LOHN, abdeckungAn: hfAbdeckungAn(), serverSperreAn: serverSperreAn(), werkzeuge: W });
    const { g } = rechnen(a, s, { werkzeuge: W, fahrerEcht: fahrerEchtAn() });
    const q = a.quellen || {};
    const quellen = Object.fromEntries(Object.entries(MITTEL_QUELLEN).map(([name, l]) => [name, l.every((x) => q[x] === "gelesen") ? "gelesen" : "nicht gelesen"]));
    wert = Object.freeze({ quellen, ...auswerten(g), lesung: a, stand: s, opt: { werkzeuge: W, fahrerEcht: fahrerEchtAn() } });
  } catch { wert = null; }   // un état illisible : comme la clé éteinte (« nicht gelesen »), jamais une page cassée
  ZULETZT = { k, wert };
  return wert;
}
export function _mittelLeeren() { ZULETZT = null; }

/** Ce que `realZustand` reçoit de plus : les documents (jugés par le Richter sans paie) et l'état vrai des trois sources. AUS : `echt` tel quel. */
export function echtMitAllem(stand, echt, m) {
  if (!m) return { echt, mittelQuellen: null };
  return { echt: { ...(echt || {}), richter: (echt && echt.richter) || RICHTER_OHNE_LOHN, antraege: (echt && echt.antraege) ?? L(stand.antraege), qualis: (echt && echt.qualis) ?? L(stand.qualis), schulungen: (echt && echt.schulungen) ?? L(stand.schulungen),
    maDokumente: L(stand.maDokumente), dokumentTypen: L(stand.dokumentTypen), serverSperreAn: serverSperreAn() }, mittelQuellen: m.quellen };
}

/** L'état d'une variante avec ses Schichten : jamais « bereit » si véhicule, lit ou matériel d'une de ses Schichten ne l'est pas. */
export function zustandMitMitteln(zustand, engagementIds, m) {
  if (!m) return zustand;
  const offen = (Array.isArray(engagementIds) ? engagementIds : []).some((id) => { const z = (m.je.get(id) || {}).zustand; return z && z !== "bereit"; });
  return offen ? schlechtester([zustand, "zu_bestaetigen"]) : zustand;
}

// ------------------------------------------------------------
//  DEUXIÈME PAS · `zwilling:ziel_mittel_suche_1224` (AUS : rien de ce qui suit n'est appelé).
// ------------------------------------------------------------
const liste = (v) => (Array.isArray(v) ? v : []);
const sig = (z) => `${z.ressourceId}|${z.engagementId}|${z.rolle}`;
const OFFEN = 9e12;   // « pas de fin connue », comme ressourcen/lesen/fahrzeugeLesen.js

/**
 * Véhicule, lit et matériel des Schichten d'UNE variante, recalculés par le moteur avec l'équipe de cette variante : les personnes
 * qu'elle place tiennent leur poste, donc le conducteur, la Zuordnung du Fuhrpark et le nombre de lits sont ceux de CETTE équipe.
 * Un renfort externe est une personne fictive (jamais sûre). → null (clé AUS, pas de lecture) ou { je, zeilen, zustand }.
 */
export function mittelMitTeam(m, variante, { an = zielMittelSucheAn, rechnen = gesamtRechnen } = {}) {
  if (!m || !m.lesung || !variante || !an()) return null;
  try {
    const e0 = m.lesung.eingabe, nur = new Set(liste(variante.abgedeckt));
    const da = new Set(liste(e0.zuteilungen).map(sig));
    const neu = liste(variante.zuteilungen).filter((z) => z && z.ressourceId && z.engagementId && z.segment && !da.has(sig(z)));
    if (!neu.length) return auswerten({ jeEngagement: [...m.je].map(([engagementId, x]) => ({ engagementId, baustelle: x.baustelle, segment: x.segment, minuten: { gefordert: x.minuten }, domaene: x.domaene })) }, nur);
    const bekannt = new Set(liste(e0.ressourcen).map((r) => r.id)), fremd = new Map();
    for (const z of neu) {
      if (bekannt.has(z.ressourceId)) continue;
      const r = fremd.get(z.ressourceId) || { typ: "person", id: z.ressourceId, verfuegbar: [], eigenschaften: { funktionen: {}, fiktiv: true } };
      r.verfuegbar.push({ ...z.segment });
      const f = r.eigenschaften.funktionen[z.rolle] || { gueltig: [], offen: [], abgelaufen: [], gesperrt: [] };
      f.offen.push({ ...z.segment }); r.eigenschaften.funktionen[z.rolle] = f; fremd.set(z.ressourceId, r);
    }
    const a2 = { ...m.lesung, eingabe: { ...e0, zuteilungen: [...liste(e0.zuteilungen), ...neu.map((z) => ({ ressourceId: z.ressourceId, engagementId: z.engagementId, segment: { ...z.segment }, rolle: z.rolle }))],
      ressourcen: [...liste(e0.ressourcen), ...fremd.values()] } };
    return auswerten(rechnen(a2, m.stand, m.opt).g, nur);
  } catch { return null; }
}

/**
 * La Langzeitmiete, calculée : `anzahl` véhicules de location de plus à partir de `ab` (AAAA-MM-JJ), le moteur des véhicules refait
 * tout son couplage. Une Schicht compte si son véhicule était « nicht möglich » et ne l'est plus. Un véhicule de location n'est
 * jamais « bereit » (le loueur n'a pas confirmé) et ses places ne sont pas mesurées : rien n'est supposé.
 * → null (clé AUS, véhicules non lus) ou { minuten, schichten: [{ engagementId, baustelle, segment }], anzahl,
 *   ohneFahrer : Schichten qui restent « nicht möglich » parce que le conducteur manque (une location n'y change rien) }.
 */
export function langzeitmieteRechnen(m, { ab, anzahl = 1 } = {}, { an = zielMittelSucheAn, rechnen = gesamtRechnen } = {}) {
  if (!m || !m.lesung || !ab || !an() || m.quellen.Fahrzeuge !== "gelesen") return null;
  try {
    const fz = m.lesung.welt.fahrzeug, n = Math.max(1, Math.trunc(Number(anzahl) || 1));
    if (!fz || !Array.isArray(fz.fahrzeuge)) return null;
    const miet = Array.from({ length: n }, (_, i) => ({ typ: "fahrzeug", id: `langzeitmiete:${i + 1}`, verfuegbar: [{ von: berlinMinuten(ab, "00:00"), bis: OFFEN }],
      eigenschaften: { kennzeichen: "Mietfahrzeug", status: "verfuegbar", sperre: null, sitze: null, reserve: null, zulaessigFuer: null, extern: true } }));
    const a2 = { ...m.lesung, welt: { ...m.lesung.welt, fahrzeug: { ...fz, fahrzeuge: [...fz.fahrzeuge, ...miet] } } };
    const nach = auswerten(rechnen(a2, m.stand, m.opt).g).je;
    const schichten = [...m.je].filter(([id, x]) => x.fahrzeug === "nicht_moeglich" && nach.get(id) && nach.get(id).fahrzeug !== "nicht_moeglich")
      .map(([engagementId, x]) => ({ engagementId, baustelle: x.baustelle, segment: x.segment, minuten: x.minuten }));
    const ohneFahrer = [...m.je].filter(([id, x]) => x.fahrzeug === "nicht_moeglich" && nach.get(id) && nach.get(id).fahrzeug === "nicht_moeglich" && nach.get(id).fahrerFehlt).length;
    return { minuten: schichten.reduce((s, x) => s + x.minuten, 0), schichten, anzahl: n, ohneFahrer };
  } catch { return null; }
}
/**
 * Les heures d'un plan que véhicule, lit ou matériel refusent avec SON équipe (`mt` = mittelMitTeam de ce plan) : chaque Schicht
 * compte une fois, même refusée par deux domaines. → null (clé AUS, pas de calcul) ou { minuten, schichten, wegen: [Name], text }.
 */
export function ohneMittel(mt, abgedeckt, { an = zielMittelStundenAn } = {}) {
  if (!mt || !mt.je || !an()) return null;
  let minuten = 0, schichten = 0; const wegen = new Set();
  for (const id of liste(abgedeckt)) {
    const x = mt.je.get(id);
    if (!x || !x.blockiert.length) continue;
    minuten += x.minuten; schichten += 1; for (const n of x.blockiert) wegen.add(n);
  }
  const namen = Object.values(DOMAENE_NAME).filter((n) => wegen.has(n));
  return { minuten, schichten, wegen: namen, text: minuten ? `${stundenText(minuten)} nicht mitgezählt: ${namen.join(", ")} fehlt in ${schichten} ${schichten === 1 ? "Schicht" : "Schichten"}` : "" };
}

/**
 * Le départage « d'abord qui amène un véhicule » pour la recherche (`mandat.vorzug`, ziel/vorzugRang.js) : une affectation vaut 2 si la personne
 * a un véhicule ce jour-là (Zuordnung du Fuhrpark), 1 si son permis est valable (seulement si les permis sont lus, fix:v2_fahrer_echt_1219),
 * 0 sinon ; véhicules, lits et renforts externes : 0. Ne joue qu'entre solutions que le classement 8.2 laisse à égalité.
 * → null (clé AUS, aucune Zuordnung et aucun permis : rien à départager) ou la fonction.
 */
export function fahrerVorzug(stand, bis, { an = zielFahrerZuerstAn, werkzeuge = null, echt = fahrerEchtAn } = {}) {
  if (!stand || !an()) return null;
  const t = (v) => String(v == null ? "" : v).trim(), tag = (v) => t(v).slice(0, 10);
  const zu = liste(stand.fuhrpark && stand.fuhrpark.zuordnungen).filter((z) => z && z.fahrzeugId && t(z.mitarbeiterId) && t(z.von)).map((z) => ({ id: t(z.mitarbeiterId), von: tag(z.von), bis: t(z.bis) ? tag(z.bis) : "9999-12-31" }));
  const gueltig = new Map();
  const permis = (id) => {
    if (gueltig.has(id)) return gueltig.get(id);
    let ok = false;
    try { ok = echt() && !!stand.fuehrerscheine && typeof stand.fuehrerscheine === "object" && fahrerAusApp({ personIds: [id], fuehrerscheine: stand.fuehrerscheine, bis: berlinMinuten(bis, "00:00") }, werkzeuge || v2Werkzeuge())[0].fuehrerschein === "gueltig"; } catch { ok = false; }
    gueltig.set(id, ok);
    return ok;
  };
  if (!zu.length && !(echt() && stand.fuehrerscheine)) return null;
  return (z) => {
    const id = t(z && z.ressourceId), rolle = t(z && z.rolle);
    if (!id || id.startsWith("extern:") || rolle === "fahrzeug" || rolle === "bett" || rolle === "artikel" || !z.segment) return 0;
    const d = berlinTeile(z.segment.von).tag;
    return zu.some((x) => x.id === id && x.von <= d && x.bis >= d) ? 2 : permis(id) ? 1 : 0;
  };
}
/** Les critères 8.2 d'une sortie de zielSuche (tout sauf le choix des personnes à égalité) — même garde que szenario/praeferenzen1220.js. */
const kriterien = (r) => JSON.stringify([(r && Array.isArray(r.varianten) ? r.varianten : []).map((v) => v && [v.key, v.abgedeckt,
  v.volumen && v.volumen.minuten, v.kosten && [v.kosten.summe, v.kosten.bekannt, v.kosten.vollstaendig, (v.kosten.fehlt || []).length],
  (v.reserve || []).length, v.aenderungen, (v.abhaengigkeiten || []).length, v.zustand])]);
/**
 * La recherche avec ce départage, GARDÉE : on calcule aussi sans, et on ne garde le résultat « avec » que si tous les critères 8.2 sont les
 * mêmes (un départage local peut coûter une unité de réserve une fois les composantes réunies). `vorzug` null : la recherche d'hier, elle-même.
 */
export function sucheMitVorzug(suche, vorzug) {
  if (typeof vorzug !== "function") return suche;
  return (mandat, zustand, opt) => {
    const ohne = suche(mandat, zustand, opt);
    try { const mit = suche({ ...mandat, vorzug }, zustand, opt); return kriterien(mit) === kriterien(ohne) ? mit : ohne; } catch { return ohne; }
  };
}

const datum = (min) => { const t = berlinTeile(min); return `${t.tag.slice(8, 10)}.${t.tag.slice(5, 7)}.${t.tag.slice(0, 4)} ${t.uhr}`; };
/** Sous l'option « Langzeitmiete » : la même forme que entlastungAusZustand (jamais « Belegt » : le loueur n'a pas confirmé). */
export function langzeitmieteEntlastung(m, option, mit = {}) {
  const l = option && option.art === "langzeitmiete" ? langzeitmieteRechnen(m, { ab: option.verfuegbarAb, anzahl: option.anzahl }, mit) : null;
  if (!l) return null;
  const n = l.schichten.length, wort = l.anzahl === 1 ? "1 Mietfahrzeug" : `${l.anzahl} Mietfahrzeuge`;
  const schichten = l.schichten.map((x) => Object.freeze({ baustelle: x.baustelle && x.baustelle !== "—" ? x.baustelle : "eine Baustelle", von: datum(x.segment.von), bis: datum(x.segment.bis) }));
  return Object.freeze({ gelesen: true, belegt: false, minuten: l.minuten, schichten, verloren: 0, offen: l.anzahl, quellenFehlen: [],
    text: n ? `Prüfhinweis: ${stundenText(l.minuten)} möglich in ${n} ${n === 1 ? "Schicht" : "Schichten"}, erst prüfen – ${wort} noch nicht bestätigt; Plätze nicht gemessen`
      : `Prüfhinweis: keine Schicht wird durch ${wort} möglich${l.ohneFahrer ? `; in ${l.ohneFahrer} ${l.ohneFahrer === 1 ? "Schicht" : "Schichten"} fehlt der Fahrer, nicht das Fahrzeug` : ""}` });
}
