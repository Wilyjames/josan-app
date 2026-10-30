// ============================================================
//  30.10.2026 · K1-FEHLERTEXTE-2 · Audit G6 / 37-2 — JEDE ABFRAGE SAGT,
//  WENN SIE FÄLLT.
//   ① Statisch : jede `useQuery` in `src/` behandelt `isError` — ihr Fehler
//     wird angezeigt (`X.isError` / `X.error`, z. B. `<Empty fehler>` mit
//     « Erneut laden » oder `fehler`/`erneut` eines Hooks), sie meldet sich in
//     den Lesefehler-Kanal (`meta: { lesefehler: "<Name>" }` oder
//     `useAbfrageImKanal(X, "<Name>")`, Band « Quelle fehlt ») oder sie steht
//     begründet in AUSNAHMEN.
//   ② Der Kanal : eine gefallene `meta.lesefehler`-Abfrage steht im
//     Lesefehler-Stand (`abfrage:<Name>`) und im Band ; eine gelungene Lesung
//     löscht sie ; « Erneut laden » holt die Abfrage neu, ohne einen
//     Phantomschlüssel im Speicher zu lesen.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { QueryObserver } from "@tanstack/react-query";
import { queryClient, cacheIdentitaet, cacheIdentitaetVergessen } from "../../data/queryClient.js";
import { leseFehlerFuer, leseFehlerErneut, leseFehlerLeserSetzen, _leseFehlerVergessen } from "../../lib/leseFehler.js";
import { quelleFehltListe } from "../../lib/kvEigen.js";
import { schluesselText } from "../../lib/kollisionsText.js";

vi.spyOn(console, "warn").mockImplementation(() => {});

const SRC = new URL("../../", import.meta.url).pathname;

// Datei (relativ zu src/) → Bindungsname → Begründung. Klein halten.
const AUSNAHMEN = {
  "modules/unterkunft/components/UnterkunftEntscheidung.jsx": {
    qLauf: "Sitzungs-Cache des Wächter-Laufs : queryFn gibt null zurück, es gibt nichts zu lesen und nichts, das fallen kann.",
  },
};

// --- ① der Zähler -------------------------------------------------------
function dateien(d, out = []) {
  for (const n of readdirSync(d)) {
    if (n === "__tests__" || n === "node_modules") continue;
    const p = join(d, n);
    if (statSync(p).isDirectory()) dateien(p, out);
    else if (/\.(js|jsx)$/.test(n) && !/\.test\./.test(n)) out.push(p);
  }
  return out;
}
const ende = (t, i) => { let d = 0; for (let j = i; j < t.length; j++) { if (t[j] === "(") d++; else if (t[j] === ")" && !--d) return j + 1; } return t.length; };
const behandelt = (t, name) => new RegExp("\\b" + name + "\\.(isError|error)\\b").test(t);
// Der Geltungsbereich einer Bindung : von der Abfrage bis zur nächsten Funktion am Zeilenanfang —
// drei `vwQ` in drei Komponenten einer Datei zählen einzeln.
const bereich = (t, i) => { const r = /\n(?:export\s+)?(?:default\s+)?(?:async\s+)?function[\s*]/g; r.lastIndex = i; const m = r.exec(t); return t.slice(i, m ? m.index : t.length); };

