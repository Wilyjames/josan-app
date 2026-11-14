// ============================================================
//  A.mig · 14.11.2026 · train 42 · P3 P101 partie 1 — 20261113433745 : « Alle Mitarbeiter », la direction retire
//  un message abusif = MASQUAGE MARQUÉ (zurueckgezogen_am + entfernt_von + entfernt_am, journal), jamais un DELETE.
//  Sous read_from["chat:alle_entfernen_leitung"] = "an".
//   ① AUS : la fonction refuse (42501), même pour la direction ; le message reste lisible ;
//   ② AN : un Mitarbeiter, un Teamleiter → 42501 ; anon → 42501 (pas d'EXECUTE) ;
//   ③ AN : la Geschäftsführung retire : ligne gardée, texte gardé en base, masqué pour les lecteurs
//      (lesen, lesen_seite, zitate), marque auteur + heure, une entrée au journal ; second appel → false ;
//   ④ grund trop long → 22023 ; id inconnue → false ;
//   ⑤ rejeu : idempotent ; droits de la fonction.
//  Monde de la matrice RLS (droits de PRODUCTION). DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN, als, code } from "../m2-s-droits/_welt.js";

const MIG = fs.readFileSync(path.join(process.cwd(), "supabase/migrations/20261113433745_p101_alle_entfernen_leitung.sql"), "utf8");
const K = "chat:alle_entfernen_leitung";
let db;
const setzen = (w) => (w == null
  ? db.query("update public.app_config set value = value - $1 where key = 'read_from'", [K])
  : db.query("insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || jsonb_build_object($1::text, $2::text)", [K, w]));
const entfernen = (wer, id, grund = null) => als(db, wer, () => db.query("select public.team_alle_entfernen($1, $2) r", [id, grund]));
const lesen = async (wer, id) => {
  const r = (await als(db, wer, () => db.query("select public.team_alle_lesen(null) j"))).rows[0].j;
  return (r.nachrichten || []).find((n) => n.id === id);
};
const zeile = async (id) => (await db.query("select * from public.team_alle_nachrichten where id = $1", [id])).rows[0];
const journal = async (id) => (await db.query("select count(*)::int n from public.event_log where typ = 'team.alle.entfernt' and payload ->> 'id' = $1", [id])).rows[0].n;

beforeAll(async () => {
  db = await weltAufbauen();
  await als(db, "ma", () => db.query("select public.team_alle_senden('p101-boese-01', 'Beleidigung gegen Kollegen')"));
  await als(db, "ma2", () => db.query("select public.team_alle_zitat_senden('p101-zitat-01', '{\"text\":\"Was soll das?\"}'::jsonb, 'p101-boese-01')"));
  await als(db, "ma2", () => db.query("select public.team_alle_senden('p101-gut-01', 'Treffpunkt 7 Uhr')"));
}, 600000);

