// ============================================================
//  Z1 · L7 (13.12.2026) — migration NEUVE 20261213760000_l7_frist_rejeu (731200 est posée avec la pose 2, corps d'avant L7 ;
//  le changement de L7 y est porté à l'identique), clé zwilling:grenzen_l7_1213.
//   ① clé ÉTEINTE : les réponses d'hier (veraltet tage 0 sur les faits ouverts d'aujourd'hui ; vorschuss_2t « keine_daten »)
//   ② veraltet, clé AN : les 4 dernières semaines réelles ; « spaet » = veraltet certain (letzte_am + valeur → clôture)
//   ③ vorschuss_2t, clé AN : date de la demande et date de la décision (state:sonstige_antraege) ; jamais un montant ni
//      une personne ; décidé sans date = « ohne_datum » ; Träger chefin / lohn seulement ; MESURE éteinte : messung_aus
//   ④ le fichier : toujours deux fonctions, aucune écriture ; l'inverse n'efface rien
//  DONNÉES INVENTÉES (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

const J = (x) => JSON.stringify(x);
const MIGRATION = "20261213760000_l7_frist_rejeu.sql";   // pose 3 : migration neuve (731200 posée avec la pose 2)
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const REGLER = "zwilling:regler_1213", Q2 = "zwilling:q2_konzept_1213", MS = "zwilling:messung_alles_1213", L7 = "zwilling:grenzen_l7_1213";
let W;

