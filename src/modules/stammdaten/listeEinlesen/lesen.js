// ============================================================
//  C2-EINSTELLEN (23.12.2026) · LA LISTE DU CHEF REVIENT REMPLIE — lecture du classeur.
//  « JOSAN-Fehlende-Daten » : cinq feuilles, en-têtes ligne 6, exemple « Bsp. » ligne 7, données ensuite.
//  « unbekannt » = rien ne change. Une formule sans valeur calculée est une cellule vide. Prix : une cellule vide dont le « Stand » dit « Vorschlag gilt » rend la proposition, marquée.
//  Rien n'est supposé des positions : la ligne d'en-têtes est celle qui porte « Kennung der App » (colonne masquée), et chaque
//  colonne se trouve par son titre. Une colonne déplacée ou ajoutée ne décale donc aucune valeur.
//  PUR : reçoit { feuille: [[cellule…]…] } et rend des lignes. `mappeAusDatei` seul ouvre le fichier (xlsx à la demande).
// ============================================================
const text = (v) => String(v ?? "").replace(/\s+/g, " ").trim();
const leer = (v) => v == null || text(v) === "";

export const BLAETTER = Object.freeze([
  { id: "nachweise", name: "Nachweise", spalten: { antwort: "Antwort", neuBis: "Neu gültig bis", bemerkung: "Bemerkung" }, anzeige: ["Mitarbeiter", "Nachweis"] },
  { id: "baustellen", name: "Baustellen", spalten: { laeuft: "Läuft sie im Januar weiter?", strasse: "Straße und Hausnummer", plz: "PLZ", ort: "Ort", bundesland: "Bundesland", bemerkung: "Bemerkung" }, anzeige: ["Baustelle"] },
  { id: "fahrzeuge", name: "Fahrzeuge", spalten: { tuevBis: "TÜV gültig bis", versNr: "Versicherungsnummer", versBis: "Versicherung läuft wirklich bis", bemerkung: "Bemerkung" }, anzeige: ["Kennzeichen", "Fahrzeug"] },
  { id: "mitarbeiter", name: "Mitarbeiter", spalten: { nochDa: "Noch bei uns?", funktion: "Funktion", eintritt: "Eintritt am", vertrag: "Vertragsart oder Stunden", stunden: "Stunden je Woche", datev: "DATEV-Nummer", bemerkung: "Bemerkung" }, anzeige: ["Mitarbeiter"] },
  { id: "preise", name: "Preise und Regeln", spalten: { wert: "Euer Wert", vorschlag: "Vorschlag", stand: "Stand", bemerkung: "Bemerkung" }, anzeige: ["Worum es geht"] },
]);
export const KENNUNG = "Kennung der App";

const gleich = (a, b) => text(a).toLowerCase() === text(b).toLowerCase();

/** `{ feuille: [[…]] }` → `{ blaetter: [{ id, name, fehler, zeilen: [{ nr, kennung, wer, werte, gefuellt }] }] }` ; `nr` = la ligne d'Excel. */
export function listeLesen(mappe) {
  const namen = Object.keys(mappe || {});
  return BLAETTER.map((b) => {
    const n = namen.find((x) => gleich(x, b.name)), raster = n ? mappe[n] : null, basis = { id: b.id, name: b.name, fehler: null, zeilen: [] };
    if (!raster) return { ...basis, fehler: "Dieses Blatt fehlt in der Datei." };
    const kopf = raster.findIndex((z) => (z || []).some((c) => gleich(c, KENNUNG)));
    if (kopf < 0) return { ...basis, fehler: "Die Spalte „Kennung der App“ fehlt. Ohne sie ist keine Zeile sicher zuzuordnen." };
    const wo = (titel) => { const l = raster[kopf], i = l.findIndex((c) => gleich(c, titel)); return i >= 0 || titel !== "Bemerkung" ? i : l.findIndex((c) => /^bemerkung\b/i.test(text(c))); };
    const kenn = wo(KENNUNG), ort = Object.entries(b.spalten).map(([k, t]) => [k, t, wo(t)]), weg = ort.filter((o) => o[2] < 0 && !["bemerkung", "vorschlag", "stand"].includes(o[0])).map((o) => `„${o[1]}“`);
    if (weg.length) return { ...basis, fehler: `Es fehlen Spalten: ${weg.join(", ")}.` };
    const zeilen = [];
    for (let i = kopf + 1; i < raster.length; i++) {
      const z = raster[i] || []; if (z.some((c) => /^bsp\.?$/i.test(text(c)))) continue;
      const werte = {}; for (const [k, , p] of ort) if (p >= 0 && !leer(z[p]) && !/^unbekannt$/i.test(text(z[p]))) werte[k] = typeof z[p] === "string" ? text(z[p]) : z[p];
      if (b.id === "preise") { if (leer(z[wo("Euer Wert")]) && /^vorschlag gilt/i.test(text(werte.stand)) && werte.vorschlag != null) { werte.wert = werte.vorschlag; werte.istVorschlag = true; } delete werte.vorschlag; delete werte.stand; }
      const kennung = text(z[kenn]), gefuellt = Object.keys(werte).some((k) => k !== "bemerkung");
      if (!kennung && !gefuellt) continue;
      zeilen.push({ nr: i + 1, kennung, wer: b.anzeige.map((t) => text(z[wo(t)])).filter(Boolean).join(", "), werte, gefuellt });
    }
    return { ...basis, zeilen };
  });
}

