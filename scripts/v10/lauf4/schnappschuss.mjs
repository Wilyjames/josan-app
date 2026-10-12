// ============================================================
//  LAUF 4 · L'INSTANTANÉ DU STAGING, EN LECTURE SEULE (lot K15, Wortlaut 540).
//
//  12.10.2026. Le relevé du 11.10 (agent M2, RAPPORTS/M2-PHASE-E.md §5.4) a
//  montré que l'instantané du LAUF 3 (`scripts/v10/tmp/_vt2609-schnappschuss.mjs`,
//  jamais commité) lisait 23 clefs KV et aucune table du lot 532. Depuis le
//  10.10, le planning, la cloche, les fiches et les Stundenlöhne font foi dans
//  leurs tables au staging (app_config.read_from) : un instantané qui ne lit
//  que le KV photographie une copie.
//
//  CE QU'IL LIT, PAR LA PORTE DES DEUX MONDES (`../balayage/sql-mondes.mjs`) :
//   · app_config.read_from, domaine par domaine ;
//   · app_state : chaque clef (heure, taille, md5 du serveur) ; les VALEURS des
//     seules clefs `state:`, `plan:` et `app:`, pour les empreintes et les
//     comparaisons ; les autres préfixes (backup, file, chat, geo…) sont
//     agrégés par préfixe, parce que leurs NOMS peuvent porter des personnes ;
//   · les tables du lot 532 : plan_wochen, plan_bloecke, schichten,
//     schicht_zeilen, schicht_bestaetigungen, wochen_bestaetigungen,
//     notifications (par source), notification_quittungen, mitarbeiter,
//     lohn_stundensaetze, lohn_funktionszusaetze ; et leistungsnachweise ;
//   · la taille de la base et des tables.
//
//  LES GARDES, DANS L'ORDRE OÙ ELLES MORDENT :
//   1. le monde se nomme (`--welt staging`) ; la production est REFUSÉE, et
//      aucune option ne la rouvre ;
//   2. le staging doit avoir une adresse, différente de celle de la production
//      (la porte lit `.env` à côté d'elle, donc dans l'arbre d'où l'on lance) ;
//   3. chaque requête est UN SELECT (ou WITH), sans verbe d'écriture, sans
//      `into`, sans verrou, et n'appelle que des fonctions de lecture d'une
//      liste fermée : `select plan_woche_schreiben(...)` est un SELECT qui
//      écrit, il est refusé.
//
//  LA SEMAINE DES TABLES SE RECONSTRUIT EN NODE, ligne pour ligne comme le
//  corps de `plan_woche_lesen` (migration 20261010100000 l. 100 à 158) : la
//  fonction serveur exige un profil connecté (`authorize('plan.select')`), et
//  la porte n'en a pas. Elle se compare au KV par la règle de l'app
//  (`tabellenAbgleichen`, planung.js l. 486 : gleichwertig(ohneStand(.))).
//
//  LES DATES DU PLAN NE SE LISENT PAS, ELLES SE MESURENT. `plan_wochen.monday`
//  et `schichten.datum` ont un jour de retard (migration 20261010100000 l. 221
//  `::timestamptz::date` en UTC, l. 350 `v_monday + v_d` ; lot K14). L'outil
//  ne date donc jamais une Schicht par ces colonnes : il la date par le tag
//  de sa semaine et son `wochentag`, et il compare ensuite les deux colonnes à
//  cette date attendue. Le décalage est NOMMÉ (« un_jour_de_retard ») ; il
//  n'est pas corrigé en silence, et l'outil dira « juste » le jour où le
//  correctif sera posé.
//
//  CE QU'IL ÉCRIT : un JSON stable (clefs triées, listes triées), sans valeur
//  de fiche, sans nom de personne, sans adresse : des empreintes, des comptes,
//  des identifiants de fiche et des noms de champ. Les valeurs ne sortent que
//  par `--werte <fichier>`, HORS du dépôt (refusé dedans).
//
//  Usage (sur le PC, depuis un arbre qui porte `.env`) :
//    node scripts/v10/lauf4/schnappschuss.mjs --welt staging --tag 2026-11-26
//         [--aus <dossier>] [--ersetzen] [--werte <fichier hors dépôt>]
//    node scripts/v10/lauf4/schnappschuss.mjs --vergleichen <alt.json> <neu.json>
//    node scripts/v10/lauf4/schnappschuss.mjs --mit-banc <staging.json> <SCHNAPPSCHUSS-BANC.json>
//  Les deux dernières formes ne touchent aucune base.
// ============================================================
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, normalize, resolve, sep } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import process from "node:process";
import { unpackWeek } from "../../../src/lib/woche.js";
import { gleichwertig } from "../../../src/lib/planMerge.js";
import { ohneStand } from "../../../src/lib/planStand.js";
import {
  ficheAusZeile, ficheGleich, lohnsaetzeTeilen, lohnsatzQuelle, funktionszusatzQuelle,
  satzGerundet, SEIT_IMMER,
} from "../../../src/data/repositories/stammdatenTabellen.js";

