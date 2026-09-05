// ============================================================
//  V10 · ZEUGEN WIEDERHERSTELLEN — les 9 témoins de mesure reviennent, et
//  restent.
//
//  CE QUI S'EST PASSÉ. Le 04.09.2026 à 22 h 24, `reset-september.mjs --alles
//  --anwenden` (le geste de Wilfrid) a balayé la base d'exploitation : les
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
//  DÉCISION DE WILFRID, 05.09.2026 (~03 h 40), sur recommandation :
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
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import process from "node:process";
import {
  ZEUGEN, BACKUP_PRAEFIX, familieTrennen, verlaufEintrag, eventlogAnhaengen, sqlText,
  STAMMDATEN_KEY, LOHNSAETZE_KEY, FUHRPARK_KEY, VERWALTUNG_KEY, PERSONALAKTE_KEY, QUALIS_KEY,
} from "./reset-september.mjs";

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
export function zeugenFinden(stammdatenBackup, zeugen = ZEUGEN.mitarbeiter) {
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
  const tokens = [...ids, ...namen].filter((s) => String(s).length >= 4);
  return (v) => { const s = typeof v === "string" ? v : JSON.stringify(v); return s != null && tokens.some((t) => s.includes(t)); };
};

// ------------------------------------------------------------
//  LA COUPE PROFONDE — la tranche d'une valeur qui nomme un témoin.
//   · une liste garde les éléments qui nomment un témoin, chacun recoupé ;
//   · un objet est gardé s'il nomme un témoin : ses scalaires tels quels,
//     ses enfants recoupés (un enfant vide après coupe est retiré) ;
//   · un objet indexé par identifiant (clefs = ids de témoin) garde ces entrées.
// ------------------------------------------------------------
export function tiefeScheibe(wert, marker) {
  if (Array.isArray(wert)) {
    const out = [];
    for (const e of wert) {
      if (e && typeof e === "object") { const s = tiefeScheibe(e, marker); if (s !== undefined) out.push(s); }
      else if (marker(e)) out.push(e);
    }
    return out.length ? out : undefined;
  }
  if (wert && typeof wert === "object") {
    if (!marker(wert)) return undefined;
    const out = {};
    for (const [k, v] of Object.entries(wert)) {
      if (v && typeof v === "object") { const s = tiefeScheibe(v, marker); if (s !== undefined) out[k] = s; }
      else out[k] = v;
    }
    return out;
  }
  return marker(wert) ? wert : undefined;
}

// ------------------------------------------------------------
//  LA FUSION — ce que la base porte aujourd'hui reste ; la tranche s'y ajoute.
//   · listes : union, dédoublonnée par `id` quand il existe, sinon par texte ;
//   · objets : entrée absente → ajoutée ; deux listes → union ; deux objets →
//     récursif ; deux scalaires → l'actuel gagne.
// ------------------------------------------------------------
export function fusion(aktuell, scheibe) {
  if (scheibe === undefined) return aktuell;
  if (Array.isArray(aktuell) || Array.isArray(scheibe)) {
    const A = alsListe(aktuell), S = alsListe(scheibe);
    const marke = (e) => (e && typeof e === "object" && e.id != null ? "id:" + e.id : "j:" + JSON.stringify(e));
    const da = new Set(A.map(marke));
    const out = [...A];
    for (const e of S) { const m = marke(e); if (!da.has(m)) { da.add(m); out.push(e); } }
    return out;
  }
  if (aktuell && typeof aktuell === "object" && scheibe && typeof scheibe === "object") {
    const out = { ...aktuell };
    for (const [k, v] of Object.entries(scheibe)) {
      if (!(k in out) || out[k] == null) out[k] = v;
      else if (Array.isArray(out[k]) || Array.isArray(v) || (typeof out[k] === "object" && typeof v === "object")) out[k] = fusion(out[k], v);
      // deux scalaires : l'actuel gagne
    }
    return out;
  }
  return aktuell == null ? scheibe : aktuell;
}

// ------------------------------------------------------------
//  LE PLAN — pur, sans I/O : c'est lui que le banc éprouve.
//  `backups` : { clef: { wert } } (les plus anciennes) ; `aktuell` : { clef: wert }
//  Rend { zeugen, neu: { clef: valeurComplète }, zeilen: [{ clef, was }], warnungen }.
// ------------------------------------------------------------
export function plan({ backups, aktuell, zeugen = ZEUGEN.mitarbeiter }) {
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
  // ── TOUTES LES AUTRES CLEFS SAUVEGARDÉES — la coupe profonde.
  const speziell = new Set([STAMMDATEN_KEY, LOHNSAETZE_KEY, VERWALTUNG_KEY, PERSONALAKTE_KEY, QUALIS_KEY, FUHRPARK_KEY]);
  for (const [clef, b] of Object.entries(backups)) {
    if (speziell.has(clef)) continue;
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
  const inconnu = a.find((x) => !["--anwenden", "--pruefen"].includes(x));
  if (inconnu) throw new Error(`drapeau inconnu « ${inconnu} » — cet outil n'accepte que --pruefen (defaut) ou --anwenden`);
  const anwenden = a.includes("--anwenden");
  const jeton = jetonLesen(), ref = refLesen();
  console.log(`projet ${ref.slice(0, 4)}… · mode ${anwenden ? "--ANWENDEN (la base sera ECRITE)" : "--pruefen (aucune ecriture)"}`);
  console.log("TEMOINS DE MESURE · RESTAURATION — decision de Wilfrid du 05.09.2026 : les 9 reviennent, et restent.");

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

  const P = plan({ backups, aktuell });
  console.log(`\n── TEMOINS reconnus dans la sauvegarde des Stammdaten : ${P.zeugen.gefunden.length}/${ZEUGEN.mitarbeiter.length}`);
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
      details: `${P.zeugen.gefunden.length} temoins de mesure restaures dans ${n} clef(s) depuis ${BACKUP_PRAEFIX} — decision de Wilfrid du 05.09.2026`,
      grund: "les sondes Lohn de la V10 lisent ces temoins ; sans eux la Porte n'est plus jamais verte" });
    const { neu } = eventlogAnhaengen(Array.isArray(liste) ? liste : [], eintrag);
    await schluesselSchreiben(jeton, ref, EVENTLOG_KEY, JSON.stringify(neu), log[EVENTLOG_KEY].version);
    console.log(`TRACE posee au Verlauf : « zeugen_wiederhergestellt ».`);
  }
  console.log(`\nFAIT : ${n} clef(s) reecrite(s).`);
};

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  main().catch((e) => { console.error(`\nREFUS : ${e.message}`); process.exit(1); });
}
