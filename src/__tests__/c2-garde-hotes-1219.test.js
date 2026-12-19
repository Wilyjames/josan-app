// ============================================================
//  C2-GARDE-HOTES (compte 2, lot I57, 19.12.2026) — le compte 2 ne peut JAMAIS ajouter un hôte Supabase au bundle.
//  Constat : le code ne porte AUCUN hôte en dur. Les hôtes réels d'un build viennent des variables du conteneur
//  (VITE_SUPABASE_{URL,KEY}_{PRODUKTION,STAGING}, que src/supabase.js lit avant VITE_SUPABASE_URL).
//  ① Un VRAI `vite build` dans un dossier temporaire, TOUTES les variables d'environnement VITE_SUPABASE_* mises À FAUX
//    (valeurs jamais lues ni affichées : seuls les NOMS sont parcourus) → 0 hôte *.supabase.co / *.supabase.in hors
//    faux et bank. Un hôte trouvé n'est montré que par son empreinte sha256, jamais par son nom.
//  ② grep : src (hors __tests__) ne contient aucun nom d'hôte Supabase en dur (référence de projet à 20 caractères).
//  Contre-épreuves : ① un second vrai build avec un hôte factice à 20 caractères écrit en dur dans le point d'entrée
//  → rouge ; ② le même hôte écrit en dur dans un fichier d'un src factice → rouge.
//  Durée mesurée : ~10 s par build (2 builds, ~45 s le banc) ; sous 2 min → aucune variable d'activation.
//  Lancer seul : TZ=UTC npx vitest run src/__tests__/c2-garde-hotes-1219.test.js --maxWorkers=1 (puis TZ=Europe/Berlin).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fsRoh from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");

const AUSGENOMMEN = new Set(["bank.supabase.co", "faux.supabase.co"]);
const HOST = /\b((?:[a-z0-9-]+\.)+supabase\.(?:co|in))\b/gi;
/** Un nom d'hôte de projet Supabase : référence de 20 caractères [a-z0-9]. */
const HOST20 = /\b[a-z0-9]{20}\.supabase\.(?:co|in)\b/i;
const TEXT = /\.(m?js|cjs|jsx|ts|tsx|html|css|json|webmanifest|txt|svg|xml|map)$/i;
/** Un hôte factice à 20 caractères, écrit en morceaux : ce fichier ne le porte jamais en un seul mot. */
const FAKE20 = ["zzc2gard", "ehotes12", "19ab"].join("") + ".supabase.co";
const empreinte = (h) => crypto.createHash("sha256").update(h.toLowerCase()).digest("hex").slice(0, 16);

/** Les empreintes des hôtes distincts d'un dossier (hors faux et bank), triées. Jamais les noms. */
function hostEmpreintes(dir) {
  const hosts = new Set();
  const geh = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { geh(p); continue; }
      if (!TEXT.test(e.name)) continue;
      for (const m of fs.readFileSync(p, "utf8").matchAll(HOST)) {
        const h = m[1].toLowerCase();
        if (!AUSGENOMMEN.has(h)) hosts.add(h);
      }
    }
  };
  geh(dir);
  return [...hosts].map(empreinte).sort();
}

/** ② les fichiers d'un src (hors __tests__) qui portent un hôte Supabase à 20 caractères. Chemins seulement. */
function grepHost20(src) {
  const treffer = [];
  const geh = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== "__tests__" && e.name !== "node_modules") geh(p); continue; }
      if (TEXT.test(e.name) && HOST20.test(fs.readFileSync(p, "utf8"))) treffer.push(path.relative(src, p));
    }
  };
  geh(src);
  return treffer;
}

/** L'environnement du build : TOUTE variable VITE_SUPABASE_* mise à faux (on ne lit que les noms), plus les quatre
 *  variables exigées par `buildPruefen` si le conteneur ne les porte pas ; aucune marque de vitest. */
function fauxEnv() {
  const env = Object.fromEntries(Object.entries(process.env).filter(([k]) => !/^VITEST|^TEST$|^NODE_ENV$/.test(k)));
  const namen = new Set([...Object.keys(env).filter((k) => k.startsWith("VITE_SUPABASE_")),
    "VITE_SUPABASE_URL", "VITE_SUPABASE_KEY", "VITE_SUPABASE_ANON_KEY",
    "VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_KEY_PRODUKTION", "VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_KEY_STAGING"]);
  for (const k of namen) env[k] = /_URL(_|$)/.test(k) ? "https://faux.supabase.co" : "faux";
  return { ...env, NODE_ENV: "production" };
}

