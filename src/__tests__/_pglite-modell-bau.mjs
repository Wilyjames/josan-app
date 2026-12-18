// ============================================================
//  LOT H (11.11.2026) — LA FABRIQUE DE LA BASE MODÈLE (voir _pglite-modell.js).
//
//  Joue UNE fois, dans une PGlite d'origine et hors de tout banc, la suite
//  officielle : décor Supabase, migrations dans l'ordre de
//  scripts/lib/migrations-bootstrap.mjs, graine, droits de table — exactement
//  les textes que les bancs passent à `db.exec` (ils viennent des mêmes
//  modules). À des rangs choisis, l'image de la grappe est posée sur le disque
//  (dumpDataDir) avec les réglages de session à reposer au chargement.
//
//  Une image n'est publiée que si la session est NUE à ce rang : pas de rôle
//  pris, pas de table temporaire, pas d'écoute. Un texte qui tombe arrête la
//  fabrique à ce rang : ce qui précède reste utilisable, la suite se joue en
//  vrai dans les bancs, qui nomment alors le fichier fautif comme avant.
//
//  Lancement : par le premier worker qui ne trouve pas de modèle (détaché),
//  ou à la main :  node src/__tests__/_pglite-modell-bau.mjs [--attendre]
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";
import { PGlite } from "../../node_modules/@electric-sql/pglite/dist/index.js";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";

process.env.PGLITE_MODELL_BAU = "nie";   // la fabrique ne se relance pas elle-même
const { MODELL_ORT, kettenStart, kettenGlied, zeigerKurz } = await import("./_pglite-modell.js");
const { DECOR, SEED, MIG, migrationsListe, supabaseTischrechte } = await import("./bugs947/l15/_pglite-dekor.js");
const { ohneSupabaseExtension } = await import("../../scripts/lib/migrations-bootstrap.mjs");

const SIG = "ext:pgcrypto";
const sigKurz = zeigerKurz(SIG);   // rouge-t1 (13.12) : par fuseau (voir modellZone, _pglite-modell.js)
const ZEIGER = path.join(MODELL_ORT, `aktuell-${sigKurz}.json`);
const SCHLOSS = path.join(MODELL_ORT, `bau-${sigKurz}.schloss`);
const SCHLOSS_ALT_MS = 15 * 60 * 1000;

/** La suite officielle des textes, mot pour mot ce que les bancs jouent. */
export async function modellTexte() {
  const migs = migrationsListe();
  const texte = [DECOR, ...migs.map((f) => ohneSupabaseExtension(fs.readFileSync(path.join(MIG, f), "utf8")))];
  const nMig = texte.length;
  if (fs.existsSync(SEED)) texte.push(fs.readFileSync(SEED, "utf8"));
  const tisch = []; await supabaseTischrechte({ exec: async (sql) => { tisch.push(sql); } });
  texte.push(...tisch);
  return { texte, nMig, migs };
}

/** Les rangs où poser une image : la fin des migrations, puis chaque texte de queue ; avant, les dernières migrations
 *  (les bancs « sans la migration X » sautent presque toujours une migration récente), de plus en plus espacées. */
export function bildRaenge(nMig, nAlle) {
  const r = new Set();
  for (let i = nMig; i <= nAlle; i++) r.add(i);
  for (const zurueck of [3, 8, 15, 25, 40, 60, 90, 130, 180, 250]) if (nMig - zurueck > 1) r.add(nMig - zurueck);
  return [...r].sort((a, b) => a - b);
}

async function sitzungNackt(db) {
  //  C24 (18.12) : « pas de table temporaire » se lit sur les OBJETS du schéma temporaire de la session (tables, fonctions,
  //  types) ; le schéma lui-même reste nommé au catalogue une fois créé, même vidé (une migration qui pose puis retire
  //  son aide pg_temp.* laisse la session nue).
  const r = (await db.query(`select current_user = session_user as rolle,
    coalesce(pg_my_temp_schema(), 0) = 0 or not exists (
      select 1 from pg_class where relnamespace = pg_my_temp_schema()
      union all select 1 from pg_proc where pronamespace = pg_my_temp_schema()
      union all select 1 from pg_type where typnamespace = pg_my_temp_schema()) as temp,
    (select count(*) from pg_listening_channels()) = 0 as stumm`)).rows[0];
  return r.rolle && r.temp && r.stumm;
}
const sitzungLesen = async (db) =>
  (await db.query("select name, setting from pg_settings where source = 'session' order by name")).rows.map((x) => [x.name, x.setting]);

