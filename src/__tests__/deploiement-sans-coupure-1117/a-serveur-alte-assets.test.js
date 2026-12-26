// ============================================================
//  DÉPLOIEMENT SANS COUPURE (M6.DIAG, 17.11.2026) — ① LE SERVEUR.
//  Constat prod (09:24Z, hf/1120) : /assets/index-cv2uzlL9.js (build d'avant)
//  répondait 200 en text/html (repli SPA de wrangler.jsonc).
//  Le banc rejoue un déploiement A → B → C → D sur un faux serveur d'assets qui
//  se comporte comme Workers static assets en mode SPA (fichier connu → le
//  fichier ; inconnu → index.html, 200), avec la vraie porte workers/assets-tor.js
//  et le vrai scripts/deploy-alte-assets.mjs.
//   ① TÉMOIN (clé aus, le prod d'aujourd'hui) : l'ancien chunk revient en HTML ;
//   ② clé an : l'ancien chunk revient en JS, 200 ; un chunk inconnu → 404 propre ;
//   ③ la porte : un vrai fichier passe immuable, une page n'est pas touchée ;
//   ④ jamais de HTML repris ; les générations sont bornées à 2 ;
//   ⑤ deploy:beide : ce qui est repris pour une cible ne part pas vers l'autre ;
//   ⑥ câblage : configs wrangler (aus par défaut, Worker devant /assets/* seul),
//      ordre des scripts npm (garde → reprise → wrangler).
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import tor, { assetsTor, istAssetPfad } from "../../../workers/assets-tor.js";
import { uebernehmen, zuUebernehmen, buildAssetsAusSw, schalterAusConfig, aufraeumen, MAX_GENERATIONEN, GEERBT_DATEI } from "../../../scripts/deploy-alte-assets.mjs";

const RACINE = path.resolve(import.meta.dirname, "../../..");
const TYPEN = { ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".html": "text/html; charset=utf-8", ".woff2": "font/woff2" };

/** Un build : index.html, sw.js étampé (BUILD_ASSETS), et ses /assets/. */
function bauen(dir, name, extra = []) {
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(path.join(dir, "assets"), { recursive: true });
  const dateien = [`/assets/index-${name}.js`, `/assets/Plan-${name}.js`, `/assets/stil-${name}.css`, ...extra];
  for (const f of dateien) fs.writeFileSync(path.join(dir, f), `/* ${name} ${f} */`);
  fs.writeFileSync(path.join(dir, "index.html"), `<!doctype html><script type="module" src="/assets/index-${name}.js"></script>`);
  fs.writeFileSync(path.join(dir, "sw.js"), `const CACHE = "josan-cockpit-v2";\nconst BUILD_ASSETS = ${JSON.stringify(dateien.sort())} /*__BUILD_ASSETS__*/;\n`);
  return dateien;
}

/** Workers static assets, mode SPA (le serveur en service) : `env.ASSETS.fetch`. */
function assetsServer(dir) {
  return {
    async fetch(req) {
      const p = new URL(typeof req === "string" ? req : req.url).pathname.split("?")[0];
      const f = path.join(dir, p === "/" ? "index.html" : p);
      if (f.startsWith(dir) && fs.existsSync(f) && fs.statSync(f).isFile()) {
        return new Response(fs.readFileSync(f), { status: 200, headers: { "content-type": TYPEN[path.extname(f)] || "application/octet-stream" } });
      }
      return new Response(fs.readFileSync(path.join(dir, "index.html")), { status: 200, headers: { "content-type": TYPEN[".html"] } });   // not_found_handling: single-page-application
    },
  };
}
/** Le site publié : la porte devant /assets/*, le serveur d'assets pour le reste. */
const site = (dir, schalter) => async (url) => {
  const req = new Request(new URL(url, "https://josan-cockpit.de").href);
  const env = { ASSETS: assetsServer(dir), ASSETS_OHNE_LUECKE: schalter };
  return new URL(req.url).pathname.startsWith("/assets/") ? tor.fetch(req, env) : env.ASSETS.fetch(req);
};
/** Publier `dist` comme `wrangler deploy` : le site en service devient EXACTEMENT dist. */
function publizieren(dist, live) { fs.rmSync(live, { recursive: true, force: true }); fs.cpSync(dist, live, { recursive: true }); }

let tmp, dist, live;
beforeEach(() => { tmp = fs.mkdtempSync(path.join(os.tmpdir(), "dsc-")); dist = path.join(tmp, "dist"); live = path.join(tmp, "live"); });
afterEach(() => { fs.rmSync(tmp, { recursive: true, force: true }); });

/** Un déploiement complet : build → (reprise si clé an) → publication. */
async function deploy(name, schalter, extra) {
  bauen(dist, name, extra);
  if (schalter === "an" && fs.existsSync(live)) await uebernehmen({ dist, basis: "https://josan-cockpit.de", holen: site(live, schalter) });
  else aufraeumen(dist);
  publizieren(dist, live);
}