/** Un vrai build ; `einschub` : une ligne ajoutée au point d'entrée (src/main.jsx), pour la contre-épreuve. */
function bauen(einschub) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "c2-garde-hotes-"));
  const out = path.join(tmp, "dist");
  const skript = path.join(tmp, "bauen.mjs");
  const graphe = path.join(tmp, "graphe.json");
  fs.writeFileSync(skript, `
import fs from "node:fs";
import { build } from ${JSON.stringify(pathToFileURL(path.join(WURZEL, "node_modules/vite/dist/node/index.js")).href)};
const einschub = ${JSON.stringify(einschub || "")};
await build({ root: ${JSON.stringify(WURZEL)}, configFile: ${JSON.stringify(path.join(WURZEL, "vite.config.js"))}, logLevel: "error",
  build: { outDir: ${JSON.stringify(out)}, emptyOutDir: true },
  plugins: [{ name: "c2-garde-hotes-graphe", generateBundle(_o, b) { const g = {};
    for (const c of Object.values(b)) if (c.type === "chunk") g[c.fileName] = c.moduleIds.map((m) => m.split("?")[0]);
    fs.writeFileSync(${JSON.stringify(graphe)}, JSON.stringify(g)); } },
    ...(einschub ? [{ name: "c2-garde-hotes-einschub", enforce: "pre",
    transform(code, id) { return id.split("?")[0].endsWith("/src/main.jsx") ? code + "\\n" + einschub + "\\n" : null; } }] : [])] });
`);
  // argv « build » : vite.config.js pose les interrupteurs de build (build-schalter.json) comme `npx vite build`.
  // Sortie du build jamais affichée (seul le code de sortie compte).
  const r = spawnSync(process.execPath, [skript, "build"], { cwd: WURZEL, env: fauxEnv(), encoding: "utf8", timeout: 170_000 });
  return { status: r.status, out, tmp, graphe };
}

// ③ (I171, 19.12.2026) — ce que le filtre de paie d'I158i cache, compensé SANS lire la paie. Le graphe du build (plugin
// generateBundle) donne, par NOM seulement, les modules de chaque chunk. Un chunk que le parcours écarte doit porter au
// moins un module de paie ; ses modules NON-paie sont lus à la source (istPaie testé AVANT toute lecture) et ne doivent
// porter aucun hôte Supabase hors faux/bank. Les modules de paie restent hors de portée (résiduel connu, contrôle C1).
const ecartes = (graph) => Object.keys(graph).filter((f) => istPaie(f));
/** Les chunks écartés qui ne portent AUCUN module de paie (le filtre cacherait alors un chunk sans paie). */
const ecartesSansPaie = (graph) => ecartes(graph).filter((f) => !graph[f].some((m) => istPaie(m)));
/** Les modules NON-paie des chunks écartés (fichiers réels, hors modules virtuels « \0 »). */
const nonPaieEcartes = (graph) => [...new Set(ecartes(graph).flatMap((f) => graph[f]))]
  .filter((m) => !m.startsWith("\0") && !istPaie(m)).sort();
/** Empreintes des hôtes trouvés dans les sources NON-paie des chunks écartés ; `lesen` n'est jamais appelé sur la paie. */
function hotesNonPaieEcartes(graph, lesen = (m) => fs.readFileSync(m, "utf8")) {
  const hosts = new Set();
  for (const m of nonPaieEcartes(graph)) {
    if (istPaie(m)) throw new Error("garde de paie : lecture refusée");
    for (const t of lesen(m).matchAll(HOST)) { const h = t[1].toLowerCase(); if (!AUSGENOMMEN.has(h)) hosts.add(h); }
  }
  return [...hosts].map(empreinte).sort();
}

