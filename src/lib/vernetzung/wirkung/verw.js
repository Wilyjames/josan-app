// ============================================================
//  VERNETZUNG V6.verw.1a (17.12.2026, B5) — BRANCHEMENT DU DOMAINE verw : LES ABWEICHUNGEN (registre des
//  Nichtkonformitäten, src/lib/audit/nichtkonformitaeten.js). Clé vernetzung:wirkung_verw_1217 (avec la maîtresse et
//  vernetzung:ausfuehrer_1217) ; chargé par lauf.js SEULEMENT sous la clé.
//  Chaque pas de la dissection D4 (docs/ablaeufe-1216/dissection/D4.json, « regel » et « stufen ») devient un geste :
//    - le déclencheur réutilise la reconnaissance du module (nkStatus, nkSchritteVorAbschluss, nkOffeneSchritte) ;
//    - `ausfuehren` appelle LA porte du registre (schliessen, wiedereroeffnen, bewerten, massnahmeHinzufuegen), avec ses
//      droits et ses refus (la garde torWache juge le compte ouvert) ; un refus du registre → l'ordre est « fehler » ;
//    - les plafonds suivent la dissection (« 4 = aucun », « jamais seul ») et sont dits en allemand.
//  Ablauf → pas → geste :
//    D4.audit.nkAbschlussTl       1 nkSchliessen        → nk.schliessen       (≤ 4 si « gering, nicht wesentlich », sinon ≤ 3 ; Rückgängig = wiedereroeffnen)
//                                 2 nkWiedereroeffnen   → nk.wiedereroeffnen  (≤ 3 : rouvrir défait une décision)
//    D4.audit.nkBewertungQm       1 nkErfassen          → nk.erfassen         (≤ 1 : le déclencheur des sources viendra avec V8)
//                                 2 nkBewerten          → nk.bewerten         (≤ 4 avec un cas antérieur jugé, sinon ≤ 2 ; Rückgängig = bewertungZuruecknehmen, 24.12)
//                                 3 nkUrsacheFesthalten → nk.ursache          (≤ 2 : l'analyse reste humaine)
//    D4.audit.nkErklaerungMa      1 nkErklaerungAbgeben → nk.erklaerung       (≤ 1 : parole du Mitarbeiter)
//    D4.audit.nkMassnahmeEinsatz  1 nkSofortmassnahme   → nk.sofortmassnahme  (≤ 2 : arrêter un chantier reste humain)
//                                 2 nkMassnahmeHinzuf.  → nk.massnahme        (≤ 4 avec la mesure d'un cas antérieur, sinon ≤ 2 ; Rückgängig = massnahmeZurueckziehen)
//                                 3 nkKorrekturMelden   → nk.korrektur        (≤ 2 : la déclaration engage le responsable)
//    D4.audit.nkMeldungMitarbeiter 1 nkMelden           → nk.melden           (≤ 1 : acte du Mitarbeiter)
//    D4.audit.nkWirksamkeitQm     1 nkWirksamkeitPruefen → nk.wirksamkeit     (≤ 2 : la preuve reste au QM)
//  Brouillons : des ids et des mots-clés (schwere, frist), jamais le nom d'une personne ; une mesure reprise d'un cas
//  antérieur est relue au registre au moment d'agir.
//  V6.verw.1b : l'Audit-Mappe et le Nachfassen du QM vivent dans verwAudit.js et sont enregistrés ici (même clé, même morceau).
//  V6.verw.1c : l'Arbeitsunfall vit dans verwUnfall.js, enregistré de même ; V6.verw.1d : les Dateien dans verwDateien.js (Ablage) et verwDokumente.js (Dokumente) ; V6.verw.1e : le Datencenter dans verwDatencenter.js ; V6.verw.2a : le registre dans verwRegister.js ; V6.verw.2b–2c : verwStamm.js.
// ============================================================
import { gesteRegistrieren } from "../gesten.js";
import { ausloeserRegistrieren } from "../lauf.js";
import { nichtkonformitaetenRepository as repo, nkStatus, nkSchritteVorAbschluss, nkOffeneSchritte } from "../../audit/nichtkonformitaeten.js";
import { berlinTag, berlinTagPlus } from "../../dates.js";
import { nkRueckweg } from "../../../modules/audit/rueckweg1224.js"; import { wer } from "../wer.js"; import { packen, auspacken, geschrieben } from "../../rueckweg.js";   // A1 24.12 : le retour de l'évaluation
import { VERW_AUDIT_GESTEN, VERW_AUDIT_AUSLOESER, istAuditKorrektur } from "./verwAudit.js";   // V6.verw.1b : Audit-Mappe et Nachfassen QM
import { VERW_UNFALL_GESTEN, VERW_UNFALL_AUSLOESER } from "./verwUnfall.js";   // V6.verw.1c : Arbeitsunfall
import { VERW_DATEIEN_GESTEN, VERW_DATEIEN_AUSLOESER } from "./verwDateien.js";   // V6.verw.1d : Dateien (Ablage, Fotos, Speicher)
import { VERW_DOKUMENTE_GESTEN, VERW_DOKUMENTE_AUSLOESER } from "./verwDokumente.js";   // V6.verw.1d : Dateien (Dokumente)
import { VERW_DATENCENTER_GESTEN, VERW_DATENCENTER_AUSLOESER } from "./verwDatencenter.js";   // V6.verw.1e : Datencenter
import { VERW_REGISTER_GESTEN, VERW_REGISTER_AUSLOESER } from "./verwRegister.js";   // V6.verw.2a : registre du Datencenter
import { VERW_STAMM_GESTEN, VERW_STAMM_AUSLOESER } from "./verwStamm.js";   // V6.verw.2b + 2c : Papierkorb … Demo, Stammdaten
import { VERW_VERWALTUNG_DOK_GESTEN, VERW_VERWALTUNG_DOK_AUSLOESER } from "./verwVerwaltungDok.js";   // V6.verw.3a : Verwaltung, Dokumente et Nachweise
import { VERW_VERWALTUNG_KONTEN_GESTEN, VERW_VERWALTUNG_KONTEN_AUSLOESER } from "./verwVerwaltungKonten.js";   // V6.verw.3b : Urlaub, Schulung, Kosten, Medizinisch, PSA
import { VERW_VERWALTUNG_REST_GESTEN, VERW_VERWALTUNG_REST_AUSLOESER } from "./verwVerwaltungRest.js";   // V6.verw.3c : sept derniers Abläufe (aucun déclencheur)
import { VERW_NACHTRAG_D1_GESTEN, VERW_NACHTRAG_D1_AUSLOESER } from "./verwNachtragD1.js";   // V6.verw.4 (C2-ROUGES p14, 22.12) : Nachtrag D1 (aucun déclencheur)

