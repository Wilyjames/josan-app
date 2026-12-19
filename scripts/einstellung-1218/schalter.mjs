// EINSTELLUNG 1218 — partie 1 : chaque clé que le code lit (même méthode que scripts/messung-schalter-manifest.mjs),
// avec sa ligne app_config, sa valeur d'allumage lue dans le code, sa fiche, et une CLASSE. Lecture du dépôt seule.
import fs from "node:fs";
import path from "node:path";
import { istPaieWeg, migrationPaie, sicherLesen } from "./paie.mjs";   // C3 19.12 : garde de paie AVANT chaque lecture

function dateien(dir, ok) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (istPaieWeg(p)) continue;   // paie : jamais parcourue, jamais lue
    if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") out.push(...dateien(p, ok)); }
    else if (ok(e.name)) out.push(p);
  }
  return out;
}
// C3 19.12 : même méthode que schluesselSammeln (scripts/messung-schalter-manifest.mjs), mais gardée ici : ce dernier ne reconnaît
// pas une migration dont le nom CONTIENT « lohn » (PAIE_PFAD ne voit que les noms qui commencent par lohn) et l'ouvrirait.
const KEY = /^[a-z][a-z0-9_]*[:.][a-z0-9_.:]+$/;
export function schluesselOhnePaie(w) {
  const keys = new Set();
  for (const f of dateien(path.join(w, "supabase/migrations"), (n) => n.endsWith(".sql") && !migrationPaie(n))) {
    const s = sicherLesen(fs, f, w);
    for (const m of s.matchAll(/value\s*->>\s*'([^']+)'/g)) if (KEY.test(m[1])) keys.add(m[1]);
  }
  for (const f of dateien(path.join(w, "src"), (n) => /\.(js|jsx|mjs)$/.test(n) && !/\.test\./.test(n))) {
    const s = sicherLesen(fs, f, w);
    for (const m of s.matchAll(/schalterAn\w*\(\s*["']([^"']+)["']\s*\)/g)) if (KEY.test(m[1])) keys.add(m[1]);
    for (const m of s.matchAll(/[A-Z0-9_]*SCHALTER[A-Z0-9_]*\s*=\s*["']([^"']+)["']/g)) if (KEY.test(m[1])) keys.add(m[1]);
  }
  return [...keys].sort();
}
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function schalterInventar(w) {
  const keys = schluesselOhnePaie(w);
  const mig = dateien(path.join(w, "supabase/migrations"), (n) => n.endsWith(".sql") && !migrationPaie(n)).sort()   // *lohn* exclues par le NOM
    .map((f) => ({ f: path.relative(w, f), s: sicherLesen(fs, f, w) }));
  const src = dateien(path.join(w, "src"), (n) => /\.(js|jsx|mjs)$/.test(n) && !/\.test\./.test(n))
    .map((f) => ({ f: path.relative(w, f), s: sicherLesen(fs, f, w) }));
  const fdir = path.join(w, "docs/schalter");
  const fiches = fs.readdirSync(fdir).filter((n) => n.endsWith(".md") && !istPaieWeg(path.join(fdir, n))).map((n) => ({ n, s: sicherLesen(fs, path.join(fdir, n), w) }));
  const nachName = new Map(fiches.map((f) => [f.n, f]));
  const cible = JSON.parse(sicherLesen(fs, path.join(fdir, "ETAT-CIBLE.json"), w)).eintraege;
  const cibleVon = new Map(cible.filter((e) => e.quelle === "read_from").map((e) => [e.cle, e]));
  const keySet = new Set(keys);
  // Index en UNE passe (1 600 migrations) : clé → { valeurs comparées, lignes app_config, migrations }.
  const idx = new Map(); const get = (k) => { if (!idx.has(k)) idx.set(k, { werte: new Map(), zeilen: new Set(), migs: new Set(), clients: new Set() }); return idx.get(k); };
  const plus = (m, v) => m.set(v, (m.get(v) || 0) + 1);
  for (const m of mig) {
    for (const mm of m.s.matchAll(/->>\s*'([^']+)'/g)) {
      const k = mm[1]; if (!keySet.has(k)) continue;
      const e = get(k); e.migs.add(m.f);
      const vor = m.s.slice(Math.max(0, mm.index - 600), mm.index);
      const kz = [...vor.matchAll(/key\s*=\s*'([a-z0-9_]+)'/gi)].pop();
      e.zeilen.add(kz ? kz[1] : "read_from");
      const nach = m.s.slice(mm.index + mm[0].length, mm.index + mm[0].length + 120);
      const nd = /^[^;]{0,120}?\)\s*,\s*'([a-z]+)'\s*\)\s*(=|<>|is\s+distinct\s+from|is\s+not\s+distinct\s+from)\s*'([a-z]+)'/i.exec(nach);
      if (nd) { e.defaults = e.defaults || []; e.defaults.push({ standard: nd[1], op: nd[2].toLowerCase(), wert: nd[3] }); }
      const c = /^\s*\)?(?:\s*,\s*'[^']*'\s*\))?\s*(?:=|is\s+not\s+distinct\s+from)\s*'([^']+)'/i.exec(nach);
      if (c) plus(e.werte, c[1]);
      const i = /^\s*\)?\s*in\s*\(([^)]*)\)/i.exec(nach);
      if (i) for (const v of i[1].matchAll(/'([^']+)'/g)) plus(e.werte, v[1]);
    }
  }
  for (const c of src) {
    // constantes : X = "<clé>" puis schalterAn(X) / an(X) (fichier qui importe schalterAn) / karte[X] === "<v>"
    const mitSchalterAn = /schalterAn/.test(c.s);
    for (const mm of c.s.matchAll(/\b([A-Za-z_][A-Za-z0-9_]*)\s*=\s*["']([a-z][a-z0-9_]*[:.][a-z0-9_.:]+)["']/g)) {
      const [, name, k] = mm; if (!keySet.has(k)) continue;
      const n = name.replace(/[$]/g, "\\$");
      if (mitSchalterAn && new RegExp(`(schalterAn\\w*|\\ban)\\(\\s*${n}\\s*\\)`).test(c.s)) { const e = get(k); e.clients.add(c.f); plus(e.werte, "an"); }
      for (const v of c.s.matchAll(new RegExp(`\\[\\s*${n}\\s*\\]\\s*===\\s*["']([^"']+)["']`, "g"))) { const e = get(k); e.clients.add(c.f); plus(e.werte, v[1]); }
    }
    for (const mm of c.s.matchAll(/schalterAn\w*\(\s*["']([^"']+)["']\s*\)/g)) if (keySet.has(mm[1])) { const e = get(mm[1]); e.clients.add(c.f); plus(e.werte, "an"); }
    for (const mm of c.s.matchAll(/SCHALTER[A-Z0-9_]*\s*=\s*["']([^"']+)["']/g)) if (keySet.has(mm[1])) get(mm[1]).clients.add(c.f);
    for (const mm of c.s.matchAll(/\[\s*["']([^"']+)["']\s*\]\s*===\s*["']([^"']+)["']/g)) if (keySet.has(mm[1])) { const e = get(mm[1]); e.clients.add(c.f); plus(e.werte, mm[2]); }
  }
  // Commentaires et fiches : read_from["<clé>"] = "<valeur>" (la forme écrite par les auteurs).
  const docVal = new Map();
  for (const t of [...src.map((c) => c.s), ...fiches.map((f) => f.s)])
    for (const mm of t.matchAll(/read_from\s*\[\s*["'`]([^"'`]+)["'`]\s*\]\s*(?:=|===|:)\s*["'`«]\s*([a-z_]+)\s*["'`»]/g))
      if (keySet.has(mm[1])) { if (!docVal.has(mm[1])) docVal.set(mm[1], new Map()); plus(docVal.get(mm[1]), mm[2]); }
  const out = [];
  for (const k of keys) {
    const ek = esc(k);
    const e = get(k); const werte = e.werte; const zeilen = e.zeilen; const migs = [...e.migs]; const clients = [...e.clients];
    // Notschalter : coalesce(<clé>, 'an') = 'aus' → absente = AN ; seule « aus » coupe. Rien à allumer.
    const nots = (e.defaults || []).length > 0 && e.defaults.every((d) => d.standard !== "aus" && (d.wert === "aus" && /^=|is not/.test(d.op)));
    const ce = cibleVon.get(k);
    let ein = null, einQuelle = null;
    const aus = new Set(["aus", "off", "false", "0", ""]);
    const kand = [...werte.entries()].filter(([v]) => !aus.has(v.toLowerCase())).sort((x, y) => y[1] - x[1]);
    if (ce && ce.valeur_ein != null) { ein = ce.valeur_ein; einQuelle = "ETAT-CIBLE.json valeur_ein"; }
    else if (kand.length) { ein = kand[0][0]; einQuelle = "comparaison dans le code"; }
    const slug = `${k.replace(/[:._]/g, "-")}.md`;
    const f = nachName.get(slug) || fiches.find((x) => x.s.includes(k)) || null;
    if (!ein && f) { const m = new RegExp(`${ek}\`?\\s*(?:=|→|:)\\s*[«"\`]\\s*(an|ein|eigene|tables|aus)\\s*[»"\`]`, "i").exec(f.s); if (m && m[1].toLowerCase() !== "aus") { ein = m[1].toLowerCase(); einQuelle = "fiche"; } }
    if (!ein && docVal.has(k)) { const d = [...docVal.get(k).entries()].filter(([v]) => v !== "aus").sort((x, y) => y[1] - x[1]); if (d.length) { ein = d[0][0]; einQuelle = "read_from[…] écrit dans le code ou la fiche"; } }
    if (!ein) { ein = "an"; einQuelle = "présumé (convention schalterAn)"; }
    const zeile = zeilen.size ? [...zeilen] : ["read_from"];
    if (nots) { ein = (e.defaults[0] || {}).standard || "an"; einQuelle = "Notschalter : absente = « an » par défaut (coalesce dans la migration), seule « aus » coupe"; }
    out.push({ k, ein, einQuelle, standardAn: nots, autresValeurs: kand.slice(1).map(([v]) => v), zeile, migrations: migs, client: clients.slice(0, 4), clientAlle: clients, fiche: f ? `docs/schalter/${f.n}` : null, ficheTexte: f ? f.s : "", keySet });
  }
  return out;
}
