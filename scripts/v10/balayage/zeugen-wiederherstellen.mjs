// ============================================================
//  V10 · ZEUGEN WIEDERHERSTELLEN — les 9 témoins de mesure reviennent, et
//  restent.
//
//  CE QUI S'EST PASSÉ. Le 04.09.2026 à 22 h 24, `reset-september.mjs --alles
//  --anwenden` (le geste de le propriétaire) a balayé la base d'exploitation : les
//  66 Mitarbeiter réels, les 44 véhicules, les 24 articles et la maison sont
//  restés ; tout le reste — dont les 9 témoins de mesure de la V10
//  (P-R01-VOLLZEIT, -TEILZEIT80, -TZ80-OHNE-Z, -GERING36, -WERKSTUDENT,
//  -BUERO, T4-MA-STORNO, T14-MA-B, T14-MA-C) et tout ce qui les portait
//  (taux, mois de paie d'août, Ist-Zeiten, Nachweise, documents, cas de
//  Klärung, lignes de Verlauf) — a été vidé, chaque clef sauvegardée AVANT
//  sous `backup:reset-september:<clef>:<horodatage>`.
//
//  CE QUE ÇA A COÛTÉ, MESURÉ le 05.09 à 03 h 28 (SCHIRM-TICKET.json, 61 sondes
//  de la maison rejouées seules) : 27 ROUGE sur 61, dont 25 pour cette seule
//  cause — toutes les sondes Lohn de la V10 lisent ces témoins (sol canonique
//  `schirm/semis-soll.mjs`, « posés UNE fois pour la campagne et RESTENT »).
//  Sans eux la Porte (P5/P7) n'est plus jamais verte, donc plus aucun
//  déploiement.
//
//  DÉCISION DE LE PROPRIÉTAIRE, 05.09.2026 (~03 h 40), sur recommandation :
//  « Restaurer les 9 témoins, définitivement ». Ce sont des INSTRUMENTS DE
//  MESURE, préfixés `P-`/`T<n>-`, exclus des comptes réels — pas des données.
//
//  CE QUE FAIT CET OUTIL, ET RIEN D'AUTRE :
//   1. Il lit les sauvegardes `backup:reset-september:*`, retient pour chaque
//      clef la PLUS ANCIENNE (l'état d'avant le premier coup de balai).
//   2. Il reconnaît les témoins dans la sauvegarde d'`app:stammdaten` par la
//      LISTE NOMMÉE de reset-september (`ZEUGEN.mitarbeiter`) — jamais par
//      ressemblance — et retient leurs identifiants et leurs noms.
//   3. Pour chaque clef sauvegardée, il découpe la TRANCHE DES TÉMOINS de la
//      sauvegarde (ce qui porte un de leurs identifiants ou de leurs noms) et
//      la FUSIONNE dans la valeur actuelle : il n'écrase jamais ce que la base
//      porte aujourd'hui, il AJOUTE ce qui manque. Les six clefs mixtes sont
//      découpées champ par champ (l'exact inverse de `bereinige`) ; les clefs
//      de saisie par une coupe profonde qui garde un objet si, et seulement
//      si, il nomme un témoin.
//   4. Il n'écrit qu'avec `--anwenden`, sous la même serrure, avec la même
//      sauvegarde préalable (`backup:zeugen-wiederherstellen:<clef>:<ts>`, une
//      ligne neuve, jamais écrasée), le même compare-and-swap, et une trace
//      au Verlauf (`zeugen_wiederhergestellt`, garde n°158).
//   5. Il ne recrée aucune clef absente, ne touche ni `auth.*` ni les accès
//      de campagne (décision du 04.09, 23 h 05, inchangée), ni les véhicules,
//      articles, Unterkünfte ou types de document témoins (non couverts par
//      la décision du 05.09).
//
//  Usage : node scripts/v10/balayage/zeugen-wiederherstellen.mjs [--pruefen]
//          node scripts/v10/balayage/zeugen-wiederherstellen.mjs --anwenden
// ============================================================
import { historischGesperrt } from "../../lib/historisch.mjs";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import process from "node:process";
import {
  MESSZEUGEN, BACKUP_PRAEFIX, familieTrennen, verlaufEintrag, eventlogAnhaengen, sqlText,
  tiefeScheibe, fusion,
  STAMMDATEN_KEY, LOHNSAETZE_KEY, FUHRPARK_KEY, VERWALTUNG_KEY, PERSONALAKTE_KEY, QUALIS_KEY,
} from "./reset-september.mjs";
export { tiefeScheibe, fusion };

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");
const APP_STATE = "public.app_state";
const EVENTLOG_KEY = "state:eventlog";
// La photo complète de la maison (src/lib/backup.js, WERKSRESET_BACKUP_KEY) :
// LUE ici comme source de restauration, jamais écrite ni effacée.
const WERKSRESET_KEY = "backup:werksreset:latest";
export const MEIN_PRAEFIX = "backup:zeugen-wiederherstellen";