describe("① TÉMOIN — clé aus (le prod de 09:24Z) : l'ancien chunk revient en HTML", () => {
  it("après A → B, /assets/index-A.js répond 200 text/html (le constat)", async () => {
    await deploy("A", "aus"); await deploy("B", "aus");
    const r = await site(live, "aus")("/assets/index-A.js");
    expect(r.status).toBe(200);
    expect(r.headers.get("content-type")).toMatch(/text\/html/);
  });
});

describe("② clé an : les fichiers du build précédent restent servis, un inconnu reçoit 404", () => {
  it("après A → B, /assets/index-A.js et Plan-A.js répondent 200 en JS, le vrai contenu", async () => {
    await deploy("A", "an"); await deploy("B", "an");
    for (const f of ["/assets/index-A.js", "/assets/Plan-A.js", "/assets/stil-A.css", "/assets/index-B.js"]) {
      const r = await site(live, "an")(f);
      expect(r.status, f).toBe(200);
      expect(r.headers.get("content-type"), f).not.toMatch(/html/);
      expect(await r.text(), f).toContain(f);
    }
  });
  it("un chunk qui n'a jamais existé : 404 text/plain, no-store — plus jamais index.html", async () => {
    await deploy("A", "an");
    const r = await site(live, "an")("/assets/index-cv2uzlL9.js");
    expect(r.status).toBe(404);
    expect(r.headers.get("content-type")).toMatch(/^text\/plain/);
    expect(r.headers.get("cache-control")).toBe("no-store");
    expect(await r.text()).not.toMatch(/<!doctype|<script/i);
  });
  it("les routes de l'app gardent leur repli SPA (la porte ne tourne que pour /assets/*)", async () => {
    await deploy("A", "an");
    const r = await site(live, "an")("/ma/plan");
    expect(r.status).toBe(200);
    expect(r.headers.get("content-type")).toMatch(/text\/html/);
  });
});

describe("③ la porte, pure", () => {
  const html = () => new Response("<!doctype html>", { status: 200, headers: { "content-type": "text/html" } });
  it("aus : le repli HTML passe tel quel (même objet), comme avant", () => {
    const r = html();
    expect(assetsTor("/assets/x.js", r, false)).toBe(r);
  });
  it.each([false, true])("clé %s : un vrai fichier garde les en-têtes de public/_headers (immuable, nosniff)", async (an) => {
    const js = assetsTor("/assets/x.js", new Response("1", { status: 200, headers: { "content-type": "text/javascript" } }), an);
    expect(js.headers.get("cache-control")).toBe("public, max-age=31536000, immutable");
    expect(js.headers.get("x-content-type-options")).toBe("nosniff");
    expect(fs.readFileSync(path.join(RACINE, "public/_headers"), "utf8")).toMatch(/\/assets\/\*\n\s+Cache-Control: public, max-age=31536000, immutable/);
  });
  it("an : un vrai fichier sort immuable ; une page .html sous /assets/ n'est pas touchée", async () => {
    const js = assetsTor("/assets/x.js", new Response("1", { status: 200, headers: { "content-type": "text/javascript" } }), true);
    expect(js.status).toBe(200);
    expect(js.headers.get("cache-control")).toBe("public, max-age=31536000, immutable");
    expect(await js.text()).toBe("1");
    const seite = html();
    expect(assetsTor("/assets/hilfe.html", seite, true)).toBe(seite);
    expect(istAssetPfad("/ma/plan")).toBe(false);
  });
});