/** Une date de cellule → « AAAA-MM-JJ », ou null si ce n'en est pas une. Nombre d'Excel, « TT.MM.JJJJ », « TT.MM.JJ », « AAAA-MM-JJ ». */
export function tagLesen(v) {
  let j, m, t;
  if (typeof v === "number") { if (!(v > 1 && v < 200000)) return null; return new Date(Date.UTC(1899, 11, 30) + Math.floor(v) * 864e5).toISOString().slice(0, 10); }
  const s = text(v), a = /^(\d{1,2})\.\s?(\d{1,2})\.\s?(\d{4}|\d{2})$/.exec(s), b = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
  if (a) [t, m, j] = [+a[1], +a[2], a[3].length === 2 ? 2000 + +a[3] : +a[3]]; else if (b) [j, m, t] = [+b[1], +b[2], +b[3]]; else return null;
  const d = new Date(Date.UTC(j, m - 1, t));
  return d.getUTCFullYear() === j && d.getUTCMonth() === m - 1 && d.getUTCDate() === t ? d.toISOString().slice(0, 10) : null;
}
/** Un nombre tapé à l'allemande (« 1.234,5 », « 38,5 h », « 12 € ») → nombre, ou null. */
export function zahlLesen(v) {
  if (typeof v === "number") return Number.isFinite(v) ? v : null;
  const s = text(v).replace(/\s*(€|h|km|std\.?|stunden|minuten|min\.?|%)\s*$/i, "").replace(/\s/g, "");
  if (/^[+-]?\d{1,3}(\.\d{3})+(,\d+)?$/.test(s)) return Number(s.replace(/\./g, "").replace(",", "."));
  return /^[+-]?\d+([.,]\d+)?$/.test(s) ? Number(s.replace(",", ".")) : null;
}
export const jaNein = (v) => (/^(ja|j)$/i.test(text(v)) ? true : /^(nein|n)$/i.test(text(v)) ? false : null);
export const datumText = (iso) => (/^\d{4}-\d{2}-\d{2}/.test(String(iso || "")) ? `${iso.slice(8, 10)}.${iso.slice(5, 7)}.${iso.slice(0, 4)}` : "leer");

/** Le fichier choisi → les rasters bruts (dates en nombres : aucun fuseau ne déplace un jour). */
export async function mappeAusDatei(datei) {
  const XLSX = await import("xlsx");
  const wb = XLSX.read(await datei.arrayBuffer(), { type: "array", cellDates: false });
  return Object.fromEntries(wb.SheetNames.map((n) => { const ws = wb.Sheets[n]; if (ws["!ref"]) { const r = XLSX.utils.decode_range(ws["!ref"]); r.s = { r: 0, c: 0 }; ws["!ref"] = XLSX.utils.encode_range(r); } return [n, XLSX.utils.sheet_to_json(ws, { header: 1, raw: true, defval: null, blankrows: true })]; }));
}
