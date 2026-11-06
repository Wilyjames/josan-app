// ============================================================
//  V10 · STAGING-SOL — le sol de mesure de staging, posé depuis la production.
//
//  10.09.2026. Staging et production servent désormais le MÊME build
//  (docs/EIN-BUILD-ZWEI-WELTEN.md) ; un rejeu d'écran sur staging ne vaut
//  preuve de production que si le SOL est là : les 9 témoins de mesure
//  (reset-september.mjs MESSZEUGEN), leurs mois de paie, leurs semaines de
//  plan, leurs Ist-Zeiten — et les comptes de campagne p-rolle-* (le
//  Schirm du 10.09 07 h 05 : 37 rouges sur 74, toutes pour cette cause).
//
//  CE QUE FAIT CET OUTIL :
//    --pruefen (défaut) : l'INVENTAIRE, lecture seule, des deux projets —
//        clefs app_state par famille et par taille, témoins présents ou
//        non dans app:stammdaten, comptes p-rolle-* présents ou non.
//    --spiegel --anwenden : copie de production vers staging les clefs de
//        la MAISON et du MOUVEMENT que les sondes lisent (liste SPIEGEL ci-
//        dessous), clef par clef, avec sauvegarde préalable de chaque clef
//        de staging sous `backup:staging-sol:<clef>:<horodatage>`. Jamais
//        les sauvegardes, jamais les fichiers, jamais le chat, jamais les
//        clefs de cache (geo:, route:, sw:, version:). La PRODUCTION n'est
//        JAMAIS écrite : une seule fonction écrit, et elle refuse la ref
//        de production.
//
//  LES SECRETS ne passent par aucune sortie : le jeton sbp_ vient du coffre
//  Windows (jeton-lesen.ps1, npx supabase login), comme pour tous les outils
//  de balayage. Les comptes p-rolle-* se posent avec rollen-konten.mjs
//  --staging (mot de passe du coffre DPAPI, jamais imprimé).
//
//    --zeugen --anwenden : sème sur staging les 9 témoins de mesure
//        (MESSZEUGEN) qui n'y sont pas : fiche Mitarbeiter (contrat d'après
//        le nom, Lohnsteuerklasse canonique) et Grundlohn canonique
//        (schirm/semis-soll.mjs). Depuis le reset d'usine de la production,
//        ils n'existent plus nulle part : ils se sèment, ils ne se copient
//        pas. P-R01-VOLLZEIT garde l'id `w3a8s42` que le compte q26
//        (rollen-konten.mjs) désigne. Une fiche déjà présente n'est pas
//        touchée ; les taux canoniques sont (re)posés.
//
//  Usage :
//    node scripts/v10/balayage/staging-sol.mjs                  (inventaire)
//    node scripts/v10/balayage/staging-sol.mjs --zeugen --anwenden
//    node scripts/v10/balayage/staging-sol.mjs --spiegel        (plan de copie, rien d'écrit)
//    node scripts/v10/balayage/staging-sol.mjs --spiegel --anwenden
// ============================================================
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import process from "node:process";
import { MESSZEUGEN, sqlText, STAMMDATEN_KEY } from "./reset-september.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const APP_STATE = "public.app_state";
const MEIN_PRAEFIX = "backup:staging-sol";

const args = process.argv.slice(2);
//  06.11.2026 (décision du coordinateur) : STAGING SEULEMENT. Toute --welt autre
//  que staging est refusée, nommée, rc 2, AVANT toute connexion (ni jeton, ni .env).
//  Tour 3 (m-4) : la vérification et main() ne jouent QUE si l'outil est lancé
//  directement (if-main) ; un import ne lit rien, ne lance rien, ne sort pas.
export const STAGING_REFUS = (w, espace = false) => `REFUS : staging-sol — outil « staging seulement » : --welt${espace ? " " : "="}${w} refusé (${espace ? "forme espacée : écrire --welt=staging ; " : ""}seul staging s'écrit, la production jamais). Aucune connexion, rien n'est écrit.`;
/** Le refus du monde, ou null : toute --welt (forme espacée comprise) autre que --welt=staging. */
export function stagingPruefen(argv) {
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!/^--welt(?:=|$)/.test(a)) continue;
    if (!a.includes("=")) return STAGING_REFUS(argv[i + 1] ?? "", true);
    const w = a.slice(a.indexOf("=") + 1);
    if (w !== "staging") return STAGING_REFUS(w);
  }
  return null;
}
const ANWENDEN = args.includes("--anwenden");
const SPIEGEL = args.includes("--spiegel");
const ZEUGEN = args.includes("--zeugen");