describe("④ jamais de HTML repris, générations bornées", () => {
  it("un fichier que l'ancien site rend en HTML n'est pas recopié (il est compté introuvable)", async () => {
    await deploy("A", "aus");
    const swAlt = fs.readFileSync(path.join(live, "sw.js"), "utf8").replace("[", '["/assets/fantome-X.js",');
    fs.writeFileSync(path.join(live, "sw.js"), swAlt);
    bauen(dist, "B");
    const r = await uebernehmen({ dist, basis: "https://josan-cockpit.de", holen: site(live, "aus") });
    expect(r.fehlt).toContain("/assets/fantome-X.js");
    expect(fs.existsSync(path.join(dist, "assets/fantome-X.js"))).toBe(false);
    expect(r.geholt).toEqual(expect.arrayContaining(["/assets/index-A.js"]));
  });
  it(`A → B → C → D : C garde A et B ; D garde B et C, plus A (${MAX_GENERATIONEN} générations)`, async () => {
    await deploy("A", "an"); await deploy("B", "an"); await deploy("C", "an");
    expect(fs.existsSync(path.join(live, "assets/index-A.js"))).toBe(true);
    expect(JSON.parse(fs.readFileSync(path.join(live, GEERBT_DATEI), "utf8"))["/assets/index-A.js"]).toBe(2);
    await deploy("D", "an");
    expect(fs.existsSync(path.join(live, "assets/index-A.js"))).toBe(false);
    expect(fs.existsSync(path.join(live, "assets/index-B.js"))).toBe(true);
    expect(fs.existsSync(path.join(live, "assets/index-C.js"))).toBe(true);
  });
  it("un fichier du nouveau build n'est jamais écrasé par l'ancien (même nom : vendor stable)", () => {
    expect(zuUebernehmen({ neu: ["/assets/vendor.js"], vorher: ["/assets/vendor.js", "/assets/a.js"] })).toEqual({ "/assets/a.js": 1 });
  });
  it("le sw.js du nouveau build ne cite pas les fichiers repris (le Worker ne les précharge pas)", async () => {
    await deploy("A", "an"); await deploy("B", "an");
    expect(buildAssetsAusSw(fs.readFileSync(path.join(live, "sw.js"), "utf8"))).not.toContain("/assets/index-A.js");
  });
  it("sans liste lisible sur le site en service : la reprise refuse (rien n'est publié à l'aveugle)", async () => {
    bauen(dist, "B");
    await expect(uebernehmen({ dist, basis: "x", holen: async () => new Response("", { status: 503 }) })).rejects.toThrow(/sw\.js/);
  });
});

describe("⑤ deploy:beide — un même dist, deux cibles", () => {
  it("les fichiers repris pour le staging partent avant la reprise pour la production", async () => {
    const stagingLive = path.join(tmp, "staging");
    bauen(stagingLive, "S");
    await deploy("A", "aus");   // la prod sert A
    bauen(dist, "B");
    await uebernehmen({ dist, basis: "https://staging", holen: site(stagingLive, "aus") });
    expect(fs.existsSync(path.join(dist, "assets/index-S.js"))).toBe(true);
    await uebernehmen({ dist, basis: "https://josan-cockpit.de", holen: site(live, "aus") });
    expect(fs.existsSync(path.join(dist, "assets/index-S.js"))).toBe(false);
    expect(fs.existsSync(path.join(dist, "assets/index-A.js"))).toBe(true);
  });
});

describe("⑥ câblage", () => {
  const lies = (p) => fs.readFileSync(path.join(RACINE, p), "utf8");
  // ACTE DE REGISTRE 17.11.2026 (décision M6) : la clé passe de « aus » à « an » dans les DEUX configs. L'assertion
  // « aus » devient l'assertion « an » (même forme, rien d'ôté), et la lecture du script doit maintenant dire « an ».
  it.each(["wrangler.jsonc", "wrangler.staging.jsonc"])("%s : Worker derrière les fichiers (seulement pour un fichier absent), binding ASSETS, clé « an » (acte 17.11), repli SPA gardé", (f) => {
    const t = lies(f);
    expect(t).toMatch(/"main":\s*"\.\/workers\/assets-tor\.js"/);
    expect(t).toMatch(/"binding":\s*"ASSETS"/);
    expect(t).toContain('"run_worker_first": ["/assets/index-*", "/assets/vendor-start-*", "/assets/geteilt-*", "/assets/app-stil-*"]');   // offre payante seulement : jamais "/assets/*" ni true
    expect(t).toContain("NE PAS POSER AVANT L'OFFRE PAYANTE");   // 25.12.2026 : une demande par fichier vidait les 100 000 appels du jour (429, l'app ne s'ouvrait plus)
    expect(fs.readFileSync(path.join(RACINE, "public/_headers"), "utf8")).toMatch(/^\/assets\/\*\n\s+Cache-Control: public, max-age=31536000, immutable/m);
    expect(t).toMatch(/"ASSETS_OHNE_LUECKE":\s*"an"/);
    expect(t).not.toMatch(/"ASSETS_OHNE_LUECKE":\s*"aus"/);
    expect((t.match(/"ASSETS_OHNE_LUECKE"/g) || []).length).toBe(1);
    expect(schalterAusConfig(t)).toBe(true);
    expect(t).toMatch(/"not_found_handling":\s*"single-page-application"/);
  });
  it("npm : garde → reprise → wrangler, pour chaque cible", () => {
    const s = JSON.parse(lies("package.json")).scripts;
    expect(s.deploy).toMatch(/deploy-guard\.mjs produktion && node scripts\/deploy-alte-assets\.mjs produktion && npx wrangler deploy$/);
    expect(s["deploy:staging"]).toMatch(/deploy-guard\.mjs staging && node scripts\/deploy-alte-assets\.mjs staging && npx wrangler deploy --config wrangler\.staging\.jsonc/);
    expect(s["deploy:beide"]).toMatch(/deploy-alte-assets\.mjs staging && npx wrangler deploy --config wrangler\.staging\.jsonc .*deploy-alte-assets\.mjs produktion && npx wrangler deploy$/);
  });
});