export const RACINE = resolve(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
export const LAUF4_DIR = join(RACINE, "docs", "AUTOPILOT", "VT2609", "LAUF-4");

// ------------------------------------------------------------
//  1. Les gardes
// ------------------------------------------------------------
/** Le seul monde que cet outil lit. */
export const WELT = "staging";

/** Refuse tout monde qui n'est pas le staging, et un staging qui serait la
 *  production. `refs` : les adresses que la porte a lues (`sql-mondes.mjs`). */
export function weltPruefen(welt, refs) {
  if (welt == null || welt === "") throw new Error("REFUS : le monde doit être nommé (--welt staging)");
  if (/^(production|produktion|prod|miroir)$/i.test(String(welt)))
    throw new Error("REFUS : la production n'est jamais lue par cet outil (lot K15) ; aucune option ne la rouvre");
  if (welt !== WELT) throw new Error(`REFUS : monde « ${welt} » inconnu, seul « ${WELT} » est lu`);
  if (!refs || !refs.staging) throw new Error("REFUS : le staging n'a pas d'adresse (.env sans VITE_SUPABASE_URL_STAGING dans cet arbre)");
  if (refs.production && refs.staging === refs.production) throw new Error("REFUS : l'adresse du staging est celle de la production");
  return true;
}

const VERBES = /\b(insert|update|delete|merge|upsert|alter|drop|create|truncate|grant|revoke|copy|call|do|perform|execute|prepare|deallocate|vacuum|analyze|cluster|reindex|refresh|comment|lock|listen|notify|unlisten|discard|reset|set|begin|commit|rollback|savepoint|release|security|into|share|import|load)\b/i;
/** Les seules fonctions qu'une requête de cet outil peut appeler. */
export const FONCTIONS_LECTURE = new Set([
  "count", "sum", "min", "max", "coalesce", "nullif", "md5", "octet_length", "length",
  "pg_column_size", "pg_database_size", "pg_total_relation_size", "current_database",
  "split_part", "to_jsonb", "jsonb_build_object", "jsonb_typeof", "lower", "upper", "btrim",
]);
const MOTS_AVANT_PARENTHESE = new Set(["in", "filter", "and", "or", "not", "exists", "as", "any", "all",
  "over", "from", "join", "on", "where", "select", "with", "when", "then", "else", "case", "by", "array", "values"]);

/** Une requête de LECTURE : un seul SELECT (ou WITH), sans verbe d'écriture,
 *  sans `into`, sans `for update/share`, et n'appelant que des fonctions de la
 *  liste. Lève avec le motif ; rend la requête sinon. */
export function pruefeSelect(q) {
  const ohne = String(q || "").replace(/--[^\n]*/g, " ").replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/'(?:[^']|'')*'/g, "''").replace(/"(?:[^"]|"")*"/g, "\"x\"");
  if (!/^\s*(select|with)\b/i.test(ohne)) throw new Error("REFUS : pas un SELECT");
  if (ohne.replace(/;\s*$/, "").includes(";")) throw new Error("REFUS : plusieurs instructions");
  const v = ohne.match(VERBES);
  if (v) throw new Error(`REFUS : mot interdit « ${v[1]} »`);
  for (const m of ohne.matchAll(/([a-z_][a-z0-9_.]*)\s*\(/gi)) {
    const nom = m[1].toLowerCase().replace(/^(public|pg_catalog)\./, "");
    if (MOTS_AVANT_PARENTHESE.has(nom) || FONCTIONS_LECTURE.has(nom)) continue;
    throw new Error(`REFUS : fonction hors de la liste de lecture « ${m[1]} »`);
  }
  return q;
}

/** La lecture réelle : la porte des deux mondes, derrière les deux gardes. */
export async function porteOeffnen(welt) {
  const porte = await import(pathToFileURL(join(RACINE, "scripts", "v10", "balayage", "sql-mondes.mjs")).href);
  weltPruefen(welt, porte.refs);
  return async (q) => porte.sql(WELT, pruefeSelect(q));
}

// ------------------------------------------------------------
//  2. Les outils de forme : stable, canonique, dates de Berlin
// ------------------------------------------------------------
/** Copie aux clefs triées, à toute profondeur (les listes gardent leur ordre). */
export function stabil(x) {
  if (Array.isArray(x)) return x.map(stabil);
  if (x && typeof x === "object") {
    const o = {};
    for (const k of Object.keys(x).sort()) if (x[k] !== undefined) o[k] = stabil(x[k]);
    return o;
  }
  return x;
}
/** L'empreinte d'une valeur, indépendante de l'ordre de ses clefs. */
export const abdruck = (x) => createHash("sha256").update(JSON.stringify(stabil(x === undefined ? null : x))).digest("hex").slice(0, 16);
const P = (v) => { if (typeof v !== "string") return v; try { return JSON.parse(v); } catch { return v; } };
const vergleicheText = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
export const zaehlen = (liste, f) => {
  const c = {};
  for (const e of liste) { const k = f(e); c[k] = (c[k] || 0) + 1; }
  return stabil(c);
};

const D = (iso) => { const [y, m, d] = String(iso).slice(0, 10).split("-").map(Number); return Date.UTC(y, m - 1, d); };
const iso = (ms) => new Date(ms).toISOString().slice(0, 10);
export const plusTage = (tag, n) => iso(D(tag) + n * 86_400_000);
export const tageZwischen = (von, bis) => Math.round((D(bis) - D(von)) / 86_400_000);

/** Une heure de Postgres (« 2026-10-10 00:36:38.761+00 ») ou ISO, en Date. */
export function zeit(ts) {
  if (ts == null || ts === "") return null;
  const s = String(ts).trim().replace(" ", "T").replace(/([+-]\d{2})$/, "$1:00");
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}
const BERLIN = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin", year: "numeric", month: "2-digit", day: "2-digit" });
/** Le jour de Berlin d'une heure, quel que soit le TZ du processus. */
export function berlinTag(ts) { const d = zeit(ts); return d ? BERLIN.format(d) : null; }

/** « 23.11-29.11.26 » → « 2026-11-23 » (le lundi que le tag nomme). */
export function tagZuMontag(tag) {
  const m = /^(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})$/.exec(String(tag || ""));
  if (!m) return null;
  const jahrEnde = 2000 + Number(m[5]);
  const jahr = Number(m[2]) > Number(m[4]) ? jahrEnde - 1 : jahrEnde;
  return `${jahr}-${m[2]}-${m[1]}`;
}
/** « 2026-11-23 » → « 23.11-29.11.26 ». */
export function montagZuTag(montag) {
  const ende = plusTage(montag, 6);
  const [, mm, dd] = montag.split("-");
  const [y2, m2, d2] = ende.split("-");
  return `${dd}.${mm}-${d2}.${m2}.${y2.slice(2)}`;
}
/** Le lundi de la semaine d'un jour. */
export function montagVon(tag) { const wd = (new Date(D(tag)).getUTCDay() + 6) % 7; return plusTage(tag, -wd); }

// ------------------------------------------------------------
//  3. Le planning : la semaine des tables, comme plan_woche_lesen
// ------------------------------------------------------------
/** La semaine compacte (forme packWeek) d'une ligne `plan_wochen` et de ses
 *  lignes liées, reconstruite exactement comme `plan_woche_lesen` :
 *  blocs par `block_index` ; `d` = un jour par `wochentag` jusqu'au dernier
 *  stocké (`roh`, ou null) ; `p` = `zeilen_anzahl` lignes de sept cases
 *  (`schicht_zeilen.roh` du jour, ou null) ; `m` = `material` ou [] ; le tout
 *  posé sur `kasten`, puis `kopf` reçoit `blocks`. Rend null sans `kopf`. */
