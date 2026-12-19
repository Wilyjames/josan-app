// K-SERVEUR-BOUCHON (ordre n°52 de COORD2, 21:15Z) — CONTRE-ÉPREUVE du bouchon de paie dans un serveur vite créé DANS le banc.
//  Serveur vite avec la config du dépôt (vite.config.js l.51 : paieBouchonVite), racine = dossier jetable sous os.tmpdir().
//  ① module de paie SYNTHÉTIQUE qui N'EXISTE PAS (nom « …lohn… », jamais créé) : MESURÉ, le bouchon ne décide PAS par le nom avant
//     la résolution (scripts/paie-garde.vite.mjs l.68-72 : this.resolve d'abord, puis istPaie). Le module inexistant n'est donc pas
//     bouchonné : erreur de résolution (500), rien lu, rien créé, journal de la wache inchangé. Ce cas FIXE ce constat (s'il change, rouge).
//  ② module SYNTHÉTIQUE au nom de paie SANS « lohn » (vertretungQuelle.js, contenu neutre écrit ici) : une requête HTTP du fichier non
//     paie, puis de l'URL du module de paie → le BOUCHON (marqueur), jamais le fichier ; le journal de la wache n'a grandi d'aucun
//     octet (0 refus : une lecture du fichier aurait été REFUSÉE et journalisée, istPaie(vertretungQuelle.js)).
//  ③ MUTANT : même serveur SANS le plugin (configFile:false) ; un plugin témoin sert le module par son id (aucune lecture disque) →
//     pas de bouchon, le contenu « ECHT » sort : l'assertion ② est ROUGE.
//  ④ requête DIRECTE de l'URL du module de paie : le code (l.65 « if (!importer) return null ») laissait craindre un trou ; MESURÉ :
//     le serveur de vite résout l'URL avec un importeur, le BOUCHON sort, 0 refus.
//  ⑤ FILET : la même requête directe SANS le bouchon → la wache refuse la lecture (refus VOULU, journalisé, ce fichier seul).
//  Lancé seulement sous la wache stricte : node --import <wache> node_modules/.bin/vitest run <ce fichier> --maxWorkers=1.
//  Aucun navigateur : une requête HTTP suffit. Le journal n'est jamais lu (taille seulement).
import { describe, it, expect, afterAll } from "vitest";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createServer } from "vite";
import { istPaie } from "../../scripts/paie-garde.mjs";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const INEXISTANT = "./paieSynth/" + ["lo", "hn"].join("") + "Synthese1219.js";   // nom de paie, fichier JAMAIS créé
const SYNTH = "vertretungQuelle.js";   // nom de paie (PAIE_REGEL), sans « lohn » ; contenu neutre écrit par ce banc
const ECHT = "ECHT-NICHT-BOUCHON-1219";
const MARQUEUR = "paie-bouchon:";   // l'identifiant donné par paieBouchonVite au module bouchonné (PREFIX "\0paie-bouchon:")
const BOUCHON_DEFAUT = /export default \(\(\) => \{ const f = \(\) => null; return f; \}\)\(\);/;
const DIRS = []; const OFFEN = [];
afterAll(async () => {
  for (const s of OFFEN.splice(0)) await s.close();
  for (const d of DIRS.splice(0)) if (path.dirname(d) === os.tmpdir() && path.basename(d).startsWith("serveur-bouchon-1219-") && !/lohn/i.test(d)) fs.rmSync(d, { recursive: true, force: true });   // dossier neutre, sans « lohn »
});

function buehne(spez, { synth = false } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "serveur-bouchon-1219-")); DIRS.push(dir);
  expect(/lohn/i.test(dir)).toBe(false);
  fs.writeFileSync(path.join(dir, "neutre.js"), `import paie from ${JSON.stringify(spez)};\nexport const art = typeof paie;\n`);
  if (synth) fs.writeFileSync(path.join(dir, SYNTH), `export default ${JSON.stringify(ECHT)};\n`);
  return dir;
}
const journal = () => process.env.PAIE_GARDE_JOURNAL || path.join(WURZEL, ".paie-garde-journal.ndjson");
const groesse = (p) => { try { return fs.statSync(p).size; } catch { return 0; } };   // TAILLE seulement : le journal n'est jamais lu

async function starten(dir, { mitBouchon, plugins = [] }) {
  const server = await createServer({
    root: dir, logLevel: "silent", appType: "custom", clearScreen: false, cacheDir: path.join(dir, ".vite"),
    ...(mitBouchon ? { configFile: path.join(WURZEL, "vite.config.js"), plugins } : { configFile: false, plugins }),
    server: { port: 0, host: "127.0.0.1", hmr: false, watch: null, fs: { strict: true, allow: [dir] } },
    optimizeDeps: { noDiscovery: true, entries: [] },
  });
  OFFEN.push(server);
  await server.listen();
  return `http://127.0.0.1:${server.httpServer.address().port}`;
}
/** Requête du fichier non paie, puis de l'URL du module de paie qu'il importe (réécrite par vite). */
async function probe(basis) {
  const r1 = await fetch(`${basis}/neutre.js`); const t1 = await r1.text();
  const m = /import\s+\w+\s+from\s*["']([^"']+)["']/.exec(t1);
  const fehler = r1.status !== 200 ? ((/Failed to resolve import/.exec(t1) || ["autre erreur"])[0]) : null;
  if (r1.status !== 200 || !m) return { status1: r1.status, fehler, url: null, status2: null, bouchon: false, echt: false };
  const r2 = await fetch(new URL(m[1], basis)); const t2 = await r2.text();
  const url = decodeURIComponent(m[1]);
  return { status1: r1.status, fehler, url, status2: r2.status, bouchon: r2.status === 200 && url.includes(MARQUEUR) && BOUCHON_DEFAUT.test(t2) && !t2.includes(ECHT), echt: t2.includes(ECHT) };
}

