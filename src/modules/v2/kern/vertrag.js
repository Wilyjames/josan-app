// ============================================================
//  V2 · KERN · vertrag.js (R-A, 16.12.2026) — LES CINQ FORMES COMMUNES ET LEURS VALIDATEURS.
//  Contrat : docs/v2-1216/CONTRAT.md §2. Propriétaire : R-A. Les autres lots importent, ne modifient pas.
//    Segment   = { von, bis }                                     minutes epoch, [von, bis)
//    Bedarf    = { engagementId, baustelle, segment, posten: [{ funktion, anzahl, team?, pflicht: true }], teilbar? }
//    Ressource = { typ: person|fahrzeug|bett|artikel|buero, id, verfuegbar: Segment[], eigenschaften: {} }
//    Zuteilung = { ressourceId, engagementId, segment, rolle }    1 ressource × 1 instant = 1 seul engagement
//    Verdikt   = { id, zustand, gruende, fehlend, quellen, kopie: true }
//  Chaque validateur rend { ok, fehler: [texte allemand] } ; il ne corrige rien, il ne lève rien.
//  `teilbar` (absent = false) : décision R-A (ADAPTATION ch. 19) — un service est INDIVISIBLE sauf mention explicite.
//  PUR : importe seulement ./zeit.js.
// ============================================================
import { istSegment, ueberlappt, schnitt } from "./zeit.js";

export const RESSOURCEN_TYPEN = Object.freeze(["person", "fahrzeug", "bett", "artikel", "buero"]);
export const ZUSTAENDE = Object.freeze(["bereit", "zu_bestaetigen", "nicht_moeglich"]);
export const QUELLEN_ZUSTAENDE = Object.freeze(["gelesen", "nicht gelesen"]);
export const ZUSTAND_TEXT = Object.freeze({
  bereit: "bereit", zu_bestaetigen: "zu bestätigen", nicht_moeglich: "nicht möglich",
});

const txt = (v) => (v == null ? "" : String(v)).trim();
const ergebnis = (fehler) => ({ ok: fehler.length === 0, fehler });
const istObjekt = (o) => !!o && typeof o === "object" && !Array.isArray(o);

export function pruefeSegment(s, wo = "Segment") {
  return ergebnis(istSegment(s) ? [] : [`${wo}: kein gültiges Zeitfenster [von, bis) in Minuten`]);
}

export function pruefeBedarf(b) {
  const f = [];
  if (!istObjekt(b)) return ergebnis(["Bedarf: kein Objekt"]);
  if (!txt(b.engagementId)) f.push("Bedarf: engagementId fehlt");
  if (!txt(b.baustelle)) f.push("Bedarf: baustelle fehlt");
  f.push(...pruefeSegment(b.segment, "Bedarf.segment").fehler);
  if (b.teilbar != null && typeof b.teilbar !== "boolean") f.push("Bedarf: teilbar muss true oder false sein");
  if (!Array.isArray(b.posten) || b.posten.length === 0) f.push("Bedarf: posten fehlen");
  else b.posten.forEach((p, i) => {
    if (!istObjekt(p)) { f.push(`Bedarf.posten[${i}]: kein Objekt`); return; }
    if (!txt(p.funktion)) f.push(`Bedarf.posten[${i}]: funktion fehlt`);
    if (!Number.isInteger(p.anzahl) || p.anzahl < 1) f.push(`Bedarf.posten[${i}]: anzahl muss eine ganze Zahl ≥ 1 sein`);
    if (p.team != null && typeof p.team !== "string") f.push(`Bedarf.posten[${i}]: team muss Text sein`);
    if (p.pflicht !== true) f.push(`Bedarf.posten[${i}]: pflicht muss true sein`);
  });
  return ergebnis(f);
}

export function pruefeRessource(r) {
  const f = [];
  if (!istObjekt(r)) return ergebnis(["Ressource: kein Objekt"]);
  if (!RESSOURCEN_TYPEN.includes(r.typ)) f.push(`Ressource: typ unbekannt (${txt(r.typ) || "leer"})`);
  if (!txt(r.id)) f.push("Ressource: id fehlt");
  if (!Array.isArray(r.verfuegbar)) f.push("Ressource: verfuegbar muss eine Liste sein");
  else r.verfuegbar.forEach((s, i) => f.push(...pruefeSegment(s, `Ressource.verfuegbar[${i}]`).fehler));
  if (!istObjekt(r.eigenschaften)) f.push("Ressource: eigenschaften muss ein Objekt sein");
  return ergebnis(f);
}