export function abfragenZaehlen(root = SRC) {
  const liste = dateien(root);
  const text = Object.fromEntries(liste.map((f) => [f, readFileSync(f, "utf8")]));
  const alle = [];
  for (const f of liste) {
    const t = text[f];
    const re = /\buseQuery\s*\(/g;
    let m;
    while ((m = re.exec(t))) {
      const zeile = t.slice(t.lastIndexOf("\n", m.index) + 1, m.index);
      if (/(^|[^:"'`])\/\/|^\s*\*|^\s*import\b/.test(zeile)) continue;   // Kommentar, Import
      const auf = t.indexOf("(", m.index);
      const aufruf = t.slice(auf, ende(t, auf));
      const vor = t.slice(Math.max(0, m.index - 300), m.index);
      const nr = t.slice(0, m.index).split("\n").length;
      const datei = relative(root, f).split("\\").join("/");
      let art = "anders", name = null, mm;
      if ((mm = /(?:const|let|var)\s+(\w+)\s*=\s*(?:\w+\.)?$/.exec(vor))) { art = "var"; name = mm[1]; }
      else if ((mm = /(?:const|let|var)\s*\{([^}]*)\}\s*=\s*(?:\w+\.)?$/.exec(vor))) { art = "zerlegt"; name = mm[1].trim(); }
      else if (/(?:return|=>)\s*(?:\w+\.)?$/.test(vor)) {
        art = "hook";
        const h = [...t.slice(0, m.index).matchAll(/(?:function\s+(use\w+)|(?:const|let)\s+(use\w+)\s*=)/g)].pop();
        name = h ? h[1] || h[2] : null;
      }
      // Kanal : `meta.lesefehler` in den Optionen, oder `useAbfrageImKanal(X, "<Name>")` (Optionen von Bänken wörtlich festgehalten).
      const kanal = /\bmeta\s*:\s*\{[^}]*\blesefehler\s*:/.test(aufruf)
        || (art === "var" && new RegExp("\\buseAbfrageImKanal\\(\\s*" + name + "\\s*,").test(bereich(t, m.index)));
      let ok = kanal, wie = kanal ? "kanal" : null;
      if (!ok && art === "var" && behandelt(bereich(t, m.index), name)) { ok = true; wie = "angezeigt"; }
      if (!ok && art === "zerlegt" && /\b(isError|error)\b/.test(name)) { ok = true; wie = "angezeigt"; }
      if (!ok && art === "hook" && name) {
        const nutzer = [];
        for (const g of liste) {
          const r = new RegExp("(?:(?:const|let)\\s+(\\w+)|(?:const|let)\\s*\\{([^}]*)\\})\\s*=\\s*" + name + "\\s*\\(", "g");
          let n;
          while ((n = r.exec(text[g]))) nutzer.push(n[1] ? behandelt(text[g], n[1]) : /\b(isError|error)\b/.test(n[2]));
        }
        if (nutzer.length && nutzer.every(Boolean)) { ok = true; wie = "angezeigt"; }
      }
      const aus = AUSNAHMEN[datei] && (AUSNAHMEN[datei][name] || AUSNAHMEN[datei]["*"]);
      if (!ok && aus) { ok = true; wie = "ausnahme"; }
      alle.push({ ort: datei + ":" + nr, art, name, ok, wie });
    }
  }
  return alle;
}

describe("K1-2 ① jede useQuery behandelt isError", () => {
  const alle = abfragenZaehlen();
  it("der Zähler findet die Abfragen (mehr als 200)", () => {
    expect(alle.length).toBeGreaterThan(200);
  });
  it("keine Abfrage ohne Fehlerzustand, Kanal oder begründete Ausnahme", () => {
    const offen = alle.filter((a) => !a.ok).map((a) => a.ort + " " + (a.name || a.art));
    expect(offen).toEqual([]);
  });
  it("die Ausnahmeliste bleibt klein, und jede Ausnahme trägt eine Begründung", () => {
    const n = Object.values(AUSNAHMEN).reduce((s, x) => s + Object.keys(x).length, 0);
    expect(n).toBeLessThanOrEqual(10);
    for (const x of Object.values(AUSNAHMEN)) for (const b of Object.values(x)) expect(String(b).length).toBeGreaterThan(20);
  });
  it("jeder Kanalname ist ein deutscher Klartext, kein Schlüssel", () => {
    const namen = [];
    for (const f of dateien(SRC)) {
      const t = readFileSync(f, "utf8");
      for (const m of t.matchAll(/\bmeta\s*:\s*\{[^}]*\blesefehler\s*:\s*(["'`])([^"'`]*)\1/g)) namen.push(m[2]);
      for (const m of t.matchAll(/\buseAbfrageImKanal\(\s*\w+\s*,\s*(["'`])([^"'`]*)\1/g)) namen.push(m[2]);
    }
    expect(namen.length).toBeGreaterThan(0);
    for (const n of namen) { expect(n).toMatch(/^[A-ZÄÖÜ]/); expect(n).not.toMatch(/[:_]|^state|^app/); }
  });
});

// --- ② der Kanal --------------------------------------------------------
describe("K1-2 ② eine gefallene Hilfsabfrage meldet sich in den Lesefehler-Kanal", () => {
  let gelesen;
  beforeEach(() => {
    _leseFehlerVergessen(); queryClient.clear(); cacheIdentitaetVergessen();
    gelesen = [];
    leseFehlerLeserSetzen((k) => { gelesen.push(k); return null; });
  });
  afterEach(() => { _leseFehlerVergessen(); queryClient.clear(); leseFehlerLeserSetzen(null); });

  const beobachten = (queryFn, name = "Unterkunft · Regeln", key = ["k1b", name]) => {
    const o = new QueryObserver(queryClient, { queryKey: key, queryFn, retry: 0, meta: { lesefehler: name } });
    const ab = o.subscribe(() => {});
    return { o, ab };
  };
  const warten = async (f) => { for (let i = 0; i < 50 && !f(); i++) await new Promise((r) => setTimeout(r, 5)); };

  it("Fehler → `abfrage:<Name>` im Stand und im Band (lesbar), Erfolg → gelöscht", async () => {
    let fallen = true;
    const { ab } = beobachten(async () => { if (fallen) throw new TypeError("Failed to fetch"); return [1]; });
    await warten(() => leseFehlerFuer("abfrage:Unterkunft · Regeln"));
    const f = leseFehlerFuer("abfrage:Unterkunft · Regeln");
    expect(f && f.roh).toBe("Failed to fetch");
    expect(quelleFehltListe()).toContain("abfrage:Unterkunft · Regeln");
    expect(schluesselText("abfrage:Unterkunft · Regeln").text).toBe("Unterkunft · Regeln");
    fallen = false;
    const nochFehler = await leseFehlerErneut(["abfrage:Unterkunft · Regeln"]);
    expect(nochFehler).toBe(false);
    expect(leseFehlerFuer("abfrage:Unterkunft · Regeln")).toBe(null);
    expect(quelleFehltListe()).not.toContain("abfrage:Unterkunft · Regeln");
    expect(gelesen).toEqual([]);   // kein Phantomschlüssel im Speicher gelesen
    ab();
  });

  it("ohne `meta.lesefehler` bleibt der Kanal still (die Liste zeigt den Fehler selbst)", async () => {
    const o = new QueryObserver(queryClient, { queryKey: ["k1b", "still"], queryFn: async () => { throw new Error("x"); }, retry: 0 });
    const ab = o.subscribe(() => {});
    await warten(() => o.getCurrentResult().isError);
    expect(o.getCurrentResult().isError).toBe(true);
    expect(quelleFehltListe().filter((k) => k.startsWith("abfrage:"))).toEqual([]);
    ab();
  });

  it("ein Wechsel der Identität vergisst die gefallenen Abfragen", async () => {
    const { ab } = beobachten(async () => { throw new Error("weg"); }, "Fahrgemeinschaft · Vorschläge");
    await warten(() => leseFehlerFuer("abfrage:Fahrgemeinschaft · Vorschläge"));
    expect(leseFehlerFuer("abfrage:Fahrgemeinschaft · Vorschläge")).not.toBe(null);
    ab();
    cacheIdentitaet("konto-a"); cacheIdentitaet("konto-b");
    expect(leseFehlerFuer("abfrage:Fahrgemeinschaft · Vorschläge")).toBe(null);
  });
});