export function wocheAusTabellen(woche, bloecke, schichten, zeilen) {
  if (!woche || P(woche.kopf) == null || woche.deleted_at) return null;
  const meine = (bloecke || []).filter((b) => b.woche_id === woche.id)
    .sort((a, b) => Number(a.block_index) - Number(b.block_index));
  const zeilenVon = new Map();
  for (const z of zeilen || []) {
    const k = `${z.schicht_id}|${Number(z.zeilen_index)}`;
    zeilenVon.set(k, z);
  }
  const blocks = meine.map((b) => {
    const s = (schichten || []).filter((x) => x.block_id === b.id);
    const amTag = new Map(s.map((x) => [Number(x.wochentag), x]));
    const max = s.length ? Math.max(...s.map((x) => Number(x.wochentag))) : -1;
    const d = [];
    for (let t = 0; t <= max; t += 1) { const x = amTag.get(t); d.push(x && x.roh != null ? P(x.roh) : null); }
    const p = [];
    for (let pi = 0; pi < Number(b.zeilen_anzahl || 0); pi += 1) {
      const zeile = [];
      for (let t = 0; t < 7; t += 1) {
        const x = amTag.get(t);
        const z = x ? zeilenVon.get(`${x.id}|${pi}`) : null;
        zeile.push(z && z.roh != null ? P(z.roh) : null);
      }
      p.push(zeile);
    }
    return { ...(P(b.kasten) || {}), d, p, m: P(b.material) == null ? [] : P(b.material) };
  });
  return { ...P(woche.kopf), blocks };
}

const leer = (v) => v == null || String(v).trim() === "";
/** Un jour du Kasten porte-t-il une Schicht ? La règle de `schichten.belegt`
 *  (migration 20261010100000 l. 376 à 382) : une heure, un client ou un
 *  Auftrag, ou une personne sur une ligne. */
export function tagBelegt(block, d) {
  const tag = Array.isArray(block && block.d) ? block.d[d] : null;
  const t = Array.isArray(tag) ? tag : [];
  if (!leer(t[0]) || !leer(t[1]) || !leer(t[2])) return true;
  return (Array.isArray(block && block.p) ? block.p : []).some((zeile) => {
    const c = Array.isArray(zeile) ? zeile[d] : null;
    return Array.isArray(c) && (!leer(c[1]) || !leer(c[2]));
  });
}

/** Les Schichten d'une semaine compacte, datées par le TAG (jamais par une
 *  colonne `datum`) : `[{datum, kasten, wochentag, status, personen}]`. */
export function schichtenDerWoche(tag, packed) {
  const montag = tagZuMontag(tag);
  const out = [];
  if (!montag || !packed || !Array.isArray(packed.blocks)) return out;
  packed.blocks.forEach((b, bi) => {
    const tage = Math.max(Array.isArray(b && b.d) ? b.d.length : 0, 7);
    for (let d = 0; d < tage && d < 7; d += 1) {
      if (!tagBelegt(b, d)) continue;
      const t = Array.isArray(b.d && b.d[d]) ? b.d[d] : [];
      const personen = (Array.isArray(b.p) ? b.p : []).filter((z) => Array.isArray(z && z[d]) && (!leer(z[d][1]) || !leer(z[d][2]))).length;
      out.push({ datum: plusTage(montag, d), kasten: bi, wochentag: d, status: leer(t[6]) ? "" : String(t[6]).trim(), personen });
    }
  });
  return out;
}

/** LE DÉCALAGE DES DATES DU PLAN, mesuré et nommé. `monday` et chaque
 *  `schichten.datum` sont confrontés au lundi que le tag nomme (+ wochentag).
 *  Rend { erwartet, montag_tabelle, versatz_montag, schichten: {versatz: n},
 *  urteil } ; `urteil` vaut « juste », « un_jour_de_retard » (le défaut connu
 *  du 10.10), « autre_versatz » ou « melange ». */
export function datumVersatz(tag, woche, schichten) {
  const erwartet = tagZuMontag(tag);
  const montag = woche && woche.monday ? String(woche.monday).slice(0, 10) : null;
  const versatzMontag = erwartet && montag ? tageZwischen(erwartet, montag) : null;
  const proSchicht = {};
  for (const s of (schichten || []).filter((x) => woche && x.woche_id === woche.id)) {
    if (!s.datum || !erwartet) continue;
    const v = tageZwischen(plusTage(erwartet, Number(s.wochentag)), String(s.datum).slice(0, 10));
    proSchicht[v] = (proSchicht[v] || 0) + 1;
  }
  const alle = [versatzMontag, ...Object.keys(proSchicht).map(Number)].filter((v) => v != null);
  const werte = [...new Set(alle)];
  const urteil = !werte.length ? "sans_objet"
    : werte.length > 1 ? "melange"
      : werte[0] === 0 ? "juste" : werte[0] === -1 ? "un_jour_de_retard" : "autre_versatz";
  return stabil({ erwartet, montag_tabelle: montag, versatz_montag: versatzMontag, schichten: proSchicht, urteil });
}

/** Les champs du Kasten déplié qui diffèrent (à la règle de l'app), et pour
 *  `days` les jours. */
function kastenFelder(a, b) {
  const felder = [];
  for (const k of [...new Set([...Object.keys(a || {}), ...Object.keys(b || {})])].sort()) {
    if (gleichwertig(a && a[k], b && b[k])) continue;
    if ((k === "days" || k === "pers") && Array.isArray(a && a[k]) && Array.isArray(b && b[k])) {
      const n = Math.max(a[k].length, b[k].length);
      for (let d = 0; d < n; d += 1) if (!gleichwertig(a[k][d], b[k][d])) felder.push(`${k}[${d}]`);
    } else felder.push(k);
  }
  return felder;
}

/** LA SEMAINE DES TABLES CONTRE SA COPIE KV, à la règle de l'app.
 *  `tab` et `kv` : semaines compactes (ou null). `readFrom` : read_from.planung.
 *  Rend les deux côtés résumés, l'égalité, la source qui GILT pour l'écran,
 *  et chaque écart nommé (`domaene`, `art`, `ref`, détails). */
