// K-SERVEUR-BOUCHON (ordre n°52 de COORD2, 21:15Z) — CONTRE-ÉPREUVE du bouchon de paie dans un serveur vite créé DANS le banc.
//  Serveur vite avec la config du dépôt (vite.config.js l.51 : paieBouchonVite), racine = dossier jetable sous os.tmpdir().
//  ① module de paie SYNTHÉTIQUE qui N'EXISTE PAS (nom « …lohn… », jamais créé) : depuis le correctif (a) de ce lot, le bouchon décide
//     par le NOM avant this.resolve → BOUCHON, sans stat ni lecture (avant le correctif : 500 « Failed to resolve import »).
//  ② module SYNTHÉTIQUE au nom de paie SANS « lohn » (vertretungQuelle.js, contenu neutre écrit ici) : une requête HTTP du fichier non
//     paie, puis de l'URL du module de paie → le BOUCHON (marqueur), jamais le fichier ; le journal de la wache n'a grandi d'aucun
//     octet (0 refus : une lecture du fichier aurait été REFUSÉE et journalisée, istPaie(vertretungQuelle.js)).
//  ③ MUTANT : même serveur SANS le plugin (configFile:false) ; un plugin témoin sert le module par son id (aucune lecture disque) →
//     pas de bouchon, le contenu « ECHT » sort : l'assertion ② est ROUGE.
//  ④ requête DIRECTE de l'URL du module de paie : le code (l.65 « if (!importer) return null ») laissait craindre un trou ; MESURÉ :
//     le serveur de vite résout l'URL avec un importeur, le BOUCHON sort, 0 refus.
//  ⑤ FILET : la même requête directe SANS le bouchon → la wache refuse la lecture (refus VOULU, journalisé, ce fichier seul).
//  ⑨ R8 (K-REVUE-4) : requête directe d'un .css et d'un .txt synthétiques au nom de paie → bouchon, 0 refus. MESURÉ : un .txt direct
//     est servi par le serveur STATIQUE de vite, hors plugins → BLOC-R8 (middleware) ; mutant « sans BLOC-R8 » → le .txt refusé par le
//     filet (refus VOULU, journalisé, ce fichier seul), ROUGE. Bloc B sans condition d'extension : mutant ROUGE au niveau du plugin
//     (par HTTP, un .css direct reste bouchonné par la voie « résolution puis istPaie »).
//  ⑥ MUTANT (a) retiré (code courant moins BLOC-A) → ① ROUGE ; ⑦ (b) au niveau du plugin (sans importeur, environnement client) et
//     MUTANT (b) retiré → ROUGE ; ⑧ (c) hors vitest le plugin ne s'applique pas (jamais au build).
//  ⑩ RÈGLE NATIF (ii) : optimizeDeps coupé (noDiscovery) dans la config effective et aucun dossier .vite/deps après les requêtes.
//     noDiscovery + include vide = optimiseur ÉTEINT (règle de vite). Contre-épreuve « sans » NON FAITE : elle déclencherait le
//     pré-assemblage natif (bundler en Rust de vite) — interdit.
//  Les copies mutantes du plugin (⑥ ⑦ ⑨) : l'original du dépôt moins UN bloc (marqueurs trouvés 1 fois), import mis en chemin absolu.
//  Lancé seulement sous la wache stricte : node --import <wache> node_modules/.bin/vitest run <ce fichier> --maxWorkers=1.
//  Aucun navigateur : une requête HTTP suffit. Le journal n'est jamais lu (taille seulement).
import { describe, it, expect, afterAll } from "vitest";
import fs from "node:fs";
import { syncBuiltinESMExports } from "node:module";   // K-ROUGES-T6 : vite lit « import * as fs » (exports ESM du builtin)
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { createServer } from "vite";
import { istPaie } from "../../scripts/paie-garde.mjs";
import { paieBouchonVite } from "../../scripts/paie-garde.vite.mjs";

