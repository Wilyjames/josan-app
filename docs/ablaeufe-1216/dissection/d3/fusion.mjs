// Fusion des quatre parties (teil-*.json) en D3.json.
//   node docs/ablaeufe-1216/dissection/d3/fusion.mjs
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const ICI = path.dirname(fileURLToPath(import.meta.url));
const { ALLE_PROFILE } = await import(path.resolve(ICI, "../../../../src/lib/roles.js"));
const TEILE = ["kraftstoff", "material", "unterkunft", "fuhrpark"];
const PAIE = /lohn|AbwesenheitenView/i;

// id stable d'une méthode de repository : modul.methode, ou modul.repoKurz.methode en cas de doublon dans le module
const { EXTRAKT } = await import("./extraire.mjs");
const kurz = (r) => String(r || "").replace(/^_/, "").replace(/Repository$/, "");
const meth = [];
for (const r of EXTRAKT.repos) for (const m of r.methods) if (!r.nurLesen.includes(m.name)) meth.push({ modul: r.file.split("/")[2], repo: r.name, m: m.name });
const zahl = {}; for (const x of meth) { const k = `${x.modul}.${x.m}`; zahl[k] = (zahl[k] || 0) + 1; }
const porteAnLigne = {};
for (const r of EXTRAKT.repos) for (const m of r.methods) porteAnLigne[`${r.file}:${m.line}`] = `${r.name}.${m.name}`;
const quelleVon = {};
for (const x of meth) quelleVon[zahl[`${x.modul}.${x.m}`] > 1 ? `${x.modul}.${kurz(x.repo)}.${x.m}` : `${x.modul}.${x.m}`] = `${x.repo}.${x.m}`;
const D3 = { meta: { lot: "DISSECTION-3", perimetre: ["kraftstoff", "material", "unterkunft", "fuhrpark", "fahrgemeinschaft", "autopilotRessourcen", "geraet"],
  methode: "AST (d3/extraire.mjs) + lecture du code autour de chaque appel ; banc D3.banc.mjs", paie: "non lue (lohn*, src/modules/lohn/**, AbwesenheitenView.jsx, fuhrpark/lohnEntscheidung.js)" },
  profile_gueltig: [...ALLE_PROFILE, "mitarbeiter", "system"], gestes: [], ablaeufe: [], techniques: [], zweifel: [], decompte: {} };
const ohnePaie = (o) => !PAIE.test(String(o).split(":")[0].split("/").pop());
for (const t of TEILE) {
  const p = JSON.parse(fs.readFileSync(path.join(ICI, `teil-${t}.json`), "utf8"));
  for (const g of p.gestes || p.gesten || []) {
    const modul = g.id.split(".")[0];
    // `definition` = le premier « fichier:ligne » ; le commentaire éventuel passe en note
    const m = String(g.definition || "").match(/src\/[^\s:()]+:\d+/);
    const note = m && g.definition.trim() !== m[0] ? g.definition.trim() : undefined;
    D3.gestes.push({ ...g, modul, definition: m ? m[0] : g.definition, ...(note ? { definition_note: note } : {}), quelle: quelleVon[g.id] || null, fundstellen: (g.fundstellen || []).filter(ohnePaie) });
  }
  for (const a of p.ablaeufe) D3.ablaeufe.push({ ...a, teil: t });
  for (const x of p.techniques || []) {
    // une ligne qui DÉFINIT une méthode de porte (pas un appel d'écriture) devient une « porte sans écriture »
    const portes = []; const f = [];
    for (const o of (x.fundstellen || []).filter(ohnePaie)) { if (porteAnLigne[o]) portes.push(porteAnLigne[o]); else f.push(o); }
    if (f.length || portes.length) D3.techniques.push({ ...x, fundstellen: f, ...(portes.length ? { portes } : {}), teil: t });
  }
  for (const z of p.zweifel || []) D3.zweifel.push({ teil: t, zweifel: z });
  if (p.module_notizen) D3.module_notizen = { ...(D3.module_notizen || {}), ...p.module_notizen };
  if (p.verworfen) D3.verworfen = [...(D3.verworfen || []), ...p.verworfen];
}
// « Coupe un Ablauf quand le profil change » : un pas d'un autre profil ouvre un Ablauf à lui, relié par `weiter`
for (const a of [...D3.ablaeufe]) {
  const p0 = a.profil || (a.schritte[0] && a.schritte[0].profil);
  const fremd = a.schritte.filter((s) => s.profil && s.profil !== p0);
  if (!fremd.length) continue;
  a.schritte = a.schritte.filter((s) => !fremd.includes(s));
  const byP = {}; for (const s of fremd) (byP[s.profil] = byP[s.profil] || []).push(s);
  for (const [p, ss] of Object.entries(byP)) {
    const id = `${a.id}.${p}`;
    D3.ablaeufe.push({ id, titre_de: `${a.titre_de} (${p})`, profil: p, schritte: ss, weiter: [], teil: a.teil, abgetrennt_von: a.id });
    a.weiter = [...(a.weiter || []), id];
  }
}
for (const g of D3.gestes) D3.decompte[g.profil] = (D3.decompte[g.profil] || 0) + 1;
fs.writeFileSync(path.join(ICI, "..", "D3.json"), JSON.stringify(D3, null, 1) + "\n");
console.log("gestes", D3.gestes.length, "ablaeufe", D3.ablaeufe.length, "techniques", D3.techniques.length, D3.decompte);
