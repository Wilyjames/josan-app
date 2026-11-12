// ============================================================
//  LES TÉMOINS DE MESURE ONT TOUS LEURS DOCUMENTS — 05.09.2026, 23 h.
//
//  ORDRE DE LE PROPRIÉTAIRE : « crée au préalable les documents pour les témoins
//  P-KETTE : ils doivent avoir tous les documents nécessaires pour être
//  planbar — ou accepte tous les documents pour qu'ils soient planbar ».
//
//  CE QUI S'ÉTAIT PASSÉ (confirmation à l'écran, KONF2) : la décision 13
//  garde le régime `auch_fehlend`, et la ronde du matin a resserré le
//  contrôle (Bloc 9 : un document ne SATISFAIT la Voraussetzung que s'il est
//  valable ET « geprüft »). Les témoins de la troupe — semés avant — avaient
//  leurs papiers déposés mais jamais contrôlés, ou pas tous : la porte du
//  plan les refusait (« kann nicht eingeplant werden »), et cinq scénarios
//  (S04, S05, S06, S08, S15) mesuraient le SOL au lieu de l'app.
//
//  CE QUE FAIT CET OUTIL, et rien d'autre : pour chaque témoin (les neuf
//  MESSZEUGEN + toute fiche dont le nom porte la marque P-KETTE), pour chaque
//  type de document EXIGÉ (`pflicht`, ou porteur de fonctions — le même
//  jugement que `istVoraussetzung` de verwaltung/logic.js), il s'assure
//  qu'UN exemplaire non supprimé existe, valable loin devant (31.12.2030) et
//  contrôlé « geprueft » — il crée ce qui manque, contrôle et prolonge ce
//  qui existe. Les 66 réels ne sont jamais touchés. Une sauvegarde de
//  `state:verwaltung` est posée AVANT, l'écriture est CAS (version).
//
//  USAGE :  node scripts/v10/balayage/zeugen-dokumente.mjs            (--pruefen : montre, n'écrit rien)
//           node scripts/v10/balayage/zeugen-dokumente.mjs --anwenden
// ============================================================
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import process from "node:process";
import { MESSZEUGEN, sqlText, STAMMDATEN_KEY, VERWALTUNG_KEY } from "./reset-september.mjs";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const APP_STATE = "public.app_state";
const ANWENDEN = process.argv.includes("--anwenden");
const BACKUP_KEY = "backup:zeugen-dokumente:" + new Date().toISOString().replace(/[:.]/g, "-");
const ABLAUF_FERN = "2030-12-31";
const WER = "Verwaltung (Messinstrument)";
const NOTIZ = "Messzeuge — Pflichtdokument gesetzt und kontrolliert (le propriétaire, 05.09.2026)";