describe("P101 · 433745 · Alle Mitarbeiter : Entfernen durch die Leitung", () => {
  it("① AUS : refus, même pour la direction ; message lisible", async () => {
    await setzen(null);
    expect(await code(entfernen("chefin", "p101-boese-01"))).toBe("42501");
    expect(await code(entfernen("master", "p101-boese-01"))).toBe("42501");
    expect((await lesen("ma2", "p101-boese-01")).text).toBe("Beleidigung gegen Kollegen");
    const z = await zeile("p101-boese-01");
    expect([z.zurueckgezogen_am, z.entfernt_von, z.entfernt_am]).toEqual([null, null, null]);
  });

  it("② AN : hors direction → 42501 ; anon sans EXECUTE", async () => {
    await setzen("an");
    for (const wer of ["ma", "ma2", "teamleiter", "einsatzleiter", "inaktiv", "ohne", "anon"]) {
      expect([wer, await code(entfernen(wer, "p101-boese-01"))]).toEqual([wer, "42501"]);
    }
    expect((await zeile("p101-boese-01")).entfernt_am).toBe(null);
  });

  it("③ AN : la Geschäftsführung masque ; ligne et texte gardés ; marque ; journal ; second appel false", async () => {
    const vor = (await db.query("select count(*)::int n from public.team_alle_nachrichten")).rows[0].n;
    expect((await entfernen("chefin", "p101-boese-01", "Beleidigung")).rows[0].r).toBe(true);
    expect((await db.query("select count(*)::int n from public.team_alle_nachrichten")).rows[0].n).toBe(vor);
    const z = await zeile("p101-boese-01");
    expect(z.text).toBe("Beleidigung gegen Kollegen");
    expect(z.zurueckgezogen_am).not.toBe(null);
    expect(z.entfernt_von).toBe(KONTEN.chefin.sub);
    expect(z.entfernt_am).not.toBe(null);
    const n = await lesen("ma2", "p101-boese-01");
    expect([n.text, n.zurueckgezogen]).toEqual([null, true]);
    expect((await lesen("ma", "p101-boese-01")).text).toBe(null);   // l'auteur non plus
    const seite = (await als(db, "ma2", () => db.query("select public.team_alle_lesen_seite(null, null, 50) j"))).rows[0].j;
    expect(seite.nachrichten.find((m) => m.id === "p101-boese-01").text).toBe(null);
    const zit = (await als(db, "ma2", () => db.query("select public.team_alle_zitate(null) j"))).rows[0].j;
    expect(zit["p101-zitat-01"].text).toBeUndefined();
    expect(zit["p101-zitat-01"].zurueckgezogen).toBe(true);
    expect((await lesen("ma", "p101-gut-01")).text).toBe("Treffpunkt 7 Uhr");   // les autres messages restent
    expect(await journal("p101-boese-01")).toBe(1);
    const j = (await db.query("select akteur, payload from public.event_log where typ = 'team.alle.entfernt' and payload ->> 'id' = 'p101-boese-01'")).rows[0];
    expect(j.akteur).toBe(KONTEN.chefin.sub);
    expect(j.payload).toMatchObject({ autor: KONTEN.ma.sub, entfernt_von: KONTEN.chefin.sub, grund: "Beleidigung", schon_zurueckgezogen: false });
    expect((await entfernen("master", "p101-boese-01")).rows[0].r).toBe(false);
    expect(await journal("p101-boese-01")).toBe(1);
  });

  it("④ grund trop long → 22023 ; id inconnue → false ; message déjà retiré par l'auteur → marqué", async () => {
    expect(await code(entfernen("master", "p101-gut-01", "x".repeat(501)))).toBe("22023");
    expect((await zeile("p101-gut-01")).entfernt_am).toBe(null);
    expect((await entfernen("master", "p101-gibtsnicht")).rows[0].r).toBe(false);
    await als(db, "ma2", () => db.query("select public.team_alle_zurueckziehen('p101-gut-01')"));
    const vorher = (await zeile("p101-gut-01")).zurueckgezogen_am;
    expect((await entfernen("master", "p101-gut-01")).rows[0].r).toBe(true);
    const z = await zeile("p101-gut-01");
    expect(z.zurueckgezogen_am).toEqual(vorher);   // l'heure du retrait de l'auteur reste
    expect(z.entfernt_von).toBe(KONTEN.master.sub);
    await setzen(null);
  });

  it("⑤ rejeu idempotent ; droits", async () => {
    await db.exec(MIG);
    await db.exec(MIG);
    expect((await zeile("p101-boese-01")).entfernt_von).toBe(KONTEN.chefin.sub);
    const e = (await db.query(`select r, has_function_privilege(r, 'public.team_alle_entfernen(text,text)', 'EXECUTE') e
      from unnest(array['anon','authenticated','service_role']) r order by r`)).rows.map((x) => [x.r, x.e]);
    expect(e).toEqual([["anon", false], ["authenticated", true], ["service_role", true]]);
    expect(MIG).not.toMatch(/\bdelete\s+from\b/i);
  });
});