const D = "verw";
const txt = (v) => (v == null ? "" : String(v).trim());
const norm = (v) => txt(v).toLowerCase().replace(/\s+/g, " ");
const liste = (v) => (Array.isArray(v) ? v : []);
const gleicherFall = (a, b) => a && b && a.id !== b.id && norm(a.titel) && norm(a.titel) === norm(b.titel)
  && a.ziel && b.ziel && txt(a.ziel.art) === txt(b.ziel.art) && txt(a.ziel.id) === txt(b.ziel.id);
const lebend = (n) => liste(n && n.massnahmen).filter((m) => m && !m.zurueckgezogenAm);
/** Le registre, lu une fois par passage. */
async function alle(cache) {
  if (!cache.has("nk")) cache.set("nk", (async () => { const l = await repo.liste(); return Array.isArray(l) ? l : null; })());
  return cache.get("nk");
}
/** Un refus du registre fait échouer l'ordre (« fehler ») : rien n'est caché. */
function pruefen(r) { if (!r || r.refus) throw new Error((r && r.refus && r.refus.code) || "refus"); return r; }
/** Jour de Berlin + n Werktage (le Werktag légal : tout jour sauf le dimanche, antwortzeit.js:146). */
export function plusWerktage(tag, n) {
  let t = tag; let k = 0;
  while (k < n) { t = berlinTagPlus(t, 1); if (new Date(`${t}T12:00:00Z`).getUTCDay() !== 0) k += 1; }
  return t;
}

