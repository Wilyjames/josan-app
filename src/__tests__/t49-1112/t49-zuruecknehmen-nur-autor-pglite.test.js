// ============================================================
//  T49 (12.11.2026) — retirer un message envoyé : CONTRÔLE SERVEUR.
//  Migration 20261112418500 : sur state:sakrakanal, seule la session AUTEUR
//  (vonId = mitarbeiter.source_key, ou « drole:<rôle> ») pose ou ôte la marque
//  `zurueckgenommen` — derrière read_from."komm:zuruecknehmen" = 'an'.
//  Chaque refus est mis en regard du même geste ACCEPTÉ sous AUS : un 42501
//  ne peut pas être un simple « RLS n'a rien écrit ». Comptes inventés.
//  `T49_OHNE=1` : sans la migration, ② est rouge.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../team-t2k/_welt.js";

const MIGRATION = "20261112418500_komm_zuruecknehmen_nur_autor.sql";
const OHNE = process.env.T49_OHNE === "1";
const ANNA_MA = "00000000-0000-4000-8000-0000111149a1";
const jetzt = new Date().toISOString();
const START = { messages: [
  { id: "k-tom", text: "Treffen 7 Uhr", vonName: "Tom Leiter", vonRolle: "teamleiter", vonId: "drole:teamleiter", ts: jetzt, gelesenVon: [] },
  { id: "k-anna", text: "Bin unterwegs", vonName: "Anna Arndt", vonRolle: "sakra", vonId: "anna-a", ts: jetzt, gelesenVon: [] },
] };
let db;

async function als(name, fn) {
  const k = KONTEN[name];
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.sub, role: "authenticated", user_role: k.role === "mitarbeiter" ? "mitarbeiter" : k.drole })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const code = (p) => p.then(() => "ok", (e) => e.code || String(e.message || e));
const stand = async () => JSON.parse((await db.query("select value from public.app_state where key = 'state:sakrakanal'")).rows[0].value);
const zuruecksetzen = () => db.query("update public.app_state set value = $1 where key = 'state:sakrakanal'", [JSON.stringify(START)]);
const schalter = (an) => db.query(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"komm:zuruecknehmen": "an"}') on conflict (key) do update set value = public.app_config.value || excluded.value`
  : "update public.app_config set value = value - 'komm:zuruecknehmen' where key = 'read_from'");
/** `wer` pose la marque sur le message `id` (écriture directe de la clé, comme l'app). Rend le code et l'état. */
async function marke(wer, id, wert = { am: jetzt, von: wer }) {
  const v = await stand();
  const neu = { ...v, messages: v.messages.map((m) => (m.id === id ? (wert ? { ...m, zurueckgenommen: wert } : Object.fromEntries(Object.entries(m).filter(([k]) => k !== "zurueckgenommen"))) : m)) };
  const c = await code(als(wer, () => db.query("update public.app_state set value = $1 where key = 'state:sakrakanal'", [JSON.stringify(neu)])));
  const nach = (await stand()).messages.find((m) => m.id === id);
  return { c, gesetzt: !!(nach && nach.zurueckgenommen) };
}

