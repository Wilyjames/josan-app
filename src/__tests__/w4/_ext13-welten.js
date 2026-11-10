// ============================================================
//  EXT-13 (28.10.2026) · LES DEUX MONDES DU LESEPFAD C2/C3, ET LEUR BASE.
//
//  · weltVT2609() : le monde VT2609 rejoué jusqu'à la fin de la période
//    (mondeJusqua, comme vt2609-welt.test.js), puis SES valeurs des six clés
//    (state:material, state:conf2, state:fuelreq, state:fuhrpark ; notation et
//    conf v1, que le monde ne pose pas, sont tirées de ses Mitarbeiter).
//  · prodGroesse(w) : la même valeur, recopiée sur 86 Mitarbeiter jusqu'aux
//    tailles de Prod de l'Los (material ≥ 300 entrées / 250 Ko, fuelreq ≥ 200,
//    fuhrpark ≥ 150). Les copies changent id et Mitarbeiter, jamais la forme.
//  · basisBauen() : PGlite, toutes les migrations (sauf `ohne`), seed, trois
//    comptes : master, lohn, Mitarbeiter (m03, celui qui a des lignes partout).
//  DONNÉES INVENTÉES. Rien ne sort de la machine.
// ============================================================
import fs from "node:fs";
import { Buffer } from "node:buffer";
import { vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

export const SCHLUESSEL = Object.freeze({
  material: "state:material", bestaetigungen: "state:conf2", bestaetigungen_v1: "state:conf",
  fuelreq: "state:fuelreq", fuhrpark: "state:fuhrpark", notation: "state:notation",
});
export const DOMAENEN = Object.freeze(Object.keys(SCHLUESSEL));
/** Les miroirs (kv_spiegel) des six domaines de lecture. */
export const SPIEGEL = Object.freeze(["material", "bestaetigungen", "fuelreq", "fuhrpark", "notation"]);

export const KONTEN = Object.freeze({
  master: { id: "00000000-0000-4000-8000-0000e1300001", email: "master@ext13.test", role: "dispo", drole: "master" },
  lohn: { id: "00000000-0000-4000-8000-0000e1300002", email: "lohn@ext13.test", role: "disposition", drole: "lohn" },
  ma: { id: "00000000-0000-4000-8000-0000e1300003", email: "m03@ext13.test", role: "mitarbeiter", drole: "mitarbeiter", maId: "m03", name: "Camille Perrin" },
});

const tief = (x) => JSON.parse(JSON.stringify(x));

/** La notation, que le monde ne pose pas : sur ses Mitarbeiter, la forme du module. */
function notationVon(maIds, faktor = 1) {
  const ev = [], st = [], vo = [];
  maIds.forEach((m, i) => {
    for (let j = 0; j < 2 * faktor; j++) {
      ev.push({ id: `bew-${m}-${j}`, mitarbeiterId: m, art: j % 2 ? "puenktlichkeit" : "qualitaet", delta: j % 3 - 1,
        datum: `2026-11-${String(1 + ((i + j) % 28)).padStart(2, "0")}`, quelle: "dispo", notiz: `Ereignis ${j} zu ${m}` });
    }
    if (i % 3 === 0) {
      st.push({ id: `stn-${m}`, betreff: `Verspätung ${m}`, baustelle: "VT2609-B01 Frankfurt", createdAt: "2026-11-20T08:00:00.000Z",
        status: "offen", verursacher: [m, maIds[(i + 1) % maIds.length]], bericht: "Bericht der Dispo", schuldfrage: null,
        antworten: [{ von: m, text: "Stau auf der A5", am: "2026-11-21T07:00:00.000Z" }] });
    }
    vo.push({ id: `vor-${m}`, mitarbeiterId: m, quelle: "puenktlichkeit", status: "vorgeschlagen", delta: -1, createdAt: "2026-11-22T06:00:00.000Z" });
  });
  return { regeln: { schwelle: 3, gewichte: { puenktlichkeit: 1, qualitaet: 2 } }, bewertungEreignisse: ev, stellungnahmen: st, notenVorschlaege: vo };
}

/** La v1 des confirmations (state:conf) : la même forme objet, quelques semaines anciennes. */
function confV1Von(conf2, n = 6) {
  return Object.fromEntries(Object.entries(conf2).slice(0, n).map(([k, v]) => [k.replace(/\.26_/, ".25_"), v]));
}

/** Le monde VT2609 rejoué ; rend { [domaine]: valeur }. */
export async function weltVT2609() {
  const { MEM } = await import("../../lib/storage.js");
  const { DATENSATZ } = await import("../vt2609/welt/welt.js");
  const { mondeJusqua } = await import("../vt2609/welt/messung.js");
  vi.useFakeTimers({ now: new Date(2026, 8, 23), toFake: ["Date"] });
  try { await mondeJusqua(DATENSATZ.periode.bis); } finally { vi.useRealTimers(); }
  const lies = (k) => (MEM[k] === undefined || MEM[k] === null ? null : tief(typeof MEM[k] === "string" ? JSON.parse(MEM[k]) : MEM[k]));
  const w = {};
  for (const d of ["material", "bestaetigungen", "fuelreq", "fuhrpark"]) w[d] = lies(SCHLUESSEL[d]);
  w.notation = lies(SCHLUESSEL.notation) || notationVon(DATENSATZ.mitarbeiter.map((m) => m.id));
  w.bestaetigungen_v1 = lies(SCHLUESSEL.bestaetigungen_v1) || confV1Von(w.bestaetigungen);
  return w;
}

const MA86 = Array.from({ length: 86 }, (_, i) => `m${String(i + 1).padStart(2, "0")}`);
// Une copie d'entrée : ses ids suffixés (les renvois aussi), son Mitarbeiter décalé (m03 garde les siennes).
const ID_FELDER = ["id", "anfrageId", "transaktionId", "refId", "zielId", "ereignisId", "anr", "clientRequestId"];
const MA_FELDER = ["maId", "mitarbeiterId", "empfaengerId", "meldungMaId"];
function kopie(e, n) {
  if (!e || typeof e !== "object" || n === 0) return tief(e);
  const c = tief(e);
  for (const f of ID_FELDER) if (typeof c[f] === "string" && c[f]) c[f] = `${c[f]}~${n}`;
  for (const f of MA_FELDER) if (typeof c[f] === "string" && /^m\d+$/.test(c[f]) && c[f] !== "m03") c[f] = MA86[(Number(c[f].slice(1)) - 1 + 15 * n) % 86];
  if (typeof c.kennzeichen === "string") c.kennzeichen = `${c.kennzeichen}-${n}`; if (typeof c.dateiId === "string" && c.dateiId) c.dateiId = `${c.dateiId}~${n}`; if (Array.isArray(c.dateien)) c.dateien = c.dateien.map((d) => (typeof d === "string" && d ? `${d}~${n}` : d));   // fahrzeuge.kennzeichen est unique ; Lot F R1 (11.11) : depuis 46c04760b8 un Tankbeleg du monde porte sa pièce (dateiId, dateien) — une copie a SA pièce, sinon la garde des doublons (20261027120000, « Dieser Tankbeleg wurde bereits eingereicht ») refuse à raison quatre Belege sur le même fichier
  return c;
}
const mal = (liste, faktor) => Array.from({ length: faktor }, (_, n) => (liste || []).map((e) => kopie(e, n))).flat();

/** Les six valeurs à la taille de Prod (l'Los : material ≥ 300 / 250 Ko, fuelreq ≥ 200, fuhrpark ≥ 150 ; 86 MA). */
export function prodGroesse(w) {
  const m = w.material, f = w.fuelreq, p = w.fuhrpark;
  const material = { ...tief(m) };
  for (const t of ["inventar", "bewegungen", "rueckgaben", "verbrauch", "nichtErhalten", "audit"]) material[t] = mal(m[t], 4);
  const fuelreq = { ...tief(f) };
  for (const t of ["anfragen", "transaktionen", "belege", "bewegungen", "chats", "rueckzahlungen", "lohnabzuege", "belegverluste"]) fuelreq[t] = mal(f[t], 4);
  fuelreq.konten = Object.fromEntries(MA86.map((x, i) => [x, { saldo: (i % 7) * 10 - 30, stand: "2026-11-30" }]));
  const fuhrpark = { ...tief(p) };
  for (const t of ["fahrzeuge", "zuordnungen", "ereignisse", "kfzKosten", "versicherungen", "protokolle", "dokumente", "fahrzeugAnfragen"]) fuhrpark[t] = mal(p[t], 4);
  fuhrpark.fuehrerscheine = Object.fromEntries(MA86.map((x) => [x, { nummer: `FS-${x}`, klasse: "B", gueltigBis: "2029-12-31", geprueftAm: "2026-09-23", privatAuto: false }]));
  const conf2 = {};
  for (const [k, v] of Object.entries(w.bestaetigungen)) {
    const [woche, name] = [k.slice(0, k.indexOf("_")), k.slice(k.indexOf("_") + 1)];
    for (let n = 0; n < 6; n++) conf2[n === 0 ? k : `${woche}_${name} ${n}`] = tief(v);
  }
  return {
    material, fuelreq, fuhrpark, bestaetigungen: conf2,
    bestaetigungen_v1: confV1Von(conf2, 40),
    notation: notationVon(MA86, 2),
  };
}

/** Taille et nombre d'entrées d'une valeur (le rapport). */
export function groesse(v) {
  const n = v && typeof v === "object" ? Object.values(v).reduce((s, x) => s + (Array.isArray(x) ? x.length : x && typeof x === "object" ? Object.keys(x).length : 0), 0) : 0;
  return { bytes: Buffer.byteLength(JSON.stringify(v)), eintraege: Array.isArray(v) ? v.length : n };
}

/** PGlite, toutes les migrations sauf `ohne` (préfixes), seed, les trois comptes. */
export async function basisBauen({ ohne = [] } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!ohne.some((p) => f.startsWith(p))) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const ma = KONTEN.ma;
  await db.query("insert into public.mitarbeiter (name, source_key) values ($1, $2)", [ma.name, ma.maId]);
  for (const k of Object.values(KONTEN)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.id, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values ($1, $2, $3, $4, $5, $6)",
      [k.id, k.email, k.role, k.drole === "mitarbeiter" ? null : k.drole, k.maId || null, k.name || null]);
  }
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', $1::jsonb)
    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value`,
  [JSON.stringify(Object.fromEntries(SPIEGEL.map((d) => [d, "an"])))]);
  return db;
}

let version = 90000;
/** Écrit les six clés au KV (le miroir remplit les tables, comme en vrai). */
export async function kvSchreiben(db, werte) {
  for (const d of DOMAENEN) {
    if (werte[d] == null) continue;
    version += 1;
    await db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
      on conflict (key) do update set value = excluded.value, version = excluded.version`, [SCHLUESSEL[d], JSON.stringify(werte[d]), version]);
  }
}

/** Mode de lecture des six domaines, comme lese-schalter (dual pose la forme). */
export async function modusSetzen(db, modus) {
  const { sqlFuer } = await import("../../../scripts/w4/lese-schalter.mjs");
  for (const d of DOMAENEN) {
    if (modus === "tables") await db.query(sqlFuer("schalten", d, "dual"));
    await db.query(sqlFuer("schalten", d, modus));
  }
}

/** Sous le compte `k` (claims + rôle authenticated), comme PostgREST. */
export async function als(db, k, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.id, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

/** La porte, une clé par appel (comme le Staging l'a mesurée). */
export const tuer = (db, k, key) => als(db, k, async () =>
  (await db.query("select key, value, version, da, quelle, abweichung from public.kv_tabellen_lesen(array[$1])", [key])).rows[0]);

/** La porte versionnée (20261029160300), celle du navigateur : la clé et la version qu'il tient déjà. */
export const tuerVersioniert = (db, k, key, version) => als(db, k, async () =>
  (await db.query("select key, value, version, da, quelle, abweichung from public.kv_tabellen_lesen_versioniert(array[$1], array[$2::bigint])",
    [key, version])).rows[0]);