export const VERW_GESTEN = Object.freeze([
  { id: "nk.schliessen", ablauf: "D4.audit.nkAbschlussTl", schritt: "audit.nkSchliessen", text: "Abweichung schließen (Wirksamkeit bestätigt)",
    entwurf: (c) => ({ id: c.id, schwere: c.schwere || null, wesentlich: !!c.wesentlich }),
    deckelFuer: (c) => (c.schwere === "gering" && !c.wesentlich ? 4 : 3),
    ausfuehren: async (e) => { pruefen(await repo.schliessen({ id: e.id, text: "Vom Zwilling geschlossen: Wirksamkeit bestätigt, alle Schritte erledigt" })); return { id: e.id }; },
    rueckgaengig: async (e) => { pruefen(await repo.wiedereroeffnen({ id: e.id, grund: "Rückgängig: Schließung durch den Zwilling zurückgenommen" })); } },
  { id: "nk.wiedereroeffnen", ablauf: "D4.audit.nkAbschlussTl", schritt: "audit.nkWiedereroeffnen", text: "Abweichung wieder öffnen (erneut gemeldet)",
    entwurf: (c) => ({ id: c.id, neu: c.neu }), deckel: 3, deckelGrund: "Wieder öffnen nimmt eine Entscheidung zurück",
    ausfuehren: async (e) => { pruefen(await repo.wiedereroeffnen({ id: e.id, grund: `Erneut gemeldet (${e.neu})` })); return { id: e.id }; } },
  { id: "nk.erfassen", ablauf: "D4.audit.nkBewertungQm", schritt: "audit.nkErfassen", text: "Abweichung aus einer Quelle erfassen",
    entwurf: (c) => ({ quelle: c.quelle || null }), deckel: 1, deckelGrund: "Noch kein Auslöser aus den Quellen (folgt mit den Ereignissen)" },
  { id: "nk.bewerten", ablauf: "D4.audit.nkBewertungQm", schritt: "audit.nkBewerten", text: "Abweichung bewerten",
    entwurf: (c) => ({ id: c.id, schwere: c.schwere || null, wesentlich: c.schwere ? !!c.wesentlich : null, vorlage: c.vorlage || null }),
    deckelFuer: (c) => (c.schwere ? 4 : 2),
    ausfuehren: async (e) => {
      const alt = liste(await repo.liste()).find((x) => x && x.id === e.id), b = alt && alt.bewertung;
      const r = pruefen(await repo.bewerten({ id: e.id, schwere: e.schwere, wesentlich: e.wesentlich, begruendung: `Wie der frühere Fall ${e.vorlage} (Vorschlag des Zwillings)` }));
      return { id: e.id, am: (r.nichtkonformitaet && r.nichtkonformitaet.bewertung && r.nichtkonformitaet.bewertung.am) || null, vorher: b ? packen({ schwere: b.schwere, wesentlich: b.wesentlich, begruendung: b.begruendung ?? null, am: b.am }) : null };
    },
    rueckgaengig: async (e, ctx, erg) => { await nkRueckweg.bewertungZuruecknehmen({ id: e.id, am: geschrieben(erg, "am"), vorher: auspacken(erg.vorher), akteur: wer(ctx), grund: "Rückgängig: vom Zwilling übernommene Bewertung zurückgenommen" }); } },
  { id: "nk.ursache", ablauf: "D4.audit.nkBewertungQm", schritt: "audit.nkUrsacheFesthalten", text: "Ursachen der Abweichung festhalten",
    entwurf: (c) => ({ id: c.id, erklaerungen: c.erklaerungen || 0 }), deckel: 2, deckelGrund: "Die Ursache kennt nur ein Mensch: ein Vorschlag, kein Schreibweg ohne ihren Text" },
  { id: "nk.erklaerung", ablauf: "D4.audit.nkErklaerungMa", schritt: "audit.nkErklaerungAbgeben", text: "Erklärung zur Abweichung abgeben",
    entwurf: (c) => ({ id: c.id || null }), deckel: 1, deckelGrund: "Die Erklärung ist die Aussage des Mitarbeiters" },
  { id: "nk.sofortmassnahme", ablauf: "D4.audit.nkMassnahmeEinsatz", schritt: "audit.nkSofortmassnahme", text: "Sofortmaßnahme festhalten",
    entwurf: (c) => ({ id: c.id, schwere: c.schwere || null }), deckel: 2, deckelGrund: "Die Sofortmaßnahme vor Ort kennt nur ein Mensch: ein Vorschlag" },
  { id: "nk.massnahme", ablauf: "D4.audit.nkMassnahmeEinsatz", schritt: "audit.nkMassnahmeHinzufuegen", text: "Maßnahme wie beim früheren Fall anlegen",
    entwurf: (c) => ({ id: c.id, vorlage: c.vorlage || null, vorlageMassnahme: c.vorlageMassnahme || null, frist: c.frist || null }),
    deckelFuer: (c) => (c.vorlage && c.vorlageMassnahme ? 4 : 2),
    ausfuehren: async (e) => {
      const l = await repo.liste();
      const v = liste(l).find((x) => x && x.id === e.vorlage);
      const m = v && liste(v.massnahmen).find((x) => x && x.id === e.vorlageMassnahme);
      if (!m) throw new Error("vorlage_weg");
      const r = pruefen(await repo.massnahmeHinzufuegen({ id: e.id, art: txt(m.art) || "korrektur", text: txt(m.text), verantwortlich: txt(m.verantwortlich), frist: e.frist, clientRequestId: `zwilling:nk.massnahme:${e.id}:${e.vorlageMassnahme}` }));
      return { id: e.id, massnahmeId: r.massnahme ? r.massnahme.id : null };
    },
    rueckgaengig: async (e, ctx, erg) => { if (!erg || !erg.massnahmeId) throw new Error("ohne_massnahme"); pruefen(await repo.massnahmeZurueckziehen({ id: e.id, massnahmeId: erg.massnahmeId, grund: "Rückgängig: vom Zwilling angelegte Maßnahme zurückgezogen" })); } },
  { id: "nk.korrektur", ablauf: "D4.audit.nkMassnahmeEinsatz", schritt: "audit.nkKorrekturMelden", text: "Erledigte Korrektur melden (Frist überschritten)",
    entwurf: (c) => ({ id: c.id, massnahme: c.massnahme, frist: c.frist }), deckel: 2, deckelGrund: "Ob die Korrektur erledigt ist, stellt nur ein Mensch fest: ein Vorschlag" },
  { id: "nk.melden", ablauf: "D4.audit.nkMeldungMitarbeiter", schritt: "audit.nkMelden", text: "Abweichung vom Mitarbeiter melden",
    entwurf: () => ({}), deckel: 1, deckelGrund: "Eine Meldung ist ein Akt des Mitarbeiters" },
  { id: "nk.wirksamkeit", ablauf: "D4.audit.nkWirksamkeitQm", schritt: "audit.nkWirksamkeitPruefen", text: "Wirksamkeit der Maßnahmen prüfen",
    entwurf: (c) => ({ id: c.id }), deckel: 2, deckelGrund: "Den Nachweis der Wirksamkeit bringt nur ein Mensch: ein Vorschlag" },
]);