export function pruefeZuteilung(z) {
  const f = [];
  if (!istObjekt(z)) return ergebnis(["Zuteilung: kein Objekt"]);
  if (!txt(z.ressourceId)) f.push("Zuteilung: ressourceId fehlt");
  if (!txt(z.engagementId)) f.push("Zuteilung: engagementId fehlt");
  if (!txt(z.rolle)) f.push("Zuteilung: rolle fehlt");
  f.push(...pruefeSegment(z.segment, "Zuteilung.segment").fehler);
  return ergebnis(f);
}

/**
 * Règle « 1 ressource × 1 instant = 1 seul engagement », toutes sources réunies.
 * Rend les conflits : [{ ressourceId, a, b, segment }] (a, b = engagementId) ; liste vide = aucun conflit.
 * Deux Zuteilungen du MÊME engagement qui se recouvrent (deux rôles en même temps) sont aussi un conflit.
 */
export function zuteilungKonflikte(liste = []) {
  const z = (Array.isArray(liste) ? liste : []).filter((x) => pruefeZuteilung(x).ok);
  const out = [];
  for (let i = 0; i < z.length; i += 1) {
    for (let j = i + 1; j < z.length; j += 1) {
      if (z[i].ressourceId !== z[j].ressourceId || !ueberlappt(z[i].segment, z[j].segment)) continue;
      out.push({ ressourceId: z[i].ressourceId, a: z[i].engagementId, b: z[j].engagementId, segment: schnitt(z[i].segment, z[j].segment) });
    }
  }
  return out;
}

export function pruefeVerdikt(v) {
  const f = [];
  if (!istObjekt(v)) return ergebnis(["Verdikt: kein Objekt"]);
  if (!txt(v.id)) f.push("Verdikt: id fehlt");
  if (!ZUSTAENDE.includes(v.zustand)) f.push(`Verdikt: zustand unbekannt (${txt(v.zustand) || "leer"})`);
  if (!Array.isArray(v.gruende)) f.push("Verdikt: gruende muss eine Liste sein");
  else v.gruende.forEach((g, i) => { if (!istObjekt(g) || !txt(g.code) || !txt(g.text)) f.push(`Verdikt.gruende[${i}]: code und text nötig`); });
  if (!Array.isArray(v.fehlend)) f.push("Verdikt: fehlend muss eine Liste sein");
  else v.fehlend.forEach((x, i) => {
    if (!istObjekt(x) || (!txt(x.funktion) && !txt(x.typ))) f.push(`Verdikt.fehlend[${i}]: funktion oder typ nötig`);
    else {
      if (!istSegment(x.segment)) f.push(`Verdikt.fehlend[${i}]: segment ungültig`);
      if (!Number.isInteger(x.anzahl) || x.anzahl < 1) f.push(`Verdikt.fehlend[${i}]: anzahl ≥ 1 nötig`);
    }
  });
  if (!istObjekt(v.quellen)) f.push("Verdikt: quellen muss ein Objekt sein");
  else for (const [k, z] of Object.entries(v.quellen)) if (!QUELLEN_ZUSTAENDE.includes(z)) f.push(`Verdikt.quellen.${k}: „gelesen“ oder „nicht gelesen“`);
  if (v.kopie !== true) f.push("Verdikt: kopie muss true sein (außerhalb L7)");
  if (v.zustand === "bereit") {
    if (istObjekt(v.quellen) && Object.values(v.quellen).some((z) => z !== "gelesen")) f.push("Verdikt: „bereit“ verboten, eine Quelle ist nicht gelesen");
    if (Array.isArray(v.fehlend) && v.fehlend.length) f.push("Verdikt: „bereit“ verboten, es fehlt noch etwas");
  }
  return ergebnis(f);
}

// ── Niveaux d'exécution (concept 12.3, 14.7) — DÉPLACÉS ICI depuis ausfuehrung/wirkung.js (compte 2, correctif
//    C2-COUCHES-LOOKBEHIND, 19.12.2026, règle de couche 16.1 §1b ④⑤ : propagation/zyklus.js ne doit importer que kern).
//    Corps inchangé à l'octet ; wirkung.js les ré-exporte (via dossier/aktionNiveau.js), ses appelants ne changent pas.
export const NIVEAUX = Object.freeze(["keine_ausfuehrung", "angefragt", "attestiert", "antwort", "ergebnis_geprueft"]);
export const NIVEAU_TEXT = Object.freeze({
  keine_ausfuehrung: "Keine Ausführung belegt", angefragt: "Angefragt", attestiert: "Vom Modul bestätigt",
  antwort: "Antwort erhalten", ergebnis_geprueft: "Ergebnis geprüft",
});