export function planVergleichen(tag, tab, kv, readFrom) {
  const ecarts = [];
  const nenne = (art, extra = {}) => ecarts.push({ domaene: "planung", art, ref: tag, ...extra });
  let tU = null; let kU = null;
  try { tU = tab ? unpackWeek(tab) : null; } catch (e) { nenne("tabellen_unlesbar", { fehler: String(e.message || e) }); }
  try { kU = kv ? unpackWeek(kv) : null; } catch (e) { nenne("kv_unlesbar", { fehler: String(e.message || e) }); }
  const gleich = !!(tU && kU && gleichwertig(ohneStand(tU), ohneStand(kU)));
  const gleichMitStand = !!(tU && kU && gleichwertig(tU, kU));
  const nKv = kv && Array.isArray(kv.blocks) ? kv.blocks.length : 0;
  const nTab = tab && Array.isArray(tab.blocks) ? tab.blocks.length : 0;
  if (tab && kv && !gleich) {
    if (nKv !== nTab) nenne("anzahl_kaesten_verschieden", { tabellen: nTab, kv: nKv });
    const basis = { ...kv, blocks: [] };
    for (let i = 0; i < Math.max(nKv, nTab); i += 1) {
      const a = tab.blocks[i]; const b = kv.blocks[i];
      if (!a || !b) { nenne(a ? "kasten_nur_in_tabellen" : "kasten_nur_im_kv", { kasten: i }); continue; }
      let ua; let ub;
      try { ua = ohneStand(unpackWeek({ ...basis, blocks: [a] })).blocks[0]; ub = ohneStand(unpackWeek({ ...basis, blocks: [b] })).blocks[0]; }
      catch (e) { nenne("kasten_unlesbar", { kasten: i, fehler: String(e.message || e) }); continue; }
      const felder = kastenFelder(ua, ub);
      if (felder.length) nenne("kasten_verschieden", { kasten: i, felder });
    }
    const kopfFelder = [...new Set([...Object.keys(tab), ...Object.keys(kv)])].filter((k) => k !== "blocks")
      .filter((k) => !gleichwertig(tab[k], kv[k])).sort();
    if (kopfFelder.length) nenne("kopf_verschieden", { felder: kopfFelder });
  }
  if (kv && !tab && readFrom === "tables") nenne("kv_ohne_tabellen", { kaesten: nKv, hinweis: nKv ? "l'app lit le KV ; la première écriture déposera la semaine dans les tables" : "semaine vide : sans Schicht, pas de ligne, l'app lit le KV" });
  if (tab && !kv) nenne("tabellen_ohne_kv", { kaesten: nTab });
  let gilt = "kv";
  if (readFrom === "tables") gilt = !tab ? "kv" : !kv ? "tables" : gleich ? "tables" : "kv";
  if (readFrom === "tables" && tab && kv && !gleich)
    nenne("kv_gewinnt_beim_lesen", { hinweis: "tabellenAbgleichen : le KV gagne et retourne aux tables (plan_tabellen_nachgezogen) à la première lecture d'un profil qui a plan.write" });
  return stabil({
    kv: kv ? { kaesten: nKv, abdruck: abdruck(kU ? ohneStand(kU) : kv) } : null,
    tabellen: tab ? { kaesten: nTab, abdruck: abdruck(tU ? ohneStand(tU) : tab) } : null,
    gleich_regel_der_app: gleich, gleich_mit_stand: gleichMitStand, gilt, read_from: readFrom || "kv",
    ecarts: ecartsTrier(ecarts),
  });
}

export function ecartsTrier(liste) {
  return liste.map(stabil).sort((a, b) => vergleicheText(`${a.domaene}|${a.art}|${a.ref}|${a.kasten ?? ""}|${a.spalte ?? ""}`,
    `${b.domaene}|${b.art}|${b.ref}|${b.kasten ?? ""}|${b.spalte ?? ""}`));
}

// ------------------------------------------------------------
//  4. La cloche, les fiches, les Stundenlöhne
// ------------------------------------------------------------
/** L'id d'avis d'une ligne, comme l'app le lit (notifications/repository.js
 *  l. 1043 : `id: z.quelle_id || z.id`). */
export const avisIdVonZeile = (z) => String(z.quelle_id || z.id || "");

/** La cloche des tables (lignes groupées par avis) contre `state:notifv2`.
 *  `gruppen` : [{avis, typ, zeilen, offen, gelesen, bestaetigt, c, ohne_quelle}]. */
export function glockeVergleichen(kvAvis, gruppen, readFrom) {
  const kv = Array.isArray(kvAvis) ? kvAvis : [];
  const tab = new Map();
  for (const g of gruppen || []) {
    const k = String(g.avis);
    const alt = tab.get(k) || { zeilen: 0, offen: 0, typ: g.typ, c: g.c };
    alt.zeilen += Number(g.zeilen || 0); alt.offen += Number(g.offen || 0);
    tab.set(k, alt);
  }
  const kvIds = new Set(kv.map((e) => String(e && e.id)));
  const kvOhneZeile = kv.filter((e) => e && !tab.has(String(e.id)));
  const tabOhneKv = [...tab.entries()].filter(([k]) => !kvIds.has(k));
  const ecarts = [];
  const monat = (ts) => (berlinTag(ts) || "????-??").slice(0, 7);
  for (const [k, n] of Object.entries(zaehlen(kvOhneZeile, (e) => `${monat(e.created_at)} ${e.typ}`)))
    ecarts.push({ domaene: "notifications", art: "avis_kv_sans_ligne", ref: k, anzahl: n });
  for (const [k, n] of Object.entries(zaehlen(tabOhneKv, ([, g]) => `${monat(g.c)} ${g.typ}`)))
    ecarts.push({ domaene: "notifications", art: "ligne_sans_avis_kv", ref: k, anzahl: n });
  const ohneQuelle = (gruppen || []).reduce((s, g) => s + Number(g.ohne_quelle || 0), 0);
  if (ohneQuelle) ecarts.push({ domaene: "notifications", art: "ligne_sans_quelle_id", ref: "notifications", anzahl: ohneQuelle });
  return stabil({
    read_from: readFrom || "kv", gilt: readFrom === "tables" ? "tables" : "kv",
    kv: { avis: kv.length, abdruck: abdruck([...kvIds].sort()) },
    tabellen: { avis: tab.size, zeilen: [...tab.values()].reduce((s, g) => s + g.zeilen, 0), offen: [...tab.values()].reduce((s, g) => s + g.offen, 0), abdruck: abdruck([...tab.keys()].sort()) },
    ecarts: ecartsTrier(ecarts),
  });
}

/** Les fiches des lignes `mitarbeiter` contre le bloc `app:stammdaten`, à la
 *  règle de `fichenAbgleichen` (lohnsaetze.js l. 364) : une fiche sans nom est
 *  ignorée, `ficheGleich(ficheAusZeile(ligne), fiche)`. N'écrit que des ids et
 *  des noms de champ, jamais une valeur. */