// ---------- LES CLEFS QUI FONT LE SOL (et rien d'autre) ----------
const SPIEGEL_KEYS = new Set([
  "app:stammdaten", "state:lohnsaetze", "state:fuhrpark", "state:material", "state:unterkunft",
  "state:unterkunft_zuordnungen", "state:unterkunft_vertraege", "state:unterkunft_zahlungen",
  "state:verwaltung", "state:personalakte", "state:qualis", "state:dispoprofiles",
  "plan:index", "state:lohn", "state:ist", "state:anwesen", "state:wa", "state:psaq",
  "state:erinner", "state:warueck", "state:nachweis", "state:conf2", "state:conf",
  "state:antraege", "state:eventlog", "state:notation", "state:finanzen", "state:todos",
  "state:kosten", "state:projekte", "state:abschluss", "state:kraftstoff", "state:fahrgemeinschaft",
  "state:fahrgemeinschaften", "state:fg_vorschlaege", "state:fg_regeln", "state:fg_probleme",
  "state:durchfuehrung", "state:material_bewegungen", "state:dokumente", "state:schulungen",
]);
const SPIEGEL_PRAEFIXE = ["plan:week:"];
const NIE = ["backup:", "file:", "chat:", "demo:", "geo:", "route:", "sw:", "version:", "state:msgs"];
const spiegelbar = (k) => !NIE.some((p) => k.startsWith(p)) && (SPIEGEL_KEYS.has(k) || SPIEGEL_PRAEFIXE.some((p) => k.startsWith(p)));

