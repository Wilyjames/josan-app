// ============================================================
//  lv-lose (09.11.2026) — lecture d'une « Mengenermittlung » xlsx.
//  Une FEUILLE = un LOS. En-tête cherché dans les 40 premières lignes
//  (Positionen · Kurztext · Preis · Menge - LV) ; méta lue à gauche
//  (Vergabe-Nr., Maßnahme, Projekt-Nr., Projekt, Zeitraum, Bestell-Nr.).
//  Les colonnes « LN n » deviennent des Abrufe SANS Rechnungs-Nr. : elles
//  restent « offen » tant qu'on ne les rattache pas à une facture validée.
//  Les contacts (Projektleiter, Name, Mobil, Mail) ne sont PAS lus.
//  Le Rest-LV de la feuille n'est pas lu non plus : l'app le recalcule sur
//  TOUTES les LN (le modèle Excel n'en soustrayait que trois).
// ============================================================
import { clean, zahlAusDe } from "../../lib/format.js";
import { einheitAusKurztext } from "./lvLose.js";

// Sans `xlsx` : la feuille SheetJS est un objet { "A1": { v }, "!ref": "A1:Z27" } — on la lit
// directement. Le module reste pur et ne crée aucun chunk de plus (MAX_ASSETS du build).
const colNr = (lettres) => [...lettres].reduce((n, c) => n * 26 + (c.charCodeAt(0) - 64), 0) - 1;
const zelle = (a) => { const m = /^([A-Z]+)(\d+)$/.exec(a); return m ? { c: colNr(m[1]), r: +m[2] - 1 } : null; };
const colBuchst = (c) => { let s = ""; for (let n = c + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };
export function blattZeilen(ws) {
  const ref = String((ws && ws["!ref"]) || "").split(":");
  const a = zelle(ref[0] || ""), b = zelle(ref[1] || ref[0] || "");
  if (!a || !b) return [];
  const rows = [];
  for (let r = a.r; r <= b.r; r++) {
    const zeile = [];
    for (let c = 0; c <= b.c; c++) { const x = ws[colBuchst(c) + (r + 1)]; zeile.push(!x ? "" : x.t === "e" ? clean(x.w) || "#FEHLER" : (x.v ?? x.w ?? "")); }   // P1 24.12 : une cellule en erreur porte le CODE de l'erreur en `v` (« #REF! » = 23) : c'était lu comme un prix
    rows.push(zeile);
  }
  return rows;
}
const norm = (s) => clean(s).toLowerCase().replace(/[\s.\-–]+/g, "");
const zahl = (v) => {
  if (typeof v === "number") return v;
  const t = clean(v).replace(/[€\s]/g, "");
  if (!t) return 0;
  const de = zahlAusDe(t); const n = de != null ? de : +t.replace(/,/g, "");   // revue 11.11 (P-17, TRANCHÉ) : la règle de la maison (« 1.150 » = 1150, « 1.234.567 » lisible — avant : 1,15 et 0) ; « 1,5 », « 1.234,56 » inchangés
  return Number.isFinite(n) ? n : 0;
};
// P1 24.12 : une cellule remplie dont `zahl` ne tire rien (« nach Aufwand », « ca. 100 », « #REF! ») valait 0 sans un mot. Vide ou tiret = 0, voulu.
const unlesbar = (v) => { if (typeof v === "number") return false; const t = clean(v instanceof Date ? "Datum" : v).replace(/[€\s]/g, ""); return !!t && !/^[-–—]+$/.test(t) && zahlAusDe(t) == null && !Number.isFinite(+t.replace(/,/g, "")); };
const deDatum = (s) => { const m = /(\d{1,2})\.(\d{1,2})\.(\d{4})/.exec(s); return m ? `${m[3]}-${m[2].padStart(2, "0")}-${m[1].padStart(2, "0")}` : null; };
export function zeitraumAus(text) {
  const t = clean(text instanceof Date ? "" : text);
  const teile = t.split(/\s*[-–]\s*(?=\d{1,2}\.)/);
  return { von: deDatum(teile[0] || ""), bis: deDatum(teile[1] || teile[0] || "") };
}

const META = { vergabenr: "vergabeNr", massnahme: "massnahme", maßnahme: "massnahme", projektnr: "projektNr", projekt: "titel", zeitraum: "zeitraum", bestellnr: "bestellNr" };

function blattLesen(ws, name) {
  const rows = blattZeilen(ws);
  const kopf = rows.findIndex((r, i) => i < 40 && r.some((c) => norm(c) === "positionen") && r.some((c) => norm(c) === "mengelv"));
  if (kopf < 0) return null;
  const meta = { auftraggeber: "" };
  rows.slice(0, kopf).forEach((r) => {
    r.forEach((c, j) => {
      const k = META[norm(c)];
      if (k && meta[k] == null) meta[k] = clean(r[j + 1]);
    });
    const erste = clean(r.find((c) => clean(c)) || "");
    if (!meta.auftraggeber && erste && !META[norm(erste)] && norm(erste) !== "nachtrag") meta.auftraggeber = erste;
  });
  const h = rows[kopf].map(norm);
  const col = (n) => h.indexOf(n);
  const cNr = col("positionen"), cText = col("kurztext"), cPreis = col("preis"), cLV = col("mengelv"), cNT = col("mengent");
  const lnCols = h.map((x, j) => (/^ln\d+$/.test(x) ? { j, ln: +x.slice(2) } : null)).filter(Boolean);
  const hinweise = [], nrn = new Set(); const positionen = [], abrufe = lnCols.map((c) => ({ ln: `LN ${c.ln}`, datum: null, rechnungNr: "", mengen: {}, ausImport: true }));
  rows.slice(kopf + 1).forEach((r) => {
    const nr = clean(r[cNr]).replace(/\.+$/, "");
    if (!nr || !/^\d/.test(nr)) return;
    const { einheit } = einheitAusKurztext(r[cText]);
    if (nrn.has(nr)) hinweise.push({ blatt: name, nr, feld: "doppelt" }); nrn.add(nr);
    [[cPreis, "Preis"], [cLV, "Menge - LV"], [cNT, "Menge - NT"], ...lnCols.map((c) => [c.j, `LN ${c.ln}`])].forEach(([j, feld]) => { if (j >= 0 && unlesbar(r[j])) hinweise.push({ blatt: name, nr, feld }); });
    positionen.push({ nr, kurztext: clean(r[cText]), einheit, preis: zahl(r[cPreis]), mengeLV: zahl(r[cLV]), mengeNT: cNT >= 0 ? zahl(r[cNT]) : 0 });
    lnCols.forEach((c, k) => { const m = zahl(r[c.j]); if (m) abrufe[k].mengen[nr] = m; });
  });
  return {
    blatt: name, ...meta, zeitraum: zeitraumAus(meta.zeitraum || ""),
    hinweise, positionen, abrufe: abrufe.filter((a) => Object.keys(a.mengen).length),
  };
}

/** Ce que l'import dit après l'écriture (les deux écrans) : [phrase, art]. Rien à signaler = la phrase d'hier, sans art. */
export function importMeldung(r, tt = (x) => x) {
  const f = r.fehler || [], h = r.hinweise || [], doppelt = f.filter((x) => x.grund === "projektnr_doppelt"), ohne = f.filter((x) => x.grund !== "projektnr_doppelt");
  const teile = [`${r.lose.length} ${tt(r.lose.length === 1 ? "Los importiert" : "Lose importiert")}`];
  if (ohne.length) teile.push(`${tt("nicht als LV gelesen")}: ${ohne.map((x) => x.blatt).join(", ")}`);
  if (doppelt.length) teile.push(`${tt("nicht importiert, Projekt-Nr. steht schon auf einem anderen Blatt")}: ${doppelt.map((x) => `${x.blatt} (${x.projektNr})`).join(", ")}`);
  const zeigen = (liste) => liste.slice(0, 5).join(", ") + (liste.length > 5 ? ` … (${liste.length})` : "");
  const leer = h.filter((x) => x.feld !== "doppelt"), zwei = h.filter((x) => x.feld === "doppelt");
  if (leer.length) teile.push(`${tt("nicht lesbar, als 0 übernommen")}: ${zeigen(leer.map((x) => `${x.blatt} ${x.nr} ${x.feld}`))}`);
  if (zwei.length) teile.push(`${tt("Position doppelt")}: ${zeigen(zwei.map((x) => `${x.blatt} ${x.nr}`))}`);
  return [teile.join(" · "), teile.length > 1 ? "warn" : undefined];
}

/** Workbook SheetJS → { vertrag, lose[], fehler[], hinweise[] }. */
export function lvAusWorkbook(wb) {
  const fehler = [], lose = [];
  (Array.isArray(wb && wb.SheetNames) ? wb.SheetNames : []).forEach((n) => {   // SheetJS : SheetNames est posé par la bibliothèque
    const b = blattLesen(wb.Sheets[n], n);
    if (!b) { fehler.push({ blatt: n, grund: "kein_lv_kopf" }); return; }
    if (!b.positionen.length) { fehler.push({ blatt: n, grund: "keine_positionen" }); return; }
    // P1 24.12 : la Projekt-Nr. est l'identité du Los (ré-import, Nachträge). Deux feuilles du même numéro posaient deux Lose au même `id`.
    const nr = clean(b.projektNr || b.blatt);
    if (lose.some((l) => clean(l.projektNr || l.blatt) === nr)) { fehler.push({ blatt: n, grund: "projektnr_doppelt", projektNr: nr }); return; }
    lose.push(b);
  });
  const erster = lose[0] || {};
  return {
    vertrag: { auftraggeber: erster.auftraggeber || "", vergabeNr: erster.vergabeNr || "", massnahme: erster.massnahme || "" },
    lose: lose.map((b) => ({
      id: `los_${clean(b.projektNr || b.blatt)}`, projektNr: clean(b.projektNr || b.blatt), titel: b.titel || "",
      zeitraum: b.zeitraum, bestellNr: b.bestellNr && b.bestellNr.toLowerCase() !== "x" ? b.bestellNr : "",
      positionen: b.positionen, abrufe: b.abrufe, rechnungsSchluessel: [],
    })),
    fehler, hinweise: lose.flatMap((b) => b.hinweise),
  };
}

/** Fusion dans un projet : un Los déjà présent (même Projekt-Nr.) garde ses Abrufe saisis. */
export function loseZusammenfuehren(alt = [], neu = [], { an = false } = {}) {   // T51 W6 : `an` (interrupteur Tracker) — le ré-import garde les saisies d'écran (Bestell-Nr., Menge NT manuelle) ; absent = règle d'aujourd'hui
  const parNr = new Map((alt || []).map((l) => [l.projektNr, l]));
  const fusion = neu.map((l) => {
    const a = parNr.get(l.projektNr);
    if (!a) return l;
    const eigene = (a.abrufe || []).filter((x) => !x.ausImport);
    // Audit 10.11.2026 (baustelle-ln M3) : un Abruf importé COMPLÉTÉ à la main (Rechnungs-Nr., Datum) le reste. On
    // fusionne par le libellé (« LN 1 ») : les Mengen viennent du nouveau fichier, la Rechnungs-Nr. et la date posées
    // dans l'app sont gardées tant que le fichier n'en apporte pas. Avant : tout Abruf importé était jeté et remplacé.
    const altImport = new Map((a.abrufe || []).filter((x) => x && x.ausImport && clean(x.ln)).map((x) => [clean(x.ln), x]));
    const importiert = (l.abrufe || []).map((x) => {
      const vorher = altImport.get(clean(x.ln));
      if (!vorher) return x;
      const hand = {}; for (const f of ["bezahltAm", "rechnungBrutto", "bemerkung"]) if ((x[f] == null || x[f] === "") && vorher[f] != null && vorher[f] !== "") hand[f] = vorher[f];   // M10-B3 (04.12) : les saisies du Tracker (lnFeldPatch) suivent leur LN
      return { ...x, ...hand, rechnungNr: clean(x.rechnungNr) || clean(vorher.rechnungNr) || "", datum: x.datum || vorher.datum || null };
    });
    const handNT = an ? new Map((a.positionen || []).filter((q) => q && q.mengeNTManuell != null).map((q) => [clean(q.nr), q.mengeNTManuell])) : null; const positionen = handNT && handNT.size ? (l.positionen || []).map((q) => (handNT.has(clean(q.nr)) ? { ...q, mengeNTManuell: handNT.get(clean(q.nr)) } : q)) : l.positionen;   // T51 W6 (AN) : la Menge NT saisie dans l'app suit sa position ; budget, NT manuel €, couleur et libellé court restent par le « ...a »
    return { ...a, ...l, ...(an ? { positionen, bestellNr: clean(l.bestellNr) || a.bestellNr || "" } : {}), abrufe: [...eigene, ...importiert], rechnungsSchluessel: a.rechnungsSchluessel || [] };
  });
  const neuNr = new Set(neu.map((l) => l.projektNr));
  return [...fusion, ...(alt || []).filter((l) => !neuNr.has(l.projektNr))];
}