export function fichenVergleichen(sd, zeilen, readFrom) {
  const ma = sd && Array.isArray(sd.mitarbeiter) ? sd.mitarbeiter : [];
  const karte = new Map();
  for (const r of (zeilen || []).map(P)) { const f = ficheAusZeile(r); if (f) karte.set(String(f.id), { fiche: f, aktiv: r.aktiv !== false }); }
  const ecarts = [];
  const imBloc = new Set();
  let identiques = 0; let ohneName = 0;
  for (const m of ma) {
    if (!m || typeof m !== "object" || m.id == null || typeof m.name !== "string" || !m.name.trim()) { ohneName += 1; continue; }
    const id = String(m.id); imBloc.add(id);
    const z = karte.get(id);
    if (!z) { ecarts.push({ domaene: "verwaltung", art: "fiche_sans_ligne", ref: id }); continue; }
    if (ficheGleich(z.fiche, m)) { identiques += 1; continue; }
    const champs = [...new Set([...Object.keys(z.fiche), ...Object.keys(m)])]
      .filter((k) => JSON.stringify(stabil(z.fiche[k])) !== JSON.stringify(stabil(m[k]))).sort();
    ecarts.push({ domaene: "verwaltung", art: "fiche_differente", ref: id, champs });
  }
  const sansFiche = [...karte.entries()].filter(([k]) => !imBloc.has(k));
  const actives = sansFiche.filter(([, z]) => z.aktiv).map(([k]) => k).sort();
  if (actives.length) ecarts.push({ domaene: "verwaltung", art: "ligne_active_sans_fiche", ref: "mitarbeiter", ids: actives });
  return stabil({
    read_from: readFrom || "kv", gilt: "kv",
    regle: "fichenAbgleichen : le bloc app:stammdaten gagne et retourne aux lignes",
    bloc: ma.length, lignes_avec_cle: karte.size, identiques, ignorees_sans_nom: ohneName,
    lignes_sans_fiche: sansFiche.length, lignes_sans_fiche_actives: actives.length,
    abdruck_bloc: abdruck(ma), ecarts: ecartsTrier(ecarts),
  });
}

/** Les Stundenlöhne des lignes contre `state:lohnsaetze`, à la règle de
 *  `lohnAbgleichen` (lohnsaetze.js l. 314) : lignes « depuis toujours »,
 *  taux arrondis à quatre décimales. */
export function lohnVergleichen(ls, saetzeZeilen, zusaetzeZeilen, readFrom) {
  const { satz } = lohnsaetzeTeilen(ls || {});
  const soll = {
    saetze: new Map(satz.loehne.map((z) => [lohnsatzQuelle(z.ref, z.art, z.funktion), z])),
    zusaetze: new Map(satz.funktionsZusaetze.map((z) => [funktionszusatzQuelle(z.funktion), z])),
  };
  const ist = { saetze: new Map(), zusaetze: new Map() };
  let datiert = 0;
  for (const r of saetzeZeilen || []) {
    if (r.source_key && String(r.gueltig_ab || SEIT_IMMER) === SEIT_IMMER) ist.saetze.set(r.source_key, { satz: Number(r.satz) });
    else datiert += 1;
  }
  for (const r of zusaetzeZeilen || []) {
    if (r.source_key && String(r.gueltig_ab || SEIT_IMMER) === SEIT_IMMER) ist.zusaetze.set(r.source_key, { zusatz: Number(r.zusatz) });
    else datiert += 1;
  }
  const ecarts = [];
  const pruefe = (art, s, i, feld) => {
    for (const [k, z] of s) { const r = i.get(k); if (r && satzGerundet(r[feld]) === satzGerundet(z[feld])) continue; ecarts.push({ domaene: "lohn", art: r ? `${art}_verschieden` : `${art}_ohne_zeile`, ref: k }); }
    for (const k of i.keys()) if (!s.has(k)) ecarts.push({ domaene: "lohn", art: `${art}_zeile_ohne_bloc`, ref: k });
  };
  pruefe("satz", soll.saetze, ist.saetze, "satz");
  pruefe("zusatz", soll.zusaetze, ist.zusaetze, "zusatz");
  return stabil({
    read_from: readFrom || "kv", gilt: "kv",
    regle: "lohnAbgleichen : le bloc state:lohnsaetze gagne et retourne aux lignes",
    bloc_saetze: soll.saetze.size, bloc_zusaetze: soll.zusaetze.size,
    lignes_saetze: (saetzeZeilen || []).length, lignes_zusaetze: (zusaetzeZeilen || []).length,
    lignes_datees_hors_regle: datiert, ecarts: ecartsTrier(ecarts),
  });
}

// ------------------------------------------------------------
//  5. Les requêtes (toutes passent par pruefeSelect)
// ------------------------------------------------------------
/** Préfixes dont on lit la valeur et dont on écrit le nom de chaque clef. */
export const EINZELN = ["app", "plan", "state"];
export const TABELLEN_532 = ["plan_wochen", "plan_bloecke", "schichten", "schicht_zeilen", "schicht_bestaetigungen",
  "wochen_bestaetigungen", "notifications", "notification_quittungen", "mitarbeiter", "lohn_stundensaetze",
  "lohn_funktionszusaetze", "leistungsnachweise"];

export const ABFRAGEN = Object.freeze({
  read_from: "select value from public.app_config where key = 'read_from'",
  kv_liste: "select key, updated_at::text as updated_at, octet_length(value::text) as octets, md5(value::text) as md5 from public.app_state order by key",
  kv_werte: "select key, value::text as value from public.app_state where key like 'state:%' or key like 'plan:%' or key like 'app:%' order by key",
  plan_wochen: "select id, tag, monday::text as monday, version::text as version, kopf, struktur_hash, deleted_at::text as deleted_at, updated_at::text as updated_at from public.plan_wochen order by tag",
  plan_bloecke: "select b.id, b.woche_id, b.block_index, b.kasten, b.material, b.zeilen_anzahl, b.inhalt_hash from public.plan_bloecke b order by b.woche_id, b.block_index",
  schichten: "select s.id, s.woche_id, s.block_id, s.wochentag, s.datum::text as datum, s.roh, s.status::text as status, s.belegt, s.source_key from public.schichten s where s.woche_id is not null order by s.source_key",
  schicht_zeilen: "select z.schicht_id, z.zeilen_index, z.roh from public.schicht_zeilen z join public.schichten s on s.id = z.schicht_id where s.woche_id is not null order by z.schicht_id, z.zeilen_index",
  schicht_bestaetigungen: "select woche_tag, schicht_key, status::text as status, quelle::text as quelle, entschieden_am::text as entschieden_am, md5(coalesce(namens_schluessel, '')) as person from public.schicht_bestaetigungen order by woche_tag, schicht_key, entschieden_am",
  wochen_bestaetigungen: "select woche_tag, bestaetigt_am::text as bestaetigt_am, quelle::text as quelle, md5(coalesce(namens_schluessel, '')) as person from public.wochen_bestaetigungen order by woche_tag, bestaetigt_am",
  glocke: "select coalesce(n.quelle_id, n.id::text) as avis, n.typ, count(*) as zeilen, count(*) filter (where n.zurueckgezogen_am is null) as offen, count(*) filter (where n.gelesen_am is not null) as gelesen, count(*) filter (where n.bestaetigt_am is not null) as bestaetigt, count(*) filter (where n.quelle_id is null) as ohne_quelle, min(n.created_at)::text as c from public.notifications n group by 1, 2 order by 1, 2",
  quittungen: "select count(*) as anzahl from public.notification_quittungen",
  fiches: "select to_jsonb(m) as r from public.mitarbeiter m where m.source_key is not null order by m.source_key",
  lohn_saetze: "select source_key, satz, gueltig_ab::text as gueltig_ab from public.lohn_stundensaetze order by source_key, gueltig_ab",
  lohn_zusaetze: "select source_key, zusatz, gueltig_ab::text as gueltig_ab from public.lohn_funktionszusaetze order by source_key, gueltig_ab",
  ln: "select l.status::text as status, l.version, s.source_key as schicht, l.updated_at::text as updated_at from public.leistungsnachweise l join public.schichten s on s.id = l.schicht_id order by s.source_key",
  groesse: "select pg_database_size(current_database()) as base, pg_total_relation_size('public.app_state') as app_state",
  tabellen: `select c.relname as tabelle, c.reltuples::bigint as lignes_estimees, pg_total_relation_size(c.oid) as octets from pg_catalog.pg_class c join pg_catalog.pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relkind = 'r' and c.relname in (${TABELLEN_532.map((t) => `'${t}'`).join(", ")}) order by c.relname`,
  praefixe: "select split_part(key, ':', 1) as prefixe, count(*) as clefs, sum(octet_length(value::text)) as octets_texte, sum(pg_column_size(value)) as octets_disque from public.app_state group by 1 order by 1",
});

