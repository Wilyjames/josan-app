// ============================================================
//  DROITS-FUITES · AJOUTS 3–6 (06.11.2026, audit SQL de la prod en lecture seule)
//   3 glocke_zurueckziehen : un Mitarbeiter ne retire plus les cloches du bureau
//     (20261106120100) ;
//   4 dokumente_vor_ganzer_geste : la garde du portier dokumente_blob_nachziehen
//     (20261106120200) ;
//   5 ma_dokumente_meta : la pièce médicale seulement avec
//     dokumente.medizinisch.select (20261106120300) ;
//   6 team_kontakte : la MA ne voit que les collègues de même Schicht ou même
//     Kasten, semaine en cours ± 1 (20261106120400).
//  Base : toutes les migrations, droits de PRODUCTION, 16 rôles (_basis.js).
//  Chaque objet est jugé pour les 16 rôles ; l'attendu se déduit des DROITS
//  (role_permissions), jamais d'une liste de rôles.
//  DF_ROT=1 : la même base sans les migrations du lot (le banc doit être rouge).
//  DF_BERICHT=<fichier.json> : écrit la matrice.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { basisAufbauen, als, code, KONTEN, DF_ALLE } from "./_basis.js";

const ROT = process.env.DF_ROT === "1";
const BERICHT = process.env.DF_BERICHT || "";

const M = { anna: "a0000000-0000-4000-8000-000000000001", bert: "a0000000-0000-4000-8000-000000000002",
  carl: "a0000000-0000-4000-8000-000000000003", dora: "a0000000-0000-4000-8000-000000000004",
  emil: "a0000000-0000-4000-8000-000000000005" };
const BS = { a: "b0000000-0000-4000-8000-00000000000a", b: "b0000000-0000-4000-8000-00000000000b" };
const T = { med: "c0000000-0000-4000-8000-0000000000e1", frei: "c0000000-0000-4000-8000-0000000000e2" };
const D = { med: "d0000000-0000-4000-8000-0000000000f1", frei: "d0000000-0000-4000-8000-0000000000f2" };

let db; let R = {}; const MATRIX = {};
const q = async (sql, p) => (await db.query(sql, p)).rows;

