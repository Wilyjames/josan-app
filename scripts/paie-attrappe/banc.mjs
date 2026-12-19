// ============================================================
//  ATTRAPE DE PAIE · BANC (PLANSPIEL-2, 19.12.2026) — prouve que l'attrape ne lit AUCUN fichier de paie, et qu'elle
//  suffit à charger un banc de l'app sous surveillance ; contre-épreuves : la surveillance attrape bien une lecture de
//  paie, et sans l'attrape le même banc est refusé.
//  Usage : TZ=UTC node scripts/paie-attrappe/banc.mjs   (puis TZ=Europe/Berlin)   → « VERT : n OK, 0 ROT »
//  Le fichier sert aussi de surveillant léger quand il est chargé par --import avec PAIE_ATTRAPPE_WACHE=1 : toute
//  LECTURE d'un chemin de paie lève (la lecture n'a jamais lieu), et « [attrappe-wache] N lectures, 0 paie » en sortie.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import cp from "node:child_process";
import { syncBuiltinESMExports } from "node:module";
import { fileURLToPath } from "node:url";

const SELBST = fileURLToPath(import.meta.url);
const HAUPT = process.argv[1] && path.resolve(process.argv[1]) === SELBST;

// ---------- surveillant léger (mode --import) ----------
if (!HAUPT && process.env.PAIE_ATTRAPPE_WACHE === "1") {
  const { istPaie } = await import("./noms.mjs");
  let n = 0;
  const garde = (orig) => function (p, ...r) { if (istPaie(p)) { const e = new Error(`garde de paie : lecture refusée (${String(p).split("/").pop()})`); e.code = "PAIE"; throw e; } n++; return orig.call(this, p, ...r); };
  for (const f of ["readFileSync", "readFile", "openSync", "createReadStream"]) fs[f] = garde(fs[f]);
  fs.promises.readFile = garde(fs.promises.readFile);
  syncBuiltinESMExports();
  const no = process.env.NODE_OPTIONS || "";
  if (!no.includes(SELBST)) process.env.NODE_OPTIONS = `${no} --import ${SELBST}`.trim();
  process.on("exit", () => process.stderr.write(`[attrappe-wache] ${n} lectures, 0 paie\n`));
}