/** Joue toutes les requêtes par `lire(sql, nom)` et rend les lignes brutes. */
export async function lesen(lire) {
  const roh = {};
  for (const [nom, q] of Object.entries(ABFRAGEN)) {
    pruefeSelect(q);
    roh[nom] = await lire(q, nom);
  }
  return roh;
}

// ------------------------------------------------------------
//  6. L'instantané
// ------------------------------------------------------------
const zahl = (v) => (v == null || v === "" ? null : Number(v));

/** Les valeurs KV lues, par clef (texte → valeur). */
export function kvWerte(roh) {
  return Object.fromEntries((roh.kv_werte || []).map((r) => [r.key, P(r.value)]));
}

/** Toutes les semaines : celles des tables et celles du KV. */
export function planWochen(roh) {
  const readFrom = (P((roh.read_from || [])[0] && roh.read_from[0].value) || {}).planung || "kv";
  const werte = kvWerte(roh);
  const wochen = new Map((roh.plan_wochen || []).filter((w) => !w.deleted_at).map((w) => [w.tag, w]));
  const tags = new Set([...wochen.keys(), ...Object.keys(werte).filter((k) => k.startsWith("plan:week:")).map((k) => k.slice(10))]);
  const out = {};
  for (const tag of [...tags].sort()) {
    const w = wochen.get(tag) || null;
    const tab = w ? wocheAusTabellen(w, roh.plan_bloecke, roh.schichten, roh.schicht_zeilen) : null;
    const kv = werte[`plan:week:${tag}`] || null;
    const v = planVergleichen(tag, tab, kv, readFrom);
    const zeilen = w ? (roh.schicht_zeilen || []).filter((z) => (roh.schichten || []).some((s) => s.id === z.schicht_id && s.woche_id === w.id)).length : 0;
    out[tag] = stabil({
      ...v,
      tabellen_zeilen: w ? {
        version: zahl(w.version), kopf: P(w.kopf) != null, bloecke: (roh.plan_bloecke || []).filter((b) => b.woche_id === w.id).length,
        schichten: (roh.schichten || []).filter((s) => s.woche_id === w.id).length, zeilen,
      } : null,
      datum: w ? datumVersatz(tag, w, roh.schichten) : null,
      _tab: tab, _kv: kv,
    });
  }
  return out;
}

/** Les écarts de date de toutes les semaines, nommés, et leur somme. */
export function datumEcarts(wochen) {
  const ecarts = [];
  const summe = { plan_wochen: {}, schichten: {} };
  for (const [tag, w] of Object.entries(wochen)) {
    if (!w.datum) continue;
    const vm = w.datum.versatz_montag;
    if (vm != null) summe.plan_wochen[vm] = (summe.plan_wochen[vm] || 0) + 1;
    for (const [v, n] of Object.entries(w.datum.schichten || {})) summe.schichten[v] = (summe.schichten[v] || 0) + n;
    if (w.datum.urteil === "juste" || w.datum.urteil === "sans_objet") continue;
    if (vm) ecarts.push({ domaene: "planung", art: w.datum.urteil === "un_jour_de_retard" ? "date_un_jour_de_retard" : "date_decalee", ref: tag, spalte: "plan_wochen.monday", erwartet: w.datum.erwartet, gelesen: w.datum.montag_tabelle, versatz: vm });
    const falsch = Object.entries(w.datum.schichten || {}).filter(([v]) => Number(v) !== 0);
    if (falsch.length) ecarts.push({ domaene: "planung", art: w.datum.urteil === "un_jour_de_retard" ? "date_un_jour_de_retard" : "date_decalee", ref: tag, spalte: "schichten.datum", versatz: stabil(Object.fromEntries(falsch)) });
  }
  const versatz = new Set([...Object.keys(summe.plan_wochen), ...Object.keys(summe.schichten)].map(Number));
  const urteil = !versatz.size ? "sans_objet" : versatz.size > 1 ? "melange" : versatz.has(0) ? "juste" : versatz.has(-1) ? "un_jour_de_retard" : "autre_versatz";
  return { ecarts, summe: stabil({ ...summe, urteil,
    cause: urteil === "juste" ? null : "migration 20261010100000 l. 221 (::timestamptz::date en UTC) et l. 350 (v_monday + v_d) ; correctif : lot K14",
    regle: "aucune Schicht n'est datée par schichten.datum ni plan_wochen.monday : la date vient du tag de la semaine et du wochentag" }) };
}

