// ============================================================
//  TROU DU LANCEUR-PIÈGE (M1 URGENT, bus dd6de1133d ; ordre M2 16:03Z) — M2.t-urgent, 12.11.2026.
//  lanceur-sur.sh redirigeait HTTPS_PROXY & co, mais PAS les proxys que lisent les outils
//  (npm_config_*, NPM_CONFIG_*, YARN_*, GLOBAL_AGENT_*, DOCKER_*, JAVA_TOOL_OPTIONS -D…proxy…) :
//  npm/npx sortaient À CÔTÉ du piège et le piège affichait un FAUX ZÉRO.
//  Le banc lance le lanceur avec un environnement SALI (proxy étranger factice 10.255.255.1:3128,
//  jamais contacté) et un FAUX OUTIL qui lit chaque variable : il doit trouver le piège et y être COMPTÉ.
//  Et : npx / npm exec / npm x / pnpm dlx / yarn dlx / bunx sont REFUSÉS (le piège ne voit pas un paquet
//  téléchargé puis lancé). LANCEUR=<chemin> rejoue un autre lanceur (l'ancien : rouge).
//  Aucun navigateur, aucune sortie hors de 127.0.0.1.
// ============================================================
import { describe, it, expect } from "vitest";
import { spawnSync, spawn } from "node:child_process";
import net from "node:net";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const RACINE = path.resolve(import.meta.dirname, "../../..");
const LANCEUR = process.env.LANCEUR || path.join(RACINE, "scripts/profils-1111/lanceur-sur.sh");
const FAUX = path.join(import.meta.dirname, "faux-outil.mjs");
// comme le proxy du CONTENEUR : sur la boucle locale, mais pas au port du piège (jamais contacté par le banc)
const ETRANGER = "http://127.0.0.1:3128";
const OUTILS = ["npm_config_https_proxy", "npm_config_proxy", "NPM_CONFIG_HTTPS_PROXY", "NPM_CONFIG_PROXY",
  "YARN_HTTPS_PROXY", "YARN_HTTP_PROXY", "GLOBAL_AGENT_HTTPS_PROXY", "GLOBAL_AGENT_HTTP_PROXY",
  "DOCKER_HTTPS_PROXY", "DOCKER_HTTP_PROXY", "HTTPS_PROXY", "https_proxy"];
let port = 18700;
// FAUX npx/npm/pnpm/yarn/bunx en tête du PATH : même si un lanceur ne refuse pas, AUCUN vrai outil ne part.
const CALES = fs.mkdtempSync(path.join(os.tmpdir(), "piege-cales-"));
for (const o of ["npx", "npm", "pnpm", "yarn", "bunx"]) fs.writeFileSync(path.join(CALES, o), "#!/bin/sh\necho OUTIL-LANCE $0\nexit 0\n", { mode: 0o755 });

function lancer(args, extra = {}) {
  const p = port++; const log = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "piege-banc-")), "piege.log");
  const sale = Object.fromEntries(OUTILS.map((n) => [n, ETRANGER]));
  const env = { ...process.env, ...sale, ELECTRON_GET_USE_PROXY: "1", CLOUDSDK_PROXY_ADDRESS: "127.0.0.1", CLOUDSDK_PROXY_PORT: "3128",
    JAVA_TOOL_OPTIONS: "-Dhttps.proxyHost=127.0.0.1 -Dhttps.proxyPort=3128", AUTRE_OUTIL_PROXY_URL: ETRANGER, PIEGE_PORT: String(p), PIEGE_LOG: log, PATH: `${CALES}:${process.env.PATH}`, ...extra };
  for (const [k, v] of Object.entries(env)) if (v === undefined) delete env[k];
  const r = spawnSync("bash", [LANCEUR, ...args], { env, encoding: "utf8", timeout: 60000 });
  const sortie = `${r.stdout || ""}\n${r.stderr || ""}`;
  const n = Number((/tentatives sortantes : (\d+)/.exec(sortie) || [])[1] ?? -1);
  return { statut: r.status, sortie, n };
}

