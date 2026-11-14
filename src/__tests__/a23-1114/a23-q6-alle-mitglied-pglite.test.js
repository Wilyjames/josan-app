// ============================================================
//  TRAIN 42 · P2 A23 · Q6 (relecture C.rel-trig de KOMM-E8, origin/coord/preuves-komm-e8-trig:preuves/VERDICT.md) :
//  le mutant Q6 « brett/alle sans team_alle_mitglied » restait VERT — jugé équivalent, parce que chaque
//  appelant est déjà filtré en amont. Ce banc écrit le TÉMOIN DE MEMBRE qui manquait, sur la porte interne
//  elle-même (team_anforderung_quelle, 20261108270500) : pour « brett » et « alle », la source n'est posée
//  QUE pour un membre de « Alle » (Dispo ou MA actif, pas de Testkonto). Hors membre : null.
//  Ainsi, une future porte qui appellerait team_anforderung_quelle sans filtre amont reste fermée.
//  BANC SEUL : aucun code de production. Monde team-t2k. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../team-t2k/_welt.js";

let db;
const quelle = async (konv, wer) =>
  (await db.query("select public.team_anforderung_quelle($1::jsonb, $2::uuid) r", [JSON.stringify({ konv }), KONTEN[wer].sub])).rows[0].r;

beforeAll(async () => { db = await weltAufbauen(); }, 600000);
afterAll(async () => { await db?.close(); });

describe("A23 Q6 · témoin de membre « Alle » pour brett et alle (porte interne)", () => {
  it("le monde : alt et cem désactivés, probe est un Testkonto", async () => {
    expect(KONTEN.alt.aktiv).toBe(false);
    expect(KONTEN.cem.aktiv).toBe(false);
    expect((await db.query("select public.ist_testkonto($1) r", [KONTEN.probe.email])).rows[0].r).toBe(true);
  });
  for (const konv of ["brett", "alle"]) {
    it(`${konv} : membres actifs (Dispo eva, tom ; MA anna, ben) → la source est posée`, async () => {
      for (const wer of ["eva", "tom", "anna", "ben"]) {
        const r = await quelle(konv, wer);
        expect(r && r.konv, wer).toBe(konv);
        expect(r.art, wer).toBe(konv);
      }
    });
    it(`${konv} : Dispo désactivé (alt), MA désactivé (cem), Testkonto (probe) → null`, async () => {
      for (const wer of ["alt", "cem", "probe"]) expect(await quelle(konv, wer), wer).toBeNull();
    });
  }
  it("le droit est lu MAINTENANT : eva désactivée → null ; réactivée → la source revient", async () => {
    await db.query("update public.profiles set aktiv = false where id = $1", [KONTEN.eva.sub]);
    expect(await quelle("brett", "eva")).toBeNull();
    await db.query("update public.profiles set aktiv = true where id = $1", [KONTEN.eva.sub]);
    expect((await quelle("brett", "eva")).konv).toBe("brett");
  });
});
