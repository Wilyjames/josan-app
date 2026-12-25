// ============================================================
//  C2-VITESSE P10 (22.12.2026) — perf:brotli_1221 : les .br de qualité 11 (build) servis par la porte des /assets/.
//  La vraie porte (workers/assets-tor.js) devant un serveur d'assets simulé (Workers static assets, repli SPA), sur un
//  dist/ dont les .br sont écrits par le vrai scripts/pose/brotli-vorab-1221.mjs. Aucun réseau, aucun hôte réel.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import tor, { brotliWahl, brotliTyp, nimmtBr, BROTLI_SCHALTER } from "../../../workers/assets-tor.js";
import { brotliVorab, brotliBuildAn, BROTLI_BUILD_SCHALTER, MIN_BYTES } from "../../../scripts/pose/brotli-vorab-1221.mjs";

const RACINE = path.resolve(path.dirname(new URL(import.meta.url).pathname), "../../..");
const TYPEN = { ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".html": "text/html; charset=utf-8", ".br": "application/x-brotli", ".woff2": "font/woff2" };
const GROSS = "export const x = " + JSON.stringify("josan ".repeat(4000)) + ";\n";

function assetsServer(dir) {
  return { async fetch(req) {
    const p = new URL(typeof req === "string" ? req : req.url).pathname;
    const f = path.join(dir, p === "/" ? "index.html" : p);
    if (f.startsWith(dir) && fs.existsSync(f) && fs.statSync(f).isFile()) {
      const body = fs.readFileSync(f); const etag = `"${body.length}"`;
      if (req.headers && req.headers.get("if-none-match") === etag) return new Response(null, { status: 304, headers: { etag } });
      return new Response(req.method === "HEAD" ? null : body, { status: 200, headers: { "content-type": TYPEN[path.extname(f)] || "application/octet-stream", etag } });
    }
    return new Response(fs.readFileSync(path.join(dir, "index.html")), { status: 200, headers: { "content-type": TYPEN[".html"] } });
  } };
}
let tmp;
const holen = async (pfad, { an, ae = "gzip, deflate, br, zstd", method = "GET", headers = {} } = {}) => {
  const req = new Request("https://josan-cockpit.de" + pfad, { method, headers: { "accept-encoding": ae, ...headers } });
  const env = { ASSETS: assetsServer(tmp), ASSETS_OHNE_LUECKE: "an", ...(an === undefined ? {} : { [BROTLI_SCHALTER]: an }) };
  const r = await tor.fetch(req, env);
  return { r, body: Buffer.from(await r.arrayBuffer()), h: Object.fromEntries(r.headers) };
};

beforeAll(() => {
  tmp = fs.mkdtempSync(path.join(os.tmpdir(), "brotli-1221-"));
  fs.mkdirSync(path.join(tmp, "assets"));
  fs.writeFileSync(path.join(tmp, "index.html"), "<!doctype html><title>x</title>");
  fs.writeFileSync(path.join(tmp, "assets/index-AAA.js"), GROSS);
  fs.writeFileSync(path.join(tmp, "assets/stil-AAA.css"), "a{color:red}".repeat(400));
  fs.writeFileSync(path.join(tmp, "assets/klein-AAA.js"), "export const k=1;");   // < MIN_BYTES : pas de .br
  fs.writeFileSync(path.join(tmp, "assets/alt-ZZZ.js"), GROSS);   // fichier repris d'un ancien build, après l'étape .br
  fs.writeFileSync(path.join(tmp, "assets/inter.woff2"), Buffer.alloc(4000, 7));
});
afterAll(() => { if (tmp) fs.rmSync(tmp, { recursive: true, force: true }); });

