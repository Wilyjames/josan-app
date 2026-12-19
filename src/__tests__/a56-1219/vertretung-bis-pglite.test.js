// ============================================================
//  A56 · 19.12.2026 — §11 n° 30 : la fin RÉELLE de la suppléance (migration 20261219620000, lecture seule).
//  Monde PGlite des droits (m2-s-droits/_welt.js : toutes les migrations, droits de production). Comptes inventés.
//  ① absence bornée du profil couvert → bis = le premier jour où il est de nouveau là ; ② absence ouverte → bis null
//  (« offen », jamais un faux 24 Uhr) ; ③ seulement MES suppléances, des profils et des dates (aucun nom, aucun motif) ;
//  ④ hors bureau : 42501 ; ⑤ rien d'écrit ; ⑥ l'inverse retire la fonction, rien d'autre.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { serverBauen } from "../zwei-tabs-c1/_zwei-tabs.js";
import { KONTEN } from "../m2-s-droits/_welt.js";

const INV = fs.readFileSync("supabase/rollback/20261219620000_zwilling_vertretung_bis_inverse.sql", "utf8");
let S;
const heute = async () => (await S.q("select (now() at time zone 'Europe/Berlin')::date::text d"))[0].d;
const plus = async (n) => (await S.q(`select ((now() at time zone 'Europe/Berlin')::date + ${Number(n)})::text d`))[0].d;
const fenster = (wer, von, bis) => S.q(`insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle)
  values (gen_random_uuid(), $1, (now() at time zone 'Europe/Berlin')::date + ${Number(von)}, ${bis == null ? "null" : `(now() at time zone 'Europe/Berlin')::date + ${Number(bis)}`}, 'leitung')`, [KONTEN[wer].sub]);

beforeAll(async () => {
  S = await serverBauen();
  await S.schalter({ "zwilling:regler_1213": "an", "zwilling:autopilot_1214": "an" });
}, 900_000);
afterAll(async () => { if (S) await S.db.close(); });

describe("A56 · zwilling_vertretung_bis_lesen", () => {
  it("⓪ sans suppléance : une liste vide (rien d'inventé)", async () => {
    expect(await S.rpc("zwilling_vertretung_bis_lesen", {}, "einsatzleiter")).toEqual([]);
  }, 120_000);

  it("① Fuhrpark absent hier → après-demain, couvert par la Disposition : bis = dans 3 jours", async () => {
    await fenster("fuhrpark", -1, 2);
    await S.q("insert into public.zwilling_vertretung (profil, vertretung, geaendert_am) values ('fuhrpark', 'einsatzleiter', now()) on conflict (profil) do update set vertretung = excluded.vertretung");   // la Vertretung réglée (semée : la porte de réglage a ses propres bancs)
    const vorher = (await S.q("select count(*)::int n from public.zwilling_vertretung"))[0].n;
    const r = await S.rpc("zwilling_vertretung_bis_lesen", {}, "einsatzleiter");
    expect(r).toEqual([{ profil: "fuhrpark", durch: "einsatzleiter", datum: await heute(), bis: await plus(3) }]);
    expect((await S.q("select count(*)::int n from public.zwilling_vertretung"))[0].n).toBe(vorher);   // ⑤ rien d'écrit
  }, 120_000);

  it("③ seulement MES suppléances : le Teamleiter (pas la Vertretung de Fuhrpark) ne voit rien ; aucun nom ni motif", async () => {
    expect(await S.rpc("zwilling_vertretung_bis_lesen", {}, "teamleiter")).toEqual([]);
    const r = await S.rpc("zwilling_vertretung_bis_lesen", {}, "einsatzleiter");
    for (const z of r) expect(Object.keys(z).sort()).toEqual(["bis", "datum", "durch", "profil"]);
  }, 120_000);

  it("② absence ouverte (sans fin) → bis null, jamais « heute 24 Uhr »", async () => {
    await fenster("fuhrpark", 3, null);
    const r = await S.rpc("zwilling_vertretung_bis_lesen", {}, "einsatzleiter");
    expect(r).toEqual([{ profil: "fuhrpark", durch: "einsatzleiter", datum: await heute(), bis: null }]);
  }, 120_000);

  it("④ hors bureau (MA, compte sans profil) : 42501", async () => {
    expect(await S.rpc("zwilling_vertretung_bis_lesen", {}, "ma")).toEqual({ __fehler: "42501" });
    expect(await S.rpc("zwilling_vertretung_bis_lesen", {}, "ohne")).toEqual({ __fehler: "42501" });
  }, 120_000);

  it("⑥ l'inverse retire la fonction (42883), la Vertretung et les fenêtres restent", async () => {
    await S.db.exec(INV);
    expect(await S.rpc("zwilling_vertretung_bis_lesen", {}, "einsatzleiter")).toEqual({ __fehler: "42883" });
    expect((await S.q("select count(*)::int n from public.zwilling_vertretung where profil = 'fuhrpark' and vertretung = 'einsatzleiter'"))[0].n).toBe(1);
  }, 120_000);
});
