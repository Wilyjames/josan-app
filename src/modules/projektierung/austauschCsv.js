// ============================================================
//  PROJEKTIERUNG · LES TABLEAUX D'UN DOSSIER EN CSV (calcul pur)
//
//  Cinq fichiers : la Tabelle 3.1 recalculée, la liste des feuilles, la
//  Stückliste, les Hinweise avec leurs acquittements, les Schichten du
//  Wochenplan. Forme de la maison (lib/export) : point-virgule, CRLF, virgule
//  décimale, protection contre les formules (`csvFeld`) ; le BOM n'est posé
//  qu'au téléchargement (`csvMitBom`), jamais dans le texte.
//  Une valeur que le calcul ne donne pas reste une case VIDE, jamais un zéro.
// ============================================================
import { csvFeld } from "../../lib/export/datev.js";
import { hinweiseVon } from "./dossier.js";
import { gleisInWorten, hinweisBezug, hinweisText } from "./hinweisText.js";
import { berlinZeit } from "../../lib/dates.js";
import { dossierExport, exportText } from "./austausch.js";

const zahl = (v) => (typeof v === "number" && Number.isFinite(v) ? String(v).replace(".", ",") : v == null ? "" : String(v));
const km = (v) => (typeof v === "number" && Number.isFinite(v) ? v.toFixed(3).replace(".", ",") : "");

/** Un tableau en texte CSV : en-tête, lignes, CRLF partout, y compris à la fin. */
export function csvText(kopf, zeilen) {
  return [kopf, ...zeilen].map((z) => z.map((f) => csvFeld(typeof f === "number" ? zahl(f) : f)).join(";")).join("\r\n") + "\r\n";
}

const KOPF_31 = ["Gleis", "Bezeichnung", "Sperrung", "Feste Absperrung", "Räumzeit [s]", "Sicherheitszuschlag [s]", "Sicherheitsfrist [s]",
  "Annäherungsstrecke [m]", "Warnsignal", "Arbeitsunterbrechung", "Nicht berechnet (Code)"];
export function tabelle31Csv(plan) {
  return csvText(KOPF_31, ((plan && plan.tabelle31) || []).map((s) => [gleisInWorten(s.gleis), s.name || "", s.sperrung || "", s.festeAbsperrung || "", s.raeumzeit,
    s.zuschlag, s.frist, s.annaeherungsstrecke, s.signal || "", s.arbeitsunterbrechung || "", s.fehler || ""]));
}

// A6 (23.12.) : les mots du dossier (PDF), jamais le mot du code.
const BLATT_WORT = { postenplan: "Postenplan", warnsystem: "Warnsystem" };
const EINSCHALT_WORT = { handschalter: "Handschalter (HFE)", technisch: "technische Detektion (TD)", posten: "Sicherungsposten" };
const KOPF_BLAETTER = ["Blatt", "Art", "Schutzgleise", "Einschaltung", "Arbeitsstelle von km", "Arbeitsstelle bis km", "Ausdehnung [m]",
  "Annäherungsstrecke links [m]", "Beginn links km", "Annäherungsstrecke rechts [m]", "Beginn rechts km", "Räumzeit [s]",
  "Sicherheitszuschlag [s]", "Sicherheitsfrist [s]", "Warngeber gesamt", "Warnsignalpegel [dB(A)]", "Quelle"];
export function blaetterCsv(plan) {
  return csvText(KOPF_BLAETTER, ((plan && plan.blaetter) || []).map((b, i) => [i + 1, BLATT_WORT[b.blattArt] || b.blattArt || "", (b.schutzgleise || []).join(" / "), EINSCHALT_WORT[b.einschaltArt] || b.einschaltung || "",
    km(b.kmKlein), km(b.kmGross), b.ausdehnungM, b.links && b.links.annaeherungsstreckeM, km(b.links && b.links.beginnKm),
    b.rechts && b.rechts.annaeherungsstreckeM, km(b.rechts && b.rechts.beginnKm), b.raeumzeitS, b.zuschlagS, b.fristS,
    b.warngeber ? b.warngeber.gesamt : null, b.warnsignalpegelDbA, b.quelle || ""]));
}

