// ZERO PR-ma-l-03 (M2.fix-profils-off-ma, 11.11.2026) — au repos, le Mitarbeiter ne précharge que SES écrans.
// Témoin compté (déterministe) : le nombre d'URL demandées par faulVorladen selon le rôle, et la fermeture des chunks
// calculée par le plugin de build sur une carte de chunks.
import { describe, it, expect, beforeEach } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { FAUL_ZIELE, FAUL_ZIELE_MA, faulUrlsFuer, faulVorladen, _faulVorladenVergessen } from "../../lib/faulVorladen.js";
import { zieleAus, zieleMaAus, faulUrlsAus, faulKarte, MARQUEUR, MARQUEUR_MA } from "../../../scripts/lib/faul-karte.mjs";

const VOR = fs.readFileSync(path.resolve(import.meta.dirname, "../../lib/faulVorladen.js"), "utf8");
beforeEach(() => _faulVorladenVergessen());
const lauf = (rolle) => { const geholt = []; let fn; faulVorladen({ rolle, urls: undefined, nach: (f) => { fn = f; return () => {}; }, holen: (u) => { geholt.push(u); return Promise.resolve(); }, nav: { onLine: true }, fenster: null }); fn(); return geholt; };

describe("PR-ma-l-03 · préchargement au repos selon le rôle", () => {
  it("FAUL_ZIELE_MA est une sous-liste de FAUL_ZIELE, lue telle quelle par le plugin", () => {
    expect(FAUL_ZIELE_MA.length).toBeGreaterThan(0);
    for (const z of FAUL_ZIELE_MA) expect(FAUL_ZIELE).toContain(z);
    expect(zieleMaAus(VOR)).toEqual([...FAUL_ZIELE_MA]);
    expect(zieleAus(VOR)).toEqual([...FAUL_ZIELE]);
    for (const z of FAUL_ZIELE_MA) expect(z).not.toMatch(/einsatzsteuerung|durchfuehrung|BueroPersonal|LagerAbgleich|dispoteam|KatalogSchirm|DossierSchirm/);
  });
  it("le rôle choisit la liste : mitarbeiter → la sienne, autre rôle / inconnu → l'entière", () => {
    const voll = JSON.stringify(["/assets/a.js", "/assets/b.js", "/assets/c.js"]); const ma = JSON.stringify(["/assets/a.js"]);
    expect(faulUrlsFuer("mitarbeiter", voll, ma)).toEqual(["/assets/a.js"]);
    for (const r of ["einsatzleiter", "master", null, undefined]) expect(faulUrlsFuer(r, voll, ma)).toHaveLength(3);
  });
  it("témoin compté : hors build (marqueurs bruts), aucun rôle ne demande rien", () => {
    expect(lauf("mitarbeiter")).toEqual([]);
    _faulVorladenVergessen();
    expect(lauf("einsatzleiter")).toEqual([]);
  });
  it("plugin : le marqueur MA reçoit la fermeture des seuls écrans du MA (2 chunks + partagé), pas les 15", () => {
    const ch = (fileName, mod, imports = []) => ({ type: "chunk", fileName, moduleIds: [`/x/src/${mod}`], imports, viteMetadata: { importedCss: [] }, code: "" });
    const chunks = FAUL_ZIELE.map((z, i) => ch(`assets/s${i}.js`, z, ["assets/geteilt.js"])).concat([ch("assets/geteilt.js", "lib/x.js")]);
    const holder = { type: "chunk", fileName: "assets/index.js", moduleIds: [], imports: [], code: `const a="${MARQUEUR}";const b="${MARQUEUR_MA}";` };
    const bundle = Object.fromEntries([...chunks, holder].map((c) => [c.fileName, c]));
    const p = faulKarte(); p.generateBundle.call({ error: (m) => { throw new Error(m); } }, {}, bundle);
    const lies = (re) => JSON.parse(JSON.parse(re.exec(holder.code)[1]));
    const voll = lies(/const a=("(?:[^"\\]|\\.)*");/); const ma = lies(/const b=("(?:[^"\\]|\\.)*");/);
    expect(voll).toHaveLength(FAUL_ZIELE.length + 1);
    expect(ma).toHaveLength(FAUL_ZIELE_MA.length + 1);
    expect(faulUrlsAus(chunks, FAUL_ZIELE_MA, "/").urls).toEqual(ma);
  });
});