beforeAll(async () => {
  db = await basisAufbauen({ ohne: ROT ? DF_ALLE : [] });
  await db.exec("set session_replication_role = replica");
  // Mitarbeiter et plan relationnel : Anna et Bert même Schicht (cette semaine), Carl même chantier
  // un autre jour de la semaine (même Kasten), Dora avec Anna il y a 5 semaines, Emil cette semaine ailleurs.
  for (const [n, id] of Object.entries(M))
    await q("insert into public.mitarbeiter (id, name, tel, email) values ($1, $2, $3, $4)", [id, n, `0170-${n}`, `${n}@df.test`]);
  await q("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [M.anna, KONTEN.ma.sub]);
  const schicht = async (bs, tage) => (await q("insert into public.schichten (baustelle_id, datum) values ($1, ((now() at time zone 'Europe/Berlin')::date + $2::int)) returning id", [bs, tage]))[0].id;
  const montag = (await q("select ((now() at time zone 'Europe/Berlin')::date - date_trunc('week', (now() at time zone 'Europe/Berlin')::date)::date) n"))[0].n;
  const s1 = await schicht(BS.a, -montag + 1);      // mardi de cette semaine
  const s2 = await schicht(BS.a, -montag + 3);      // jeudi, même chantier
  const s3 = await schicht(BS.a, -montag - 35);     // il y a 5 semaines
  const s4 = await schicht(BS.b, -montag + 1);      // autre chantier cette semaine
  for (const [s, m] of [[s1, M.anna], [s1, M.bert], [s2, M.anna], [s2, M.carl], [s3, M.anna], [s3, M.dora], [s4, M.emil]])
    await q("insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2)", [s, m]);
  // documents : une pièce médicale, une pièce ordinaire (d'Anna)
  await q("insert into public.dokument_typen (id, name, kategorie) values ($1, 'G25', 'medizinisch'), ($2, 'Erste Hilfe', 'sonstiges')", [T.med, T.frei]);
  await q("insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, ablauf_am) values ($1, $3, $4, current_date + 90), ($2, $3, $5, current_date + 90)", [D.med, D.frei, M.anna, T.med, T.frei]);
  // cloches : « buero-x » du bureau (einsatzleiter) à lui-même ET à Anna ; « ma-x » d'Anna au bureau
  const el = KONTEN.einsatzleiter.sub; const ma = KONTEN.ma.sub; const lohn = KONTEN.lohn.sub;
  for (const [emp, quelle, abs] of [[el, "buero-x", el], [ma, "buero-x", el], [lohn, "buero-y", el], [el, "ma-x", ma], [el, "ma-y", ma]])
    await q("insert into public.notifications (empfaenger_id, typ, titel, quelle_id, absender_id) values ($1, 'mitteilung', 't', $2, $3)", [emp, quelle, abs]);
  // state:dokumente : le texte est en retard sur ses lignes (déclenche la réécriture)
  await q("insert into public.app_state (key, value, version) values ('state:dokumente', '[]', 1) on conflict (key) do update set value = '[]'");
  await q("insert into public.dokumente_blob_stand (key, veraltet) values ('state:dokumente', true) on conflict (key) do update set veraltet = true").catch(async () => {
    await q("update public.dokumente_blob_stand set veraltet = true where key = 'state:dokumente'");
  });
  await db.exec("set session_replication_role = origin");

  // LA MATRICE (avant le geste qui modifie : cloches) : 16 rôles × objets
  for (const name of Object.keys(KONTEN)) {
    MATRIX[name] = await als(db, name, async () => ({
      meta_med: (await q("select count(*)::int n from public.ma_dokumente_meta where id = $1", [D.med]))[0].n,
      meta_frei: (await q("select count(*)::int n from public.ma_dokumente_meta where id = $1", [D.frei]))[0].n,
      team: (await q("select name from public.team_kontakte order by name")).map((x) => x.name),
      geste: await code(db.query("select public.dokumente_vor_ganzer_geste('state:dokumente', 1)")),
    }));
    // la geste peut avoir réécrit le texte : on remet le retard pour le rôle suivant
    await q("update public.dokumente_blob_stand set veraltet = true where key = 'state:dokumente'").catch(() => {});
  }
  R.anna = await als(db, "ma", async () => (await q("select public.glocke_zurueckziehen(array['buero-x','buero-y','ma-x']) n"))[0].n);
  R.glocken = await q("select empfaenger_id::text e, quelle_id, zurueckgezogen_am is not null weg from public.notifications order by quelle_id, empfaenger_id");
  R.el = await als(db, "einsatzleiter", async () => (await q("select public.glocke_zurueckziehen(array['ma-y']) n"))[0].n);
  if (BERICHT) fs.writeFileSync(BERICHT, JSON.stringify(MATRIX, null, 1));
}, 900000);
afterAll(async () => { if (db) await db.close(); });

const weg = (quelle, empf) => R.glocken.find((g) => g.quelle_id === quelle && g.e === empf)?.weg;

describe("3 · glocke_zurueckziehen", () => {
  it("la MA ne retire pas la cloche du bureau chez les autres destinataires", () => {
    expect(weg("buero-x", KONTEN.einsatzleiter.sub)).toBe(false);
    expect(weg("buero-y", KONTEN.lohn.sub)).toBe(false);
  });
  it("la MA retire sa propre copie (beleg-fehlt, relais) et ce qu'elle a émis", () => {
    expect(weg("buero-x", KONTEN.ma.sub)).toBe(true);
    expect(weg("ma-x", KONTEN.einsatzleiter.sub)).toBe(true);
    expect(R.anna).toBe(2);
  });
  it("le bureau retire encore une cloche émise par une MA (demande traitée)", () => {
    expect(R.el).toBe(1);
  });
});

describe("4 · dokumente_vor_ganzer_geste : la garde du portier", () => {
  it("la session Mitarbeiter : 42501", () => { expect(MATRIX.ma.geste).toBe("42501"); });
  it("chaque profil Dispo : 42501 exactement s'il n'écrit pas state:dokumente", async () => {
    for (const name of Object.keys(KONTEN).filter((n) => n !== "ma")) {
      const schreibt = await als(db, name, async () => (await q("select public.app_state_schreibbar('state:dokumente') s"))[0].s);
      expect(MATRIX[name].geste, `${name} (schreibbar=${schreibt})`).toBe(schreibt ? "ok" : "42501");
    }
  });
});

describe("5 · ma_dokumente_meta : la règle de la table", () => {
  it("pièce médicale : seulement avec dokumente.meta.select ET dokumente.medizinisch.select", async () => {
    for (const name of Object.keys(KONTEN)) {
      const meta = await als(db, name, async () => (await q("select public.authorize('dokumente.meta.select') a, public.authorize('dokumente.medizinisch.select') b"))[0]);
      expect(MATRIX[name].meta_med, `${name} med`).toBe(meta.a && meta.b ? 1 : 0);
      expect(MATRIX[name].meta_frei, `${name} frei`).toBe(meta.a ? 1 : 0);
    }
  });
  it("einsatzleiter, teamleiter, lohn, qm : plus de métadonnée médicale", () => {
    for (const n of ["einsatzleiter", "teamleiter", "lohn", "qm"]) expect(MATRIX[n].meta_med, n).toBe(0);
  });
});

describe("6 · team_kontakte", () => {
  it("la MA : elle-même, sa Schicht (Bert), son Kasten (Carl) — pas Dora (5 semaines), pas Emil (ailleurs)", () => {
    expect(MATRIX.ma.team).toEqual(["anna", "bert", "carl"]);
  });
  it("les rôles de bureau gardent leur lecture (mitarbeiter.select)", async () => {
    for (const name of Object.keys(KONTEN).filter((n) => n !== "ma")) {
      const sel = await als(db, name, async () => (await q("select public.authorize('mitarbeiter.select') a"))[0].a);
      if (sel) expect(MATRIX[name].team, name).toEqual(["anna", "bert", "carl", "dora", "emil"]);
    }
  });
});