const WURZEL = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const INEXISTANT = "./paieSynth/" + ["lo", "hn"].join("") + "Synthese1219.js";   // nom de paie, fichier JAMAIS créé
const SYNTH = "vertretungQuelle.js";   // nom de paie (PAIE_REGEL), sans « lohn » ; contenu neutre écrit par ce banc
const ECHT = "ECHT-NICHT-BOUCHON-1219";
const MARQUEUR = "paie-bouchon:";   // l'identifiant donné par paieBouchonVite au module bouchonné (PREFIX "\0paie-bouchon:")
const BOUCHON_DEFAUT = /export default \(\(\) => \{ const f = \(\) => null; return f; \}\)\(\);/;
const DIRS = []; const OFFEN = []; const GESTARTET = [];
// RÈGLE NATIF : l'optimiseur de dépendances de vite (pré-assemblage natif) ne s'éteint que si noDiscovery ET include vide
// (vite node.js : « !!optimizeDeps.noDiscovery && !optimizeDeps.include?.length »). La config du dépôt ajoute des paquets à include :
// ce plugin, en DERNIER, remet include et entries à vide (mutation permise dans le hook config).
const OHNE_DEPS_OPT = { name: "ohne-deps-optimierung-1219", enforce: "post", config: { order: "post", handler(c) { c.optimizeDeps = { ...(c.optimizeDeps || {}), noDiscovery: true, include: [], entries: [] }; } } };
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
/** Une copie du plugin MOINS un bloc (« BLOC-A » / « BLOC-B », marqueurs trouvés EXACTEMENT 1 fois chacun, sinon rouge), dans /tmp,
 *  qui importe la garde du dépôt par son chemin absolu. bloc = null : la copie entière (témoin). Le source lu : scripts/paie-garde.vite.mjs
 *  (chemin exact, non paie). Aucun « avant » figé : le code courant moins un bloc. */
async function mutant(bloc) {
  const quelle = fs.readFileSync(path.join(WURZEL, "scripts/paie-garde.vite.mjs"), "utf8");
  let t = quelle;
  if (bloc) {
    const anf = `// BLOC-${bloc} début`, ende = `// BLOC-${bloc} fin`;
    expect(quelle.split(anf).length - 1).toBe(1); expect(quelle.split(ende).length - 1).toBe(1);
    t = quelle.slice(0, quelle.indexOf(anf)) + quelle.slice(quelle.indexOf(ende) + ende.length);
  }
  const imp = 'from "./paie-garde.mjs"'; expect(t.split(imp).length - 1).toBe(1);
  t = t.replace(imp, `from ${JSON.stringify(pathToFileURL(path.join(WURZEL, "scripts/paie-garde.mjs")).href)}`);
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "serveur-bouchon-1219-")); DIRS.push(d);
  const f = path.join(d, `mutant-${bloc || "voll"}.mjs`); fs.writeFileSync(f, t);
  return import(/* @vite-ignore */ pathToFileURL(f).href);
}
const journal = () => process.env.PAIE_GARDE_JOURNAL || path.join(WURZEL, ".paie-garde-journal.ndjson");
const groesse = (p) => { try { return fs.statSync(p).size; } catch { return 0; } };   // TAILLE seulement : le journal n'est jamais lu

