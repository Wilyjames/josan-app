// ============================================================
//  C6 (17.12.2026) · FIX-SERVEUR ② — faut-il précalculer la Stufe (×1 535) et la matrice par tic de l'autopilote ?
//  MESURE (PGlite, arbre entier), carte de clés de la prod (fixture guten-tag-1215 : 1 627 clés, autopilote et Stufe 5 AN),
//  médiane de 5, en ms, compte « chefin ». Deux mondes :
//   · POSE : l'arbre du dépôt (avec 20261214120800 regler_schnell, en prod depuis le 14.12 : Stufe ensembliste) ;
//   · SANS_120800 : le même sans elle (le dépôt sur lequel FIX-SERVEUR a mesuré le 16.12 : Stufe ligne par ligne).
//  Écrit les chiffres dans C6_MESSUNG (fichier JSON) si la variable est posée. Assertions : mêmes résultats dans les deux
//  mondes (les deux lectures, au caractère) ; POSE plus rapide. DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, it, expect, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const HIER = path.dirname(fileURLToPath(import.meta.url));
const PROD = JSON.parse(fs.readFileSync(path.join(HIER, "../guten-tag-1215/fixtures/carte-prod-entlasten-aus-plus5.json"), "utf8"));
const J = (x) => JSON.stringify(x);
const LESEN = {
  regler_lesen: "select public.zwilling_regler_lesen() r",
  autonomie_lesen: "select public.zwilling_autonomie_lesen() r",
  autonomie_einheitlich: "select public.zwilling_autonomie_einheitlich() r",
};
const N = 5;
/** Depuis le 23.12. des migrations écrivent leurs propres lignes dans le Verlauf : l’heure est celle de la construction du monde, elle seule diffère. */
const ohneZeit = (t) => t.replace(/"am":"[^"]+"/g, "\"am\":0");
const ERG = {};
const WELTEN = [];
afterAll(async () => {
  for (const w of WELTEN) await w.close();
  if (process.env.C6_MESSUNG) fs.writeFileSync(process.env.C6_MESSUNG, J(ERG));
});

async function messen(name, opts) {
  const W = await weltAufbauen(opts); WELTEN.push(W);
  await W.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [J(PROD)]);
  const als = async (sql) => {
    await W.exec("begin");
    try {
      await W.query("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN.chefin.sub, role: "authenticated" })]);
      await W.exec("set local role authenticated");
      const t0 = performance.now(); const r = (await W.query(sql)).rows[0].r; const ms = performance.now() - t0;
      await W.exec("commit");
      return { r, ms };
    } catch (e) { await W.exec("rollback"); return { r: `fehler ${e.code}`, ms: null }; }
  };
  const out = { ms: {}, inhalt: {} };
  for (const [k, sql] of Object.entries(LESEN)) {
    const t = []; let r;
    for (let i = 0; i < N; i++) { const x = await als(sql); r = x.r; t.push(x.ms); }
    out.ms[k] = t.every((x) => x != null) ? Math.round(t.sort((a, b) => a - b)[Math.floor(N / 2)]) : null;
    out.inhalt[k] = J(r);
  }
  out.katalog = Number((await W.query("select count(*) n from public.zwilling_katalog")).rows[0].n);
  ERG[name] = { ms: out.ms, katalog: out.katalog, zeichen: Object.fromEntries(Object.entries(out.inhalt).map(([k, v]) => [k, v.length])) };
  return out;
}

describe("C6 · Regler et autonomie, carte de prod", () => {
  it("POSE (avec 120800) contre SANS_120800 : mêmes lectures, POSE plus rapide", async () => {
    const pose = await messen("pose", {});
    const alt = await messen("sans_120800", { ohne: ["20261214120800_regler_schnell.sql", "20261217200000_fix_profile_sicht.sql", "20261222122000_perf_zwilling_regler_lesen_1222.sql", "20261222125000_perf_zwilling_autonomie_lesen_1222.sql"] });   // C6 fix 17.12 : 200000 refait regler_lesen sur zwilling_autonomie_stufen (120800) → 42883 sans elle ; sa clé fix:profile_sicht_1216 est AUS sur la carte de prod (même sortie que 120800), donc le monde SANS l'écarte aussi : c'est l'arbre du 16.12
    expect(pose.katalog).toBeGreaterThan(1000);
    for (const k of Object.keys(LESEN)) {
      expect(pose.inhalt[k], k).not.toMatch(/^"fehler/);
      expect(ohneZeit(pose.inhalt[k]), k).toBe(ohneZeit(alt.inhalt[k]));
    }
    expect(pose.ms.regler_lesen).toBeLessThan(alt.ms.regler_lesen);
    expect(pose.ms.autonomie_lesen).toBeLessThan(alt.ms.autonomie_lesen);
  }, 3_600_000);
});