/** Les déclencheurs : la reconnaissance du module, un fait = un dossier (clé stable par état). */
export const VERW_AUSLOESER = Object.freeze([
  { id: "nk.schliessen", geste: "nk.schliessen", async finden(cache) {
    const l = await alle(cache); if (!l) return [];
    return l.filter((n) => n && !n.abschluss && nkStatus(n) === "wirksamkeit_geprueft" && nkSchritteVorAbschluss(n).length === 0)
      .map((n) => ({ schluessel: `nk.schliessen:${n.id}:${txt(n.wirksamkeit && n.wirksamkeit.am)}`, ctx: { id: n.id, schwere: n.bewertung && n.bewertung.schwere, wesentlich: !!(n.bewertung && n.bewertung.wesentlich) } }));
  } },
  { id: "nk.wiedereroeffnen", geste: "nk.wiedereroeffnen", async finden(cache) {
    const l = await alle(cache); if (!l) return [];
    const out = [];
    for (const n of l) {
      if (!n || !n.abschluss || !txt(n.abschluss.am)) continue;
      const neu = l.find((m) => gleicherFall(m, n) && txt(m.erfasstAm) > txt(n.abschluss.am));
      if (neu) out.push({ schluessel: `nk.wiedereroeffnen:${n.id}:${neu.id}`, ctx: { id: n.id, neu: neu.id } });
    }
    return out;
  } },
  { id: "nk.bewerten", geste: "nk.bewerten", async finden(cache) {
    const l = await alle(cache); if (!l) return [];
    return l.filter((n) => n && !n.abschluss && !n.bewertung).map((n) => {
      const v = l.filter((m) => gleicherFall(m, n) && m.bewertung).sort((a, b) => txt(b.bewertung.am).localeCompare(txt(a.bewertung.am)))[0];
      return { schluessel: `nk.bewerten:${n.id}`, ctx: { id: n.id, ...(v ? { schwere: v.bewertung.schwere, wesentlich: !!v.bewertung.wesentlich, vorlage: v.id } : {}) } };
    });
  } },
  { id: "nk.ursache", geste: "nk.ursache", async finden(cache) {
    const l = await alle(cache); if (!l) return [];
    return l.filter((n) => n && !n.abschluss && n.bewertung && !n.ursache)
      .map((n) => ({ schluessel: `nk.ursache:${n.id}`, ctx: { id: n.id, erklaerungen: liste(n.erklaerungen).filter((x) => x && x.antwort).length } }));
  } },
  { id: "nk.sofortmassnahme", geste: "nk.sofortmassnahme", async finden(cache) {
    const l = await alle(cache); if (!l) return [];
    return l.filter((n) => n && !n.abschluss && !n.sofortmassnahme && n.bewertung && (n.bewertung.wesentlich || n.bewertung.schwere === "hoch"))
      .map((n) => ({ schluessel: `nk.sofortmassnahme:${n.id}`, ctx: { id: n.id, schwere: n.bewertung.schwere } }));
  } },
  { id: "nk.massnahme", geste: "nk.massnahme", async finden(cache, jetzt = new Date()) {
    const l = await alle(cache); if (!l) return [];
    const heute = berlinTag(jetzt);
    return l.filter((n) => n && !n.abschluss && n.bewertung && n.ursache && !lebend(n).length).map((n) => {
      const v = l.filter((m) => gleicherFall(m, n) && lebend(m).length).sort((a, b) => txt(b.erfasstAm).localeCompare(txt(a.erfasstAm)))[0];
      const m = v ? lebend(v)[0] : null;
      return { schluessel: `nk.massnahme:${n.id}`, ctx: { id: n.id, ...(m ? { vorlage: v.id, vorlageMassnahme: m.id, frist: plusWerktage(heute, 3) } : {}) } };
    });
  } },
  { id: "nk.korrektur", geste: "nk.korrektur", async finden(cache, jetzt = new Date()) {
    const l = await alle(cache); if (!l) return [];
    const o = nkOffeneSchritte(l, { jetzt: jetzt.toISOString() });
    return liste(o && o.fristUeberschritten).map((x) => ({ schluessel: `nk.korrektur:${x.id}:${x.massnahme}`, ctx: { id: x.id, massnahme: x.massnahme, frist: x.frist } }));
  } },
  { id: "nk.wirksamkeit", geste: "nk.wirksamkeit", async finden(cache, jetzt = new Date()) {
    const l = await alle(cache); if (!l) return [];
    const o = nkOffeneSchritte(l, { jetzt: jetzt.toISOString() });
    //  V6.verw.1b : une correction d'Audit-Mappe « erledigt » est suivie par audit.wirksamkeit (un fait = un dossier).
    const parcours = new Set(l.filter((n) => istAuditKorrektur(n) && nkStatus(n) === "korrektur_gemeldet").map((n) => n.id));
    return liste(o && o.wirksamkeitOffen).filter((x) => !parcours.has(x.id)).map((x) => ({ schluessel: `nk.wirksamkeit:${x.id}`, ctx: { id: x.id } }));
  } },
]);

