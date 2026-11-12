// ============================================================
//  PERF 03.11.2026 — gemeinsames Werkzeug der Bänke « Dokumente schreiben »
//  (20261103120900 / 120910 / 120920). PGlite mit ALLEN Migrationen (oder ohne
//  die drei dieses Loses : die Welt « vorher »), ein Konto Disposition, die
//  Schalter wie Prod (lesend gesehen 03.11.), ein Blob in Prod-Grösse.
//  ERFUNDENE DATEN (Musterstadt).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

export const LOS = ["20261103120900_perf_dokumente_schreiben.sql", "20261103120910_perf_kv_zeilen_form_inkrementell.sql",
  "20261103120920_perf_dokumente_lesen.sql"];
export const DISPO = "00000000-0000-4000-8000-0000000d0311";
export const DK = "state:dokumente";

/** Eine Welt : alle Migrationen (ohne = true : ohne die drei dieses Loses). */
export async function welt({ ohne = false } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  // LOT B 03.11.2026 : die Dateien 20261103171xxx_lotb_* bauen auf diesem Los auf (dokumente_zeilen_stand …) — « vorher » ohne sie
  // 12.11.2026 (M2.fautes-serveur, P1 koepfe) : 431380 / 431390 reposent sur le lot B (colonne de dokumente_kopf_zeile) — « vorher » sans elles aussi
  const NACH_LOTB = ["20261112431380_m2_dokumente_kopf_beteiligt_spalte.sql", "20261112431390_m2_dokumente_ma_beteiligt_schluessel_lesen.sql"];
  for (const f of migrationsListe()) if (!(ohne && (LOS.includes(f) || /^20261103171\d{3}_lotb_/.test(f) || NACH_LOTB.includes(f)))) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.query("insert into auth.users (id, email) values ($1, 'dispo@d0311.test')", [DISPO]);
  await db.query("insert into public.profiles (id, email, role, drole) values ($1, 'dispo@d0311.test', 'disposition', 'master')", [DISPO]);
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}'::jsonb)
    on conflict (key) do update set value = excluded.value`);
  return db;
}

/** read_from wie Prod für die Dokumente ; lies = lies_zeile.dokumente EIN. */
export async function karte(db, { lies = false, extra = {} } = {}) {
  const rf = { "schreib_zeile.dokumente": "ein", "schreib_zeile.ln": "ein", "lies_zeile.ln": "ein", "dokumente:cas": "fiche", ...extra };
  if (lies) rf["lies_zeile.dokumente"] = "ein";
  await db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify(rf)]);
}

export const q = async (db, t, p) => (await db.query(t, p)).rows;
export async function alsDispo(db, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: DISPO, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

// ── erfundene Fiches in der Form von Prod (Ø 7,7 Ko, einige mit Bild ~55 Ko) ──
export function zufall(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; };
}
export function fichen(rnd) {
  const txt = (n) => { let s = ""; while (s.length < n) s += "Musterstadt Ablauf " + Math.floor(rnd() * 1e6) + " "; return s.slice(0, n); };
  const fiche = (i, o = {}) => ({
    id: "dok-" + i, wurzel: "dok-" + (o.wurzel ?? i), vorgaenger: o.vorgaenger ?? null, version: 1, modellVersion: 1,
    vorlage: "JOS-QM-CL-BAU-0" + (i % 30), vorlageVersion: "2026-10-01T00:00:00Z", akte: null, kunde: null,
    baustelle: "baustelle-" + (i % 40), anr: "A" + (1000 + (i % 50)), sids: ["s" + i, "s" + (i + 1)],
    zeitraum: { von: "2026-10-01", bis: "2026-10-31", kw: 40 + (i % 5), art: "monat" },
    felder: { a: { wert: txt(200) }, b: { wert: txt(150) }, anr: { wert: "A" + i }, baustelle: { wert: "B" + (i % 40) } },
    tabellen: { t1: Array.from({ length: Math.floor(3 + rnd() * 12) }, (_, z) => ({ z, a: txt(200), b: txt(150), c: Math.floor(rnd() * 100) })) },
    zuErgaenzen: Array.from({ length: 6 }, (_, z) => ({ feld: "f" + z, label: txt(60), pflicht: z === 0 && i % 3 === 0, quittung: z % 2 ? { motiv: "ok" } : null })),
    unterschriften: rnd() < 0.04 ? [{ wer: "Anna", bild: "data:image/png;base64," + txt(55000) }]
      : [{ wer: "Anna", am: "2026-10-02T10:00:00Z", rolle: "ma" }, { wer: "Bert", am: "2026-10-02T11:00:00Z" }],
    verlauf: [{ am: "2026-10-01T08:00:00Z", was: "angelegt", wer: "dispo" }],
    zustand: ["Entwurf", "unterschrieben", "gesendet"][i % 3], erstelltAm: "2026-10-01T08:00:00.000Z", erstelltVon: "dispo@musterstadt",
    geaendertAm: "2026-10-02T08:00:00.000Z", ausgabe: null, rueckgabe: null, eingang: null, verteilt: null, umlauf: null,
    entscheidungen: [], rueckmeldung: null, sammelverantwortlicher: null,
  });
  const liste = (n) => {
    const l = [];
    for (let i = 0; i < n; i++) {
      const k = i > 20 && rnd() < 0.4 ? l[Math.floor(rnd() * l.length)] : null;
      l.push(fiche(i, k ? { wurzel: k.wurzel.slice(4), vorgaenger: k.id } : {}));
    }
    return l;
  };
  return { fiche, liste, txt };
}

/** state:dokumente setzen (Dienst), Spiegel, Zeilen, Kopf-Stand, Form ausrichten. */
export async function blobSetzen(db, liste, { lies = false } = {}) {
  await q(db, "insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1",
    [DK, JSON.stringify(liste)]);
  await q(db, "select public.kv_spiegel_angleichen('dokumente', true)");
  await q(db, "select public.kv_zeilen_rueckfuellen('dokumente', true)");
  if (lies) await q(db, "select public.kv_zeilen_form_rueckfuellen('dokumente')");
}

export const median = (a) => { const s = a.slice().sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };

/** Den Körper einer Funktion so, wie eine ältere Migration ihn schrieb, unter einem anderen Namen. */
export function altFunktion(datei, name, neu) {
  const sql = fs.readFileSync(path.join(MIG, datei), "utf8");
  const kopf = `create or replace function public.${name}(`;
  const a = sql.indexOf(kopf);
  if (a < 0) throw new Error(`${name} nicht in ${datei}`);
  const rest = sql.slice(a);
  const m = rest.match(/\n\$([a-z_]*)\$;/);
  if (!m) throw new Error(`Ende von ${name} nicht gefunden`);
  return `create or replace function public.${neu}(` + rest.slice(kopf.length, m.index + m[0].length);
}

export const migText = (f) => fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", f), "utf8");
