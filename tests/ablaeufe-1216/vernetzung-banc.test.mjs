// B4 (17.12) — banc de la spécification VERNETZUNG : répartition complète, lots cohérents, paie isolée, chiffres du document justes.
import { test } from "vitest";   // C24 : la suite du dépôt est vitest (node:test y donnait « No test suite found »)
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";

const lies = (p) => JSON.parse(readFileSync(new URL(`../../${p}`, import.meta.url), "utf8"));
const Z = lies("docs/ablaeufe-1217/VERNETZUNG-ZUORDNUNG.json");
const K = lies("docs/ablaeufe-1217/KATALOG.json");
const D = "docs/ablaeufe-1216/dissection";
const SRC = { D2: lies(`${D}/D2.json`), D4: lies(`${D}/D4.json`), D5: lies(`${D}/D5.json`), DL: lies(`${D}/lohn/DL.json`) };
const LOTS = new Map(Z.lots.map((l) => [l.id, l]));
const MD = readFileSync(new URL("../../docs/ablaeufe-1217/VERNETZUNG.md", import.meta.url), "utf8");

test("VERNETZUNG-ZUORDNUNG.json et VERNETZUNG-LOSE.md sont à jour (vernetzung-bauen.mjs --check)", () => {
  const r = spawnSync("node", ["docs/ablaeufe-1217/vernetzung-bauen.mjs", "--check"], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test("rien de perdu : chaque Regler ohne Wirkung, Schutz, trou et ancien Ablauf est réparti", () => {
  const implizit = K.ablaeufe.filter((a) => a.quelle === "D1" || a.quelle === "D3").reduce((s, a) => s + a.schritte.length, 0);
  assert.equal(Z.regler_ohne_wirkung.length, Object.values(SRC).reduce((s, d) => s + d.regler_ohne_wirkung.length, 0) + implizit);
  assert.equal(Z.schutz.length, Object.values(SRC).reduce((s, d) => s + d.schutz.length, 0));
  assert.equal(Z.luecken.length, K.ablaeufe.reduce((s, a) => s + a.trous.length + (a.ereignis.erkennung_fehlt ? 1 : 0), 0));
  assert.deepEqual(Z.loeschen.map((x) => x.id), K.loeschen.map((x) => x.id));
});

test("chaque élément va dans un lot qui existe ; les dépendances existent et ne bouclent pas", () => {
  for (const x of [...Z.regler_ohne_wirkung, ...Z.schutz, ...Z.luecken, ...Z.loeschen]) assert.ok(LOTS.has(x.lot), `${x.ref || x.id || x.ablauf} → ${x.lot}`);
  for (const l of Z.lots) for (const n of l.nach) assert.ok(LOTS.has(n), `${l.id} nach ${n}`);
  const fertig = new Set(); let runde = 0;
  while (fertig.size < Z.lots.length && runde++ < Z.lots.length + 1) for (const l of Z.lots) if (l.nach.every((n) => fertig.has(n))) fertig.add(l.id);
  assert.equal(fertig.size, Z.lots.length, "cycle de dépendances");
  for (const l of Z.lots) assert.match(l.schluessel, /^(concept|vernetzung):[a-z0-9_]+_1217$|^—$/, l.id);
});

test("paie isolée : tout élément de paie va en V11 (déclencheurs), en V12 (Stufe 5) ou en V3 (Schutz)", () => {
  for (const x of [...Z.regler_ohne_wirkung, ...Z.luecken].filter((y) => y.domaene === "lohn")) assert.match(x.lot, /^V1[12]$/, `${x.ref || x.ablauf}`);
  for (const x of [...Z.regler_ohne_wirkung, ...Z.luecken].filter((y) => /^V[68]\./.test(y.lot))) assert.notEqual(x.domaene, "lohn");
});

test("Schutz : défaut = valeur d'aujourd'hui (plafond chiffré de la source repris tel quel)", () => {
  for (const q of ["D5", "DL"]) for (const s of SRC[q].schutz) if (Number.isInteger(s.deckel)) {
    const z = Z.schutz.find((x) => x.id === `${q}.${s.id}`); assert.ok(z, s.id); assert.equal(z.standard, s.deckel, s.id);
  }
  for (const z of Z.schutz) assert.ok(z.art === "grenze" || (Number.isInteger(z.standard) && z.standard >= 0 && z.standard <= 5), z.id);
});

test("lots codables : au plus 25 Abläufe par lot V6, 40 par lot V8", () => {
  const n = (liste, l) => new Set(liste.filter((x) => x.lot === l).map((x) => x.gruppe)).size;
  for (const x of [...Z.regler_ohne_wirkung, ...Z.luecken]) assert.ok(x.gruppe, `${x.ref || x.ablauf} sans groupe`);
  for (const l of Z.lots.filter((x) => /^V8\./.test(x.id))) assert.ok(n(Z.luecken, l.id) <= 40, l.id);
  for (const l of Z.lots.filter((x) => /^V6\./.test(x.id))) assert.ok(n(Z.regler_ohne_wirkung, l.id) <= 25, l.id);
});

test("le document nomme chaque lot et porte les chiffres du script", () => {
  for (const id of ["V1", "V2", "V3", "V4", "V5", "V6", "V7", "V8", "V9", "V10", "V11", "V12"]) assert.match(MD, new RegExp(`\\b${id}\\b`), id);
  const fmt = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  for (const n of [Z.zaehlung.regler_ohne_wirkung, Z.zaehlung.schutz, Z.zaehlung.luecken, Z.zaehlung.loeschen, Z.lots.length]) assert.ok(MD.includes(fmt(n)), `chiffre ${n} absent du document`);
});