/** Appelé par lauf.js (wirkungLaden) quand la clé du domaine est AN. */
export function registrieren() {
  const gesten = [...VERW_GESTEN, ...VERW_AUDIT_GESTEN, ...VERW_UNFALL_GESTEN, ...VERW_DATEIEN_GESTEN, ...VERW_DOKUMENTE_GESTEN, ...VERW_DATENCENTER_GESTEN, ...VERW_REGISTER_GESTEN, ...VERW_STAMM_GESTEN, ...VERW_VERWALTUNG_DOK_GESTEN, ...VERW_VERWALTUNG_KONTEN_GESTEN, ...VERW_VERWALTUNG_REST_GESTEN, ...VERW_NACHTRAG_D1_GESTEN];
  for (const g of gesten) gesteRegistrieren(g);
  for (const a of [...VERW_AUSLOESER, ...VERW_AUDIT_AUSLOESER, ...VERW_UNFALL_AUSLOESER, ...VERW_DATEIEN_AUSLOESER, ...VERW_DOKUMENTE_AUSLOESER, ...VERW_DATENCENTER_AUSLOESER, ...VERW_REGISTER_AUSLOESER, ...VERW_STAMM_AUSLOESER, ...VERW_VERWALTUNG_DOK_AUSLOESER, ...VERW_VERWALTUNG_KONTEN_AUSLOESER, ...VERW_VERWALTUNG_REST_AUSLOESER, ...VERW_NACHTRAG_D1_AUSLOESER]) {
    const g = gesten.find((x) => x.id === a.geste);
    ausloeserRegistrieren({ ...a, domaene: D, ablauf: g.ablauf, schritt: g.schritt });
  }
}
