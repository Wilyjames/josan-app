// B1 (17.12) — banc de d2-alt-zuordnung.json (anciens ids → Abläufe D2) et des stufen_befunde de la référence D2.
import { test } from "vitest";   // C24 : la suite du dépôt est vitest (node:test y donnait « No test suite found »)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const lies = (p) => JSON.parse(readFileSync(new URL(`../../${p}`, import.meta.url), "utf8"));
const D2 = lies("docs/ablaeufe-1216/dissection/D2.json");
const Z = lies("docs/ablaeufe-1216/dissection/d2-alt-zuordnung.json");
const REF = lies("docs/ablaeufe-1216/dissection/d2-stufen-referenz.json");
// 18.12 : ablaeufeV2_1216.gen.json porte le NOUVEAU catalogue depuis 6a8a093350 (17.12) ; ses 58 anciens ids sont ceux de
// katalog-v2-1216.json (remis en archive, 5eaff950de) : une seule source pour eux, comme katalog-banc.
const ANCIEN_V2 = "docs/ablaeufe-1216/katalog-v2-1216.json";
const QUELLEN = [...new Set(Z.quellen.map((q) => (q === "src/modules/planspiel1215/lesen/ablaeufeV2_1216.gen.json" ? ANCIEN_V2 : q)))];
const ALT = new Set(QUELLEN.flatMap((q) => { const j = lies(q); return (j.ablaeufe || j.modelle).map((a) => a.id); }));
const ABL = new Set(D2.ablaeufe.map((a) => a.id));

test("chaque ancien id existe dans une source et n'est tranché qu'une fois", () => {
  const vu = new Set();
  for (const v of Z.verdikte) {
    assert.ok(ALT.has(v.id), `${v.id} : absent des sources anciennes`);
    assert.ok(!vu.has(v.id), `${v.id} : deux verdicts`); vu.add(v.id);
    assert.match(v.verdikt, /^(ersetzt|veraltet|ausserhalb_D2)$/, v.id);
  }
});

test("ersetzt cite des Abläufe D2 existants ; veraltet et ausserhalb n'en citent pas", () => {
  for (const v of Z.verdikte) {
    if (v.verdikt === "ersetzt") { assert.ok(v.durch.length, `${v.id} sans durch`); for (const d of v.durch) assert.ok(ABL.has(d), `${v.id} → ${d} inconnu`); }
    else { assert.equal(v.durch.length, 0, v.id); }
    if (v.verdikt === "ausserhalb_D2") assert.match(v.dissection || "", /^D[1345]$|^LOHN$/, v.id);
  }
});

test("veraltet : `spuren` liste exactement les fichiers (src, supabase, hors tests) qui portent encore l'id", async () => {
  const { spurenVon } = await import("../../docs/ablaeufe-1216/dissection/d2-alt-spuren.mjs");
  for (const v of Z.verdikte.filter((x) => x.verdikt === "veraltet")) assert.deepEqual(v.spuren, spurenVon(v.id), `${v.id} : relancer d2-alt-spuren.mjs`);
});

test("référence : chaque stufen_befund des lots est versé dans d2-stufen-referenz.json, rangé par domaine connu", () => {
  const sb = REF.stufen_befunde || {};
  const n = Object.values(sb).reduce((s, l) => s + l.length, 0);
  assert.equal(n, D2.stufen_befunde.length);
  for (const d of Object.keys(sb)) assert.ok(REF.domaenen[d], `domaine ${d} absent de domaenen`);
});