describe("C2-GARDE-HOTES · ① build factice : 0 hôte Supabase réel", () => {
  let basis;
  beforeAll(() => { basis = bauen(); }, 180_000);
  afterAll(() => { if (basis) fs.rmSync(basis.tmp, { recursive: true, force: true }); });

  it("le build factice réussit et sort ses assets (≤ 400)", () => {
    expect(basis.status).toBe(0);
    const n = fs.readdirSync(path.join(basis.out, "assets")).length;
    expect(n).toBeGreaterThan(0);
    expect(n).toBeLessThanOrEqual(400);
  });
  it("0 hôte *.supabase.co / *.supabase.in hors faux et bank (empreintes seulement)", () => {
    expect(hostEmpreintes(basis.out)).toEqual([]);
  });
  it("la lecture marche : le faux hôte est bien vu dans le dist, puis écarté", () => {
    let vu = false;
    const geh = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name);
      if (e.isDirectory()) geh(p); else if (TEXT.test(e.name) && fs.readFileSync(p, "utf8").includes("faux.supabase.co")) vu = true; } };
    geh(basis.out);
    expect(vu).toBe(true);
  });
  it("③ les chunks écartés par le filtre de paie portent chacun au moins un module de paie (noms seulement)", () => {
    const graph = JSON.parse(fs.readFileSync(basis.graphe, "utf8"));
    expect(Object.keys(graph).length).toBeGreaterThan(0);
    expect(ecartes(graph).length).toBeGreaterThan(0);
    expect(ecartesSansPaie(graph)).toEqual([]);
  });
  it("③ les modules NON-paie de ces chunks : sources lues, 0 hôte Supabase hors faux et bank", () => {
    const graph = JSON.parse(fs.readFileSync(basis.graphe, "utf8"));
    for (const m of nonPaieEcartes(graph)) expect(fs.existsSync(m)).toBe(true);
    expect(hotesNonPaieEcartes(graph)).toEqual([]);
  });
  it("③ contre-épreuve : un hôte dans un module non-paie d'un chunk Lohn* → rouge ; la paie n'est jamais lue ; chunk Lohn* sans paie → signalé", () => {
    const g = { "assets/LohnFaux-x.js": ["/f/src/modules/lohn/a.js", "/f/src/lib/lohnFaux.js", "/f/src/lib/frei.js", "\0virtuel"],
      "assets/App-x.js": ["/f/src/lib/anders.js"] };
    const gelesen = [];
    const lesen = (m) => { gelesen.push(m); if (istPaie(m)) throw new Error("paie lue"); return m.endsWith("frei.js") ? `"https://${FAKE20}"` : ""; };
    expect(hotesNonPaieEcartes(g, lesen)).toEqual([empreinte(FAKE20)]);
    expect(gelesen).toEqual(["/f/src/lib/frei.js"]);
    expect(ecartesSansPaie(g)).toEqual([]);
    expect(ecartesSansPaie({ "assets/LohnLeer-x.js": ["/f/src/lib/frei.js"] })).toEqual(["assets/LohnLeer-x.js"]);
  });
  it("contre-épreuve : un hôte factice à 20 caractères écrit en dur dans le point d'entrée → rouge", () => {
    const r = bauen(`globalThis.__c2GardeHotes = "https://${FAKE20}/rest/v1";`);
    try {
      expect(r.status).toBe(0);
      expect(hostEmpreintes(r.out)).toEqual([empreinte(FAKE20)]);
    } finally { fs.rmSync(r.tmp, { recursive: true, force: true }); }
  }, 180_000);
});

describe("C2-GARDE-HOTES · ② src sans nom d'hôte Supabase en dur", () => {
  it("src (hors __tests__) : aucun hôte *.supabase.co / .in à 20 caractères", () => {
    expect(grepHost20(path.join(WURZEL, "src"))).toEqual([]);
  });
  it("contre-épreuve : le même hôte factice écrit en dur dans un src factice → rouge ; sous __tests__ → ignoré", () => {
    const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "c2-garde-hotes-src-"));
    try {
      fs.mkdirSync(path.join(tmp, "lib")); fs.mkdirSync(path.join(tmp, "__tests__"));
      fs.writeFileSync(path.join(tmp, "__tests__", "x.test.js"), `const u = "https://${FAKE20}";\n`);
      fs.writeFileSync(path.join(tmp, "lib", "ok.js"), `const u = "https://faux.supabase.co";\n`);
      expect(grepHost20(tmp)).toEqual([]);
      fs.writeFileSync(path.join(tmp, "lib", "y.js"), `export const U = "https://${FAKE20}";\n`);
      expect(grepHost20(tmp)).toEqual([path.join("lib", "y.js")]);
    } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
  });
});

// I158i (C2-BANCS-C2-SANS-PAIE) : le parcours ne voit JAMAIS un fichier de paie, donc ne le lit pas. PAIE_REGEL = copie exacte de
// scripts/paie-garde.mjs:15 (reprise/c-paie-scripts-1219 @ 6389f71fe3), insensible à la casse ; même filtre que gardeFs (l.29).
const PAIE_REGEL = /(^|\/)lohn[^/]*$|(^|\/)src\/lib\/lohn[^/]*$|(^|\/)src\/modules\/lohn(\/|$)|(^|\/)AbwesenheitenView\.jsx$|(^|\/)woche\.js$|(^|\/)vertretungQuelle\.js$|(^|\/)lohnPruefung\.js$|(^|\/)maLohnSicht\.js$/i;
const istPaie = (p) => PAIE_REGEL.test(String(p).split("\\").join("/"));
const fs = { ...fsRoh, readdirSync: (d, o) => fsRoh.readdirSync(d, o).filter((e) => !istPaie(`${d}/${typeof e === "string" ? e : e.name}`)) };