if (HAUPT) {
  const { paieNamen, istPaie, bouchonModul, bouchonObjekt, WURZEL } = await import("./noms.mjs");
  const { paieAttrappe } = await import("./vite-plugin.mjs");
  let ok = 0, rot = 0;
  const pruef = (bed, txt) => { if (bed) { ok++; console.log(`OK   ${txt}`); } else { rot++; console.log(`ROT  ${txt}`); } };

  // 1. la règle reconnaît la paie par le NOM, casse comprise
  const JA = ["src/lib/lohn.js", "src/lib/lohnsaetze.js", "src/modules/lohn/x/y.js", "src/components/LohnAusgleichHinweis.jsx", "docs/schalter/lohn-abc.md",
    "src/modules/abwesenheit/components/AbwesenheitenView.jsx", "src/lib/woche.js", "src/x/vertretungQuelle.js", "src/x/lohnPruefung.js", "src/modules/zeitbefund/maLohnSicht.js", "dist/assets/Lohn-abc.js",
    "src/a/bLohnC.js", "src/modules/ln/xdigitalOhneDokument.js", "src/modules/stammdaten/austrittLohnGlocke.js", "src/modules/ln/sub/digitalOhneDokument.js"];   // contre-épreuve 13:18Z : tout autre chemin /lohn/i reste de la paie
  const NEIN = ["src/lib/wochen.js", "src/lib/geld.js", "src/modules/planspiel1215/host/innen.js", "scripts/paie-attrappe/noms.mjs",
    "src/modules/ln/digitalOhneDokument.js", "src/modules/planspiel1215/lesen/innen/signalOhneAblauf.js"];   // 13:18Z : les 2 chemins exacts ne sont pas de la paie
  pruef(JA.every(istPaie), `règle : ${JA.length} chemins de paie reconnus (casse comprise)`);
  pruef(!NEIN.some(istPaie), `règle : ${NEIN.length} chemins non-paie laissés`);

  // 2. la table des noms : 0 lecture de paie (chaque lecture est relevée)
  const gelesen = [];
  const orig = { rfs: fs.readFileSync, rf: fs.readFile, os: fs.openSync, crs: fs.createReadStream, prf: fs.promises.readFile };
  const alle = [];
  const zaehl = (o) => function (p, ...r) { alle.push(String(p)); if (istPaie(p)) throw Object.assign(new Error("PAIE " + p), { code: "PAIE" }); return o.call(this, p, ...r); };
  fs.readFileSync = zaehl(orig.rfs); fs.readFile = zaehl(orig.rf); fs.openSync = zaehl(orig.os); fs.createReadStream = zaehl(orig.crs); fs.promises.readFile = zaehl(orig.prf);
  let tabelle = null, fehler = null;
  try { tabelle = paieNamen({ gelesen }); } catch (e) { fehler = e; }
  pruef(!fehler, `table des noms construite sans refus${fehler ? " — " + fehler.message : ""}`);
  pruef(alle.length > 0 && alle.filter(istPaie).length === 0, `table : ${alle.length} lectures, ${alle.filter(istPaie).length} de paie`);
  pruef(gelesen.length > 0 && !gelesen.some(istPaie), `table : ${gelesen.length} fichiers source lus, tous non-paie`);
  const kp = tabelle && tabelle.get("src/lib/lohnKontoProfile.js");
  pruef(!!kp && kp.namen.includes("kontoProfile") && kp.namen.includes("istLohnRecht"), "table : lohnKontoProfile → kontoProfile, istLohnRecht (tirés des importeurs)");
  pruef(!!tabelle && tabelle.has("src/lib/woche.js") && tabelle.get("src/lib/woche.js").namen.length > 0, "table : woche.js présent avec ses noms");
  pruef(!!tabelle && [...tabelle.keys()].every(istPaie), `table : ${tabelle ? tabelle.size : 0} entrées, toutes de paie (aucun module non-paie bouchonné)`);

  // 3. contre-épreuve du relevé : une lecture de paie demandée EST attrapée (et n'a pas lieu)
  let attrape = false; const vorher = alle.length;
  try { fs.readFileSync(path.join(WURZEL, "src/lib/lohnKontoProfile.js"), "utf8"); } catch (e) { attrape = e.code === "PAIE"; }
  pruef(attrape && alle.length === vorher + 1, "contre-épreuve : une lecture de paie demandée est refusée avant d'avoir lieu");

  // 4. bouchons : module généré et objet, sans montant
  const code = bouchonModul(kp);
  pruef(/export const kontoProfile = \(\) => \[\];/.test(code) && /export default function PaieAttrappe/.test(code), "bouchon ES : kontoProfile → [] et défaut qui ne rend rien");
  const obj = bouchonObjekt(kp);
  pruef(Array.isArray(obj.kontoProfile()) && obj.istLohnRecht() === false && obj.default() === null, "bouchon objet : kontoProfile() = [], istLohnRecht() = false, défaut → null");
  pruef(!/\d/.test(code.replace(/^\/\/.*$/m, "")), "bouchon : aucun chiffre (aucun montant)");

  // 5. plugin vite : paie → module généré, non-paie → null ; 0 lecture de paie
  const pl = paieAttrappe(); const v2 = alle.length;
  const a = pl.load(path.join(WURZEL, "src/lib/lohnKontoProfile.js") + "?import");
  const b = pl.load(path.join(WURZEL, "src/modules/planspiel1215/host/innen.js"));
  pruef(typeof a === "string" && a.includes("export const kontoProfile") && b === null, "plugin : la paie est servie générée, le reste passe");
  pruef(alle.slice(v2).filter(istPaie).length === 0, "plugin : 0 lecture de paie");
  Object.assign(fs, { readFileSync: orig.rfs, readFile: orig.rf, openSync: orig.os, createReadStream: orig.crs }); fs.promises.readFile = orig.prf;

  // 6. de bout en bout : un banc de l'app sous surveillant — VERT avec l'attrape, REFUSÉ sans (contre-épreuve)
  const BANK = "src/modules/planspiel1215/__tests__/planspiel-1215-garde/garde-aus-octet.test.jsx";
  const lauf = (mitAttrappe) => cp.spawnSync(process.execPath, ["--import", SELBST, "node_modules/.bin/vitest", "run", BANK, "--maxWorkers=1",
    ...(mitAttrappe ? ["--config", "scripts/paie-attrappe/vitest.config.mjs"] : [])],
  { cwd: WURZEL, encoding: "utf8", env: { ...process.env, PAIE_ATTRAPPE_WACHE: "1", NODE_OPTIONS: "" }, timeout: 900000 });
  const mit = lauf(true); const mo = (mit.stdout || "") + (mit.stderr || "");
  pruef(mit.status === 0 && /Tests\s+\d+ passed/.test(mo) && !/failed|skipped/.test(mo) && !/lecture refusée/.test(mo), `avec l'attrape : ${BANK.split("/").pop()} VERT sous surveillant (${(mo.match(/Tests\s+(\d+ passed)/) || [])[1] || "?"})`);
  const ohne = lauf(false); const oo = (ohne.stdout || "") + (ohne.stderr || "");
  pruef(ohne.status !== 0 && /garde de paie : lecture refusée/.test(oo), "contre-épreuve : sans l'attrape, le même banc est REFUSÉ par le surveillant (aucune paie lue)");

  console.log(`\n${rot ? "ROUGE" : "VERT"} : ${ok} OK, ${rot} ROT`);
  process.exit(rot ? 1 : 0);
}
