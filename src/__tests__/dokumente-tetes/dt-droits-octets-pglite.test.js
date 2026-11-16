// ============================================================
//  DOKUMENTE-TETES (LAUF 4, 06.11.2026) — LES PORTES SERVEUR EN MODE kv :
//  MÊMES DROITS QUE LE CATALOGUE, ET CE QU'UNE ÉCRITURE DE DOCUMENT COÛTE.
//
//  Le client lit désormais, en kv aussi, les TÊTES (`dokumente_koepfe_stand_*`)
//  pour les listes, et UNE fiche par `dokument_lesen` / `dokument_kette_lesen`
//  (listenLeser.js, einDokument `server: true`). Ce banc, sous un vrai
//  Postgres (PGlite, TOUTES les migrations, données INVENTÉES), tient :
//   (a) parité des droits, kv contre catalogue : pour master, einsatzleiter,
//       un MA et un MA d'un autre chantier, interrupteur e16_01 éteint et
//       allumé, chaque porte rend EXACTEMENT ce que le chemin catalogue (la
//       ligne sous la RLS du compte, sinon sa part) montrait — jamais plus.
//       Mutant tué : la porte en SECURITY DEFINER (elle passerait la RLS).
//       Garde médicale : une pièce `medizinisch` (ma_dokumente) n'est rendue
//       par aucune porte, et aucune porte ne lit ma_dokumente.
//   (b) octets par écriture de document, catalogue de la taille de la prod
//       (527 fiches, 1 445 859 o) : AVANT = la ligne entière + le delta des
//       têtes ; APRÈS = le delta des têtes (+ une fiche si une grappe est ouverte).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { Buffer } from "node:buffer";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { versionsKette } from "../../lib/dokument/objekt.js";
import { weltBauen } from "../../../scripts/schalter/d2-egress.mjs";

const U = (i) => `00000000-0000-4000-8000-0000000d7e${String(i).padStart(2, "0")}`;
const K = { master: U(1), einsatzleiter: U(2), ma1: U(3), ma2: U(4) };
const fiche = (id, extra = {}) => ({
  id, wurzel: id, vorgaenger: null, version: 1, modellVersion: 1, vorlage: "LNW-FWD", vorlageVersion: "1",
  akte: null, baustelle: "2026-10-26|0", sids: [], zeitraum: { von: "2026-10-26", bis: "2026-10-26", woche: "2026-W44" },
  felder: { anr: { wert: "A-1" }, bemerkung: { wert: "inhalt" } }, tabellen: { zeilen: [{ tag: 1, menge: 3 }] },
  zuErgaenzen: [], zustand: "Entwurf", erstelltAm: "2026-10-26T08:00:00Z", erstelltVon: "Probe",
  geaendertAm: "2026-10-26T08:00:00Z", ausgabe: null, rueckgabe: null, verlauf: [], ...extra,
});
// Chantier 0 : le MA 1 y est planifié ; chantier 1 : le MA 2.
const DOKS = [
  fiche("dt-a", { ma: ["Anna Muster"], sids: ["s-a"] }),
  fiche("dt-a2", { wurzel: "dt-a", vorgaenger: "dt-a", version: 2, zustand: "unterschrieben", ma: ["Anna Muster"],
    unterschriften: [{ zone: "z1", name: "Anna Muster", bild: "data:image/png;base64,iVBORw0KGgo=" }] }),
  fiche("dt-b", { baustelle: "2026-10-26|1", ma: ["Bert Beispiel"], felder: { anr: { wert: "A-2" }, lnNr: { wert: "7" } } }),
  fiche("dt-c", { baustelle: "2026-10-26|1" }),
];
const IDS = [...DOKS.map((d) => d.id), "dt-gibts-nicht"];
const WURZELN = ["dt-a", "dt-b", "dt-c", "dt-gibts-nicht"];
const MED_ID = "00000000-0000-4000-8000-0000000d7e99";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const eins = async (sub, sql, p) => als(sub, async () => (await q(sql, p))[0].r);
const lesen = (sub, id) => eins(sub, "select public.dokument_lesen($1, false) r", [id]);
const kette = (sub, w) => eins(sub, "select public.dokument_kette_lesen($1, false) r", [w]);
const koepfe = (sub) => eins(sub, "select public.dokumente_koepfe_stand_lesen() r");
const e16 = (an) => q("update public.app_state_c15_schalter set scharf = $1 where tuer = 'e16_01'", [an]);