describe("le build : scripts/pose/brotli-vorab-1221.mjs", () => {
  it("AN : un .br (qualité 11) par fichier texte ≥ 1 Ko, plus petit, qui se décode à l'octet ; rien pour le reste", () => {
    const b = brotliVorab(tmp, true);
    expect(b.an).toBe(true);
    fs.rmSync(path.join(tmp, "assets/alt-ZZZ.js.br"));   // l'ancien build repris n'a pas de .br
    for (const f of ["index-AAA.js", "stil-AAA.css"]) {
      const roh = fs.readFileSync(path.join(tmp, "assets", f)), br = fs.readFileSync(path.join(tmp, "assets", f + ".br"));
      expect(br.length).toBeLessThan(roh.length);
      expect(zlib.brotliDecompressSync(br).equals(roh)).toBe(true);
    }
    expect(fs.existsSync(path.join(tmp, "assets/klein-AAA.js.br"))).toBe(false);
    expect(fs.existsSync(path.join(tmp, "assets/inter.woff2.br"))).toBe(false);
    expect(MIN_BYTES).toBe(1024);
  });
  it("AUS : retire les .br laissés (dist d'hier), puis rien", () => {
    const kopie = fs.mkdtempSync(path.join(os.tmpdir(), "brotli-aus-")); fs.cpSync(tmp, kopie, { recursive: true });
    const b = brotliVorab(kopie, false);
    expect(b.entfernt).toBeGreaterThan(0);
    expect(fs.readdirSync(path.join(kopie, "assets")).filter((f) => f.endsWith(".br"))).toEqual([]);
    fs.rmSync(kopie, { recursive: true, force: true });
  });
  it("la clé de build : « an » seul ; l'environnement garde la main sur build-schalter.json", () => {
    const datei = path.join(tmp, "bs.json"); fs.writeFileSync(datei, JSON.stringify({ [BROTLI_BUILD_SCHALTER]: "an" }));
    expect(brotliBuildAn({}, datei)).toBe(true);
    expect(brotliBuildAn({ [BROTLI_BUILD_SCHALTER]: "aus" }, datei)).toBe(false);
    for (const v of ["ein", "true", "AN", "1"]) expect(brotliBuildAn({ [BROTLI_BUILD_SCHALTER]: v }, path.join(tmp, "absent.json"))).toBe(false);
    expect(brotliBuildAn({}, path.join(tmp, "absent.json"))).toBe(false);
    expect(brotliBuildAn({}, path.join(RACINE, "build-schalter.json"))).toBe(false);   // 25.12.2026 : éteinte (COORD, 00:52) — plus aucun fichier ne passe par le Worker, seul à savoir servir un .br ; 24.12. : allumée
  });
});

describe("la porte : AN", () => {
  it("un .js : le .br tel quel, Content-Type du .js, Content-Encoding br, Vary, immuable, nosniff ; décodé = l'original", async () => {
    const { r, body, h } = await holen("/assets/index-AAA.js", { an: "an" });
    expect(r.status).toBe(200);
    expect(h["content-type"]).toBe("text/javascript; charset=utf-8");
    expect(h["content-encoding"]).toBe("br");
    expect(h.vary).toBe("Accept-Encoding");
    expect(h["cache-control"]).toBe("public, max-age=31536000, immutable");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(zlib.brotliDecompressSync(body).toString()).toBe(GROSS);
  });
  it("un .css aussi (text/css)", async () => {
    const { h, body } = await holen("/assets/stil-AAA.css", { an: "an" });
    expect(h["content-type"]).toBe("text/css; charset=utf-8");
    expect(zlib.brotliDecompressSync(body).toString()).toBe("a{color:red}".repeat(400));
  });
  it("HEAD : les en-têtes brotli, sans corps ; If-None-Match : 304 brotli", async () => {
    const head = await holen("/assets/index-AAA.js", { an: "an", method: "HEAD" });
    expect(head.h["content-encoding"]).toBe("br"); expect(head.body.length).toBe(0);
    const etag = head.h.etag;
    const nm = await holen("/assets/index-AAA.js", { an: "an", headers: { "if-none-match": etag } });
    expect(nm.r.status).toBe(304); expect(nm.h["content-encoding"]).toBe("br"); expect(nm.h.vary).toBe("Accept-Encoding");
  });
  const wieHeute = async (pfad, opts) => {
    const a = await holen(pfad, { ...opts, an: "an" }), b = await holen(pfad, { ...opts, an: undefined });
    expect(a.r.status).toBe(b.r.status); expect(a.h).toEqual(b.h); expect(a.body.equals(b.body)).toBe(true);
    expect(a.h["content-encoding"]).toBeUndefined();
  };
  it("sans .br (petit fichier, ancien build repris, police) : le chemin d'aujourd'hui, à l'identique", async () => {
    await wieHeute("/assets/klein-AAA.js");
    await wieHeute("/assets/alt-ZZZ.js");
    await wieHeute("/assets/inter.woff2");
  });
  it("navigateur sans br, br;q=0, ou Range : le chemin d'aujourd'hui", async () => {
    await wieHeute("/assets/index-AAA.js", { ae: "gzip, deflate" });
    await wieHeute("/assets/index-AAA.js", { ae: "gzip, br;q=0" });
    await wieHeute("/assets/index-AAA.js", { headers: { range: "bytes=0-10" } });
  });
  it("un fichier absent : le 404 propre d'aujourd'hui (jamais le repli HTML en br)", async () => {
    const { r, h } = await holen("/assets/weg-XXX.js", { an: "an" });
    expect(r.status).toBe(404); expect(h["content-encoding"]).toBeUndefined();
  });
});

