// ============================================================
//  08.11.2026 · B.ma2 — BANC : la forme chat:konv dans ma_chat_termin_zusagen / _absagen
//  (migration 20261108250300). Monde team-t2k, tout INVENTÉ.
//  Le CHECK de la table est d'abord ÉLARGI à la main (comme le fera 20261108240400 pour la
//  Dispo), puis un Termin est posé dans un fil qui N'EST PAS un fil MA. Aujourd'hui aucun MA
//  n'écrit hors chat:konv (mesuré) : pour isoler la forme, le monde enveloppe app_state_schreibbar
//  pour qu'anna écrive CE fil-là (comme un fil Dispo dont elle serait membre). Alors :
//   ① zusagen et absagen le refusent (42501, comme un Termin inconnu : pas d'oracle)
//        (MUTANT TERMIN_FORM_MUTANT=zusagen|absagen : sans la forme, ① tombe)
//   ② contrôle : dans un vrai fil chat:konv (et demo:chat:konv), zusagen et absagen passent
//   ③ signatures et droits inchangés (anon ne les appelle pas)
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { weltAufbauen, als, code, eins, KONTEN } from "../team-t2k/_welt.js";

let db;
const FADEN = "chat:konv:s_w45_b0_t1";
const DEMO = "demo:chat:konv:s_w45_b0_t1";
const FREMD = "dispo:faden:g_test_1";          // un fil qui n'est pas du chat MA
const faden = (msgs) => JSON.stringify({ messages: msgs });
const IN = (h) => new Date(Date.now() + h * 3600000).toISOString();
const zusagen = (n, id, ja = true) => als(db, n, () => code(db.query("select public.ma_chat_termin_zusagen($1, $2)", [id, ja])));
const absagen = (n, id) => als(db, n, () => code(db.query("select public.ma_chat_termin_absagen($1)", [id])));
const anlegen = (n, k, id) => als(db, n, () => code(db.query("select public.ma_chat_termin_anlegen($1, $2, $3, $4, $5)", [k, id, "Unterweisung", IN(20), null])));

const FORM = "or public.app_state_grundschluessel(x.schluessel) not like 'chat:konv:%'";
const MUTANTEN = {
  zusagen: "public.ma_chat_termin_zusagen(text,boolean)",
  absagen: "public.ma_chat_termin_absagen(text)",
};

beforeAll(async () => {
  db = await weltAufbauen();
  const m = MUTANTEN[process.env.TERMIN_FORM_MUTANT || ""];
  if (m) {   // ROUGE prouvé : sans la forme, ① doit tomber
    const src = (await eins(db, "select pg_get_functiondef($1::regprocedure) as d", [m])).d;
    if (!src.includes(FORM)) throw new Error("mutant introuvable : " + FORM);
    await db.exec(src.replace(FORM, "or false"));
  }
  await db.query("insert into public.app_state (key, value) values ($1, $2), ($3, $2), ($4, $2)", [
    FADEN, faden([{ id: "n1", vonId: "anna-a", text: "Morgen 6 Uhr?" }, { id: "n2", vonId: "ben-b", text: "Passt" }]), DEMO, FREMD]);
  // le fil étranger s'écrit (enveloppe du monde, le reste délègue à l'original)
  await db.exec("alter function public.app_state_schreibbar(text) rename to app_state_schreibbar_orig");
  await db.exec(`create function public.app_state_schreibbar(p_key text) returns boolean language sql stable security definer
    set search_path = public, pg_temp as $f$ select p_key = '${FREMD}' or public.app_state_schreibbar_orig(p_key) $f$`);
  await db.exec("grant execute on function public.app_state_schreibbar(text) to authenticated, service_role");
  // comme 240400 : le CHECK de la table admet d'autres fils ; un Termin y est posé (par le service)
  await db.exec("alter table public.ma_chat_termine drop constraint if exists ma_chat_termine_schluessel_check");
  await db.query("insert into public.ma_chat_termine (id, schluessel, titel, beginn, von) values ('ter-fremd1', $1, 'Dispo-Termin', $2, $3)", [FREMD, IN(30), KONTEN.anna.sub]);
}, 120000);
afterAll(async () => { if (db) await db.close(); });

describe("ma_chat_termin_zusagen / _absagen · la forme du fil MA", () => {
  it("① un Termin hors fil MA : zusagen et absagen refusent, comme un inconnu", async () => {
    expect(await als(db, "anna", async () => (await eins(db, "select public.app_state_schreibbar($1) s", [FREMD])).s), "le fil étranger s'écrit : seule la forme le refuse").toBe(true);
    expect(await zusagen("anna", "ter-fremd1")).toBe("42501");
    expect(await absagen("anna", "ter-fremd1")).toBe("42501");
    expect(await zusagen("anna", "ter-gibtsnicht")).toBe("42501");
    const z = await eins(db, "select count(*) n from public.ma_chat_termin_zusagen where termin = 'ter-fremd1'");
    expect(Number(z.n)).toBe(0);
    expect((await eins(db, "select abgesagt_am from public.ma_chat_termine where id = 'ter-fremd1'")).abgesagt_am).toBe(null);
  });

  it("② contrôle : dans un fil chat:konv (et demo:), zusagen et absagen passent", async () => {
    for (const [k, id] of [[FADEN, "ter-form01"], [DEMO, "ter-form02"]]) {
      expect(await anlegen("anna", k, id)).toBe("ok");
      expect(await zusagen("ben", id)).toBe("ok");
      expect(await absagen("anna", id)).toBe("ok");
    }
  });

  it("③ droits inchangés : anon n'appelle rien", async () => {
    for (const f of ["ma_chat_termin_zusagen(text,boolean)", "ma_chat_termin_absagen(text)"]) {
      expect((await eins(db, "select has_function_privilege('anon', $1, 'execute') a", ["public." + f])).a, f).toBe(false);
      expect((await eins(db, "select has_function_privilege('authenticated', $1, 'execute') a", ["public." + f])).a, f).toBe(true);
    }
    expect(await zusagen(null, "ter-form01")).toBe("42501");
  });
});
