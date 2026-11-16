// ============================================================
//  LN-DOKUMENTE · DATEV-AUSWERTUNGEN (PDF) → Datensätze je Person und Monat.
//
//  Aufruf : node scripts/ln-dokumente/datev.mjs <eingang> <datev.json>
//  Liest jede *.pdf unter <eingang> mit `pdftotext -layout` und erkennt drei DATEV-Formulare :
//    · « Lohnjournal <Monat> <Jahr> » (LNA314 ; NICHT die Seiten « Jahreswerte bis einschließlich … »)
//        → quelle_art "datev-lohnjournal" : pnr, name (DATEV kürzt auf ~25 Zeichen), stkl, gesamtbrutto,
//          steuerbrutto, pausch_bezuege (pauschal versteuert, Minijob), bgrs, beschaeftigung
//    · « Abrechnung der Brutto/Netto-Bezüge für <Monat> <Jahr> » (Entgeltabrechnung)
//        → quelle_art "datev-abrechnung" : pnr, name (voll), bgrs, gesamtbrutto, azk_std, lohnarten[],
//          bezahlte_stunden, grundlohn (siehe REGEL), beschaeftigung
//    · « Prüfhilfe Mindestlohn - geringfügig Beschäftigte | Normalbeschäftigte für <Monat> <Jahr> »
//        → quelle_art "datev-mindestlohn" : pnr, name (gekürzt), entlohnung (gehalt|stundenlohn|sonstige),
//          entgelt, bezahlte_stunden, wochenstunden, mindestlohn, stundenlohn_ermittelt, grundlohn, beschaeftigung
//
//  REGELN (nichts wird erfunden : was das Formular nicht sicher sagt, bleibt null)
//    · beschaeftigung "geringfuegig" : Mindestlohn-Liste « geringfügig Beschäftigte » ODER BGRS mit KV-Schlüssel 6
//      (6xxx). Sonst null — « Normalbeschäftigte » sagt nicht, ob Voll-, Teilzeit oder Werkstudent.
//    · grundlohn (Abrechnung) : der Faktor der Lohnart 1000 « Stundenlohn » ; fehlt sie, der EINE gemeinsame Faktor
//      der Lohnarten, die DATEV zum Grundsatz rechnet (1019 Schulung, 12xx Überstunden-, 15xx Nacht-/Sonn-/Feiertags-
//      zuschlag, 1600 Urlaubslohn, 1650 Lohnfortzahlung, 19xx AZK-Auf-/Abbau). Zwei verschiedene Faktoren oder keine
//      dieser Lohnarten : null. Die Lohnarten 1001… « Stundenlohn <Code> » tragen Grundlohn + Funktionszusatz und
//      zählen NICHT (gegen die Nachweise geprüft : Faktor = G bzw. G + Zusatz des Codes).
//    · grundlohn (Mindestlohn-Liste) : nur « Stundenlohnempfänger » mit Entgelt > 0, bezahlten Stunden > 0 und
//      |Entgelt / Stunden − ermittelter Stundenlohn| ≤ 0,01. Für Gehaltsempfänger (Minijob-Pauschale) ist der
//      ermittelte Stundenlohn eine DATEV-Näherung (Wochenstunden × 4,6) — kein Grundlohn → null.
//  Die Datensätze enthalten keine Geburtsdaten, SV-Nummern, Steuer-IDs, Konten oder Anschriften.
//  ENTRÉES et SORTIES personnelles : jamais dans le dépôt.
// ============================================================
import { execFileSync } from "node:child_process";
import { readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const MONATE = { januar: 1, februar: 2, "märz": 3, maerz: 3, april: 4, mai: 5, juni: 6, juli: 7, august: 8, september: 9, oktober: 10, november: 11, dezember: 12 };
const iso = (mon, jahr) => { const m = MONATE[String(mon || "").toLowerCase()]; return m && jahr ? `${jahr}-${String(m).padStart(2, "0")}` : null; };

/** « 1.521,00 » / « 10,00- » → Zahl ; sonst null. */
export function zahlKomma(s) {
  const m = /^(-?)([\d.]+,\d+)(-?)$/.exec(String(s || "").trim());
  if (!m) return null;
  const v = Number(m[2].replace(/\./g, "").replace(",", "."));
  return m[1] || m[3] ? -v : v;
}
/** Lohnjournal : Beträge OHNE Komma, die letzten zwei Ziffern sind Cent (« 3.30000 » = 3 300,00 ; « 53813- » = −538,13). */
export function zahlCent(s) {
  const m = /^([\d.]+)(-?)$/.exec(String(s || "").trim());
  if (!m || !/\d/.test(m[1])) return null;
  const v = Number(m[1].replace(/\./g, "")) / 100;
  return m[2] ? -v : v;
}
/** DATEV-Name « Nachname , Vorname » → « Nachname, Vorname » (Leerzeichen vor dem Komma weg). */
export const datevName = (s) => String(s || "").replace(/\s+,/g, ",").replace(/\s+/g, " ").trim();
const geringfuegigAusBgrs = (bgrs) => (/^6\d{3}$/.test(String(bgrs || "")) ? "geringfuegig" : null);
/** Wörter mit Position : [{ t, a, e }] */
const woerter = (zeile) => { const r = []; const re = /\S+/g; let m; while ((m = re.exec(zeile))) r.push({ t: m[0], a: m.index, e: m.index + m[0].length }); return r; };

// ---------------- Prüfhilfe Mindestlohn ----------------
/** Eine Datenzeile der Prüfhilfe → { pnr, name, entgelt, bezahlte_stunden, wochenstunden, mindestlohn, stundenlohn_ermittelt } | null */
export function mindestlohnZeile(zeile) {
  const m = /^\s*(\d{5})\s{2,}(.+?)\s{2,}(-?[\d.]+,\d{2}.*)$/.exec(zeile);
  if (!m) return null;
  const t = m[3].trim().split(/\s+/);
  const z = t.map(zahlKomma);
  if (z.length < 5 || z.slice(0, 3).some((x) => x == null)) return null;
  const letzt = t[t.length - 1];
  return { pnr: m[1], name: datevName(m[2]), entgelt: z[0], bezahlte_stunden: z[1], wochenstunden: z[2],
    mindestlohn: z[z.length - 2], stundenlohn_ermittelt: /^\(\d\)$/.test(letzt) ? null : z[z.length - 1] };
}
export function mindestlohnSeite(text) {
  const kopf = /Prüfhilfe Mindestlohn\s*-\s*(geringfügig Beschäftigte|Normalbeschäftigte)\s+für\s+(\S+)\s+(\d{4})/.exec(text);
  if (!kopf) return [];
  const monat = iso(kopf[2], kopf[3]); const gf = kopf[1].startsWith("geringf");
  const out = []; let entlohnung = null;
  for (const zeile of text.split("\n")) {
    const s = zeile.trim();
    if (/^Gehaltsempfänger/.test(s)) entlohnung = "gehalt";
    else if (/^Stundenlohnempfänger/.test(s)) entlohnung = "stundenlohn";
    else if (/^Sonstige Entlohnungsformen/.test(s)) entlohnung = "sonstige";
    const r = mindestlohnZeile(zeile);
    if (!r) continue;
    const stimmig = r.entgelt > 0 && r.bezahlte_stunden > 0 && r.stundenlohn_ermittelt != null && Math.abs(r.entgelt / r.bezahlte_stunden - r.stundenlohn_ermittelt) <= 0.01;
    out.push({ quelle_art: "datev-mindestlohn", monat, ...r, entlohnung, liste: gf ? "geringfuegig" : "normal",
      beschaeftigung: gf ? "geringfuegig" : null, grundlohn: entlohnung === "stundenlohn" && stimmig ? r.stundenlohn_ermittelt : null });
  }
  return out;
}

// ---------------- Lohnjournal ----------------
/** Die drei Zeilen eines Journal-Eintrags → Datensatz | null. `gesamtAb` : Spalte, ab der « Gesamtbrutto » steht. */
export function lohnjournalEintrag(z1, z2 = "", z3 = "", gesamtAb = 200) {
  const m = /^(\d{5})\s+(?:(\d)\s+)?(?:(\d+,\d+)\s+)?(?:([a-z]{2})\s+)?(\S.*?)(?:\s{2,}(.*))?$/.exec(z1);
  if (!m) return null;
  const abZahlen = m[6] ? z1.length - m[6].length : Infinity;
  const w1 = woerter(z1).filter((w) => w.a >= abZahlen && zahlCent(w.t) != null);
  const letzte = w1[w1.length - 1];
  const gesamtbrutto = letzte && letzte.e >= gesamtAb - 8 ? zahlCent(letzte.t) : null;
  // Zeile 2 : AN-Typ · St.Tg. · Steuerbrutto ; Zeile 3 : BGRS · Ki.PV · SV.Tg. · Pausch. verst. Bezüge.
  // Die Tage sind die LETZTE kleine Zahl (≤ 31) der führenden Kennzeichen (kleine Zahlen, Einzelbuchstaben) links
  // von Spalte 60 ; der Betrag ist das Wort direkt danach (Abstand < 20), sonst null.
  const nachTagen = (zeile, vonIdx) => {
    const w = woerter(zeile); let i = -1;
    for (let k = vonIdx; k < w.length && w[k].a < 60 && /^(\d{1,2}|[A-Z])$/.test(w[k].t); k++) if (/^\d+$/.test(w[k].t) && +w[k].t <= 31) i = k;
    if (i < 0 || !w[i + 1] || w[i + 1].a - w[i].e >= 20) return { w, wert: null };
    return { w, wert: zahlCent(w[i + 1].t) };
  };
  const r2 = nachTagen(z2, 0);
  const w3 = woerter(z3); const bgrs = w3[0] && /^\d{4}$/.test(w3[0].t) && w3[0].a < 25 ? w3[0].t : null;
  const r3 = nachTagen(z3, bgrs ? 1 : 0);
  return { pnr: m[1], stkl: m[2] ? +m[2] : null, name: datevName(m[5]), gesamtbrutto, steuerbrutto: r2.wert,
    pausch_bezuege: r3.wert, bgrs, beschaeftigung: geringfuegigAusBgrs(bgrs) };
}
export function lohnjournalSeite(text) {
  const kopf = /^Lohnjournal\s+(\S+)\s+(\d{4})\s*$/m.exec(text);
  if (!kopf || /Jahreswerte/.test(kopf[0])) return [];
  const monat = iso(kopf[1], kopf[2]);
  const L = text.split("\n");
  const kz = L.find((l) => l.includes("Gesamtbrutto"));
  const gesamtAb = kz ? kz.indexOf("Gesamtbrutto") + "Gesamtbrutto".length : 200;
  const out = [];
  for (let i = 0; i < L.length; i++) {
    if (!/^\d{5}\s/.test(L[i])) continue;
    const r = lohnjournalEintrag(L[i], L[i + 1] || "", L[i + 2] || "", gesamtAb);
    if (r) out.push({ quelle_art: "datev-lohnjournal", monat, ...r });
  }
  return out;
}

// ---------------- Entgeltabrechnung ----------------
/** Eine Lohnart-Zeile der Brutto-Bezüge → { la, bez, einheit, menge, faktor, betrag } | null */
export function lohnartZeile(zeile) {
  const m = /^(\d{4}) (.+?)\s{2,}(.*)$/.exec(zeile);
  if (!m) return null;
  const t = m[3].trim().split(/\s+/);
  const einheit = /^(Std|T|Km|St|EUR|Tsd|Mio)$/.test(t[0]) ? t.shift() : null;
  const zahlen = t.map(zahlKomma);
  const betrag = zahlen.length && zahlen[zahlen.length - 1] != null ? zahlen[zahlen.length - 1] : null;
  const menge = einheit && zahlen[0] != null ? zahlen[0] : null;
  const faktor = einheit && zahlen.length > 2 && zahlen[1] != null ? zahlen[1] : null;
  return { la: m[1], bez: m[2].trim(), einheit, menge, faktor, betrag };
}
/** REGEL grundlohn (Abrechnung), siehe Kopf. */
export function grundlohnAusLohnarten(lohnarten) {
  const std = (lohnarten || []).filter((x) => x.einheit === "Std" && x.faktor > 0);
  const l1000 = std.find((x) => x.la === "1000");
  if (l1000) return l1000.faktor;
  const basis = new Set(std.filter((x) => /^(1019|12\d\d|15\d\d|1600|1650|19\d\d)$/.test(x.la)).map((x) => x.faktor));
  return basis.size === 1 ? [...basis][0] : null;
}
export function abrechnungSeite(text) {
  const kopf = /Abrechnung der Brutto\/Netto-Bezüge\s+für\s+(\S+)\s+(\d{4})/.exec(text);
  if (!kopf) return null;
  const L = text.split("\n");
  const pn = text.match(/\*Pers\.-Nr\.\s*(\d{5})\*/); if (!pn) return null;
  const pi = L.findIndex((l) => l.includes("*Pers.-Nr."));
  let name = null;
  for (let i = pi + 1; i < L.length && !L[i].startsWith("Brutto-Bezüge"); i++) {
    const ein = L[i].length - L[i].trimStart().length;
    if (L[i].trim() && ein <= 14 && /[A-Za-zÄÖÜäöü]/.test(L[i])) { name = L[i].trim().replace(/\s+/g, " "); break; }
  }
  const sv = L.findIndex((l) => /^SV-Nummer/.test(l) && /BGRS/.test(l));
  const b = sv >= 0 ? /\s(\d{3})\s(\d{4})(\s|$)/.exec(L[sv + 1] || "") : null;
  const bgrs = b ? b[2] : null;
  const azk = /AZK-Std\.\s+(-?[\d.]+,\d{2}-?)/.exec(text);
  const lohnarten = [];
  let inB = false;
  for (const l of L) {
    if (l.startsWith("Brutto-Bezüge")) { inB = true; continue; }
    if (inB && (/Gesamt-Brutto/.test(l) || l.startsWith("Steuer/Sozial"))) break;
    if (inB) { const r = lohnartZeile(l); if (r) lohnarten.push(r); }
  }
  const gi = L.findIndex((l) => /^\s+Gesamt-Brutto\s*$/.test(l));
  const gb = gi >= 0 ? /(-?[\d.]+,\d{2}-?)\s*$/.exec(L[gi + 1] || "") : null;
  const grund = grundlohnAusLohnarten(lohnarten);
  // bezahlte Stunden : Std-Lohnarten ohne Zuschläge (12xx, 15xx) und ohne AZK-Auf/Abbau (19xx)
  const std = lohnarten.filter((x) => x.einheit === "Std" && x.menge != null && !/^(12|15|19)/.test(x.la));
  return { quelle_art: "datev-abrechnung", monat: iso(kopf[1], kopf[2]), pnr: pn[1], name, bgrs, beschaeftigung: geringfuegigAusBgrs(bgrs),
    gesamtbrutto: gb ? zahlKomma(gb[1]) : null, azk_std: azk ? zahlKomma(azk[1]) : null, lohnarten,
    bezahlte_stunden: std.length ? Math.round(std.reduce((a, x) => a + x.menge, 0) * 100) / 100 : null, grundlohn: grund };
}

/** Der ganze pdftotext-Text (Seiten durch \f getrennt) → Datensätze. */
export function datevText(text) {
  const out = [];
  for (const seite of String(text || "").split("\f")) {
    if (/Prüfhilfe Mindestlohn/.test(seite)) out.push(...mindestlohnSeite(seite));
    else if (/^Lohnjournal\s/m.test(seite)) out.push(...lohnjournalSeite(seite));
    else if (/Abrechnung der Brutto\/Netto-Bezüge/.test(seite)) { const r = abrechnungSeite(seite); if (r) out.push(r); }
  }
  return out;
}

function pdfs(d) { return readdirSync(d).sort().flatMap((n) => { const p = join(d, n); return statSync(p).isDirectory() ? pdfs(p) : /\.pdf$/i.test(n) ? [p] : []; }); }

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [ein, aus] = process.argv.slice(2);
  const alle = [];
  for (const p of pdfs(ein)) {
    const txt = execFileSync("pdftotext", ["-layout", p, "-"], { encoding: "utf8", maxBuffer: 1 << 28 });
    alle.push(...datevText(txt).map((r) => ({ ...r, datei: p.slice(ein.length + 1) })));
  }
  // dieselbe Person, derselbe Monat, dieselbe Quelle zweimal (z. B. dasselbe PDF unter zwei Namen) : einmal
  const seen = new Set(); const recs = alle.filter((r) => { const k = `${r.quelle_art}|${r.monat}|${r.pnr}`; if (seen.has(k)) return false; seen.add(k); return true; });
  writeFileSync(aus, JSON.stringify(recs, null, 1));
  const z = {}; for (const r of recs) z[`${r.quelle_art} ${r.monat}`] = (z[`${r.quelle_art} ${r.monat}`] || 0) + 1;
  console.log(`datev: ${pdfs(ein).length} PDF · ${recs.length} Datensätze (${alle.length - recs.length} doppelt)`);
  for (const [k, n] of Object.entries(z).sort()) console.log(`  ${k}  ${n}`);
}
