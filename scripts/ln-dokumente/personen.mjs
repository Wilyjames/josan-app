// ============================================================
//  LN-DOKUMENTE · PERSONEN : Namen vergleichen, Verträge normieren, Quellen je Person zusammenführen.
//  Reine Funktionen (keine Daten) ; benutzt von scripts/ln-parameter-abgleich.mjs und als Aufruf :
//    node scripts/ln-dokumente/personen.mjs <dokumente.json>   → nur Zahlen (Personen, Quellen, Monate)
// ============================================================
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

/** Kleinbuchstaben, ohne Akzente (é→e, ü→u, ß→ss), Bindestriche/Kommas/Punkte → Leerzeichen. */
export const normName = (s) => String(s || "").normalize("NFKD").replace(/[̀-ͯ]/g, "").replace(/ß/g, "ss")
  .toLowerCase().replace(/[^a-z0-9 ]+/g, " ").replace(/\s+/g, " ").trim();
export const nameTokens = (s) => [...new Set(normName(s).split(" ").filter((t) => t.length > 1 || /\d/.test(t)))];

/** Zwei Wörter gelten als gleich : identisch, oder eines ist der Anfang des anderen (≥ 4 Zeichen — DATEV kürzt Namen). */
const tokGleich = (a, b) => a === b || (Math.min(a.length, b.length) >= 4 && (a.startsWith(b) || b.startsWith(a)));

/**
 * Namensvergleich → { art: "exact"|"token"|null, score, treffer }.
 *  exact : gleiche normierte Wortmenge (Reihenfolge egal : « Nachname, Vorname » = « Vorname Nachname »).
 *  token : ≥ 2 gemeinsame Wörter, ODER alle Wörter des kürzeren Namens (der kürzere hat dann ≥ 2 Wörter).
 *  score : gemeinsame Wörter / Wörter des längeren Namens (exact = 1).
 */
export function nameVergleich(a, b) {
  const A = nameTokens(a), B = nameTokens(b);
  if (!A.length || !B.length) return { art: null, score: 0, treffer: 0 };
  const sa = [...A].sort().join(" "), sb = [...B].sort().join(" ");
  if (sa === sb) return { art: "exact", score: 1, treffer: A.length };
  const frei = [...B]; let treffer = 0;
  for (const t of A) { const i = frei.findIndex((u) => tokGleich(t, u)); if (i >= 0) { treffer++; frei.splice(i, 1); } }
  const kurz = Math.min(A.length, B.length), lang = Math.max(A.length, B.length);
  const score = Math.round((treffer / lang) * 100) / 100;
  if (treffer >= 2 || (treffer === kurz && kurz >= 2)) return { art: "token", score, treffer };
  return { art: null, score, treffer };
}

const pnrNorm = (v) => { const s = String(v ?? "").trim(); return /^\d{1,5}$/.test(s) && +s > 0 ? String(+s) : ""; };
/** Die DATEV-Personalnummer einer Fiche (Feld `datevPersonalnr`, Stammdaten ; sonst `personalnr`). */
export const prodPnr = (ma) => pnrNorm(ma && (ma.datevPersonalnr ?? ma.personalnr));

/**
 * Eine Dokument-Person (name, pnr?) gegen die Liste der Fiches → { ma|null, match, score, kandidaten }.
 *  match : "pnr" (DATEV-PNr. = datevPersonalnr), "exact", "token", "mehrdeutig" (≥ 2 gleich gute Kandidaten —
 *  NIE zusammengeführt), "none".
 */