beforeAll(async () => {
  db = await weltAufbauen({ ohne: OHNE ? [MIGRATION] : [] });
  await db.query("insert into public.mitarbeiter (id, name, quelle, source_key) values ($1, 'Anna Arndt', 'bank', 'anna-a')", [ANNA_MA]);
  await db.query("update public.profiles set mitarbeiter_uuid = $1 where id = $2", [ANNA_MA, KONTEN.anna.sub]);
  await db.query("insert into public.app_state (key, value) values ('state:sakrakanal', $1) on conflict (key) do update set value = excluded.value", [JSON.stringify(START)]);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("T49 · seul l'auteur retire son message (serveur)", () => {
  it("① AUS (défaut) : rien ne change — Eva peut encore poser la marque sur le message de Tom", async () => {
    await schalter(false);
    expect(await marke("eva", "k-tom")).toEqual({ c: "ok", gesetzt: true });
    await zuruecksetzen();
  });

  it("② EIN : un autre profil (Eva) est refusé côté serveur, le message reste intact", async () => {
    await schalter(true);
    expect(await marke("eva", "k-tom")).toEqual({ c: "42501", gesetzt: false });
    // et ôter la marque d'un message retiré par son auteur ne lui est pas permis non plus
    expect((await marke("tom", "k-tom")).c).toBe("ok");
    expect((await marke("eva", "k-tom", null)).c).toBe("42501");
    expect((await stand()).messages.find((m) => m.id === "k-tom").zurueckgenommen).toBeTruthy();
    // réécrire vonId à son nom ne fait pas de lui l'auteur
    const v = await stand();
    const faux = { ...v, messages: v.messages.map((m) => (m.id === "k-anna" ? { ...m, vonId: "drole:einsatzleiter", zurueckgenommen: { am: jetzt, von: "eva" } } : m)) };
    expect(await code(als("eva", () => db.query("update public.app_state set value = $1 where key = 'state:sakrakanal'", [JSON.stringify(faux)])))).toBe("42501");
    await zuruecksetzen();
  });

  it("③ EIN : l'auteur retire le sien — bureau (drole:teamleiter)", async () => {
    expect(await marke("tom", "k-tom")).toEqual({ c: "ok", gesetzt: true });
    await zuruecksetzen();
  });

  it("③bis EIN : un auteur Mitarbeiter (vonId = source_key) est reconnu ; un autre MA (Ben) est refusé", async () => {
    // Dans ce monde, la garde des Mitarbeiter (app_state_ma_eigene_garde, 20261030240200) refuse DÉJÀ toute écriture
    // MA de state:sakrakanal (42501 « diesen Speicher schreibt das Mitarbeiterkonto nicht »), avant T49. On juge donc le
    // déclencheur T49 SEUL : garde MA mise hors service le temps du cas (app_state_ma_schalter.scharf, puis rétablie),
    // la session porte les claims du compte (auth.uid()), sans le rôle RLS.
    const scharf = (await db.query("select scharf from public.app_state_ma_schalter limit 1")).rows[0]?.scharf;
    await db.query("update public.app_state_ma_schalter set scharf = false");
    const direkt = async (wer, id) => {
      const v = await stand();
      const neu = { ...v, messages: v.messages.map((m) => (m.id === id ? { ...m, zurueckgenommen: { am: jetzt, von: wer } } : m)) };
      await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[wer].sub, role: "authenticated", user_role: "mitarbeiter" })]);
      try { return await db.query("update public.app_state set value = $1 where key = 'state:sakrakanal'", [JSON.stringify(neu)]).then(() => "ok", (e) => { if (process.env.T49_LAUT) console.log("LAUT", wer, e.code, e.message); return e.code; }); }
      finally { await db.query("select set_config('request.jwt.claims', '', false)"); }
    };
    expect(await direkt("ben", "k-anna")).toBe("42501");
    expect((await stand()).messages.find((m) => m.id === "k-anna").zurueckgenommen).toBeUndefined();
    expect(await direkt("anna", "k-anna")).toBe("ok");
    expect((await stand()).messages.find((m) => m.id === "k-anna").zurueckgenommen).toBeTruthy();
    await zuruecksetzen();
    await db.query("update public.app_state_ma_schalter set scharf = $1", [scharf ?? true]);
  });

  it("④ EIN : les autres écritures du canal ne sont pas jugées (lu par, nouveau message)", async () => {
    const v = await stand();
    const neu = { ...v, messages: [...v.messages.map((m) => ({ ...m, gelesenVon: ["drole:einsatzleiter"] })),
      { id: "k-eva", text: "Ok", vonName: "Eva Einsatz", vonId: "drole:einsatzleiter", ts: jetzt, gelesenVon: [] }] };
    expect(await code(als("eva", () => db.query("update public.app_state set value = $1 where key = 'state:sakrakanal'", [JSON.stringify(neu)])))).toBe("ok");
    expect((await stand()).messages).toHaveLength(3);
    await zuruecksetzen();
  });

  it("⑤ retour arrière : AUS rend le comportement d'avant", async () => {
    await schalter(false);
    expect((await marke("eva", "k-tom")).c).toBe("ok");
    await zuruecksetzen();
  });
});
