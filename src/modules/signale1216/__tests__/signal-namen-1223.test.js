// C2-STUFE4 (23.12.2026) : tout type que le code peut écrire dans la cloche a un nom allemand, une maison et un geste (plan ou WEITERE).
// Le banc relit les sources à chaque passage : un type neuf sans nom le rend rouge. Lecture de fichiers seule, aucune base.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { signalVon, neuVon } from "../signalPlan.js";
import { WEITERE, KLASSEN, VIEW_GESTE, familienName } from "../signalStandard.js";
import { HAUS_LISTE } from "../../planspielFassung/direkt/form/hausListe.js";
import { Q1_GLOCKE_ANKER } from "../../zwillingRegler/q1Konzept/glockeAnker.js";
import { ALARM_RAEUM_TYPEN } from "../../statistik/alarmGlocken.js";

const W = path.resolve(__dirname, "../../../.."), DATEIEN = [];
const gehen = (d, re) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (!/node_modules|__tests__|^\.|test/.test(e.name)) gehen(p, re); } else if (re.test(e.name) && !/\.test\./.test(e.name)) DATEIEN.push([p, fs.readFileSync(p, "utf8")]); } };
gehen(path.join(W, "src"), /\.jsx?$/); gehen(path.join(W, "supabase/migrations"), /\.sql$/);
/** Pas des types : débuts de mots collés à un statut (les mots entiers sont dans WEITERE), un nom de colonne, l'ordre de retrait du Push, un exemple. */
const KEINE = new Set(["dokument_", "einsatz_freigabe_", "fahrgemeinschaft_", "statistik_", "typ", "zurueckziehen", "hinweis", "sonstiges"]);
const PAIE = /lohn|vorschuss|gehalt/;   // la paie : ni nommée ni montrée ici

function typen() {
  const T = new Set(), konst = new Map(), add = (t) => { if (t && /^[a-z][a-z0-9_]{2,}$/.test(t)) T.add(t); };
  for (const [p, s] of DATEIEN) if (/\.jsx?$/.test(p)) for (const m of s.matchAll(/const (\w*TYP\w*)\s*=\s*["'`]([a-z_0-9]+)["'`]/g)) konst.set(m[1], m[2]);
  for (const [p, s] of DATEIEN) {
    if (/\.jsx?$/.test(p)) { for (const m of s.matchAll(/\btyp:\s*(?:([^,\n}]*?\?)?\s*["'`]([a-z_0-9]+)["'`](?:\s*:\s*["'`]([a-z_0-9]+)["'`])?|(\w*TYP\w*))/g)) { const u = s.slice(Math.max(0, m.index - 420), m.index + 420); if (/\ban:/.test(u)) { add(m[2]); add(m[3]); add(konst.get(m[4])); } } continue; }
    for (const m of s.matchAll(/insert\s+into\s+(?:public\.)?notifications\s*(?:as \w+\s*)?\(([^)]*)\)/gi)) {
      const k = m[1].split(",").map((x) => x.trim()).indexOf("typ"), u = s.slice(m.index + m[0].length, m.index + m[0].length + 2500), mm = /\b(values\s*\(|select\s)/i.exec(u), L = [];
      if (!mm || k < 0) continue;
      let i = mm.index + mm[0].length, d = 0, cur = "", q = false;
      for (; i < u.length && L.length <= k; i += 1) { const c = u[i]; if (c === "'") q = !q; if (!q) { if (c === "(") d += 1; if (c === ")") { d -= 1; if (d < 0) break; } if (c === "," && d === 0) { L.push(cur); cur = ""; continue; } } cur += c; }
      L.push(cur); for (const x of String(L[k] || "").matchAll(/'([a-z_0-9]+)'/g)) add(x[1]);
    }
  }
  for (const t of [...Object.keys(Q1_GLOCKE_ANKER), ...ALARM_RAEUM_TYPEN]) add(t);
  return [...T].filter((t) => !KEINE.has(t) && !PAIE.test(t)).sort();
}

describe("chaque type de la cloche a un nom", () => {
  const T = typen();
  it("le relevé trouve bien les types du code (plus de 250)", () => { expect(T.length).toBeGreaterThan(250); for (const t of ["antrag_neu", "recht_geaendert", "ziel_rueckmeldung", "statistik_stunden_ohne_ln", "sicherheitsrisiko"]) expect(T).toContain(t); });
  it("aucun type sans nom : le plan des signaux ou WEITERE", () => { expect(T.filter((t) => !signalVon(t) && !neuVon(`glocke:${t}`) && !WEITERE[t])).toEqual([]); });
  it("WEITERE ne redit pas le plan, ne parle pas de paie, et chaque ligne a sa maison, son geste, son délai", () => {
    for (const x of Object.values(WEITERE)) {
      expect(signalVon(x.typ) || neuVon(`glocke:${x.typ}`), x.typ).toBe(null); expect(`${x.typ} ${x.name}`).not.toMatch(/lohn|vorschuss|gehalt/i);
      expect(HAUS_LISTE, x.typ).toHaveProperty(x.haus); expect(VIEW_GESTE[x.view], x.typ).toBeTruthy(); expect(KLASSEN[x.klasse], x.typ).toBeTruthy(); expect(x.name, x.typ).toMatch(/^[A-ZÄÖÜ][^_|]+$/);
    }
  });
  it("un type que personne n'a nommé : un mot de sa famille, jamais son code", () => { expect(familienName("unterkunft_neu_erfunden")).toBe("Meldung zu einer Unterkunft"); expect(familienName("ganz_neu")).toBe("Meldung"); });
});