export function zuordnen(person, mitarbeiter) {
  const liste = (mitarbeiter || []).filter((m) => m && m.name);
  const p = pnrNorm(person.pnr);
  if (p) {
    const k = liste.filter((m) => prodPnr(m) === p);
    if (k.length === 1) return { ma: k[0], match: "pnr", score: 1, kandidaten: 1 };
    if (k.length > 1) return { ma: null, match: "mehrdeutig", score: 1, kandidaten: k.length };
  }
  const namen = [person.name, ...(person.namen || [])].filter(Boolean);
  const best = new Map();
  for (const m of liste) for (const n of namen) {
    const v = nameVergleich(n, m.name); if (!v.art) continue;
    const rang = (v.art === "exact" ? 2 : 1) + v.score;
    if (!best.has(m) || best.get(m).rang < rang) best.set(m, { ...v, rang });
  }
  if (!best.size) return { ma: null, match: "none", score: 0, kandidaten: 0 };
  const sortiert = [...best.entries()].sort((x, y) => y[1].rang - x[1].rang);
  const top = sortiert.filter(([, v]) => v.rang === sortiert[0][1].rang);
  if (top.length > 1) return { ma: null, match: "mehrdeutig", score: sortiert[0][1].score, kandidaten: top.length };
  return { ma: top[0][0], match: top[0][1].art, score: top[0][1].score, kandidaten: sortiert.length };
}

/**
 * Vertrag → { klasse: geringfuegig|teilzeit|vollzeit|werkstudent|"", stunden: Zahl|null, stundenAlle: [..] }.
 *  prod : « geringfuegig_40 », « teilzeit_80 », « vollzeit_168 », « werkstudent_80 » ;
 *  Dokument : « Geringfügig Beschäftigt (Sipo 40 h, Sakra 36 h) », « Vollzeit », « Teilzeit Beschäftigt »,
 *  « Werksstudent mit 80 (168) Stunden/Monat », « Minijob ». stunden = die einzige genannte Zahl ; mehrere
 *  verschiedene → null (stundenAlle nennt sie).
 */
export function vertragKlasse(v) {
  const s = normName(String(v || "").replace(/_/g, " "));
  const klasse = /^(geringf|minijob|aushilf)/.test(s) ? "geringfuegig" : /^werk/.test(s) ? "werkstudent" : /^teilzeit/.test(s) ? "teilzeit" : /^vollzeit/.test(s) ? "vollzeit" : "";
  const stundenAlle = [...new Set((s.match(/\d+(?:[.,]\d+)?/g) || []).map((x) => Number(x.replace(",", "."))))];
  return { klasse, stunden: stundenAlle.length === 1 ? stundenAlle[0] : null, stundenAlle };
}

// ---------------- Zusammenführen ----------------
// REGEL « jüngster verlässlicher Wert je Feld » : je Feld gewinnt der Eintrag mit dem JÜNGSTEN Monat, der für das
// Feld einen Wert (≠ null) hat ; im selben Monat entscheidet der Rang der Quelle (Feld GRUNDLOHN : datev-abrechnung
// (Lohnart 1000) > nachweis > datev-mindestlohn (nur stimmige Stundenlohnempfänger) ; sonst nachweis >
// datev-abrechnung > datev-lohnjournal > datev-mindestlohn). Jeder gewählte Wert trägt `<feld>_quelle`
// (« quelle_art:YYYY-MM »). Ein Feld, das keine Quelle hergibt, bleibt null.
const RANG = { nachweis: 4, "datev-abrechnung": 3, "datev-lohnjournal": 2, "datev-mindestlohn": 1 };
const RANG_GRUNDLOHN = { "datev-abrechnung": 4, nachweis: 3, "datev-mindestlohn": 2, "datev-lohnjournal": 1 };
export const FELDER = ["vertrag", "beschaeftigung", "soll", "wochenstunden", "grundlohn", "zusaetze", "azkNeu", "stand", "brutto", "steuerbrutto", "bezahlte_stunden"];
const wert = (e, f) => {
  if (f === "brutto") return e.gesamtbrutto ?? e.entgelt ?? null;
  if (f === "azkNeu") return e.azkNeu ?? e.azk_std ?? null;
  if (f === "steuerbrutto") return e.steuerbrutto ?? e.pausch_bezuege ?? null;
  const v = e[f]; return v === undefined || v === "" ? null : v;
};

/** Einträge (nachweis + datev-*) → Personen. DATEV-Einträge werden über die PNr. gebündelt, dann über den Namen
 *  an GENAU EINE Nachweis-Person gehängt (exact/token, eindeutig) ; mehrdeutig → eigene Person, `match_dok` sagt es. */
