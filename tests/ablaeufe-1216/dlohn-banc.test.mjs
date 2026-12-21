// B2 (17.12) — banc de la dissection de la paie (D-LOHN) : fusion à jour, lecture prouvée, preuves justes,
// enchaînement (lots et D5), verdicts de l'ancien catalogue. Lecture seule : aucun calcul de paie n'est touché.
import { test } from "vitest";   // C24 : la suite du dépôt est vitest (node:test y donnait « No test suite found »)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";

const DIR = "docs/ablaeufe-1216/dissection/lohn";
const lies = (p) => JSON.parse(readFileSync(new URL(`../../${p}`, import.meta.url), "utf8"));
const DL = lies(`${DIR}/DL.json`);
const D5 = lies("docs/ablaeufe-1216/dissection/D5.json");
const V = lies(`${DIR}/verkettung.json`);

test("DL.json, DL.md et le registre sont à jour (zusammenfuehren.mjs --check)", () => {
  const r = spawnSync("node", [`${DIR}/zusammenfuehren.mjs`, "--check"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test("lecture intégrale prouvée sur tout le périmètre de la paie", () => {
  const perim = readFileSync(`${DIR}/perimetre.txt`, "utf8").split("\n").filter(Boolean);
  const out = execFileSync("node", ["scripts/lecture/registre-pruefen.mjs", `${DIR}/registre-lecture.json`, ...perim], { encoding: "utf8" });
  assert.match(out, /LECTURE INTÉGRALE PROUVÉE/);
  assert.equal(DL.lecture.fichiers, perim.length);
});

test("chaque preuve existe ; lots 01, 03, 05, 06 : ligne contre contenu sans écart", () => {
  assert.deepEqual(DL.beleg_fehler, []);
  const r = spawnSync("node", [`${DIR}/belege-inhalt.mjs`, "01", "03", "05", "06"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout.slice(0, 2000));
});

test("chaque Ablauf a son événement, ses pas et ses 5 niveaux ; un niveau sans code est « Regler ohne Wirkung »", () => {
  for (const a of DL.ablaeufe) {
    assert.ok(a.ereignis && a.ereignis.art, `${a.id} : ereignis`);
    assert.ok(a.schritte.length, `${a.id} : pas`);
    for (const s of a.schritte) for (const k of ["1", "2", "3", "4", "5"]) {
      assert.ok(s.stufen[k], `${a.id}#${s.nr} : niveau ${k}`);
      if (!s.ausfuehrung[k]) assert.match(s.stufen[k], /^Regler ohne Wirkung/, `${a.id}#${s.nr} : niveau ${k} sans code`);
    }
  }
});

test("doublons fusionnés : aucun id absorbé ne survit ; les suites pointent vers des Abläufe existants", () => {
  const ids = new Set(DL.ablaeufe.map((a) => a.id));
  for (const d of V.duplikate) assert.ok(!ids.has(d.fusionner_in) && ids.has(d.behalten), `${d.fusionner_in} → ${d.behalten}`);
  for (const a of DL.ablaeufe) for (const w of a.weiter) assert.ok(ids.has(w), `${a.id} → ${w}`);
  for (const l of V.links) assert.ok(DL.ablaeufe.find((a) => a.id === l.von).weiter.includes(l.nach), `${l.von} → ${l.nach} non posé`);
});

test("enchaînement avec D5 : chaque lien externe relie un Ablauf DL et un Ablauf D5 existants", () => {
  const d5 = new Set(D5.ablaeufe.map((a) => a.id)); const dl = new Set(DL.ablaeufe.map((a) => a.id));
  assert.ok(V.extern.length >= 3);
  for (const l of V.extern) {
    const [dlId, d5Id] = l.von.startsWith("DL.") ? [l.von, l.nach] : [l.nach, l.von];
    assert.ok(dl.has(dlId), dlId); assert.ok(d5.has(d5Id), d5Id);
  }
});

test("tout Ablauf isolé porte son branchement proposé", () => {
  for (const x of DL.isoliert) assert.ok(x.anschluss_de && x.anschluss_de.length > 10, x.ablauf);
});

test("ancien catalogue : vorschuss et monatsabschluss_lohn ne sont PAS périmés, verdict prouvé", () => {
  for (const id of ["vorschuss", "monatsabschluss_lohn"]) {
    const k = DL.katalog_alt.find((x) => x.id === id);
    assert.ok(k, id); assert.match(k.urteil, /^(ersetzt|identisch)$/, id);
    assert.ok(DL.ablaeufe.some((a) => a.id === k.durch), `${id} → ${k.durch}`);
    assert.match(k.hinweis_de || "", /NICHT veraltet/, id);
  }
});