// Ce que le chemin CATALOGUE montrait à ce compte : la ligne sous sa RLS, sinon sa part.
async function heuteListe(sub) {
  return als(sub, async () => {
    const z = await q("select value, version from public.app_state where key = 'state:dokumente'");
    if (z.length && z[0].value != null) return { liste: JSON.parse(z[0].value), version: Number(z[0].version) };
    const e = (await q("select public.app_state_eigen_lesen('state:dokumente') e"))[0].e;
    return e && e.value != null ? { liste: JSON.parse(e.value), version: Number(e.version) } : { liste: null, version: null };
  });
}
const kern = (r) => (r && r.da ? { da: true, id: r.dokument.id, dokument: r.dokument } : { da: false });

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'dt-ma-1'), ('Bert Beispiel', 'dt-ma-2')");
  for (const [n, sub] of Object.entries(K)) await q("insert into auth.users (id, email) values ($1, $2)", [sub, n + "@dt.test"]);
  await q("insert into public.profiles (id, email, role, drole, name) values ($1, 'master@dt.test', 'dispo', 'master', 'master'), ($2, 'einsatzleiter@dt.test', 'dispo', 'einsatzleiter', 'einsatzleiter')", [K.master, K.einsatzleiter]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma1@dt.test', 'mitarbeiter', 'dt-ma-1', 'Anna Muster'), ($2, 'ma2@dt.test', 'mitarbeiter', 'dt-ma-2', 'Bert Beispiel')", [K.ma1, K.ma2]);
  await q("delete from public.app_config where key = 'read_from'");   // kv : la prod
  await q(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}'::jsonb)
    on conflict (key) do update set value = excluded.value`);
  await q("insert into public.app_state (key, value, version) values ('state:dokumente', $1, 11)", [JSON.stringify(DOKS)]);
  await q("select public.kv_spiegel_angleichen('dokumente', true)");
  // Une pièce médicale (Art. 9 DSGVO) du MA 1, dans ma_dokumente.
  const ma1 = (await q("select id from public.mitarbeiter where source_key = 'dt-ma-1'"))[0].id;
  const typ = (await q("insert into public.dokument_typen (name, kategorie) values ('Attest', 'medizinisch') returning id"))[0].id;
  await q("insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, notiz) values ($1, $2, $3, 'geheim')", [MED_ID, ma1, typ]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

async function paritaet(sub, label) {
  const { liste } = await heuteListe(sub);
  const sicht = Array.isArray(liste) ? liste : [];
  for (const id of IDS) {
    const d = sicht.find((x) => x && x.id === id);
    const r = await lesen(sub, id);
    // 'verweigert' (MA sous e16_01) : la porte ne rend RIEN ; le client passe alors par les chaînes du MA (dokumentKetten.js).
    expect(kern(r), `${label} lesen ${id}`).toEqual(d ? { da: true, id, dokument: d } : { da: false });
  }
  for (const w of WURZELN) {
    const r = await kette(sub, w);
    expect((r && Array.isArray(r.kette) ? r.kette : []).map((x) => x.id), `${label} kette ${w}`)
      .toEqual(versionsKette(sicht, w).map((x) => x.id));
  }
  const k = await koepfe(sub);
  const kIds = k && Array.isArray(k.liste) ? k.liste.map((x) => x.id) : [];
  expect(kIds, `${label} têtes`).toEqual(Array.isArray(liste) ? sicht.map((x) => x.id) : []);
  for (const x of (k && Array.isArray(k.liste) ? k.liste : [])) expect(x.tabellen, `${label} tête sans contenu`).toBeUndefined();
  return { sicht: sicht.length, koepfe: kIds.length };
}

describe("DOKUMENTE-TETES · (a) parité des droits en kv, porte contre catalogue", () => {
  for (const scharf of [false, true]) {
    it(`e16_01 ${scharf ? "allumé" : "éteint"} : master, einsatzleiter, MA, MA d'un autre chantier`, async () => {
      await e16(scharf);
      const n = {};
      for (const [label, sub] of Object.entries(K)) n[label] = await paritaet(sub, label);
      expect(n.master.sicht).toBe(DOKS.length);
      expect(n.einsatzleiter.sicht).toBeLessThanOrEqual(DOKS.length);
      if (scharf) { expect(n.ma1.koepfe).toBe(0); expect(n.ma2.koepfe).toBe(0); }   // le MA ne lit plus la ligne : aucune tête
    });
  }

  it("mutant : une porte qui saute sa garde de droit (app_state_lesbar) est vue", async () => {
    await e16(true);
    const def = (await q("select pg_get_functiondef('public.dokument_lesen(text, boolean)'::regprocedure) d"))[0].d;
    expect(def).toContain("if public.app_state_lesbar(v_key) then");
    await db.exec("begin");
    try {
      await db.exec(def.replace("if public.app_state_lesbar(v_key) then", "if true then"));
      let rot = false;
      try { await paritaet(K.ma2, "ma2"); } catch { rot = true; }
      expect(rot, "la parité doit tomber quand la porte voit plus que le catalogue").toBe(true);
    } finally { await db.exec("rollback"); await e16(false); }
  });

  it("garde médicale : aucune porte ne rend la pièce medizinisch, aucune ne lit ma_dokumente", async () => {
    const GARDE = ["dokument_ist_medizinisch", "dokument_medizinisch_oeffnen"];   // la garde elle-même (p5), pas une porte de lecture
    for (const sub of Object.values(K)) {
      expect((await lesen(sub, MED_ID)) || {}).not.toMatchObject({ da: true });
      expect(((await kette(sub, MED_ID)) || {}).kette || []).toEqual([]);
      const k = await koepfe(sub);
      expect(JSON.stringify(k || null)).not.toContain(MED_ID);
      expect(JSON.stringify(k || null)).not.toContain("geheim");
    }
    const src = await q(`select p.proname, p.prosrc from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and (p.proname like 'dokument_%' or p.proname like 'dokumente_%')`);
    expect(src.length).toBeGreaterThan(5);
    expect(src.map((f) => f.proname)).toEqual(expect.arrayContaining(["dokument_lesen", "dokument_kette_lesen", "dokumente_koepfe_stand_lesen", "dokumente_koepfe_stand_seit", "dokument_ist_medizinisch"]));
    // Les portes des Ausgangsdokumente (et leurs aides) : celles qui lisent state:dokumente, ses têtes ou son miroir.
    const tueren = src.filter((x) => !GARDE.includes(x.proname) && /state:dokumente|dokumente_kopf|ausgangsdokumente/.test(x.prosrc));
    expect(tueren.map((f) => f.proname)).toEqual(expect.arrayContaining(["dokument_lesen", "dokument_kette_lesen", "dokumente_koepfe_stand_lesen", "dokumente_koepfe_stand_seit"]));
    for (const f of tueren) expect(f.prosrc, f.proname).not.toMatch(/ma_dokumente|dokument_typen|medizin/i);
  });
});

