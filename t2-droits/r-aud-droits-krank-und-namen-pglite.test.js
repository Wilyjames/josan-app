// ============================================================
//  RELECTURE C.aud-droits — team-chat T2 droits (e71e1a4da).
//  ① T2-f : un Krank déposé par une MA ne doit pas dire « krank » à un profil Dispo qui, en
//     prod, ne lit pas ce fait sur state:antraege (sans personal.gesundheit_lesen ni
//     lohn.betraege_lesen il voit typ=abwesend : 20261027040770:360-363). D7 = « comme aujourd'hui ».
//  ② T2-i / T2-f : « wer » ne porte jamais l'e-mail (ni sa partie locale) d'un compte sans nom.
//  Données inventées.
// ============================================================
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "./_welt.js";

let db;
beforeAll(async () => { db = await weltAufbauen(); }, 900000);
afterAll(async () => db && db.close());

it("① T2-f : « krank » n'est montré qu'aux profils qui lisent ce fait aujourd'hui", async () => {
  await als(db, "ma", () => db.query("select public.team_eingang_melden($1, $2, $3)", ["e-r-krank-1", "krank", "abw:anna-a:2026-11-09"]));
  const fuite = [], gesehen = [];
  for (const [name, k] of Object.entries(KONTEN)) {
    if (k.role !== "disposition" || k.email || k.aus) continue;
    const r = await als(db, name, async () => ({
      darf: (await db.query("select public.hat_recht('personal.gesundheit_lesen') or public.hat_recht('lohn.betraege_lesen') as d")).rows[0].d,
      liste: (await db.query("select public.team_eingaenge_lesen() as l")).rows[0].l,
    }));
    const e = (r.liste || []).find((x) => x.id === "e-r-krank-1");
    if (!e) continue;
    gesehen.push(name);
    if (!r.darf && (e.art === "krank" || /krank/i.test(JSON.stringify(e)))) fuite.push(`${name}:${e.art}`);
  }
  process.stdout.write(`\n[r-t2] Dispo qui voient l'entrée : ${gesehen.length} ; « krank » sans droit : ${JSON.stringify(fuite)}\n`);
  expect(gesehen.length).toBeGreaterThan(3);
  expect(fuite).toEqual([]);
});

it("② « wer » ne porte jamais l'e-mail d'un compte sans nom (Alle Mitarbeiter, Eingänge)", async () => {
  await db.query("update public.profiles set name = null where id = $1", [KONTEN.ma2.sub]);
  await als(db, "ma2", () => db.query("select public.team_alle_senden($1, $2)", ["r-alle-1", "Hallo"]));
  await als(db, "ma2", () => db.query("select public.team_eingang_melden($1, $2, null)", ["e-r-ln-2", "ln"]));
  const email = (await db.query("select email from public.profiles where id = $1", [KONTEN.ma2.sub])).rows[0].email;
  const lokal = email.split("@")[0];
  const alle = await als(db, "chefin", () => db.query("select public.team_alle_lesen() as l")).then((r) => r.rows[0].l);
  const ein = await als(db, "chefin", () => db.query("select public.team_eingaenge_lesen() as l")).then((r) => r.rows[0].l);
  const wer = [alle.nachrichten.find((n) => n.id === "r-alle-1")?.wer, ein.find((e) => e.id === "e-r-ln-2")?.wer];
  process.stdout.write(`\n[r-t2] wer (sans nom) : ${JSON.stringify(wer)}\n`);
  for (const w of wer) { expect(String(w)).not.toContain("@"); expect(String(w).toLowerCase()).not.toBe(lokal.toLowerCase()); }
});