describe("lanceur-piège · les proxys des OUTILS vont au piège", () => {
  for (const nom of OUTILS) {
    it(`${nom} : le faux outil trouve le piège et y est compté (pas de faux zéro)`, () => {
      const r = lancer([process.execPath, FAUX, nom]);
      expect(r.sortie, r.sortie).not.toMatch(/HORS-PIEGE|ABSENT|ILLISIBLE/);
      expect(r.sortie).toMatch(new RegExp(`PIEGE ${nom} 403`));
      expect(r.n, "le piège compte la tentative").toBe(1);
    });
  }

  it("aucune variable *proxy* (toute casse) ni JAVA_TOOL_OPTIONS ne vise un autre hôte que le piège ; ELECTRON_GET_USE_PROXY retiré", () => {
    const script = "const p=process.env.PIEGE_PORT;const bad=[];for(const[k,v]of Object.entries(process.env)){if(!/proxy|java_tool_options/i.test(k)||/^(no_proxy|npm_config_noproxy|global_agent_no_proxy)$/i.test(k))continue;if(/^(CCR_|CLAUDE_CODE_PROXY)/.test(k))continue;const hosts=/java/i.test(k)?[...String(v).matchAll(/proxyHost=([^\\s]+)/gi)].map(m=>m[1]):[...String(v).matchAll(/(\\d{1,3}(?:\\.\\d{1,3}){3}|[a-z][\\w.-]*\\.[a-z]{2,})/gi)].map(m=>m[1]);if(/java/i.test(k)&&[...String(v).matchAll(/proxyPort=(\\d+)/gi)].some(m=>m[1]!==p))bad.push(k);if(k==='ELECTRON_GET_USE_PROXY'||hosts.some(h=>h!=='127.0.0.1'))bad.push(k);if(String(v).includes('://')){let u=null;try{u=new URL(v)}catch{}if(!u||u.port!==p)bad.push(k);}if(/proxy_?port/i.test(k)&&String(v)!==p)bad.push(k);}console.log('RESTE '+JSON.stringify(bad));";
    const r = lancer([process.execPath, "-e", script]);
    expect(r.sortie).toMatch(/RESTE \[\]/);
    expect(r.n).toBe(0);
  });

  for (const cmd of [["npx", "--yes", "cowsay"], ["npm", "exec", "cowsay"], ["npm", "x", "cowsay"], ["pnpm", "dlx", "cowsay"], ["yarn", "dlx", "cowsay"], ["bunx", "cowsay"]]) {
    it(`${cmd.slice(0, 2).join(" ")} : refusé avant de partir (le piège ne voit pas un paquet téléchargé)`, () => {
      const r = lancer(cmd);
      expect(r.statut).toBe(2);
      expect(r.sortie).toMatch(/REFUSÉ/);
      expect(r.sortie).not.toMatch(/OUTIL-LANCE/);
      expect(r.sortie).not.toMatch(/tentatives sortantes/);
    });
  }

  // ---- relecture chef-serveur-2 (…q7kg) ----
  it("R1 · fetch() de node passe par le piège (NODE_USE_ENV_PROXY=1 reposé) : compté, jamais en direct", () => {
    const r = lancer([process.execPath, "-e", "fetch('https://x.invalid/').then(()=>console.log('FETCH-OK'),e=>console.log('FETCH-ERR '+(e.cause&&e.cause.code||e.message)))"],
      { NODE_USE_ENV_PROXY: undefined });
    expect(r.sortie, r.sortie).not.toMatch(/ENOTFOUND/);
    expect(r.n, "le piège compte le fetch").toBeGreaterThanOrEqual(1);
  });

  it("v2 · UNDICI-EHPA tu, et le TÉMOIN fetch toujours compté et refusé ; un autre avertissement reste visible", () => {
    const r = lancer([process.execPath, "-e", "process.emitWarning('autre','DeprecationWarning','TEMOIN-DEP');fetch('https://temoin-v2.invalid/').then(()=>console.log('FETCH-OK'),e=>console.log('FETCH-ERR '+(e.cause&&e.cause.code||e.message)))"],
      { NODE_OPTIONS: undefined });
    expect(r.sortie, r.sortie).not.toMatch(/UNDICI-EHPA|EnvHttpProxyAgent is experimental/);
    expect(r.sortie, "seul UNDICI-EHPA est tu").toMatch(/TEMOIN-DEP/);
    expect(r.sortie, r.sortie).not.toMatch(/FETCH-OK|ENOTFOUND/);
    expect(r.sortie, "le journal nomme l'hôte témoin").toMatch(/temoin-v2\.invalid/);
    expect(r.n, "le piège compte le fetch témoin").toBeGreaterThanOrEqual(1);
  });

  it("R1 · https.get de node passe par le piège : compté", () => {
    const r = lancer([process.execPath, "-e", "require('https').get('https://x.invalid/',()=>{}).on('error',e=>console.log('GET-ERR '+e.code))"]);
    expect(r.sortie, r.sortie).not.toMatch(/ENOTFOUND/);
    expect(r.n).toBeGreaterThanOrEqual(1);
  });

  it("R2 · port du piège déjà pris → REFUSÉ (code 2), la commande ne tourne pas", async () => {
    const pris = net.createServer(); await new Promise((ok) => pris.listen(0, "127.0.0.1", ok));
    const p = pris.address().port;
    try {
      const r = lancer([process.execPath, "-e", "console.log('COMMANDE-LANCEE')"], { PIEGE_PORT: String(p) });
      expect(r.statut).toBe(2);
      expect(r.sortie).toMatch(/REFUSÉ/);
      expect(r.sortie).not.toMatch(/COMMANDE-LANCEE/);
    } finally { pris.close(); }
  });

  it("R2 · sans PIEGE_PORT : port libre au hasard, deux courses EN MÊME TEMPS comptent chacune la leur", async () => {
    const une = (tag) => new Promise((ok) => {
      const env = { ...process.env, PATH: `${CALES}:${process.env.PATH}`, PIEGE_LOG: path.join(fs.mkdtempSync(path.join(os.tmpdir(), "piege-banc-")), "p.log") };
      delete env.PIEGE_PORT;
      const c = spawn("bash", [LANCEUR, process.execPath, "-e", `setTimeout(()=>fetch('https://${tag}.invalid/').catch(()=>{}),300)`], { env });
      let o = ""; c.stdout.on("data", (d) => { o += d; }); c.stderr.on("data", (d) => { o += d; });
      c.on("close", (code) => ok({ code, o, n: Number((/tentatives sortantes : (\d+)/.exec(o) || [])[1] ?? -1) }));
    });
    const [a, b] = await Promise.all([une("a"), une("b")]);
    expect([a.code, b.code]).toEqual([0, 0]);
    expect([a.n, b.n]).toEqual([1, 1]);
    expect(a.o).toMatch(/a\.invalid/); expect(b.o).toMatch(/b\.invalid/);
  }, 60000);

  it("R3 · TOUTES les variables Supabase sont retirées (clé de service, jeton d'accès, VITE_SUPABASE_* d'un autre nom)", () => {
    const r = lancer([process.execPath, "-e", "console.log('SUPA '+JSON.stringify(Object.keys(process.env).filter(k=>/SUPABASE/.test(k))))"],
      { SUPABASE_SERVICE_ROLE_KEY: "faux", SUPABASE_ACCESS_TOKEN: "faux", VITE_SUPABASE_URL_AUTRE: "http://127.0.0.1:9", VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9" });
    expect(r.sortie).toMatch(/SUPA \[\]/);
  });

  it("témoin : une commande sans réseau passe, code de sortie rendu, zéro tentative", () => {
    const r = lancer([process.execPath, "-e", "process.exit(7)"]);
    expect(r.statut).toBe(7);
    expect(r.n).toBe(0);
  });
});