describe("DOKUMENTE-TETES · (b) octets par écriture de document (catalogue de la taille de la prod)", () => {
  it("avant : la ligne entière ; après : le delta des têtes", async () => {
    const welt = weltBauen({ n: 527, zielBytes: 1445859 });
    await q("update public.app_state set value = $1, version = 6648 where key = 'state:dokumente'", [JSON.stringify(welt)]);
    await q("select public.kv_spiegel_angleichen('dokumente', true)");
    const seit = (zug) => eins(K.master, "select public.dokumente_koepfe_stand_seit($1)::text r", [zug]);
    const zeile = async () => eins(K.master, "select json_build_object('value', value, 'version', version)::text r from public.app_state where key = 'state:dokumente'");
    const z0 = JSON.parse(await seit(null));
    expect(z0.ganz).toBe(true);
    // Une écriture de document (la porte de l'app), comme une signature.
    const ziel = { ...welt[100], geaendertAm: "2026-11-06T20:00:00Z", zustand: "unterschrieben" };
    const v = Number((await q("select version from public.app_state where key = 'state:dokumente'"))[0].version);
    const w = await eins(K.master, "select public.dokument_setzen('state:dokumente', $1, $2) r", [JSON.stringify(ziel), v]);
    expect(w.ok).toBe(true);
    const zeileTxt = await zeile();
    const deltaTxt = await seit(z0.zug);
    const delta = JSON.parse(deltaTxt);
    expect(delta.ganz).toBe(false);
    const ficheTxt = await eins(K.master, "select public.dokument_lesen($1, false)::text r", [ziel.id]);
    const o = { zeile: Buffer.byteLength(zeileTxt), delta: Buffer.byteLength(deltaTxt), fiche: Buffer.byteLength(ficheTxt) };
    o.avant = o.zeile + o.delta; o.apres = o.delta; o.apresMitGrappe = o.delta + o.fiche;
    if (process.env.DT_MESSUNG) fs.writeFileSync(process.env.DT_MESSUNG, JSON.stringify(o));   // la mesure, hors dépôt, sur demande
    expect(o.zeile).toBeGreaterThan(1400000);
    expect(o.apres).toBeLessThan(o.avant / 100);
    expect(o.apresMitGrappe).toBeLessThan(o.avant / 50);
  });
});