const helfer = (db) => {
  const q = async (sql, p) => (await db.query(sql, p)).rows;
  const als = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code}`; }
  };
  const schalter = (o) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [J(o)]);
  const ohne = (...k) => Promise.all(k.map((x) => q("update public.app_config set value = value - $1 where key = 'read_from'", [x])));
  return { q, als, schalter, ohne };
};
const R = "select public.zwilling_frist_rejeu($1, $2, $3, $4, $5) r";
const fakt = (H, id, { erste, letzte, zu = null, geschuetzt = false }) => H.q(
  `insert into public.zwilling_fakten (id, quelle, herkunft, regel, titel, erste_am, letzte_am, geschlossen_am, offen, geschuetzt)
   values ($1, 'kompass', 'banc', 'kraftstoff_offen', 'Banc', now() - ($2 || ' hours')::interval, now() - ($3 || ' hours')::interval,
           case when $4::text is null then null else now() - ($4 || ' hours')::interval end, $4::text is null, $5)`,
  [id, String(erste), String(letzte), zu == null ? null : String(zu), geschuetzt]);

beforeAll(async () => {
  W = await weltAufbauen();
  const H = helfer(W);
  const vor = async (stunden) => (await H.q(`select to_char(now() - make_interval(hours => ${stunden}), 'YYYY-MM-DD"T"HH24:MI:SS"Z"') d`))[0].d;
  const antraege = [
    { id: "v1", typ: "vorschuss", status: "beantragt", createdAt: await vor(24), betrag: 777, mitarbeiterId: "erfunden-7" },   // wartet, 0–1 Werktag
    { id: "v2", typ: "vorschuss", status: "genehmigt", createdAt: await vor(480), entschiedenAm: await vor(479), betrag: 777 },   // 1 h : 0–1 Werktag
    { id: "v3", typ: "vorschuss", status: "abgelehnt", createdAt: await vor(504), updatedAt: await vor(168) },   // 14 Tage = 10 Werktage
    { id: "v4", typ: "vorschuss", status: "pruefung", createdAt: await vor(360) },   // wartet seit 15 Tagen : 10–11 Werktage
    { id: "v5", typ: "vorschuss", status: "genehmigt", createdAt: await vor(240) },   // entschieden ohne Datum : nicht geraten
    { id: "v6", typ: "vorschuss", status: "genehmigt", createdAt: await vor(960), entschiedenAm: await vor(950) },   // vor den 28 Tagen
    { id: "v7", typ: "vorschuss", status: "beantragt", createdAt: await vor(300), deletedAt: await vor(200) },   // gelöscht
    { id: "v8", typ: "vorschuss", status: "abgezogen", createdAt: await vor(240), entschiedenAm: await vor(72) },   // 7 Tage = 5 Werktage
    { id: "s1", typ: "tausch", status: "beantragt", createdAt: await vor(400) },
  ];
  await H.q("insert into public.app_state (key, value) values ('state:sonstige_antraege', $1) on conflict (key) do update set value = excluded.value", [J({ antraege })]);
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("① clé éteinte : hier", () => {
  it("veraltet tage 0 (faits ouverts d'aujourd'hui) ; vorschuss_2t keine_daten", async () => {
    const H = helfer(W);
    await H.schalter({ [REGLER]: "an", [Q2]: "an", [MS]: "an" });
    await H.ohne(L7);
    const v = await H.als("chefin", R, ["veraltet", "messung", "stunden", 24, 48]);
    expect(v).toMatchObject({ quelle: true, tage: 0 });
    expect(await H.als("chefin", R, ["objektiv", "vorschuss_2t", "werktage", 2, 6])).toEqual({ art: "objektiv", element: "vorschuss_2t", quelle: false, grund: "keine_daten" });
    await H.schalter({ [L7]: "aus" });   // ≠ « an » : éteinte
    expect(await H.als("chefin", R, ["objektiv", "vorschuss_2t", "werktage", 2, 6])).toMatchObject({ quelle: false, grund: "keine_daten" });
    await H.ohne(L7);
  });
});

describe("② veraltet, clé AN : 28 jours réels", () => {
  it("compte les faits ouverts dans la fenêtre ; veraltet certain de letzte_am + valeur à la clôture ; protégé et hors fenêtre exclus", async () => {
    const H = helfer(W);
    await H.schalter({ [REGLER]: "an", [Q2]: "an", [L7]: "an" });
    const basis = async (w) => (await H.als("chefin", R, ["veraltet", "messung", "stunden", 24, w])).simuliert;
    const b = { 24: await basis(24), 72: await basis(72), 200: await basis(200) };
    await fakt(H, "l7:f1", { erste: 100, letzte: 50 });              // ouvert, plus mesuré depuis 50 h
    await fakt(H, "l7:f2", { erste: 400, letzte: 390, zu: 240 });    // clos il y a 10 j, veraltet de 390 − w à 240 h
    await fakt(H, "l7:f3", { erste: 1200, letzte: 1100, zu: 960 });  // clos il y a 40 j : hors fenêtre
    await fakt(H, "l7:f4", { erste: 300, letzte: 290, geschuetzt: true });
    await fakt(H, "l7:f5", { erste: 30, letzte: 1 });                 // mesuré il y a 1 h
    const r = await H.als("chefin", R, ["veraltet", "messung", "stunden", 24, 72]);
    expect(r).toMatchObject({ art: "veraltet", quelle: true, tage: 28 });
    expect(r.heute.anzahl - b[24].anzahl).toBe(3);   // f1, f2, f5
    expect(r.heute.spaet - b[24].spaet).toBe(2);     // à 24 h : f1 et f2
    expect(r.simuliert.spaet - b[72].spaet).toBe(1); // à 72 h : f2 seul (390 − 72 = 318 h > 240 h) ; f1 : 50 h < 72 h
    const s200 = await basis(200);
    expect(s200.spaet - b[200].spaet).toBe(0);       // à 200 h : f2 aurait vieilli après sa clôture — rien de certain
    expect(J(r)).not.toMatch(/l7:|kraftstoff_offen|Banc/);
  });
});

describe("③ vorschuss_2t, clé AN : dates de demande et de décision", () => {
  it("âge en jours ouvrés ; décidé sans date à part ; aucun montant ni personne", async () => {
    const H = helfer(W);
    await H.schalter({ [REGLER]: "an", [Q2]: "an", [MS]: "an", [L7]: "an" });
    const r = await H.als("chefin", R, ["objektiv", "vorschuss_2t", "werktage", 2, 6]);
    expect(r).toMatchObject({ art: "objektiv", element: "vorschuss_2t", quelle: true, tage: 28 });
    expect(r.heute).toEqual({ anzahl: 4, spaet: 3, quote: 25, ohne_datum: 1 });      // v2, v3, v4, v8 ; en retard v3, v4, v8
    expect(r.simuliert).toEqual({ anzahl: 4, spaet: 2, quote: 50, ohne_datum: 1 });  // à 6 Werktage : v3, v4
    expect(J(r)).not.toMatch(/777|erfunden-7|betrag|v[0-9]"/);
    expect(await H.als("lohn", R, ["objektiv", "vorschuss_2t", "werktage", 2, 6])).toMatchObject({ quelle: true });
  });
  it("droits : un autre bureau → nur_traeger (ou la garde 42501) ; MESURE éteinte → messung_aus ; hors bureau 42501", async () => {
    const H = helfer(W);
    await H.schalter({ [REGLER]: "an", [Q2]: "an", [MS]: "an", [L7]: "an" });
    const el = await H.als("einsatzleiter", R, ["objektiv", "vorschuss_2t", "werktage", 2, 6]);
    if (typeof el === "object") expect(el).toMatchObject({ quelle: false, grund: "nur_traeger" });
    else expect(el).toBe("42501");
    expect(await H.als("ma", R, ["objektiv", "vorschuss_2t", "werktage", 2, 6])).toBe("42501");
    await H.ohne(MS);
    expect(await H.als("chefin", R, ["objektiv", "vorschuss_2t", "werktage", 2, 6])).toEqual({ art: "objektiv", element: "vorschuss_2t", quelle: false, grund: "messung_aus" });
  });
});

describe("④ le fichier et l'inverse", () => {
  it("toujours deux fonctions, aucune écriture, aucun montant lu ; l'inverse n'efface rien", async () => {
    const code = MIG.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect([...code.matchAll(/create or replace function public\.(\w+)\(/g)].map((m) => m[1])).toEqual(["zwilling_frist_rejeu_zaehlen", "zwilling_frist_rejeu"]);
    expect(code).not.toMatch(/\b(create|alter|drop)\s+table\b|\bpolicy\b|\bdelete\s+from\b|\btruncate\b|\binsert\s+into\b|\bupdate\s+public/i);
    expect(code).not.toMatch(/betrag|abzug|mitarbeiterId|\bname\b/i);
    expect(code).toContain("'zwilling:grenzen_l7_1213'");
    expect(INV).not.toMatch(/\b(delete|truncate|drop\s+table)\b/i);
    const H = helfer(W);
    const vorher = (await H.q("select value from public.app_state where key = 'state:sonstige_antraege'"))[0].value;
    await W.exec(INV);
    await W.exec(MIG);
    expect((await H.q("select value from public.app_state where key = 'state:sonstige_antraege'"))[0].value).toBe(vorher);
  });
});