describe("la porte : AUS (clé absente ou autre que « an ») = aujourd'hui", () => {
  for (const v of [undefined, "aus", "ein", "true"]) it(`ASSETS_BROTLI_1221=${v === undefined ? "(absente)" : v}`, async () => {
    const { h, body } = await holen("/assets/index-AAA.js", { an: v });
    expect(h["content-encoding"]).toBeUndefined();
    expect(body.toString()).toBe(GROSS);
  });
});

describe("les fonctions pures", () => {
  it("nimmtBr", () => {
    for (const ae of ["br", "gzip, br", "gzip, deflate, br, zstd", "br;q=1", " BR ;q=0.5"]) expect(nimmtBr(ae), ae).toBe(true);
    for (const ae of ["", null, "gzip", "brotli", "br;q=0", "gzip, br;q=0.0"]) expect(nimmtBr(ae), String(ae)).toBe(false);
  });
  it("brotliTyp : les textes sous /assets/ seulement", () => {
    expect(brotliTyp("/assets/a.js")).toMatch(/javascript/);
    expect(brotliTyp("/assets/a.wasm")).toBe("application/wasm");
    for (const p of ["/assets/a.woff2", "/assets/a.png", "/index.html", "/sw.js", "/assets/a.js.br", "/assets/x.html"]) expect(brotliTyp(p), p).toBeNull();
  });
  it("brotliWahl : jamais pour POST, ni clé AUS", () => {
    const r = (m) => new Request("https://x.de/assets/a.js?v=1", { method: m, headers: { "accept-encoding": "br" } });
    expect(brotliWahl(r("GET"), true)).toBe("https://x.de/assets/a.js.br");
    expect(brotliWahl(r("POST"), true)).toBeNull();
    expect(brotliWahl(r("GET"), false)).toBeNull();
  });
});

describe("le câblage", () => {
  const lies = (p) => fs.readFileSync(path.join(RACINE, p), "utf8");
  it("npm run build finit par l'étape .br", () => {
    expect(JSON.parse(lies("package.json")).scripts.build).toBe("vite build && node scripts/ocr-assets.mjs && node scripts/sw-version.mjs && node scripts/pose/brotli-vorab-1221.mjs");
  });
  it.each(["wrangler.jsonc", "wrangler.staging.jsonc"])("%s : ASSETS_BROTLI_1221 « an » depuis le 24.12.2026 (une fois)", (f) => {
    const t = lies(f);
    expect(t).toMatch(/"ASSETS_BROTLI_1221":\s*"an"/);
    expect((t.match(/"ASSETS_BROTLI_1221"/g) || []).length).toBe(1);
  });
});
