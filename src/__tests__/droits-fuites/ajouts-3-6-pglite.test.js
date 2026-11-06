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
import { basisAufbauen, als, code, KONTEN, DF_OHNE } from "./_basis.js";

const ROT = process.env.DF_ROT === "1";
const BERICHT = process.env.DF_BERICHT || "";

const M = { anna: "a0000000-0000-4000-8000-000000000001", bert: "a0000000-0000-4000-8000-000000000002",
  carl: "a0000000-0000-4000-8000-000000000003", dora: "a0000000-0000-4000-8000-000000000004",
  emil: "a0000000-0000-4000-8000-000000000005",
  // tour 2 (relecture B1 ⑤, M11, M12) : Fritz (Schicht stornée), Gina (zuweisung refusée), Hans (même Schicht,
  // à J+20 du lundi : hors de la fenêtre ± 1 semaine), Ida (même chantier, la semaine SUIVANTE : pas le même Kasten)
  fritz: "a0000000-0000-4000-8000-000000000006", gina: "a0000000-0000-4000-8000-000000000007",
  hans: "a0000000-0000-4000-8000-000000000008", ida: "a0000000-0000-4000-8000-000000000009",
  // Jule : même Kasten (chantier C) qu'une Schicht STORNÉE d'Anna — le côté « la sienne » de la règle
  jule: "a0000000-0000-4000-8000-00000000000a" };
const BS = { a: "b0000000-0000-4000-8000-00000000000a", b: "b0000000-0000-4000-8000-00000000000b",
  c: "b0000000-0000-4000-8000-00000000000c", d: "b0000000-0000-4000-8000-00000000000d", e: "b0000000-0000-4000-8000-00000000000e",
  f: "b0000000-0000-4000-8000-00000000000f", g: "b0000000-0000-4000-8000-000000000010" };
// tour 2 (relecture B1 ④, M8) : un profil Dispo SANS droit (drole vide) et un profil désactivé
const EXTRA = { ohne_recht: "00000000-0000-4000-8000-000000061190", inaktiv: "00000000-0000-4000-8000-000000061191" };
const T = { med: "c0000000-0000-4000-8000-0000000000e1", frei: "c0000000-0000-4000-8000-0000000000e2" };
const D = { med: "d0000000-0000-4000-8000-0000000000f1", frei: "d0000000-0000-4000-8000-0000000000f2" };

let db; let R = {}; const MATRIX = {};
const q = async (sql, p) => (await db.query(sql, p)).rows;

beforeAll(async () => {
  db = await basisAufbauen({ ohne: ROT ? DF_OHNE : [] });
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
  const storno = (id) => q("update public.schichten set status = 'storniert' where id = $1", [id]);
  const s5 = await schicht(BS.c, -montag + 2); await storno(s5);   // la Schicht d'Anna stornée…
  const s10 = await schicht(BS.c, -montag + 4);                     // …Jule, même Kasten, Schicht vivante
  const s11 = await schicht(BS.g, -montag + 2);                     // Anna, Schicht vivante…
  const s12 = await schicht(BS.g, -montag + 4); await storno(s12); // …Fritz, même Kasten, Schicht stornée
  const s6 = await schicht(BS.d, -montag + 2);
  const s7 = await schicht(BS.e, -montag + 20);       // la semaine d'après la suivante (M11 : la fenêtre ± 1)
  const s8 = await schicht(BS.f, -montag + 1);        // chantier F : Anna cette semaine…
  const s9 = await schicht(BS.f, -montag + 9);        // …Ida la semaine suivante (M12 : même chantier, pas le même Kasten)
  for (const [s, m, st] of [[s5, M.anna], [s10, M.jule], [s11, M.anna], [s12, M.fritz], [s6, M.anna], [s6, M.gina, "abgelehnt"], [s7, M.anna], [s7, M.hans],
    [s8, M.anna], [s9, M.ida]])
    await q("insert into public.zuweisungen (schicht_id, mitarbeiter_id, status) values ($1, $2, coalesce($3, 'offen')::public.zuweisung_status)", [s, m, st || null]);
  for (const [n, id, aktiv] of [["ohne_recht", EXTRA.ohne_recht, true], ["inaktiv", EXTRA.inaktiv, false]]) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, `${n}@df.test`]);
    await q("insert into public.profiles (id, email, role, drole, aktiv) values ($1, $2, 'disposition', null, $3)", [id, `${n}@df.test`, aktiv]);
  }
  // documents : une pièce médicale, une pièce ordinaire (d'Anna)
  await q("insert into public.dokument_typen (id, name, kategorie) values ($1, 'G25', 'medizinisch'), ($2, 'Erste Hilfe', 'sonstiges')", [T.med, T.frei]);
  await q("insert into public.ma_dokumente (id, mitarbeiter_id, typ_id, ablauf_am) values ($1, $3, $4, current_date + 90), ($2, $3, $5, current_date + 90)", [D.med, D.frei, M.anna, T.med, T.frei]);
  // cloches : « buero-x » du bureau (einsatzleiter) à lui-même ET à Anna ; « ma-x » d'Anna au bureau
  const el = KONTEN.einsatzleiter.sub; const ma = KONTEN.ma.sub; const lohn = KONTEN.lohn.sub;
  for (const [emp, quelle, abs] of [[el, "buero-x", el], [ma, "buero-x", el], [lohn, "buero-y", el], [el, "ma-x", ma], [el, "ma-y", ma],
    [el, "buero-z", el], [lohn, "buero-z", el]])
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
  const alsSub = async (sub, fn) => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
  };
  R.ohneRecht = await alsSub(EXTRA.ohne_recht, async () => code(q("select public.glocke_zurueckziehen(array['buero-z']) n").then((r) => { R.ohneRechtN = r[0].n; })));
  R.inaktiv = await alsSub(EXTRA.inaktiv, () => code(q("select public.glocke_zurueckziehen(array['buero-z']) n")));
  R.glocken2 = await q("select empfaenger_id::text e, quelle_id, zurueckgezogen_am is not null weg from public.notifications where quelle_id = 'buero-z'");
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
  it("tour 2 (B1 ④) : un profil Dispo SANS aucun droit est jugé comme une MA — il ne retire pas la cloche du bureau chez EL et Lohn", () => {
    expect(R.ohneRecht).toBe("ok");
    expect(R.ohneRechtN).toBe(0);
    expect(R.glocken2.every((g) => !g.weg), JSON.stringify(R.glocken2)).toBe(true);
  });
  it("tour 2 (M8) : un profil désactivé : 42501", () => {
    expect(R.inaktiv).toBe("42501");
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
  it("tour 2 : ni Fritz (Schicht stornée), ni Gina (zuweisung refusée), ni Hans (J+20 : hors fenêtre, M11), ni Ida (même chantier, autre semaine, M12)", () => {
    for (const n of ["fritz", "jule", "gina", "hans", "ida"]) expect(MATRIX.ma.team, n).not.toContain(n);
  });
  it("les rôles de bureau gardent leur lecture (mitarbeiter.select)", async () => {
    for (const name of Object.keys(KONTEN).filter((n) => n !== "ma")) {
      const sel = await als(db, name, async () => (await q("select public.authorize('mitarbeiter.select') a"))[0].a);
      if (sel) expect(MATRIX[name].team, name).toEqual(Object.keys(M).sort());
    }
  });
});

