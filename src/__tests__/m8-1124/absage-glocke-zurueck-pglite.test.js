// ============================================================
//  24.11.2026 · n°1065e (M8) — cloche « zurückgezogen » pour une ABSAGE, côté SERVEUR (PGlite, toutes les migrations,
//  RLS, vrais RPC). Aucune migration neuve : le retrait passe par glocke_zurueckziehen tel qu'il est, sous la session
//  du Mitarbeiter qui a émis l'Absage (une session sans droit ne retire que ce qu'elle a émis).
//   ① clé absente : rien ne part, la cloche reste active chez l'Einsatzleitung (aujourd'hui) ;
//   ② clé « an » : après la suppression de l'Absage, SES cloches sont zurückgezogen, chez tous les destinataires ;
//      une autre Absage, un Notfall, une cloche d'un autre émetteur : intacts ;
//   ③ pas de résurrection : une réémission identique (rejeu de file) sous glocke:keine_auferstehung_1064 = "an"
//      la laisse retirée.
//  Les ids viennent de la fabrique de l'envoi (maMeldungNotifs) et du module du correctif. Données inventées.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { werkbank, START, BERTA_U, MONA_U } from "../audit-1111/_material-ma.js";
import { maMeldungNotifs } from "../../modules/notifications/maMeldung.js";
import { absageGlockeZurueck, absageGlockenIds } from "../../modules/notifications/absageZurueck1124.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__m8Fremd || (globalThis.__m8Fremd = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__m8Fremd || (globalThis.__m8Fremd = await import("../w4/_pglite-rest.js"));
const W = werkbank(G);

const DISPO_U = "00000000-0000-4000-8000-0000a0d11241";
const ROLLEN = ["disposition", "material"];
const nachricht = (id, text) => ({ id, maId: "ma-berta", from: "ma", topic: "allgemein", text, ts: new Date().toISOString(), rd: false, rm: true });
const ABSAGE = nachricht("abs-1124", "✋ ABSAGE · Teststadt · Mittwoch 25.11.: krank");
const ANDERE = nachricht("abs-1124-b", "✋ ABSAGE · Teststadt · Donnerstag 26.11.: Termin");
const NOTFALL = { ...nachricht("nf-1124", "🚨 NOTFALL-STANDORT: https://maps.google.com/?q=1,2"), topic: "problem" };

const senden = async (sub, liste) => { const r = await W.rpc(sub, "glocke_senden", { p_liste: liste }); expect(r.error).toBeNull(); return r.data; };
const absageSenden = (m) => senden(BERTA_U, maMeldungNotifs("absage", { msgId: m.id, text: m.text, rollen: ROLLEN }));
/** La porte des cloches du Mitarbeiter : le vrai RPC, sous sa session. */
const bertaRepo = { zurueckziehenAlle: async (ids) => { const r = await W.rpc(BERTA_U, "glocke_zurueckziehen", { p_ids: ids }); if (r.error) throw new Error(r.error.message); return { entfernt: r.data }; } };
const zeilen = async (praefix) => W.admin("select quelle_id, empfaenger_id::text emp, zurueckgezogen_am from public.notifications where quelle_id like $1 order by quelle_id, empfaenger_id", [praefix + "%"]);
const aktiv = async (praefix) => (await zeilen(praefix)).filter((z) => z.zurueckgezogen_am === null).length;
const frisch = async () => { await W.admin("delete from public.notifications where quelle_id like 'ma-meldung:%' or quelle_id like 'fremd-1124:%'"); };

beforeAll(async () => {
  await W.aufbauen(START());
  await W.admin("insert into auth.users (id, email) values ($1, 'dispo-1124@audit.test')", [DISPO_U]);
  await W.admin("insert into public.profiles (id, email, role, drole) values ($1, 'dispo-1124@audit.test', 'disposition', 'disposition')", [DISPO_U]);
}, 600000);
afterAll(async () => { await W.abbauen(); });