const alsListe = (v) => (Array.isArray(v) ? v : []);
const alsObjekt = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const jsonOderNull = (s) => { try { return JSON.parse(s); } catch { return null; } };

// ------------------------------------------------------------
//  LES SAUVEGARDES — nom → { clef, ts }. Le nom est
//  `backup:reset-september:<clef>:<ISO sans : ni .>` ; la clef elle-même
//  porte des `:` (« state:lohn »), l'horodatage est donc lu PAR LA FIN.
// ------------------------------------------------------------
export function backupNameLesen(name) {
  const p = BACKUP_PRAEFIX + ":";
  if (!String(name).startsWith(p)) return null;
  const rest = name.slice(p.length);
  const m = rest.match(/^(.*):(\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z)$/);
  if (!m) return null;
  return { clef: m[1], ts: m[2] };
}

/** Pour chaque clef, la sauvegarde la PLUS ANCIENNE (l'état d'avant tout). */
export function aeltesteJeClef(backups) {
  const out = {};
  for (const b of backups) {
    const n = backupNameLesen(b.key);
    if (!n) continue;
    if (!out[n.clef] || n.ts < out[n.clef].ts) out[n.clef] = { ts: n.ts, name: b.key, wert: b.wert };
  }
  return out;
}

// ------------------------------------------------------------
//  LES TÉMOINS — par la liste nommée, dans la sauvegarde des Stammdaten.
// ------------------------------------------------------------
export function zeugenFinden(stammdatenBackup, zeugen = MESSZEUGEN) {
  const sd = alsObjekt(stammdatenBackup);
  const t = familieTrennen("mitarbeiter", sd.mitarbeiter, zeugen);
  const gefunden = t.entfernt;                // nommés ET marqués — les témoins
  const ids = new Set(gefunden.map((m) => m && m.id).filter(Boolean));
  const namen = new Set(gefunden.map((m) => m && m.name).filter(Boolean));
  return { gefunden, ids, namen, fehlend: t.fehlend };
}

/** Un texte porte-t-il un témoin ? Par identifiant (sûr) ou par nom (les
 *  noms `P-R01-*` / `T<n>-MA-*` sont uniques dans la base — c'est leur marque). */
const markerVon = ({ ids, namen }) => {
  // Sans casse : `state:wa` indexe par `<semaine>_<nom en minuscules>` (p-r01-vollzeit).
  const tokens = [...ids, ...namen].filter((s) => String(s).length >= 4).map((t) => String(t).toLowerCase());
  return (v) => { const s = typeof v === "string" ? v : JSON.stringify(v); return s != null && tokens.some((t) => s.toLowerCase().includes(t)); };
};

// La coupe profonde (`tiefeScheibe`) et la fusion (`fusion`) vivent dans
// reset-september.mjs depuis le 05.09 : le balayage s'en sert pour GARDER la
// même tranche que cet outil REMET — une seule définition, deux gestes.