/**
 * Le niveau de preuve d'une opération. `relesen` vient de la relecture métier (jamais du clic) :
 *   { antwort: bool, ergebnis: true|false|null, zeit }.
 * Un gain n'est rendu qu'au niveau « ergebnis_geprueft » ; avant, il vaut null (« nicht gemessen »).
 */
export function aktionUndErgebnis(op, relesen = {}) {
  if (!op || !op.antworten || !op.antworten.some((a) => a.status === "gesendet" || a.status === "bestaetigt"))
    return { niveau: "keine_ausfuehrung", text: NIVEAU_TEXT.keine_ausfuehrung, gewinn: null };
  if (op.status !== "bestaetigt") return { niveau: "angefragt", text: NIVEAU_TEXT.angefragt, gewinn: null };
  if (!relesen.antwort) return { niveau: "attestiert", text: NIVEAU_TEXT.attestiert, gewinn: null };
  if (relesen.ergebnis !== true) return { niveau: "antwort", text: NIVEAU_TEXT.antwort, gewinn: null };
  return { niveau: "ergebnis_geprueft", text: NIVEAU_TEXT.ergebnis_geprueft, gewinn: relesen.gewinn ?? null };
}

// ------------------------------------------------------------
//  LOT 21 (compte 3, 20.12.2026) · concept 7.6 « Entrée par poste … et sa priorité contractuelle ». AJOUT SEULEMENT :
//  pruefeBedarf ci-dessus est inchangé à l'octet ; ces deux fonctions ne sont appelées que derrière la clé
//  concept:v2_vertrag_prioritaet_1220 (modell/schalter.js). Une priorité absente n'est jamais inventée : « nicht hinterlegt ».
//  Forme : `prioritaet` (entier ≥ 1, 1 = la plus haute) sur le poste, sinon sur le Bedarf, sinon sur l'Auftrag (engagement).
// ------------------------------------------------------------
export const PRIORITAET_NICHT_HINTERLEGT = "Vertragliche Priorität nicht hinterlegt";
const prio = (v) => (Number.isInteger(v) && v >= 1 ? v : null);

/** La priorité, si elle est posée, doit être un entier ≥ 1 (Bedarf et chaque poste). */
export function pruefePostenPrioritaet(b) {
  const f = [];
  if (!istObjekt(b)) return ergebnis(["Bedarf: kein Objekt"]);
  if (b.prioritaet != null && prio(b.prioritaet) == null) f.push("Bedarf: prioritaet muss eine ganze Zahl ≥ 1 sein");
  (Array.isArray(b.posten) ? b.posten : []).forEach((p, i) => {
    if (istObjekt(p) && p.prioritaet != null && prio(p.prioritaet) == null) f.push(`Bedarf.posten[${i}]: prioritaet muss eine ganze Zahl ≥ 1 sein`);
  });
  return ergebnis(f);
}

/**
 * Un poste par place (« 3 SI » = trois postes), avec sa priorité contractuelle et d'où elle vient.
 * @returns [{ posten, engagementId, funktion, nr, prioritaet, quelle: "Posten"|"Bedarf"|"Auftrag"|null, text }]
 */
export function postenPrioritaet(bedarf, auftrag = null) {
  if (!istObjekt(bedarf) || !Array.isArray(bedarf.posten)) return [];
  const eng = txt(bedarf.engagementId);
  const vonAuftrag = istObjekt(auftrag) && txt(auftrag.engagementId) === eng ? prio(auftrag.prioritaet) : null;
  const out = [], zaehler = new Map();   // funktion → nombre de postes déjà posés
  bedarf.posten.forEach((p) => {
    if (!istObjekt(p) || !txt(p.funktion) || !Number.isInteger(p.anzahl) || p.anzahl < 1) return;
    const [wert, quelle] = prio(p.prioritaet) != null ? [p.prioritaet, "Posten"] : prio(bedarf.prioritaet) != null ? [bedarf.prioritaet, "Bedarf"]
      : vonAuftrag != null ? [vonAuftrag, "Auftrag"] : [null, null];
    for (let i = 0; i < p.anzahl; i++) {
      const nr = (zaehler.get(txt(p.funktion)) || 0) + 1; zaehler.set(txt(p.funktion), nr);
      out.push({ posten: `${eng}#${txt(p.funktion)}#${nr}`, engagementId: eng, funktion: txt(p.funktion), nr, prioritaet: wert, quelle,
        text: wert == null ? PRIORITAET_NICHT_HINTERLEGT : `Vertragliche Priorität ${wert}` });
    }
  });
  return out;
}