// ---------- LA SERRURE ----------
function jetonLesen() {
  const j = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(ici, "jeton-lesen.ps1")],
    { encoding: "utf8", timeout: 60_000, windowsHide: true }).trim();
  if (!j.startsWith("sbp_")) throw new Error("jeton sbp_ absent du coffre Windows (npx supabase login)");
  return j;
}
function refs() {
  const env = readFileSync(join(repo, ".env"), "utf8");
  const lire = (n) => { const m = env.match(new RegExp(`${n}\\s*=\\s*"?https://([a-z0-9]+)\\.supabase\\.co`)); return m ? m[1] : null; };
  const prod = lire("VITE_SUPABASE_URL_PRODUKTION") || lire("VITE_SUPABASE_URL");
  const staging = lire("VITE_SUPABASE_URL_STAGING");
  if (!prod || !staging) throw new Error(".env : VITE_SUPABASE_URL_PRODUKTION et VITE_SUPABASE_URL_STAGING sont requis");
  if (prod === staging) throw new Error(".env : les deux mondes pointent la même base");
  return { prod, staging };
}
async function sql(jeton, ref, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST", headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }), signal: AbortSignal.timeout(180_000),
  });
  const texte = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} (${ref.slice(0, 4)}…) : ${texte.slice(0, 300)}`);
  return JSON.parse(texte);
}
let REF_PROD = null;
async function schreiben(jeton, ref, query) {
  if (!ANWENDEN) throw new Error("SERRURE : --anwenden absent, aucune écriture");
  if (ref === REF_PROD) throw new Error("SERRURE : la production ne s'écrit JAMAIS depuis cet outil");
  return sql(jeton, ref, query);
}

// ---------- L'INVENTAIRE ----------
const famille = (k) => {
  const i = k.indexOf(":"); const p = i > 0 ? k.slice(0, i + 1) : k;
  if (k.startsWith("plan:week:")) return "plan:week:";
  if (k.startsWith("chat:konv:")) return "chat:konv:";
  return p;
};
async function inventaire(jeton, ref) {
  const rows = await sql(jeton, ref, `select key, length(value) as taille, version from ${APP_STATE} order by key`);
  const fam = {};
  for (const r of rows) { const f = famille(r.key); fam[f] = fam[f] || { n: 0, octets: 0 }; fam[f].n += 1; fam[f].octets += Number(r.taille || 0); }
  const sd = await sql(jeton, ref, `select value from ${APP_STATE} where key = ${sqlText(STAMMDATEN_KEY)}`);
  let zeugen = [], mitarbeiter = 0;
  try {
    const v = JSON.parse(sd[0].value); const liste = Array.isArray(v.mitarbeiter) ? v.mitarbeiter : [];
    mitarbeiter = liste.length; const namen = new Set(liste.map((m) => m && m.name));
    zeugen = MESSZEUGEN.filter((z) => namen.has(z));
  } catch { /* stammdaten absentes ou illisibles */ }
  const konten = await sql(jeton, ref, `select email from auth.users where email like '%@josan-test.invalid' order by email`);
  return { rows, fam, zeugen, mitarbeiter, konten: konten.map((k) => k.email) };
}
const mo = (n) => `${(n / 1_000_000).toFixed(2)} Mo`;

const main = async () => {
  const jeton = jetonLesen();
  const R = refs(); REF_PROD = R.prod;
  console.log(`production ${R.prod.slice(0, 4)}… · staging ${R.staging.slice(0, 4)}… · mode ${ANWENDEN ? "--ANWENDEN (staging sera ÉCRIT)" : "lecture seule"}`);
  const P = await inventaire(jeton, R.prod);
  const S = await inventaire(jeton, R.staging);
  for (const [nom, I] of [["PRODUCTION", P], ["STAGING", S]]) {
    console.log(`\n── ${nom} : ${I.rows.length} clef(s), ${mo(I.rows.reduce((a, r) => a + Number(r.taille || 0), 0))}`);
    for (const [f, x] of Object.entries(I.fam).sort((a, b) => b[1].octets - a[1].octets).slice(0, 18))
      console.log(`   ${f.padEnd(24)} ${String(x.n).padStart(5)} clef(s)  ${mo(x.octets).padStart(10)}`);
    console.log(`   Mitarbeiter dans app:stammdaten : ${I.mitarbeiter} · témoins présents : ${I.zeugen.length}/${MESSZEUGEN.length}${I.zeugen.length ? " (" + I.zeugen.join(", ") + ")" : ""}`);
    console.log(`   comptes p-rolle-* (auth.users) : ${I.konten.length}${I.konten.length ? " — " + I.konten.join(", ") : ""}`);
  }
  if (ZEUGEN) { await zeugenSaeen(jeton, R.staging, S); return; }
  if (!SPIEGEL) { console.log("\n(inventaire seul — --spiegel pour le plan de copie, --zeugen pour les témoins, --anwenden pour appliquer)"); return; }

  // ---------- LE PLAN DE COPIE ----------
  const prodMap = new Map(P.rows.map((r) => [r.key, r]));
  const stagMap = new Map(S.rows.map((r) => [r.key, r]));
  const aCopier = P.rows.filter((r) => spiegelbar(r.key));
  console.log(`\n── PLAN : ${aCopier.length} clef(s) de production vers staging, ${mo(aCopier.reduce((a, r) => a + Number(r.taille || 0), 0))}`);
  const neu = aCopier.filter((r) => !stagMap.has(r.key)).length;
  console.log(`   ${neu} nouvelle(s) sur staging, ${aCopier.length - neu} remplacée(s) (chacune sauvegardée avant sous ${MEIN_PRAEFIX}:<clef>:<ts>)`);
  const hors = P.rows.filter((r) => !spiegelbar(r.key)).length;
  console.log(`   ${hors} clef(s) de production NON copiées (sauvegardes, fichiers, chat, caches, hors liste)`);
  if (!ANWENDEN) { console.log("\n--pruefen : rien n'a été écrit."); return; }

  // ---------- L'ÉCRITURE, clef par clef, staging seulement ----------
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  let n = 0, gesichert = 0;
  for (const r of aCopier) {
    const v = await sql(jeton, R.prod, `select value from ${APP_STATE} where key = ${sqlText(r.key)}`);
    const value = v[0] && v[0].value; if (value == null) continue;
    const alt = stagMap.get(r.key);
    if (alt) {
      await schreiben(jeton, R.staging, `insert into ${APP_STATE} (key, value) select ${sqlText(`${MEIN_PRAEFIX}:${r.key}:${ts}`)}, value from ${APP_STATE} where key = ${sqlText(r.key)} on conflict (key) do nothing`);
      gesichert += 1;
      const u = await schreiben(jeton, R.staging, `update ${APP_STATE} set value = ${sqlText(value)}, version = version + 1, updated_at = now() where key = ${sqlText(r.key)} returning key`);
      if (!Array.isArray(u) || u.length !== 1) throw new Error(`écriture refusée sur ${r.key}`);
    } else {
      const i = await schreiben(jeton, R.staging, `insert into ${APP_STATE} (key, value, version, updated_at) values (${sqlText(r.key)}, ${sqlText(value)}, 1, now()) returning key`);
      if (!Array.isArray(i) || i.length !== 1) throw new Error(`insertion refusée sur ${r.key}`);
    }
    n += 1;
    if (n % 20 === 0) console.log(`   … ${n}/${aCopier.length}`);
  }
  console.log(`\nFAIT : ${n} clef(s) écrites sur staging, ${gesichert} sauvegardée(s) avant remplacement (${MEIN_PRAEFIX}:*:${ts}).`);
  const S2 = await inventaire(jeton, R.staging);
  console.log(`STAGING après : ${S2.rows.length} clef(s) · Mitarbeiter ${S2.mitarbeiter} · témoins ${S2.zeugen.length}/${MESSZEUGEN.length}`);
  void prodMap;
};

// ---------- LES TÉMOINS : semés depuis leur définition, jamais copiés ----------
const ZEUGE_VERTRAG = {
  "P-R01-VOLLZEIT": "vollzeit_168", "P-R01-TEILZEIT80": "teilzeit_80", "P-R01-TZ80-OHNE-Z": "teilzeit_80_oz",
  "P-R01-GERING36": "geringfuegig_36", "P-R01-WERKSTUDENT": "werkstudent_80", "P-R01-BUERO": "vollzeit_168",
  "T14-MA-B": "vollzeit_168", "T14-MA-C": "vollzeit_168", "T4-MA-STORNO": "vollzeit_168",
};
const ZEUGE_ID = { "P-R01-VOLLZEIT": "w3a8s42" }; // le compte q26 le désigne (rollen-konten.mjs)
// Les AIDES DE CAMPAGNE : des fiches que des sondes réutilisent par leur nom
// (mesureur-konf2-voie2 : « on n'invente pas de nom, on réutilise un témoin
// P-KETTE existant »). Elles n'existent plus nulle part depuis le reset.
const KAMPAGNE_HELFER = ["P-KETTE-S15CONF"];
// Sans ses documents obligatoires, un témoin n'est PAS planifiable
// (dokumentRegel « auch_fehlend », chaîne C2) : chaque Pflicht-Typ du catalogue
// reçoit une pièce contrôlée, valable loin devant.
const DOK_AUSGESTELLT = "2026-01-15", DOK_ABLAUF = "2028-12-31", DOK_WER = "staging-sol (Sol de mesure)";
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
const idVon = (name) => ZEUGE_ID[name] || name.toLowerCase().replace(/[^a-z0-9]+/g, "-");

async function zeugenSaeen(jeton, ref, S) {
  const { GRUNDLOHN_SOLL, STEUERKLASSE_SOLL } = await import("../schirm/semis-soll.mjs");
  const g = await sql(jeton, ref, `select key, value, version from ${APP_STATE} where key in (${sqlText(STAMMDATEN_KEY)}, ${sqlText("state:lohnsaetze")})`);
  const row = (k) => g.find((x) => x.key === k);
  const sdRow = row(STAMMDATEN_KEY), lsRow = row("state:lohnsaetze");
  if (!sdRow) throw new Error("app:stammdaten absente de staging — poser le miroir d'abord (--spiegel --anwenden)");
  const sd = JSON.parse(sdRow.value);
  const ls = lsRow ? JSON.parse(lsRow.value) : { loehne: {}, zuschlaege: {}, funktionsZusaetze: {} };
  const liste = Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : [];
  const vorhanden = new Map(liste.map((m) => [m && m.name, m]));
  const neu = []; const taux = [];
  for (const name of [...MESSZEUGEN, ...KAMPAGNE_HELFER]) {
    let m = vorhanden.get(name);
    if (!m) {
      m = { id: idVon(name), pin: "0000", tel: "", name, email: "", start: "", setupOk: true, sprache: "de",
        vertrag: ZEUGE_VERTRAG[name] || "vollzeit_168", geburtstag: "", notfallTel: "", notfallName: "" };
      if (name in STEUERKLASSE_SOLL) m.steuerklasse = Number(STEUERKLASSE_SOLL[name]);
      liste.push(m); neu.push(name);
    }
    if (name in GRUNDLOHN_SOLL) {
      const alt = (ls.loehne && ls.loehne[m.id]) || {};
      const soll = name === "P-R01-GERING36" ? { std: Number(GRUNDLOHN_SOLL[name]) } : { ...alt, std: Number(GRUNDLOHN_SOLL[name]) };
      if (JSON.stringify(alt) !== JSON.stringify(soll)) { ls.loehne = { ...(ls.loehne || {}), [m.id]: soll }; taux.push(`${name} ${JSON.stringify(alt)} → ${JSON.stringify(soll)}`); }
    }
  }
  // ---------- les documents obligatoires des témoins ----------
  const vw = await sql(jeton, ref, `select key, value, version from ${APP_STATE} where key = ${sqlText("state:verwaltung")}`);
  const vwRow = vw[0] || null;
  const V = vwRow ? JSON.parse(vwRow.value) : { dokumentTypen: [], maDokumente: [] };
  // Tous les types du catalogue, pas seulement les obligatoires : une sonde
  // (lohn-a1-freigabe-gesperrt) lit aussi l'Arbeitserlaubnis du Werkstudent.
  const pflicht = (V.dokumentTypen || []).filter((t) => t && !t.deletedAt);
  const maDoks = Array.isArray(V.maDokumente) ? V.maDokumente : [];
  const hat = new Set(maDoks.filter((d) => d && !d.deletedAt).map((d) => `${d.mitarbeiterId}|${d.typId}`));
  const doks = [];
  for (const name of [...MESSZEUGEN, ...KAMPAGNE_HELFER]) {
    const m = vorhanden.get(name) || liste.find((x) => x && x.name === name);
    if (!m) continue;
    for (const t of pflicht) {
      if (hat.has(`${m.id}|${t.id}`)) continue;
      doks.push({ id: uid(), mitarbeiterId: m.id, typId: t.id, ausgestelltAm: DOK_AUSGESTELLT, ablaufAm: DOK_ABLAUF,
        pruefung: { status: "geprueft", wer: DOK_WER, am: new Date().toISOString() }, deletedAt: null, createdAt: new Date().toISOString() });
    }
  }
  console.log(`\n── TÉMOINS : ${S.zeugen.length}/${MESSZEUGEN.length} déjà là · ${neu.length} à semer${neu.length ? " (" + neu.join(", ") + ")" : ""} · ${taux.length} taux à poser · ${doks.length} document(s) obligatoire(s) à poser (${pflicht.length} Pflicht-Typ(en))`);
  for (const t of taux) console.log("   ± " + t);
  if (!ANWENDEN) { console.log("\n--pruefen : rien n'a été écrit. Relancer avec --zeugen --anwenden."); return; }
  const ts = new Date().toISOString().replace(/[:.]/g, "-");
  const schreibungen = [[STAMMDATEN_KEY, sdRow, { ...sd, mitarbeiter: liste }], ["state:lohnsaetze", lsRow, ls]];
  if (doks.length) schreibungen.push(["state:verwaltung", vwRow, { ...V, maDokumente: [...maDoks, ...doks] }]);
  for (const [key, r, value] of schreibungen) {
    const texte = JSON.stringify(value);
    if (r) {
      await schreiben(jeton, ref, `insert into ${APP_STATE} (key, value) values (${sqlText(`${MEIN_PRAEFIX}:${key}:${ts}`)}, ${sqlText(r.value)}) on conflict (key) do nothing`);
      const u = await schreiben(jeton, ref, `update ${APP_STATE} set value = ${sqlText(texte)}, version = ${Number(r.version) + 1}, updated_at = now() where key = ${sqlText(key)} and version = ${Number(r.version)} returning key`);
      if (!Array.isArray(u) || u.length !== 1) throw new Error(`COLLISION sur ${key} — relancer`);
    } else {
      await schreiben(jeton, ref, `insert into ${APP_STATE} (key, value, version, updated_at) values (${sqlText(key)}, ${sqlText(texte)}, 1, now())`);
    }
  }
  const S2 = await inventaire(jeton, ref);
  console.log(`FAIT : témoins ${S2.zeugen.length}/${MESSZEUGEN.length} sur staging (${S2.mitarbeiter} Mitarbeiter), ${doks.length} document(s) posé(s) — sauvegardes ${MEIN_PRAEFIX}:*:${ts}.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const weltRefus = stagingPruefen(args);
  if (weltRefus) { console.error(weltRefus); process.exit(2); }
  const inconnu = args.find((x) => !["--anwenden", "--pruefen", "--spiegel", "--zeugen", "--welt=staging"].includes(x));
  if (inconnu) { console.error(`drapeau inconnu « ${inconnu} »`); process.exit(2); }
  main().catch((e) => { console.error("ROUGE :", e.message); process.exitCode = 1; });
}
