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

const couvertBasis = new Set();
for (const k of ["gestes", "techniques", "signaux", "lectures"]) for (const e of D2[k] || []) for (const a of e.appels || []) couvertBasis.add(a);
// ROUGE d2-banc (18.12) : D2.json cite le code de sa basis (4d59a255eb). Le banc suit le code POSÉ : d2-nachlauf.json
// (généré par docs/ablaeufe-1216/dissection/d2-nachlauf.mjs) reporte les lignes inchangées, apparie les appels d'une ligne
// modifiée (« wie ») et porte la classe des appels nouveaux et le constat de lecture de chaque morceau changé.
const NL = JSON.parse(readFileSync(new URL("../../docs/ablaeufe-1216/dissection/d2-nachlauf.json", import.meta.url), "utf8"));
const WIE = new Map(Object.entries(NL.appels).filter(([, v]) => v.wie).map(([neu, v]) => [v.wie, neu]));
function jetzt(ref) {
  const i = ref.lastIndexOf(":"), f = ref.slice(0, i), n = Number(ref.slice(i + 1)), d = NL.dateien[f];
  if (!d) return ref;
  if (WIE.has(ref)) return WIE.get(ref);
  const s = d.zuordnung.find(([a, b]) => n >= a && n <= b);
  return s ? `${f}:${s[2] + n - s[0]}` : `${ref} (ligne de la basis changée, sans appel apparié)`;
}
const couvert = new Set([...couvertBasis].map(jetzt));
for (const [r, v] of Object.entries(NL.appels)) if (v.klasse) couvert.add(r);

test("d2-nachlauf.json suit le code posé (d2-nachlauf.mjs --check)", async () => {
  const { spawnSync } = await import("node:child_process");
  const r = spawnSync("node", ["docs/ablaeufe-1216/dissection/d2-nachlauf.mjs", "--check"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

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
  const { mkdtempSync, writeFileSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");
  // registre de la basis + d2-nachlauf : les tranches lues suivent le report, chaque morceau changé porte son constat
  const R = JSON.parse(readFileSync(new URL("../../docs/ablaeufe-1216/dissection/registre-lecture.json", import.meta.url), "utf8"));
  for (const [f, d] of Object.entries(NL.dateien)) {
    const tr = [];
    for (const [a, b, c] of (R.fichiers[f] || { tranches: [] }).tranches) for (const [za, zb, zn] of d.zuordnung) {
      const x = Math.max(a, za), y = Math.min(b, zb);
      if (x <= y) tr.push([zn + x - za, zn + y - za, c]);
    }
    R.fichiers[f] = { lignes: d.lignes, tranches: [...tr, ...d.neu].sort((p, q) => p[0] - q[0]) };
  }
  const reg = `${mkdtempSync(`${tmpdir()}/d2-registre-`)}/registre-lecture.json`;
  writeFileSync(reg, JSON.stringify(R));
  const out = execFileSync("node", ["scripts/lecture/registre-pruefen.mjs", reg, ...fichiersLecture()], { encoding: "utf8" });
  assert.match(out, /LECTURE INTÉGRALE PROUVÉE/);
});

// DISSECTION-2bis (16.12) — le jumeau autonome : chaque geste a son événement, sa classe et ses niveaux ; chaque Ablauf a sa suite.
test("autonomie : chaque geste porte ereignis, signal_aus, auto.klasse et stufen.1", () => {
  const KL = /^(automatisch|automatisierbar|Lohn — à disséquer après décision de la Chefin)$/;
  for (const g of D2.gestes) {
    assert.ok(g.ereignis && g.ereignis.art && g.ereignis.was, `${g.id} : ereignis`);
    assert.ok(g.signal_aus, `${g.id} : signal_aus`);
    assert.match((g.auto && g.auto.klasse) || "", KL, `${g.id} : auto.klasse`);
    if (g.auto.klasse === "automatisch") assert.match(g.auto.beleg || "", /:\d+/, `${g.id} : automatisch sans beleg`);
    assert.ok(g.stufen && g.stufen.ref && g.stufen["1"] && g.stufen["1"].pfad, `${g.id} : stufen.1`);
  }
});

test("autonomie : chaque Ablauf a un endSignal, une stufe_kette, et une suite ou un trou noté", () => {
  for (const a of D2.ablaeufe) {
    assert.ok(a.endSignal && a.endSignal.was, `${a.id} : endSignal`);
    assert.ok(a.stufe_kette && a.stufe_kette.regler, `${a.id} : stufe_kette`);
    const suite = (a.weiter || []).length || (a.endSignal && a.endSignal.beleg);
    assert.ok(suite || (a.trous || []).length, `${a.id} : ni suite ni trou noté`);
  }
});

test("registre : aucune tranche de plus de 300 lignes, aucun fichier de paie", () => {
  const R = JSON.parse(readFileSync(new URL("../../docs/ablaeufe-1216/dissection/registre-lecture.json", import.meta.url), "utf8")).fichiers;
  for (const [f, e] of Object.entries(R)) {
    assert.ok(!/(^|\/)lohn|lohnsaetze|src\/modules\/lohn\/|AbwesenheitenView\.jsx|src\/lib\/woche\.js|vertretungQuelle\.js/.test(f), `fichier de paie lu : ${f}`);
    for (const [d, fin] of e.tranches) assert.ok(fin - d + 1 <= 300, `${f} : tranche ${d}-${fin}`);
  }
});
