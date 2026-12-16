// DISSECTION-2 — banc de couverture (node:test, lecture seule).
// Lancer : node --test tests/ablaeufe-1216/d2-banc.test.mjs
// Il relit le code réel du périmètre D2 avec l'extracteur canonique
// (d2-appels.mjs) et exige que CHAQUE ligne d'appel candidate à l'écriture
// figure dans docs/ablaeufe-1216/dissection/D2.json, classée comme geste,
// technique, signal ou lecture. Rien ne doit manquer. Il vérifie aussi la
// forme du catalogue (profils valides, Abläufe qui ne citent que des gestes
// existants, ids uniques).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { appels } from "./d2-appels.mjs";

const D2 = JSON.parse(readFileSync(new URL("../../docs/ablaeufe-1216/dissection/D2.json", import.meta.url), "utf8"));
const PROFILE = new Set(["master", "chefin", "teamleiter", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark", "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm", "mitarbeiter"]);

const couvert = new Set();
for (const k of ["gestes", "techniques", "signaux", "lectures"]) for (const e of D2[k] || []) for (const a of e.appels || []) couvert.add(a);

test("chaque appel d'écriture trouvé par grep figure dans D2.json", () => {
  const manquants = appels().map((x) => x.ref).filter((r) => !couvert.has(r));
  assert.deepEqual(manquants, [], `${manquants.length} appel(s) absent(s) de D2.json`);
});

test("D2.json ne cite aucune ligne qui n'existe plus dans le code", () => {
  const vivants = new Set(appels().map((x) => x.ref));
  const morts = [...couvert].filter((r) => !vivants.has(r));
  assert.deepEqual(morts, [], "références périmées");
});

test("gestes : ids uniques, profil valide, droit cité", () => {
  const vus = new Set();
  for (const g of D2.gestes) {
    assert.ok(!vus.has(g.id), `id en double ${g.id}`); vus.add(g.id);
    assert.ok(PROFILE.has(g.profil), `${g.id} : profil ${g.profil}`);
    for (const p of g.peutAussi || []) assert.ok(PROFILE.has(p), `${g.id} : peutAussi ${p}`);
    assert.ok(g.droit && /:\d+/.test(g.droit), `${g.id} : droit sans fichier:ligne`);
    assert.ok(/:\d+$/.test(g.fichier_ligne || ""), `${g.id} : fichier_ligne`);
  }
});

test("Abläufe : chaque pas cite un geste existant et un profil valide", () => {
  const ids = new Set(D2.gestes.map((g) => g.id));
  const abl = new Set();
  for (const a of D2.ablaeufe) {
    assert.ok(!abl.has(a.id), `Ablauf en double ${a.id}`); abl.add(a.id);
    assert.ok(a.titre_de && a.schritte.length, `${a.id} vide`);
    for (const s of a.schritte) {
      assert.ok(ids.has(s.geste), `${a.id} : geste inconnu ${s.geste}`);
      assert.ok(PROFILE.has(s.profil), `${a.id} : profil ${s.profil}`);
      for (const t of s.teile || []) for (const g of [].concat(t)) assert.ok(ids.has(g), `${a.id} : teil inconnu ${g}`);
    }
  }
});

test("aucun geste métier n'est aussi classé technique", () => {
  const ids = new Set(D2.gestes.map((g) => g.id));
  for (const t of D2.techniques) assert.ok(!ids.has(t.id), `${t.id} est à la fois geste et technique`);
});

test("un Ablauf ne change pas de profil (coupé sinon, relié par suite)", () => {
  for (const a of D2.ablaeufe) {
    const p = new Set(a.schritte.map((s) => s.profil));
    assert.equal(p.size, 1, `${a.id} mélange ${[...p].join(",")}`);
  }
});

test("lecture intégrale prouvée sur tout le périmètre D2 (hors tests, paie exclue)", async () => {
  const { execFileSync } = await import("node:child_process");
  const { fichiersLecture } = await import("./d2-appels.mjs");
  const out = execFileSync("node", ["scripts/lecture/registre-pruefen.mjs", "docs/ablaeufe-1216/dissection/registre-lecture.json", ...fichiersLecture()], { encoding: "utf8" });
  assert.match(out, /LECTURE INTÉGRALE PROUVÉE/);
});