// ------------------------------------------------------------
//  LE PLAN — pur, sans I/O : c'est lui que le banc éprouve.
//  `backups` : { clef: { wert } } (les plus anciennes) ; `aktuell` : { clef: wert }
//  Rend { zeugen, neu: { clef: valeurComplète }, zeilen: [{ clef, was }], warnungen }.
// ------------------------------------------------------------
export function plan({ backups, aktuell, zeugen = MESSZEUGEN }) {
  const warnungen = [];
  const sdB = backups[STAMMDATEN_KEY] && backups[STAMMDATEN_KEY].wert;
  if (!sdB) throw new Error(`aucune sauvegarde de ${STAMMDATEN_KEY} — rien ne peut être restauré sans elle`);
  const Z = zeugenFinden(sdB, zeugen);
  if (Z.fehlend.length) warnungen.push(`témoins ABSENTS de la sauvegarde des Stammdaten : ${Z.fehlend.join(", ")}`);
  if (!Z.ids.size) throw new Error("aucun témoin reconnu dans la sauvegarde — le geste est refusé");
  const marker = markerVon(Z);
  const neu = {}, zeilen = [];
  const dokIds = new Set(), dateiIds = new Set();
  const zaehl = (v) => (Array.isArray(v) ? v.length : v && typeof v === "object" ? Object.keys(v).length : v == null ? 0 : 1);
  const merke = (clef, wert, was) => { if (JSON.stringify(wert) !== JSON.stringify(aktuell[clef])) { neu[clef] = wert; zeilen.push({ clef, was }); } };

  // ── app:stammdaten — les fiches, et rien d'autre de cette clef.
  {
    const cur = alsObjekt(aktuell[STAMMDATEN_KEY]);
    const liste = fusion(alsListe(cur.mitarbeiter), Z.gefunden);
    merke(STAMMDATEN_KEY, { ...cur, mitarbeiter: liste }, `mitarbeiter +${liste.length - alsListe(cur.mitarbeiter).length}`);
  }
  // ── state:lohnsaetze — le taux du témoin (loehne[id]) ; les barèmes ne bougent pas.
  if (backups[LOHNSAETZE_KEY]) {
    const b = alsObjekt(backups[LOHNSAETZE_KEY].wert), cur = alsObjekt(aktuell[LOHNSAETZE_KEY]);
    const tranche = {}; for (const id of Z.ids) if (alsObjekt(b.loehne)[id] != null) tranche[id] = b.loehne[id];
    const loehne = fusion(alsObjekt(cur.loehne), tranche);
    merke(LOHNSAETZE_KEY, { ...cur, loehne }, `loehne +${Object.keys(loehne).length - Object.keys(alsObjekt(cur.loehne)).length}`);
  }
  // ── state:verwaltung — ce qui pointe vers un témoin, champ par champ.
  if (backups[VERWALTUNG_KEY]) {
    const b = alsObjekt(backups[VERWALTUNG_KEY].wert), cur = alsObjekt(aktuell[VERWALTUNG_KEY]);
    const zeigt = (e) => e && ((e.maId != null && Z.ids.has(e.maId)) || (e.mitarbeiterId != null && Z.ids.has(e.mitarbeiterId)));
    const out = { ...cur }; const was = [];
    for (const f of ["maDokumente", "schulungen", "psaBestellungen", "kostenPositionen"]) {
      const t = alsListe(b[f]).filter(zeigt);
      if (!t.length) continue;
      out[f] = fusion(alsListe(cur[f]), t); was.push(`${f} +${t.length}`);
      if (f === "maDokumente") for (const d of t) { if (d.id) dokIds.add(d.id); for (const k of ["fileId", "dateiId", "datei"]) if (typeof d[k] === "string") dateiIds.add(d[k]); }
    }
    for (const f of ["maFunktionen", "urlaubKonto"]) {
      const t = {}; for (const id of Z.ids) if (alsObjekt(b[f])[id] != null) t[id] = b[f][id];
      if (!Object.keys(t).length) continue;
      out[f] = fusion(alsObjekt(cur[f]), t); was.push(`${f} +${Object.keys(t).length}`);
    }
    {
      const t = Object.fromEntries(Object.entries(alsObjekt(b.urlaubFreigaben)).filter(([, fr]) => fr && fr.maId != null && Z.ids.has(fr.maId)));
      if (Object.keys(t).length) { out.urlaubFreigaben = fusion(alsObjekt(cur.urlaubFreigaben), t); was.push(`urlaubFreigaben +${Object.keys(t).length}`); }
    }
    if (was.length) merke(VERWALTUNG_KEY, out, was.join(" · "));
  }
  // ── state:personalakte — les documents des témoins (par id de document) et leurs accès médicaux.
  if (backups[PERSONALAKTE_KEY]) {
    const b = alsObjekt(backups[PERSONALAKTE_KEY].wert), cur = alsObjekt(aktuell[PERSONALAKTE_KEY]);
    const dk = {}; for (const [id, d] of Object.entries(alsObjekt(b.dokumente))) if (dokIds.has(id) || marker(d)) dk[id] = d;
    const mz = alsListe(b.medizinischZugriffe).filter((e) => e && ((e.maId != null && Z.ids.has(e.maId)) || (e.mitarbeiterId != null && Z.ids.has(e.mitarbeiterId))));
    if (Object.keys(dk).length || mz.length) {
      for (const d of Object.values(dk)) for (const k of ["fileId", "dateiId", "datei"]) if (typeof d[k] === "string") dateiIds.add(d[k]);
      merke(PERSONALAKTE_KEY, { ...cur, dokumente: fusion(alsObjekt(cur.dokumente), dk), medizinischZugriffe: fusion(alsListe(cur.medizinischZugriffe), mz) },
        `dokumente +${Object.keys(dk).length} · medizinischZugriffe +${mz.length}`);
    }
  }
  // ── state:qualis — liste nue, chaque entrée porte son maId.
  if (backups[QUALIS_KEY] && Array.isArray(backups[QUALIS_KEY].wert)) {
    const t = backups[QUALIS_KEY].wert.filter((e) => e && ((e.maId != null && Z.ids.has(e.maId)) || (e.mitarbeiterId != null && Z.ids.has(e.mitarbeiterId))));
    if (t.length) merke(QUALIS_KEY, fusion(alsListe(aktuell[QUALIS_KEY]), t), `(liste) +${t.length}`);
  }
  // ── state:fuhrpark — seulement les Zuordnungen d'un témoin vers un véhicule qui EXISTE encore.
  if (backups[FUHRPARK_KEY]) {
    const b = alsObjekt(backups[FUHRPARK_KEY].wert), cur = alsObjekt(aktuell[FUHRPARK_KEY]);
    const fz = new Set(alsListe(cur.fahrzeuge).map((f) => f && f.id).filter(Boolean));
    const t = alsListe(b.zuordnungen).filter((z) => z && z.mitarbeiterId != null && Z.ids.has(z.mitarbeiterId) && (z.fahrzeugId == null || fz.has(z.fahrzeugId)));
    if (t.length) merke(FUHRPARK_KEY, { ...cur, zuordnungen: fusion(alsListe(cur.zuordnungen), t) }, `zuordnungen +${t.length}`);
  }
  // ── plan:week:* — LES BLOCS RESTENT À LEUR PLACE. Les clefs `state:ist`,
  //  `state:anwesen`, `state:psaq`… et les identifiants d'Einsatz que la paie,
  //  les LN et les Bestätigungen référencent sont POSITIONNELS :
  //  `${semaine}_${bloc}_${jour}_${personne}` (lib/woche.js l.361). Découper
  //  la liste des blocs décale tout. Un bloc qui nomme un témoin revient donc
  //  ENTIER, à son index ; un bloc qui n'en nomme aucun reste une COQUILLE
  //  (`p: []`, aucune personne) pour tenir la place — jamais ses personnes.
  const wochen = {};   // tag → Set(index des blocs témoins)
  for (const [clef, b] of Object.entries(backups)) {
    if (!clef.startsWith("plan:week:")) continue;
    const w = alsObjekt(b.wert), blocks = alsListe(w.blocks);
    const bis = new Set(blocks.map((bl, i) => (marker(bl) ? i : -1)).filter((i) => i >= 0));
    if (!bis.size) continue;
    if (!(clef in aktuell)) { warnungen.push(`${clef} : sauvegardée mais ABSENTE de la base aujourd'hui — non recréée`); continue; }
    const tag = clef.slice("plan:week:".length);
    wochen[tag] = bis;
    const neuBlocks = blocks.map((bl, i) => (bis.has(i) ? bl : { ...alsObjekt(bl), p: [] }));
    // Ce que la base porte en plus de la photo (un bloc né depuis) reste, après.
    const photoText = new Set(blocks.map((bl) => JSON.stringify(bl)));
    const cur = alsObjekt(aktuell[clef]);
    for (const bl of alsListe(cur.blocks)) {
      const s = JSON.stringify(bl);
      if (photoText.has(s)) continue;
      // un bloc déjà restauré par une passe DÉCOUPÉE (05.09, 04 h 07) est un
      // bloc de la photo amputé : il ne compte pas comme neuf
      if (blocks.some((pb) => pb && bl && pb.id != null && pb.id === bl.id)) continue;
      if (blocks.some((pb) => JSON.stringify({ ...pb, p: undefined }) === JSON.stringify({ ...bl, p: undefined }))) continue;
      neuBlocks.push(bl);
    }
    merke(clef, { ...w, ...cur, tag: w.tag || cur.tag, monday: w.monday || cur.monday, blocks: neuBlocks },
      `${bis.size} bloc(s) témoin entier(s) à leur place sur ${blocks.length}, ${blocks.length - bis.size} coquille(s)`);
  }
  // ── plan:index — l'ordre de la photo, les semaines que la base porte.
  if (Object.keys(wochen).length && "plan:index" in aktuell) {
    const photoIdx = alsListe(backups["plan:index"] && backups["plan:index"].wert).map(String);
    const cur = alsListe(aktuell["plan:index"]).map(String);
    const da = new Set([...cur, ...Object.keys(wochen)]);
    const idx = [...photoIdx.filter((t) => da.has(t)), ...cur.filter((t) => !photoIdx.includes(t))];
    merke("plan:index", idx, `${idx.length - cur.length} semaine(s) indexée(s) de plus`);
  }
  // ── les clefs POSITIONNELLES des semaines restaurées (baustelleCascade.js l.317).
  for (const k of ["state:ist", "state:anwesen", "state:psaq", "state:wa", "state:erinner", "state:warueck"]) {
    if (!backups[k] || !(k in aktuell)) continue;
    const src = alsObjekt(backups[k].wert), tranche = {};
    for (const [pk, pv] of Object.entries(src)) {
      const m = pk.match(/^(.+?)_(\d+)_/);
      if (m && wochen[m[1]] && wochen[m[1]].has(Number(m[2]))) { tranche[pk] = pv; continue; }
      const tag = Object.keys(wochen).find((t) => pk.startsWith(t + "_"));
      if (tag && !m && marker(pk)) tranche[pk] = pv;   // clef par NOM (`state:wa` : `<semaine>_<nom>`)
    }
    if (Object.keys(tranche).length) merke(k, fusion(alsObjekt(aktuell[k]), tranche), `${Object.keys(tranche).length} entrée(s) positionnelle(s)`);
  }

  // ── TOUTES LES AUTRES CLEFS SAUVEGARDÉES — la coupe profonde.
  const speziell = new Set([STAMMDATEN_KEY, LOHNSAETZE_KEY, VERWALTUNG_KEY, PERSONALAKTE_KEY, QUALIS_KEY, FUHRPARK_KEY,
    "plan:index", "state:ist", "state:anwesen", "state:psaq", "state:wa", "state:erinner", "state:warueck"]);
  for (const [clef, b] of Object.entries(backups)) {
    if (speziell.has(clef) || clef.startsWith("plan:week:")) continue;
    if (!(clef in aktuell)) { warnungen.push(`${clef} : sauvegardée mais ABSENTE de la base aujourd'hui — non recréée`); continue; }
    // Un blob (`file:<id>`) ou une vignette (`foto:<id>`) : entier, si un témoin le porte.
    if (clef.startsWith("file:") || clef.startsWith("foto:")) {
      const id = clef.slice(clef.indexOf(":") + 1);
      if (dateiIds.has(id) || Z.ids.has(id) || (clef.startsWith("file:") && dokIds.has(id))) {
        if (aktuell[clef] == null || JSON.stringify(aktuell[clef]) === "null") merke(clef, b.wert, "blob entier");
      }
      continue;
    }
    if (clef.startsWith("backup:")) continue;
    const s = tiefeScheibe(b.wert, marker);
    if (s === undefined) continue;
    let wert = fusion(aktuell[clef], s);
    if (clef === EVENTLOG_KEY && Array.isArray(wert)) {
      wert = [...wert].sort((x, y) => String(x && x.ts).localeCompare(String(y && y.ts)));
      wert = eventlogAnhaengen(wert.slice(0, -1), wert[wert.length - 1]).neu;
    }
    merke(clef, wert, `${zaehl(s)} entrée(s) de tranche → ${zaehl(aktuell[clef])} → ${zaehl(wert)}`);
  }
  return { zeugen: Z, neu, zeilen, warnungen };
}

