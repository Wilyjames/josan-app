// Banc DISSECTION-3 — relit le CODE et vérifie que D3.json n'oublie rien.
//   node --test docs/ablaeufe-1216/dissection/D3.banc.mjs
// Périmètre : src/modules/{kraftstoff,material,unterkunft,fuhrpark,fahrgemeinschaft,autopilotRessourcen,geraet}
// (sans les tests ; paie intouchable : aucun fichier dont le nom porte « lohn » n'est lu).
import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { execSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const RACINE = path.resolve(ICI, "../../..");
process.chdir(RACINE);
const D3 = JSON.parse(fs.readFileSync(path.join(ICI, "D3.json"), "utf8"));
const { EXTRAKT, MODULES, PAIE } = await import("./d3/extraire.mjs");

// LE grep du banc : toute écriture (KV, fichier, ligne, RPC, table, befehl), tout Verlauf et toute cloche.
export const GREP = String.raw`\b(sSet|sSetRoh|saveFile|zeileSchreiben|zeileSchreibenAn|dateiEntfernen|unterkunftZuordnen|fahrgemeinschaftBestaetigen|fahrgemeinschaftAblehnen|aufSchreiben|d5EinSchreiber|zeilenTuerSetzen|logEreignis|kvSetzen|setKv)\(|\.(insert|upsert|update|delete)\(|\.rpc\(|\b(insert|upsert)\(|notificationsRepository\.(sende|sendeAlle|zurueckziehen|zurueckziehenAlle|raeumeAuf)\(`;
const pfade = MODULES.map((m) => `src/modules/${m}`).join(" ");
const roh = execSync(`git grep -nE '${GREP}' -- ${pfade} ':!*.test.*' ':!**/__tests__/**'`, { encoding: "utf8", maxBuffer: 1 << 26 });
const treffer = [...new Set(roh.split("\n").filter(Boolean).map((l) => l.split(":").slice(0, 2).join(":")).filter((o) => !PAIE.test(o)))];

const belegt = new Set();
for (const g of D3.gestes) for (const o of g.fundstellen || []) belegt.add(o);
for (const t of D3.techniques) for (const o of t.fundstellen || []) belegt.add(o);
const gestIds = new Set(D3.gestes.map((g) => g.id));

test("le grep trouve des écritures (le banc n'est pas vide)", () => {
  assert.ok(treffer.length > 400, `seulement ${treffer.length} lignes`);
});

test("chaque appel d'écriture trouvé par grep figure dans D3.json", () => {
  const fehlt = treffer.filter((o) => !belegt.has(o));
  assert.deepEqual(fehlt, [], `${fehlt.length} lignes non attribuées`);
});

test("chaque méthode d'écriture d'un seriellesRepository est un geste", () => {
  // une porte qui ne fait que LIRE (méthode hors `nurLesen`) est déclarée dans techniques[].portes, avec sa raison
  const quellen = new Set([...D3.gestes.map((g) => g.quelle).filter(Boolean), ...D3.techniques.flatMap((t) => t.portes || [])]);
  const fehlt = [];
  for (const r of EXTRAKT.repos) for (const m of r.methods) {
    if (r.nurLesen.includes(m.name)) continue;
    if (!quellen.has(`${r.name}.${m.name}`)) fehlt.push(`${r.file}:${m.line} ${r.name}.${m.name}`);
  }
  assert.deepEqual(fehlt, []);
});

test("chaque fundstelle pointe encore sur une ligne d'écriture du code", () => {
  const re = new RegExp(GREP);
  const tot = [];
  for (const o of belegt) {
    const [f, n] = o.split(":"); if (!fs.existsSync(f)) { tot.push(o + " (fichier absent)"); continue; }
    const l = fs.readFileSync(f, "utf8").split("\n")[+n - 1] || "";
    if (!re.test(l)) tot.push(o);
  }
  assert.deepEqual(tot, []);
});

test("les définitions des gestes existent", () => {
  const tot = D3.gestes.filter((g) => { const [f, n] = String(g.definition || "").split(":"); return !f || !fs.existsSync(f) || !(fs.readFileSync(f, "utf8").split("\n").length >= +n); });
  assert.deepEqual(tot.map((g) => g.id), []);
});

test("ids uniques, profils réels, droit cité", () => {
  assert.equal(gestIds.size, D3.gestes.length, "ids en double");
  const PROFILE = new Set([...D3.profile_gueltig]);
  const schlecht = D3.gestes.filter((g) => !PROFILE.has(g.profil) || !g.recht || (g.peutAussi || []).some((p) => !PROFILE.has(p) && p !== "master"));
  assert.deepEqual(schlecht.map((g) => `${g.id}:${g.profil}`), []);
});

test("Abläufe : chaque pas est un geste connu, un profil par Ablauf, chaque geste métier est couvert", () => {
  const imAblauf = new Set();
  const fehler = [];
  for (const a of D3.ablaeufe) {
    for (const s of a.schritte) {
      const ids = [s.geste, ...((s.teile || []).flat())].filter(Boolean);
      for (const id of ids) { if (!gestIds.has(id)) fehler.push(`${a.id}: ${id} inconnu`); imAblauf.add(id); }
      if (a.profil && s.profil && s.profil !== a.profil) fehler.push(`${a.id}: profil ${s.profil} ≠ ${a.profil}`);
    }
  }
  const ohne = D3.gestes.filter((g) => !imAblauf.has(g.id)).map((g) => g.id);
  assert.deepEqual(fehler, []);
  assert.deepEqual(ohne, [], "gestes hors de tout Ablauf");
});

test("paie : aucun fichier de paie n'est cité", () => {
  const txt = JSON.stringify({ ...D3, meta: null });   // meta nomme la règle elle-même
  const zit = [...txt.matchAll(/src\/[A-Za-z0-9_./-]+\.(?:jsx?|mjs|sql)/g)].map((m) => m[0]).filter((p) => PAIE.test(p.split("/").pop()) || /modules\/lohn\//.test(p));
  assert.deepEqual([...new Set(zit)], []);
});

test("décompte par profil = gestes", () => {
  const z = {}; for (const g of D3.gestes) z[g.profil] = (z[g.profil] || 0) + 1;
  assert.deepEqual(z, D3.decompte);
});