export function zusammenfuehren(eintraege) {
  const E = (eintraege || []).map((e) => ({ ...e, quelle_art: e.quelle_art || "nachweis" }));
  const personen = [];
  for (const e of E.filter((x) => x.quelle_art === "nachweis")) personen.push({ name: e.name, namen: [e.name], pnr: "", eintraege: [e], match_dok: "" });
  const nwListe = personen.map((p, i) => ({ id: i, name: p.name }));
  const proPnr = new Map();
  for (const e of E.filter((x) => x.quelle_art !== "nachweis")) {
    const k = pnrNorm(e.pnr) || `name:${normName(e.name)}`;
    if (!proPnr.has(k)) proPnr.set(k, []);
    proPnr.get(k).push(e);
  }
  for (const [k, es] of proPnr) {
    // der vollständigste Name zuerst (Abrechnung : voll ; Journal/Mindestlohn : gekürzt)
    const namen = [...new Set(es.sort((a, b) => (RANG[b.quelle_art] || 0) - (RANG[a.quelle_art] || 0)).map((e) => e.name).filter(Boolean))];
    const z = zuordnen({ name: namen[0], namen: namen.slice(1) }, nwListe);
    const pnr = k.startsWith("name:") ? "" : k;
    if (z.ma && !personen[z.ma.id].pnr) { const p = personen[z.ma.id]; p.pnr = pnr; p.namen.push(...namen); p.eintraege.push(...es); p.match_dok = `${z.match}:${z.score}`; }
    else personen.push({ name: namen[0], namen, pnr, eintraege: es, match_dok: z.match === "mehrdeutig" ? "mehrdeutig" : z.ma ? "pnr-schon-belegt" : "none" });
  }
  return personen.map((p) => {
    const out = { name: p.name, namen: [...new Set(p.namen)], pnr: p.pnr, match_dok: p.match_dok,
      quellen: [...new Set(p.eintraege.map((e) => `${e.quelle_art}:${e.monat || "?"}`))].sort(), monat: null };
    for (const f of FELDER) {
      const rang = f === "grundlohn" ? RANG_GRUNDLOHN : RANG;
      const k = p.eintraege.filter((e) => wert(e, f) != null && !(f === "zusaetze" && !Object.keys(wert(e, f)).length))
        .sort((a, b) => String(b.monat || "").localeCompare(String(a.monat || "")) || (rang[b.quelle_art] || 0) - (rang[a.quelle_art] || 0));
      out[f] = k.length ? wert(k[0], f) : null;
      out[f + "_quelle"] = k.length ? `${k[0].quelle_art}:${k[0].monat || "?"}` : "";
    }
    out.monat = p.eintraege.map((e) => e.monat || "").sort().pop() || null;
    return out;
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const P = zusammenfuehren(JSON.parse(readFileSync(process.argv[2], "utf8")));
  const z = (f) => P.filter(f).length;
  console.log(`Personen ${P.length} · mit Nachweis ${z((p) => p.quellen.some((q) => q.startsWith("nachweis")))} · mit DATEV ${z((p) => p.pnr)} · beides ${z((p) => p.pnr && p.quellen.some((q) => q.startsWith("nachweis")))}`);
  for (const m of ["2026-06", "2026-07"]) console.log(`  mit Wert ${m} : ${z((p) => p.quellen.some((q) => q.endsWith(":" + m)))} (grundlohn ${z((p) => p.grundlohn_quelle.endsWith(m))}, brutto ${z((p) => p.brutto_quelle.endsWith(m))}, beschaeftigung ${z((p) => p.beschaeftigung_quelle.endsWith(m))})`);
  const md = {}; for (const p of P) { const k = (p.match_dok || "nachweis-ohne-datev").replace(/:.*/, ""); md[k] = (md[k] || 0) + 1; }
  console.log(`  DATEV↔Nachweis : ${Object.entries(md).map(([k, v]) => `${k} ${v}`).join(", ")}`);
}
