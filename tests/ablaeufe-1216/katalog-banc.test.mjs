// B3 (17.12) — banc de cohérence du CATALOGUE UNIQUE (docs/ablaeufe-1217/KATALOG.json).
import { test } from "vitest";   // C24 : la suite du dépôt est vitest (node:test y donnait « No test suite found »)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";

const lies = (p) => JSON.parse(readFileSync(new URL(`../../${p}`, import.meta.url), "utf8"));
const K = lies("docs/ablaeufe-1217/KATALOG.json");
const Z = lies("docs/ablaeufe-1217/b3-zusammenlegung.json");
const D = "docs/ablaeufe-1216/dissection";
const QUELLEN = { D1: `${D}/D1.json`, D2: `${D}/D2.json`, D3: `${D}/D3.json`, D4: `${D}/D4.json`, D5: `${D}/D5.json`, DL: `${D}/lohn/DL.json` };
const IDS = new Set(K.ablaeufe.map((a) => a.id));

test("KATALOG.json et KATALOG.md sont à jour (katalog-bauen.mjs --check)", () => {
  const r = spawnSync("node", ["docs/ablaeufe-1217/katalog-bauen.mjs", "--check"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test("chaque Ablauf des six dissections est dans le catalogue, ou absorbé par un Ablauf qui y est", () => {
  let n = 0;
  for (const f of Object.values(QUELLEN)) for (const a of lies(f).ablaeufe) {
    n++;
    const z = K.umleitung[a.id] || a.id;
    assert.ok(IDS.has(z) || K.umbenannt.some((u) => u.alt === a.id), `${a.id} perdu`);
  }
  assert.equal(n, K.zaehlung.roh);
  assert.equal(K.ablaeufe.length, K.zaehlung.roh - K.zaehlung.fusioniert);
});

test("ids uniques ; chaque Ablauf a événement, pas, signal de fin et suite (ou trou noté)", () => {
  assert.equal(IDS.size, K.ablaeufe.length);
  for (const a of K.ablaeufe) {
    assert.ok(a.ereignis.art && a.ereignis.was, `${a.id} : événement`);
    assert.ok(a.ereignis.beleg || a.ereignis.art === "eingabe" || a.ereignis.erkennung_fehlt, `${a.id} : événement sans preuve ni trou de détection`);
    assert.ok(a.schritte.length && a.schritte.every((s) => s.geste && s.profil), `${a.id} : pas`);
    assert.ok(a.endSignal.was, `${a.id} : signal de fin`);
    assert.ok(a.weiter.length || a.trous.length, `${a.id} : ni suite ni trou`);
    for (const w of a.weiter) { assert.ok(IDS.has(w), `${a.id} → ${w}`); assert.ok(K.ablaeufe.find((b) => b.id === w).von.includes(a.id), `${w}.von`); }
  }
  assert.deepEqual(K.offene_verweise, []);
});

test("doublons : chaque fusion décidée est appliquée ; aucun absorbé ne survit", () => {
  for (const f of Z.fusion) { assert.ok(IDS.has(f.behalten), f.behalten); for (const b of f.absorbiert) assert.ok(!IDS.has(b) && K.umleitung[b] === f.behalten, b); }
  for (const v of Z.verwandt) { const a = K.ablaeufe.find((x) => x.id === (K.umleitung[v.von] || v.von)); assert.ok(a.weiter.includes(K.umleitung[v.nach] || v.nach), `${v.von} → ${v.nach}`); }
  const sig = new Map();
  for (const a of K.ablaeufe) { const k = `${a.schritte.map((s) => s.geste).join(">")}|${a.ereignis.was}`; assert.ok(!sig.has(k), `même suite de gestes et même événement : ${sig.get(k)} et ${a.id}`); sig.set(k, a.id); }
});

test("ancien catalogue : chaque ancien id tranché (ersetzt / identisch / veraltet), cible existante", () => {
  const srcs = ["docs/ablaeufe-1216/katalog-v2-1216.json", "src/lib/zwilling/katalogModelle.gen.json", /* ablaeufeV2_1216.gen.json porte le NOUVEAU catalogue depuis 6a8a093350 (17.12) : ses 58 anciens ids sont ceux de katalog-v2-1216.json */ "src/modules/tagesbericht/profilVerteilungV2.json", "src/modules/tagesbericht/profilVerteilungV3.json"];
  const alt = new Set(srcs.flatMap((s) => { const j = lies(s); return (j.ablaeufe || j.modelle).map((a) => a.id); }));
  assert.deepEqual(K.alt.map((a) => a.id).sort(), [...alt].sort());
  for (const a of K.alt) {
    assert.match(a.urteil, /^(ersetzt|identisch|veraltet)$/, a.id);
    if (a.urteil !== "veraltet") { assert.ok(a.durch.length, a.id); for (const d of a.durch) assert.ok(IDS.has(d), `${a.id} → ${d}`); }
  }
  for (const id of ["vorschuss", "monatsabschluss_lohn", "fall_dossier"]) assert.notEqual(K.alt.find((a) => a.id === id).urteil, "veraltet", id);
});

test("liste d'effacement = les ids veraltet, avec la liste exacte (git grep) des fichiers qui les portent encore", () => {
  const ver = K.alt.filter((a) => a.urteil === "veraltet");
  assert.deepEqual(K.loeschen.map((x) => x.id), ver.map((a) => a.id));
  for (const x of K.loeschen) {
    let out = ""; try { out = execFileSync("git", ["grep", "-l", "-w", x.id, "--", "src", "supabase", ":(exclude,icase,glob)**/lohn*", ":(exclude,icase,glob)**/*lohn*/**", ":!src/lib/woche.js"], { encoding: "utf8", maxBuffer: 1 << 26 })   /* K-TOUT-4b (20.12) : exclusions littérales de la règle (comme 345cbadc5d) ; aucune liste attendue ne porte de paie */; } catch { out = ""; }
    const ist = out.split("\n").filter(Boolean).filter((f) => !/__tests__|\.test\.|\/tests?\//.test(f) && !(x.nicht_anfassen || []).includes(f)).sort();
    assert.deepEqual(x.dateien, ist, x.id);
  }
});

test("aucun geste perdu : chaque geste des dissections est un pas du catalogue ou listé « sans Ablauf »", () => {
  const im = new Set(K.ablaeufe.flatMap((a) => a.schritte.map((s) => s.geste)));
  const ohne = new Set(Object.values(K.gestes_ohne_ablauf).flat().map((g) => g.id));
  for (const f of Object.values(QUELLEN)) { const d = lies(f); const teile = new Set(d.ablaeufe.flatMap((a) => a.schritte.flatMap((s) => (s.teile || []).flat())));
    for (const g of d.gestes || []) assert.ok(im.has(g.id) || teile.has(g.id) || ohne.has(g.id), `${g.id} perdu`); }
});

test("paie : chaque Ablauf de D-LOHN est marqué paie", () => {
  for (const a of K.ablaeufe.filter((x) => x.quelle === "DL")) assert.ok(a.paie, a.id);
});