describe("n°1065e · une Absage supprimée retire sa cloche (serveur, sans migration)", () => {
  it("l'envoi pose une cloche active par destinataire (Disposition et Material)", async () => {
    await frisch();
    const d = await absageSenden(ABSAGE);
    expect(d).toMatchObject({ geschrieben: 2 });
    const z = await zeilen("ma-meldung:abs-1124:");
    expect(z.map((x) => x.emp).sort()).toEqual([DISPO_U, MONA_U].sort());
    expect(z.every((x) => x.zurueckgezogen_am === null)).toBe(true);
  }, 120000);

  it("① clé absente (aujourd'hui) : aucun retrait, la cloche reste active", async () => {
    await frisch();
    await absageSenden(ABSAGE);
    const r = await absageGlockeZurueck(ABSAGE, { an: false, repo: bertaRepo, rollen: ROLLEN });
    expect(r).toEqual({ entfernt: 0, ids: [] });
    expect(await aktiv("ma-meldung:abs-1124:")).toBe(2);
  }, 120000);

  it("② clé « an » : SES cloches sont zurückgezogen chez tous ; autre Absage, Notfall, cloche d'un autre émetteur : intacts", async () => {
    await frisch();
    await absageSenden(ABSAGE);
    await absageSenden(ANDERE);
    await senden(BERTA_U, maMeldungNotifs("notfall", { msgId: NOTFALL.id, text: NOTFALL.text, rollen: ROLLEN }));
    await senden(MONA_U, [{ an: "dispo:disposition", id: "fremd-1124:x", typ: "nachricht", titel: "Hinweis", text: "Lager" }]);
    const r = await absageGlockeZurueck(ABSAGE, { an: true, repo: bertaRepo, rollen: ROLLEN });
    expect(r.ids).toEqual(absageGlockenIds(ABSAGE, ROLLEN));
    expect(r.entfernt).toBe(2);
    const z = await zeilen("ma-meldung:abs-1124:");
    expect(z).toHaveLength(2);
    expect(z.every((x) => x.zurueckgezogen_am !== null)).toBe(true);
    expect(await aktiv("ma-meldung:abs-1124-b:")).toBe(2);
    expect(await aktiv("ma-meldung:nf-1124:")).toBe(2);
    expect(await aktiv("fremd-1124:")).toBe(1);
    // ce que la cloche de la Disposition lit (repository.js : zurueckgezogen_am is null) : l'Absage reprise n'y est plus
    const sicht = await W.admin("select quelle_id from public.notifications where empfaenger_id = $1 and zurueckgezogen_am is null order by quelle_id", [DISPO_U]);
    expect(sicht.map((x) => x.quelle_id)).toEqual(["fremd-1124:x", "ma-meldung:abs-1124-b:dispo:disposition", "ma-meldung:nf-1124:dispo:disposition"]);
  }, 120000);

  it("② la session du Mitarbeiter ne retire pas la cloche d'un autre émetteur, même nommée", async () => {
    await frisch();
    await senden(MONA_U, [{ an: "dispo:disposition", id: "fremd-1124:x", typ: "nachricht", titel: "Hinweis", text: "Lager" }]);
    expect((await bertaRepo.zurueckziehenAlle(["fremd-1124:x"])).entfernt).toBe(0);
    expect(await aktiv("fremd-1124:")).toBe(1);
  }, 120000);

  it("③ pas de résurrection : sous glocke:keine_auferstehung_1064 = « an », la réémission identique la laisse retirée", async () => {
    await W.schalter("glocke:keine_auferstehung_1064", "an");
    try {
      await frisch();
      await absageSenden(ABSAGE);
      await absageGlockeZurueck(ABSAGE, { an: true, repo: bertaRepo, rollen: ROLLEN });
      const d = await absageSenden(ABSAGE);
      expect(d).toMatchObject({ geschrieben: 0, unveraendert: 2 });
      expect(await aktiv("ma-meldung:abs-1124:")).toBe(0);
    } finally { await W.schalter("glocke:keine_auferstehung_1064", null); }
  }, 120000);
});