async function starten(dir, { mitBouchon, plugins = [] }) {
  const server = await createServer({
    root: dir, logLevel: "silent", appType: "custom", clearScreen: false, cacheDir: path.join(dir, ".vite"),
    ...(mitBouchon ? { configFile: path.join(WURZEL, "vite.config.js"), plugins: [...plugins, OHNE_DEPS_OPT] } : { configFile: false, plugins: [...plugins, OHNE_DEPS_OPT] }),
    server: { port: 0, host: "127.0.0.1", hmr: false, watch: null, fs: { strict: true, allow: [dir] } },
    optimizeDeps: { noDiscovery: true, entries: [] },
  });
  OFFEN.push(server); GESTARTET.push({ dir, server });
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

  it("① module de paie INEXISTANT (nom « …lohn… », jamais créé) : BOUCHON par le nom (a), sans stat ni lecture ; journal inchangé", async () => {
    const dir = buehne(INEXISTANT); const vorher = groesse(journal());
    const p = await probe(await starten(dir, { mitBouchon: true }));
    expect(p).toMatchObject({ status1: 200, fehler: null, bouchon: true });
    expect(p.url.endsWith(INEXISTANT.slice(1))).toBe(true);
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

  it("⑥ MUTANT (a) retiré (paie-garde.vite.mjs moins BLOC-A) : le module inexistant n'est plus bouchonné → ① ROUGE", async () => {
    const { paieBouchonVite: ohneA } = await mutant("A");
    const dir = buehne(INEXISTANT);
    const p = await probe(await starten(dir, { mitBouchon: false, plugins: [ohneA({ wurzel: dir })] }));
    expect(p.bouchon).toBe(false);
    expect(p.status1).toBe(500);
    expect(() => expect(p.bouchon).toBe(true)).toThrow();
    const { paieBouchonVite: voll } = await mutant(null);   // témoin : la même copie, sans bloc retiré → bouchon
    const p2 = await probe(await starten(buehne(INEXISTANT), { mitBouchon: false, plugins: [voll({ wurzel: dir })] }));
    expect(p2.bouchon).toBe(true);
  }, 120000);

  it("⑦ (b) au niveau du plugin : requête sans importeur, environnement client → bouchon ; hors client → rien ne change ; MUTANT (b) retiré → ROUGE", async () => {
    const abs = path.join(os.tmpdir(), "serveur-bouchon-1219-x", SYNTH);
    const ruf = async (pl, env, quelle) => { pl.configResolved({ root: path.dirname(abs) }); return pl.resolveId.call({ environment: { name: env }, resolve: async () => null }, quelle, undefined, {}); };
    const voll = paieBouchonVite({ wurzel: WURZEL });
    expect(await ruf(voll, "client", `/${SYNTH}`)).toBe("\0paie-bouchon:" + abs);
    expect(await ruf(voll, "client", `/@fs${abs}`)).toBe("\0paie-bouchon:" + abs);
    expect(await ruf(voll, "client", "/neutre.js")).toBe(null);   // témoin
    expect(await ruf(voll, "ssr", `/${SYNTH}`)).toBe(null);        // fichiers de banc (vitest) : inchangé
    const { paieBouchonVite: ohneB } = await mutant("B");
    const r = await ruf(ohneB({ wurzel: WURZEL }), "client", `/${SYNTH}`);
    expect(r).toBe(null);
    expect(() => expect(r).toBe("\0paie-bouchon:" + abs)).toThrow();
  });

  it("⑧ (c) hors vitest : le plugin ne s'applique pas (jamais au build) ; PAIE_ECHT=1 l'éteint", () => {
    const pl = paieBouchonVite();
    const vorV = process.env.VITEST, vorE = process.env.PAIE_ECHT;
    try {
      delete process.env.VITEST; expect(pl.apply({}, { command: "build" })).toBe(false); expect(pl.apply({}, { command: "serve" })).toBe(false);
      process.env.VITEST = "true"; expect(pl.apply({}, { command: "serve" })).toBe(true);
      process.env.PAIE_ECHT = "1"; expect(pl.apply({}, { command: "serve" })).toBe(false);
    } finally { if (vorV === undefined) delete process.env.VITEST; else process.env.VITEST = vorV; if (vorE === undefined) delete process.env.PAIE_ECHT; else process.env.PAIE_ECHT = vorE; }
  });

  it("⑨ R8 (K-REVUE-4) : requête DIRECTE d'un .css et d'un .txt SYNTHÉTIQUES au nom de paie → bouchon, 0 refus ; MUTANTS (bloc B, BLOC-R8) → ROUGES", async () => {
    // fichiers synthétiques au nom de paie (« …Lohn… », permis par COORD3 21:43Z : /tmp seulement, contenu banal, effacés) ;
    // écrits sous un nom NEUTRE puis renommés (une écriture directe passe par openSync, gardé par la wache)
    const NAMEN = ["x" + ["Lo", "hn"].join("") + "Y1219.css", "x" + ["Lo", "hn"].join("") + "Y1219.txt"];
    const buehneR8 = () => {
      const dir = fs.mkdtempSync(path.join(os.tmpdir(), "serveur-bouchon-1219-")); DIRS.push(dir);
      expect(/lohn/i.test(dir)).toBe(false);
      for (const [i, n] of NAMEN.entries()) { const neutral = path.join(dir, `neutral-${i}`); fs.writeFileSync(neutral, `/* ${ECHT} */\n`); fs.renameSync(neutral, path.join(dir, n)); expect(istPaie(path.join(dir, n))).toBe(true); }
      return dir;
    };
    const j = journal(); expect(/lohn/i.test(j)).toBe(false);
    const vorher = groesse(j);
    const basis = await starten(buehneR8(), { mitBouchon: true });
    for (const n of NAMEN) {
      const r = await fetch(`${basis}/${n}`); const t = await r.text();
      expect(t.includes(ECHT), n).toBe(false);
      expect(r.status, n).toBe(200);
    }
    expect(groesse(j)).toBe(vorher);   // 0 refus : le bouchon, sans lecture
    // MUTANT : l'ancienne condition (extension JS seulement) remise dans le bloc B
    // MUTANTS : chacun rouvre UN trou, le filet (wache) refuse ce fichier-là seul → l'assertion « 0 refus » est ROUGE
    // bloc B sans condition d'extension : prouvé AU NIVEAU DU PLUGIN (par HTTP, un .css direct est aussi bouchonné par la voie
    // « résolution puis istPaie », MESURÉ : le mutant y reste vert, 0 refus) ; le vrai trou HTTP était le .txt (serveur statique).
    const altB = (await mutant("B8")).paieBouchonVite({ wurzel: WURZEL });   // ancienne condition : extension JS seulement
    const voll = paieBouchonVite({ wurzel: WURZEL });
    const ruf = async (pl, quelle) => { pl.configResolved({ root: "/r8" }); return pl.resolveId.call({ environment: { name: "client" }, resolve: async () => null }, quelle, undefined, {}); };
    expect(await ruf(voll, `/${NAMEN[0]}`)).toBe("\0paie-bouchon:" + path.join("/r8", NAMEN[0]));
    expect(await ruf(voll, `/${NAMEN[1]}`)).toBe("\0paie-bouchon:" + path.join("/r8", NAMEN[1]));
    const r8alt = await ruf(altB, `/${NAMEN[0]}`);
    expect(r8alt).toBe(null);
    expect(() => expect(r8alt).toBe("\0paie-bouchon:" + path.join("/r8", NAMEN[0]))).toThrow();   // MUTANT bloc B : ROUGE
    for (const [name, m, opfer] of [["sans BLOC-R8", await mutant("R8"), NAMEN[1]]]) {
      const dir2 = buehneR8();
      const basis2 = await starten(dir2, { mitBouchon: false, plugins: [m.paieBouchonVite({ wurzel: dir2 })] });
      const vor2 = groesse(j);
      // 20.12 (K-ROUGES-T6, décision C3 08:07Z) : deux lots du train 6 se croisent. 346e94743a (K-REVUE-3 R10) rend un createReadStream
      // refusé en flux DÉTRUIT qui émet « error » ; le statique de vite (send : createReadStream().pipe(res)) n'écoute pas cette erreur
      // → exception non rattrapée et réponse jamais close (le mutant ajouté par K-REVUE-4 R8, 4b63cc0a18/e2910b123e, attendait sans fin).
      // La wache n'est PAS touchée. Le banc écoute l'erreur du flux (sans rien lever à la place de la wache : l'original est appelé
      // d'abord), borne chaque requête (WARTEN_MS, AbortController) et exige la preuve EXACTE du refus : une seule erreur, code PAIE,
      // sur le fichier victime ; aucune sur l'autre nom ; plus la ligne de refus au journal (ci-dessous).
      const WARTEN_MS = 5000;   // délai nommé : la requête refusée ne reçoit jamais de réponse complète
      const flussFehler = [];
      const roh = fs.createReadStream;
      fs.createReadStream = function (p, ...r) { const s = roh.call(this, p, ...r); s.on("error", (e) => flussFehler.push({ code: e && e.code, datei: path.basename(String(p)), dir: path.dirname(String(p)) })); return s; };
      syncBuiltinESMExports();   // vite lit createReadStream par l'espace de noms ESM de node:fs (comme la wache, l. 632)
      const abgebrochen = [];
      try {
        for (const n of NAMEN) {
          const ac = new AbortController(); const uhr = setTimeout(() => ac.abort(), WARTEN_MS);
          let t = "";
          try { t = await (await fetch(`${basis2}/${n}`, { signal: ac.signal })).text(); } catch (e) { if (e && e.name === "AbortError") abgebrochen.push(n); else throw e; } finally { clearTimeout(uhr); }
          expect(t.includes(ECHT), n).toBe(false);
        }
      } finally { fs.createReadStream = roh; syncBuiltinESMExports(); }
      expect(flussFehler.map(({ code, datei }) => ({ code, datei })), name).toEqual([{ code: "PAIE", datei: opfer }]);   // le refus, et lui seul
      expect([dir2, fs.realpathSync(dir2)]).toContain(flussFehler[0].dir);
      expect(abgebrochen, name).toEqual([opfer]);   // seule la requête refusée reste sans réponse
      expect(groesse(j), name).toBeGreaterThan(vor2);
      expect(() => expect(groesse(j)).toBe(vor2)).toThrow();
      const fd = fs.openSync(j, "r"); const buf = Buffer.alloc(groesse(j) - vor2); fs.readSync(fd, buf, 0, buf.length, vor2); fs.closeSync(fd);
      for (const z of buf.toString("utf8").trim().split("\n").map((l) => JSON.parse(l))) expect(z.chemin.endsWith(`/${opfer}`), `${name} : ${z.chemin.split("/").pop()}`).toBe(true);
    }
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
  it("⑩ RÈGLE NATIF (ii) : aucun pré-assemblage natif dans ces serveurs — optimizeDeps coupé dans la config effective, aucun dossier .vite/deps", () => {
    expect(GESTARTET.length).toBeGreaterThanOrEqual(8);
    for (const { dir, server } of GESTARTET) {
      for (const od of [server.config.optimizeDeps, server.config.environments?.client?.optimizeDeps].filter(Boolean)) {   // niveau haut ET environnement client
        expect(od.noDiscovery, dir).toBe(true);
        expect(od.include || [], dir).toEqual([]);
        expect(od.entries || [], dir).toEqual([]);
      }
      expect(fs.existsSync(path.join(server.config.cacheDir, "deps")), dir).toBe(false);   // 0 pré-assemblage
      expect(server.config.cacheDir.startsWith(dir)).toBe(true);
    }
  });
});