/** Construit l'instantané stable à partir des lignes brutes. */
export function schnappschussBauen(roh, { tag, erzeugt = new Date().toISOString() } = {}) {
  const readFrom = stabil(P((roh.read_from || [])[0] && roh.read_from[0].value) || {});
  const werte = kvWerte(roh);
  const liste = (roh.kv_liste || []).slice().sort((a, b) => vergleicheText(a.key, b.key));
  const einzeln = liste.filter((r) => EINZELN.includes(String(r.key).split(":")[0]));
  const agg = {};
  for (const r of liste.filter((x) => !EINZELN.includes(String(x.key).split(":")[0]))) {
    const p = String(r.key).split(":")[0];
    const a = agg[p] || (agg[p] = { clefs: 0, octets: 0, md5: [] });
    a.clefs += 1; a.octets += Number(r.octets || 0); a.md5.push(`${r.key}\u0000${r.md5}`);
  }
  const aggregiert = Object.fromEntries(Object.entries(agg).sort(([a], [b]) => vergleicheText(a, b))
    .map(([p, a]) => [p, { clefs: a.clefs, octets: a.octets, abdruck: abdruck(a.md5.sort()) }]));
  const schluessel = einzeln.map((r) => r.key);
  const fingerabdruck = Object.fromEntries(schluessel.map((k) => [k, abdruck(werte[k] === undefined ? null : werte[k])]));
  const kv = Object.fromEntries(einzeln.map((r) => [r.key, { updated_at: r.updated_at, octets: zahl(r.octets), md5: r.md5 }]));

  const wochen = planWochen(roh);
  const { ecarts: dEcarts, summe: dSumme } = datumEcarts(wochen);
  const planung = Object.fromEntries(Object.entries(wochen).map(([t, w]) => {
    const { _tab, _kv, ...rest } = w;
    return [t, rest];
  }));
  const glocke = glockeVergleichen(werte["state:notifv2"], roh.glocke, readFrom.notifications);
  const fiches = fichenVergleichen(werte["app:stammdaten"], (roh.fiches || []).map((x) => P(x.r)), readFrom.verwaltung);
  const loehne = lohnVergleichen(werte["state:lohnsaetze"], roh.lohn_saetze, roh.lohn_zusaetze, readFrom.lohn);
  const meldungen = readFrom.notifications === "tables"
    ? (roh.glocke || []).filter((g) => Number(g.offen) > 0) : (Array.isArray(werte["state:notifv2"]) ? werte["state:notifv2"] : []);
  const ecarts = ecartsTrier([
    ...Object.values(planung).flatMap((w) => w.ecarts || []), ...dEcarts,
    ...glocke.ecarts, ...fiches.ecarts, ...loehne.ecarts,
  ]);
  const g = (roh.groesse || [])[0] || {};
  return stabil({
    art: "SCHNAPPSCHUSS-STAGING", tag: tag || null, erzeugt, welt: WELT,
    pfad: { planung: readFrom.planung || "kv", meldungen: readFrom.notifications || "kv", verwaltung: readFrom.verwaltung || "kv", lohn: readFrom.lohn || "kv" },
    read_from: readFrom,
    fingerabdruck_regel: "sha256 de JSON.stringify aux clefs triées, 16 signes (abdruck) ; comparable au banc par mitBancVergleichen",
    schluessel, fingerabdruck, kv, kv_aggregiert: aggregiert,
    meldungenAnzahl: new Set(meldungen.map((m) => String(m.avis || m.id))).size,
    tabellen: {
      planung, datum_versatz: dSumme,
      bestaetigungen: {
        schicht: { zeilen: (roh.schicht_bestaetigungen || []).length, nach_woche: zaehlen(roh.schicht_bestaetigungen || [], (r) => `${r.woche_tag} ${r.status}`), abdruck: abdruck(roh.schicht_bestaetigungen || []) },
        woche: { zeilen: (roh.wochen_bestaetigungen || []).length, nach_woche: zaehlen(roh.wochen_bestaetigungen || [], (r) => r.woche_tag), abdruck: abdruck(roh.wochen_bestaetigungen || []) },
      },
      glocke, quittungen: zahl(((roh.quittungen || [])[0] || {}).anzahl), fiches, loehne,
      ln: { zeilen: (roh.ln || []).length, nach_status: zaehlen(roh.ln || [], (r) => r.status), abdruck: abdruck(roh.ln || []) },
    },
    groesse: {
      base: zahl(g.base), app_state: zahl(g.app_state),
      tabellen: Object.fromEntries((roh.tabellen || []).map((t) => [t.tabelle, { lignes_estimees: zahl(t.lignes_estimees), octets: zahl(t.octets) }])),
      praefixe: Object.fromEntries((roh.praefixe || []).map((p) => [p.prefixe, { clefs: zahl(p.clefs), octets_texte: zahl(p.octets_texte), octets_disque: zahl(p.octets_disque) }])),
    },
    ecarts, ecarts_anzahl: zaehlen(ecarts, (e) => `${e.domaene} ${e.art}`),
  });
}

/** Le texte écrit : stable, une clef par ligne, fin de ligne finale. */
export const alsText = (s) => JSON.stringify(stabil(s), null, 1) + "\n";

// ------------------------------------------------------------
//  7. Comparer : d'un jour à l'autre, et au banc
// ------------------------------------------------------------
/** Deux instantanés du staging (ou deux jours) : ce qui a bougé. `erzeugt`
 *  n'est pas un fait du monde, il ne compte pas. */
export function schnappschussVergleichen(alt, neu) {
  const a = alt.fingerabdruck || {}; const b = neu.fingerabdruck || {};
  const neuK = Object.keys(b).filter((k) => !(k in a)).sort();
  const wegK = Object.keys(a).filter((k) => !(k in b)).sort();
  const geaendert = Object.keys(b).filter((k) => k in a && a[k] !== b[k]).sort();
  const agg = {};
  for (const p of [...new Set([...Object.keys(alt.kv_aggregiert || {}), ...Object.keys(neu.kv_aggregiert || {})])].sort()) {
    const x = (alt.kv_aggregiert || {})[p]; const y = (neu.kv_aggregiert || {})[p];
    if (!x || !y || x.abdruck !== y.abdruck) agg[p] = { alt: x ? x.clefs : 0, neu: y ? y.clefs : 0 };
  }
  const wochen = {};
  const pa = (alt.tabellen && alt.tabellen.planung) || {}; const pb = (neu.tabellen && neu.tabellen.planung) || {};
  for (const t of [...new Set([...Object.keys(pa), ...Object.keys(pb)])].sort()) {
    const x = pa[t]; const y = pb[t];
    const ax = x && (x.tabellen || x.kv); const ay = y && (y.tabellen || y.kv);
    if (JSON.stringify(stabil(ax)) !== JSON.stringify(stabil(ay)) || (x && x.gilt) !== (y && y.gilt)) wochen[t] = { alt: x ? { gilt: x.gilt, kaesten: (x.tabellen || x.kv || {}).kaesten } : null, neu: y ? { gilt: y.gilt, kaesten: (y.tabellen || y.kv || {}).kaesten } : null };
  }
  const ecartsAlt = new Set((alt.ecarts || []).map((e) => JSON.stringify(stabil(e))));
  const ecartsNeu = new Set((neu.ecarts || []).map((e) => JSON.stringify(stabil(e))));
  return stabil({
    alt: { tag: alt.tag, erzeugt: alt.erzeugt }, neu: { tag: neu.tag, erzeugt: neu.erzeugt },
    clefs: { neu: neuK, weg: wegK, geaendert }, kv_aggregiert: agg, planung: wochen,
    meldungen: { alt: alt.meldungenAnzahl, neu: neu.meldungenAnzahl },
    ecarts: { neu: [...ecartsNeu].filter((e) => !ecartsAlt.has(e)).map(JSON.parse), weg: [...ecartsAlt].filter((e) => !ecartsNeu.has(e)).map(JSON.parse) },
    gleich: !neuK.length && !wegK.length && !geaendert.length && !Object.keys(agg).length && !Object.keys(wochen).length,
  });
}

