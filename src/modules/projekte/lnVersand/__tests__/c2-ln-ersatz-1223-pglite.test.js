// C2-EINSTELLEN W10 (23.12.2026) — le passage du lundi et l'envoi à la main, avec la vraie fonction de bord (PGlite, Graph simulé). DONNÉES INVENTÉES.
import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from "vitest";
import { weltAufbauen, PF, W51 } from "./offenbach-mail-1204-welt.js";

let w;
beforeAll(async () => { w = await weltAufbauen(); }, 240000);
afterAll(async () => { if (w) await w.db.close(); });
beforeEach(async () => { await w.beginn(); });
afterEach(async () => { vi.useRealTimers(); await w.ende(); });

/** Le serveur dit : qui est absent (la lecture réelle est éprouvée dans c2-einstellen-1223/ln-mail-ersatz-pglite). */
const heute = async (weg) => {
  await w.q("update public.ln_mail_absender set testmail_status = 'ok' where adresse = 'z3@example.com'");
  await w.db.exec(`create or replace function public.ln_mail_absender_heute_1223() returns table (adresse text, weg_heute boolean, ln_management boolean) language sql as
    $$ select a.adresse, a.adresse = any ('{${weg.join(",")}}'::text[]), a.adresse = 'z3@example.com' from public.ln_mail_absender a $$`);
};
const nurPF = () => w.q("update public.ln_mail_einstellungen set aktiv = false where projekt_key not in ($1, '*')", [PF.id]);
const montag = () => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-12-21T07:05:00Z")); };
const von = () => w.graph.postfach.map((x) => x.absender);
const ersatzGlocken = async () => (await w.q("select titel, text, an from public.notifications where quelle_id like 'ln-mail:erinnerung:ersatz%' and zurueckgezogen_am is null"));

describe("W10 · la fonction de bord", () => {
  it("fonction SQL absente (Edge posée d'abord) ou aucune ligne (clé éteinte) : la zuständige envoie, aucune cloche de plus", async () => {
    expect(await w.ruf("senden", { projekt_key: PF.id, tag: W51 })).toMatchObject({ ok: true });
    expect(von()).toEqual(["z1@example.com"]); expect(await ersatzGlocken()).toEqual([]);
  });
  it("lundi, zuständige et Vertretung absentes : le LN-Management envoie une fois, et il le sait", async () => {
    montag(); await nurPF(); await heute(["z1@example.com", "z2@example.com"]);
    await w.dienst(); await w.dienst();
    expect(von()).toEqual(["z3@example.com"]);
    const g = await ersatzGlocken();
    expect(g.length).toBeGreaterThan(0);
    expect(g[0]).toMatchObject({ titel: "LN-Versand in Vertretung", an: "dispo:lnb" });
    expect(g[0].text).not.toContain("@");
  });
  it("lundi, la zuständige seule absente : la Vertretung envoie, sans cloche", async () => {
    montag(); await nurPF(); await heute(["z1@example.com"]);
    await w.dienst();
    expect(von()).toEqual(["z2@example.com"]); expect(await ersatzGlocken()).toEqual([]);
  });
  it("la Vorschau montre la même adresse que l'envoi", async () => {
    await heute(["z1@example.com", "z2@example.com"]);
    expect((await w.ruf("vorschau", { projekt_key: PF.id, tag: W51 })).vorschau.absender).toBe("z3@example.com");
    expect(await w.ruf("senden", { projekt_key: PF.id, tag: W51 })).toMatchObject({ ok: true });
    expect(von()).toEqual(["z3@example.com"]);
  });
});