// ------------------------------------------------------------
//  LA SERRURE et LES PORTES — même contrat que reset-september.
// ------------------------------------------------------------
let schreibenErlaubt = false;
export function schreibSperrePruefen() {
  if (!schreibenErlaubt) throw new Error("SERRURE : cet outil est en --pruefen (lecture seule) — aucune ecriture n'est possible sans --anwenden.");
}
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
  try { return JSON.parse(texte); } catch { throw new Error(`reponse illisible de l'API (non-JSON, ${texte.length} caracteres)`); }
}
async function backupsLesen(jeton, ref) {
  const z = await sql(jeton, ref, `select key, value from ${APP_STATE} where key like ${sqlText(BACKUP_PRAEFIX + ":%")} order by key`);
  if (!Array.isArray(z)) throw new Error("listage des sauvegardes illisible");
  return z.map((x) => ({ key: x.key, wert: jsonOderNull(x.value) }));
}
async function schluesselLesen(jeton, ref, keys) {
  const out = {};
  for (let i = 0; i < keys.length; i += 60) {
    const liste = keys.slice(i, i + 60).map((k) => sqlText(k)).join(", ");
    const z = await sql(jeton, ref, `select key, value, version from ${APP_STATE} where key in (${liste})`);
    for (const x of z) out[x.key] = { value: x.value, version: x.version };
  }
  return out;
}
async function schluesselSchreiben(jeton, ref, key, value, version) {
  schreibSperrePruefen();
  const l = await sql(jeton, ref, `update ${APP_STATE} set value = ${sqlText(value)}, version = ${Number(version) + 1}, updated_at = now()
     where key = ${sqlText(key)} and version = ${Number(version)} returning key`);
  if (!Array.isArray(l) || l.length !== 1) throw new Error(`COLLISION sur ${key} : la version ${version} n'est plus celle de la base. Rien d'autre n'a ete change ; relancer --pruefen puis --anwenden.`);
}
async function schluesselAnlegen(jeton, ref, key, value) {
  schreibSperrePruefen();
  const l = await sql(jeton, ref, `insert into ${APP_STATE} (key, value) values (${sqlText(key)}, ${sqlText(value)}) on conflict (key) do nothing returning key`);
  if (!Array.isArray(l) || l.length !== 1) throw new Error(`la sauvegarde ${key} existe DEJA — refus d'ecraser une sauvegarde.`);
}