// ---------- la base (mêmes gestes que zeugen-wiederherstellen.mjs) ----------
function jetonLesen() {
  const j = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(ici, "jeton-lesen.ps1")],
    { encoding: "utf8", timeout: 60_000, windowsHide: true }).trim();
  if (!j.startsWith("sbp_")) throw new Error("jeton sbp_ absent du coffre Windows (npx supabase login)");
  return j;
}
function refLesen() {
  const m = readFileSync(join(repo, ".env"), "utf8").match(/VITE_SUPABASE_URL\s*=\s*"?https:\/\/([a-z0-9]+)\.supabase\.co/);
  if (!m) throw new Error("reference du projet introuvable dans .env");
  return m[1];
}
async function sql(jeton, ref, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST", headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }), signal: AbortSignal.timeout(180_000),
  });
  const texte = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} : ${texte.slice(0, 300)}`);
  return JSON.parse(texte);
}
async function schluesselLesen(jeton, ref, keys) {
  const liste = keys.map((k) => sqlText(k)).join(", ");
  const z = await sql(jeton, ref, `select key, value, version from ${APP_STATE} where key in (${liste})`);
  const out = {};
  for (const x of z) out[x.key] = { wert: typeof x.value === "string" ? JSON.parse(x.value) : x.value, roh: x.value, version: x.version };
  return out;
}
async function schluesselSchreiben(jeton, ref, key, value, version) {
  const l = await sql(jeton, ref, `update ${APP_STATE} set value = ${sqlText(value)}, version = ${Number(version) + 1}, updated_at = now()
     where key = ${sqlText(key)} and version = ${Number(version)} returning key`);
  if (!Array.isArray(l) || l.length !== 1) throw new Error(`COLLISION sur ${key} : la version ${version} n'est plus celle de la base. Rien n'a ete ecrit ; relancer.`);
}
async function backupAnlegen(jeton, ref, key, value) {
  const l = await sql(jeton, ref, `insert into ${APP_STATE} (key, value) values (${sqlText(key)}, ${sqlText(value)}) on conflict (key) do nothing returning key`);
  if (!Array.isArray(l) || l.length !== 1) throw new Error(`la sauvegarde ${key} existe DEJA`);
}

// ---------- le jugement, miroir de verwaltung/logic.js ----------
const istVoraussetzung = (t) => t.pflicht != null ? !!t.pflicht : ((t.voraussetzungFuerFunktionen || []).length > 0);
const istZeuge = (m) => {
  const n = String(m && m.name || "").toUpperCase();
  return MESSZEUGEN.includes(n) || n.startsWith("P-KETTE") || n.startsWith("P-ROLLE");
};
const heute = new Date().toISOString().slice(0, 10);
const gueltig = (d) => !d.ablaufAm || String(d.ablaufAm).slice(0, 10) >= heute;
const geprueft = (d) => d.pruefung && d.pruefung.status === "geprueft";
const uid = () => "zd-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);

/** Pur, sans I/O : rend { verwaltungNeu, zeilen, zeugen, fehlend } — c'est lui qu'un banc éprouve. */
export function plan({ stammdaten, verwaltung }) {
  const zeugen = (stammdaten.mitarbeiter || []).filter(istZeuge);
  const typen = (verwaltung.dokumentTypen || []).filter(istVoraussetzung);
  const docs = [...(verwaltung.maDokumente || [])];
  const zeilen = [];
  const jetzt = new Date().toISOString();
  for (const m of zeugen) {
    for (const t of typen) {
      const meine = docs.filter((d) => d.mitarbeiterId === m.id && d.typId === t.id && !d.deletedAt);
      const bon = meine.find((d) => gueltig(d) && geprueft(d));
      if (bon) continue;                                                   // déjà planbar sur ce type
      const kandidat = meine.sort((a, b) => String(b.ablaufAm || "9").localeCompare(String(a.ablaufAm || "9")))[0];
      if (kandidat) {
        const i = docs.indexOf(kandidat);
        const neu = { ...kandidat,
          ablaufAm: gueltig(kandidat) ? kandidat.ablaufAm : ABLAUF_FERN,
          pruefung: { status: "geprueft", wer: WER, am: jetzt, notiz: (kandidat.pruefung && kandidat.pruefung.notiz) || NOTIZ } };
        docs[i] = neu;
        zeilen.push(`${m.name} · ${t.name} : ${geprueft(kandidat) ? "" : "kontrolliert"}${!gueltig(kandidat) ? (geprueft(kandidat) ? "" : " + ") + "verlaengert bis " + ABLAUF_FERN : ""}`);
      } else {
        docs.push({ id: uid(), mitarbeiterId: m.id, typId: t.id, ausgestelltAm: heute, ablaufAm: ABLAUF_FERN,
          notiz: NOTIZ, deletedAt: null, createdAt: jetzt, pruefung: { status: "geprueft", wer: WER, am: jetzt, notiz: null } });
        zeilen.push(`${m.name} · ${t.name} : ANGELEGT (bis ${ABLAUF_FERN}, geprueft)`);
      }
    }
  }
  // contrôle final : chaque témoin, chaque type exigé, un exemplaire qui satisfait
  const fehlend = [];
  for (const m of zeugen) for (const t of typen)
    if (!docs.some((d) => d.mitarbeiterId === m.id && d.typId === t.id && !d.deletedAt && gueltig(d) && geprueft(d)))
      fehlend.push(`${m.name} · ${t.name}`);
  return { verwaltungNeu: { ...verwaltung, maDokumente: docs }, zeilen, zeugen: zeugen.map((m) => m.name), typen: typen.map((t) => t.name), fehlend };
}

const main = async () => {
  const jeton = jetonLesen(), ref = refLesen();
  console.log(`projet ${ref.slice(0, 4)}… · ${ANWENDEN ? "ANWENDEN" : "--pruefen (rien ne sera ecrit)"}`);
  const K = await schluesselLesen(jeton, ref, [STAMMDATEN_KEY, VERWALTUNG_KEY]);
  if (!K[STAMMDATEN_KEY] || !K[VERWALTUNG_KEY]) throw new Error("clefs absentes : " + [STAMMDATEN_KEY, VERWALTUNG_KEY].filter((k) => !K[k]).join(", "));
  const P = plan({ stammdaten: K[STAMMDATEN_KEY].wert || {}, verwaltung: K[VERWALTUNG_KEY].wert || {} });
  console.log(`temoins (${P.zeugen.length}) : ${P.zeugen.join(", ")}`);
  console.log(`types exiges (${P.typen.length}) : ${P.typen.join(", ")}`);
  console.log(`gestes (${P.zeilen.length}) :`); for (const z of P.zeilen) console.log("   · " + z);
  if (P.fehlend.length) { console.log("ENCORE NON PLANBAR APRES LE PLAN :"); for (const f of P.fehlend) console.log("   ! " + f); }
  else console.log("apres le plan : chaque temoin possede, pour chaque type exige, un exemplaire valable et geprueft → planbar.");
  if (!ANWENDEN) { console.log("--pruefen : rien n'a ete ecrit."); return; }
  if (!P.zeilen.length) { console.log("rien a ecrire."); return; }
  await backupAnlegen(jeton, ref, BACKUP_KEY, K[VERWALTUNG_KEY].roh);
  console.log(`sauvegarde posee : ${BACKUP_KEY}`);
  await schluesselSchreiben(jeton, ref, VERWALTUNG_KEY, JSON.stringify(P.verwaltungNeu), K[VERWALTUNG_KEY].version);
  console.log(`ECRIT : ${VERWALTUNG_KEY} (version ${K[VERWALTUNG_KEY].version} → ${Number(K[VERWALTUNG_KEY].version) + 1}), ${P.zeilen.length} gestes.`);
};
if (process.argv[1] && import.meta.url === new URL("file:///" + process.argv[1].replace(/\\/g, "/")).href.replace(/\/C:\//, "/C:/")) {
  main().catch((e) => { console.error("ECHEC :", e.message); process.exit(1); });
} else if (process.argv[1] && process.argv[1].replace(/\\/g, "/").endsWith("zeugen-dokumente.mjs")) {
  main().catch((e) => { console.error("ECHEC :", e.message); process.exit(1); });
}