describe("n°52 — contre-épreuve : serveur vite du banc + paieBouchonVite (config du dépôt)", () => {
  it("préalable : sous vitest ; les noms synthétiques sont de la paie pour la garde (par le nom seul)", () => {
    expect(process.env.VITEST).toBeTruthy();
    expect(istPaie(`/x/${SYNTH}`)).toBe(true);
    expect(istPaie(`/x/${INEXISTANT.slice(2)}`)).toBe(true);
  });

  it("① module de paie INEXISTANT : pas de bouchon (résolution d'abord), erreur de résolution, rien lu ni créé, journal inchangé", async () => {
    const dir = buehne(INEXISTANT); const vorher = groesse(journal());
    const p = await probe(await starten(dir, { mitBouchon: true }));
    expect(p).toMatchObject({ status1: 500, fehler: "Failed to resolve import", bouchon: false });
    expect(groesse(journal())).toBe(vorher);
    expect(fs.existsSync(path.join(dir, INEXISTANT))).toBe(false);
  }, 120000);

  it("② module de paie SYNTHÉTIQUE : la requête renvoie le BOUCHON, pas le fichier ; journal de la wache : 0 refus", async () => {
    const dir = buehne(`./${SYNTH}`, { synth: true }); const vorher = groesse(journal());
    const p = await probe(await starten(dir, { mitBouchon: true }));
    expect(p.status1).toBe(200);
    expect(p.url).toContain(MARQUEUR);
    expect(p.url.endsWith(SYNTH)).toBe(true);
    expect(p.echt).toBe(false);
    expect(p.bouchon).toBe(true);
    expect(groesse(journal())).toBe(vorher);   // une lecture du fichier aurait été refusée ET journalisée
  }, 120000);

  it("④ requête DIRECTE de l'URL du module de paie (sans importeur dans la page) : MESURÉ, le BOUCHON aussi, 0 refus", async () => {
    const dir = buehne(`./${SYNTH}`, { synth: true }); const vorher = groesse(journal());
    const r = await fetch(`${await starten(dir, { mitBouchon: true })}/${SYNTH}`); const t = await r.text();
    expect(r.status).toBe(200);
    expect(t.includes(ECHT)).toBe(false);
    expect(BOUCHON_DEFAUT.test(t)).toBe(true);
    expect(groesse(journal())).toBe(vorher);
  }, 120000);

  it("⑤ FILET : la même requête directe SANS le bouchon (configFile:false) → la WACHE refuse la lecture (refus voulu, au journal, ce fichier seul)", async () => {
    const dir = buehne(`./${SYNTH}`, { synth: true });
    const j = journal(); expect(/lohn/i.test(j)).toBe(false);
    const vorher = groesse(j);
    const r = await fetch(`${await starten(dir, { mitBouchon: false })}/${SYNTH}`); const t = await r.text();
    expect(t.includes(ECHT)).toBe(false);   // le fichier n'est pas servi
    expect(r.status).not.toBe(200);
    expect(groesse(j)).toBeGreaterThan(vorher);   // la wache a refusé ET journalisé
    // seules les lignes AJOUTÉES sont lues (noms de chemins, jamais de contenu) ; toutes visent ce fichier synthétique
    const fd = fs.openSync(j, "r"); const buf = Buffer.alloc(groesse(j) - vorher); fs.readSync(fd, buf, 0, buf.length, vorher); fs.closeSync(fd);
    const neu = buf.toString("utf8").trim().split("\n").map((l) => JSON.parse(l));
    expect(neu.length).toBeGreaterThanOrEqual(1);
    for (const z of neu) expect(z.chemin.endsWith(`/${SYNTH}`), z.chemin.split("/").pop()).toBe(true);
  }, 120000);

  it("③ MUTANT : sans le plugin (configFile:false) → le module sort tel quel, pas de bouchon (l'assertion ② est ROUGE)", async () => {
    const dir = buehne(`./${SYNTH}`, { synth: true }); const vorher = groesse(journal());
    const temoin = { name: "temoin-1219", enforce: "pre", load: (id) => (id.split("?")[0].endsWith(`/${SYNTH}`) ? `export default ${JSON.stringify(ECHT)};\n` : null) };   // sert par l'id : aucune lecture disque
    const p = await probe(await starten(dir, { mitBouchon: false, plugins: [temoin] }));
    expect(p.status1).toBe(200);
    expect(p.echt).toBe(true);
    expect(p.bouchon).toBe(false);
    expect(() => expect(p.bouchon).toBe(true)).toThrow();
    expect(groesse(journal())).toBe(vorher);
  }, 120000);
});