const KOPF_STUECK = ["Blatt", "System", "Position", "Anzahl", "Angabe"];
export function stuecklisteCsv(plan) {
  const zeilen = [];
  ((plan && plan.blaetter) || []).forEach((b, i) => {
    const s = b.stueckliste;
    if (!s) return;
    const system = [b.system && b.system.hersteller, b.system && b.system.baureihe].filter(Boolean).join(" ") || (s.profil === "generisch" ? "kein Hersteller gewählt" : s.profil) || "";
    const pos = (name, anzahl, angabe = "") => { if (anzahl != null) zeilen.push([i + 1, system, name, anzahl, angabe]); };
    pos("Zentrale", s.zentralen);
    if (s.warngeber) {
      pos("Warngeber", s.warngeber.gesamt, s.warngeber.abstandM != null ? `Abstand ${zahl(s.warngeber.abstandM)} m` : "");
      pos("Warngeber über Funk", s.warngeber.funk);
      pos("Warngeber über Kabel", s.warngeber.kabel);
    }
    pos("Handschalter", s.handschalter);
    pos("Detektoren", s.detektoren, typeof s.detektor === "string" ? s.detektor : "");
    pos("Sender", s.sender);
    pos("Repeater", s.repeater);
    if (s.ausschaltstellen) pos("Ausschaltstellen", s.ausschaltstellen.anzahl);
    for (const e of s.einschaltstellen || []) pos(`Einschaltstelle ${e.seite || ""}`.trim(), 1, [e.art, e.gleis, e.km != null ? `km ${km(e.km)}` : null,
      e.entfernungZurZentraleM != null ? `${e.entfernungHoechstens ? "höchstens " : ""}${zahl(e.entfernungZurZentraleM)} m zur Zentrale` : null].filter(Boolean).join(", "));
  });
  return csvText(KOPF_STUECK, zeilen);
}

const ART_WORT = { sperrend: "sperrend", zu_quittieren: "zu quittieren", info: "Information" };
const KOPF_HINWEISE = ["Code", "Art", "Bezug", "Hinweis", "Quittiert von", "Quittiert am", "Bemerkung"];
/** @param {Array} hinweise  rendu de `hinweiseVon(dossier)` ; `text(h)` rend la phrase d'un Hinweis */
export function hinweiseCsv(hinweise, text = (h) => hinweisText(h)) {
  return csvText(KOPF_HINWEISE, (hinweise || []).map((h) => {
    const q = h.quittiert;
    return [h.code, ART_WORT[h.art] || h.art || "", hinweisBezug(h), text(h), q && q.von ? q.von.name || "" : "", q && q.zeit ? berlinZeit(q.zeit) : "", q ? q.bemerkung || "" : ""];
  }));
}

const KOPF_SCHICHTEN = ["Datum", "Baustelle", "Im Geltungszeitraum des Sicherungsplans"];
const deDatum = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(String(iso || "")) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : iso || "");
/** @param {Array|{schichten:Array}} schichten  rendu de wochenplan.js#schichtenZumPlan */
export function schichtenCsv(schichten) {
  const liste = Array.isArray(schichten) ? schichten : (schichten && schichten.schichten) || [];
  return csvText(KOPF_SCHICHTEN, liste.map((s) => [deDatum(s.datum), s.baustelle || "", s.imZeitraum == null ? "unbekannt" : s.imZeitraum ? "Ja" : "Nein"]));
}

const dateiTeil = (s) => String(s || "dossier").replace(/[^A-Za-z0-9_-]+/g, "-");

/**
 * Tous les fichiers d'un dossier, prêts à télécharger ou à mettre en ZIP.
 * @param {object} dossier
 * @param {object} plan     rendu de `planVon(dossier, { haus })`
 * @param {object} [p]      { haus, schichten, zeit, anonym }
 * @returns {{dateien: Array<{art, name, typ, text}>, hinweise: Array}}
 */
export function austauschDateien(dossier, plan, { haus, schichten, zeit = null, anonym = false } = {}) {
  const basis = `projektierung_${dateiTeil(dossier && dossier.nummer)}_v${(dossier && dossier.version) || 1}`;
  const csv = (art, text) => ({ art, name: `${basis}_${art}.csv`, typ: "text/csv;charset=utf-8", text });
  const hinweise = [];
  const dateien = [];
  const huelle = dossierExport(dossier, { anonym, zeit });
  if (huelle.fehler) hinweise.push({ code: huelle.fehler, feld: huelle.feld });
  else dateien.push({ art: "dossier", name: `${basis}${anonym ? "_anonym" : ""}.json`, typ: "application/json", text: exportText(huelle) });
  if (plan) {
    let alle = [];
    // Sans noms : les acquittements se lisent sur le dossier déjà mis en rôles.
    try { alle = hinweiseVon(anonym && !huelle.fehler ? huelle.inhalt.dossier : dossier, { haus }); } catch { hinweise.push({ code: "dossier_ungueltig", feld: "hinweise" }); }
    dateien.push(csv("tabelle-3-1", tabelle31Csv(plan)), csv("blaetter", blaetterCsv(plan)), csv("stueckliste", stuecklisteCsv(plan)),
      csv("hinweise", hinweiseCsv(alle)), csv("schichten", schichtenCsv(schichten)));
  }
  return { dateien, hinweise };
}