function schlossNehmen() {
  fs.mkdirSync(MODELL_ORT, { recursive: true });
  try { fs.mkdirSync(SCHLOSS); return true; } catch {
    try { if (Date.now() - fs.statSync(SCHLOSS).mtimeMs > SCHLOSS_ALT_MS) { fs.rmSync(SCHLOSS, { recursive: true, force: true }); fs.mkdirSync(SCHLOSS); return true; } } catch { /* un autre l'a pris */ }
    return false;
  }
}

export async function bauen({ leise = true } = {}) {
  const sag = (...a) => { if (!leise) console.log(...a); };
  const { texte, nMig } = await modellTexte();
  const glieder = {}; let h = kettenStart(SIG);
  const kette = texte.map((t) => (h = kettenGlied(h, t)));
  const ordnerKopf = kette[kette.length - 1].slice(0, 16);
  try {
    const z = JSON.parse(fs.readFileSync(ZEIGER, "utf8"));
    const { MODELL_ALTER_MS } = await import("./_pglite-modell.js");
    if (z.ordner.startsWith(ordnerKopf) && Date.now() - z.gebaut < MODELL_ALTER_MS / 2 && fs.existsSync(path.join(MODELL_ORT, z.ordner, "plan.json"))) { sag("modèle déjà prêt :", z.ordner); return z; }
  } catch { /* pas de modèle : on le fabrique */ }
  if (!schlossNehmen()) { sag("une autre fabrique tourne"); return null; }
  try {
    const gebaut = Date.now();
    const ordner = `${ordnerKopf}-${gebaut}`;
    const dir = path.join(MODELL_ORT, ordner);
    fs.mkdirSync(dir, { recursive: true });
    const raenge = new Set(bildRaenge(nMig, texte.length));
    const db = new PGlite({ extensions: { pgcrypto } });
    const bilder = [];
    let gut = 0;
    const bild = async (rang) => {
      if (!(await sitzungNackt(db))) return;
      const gzip = rang < nMig;   // les images de fin servent à presque tous : brutes (chargement plus court)
      const blob = await db.dumpDataDir(gzip ? "gzip" : "none");
      const datei = `bild-${rang}${gzip ? ".tgz" : ".tar"}`;
      fs.writeFileSync(path.join(dir, datei), Buffer.from(await blob.arrayBuffer()));
      bilder.push({ rang, datei, gzip, sitzung: await sitzungLesen(db) });
    };
    for (let i = 0; i < texte.length; i++) {
      try { await db.exec(texte[i]); } catch (e) { sag(`arrêt au rang ${i + 1} : ${String(e.message || e).split("\n")[0]}`); if (gut && !bilder.some((b) => b.rang === gut)) await bild(gut); break; }
      gut = i + 1; glieder[kette[i]] = gut;
      if (raenge.has(gut)) await bild(gut);
    }
    await db.close();
    fs.writeFileSync(path.join(dir, "plan.json"), JSON.stringify({ glieder, bilder }));
    const zeiger = { ordner, gebaut, start: kettenStart(SIG), raenge: bilder.map((b) => b.rang), texte: gut };
    fs.writeFileSync(ZEIGER + ".neu", JSON.stringify(zeiger)); fs.renameSync(ZEIGER + ".neu", ZEIGER);
    // les modèles d'avant ne servent plus à personne dès que leurs lecteurs ont fini : on garde le précédent, on retire les plus vieux
    const gezeigt = new Set(fs.readdirSync(MODELL_ORT).filter((n) => /^aktuell-[0-9a-f]{12}\.json$/.test(n)).map((n) => { try { return JSON.parse(fs.readFileSync(path.join(MODELL_ORT, n), "utf8")).ordner; } catch { return null; } }));   // rouge-t1 (13.12) : l’image pointée par un autre fuseau reste
    const alte = fs.readdirSync(MODELL_ORT).filter((n) => /^[0-9a-f]{16}-\d+$/.test(n) && n !== ordner && !gezeigt.has(n)).sort((a, b) => Number(b.split("-")[1]) - Number(a.split("-")[1]));
    for (const n of alte.slice(1)) fs.rmSync(path.join(MODELL_ORT, n), { recursive: true, force: true });
    sag(`modèle ${ordner} : ${gut}/${texte.length} textes, images aux rangs ${zeiger.raenge.join(", ")}, ${((Date.now() - gebaut) / 1000).toFixed(1)} s`);
    return zeiger;
  } finally { fs.rmSync(SCHLOSS, { recursive: true, force: true }); }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const z = await bauen({ leise: !process.argv.includes("--attendre") && !process.argv.includes("--dire") });
  process.exit(z || !process.argv.includes("--attendre") ? 0 : 1);
}