const main = async () => {
  const a = process.argv.slice(2);
  const inconnu = a.find((x) => !["--anwenden", "--pruefen", "--wochen", "--sol"].includes(x));
  if (inconnu) throw new Error(`drapeau inconnu « ${inconnu} » — cet outil n'accepte que --pruefen (defaut), --wochen (lecture : la forme des semaines), --sol (le sol canonique des taux) ou --anwenden`);
  const anwenden = a.includes("--anwenden");
  const wochen = a.includes("--wochen");
  const sol = a.includes("--sol");
  const jeton = jetonLesen(), ref = refLesen();
  console.log(`projet ${ref.slice(0, 4)}… · mode ${anwenden ? "--ANWENDEN (la base sera ECRITE)" : "--pruefen (aucune ecriture)"}`);
  console.log("TEMOINS DE MESURE · RESTAURATION — decision de le propriétaire du 05.09.2026 : les 9 reviennent, et restent.");

  // --sol : LE SOL CANONIQUE DES TAUX (schirm/semis-soll.mjs, n°431). La photo
  // du 04.09 19 h 30 a fige une SALISSURE d'instrument (une sonde coupee par
  // la Porte abattue a 3003 s n'avait pas rendu son sol : « 150 SA »: 1 sur
  // P-R01-GERING36, temoin d'heritage pur) et la restauration l'a remise telle
  // quelle. Ici : le Grundlohn de chaque temoin R01 revient a GRUNDLOHN_SOLL,
  // et GERING36 ne porte AUCUN taux explicite par code. Rien d'autre ne bouge.
  if (sol) {
    const { GRUNDLOHN_SOLL } = await import("../schirm/semis-soll.mjs");
    const g = await schluesselLesen(jeton, ref, [STAMMDATEN_KEY, LOHNSAETZE_KEY]);
    const sd = alsObjekt(jsonOderNull(g[STAMMDATEN_KEY] && g[STAMMDATEN_KEY].value));
    const ls = alsObjekt(jsonOderNull(g[LOHNSAETZE_KEY] && g[LOHNSAETZE_KEY].value));
    const loehne = { ...alsObjekt(ls.loehne) };
    const zeilen = [];
    for (const m of alsListe(sd.mitarbeiter)) {
      if (!m || !(m.name in GRUNDLOHN_SOLL)) continue;
      const alt = alsObjekt(loehne[m.id]);
      const neu = m.name === "P-R01-GERING36" ? { std: Number(GRUNDLOHN_SOLL[m.name]) } : { ...alt, std: Number(GRUNDLOHN_SOLL[m.name]) };
      if (JSON.stringify(alt) !== JSON.stringify(neu)) { loehne[m.id] = neu; zeilen.push(`${m.name} : ${JSON.stringify(alt)} → ${JSON.stringify(neu)}`); }
    }
    console.log(`\n── SOL CANONIQUE DES TAUX : ${zeilen.length} temoin(s) a remettre`);
    for (const z of zeilen) console.log("   ± " + z);
    if (!zeilen.length || !anwenden) { console.log(anwenden ? "rien a ecrire." : "\n--pruefen : rien n'a ete ecrit. Relancer avec --sol --anwenden pour appliquer."); return; }
    schreibenErlaubt = true;
    const ts = new Date().toISOString().replace(/[:.]/g, "-");
    await schluesselAnlegen(jeton, ref, `${MEIN_PRAEFIX}:${LOHNSAETZE_KEY}:sol:${ts}`, g[LOHNSAETZE_KEY].value);
    await schluesselSchreiben(jeton, ref, LOHNSAETZE_KEY, JSON.stringify({ ...ls, loehne }), g[LOHNSAETZE_KEY].version);
    console.log(`FAIT : ${LOHNSAETZE_KEY} reecrite (sauvegarde ${MEIN_PRAEFIX}:${LOHNSAETZE_KEY}:sol:${ts}).`);
    return;
  }

  const alle = await backupsLesen(jeton, ref);
  const backups = aeltesteJeClef(alle);
  console.log(`\n${alle.length} sauvegarde(s) « ${BACKUP_PRAEFIX} », ${Object.keys(backups).length} clef(s) distinctes (la plus ancienne retenue par clef).`);
  // LA PHOTO COMPLÈTE. reset-september prend d'abord `backup:werksreset:latest`
  // (src/lib/backup.js `sicherungAblegen` : une photo du vide n'écrase jamais
  // une photo pleine) : c'est elle qui porte les mois de paie, les Ist-Zeiten,
  // les Nachweise et les plans d'août — les clefs VIDÉES d'un bloc n'ont pas
  // d'autre sauvegarde. Elle est la source PREMIÈRE ; les sauvegardes
  // clef-par-clef ne servent que pour ce qu'elle ne porte pas.
  const foto = await schluesselLesen(jeton, ref, [WERKSRESET_KEY]);
  const bk = foto[WERKSRESET_KEY] ? jsonOderNull(foto[WERKSRESET_KEY].value) : null;
  if (bk && bk.keys && typeof bk.keys === "object") {
    let n = 0;
    for (const [k, v] of Object.entries(bk.keys)) { if (v == null) continue; backups[k] = { ts: String(bk.erstelltAm || ""), name: WERKSRESET_KEY, wert: v }; n++; }
    console.log(`photo complète ${WERKSRESET_KEY} : ${n} clef(s), prise le ${bk.erstelltAm || "?"}, monde « ${bk.welt || "?"} » — source première.`);
    if (bk.welt && !/prod|echt|real/i.test(String(bk.welt))) console.log(`   ! ATTENTION : la photo ne se dit pas de la production (welt = ${bk.welt}) — a lire avant d'appliquer.`);
  } else console.log(`photo complète ${WERKSRESET_KEY} : ABSENTE ou illisible — seules les sauvegardes clef-par-clef servent.`);
  const gelesen = await schluesselLesen(jeton, ref, Object.keys(backups));
  const aktuell = {}; for (const k of Object.keys(backups)) if (gelesen[k]) aktuell[k] = jsonOderNull(gelesen[k].value);

  // --wochen : LECTURE SEULE — la forme des semaines de plan qui nomment un
  // témoin, et ce qu'elles portent d'autre (les clefs `state:ist` & co sont
  // POSITIONNELLES, `${semaine}_${kasten}_${jour}_${personne}` — lib/woche.js :
  // on ne peut pas découper une semaine sans savoir ce qu'on déplace).
  if (wochen) {
    const Z = zeugenFinden(backups[STAMMDATEN_KEY] && backups[STAMMDATEN_KEY].wert);
    const marker = markerVon(Z);
    for (const [clef, b] of Object.entries(backups)) {
      if (!clef.startsWith("plan:week:") || !marker(b.wert)) continue;
      const w = alsObjekt(b.wert);
      console.log(`\n── ${clef} — champs : ${Object.keys(w).map((k) => `${k}${Array.isArray(w[k]) ? `[${w[k].length}]` : ""}`).join(", ")}`);
      const listes = Object.entries(w).filter(([, v]) => Array.isArray(v));
      for (const [f, L] of listes) {
        L.forEach((e, i) => {
          const s = JSON.stringify(e);
          const pers = Object.entries(alsObjekt(e)).filter(([, v]) => Array.isArray(v)).map(([k, v]) => `${k}[${v.length}${v.length ? `, temoins ${v.filter((x) => marker(x)).length}` : ""}]`).join(" ");
          console.log(`   ${f}[${i}] ${marker(e) ? "TEMOIN" : "      "} ${String(e && (e.name || e.baustelle || e.bs || e.titel || "")).slice(0, 40).padEnd(40)} ${pers}  (${s.length} o)`);
        });
      }
      const tag = clef.slice("plan:week:".length);
      for (const k of ["state:ist", "state:anwesen", "state:psaq", "state:wa", "state:erinner", "state:warueck"]) {
        const v = backups[k] && alsObjekt(backups[k].wert);
        if (!v) continue;
        const n = Object.keys(v).filter((x) => x.startsWith(tag + "_")).length;
        if (n) console.log(`   ${k} : ${n} entree(s) positionnelle(s) pour cette semaine, ex. ${Object.keys(v).find((x) => x.startsWith(tag + "_"))}`);
      }
    }
    console.log(`\nplan:index (photo) : ${JSON.stringify(backups["plan:index"] && backups["plan:index"].wert).slice(0, 200)}`);
    console.log(`plan:index (base)  : ${JSON.stringify(aktuell["plan:index"]).slice(0, 200)}`);
    return;
  }

  const P = plan({ backups, aktuell });
  console.log(`\n── TEMOINS reconnus dans la sauvegarde des Stammdaten : ${P.zeugen.gefunden.length}/${MESSZEUGEN.length}`);
  for (const m of P.zeugen.gefunden) console.log(`   · ${m.name}  (${m.id})`);
  for (const w of P.warnungen) console.log(`   ! ${w}`);
  console.log(`\n── CLEFS A REECRIRE : ${P.zeilen.length}`);
  for (const z of P.zeilen) console.log(`   ± ${z.clef}  — ${z.was}`);
  const octets = Object.values(P.neu).reduce((s, v) => s + JSON.stringify(v).length, 0);
  console.log(`   (${Math.round(octets / 1000)} ko au total)`);

  if (!anwenden) { console.log("\n--pruefen : rien n'a ete ecrit. Relancer avec --anwenden pour appliquer."); return; }
  schreibenErlaubt = true;
  const jetzt = new Date();
  const ts = jetzt.toISOString().replace(/[:.]/g, "-");
  let n = 0;
  for (const clef of Object.keys(P.neu)) {
    const g = gelesen[clef];
    await schluesselAnlegen(jeton, ref, `${MEIN_PRAEFIX}:${clef}:${ts}`, g.value);
    await schluesselSchreiben(jeton, ref, clef, JSON.stringify(P.neu[clef]), g.version);
    n++; console.log(`   ecrit ${clef} (sauvegarde ${MEIN_PRAEFIX}:${clef}:${ts})`);
  }
  // La trace (garde n°158) — sur la fenetre vive du Verlauf, relue APRES nos ecritures.
  const log = await schluesselLesen(jeton, ref, [EVENTLOG_KEY]);
  if (log[EVENTLOG_KEY]) {
    const liste = jsonOderNull(log[EVENTLOG_KEY].value);
    const eintrag = verlaufEintrag({ aktion: "zeugen_wiederhergestellt", ref: "V10 · zeugen-wiederherstellen", jetzt,
      details: `${P.zeugen.gefunden.length} temoins de mesure restaures dans ${n} clef(s) depuis ${BACKUP_PRAEFIX} — decision de le propriétaire du 05.09.2026`,
      grund: "les sondes Lohn de la V10 lisent ces temoins ; sans eux la Porte n'est plus jamais verte" });
    const { neu } = eventlogAnhaengen(Array.isArray(liste) ? liste : [], eintrag);
    await schluesselSchreiben(jeton, ref, EVENTLOG_KEY, JSON.stringify(neu), log[EVENTLOG_KEY].version);
    console.log(`TRACE posee au Verlauf : « zeugen_wiederhergestellt ».`);
  }
  console.log(`\nFAIT : ${n} clef(s) reecrite(s).`);
};

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  historischGesperrt("zeugen-wiederherstellen");   // 06.11.2026 : fermé (écrivait state:eventlog en direct)
  main().catch((e) => { console.error(`\nREFUS : ${e.message}`); process.exit(1); });
}