/** L'instantané du staging contre SCHNAPPSCHUSS-BANC (lot K2) : les clefs
 *  communes, empreintes recalculées du côté du banc à la même règle
 *  (`zustand.mem`, valeurs déjà dépliées), et le nombre d'avis. */
export function mitBancVergleichen(staging, banc) {
  const mem = (banc && banc.zustand && banc.zustand.mem) || null;
  if (!mem) throw new Error("instantané du banc sans zustand.mem");
  const b = Object.fromEntries(Object.entries(mem).map(([k, v]) => [k, abdruck(v)]));
  const s = staging.fingerabdruck || {};
  const gemeinsam = Object.keys(b).filter((k) => k in s).sort();
  return stabil({
    staging: { tag: staging.tag, welt: staging.welt, pfad: staging.pfad }, banc: { tag: banc.tag, welt: banc.welt, pfad: banc.pfad },
    gleich: gemeinsam.filter((k) => s[k] === b[k]), verschieden: gemeinsam.filter((k) => s[k] !== b[k]),
    nur_staging: Object.keys(s).filter((k) => !(k in b)).sort(), nur_banc: Object.keys(b).filter((k) => !(k in s)).sort(),
    meldungen: { staging: staging.meldungenAnzahl, banc: Array.isArray(banc.zustand.meldungen) ? banc.zustand.meldungen.length : banc.meldungenAnzahl },
    hinweis: banc.pfad && banc.pfad.planung !== staging.pfad.planung
      ? `le banc lit le planning par « ${banc.pfad.planung} », le staging par « ${staging.pfad.planung} » : les semaines se comparent sur le KV du staging (plan:week:*), qui est la copie que l'app tient égale aux tables`
      : null,
  });
}

// ------------------------------------------------------------
//  8. Écrire, et la ligne de commande
// ------------------------------------------------------------
/** Un chemin dans le dépôt ? (les valeurs n'y vont jamais) */
export function imDepot(p) {
  const s = String(p); const r = RACINE.toLowerCase();
  // La règle de la lettre de lecteur (quittance 5, seul rouge sur 31 187) :
  // un chemin qui PORTE une lettre (`C:`, `D:`) est absolu par nature —
  // `resolve()` d'un autre système (Linux) le recollerait SOUS la racine et
  // le ferait passer pour « dans le dépôt ». Il ne l'est que si la racine
  // porte la même lettre et tout le préfixe.
  if (/^[A-Za-z]:[\\/]/.test(s)) {
    // normalize() replie les `..` SANS recoller au dossier courant — c'est
    // tout l'écart avec resolve() : « racine/../ailleurs » retombe dehors.
    const a = normalize(s.replace(/\//g, sep)).toLowerCase();
    return a === r || a.startsWith(r + sep);
  }
  const a = resolve(s).toLowerCase();
  return a === r || a.startsWith(r + sep) || a.startsWith(r + "/");
}

/** Écrit sans écraser, sauf `ersetzen`. */
export function schreiben(datei, text, { ersetzen = false } = {}) {
  if (existsSync(datei) && !ersetzen) throw new Error(`REFUS : ${datei} existe déjà (--ersetzen pour le remplacer)`);
  mkdirSync(dirname(datei), { recursive: true });
  writeFileSync(datei, text, "utf8");
  return datei;
}

export function argumente(argv) {
  const a = { frei: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const x = argv[i];
    if (x === "--ersetzen") a.ersetzen = true;
    else if (["--welt", "--tag", "--aus", "--werte"].includes(x)) a[x.slice(2)] = argv[++i];
    else if (x === "--vergleichen" || x === "--mit-banc") { a.modus = x.slice(2); a.dateien = [argv[++i], argv[++i]]; }
    else if (/^--(production|produktion|prod)$/.test(x)) a.welt = "production";
    else a.frei.push(x);
  }
  return a;
}

/** La commande. `lire` peut être injecté (banc) ; sinon la porte réelle. */
export async function main(argv, { lire = null, jetzt = () => new Date().toISOString(), log = console.log } = {}) {
  const a = argumente(argv);
  if (a.modus) {
    const [x, y] = a.dateien.map((f) => JSON.parse(readFileSync(f, "utf8")));
    const r = a.modus === "vergleichen" ? schnappschussVergleichen(x, y) : mitBancVergleichen(x, y);
    log(alsText(r));
    return r;
  }
  if (a.welt !== WELT) weltPruefen(a.welt, { staging: "?" });
  if (!a.tag || !/^\d{4}-\d{2}-\d{2}$/.test(a.tag)) throw new Error("usage : --welt staging --tag AAAA-MM-JJ (le jour du test que l'instantané clôt)");
  if (a.werte && imDepot(a.werte)) throw new Error("REFUS : --werte écrit des valeurs (fiches, adresses) : hors du dépôt seulement");
  const leser = lire || await porteOeffnen(a.welt);
  const roh = await lesen(leser);
  const s = schnappschussBauen(roh, { tag: a.tag, erzeugt: jetzt() });
  const datei = join(a.aus || LAUF4_DIR, `SCHNAPPSCHUSS-STAGING-${a.tag}.json`);
  schreiben(datei, alsText(s), { ersetzen: a.ersetzen });
  if (a.werte) schreiben(a.werte, alsText({ tag: a.tag, erzeugt: s.erzeugt, welt: WELT, zustand: { mem: kvWerte(roh) } }), { ersetzen: a.ersetzen });
  log(`[schnappschuss] ${datei} : ${s.schluessel.length} clefs, ${Object.keys(s.tabellen.planung).length} semaines, ${s.ecarts.length} écarts, dates du plan : ${s.tabellen.datum_versatz.urteil}`);
  return s;
}

const direkt = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (direkt) main(process.argv.slice(2)).catch((e) => { console.error(String(e && e.message ? e.message : e)); process.exitCode = 1; });
