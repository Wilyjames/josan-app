// M2 · 12.11.2026 — LE SERVEUR, DÉJÀ EN PLACE : six comptes reçoivent dispo:einsatzleiter
// (prod : ~200 avis/heure). Ce banc décrit glocke_senden tel quel (aucune migration neuve) :
//  · EIN (client) : 8 saisies rétroactives sous le MÊME id « ist-abweichung-rueckwirkend:<personne>:<jour> »
//    → 6 lignes (une par destinataire), texte de la 8e saisie, push_gesendet_am remis à null ;
//  · témoin AUS (aujourd'hui) : 8 ids « ist-abweichung:<case> » → 48 lignes.
// Vert tel quel : il prouve que le regroupement côté client suffit. Harnais : bugs947/l15/_pglite-dekor.js.
// Données inventées.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const EL = Array.from({ length: 6 }, (_, i) => `00000000-0000-4000-8000-00000011120${i + 1}`);
const SAKRA = "00000000-0000-4000-8000-000000111299";
const PERSON = "ma-hedda-kornblum-erfunden";
const TAGE = ["22.10.2026", "23.10.2026", "24.10.2026", "26.10.2026", "27.10.2026", "28.10.2026", "29.10.2026", "30.10.2026"];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const zahl = async (sql, p) => Number((await q(sql, p))[0].c);

async function sende(avis) {
  const claims = JSON.stringify({ sub: SAKRA, role: "authenticated" });
  await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
  await db.exec("set role authenticated");
  try { return (await q("select public.glocke_senden($1::jsonb) as r", [JSON.stringify([avis])]))[0].r; }
  finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const avis = (id, tag, i) => ({ an: "dispo:einsatzleiter", typ: "ist_abweichung", prioritaet: "wichtig", id,
  titel: "Abweichung Ist/Soll (rückwirkend)", text: `Hedda Kornblum (erfunden) · rückwirkend · zuletzt ${tag} · 07:0${i}–19:00`,
  ziel: { view: "durchfuehrung" } });

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await supabaseTischrechte(db);
  await db.exec("set timezone to 'UTC'");
  for (const [i, id] of EL.entries()) {
    await q("insert into auth.users (id, email) values ($1, $2)", [id, `el${i + 1}@beispiel.de`]);
    await q("insert into public.profiles (id, email, role, drole, aktiv) values ($1, $2, 'disposition', 'einsatzleiter', true)", [id, `el${i + 1}@beispiel.de`]);
  }
  await q("insert into auth.users (id, email) values ($1, 'sakra@beispiel.de')", [SAKRA]);
  await q("insert into public.profiles (id, email, role, drole, aktiv) values ($1, 'sakra@beispiel.de', 'disposition', 'verwaltung', true)", [SAKRA]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("glocke_senden · 6 destinataires dispo:einsatzleiter", () => {
  it("EIN : 8 envois sous le même id → 6 lignes, texte de la 8e, push_gesendet_am remis à null", async () => {
    await db.exec("delete from public.notifications");
    const id = `ist-abweichung-rueckwirkend:${PERSON}:2026-11-12`;
    for (const [i, tag] of TAGE.entries()) {
      await sende(avis(id, tag, i));
      // le tic du push a « livré » : la ligne porte une date d'envoi
      await q("update public.notifications set push_gesendet_am = now() where quelle_id = $1", [id]);
    }
    await q("update public.notifications set push_gesendet_am = now() where quelle_id = $1", [id]);
    await sende(avis(id, "30.10.2026", 9));   // 9e envoi, texte changé : la remise à zéro se voit
    const z = await q("select empfaenger_id, text, push_gesendet_am from public.notifications where quelle_id = $1", [id]);
    expect(z).toHaveLength(6);
    expect(new Set(z.map((r) => r.empfaenger_id)).size).toBe(6);
    for (const r of z) {
      expect(r.text).toContain("zuletzt 30.10.2026 · 07:09");
      expect(r.push_gesendet_am).toBeNull();
    }
  }, 120000);

  it("EIN : le texte de la 8e saisie est celui de la ligne, une fois les 8 envoyées", async () => {
    await db.exec("delete from public.notifications");
    const id = `ist-abweichung-rueckwirkend:${PERSON}:2026-11-12`;
    for (const [i, tag] of TAGE.entries()) await sende(avis(id, tag, i));
    expect(await zahl("select count(*) c from public.notifications where quelle_id = $1", [id])).toBe(6);
    const texte = await q("select distinct text from public.notifications where quelle_id = $1", [id]);
    expect(texte.map((r) => r.text)).toEqual(["Hedda Kornblum (erfunden) · rückwirkend · zuletzt 30.10.2026 · 07:07–19:00"]);
    expect(await zahl("select count(*) c from public.notifications where quelle_id = $1 and push_gesendet_am is not null", [id])).toBe(0);
  }, 120000);

  it("témoin AUS (aujourd'hui) : 8 ids « ist-abweichung:<case> » → 48 lignes", async () => {
    await db.exec("delete from public.notifications");
    for (const [i, tag] of TAGE.entries()) await sende({ ...avis(`ist-abweichung:wk|0|${i}|0`, tag, i), titel: "Abweichung Ist/Soll" });
    expect(await zahl("select count(*) c from public.notifications where quelle_id like 'ist-abweichung:%'")).toBe(48);
  }, 120000);
});
