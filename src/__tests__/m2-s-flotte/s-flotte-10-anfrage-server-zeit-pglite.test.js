// ============================================================
//  M2.s-flotte · S-FLOTTE-10 = PR-off-c-02 (11.11.2026) — la Kraftstoff-Anfrage
//  porte l'heure du serveur. Migration 20261111422300, interrupteur AUS
//  read_from["kraftstoff:server_eingang"].
//  ① sans 422300 : l'Anfrage d'un téléphone à l'horloge fausse garde son heure (la faute) ;
//  ② avec, AUS : la valeur écrite est identique à ① ;
//  ③ AN : Anfrage neuve → eingegangenAm du serveur ; createdAt hors de
//    [now-7 j, now+5 min] → heure du serveur, celle du téléphone dans createdAtGeraet ;
//    une saisie hors ligne honnête (il y a 3 h) garde son heure ;
//  ④ AN : le téléphone réécrit l'Anfrage avec son ancienne heure → le serveur garde la sienne ;
//  ⑤ AN : une écriture Dispo suit la même règle ; une Anfrage déjà là n'est pas réécrite ;
//    aucune écriture refusée.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als, code } from "../droits-fuites/_basis.js";

const MIG = "20261111422300_s_flotte_kraftstoff_anfrage_server_zeit.sql";
const KEY = "state:fuelreq";
const ALT = { id: "f0", maId: "anna-a", name: "Anna Arndt", status: "genehmigt", createdAt: "2025-01-02T03:04:05Z", km: 10 };   // déjà là, vieille : intouchable
const FUEL = { anfragen: [ALT], transaktionen: [], belege: [], bewegungen: [], chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [], konten: {}, verbrauchRegeln: {} };
const iso = (ms) => new Date(ms).toISOString();

async function welt(ohne) {
  const db = await basisAufbauen({ ohne });
  await db.query("insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, now())", [KEY, JSON.stringify(FUEL)]);
  return db;
}
const schalter = (db, w) => db.query("insert into public.app_config (key, value) values ('read_from', jsonb_build_object('kraftstoff:server_eingang', $1::text)) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || jsonb_build_object('kraftstoff:server_eingang', $1::text)", [w]);
const voll = async (db) => JSON.parse((await db.query("select value from public.app_state where key = $1", [KEY])).rows[0].value);
/** Le Mitarbeiter ajoute des Anfragen par sa part (la porte de l'app). */
async function maSchreibt(db, neue, umbauen = (w) => w) {
  return code(als(db, "ma", async () => {
    const t = (await db.query("select public.app_state_eigen_lesen($1) w", [KEY])).rows[0].w;
    const w = umbauen(JSON.parse(t.value));
    w.anfragen = [...w.anfragen, ...neue];
    await db.query("select public.app_state_eigen_schreiben($1, $2, $3)", [KEY, JSON.stringify(w), t.version]);
  }));
}
const anfrage = (id, createdAt) => ({ id, maId: "anna-a", name: "Anna Arndt", status: "eingereicht", km: 42, createdAt });

describe("S-FLOTTE-10 · PR-off-c-02 : l'heure du serveur", () => {
  let alt, neu, vorher;
  const FALSCH = "2026-10-20T07:00:11Z";
  beforeAll(async () => { alt = await welt([MIG]); neu = await welt([]); }, 240000);
  afterAll(async () => { await alt?.close(); await neu?.close(); });

  it("① sans 422300 : l'heure fausse du téléphone est gardée (la faute)", async () => {
    expect(await maSchreibt(alt, [anfrage("f1", FALSCH)])).toBe("ok");
    vorher = await voll(alt);
    expect(vorher.anfragen.find((a) => a.id === "f1").createdAt).toBe(FALSCH);
  });

  it("② avec, AUS : la valeur écrite est la même qu'avant (et « AN », « ein » valent AUS)", async () => {
    for (const w of [null, "AN", "ein"]) {
      if (w) await schalter(neu, w);
      await neu.query("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify(FUEL)]);
      expect(await maSchreibt(neu, [anfrage("f1", FALSCH)])).toBe("ok");
      expect(await voll(neu), String(w)).toEqual(vorher);
    }
    await neu.query("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify(FUEL)]);
  });

  it("③ AN : heure du serveur pour l'horloge fausse (passé ou futur), heure gardée pour une saisie hors ligne honnête", async () => {
    await schalter(neu, "an");
    const t0 = Date.now();
    const EHRLICH = iso(t0 - 3 * 3600e3), ZUKUNFT = iso(t0 + 86400e3);
    expect(await maSchreibt(neu, [anfrage("f1", FALSCH), anfrage("f2", EHRLICH), anfrage("f3", ZUKUNFT), { ...anfrage("f4", null), createdAt: undefined }])).toBe("ok");
    const w = await voll(neu), by = Object.fromEntries(w.anfragen.map((a) => [a.id, a]));
    const nah = (s) => Math.abs(Date.parse(s) - t0) < 120e3;
    expect(nah(by.f1.createdAt) && by.f1.createdAtGeraet === FALSCH && nah(by.f1.eingegangenAm)).toBe(true);
    expect(by.f2.createdAt).toBe(EHRLICH); expect(by.f2.createdAtGeraet).toBeUndefined(); expect(nah(by.f2.eingegangenAm)).toBe(true);
    expect(nah(by.f3.createdAt) && by.f3.createdAtGeraet === ZUKUNFT).toBe(true);
    expect(nah(by.f4.createdAt) && !("createdAtGeraet" in by.f4)).toBe(true);
    expect(by.f0, "l'Anfrage déjà là n'est pas réécrite").toEqual(ALT);
    expect(by.f1).toMatchObject({ maId: "anna-a", status: "eingereicht", km: 42 });
  });

  it("④ AN : le téléphone renvoie son heure → le serveur garde la sienne", async () => {
    const avant = (await voll(neu)).anfragen.find((a) => a.id === "f1");
    // le téléphone n'a pas relu : il renvoie f1 avec SON heure, sans les champs du serveur, et ajoute f6
    const res = await maSchreibt(neu, [anfrage("f6", FALSCH)], (w) => ({ ...w, anfragen: w.anfragen.map((a) => {
      if (a.id !== "f1") return a; const rest = { ...a }; delete rest.eingegangenAm; delete rest.createdAtGeraet; return { ...rest, createdAt: FALSCH }; }) }));
    expect(res).toBe("ok");
    const by = Object.fromEntries((await voll(neu)).anfragen.map((a) => [a.id, a]));
    expect(by.f1).toMatchObject({ createdAt: avant.createdAt, createdAtGeraet: FALSCH, eingegangenAm: avant.eingegangenAm });
    expect(by.f6.createdAtGeraet).toBe(FALSCH);
  });

  it("⑤ AN : une écriture Dispo (Kraftstoff, REST) suit la même règle, sans refus", async () => {
    const w = await voll(neu);
    w.anfragen.push({ id: "f5", maId: "bert-b", name: "Bert", status: "eingereicht", createdAt: FALSCH });
    expect(await code(als(neu, "kraftstoff", () => neu.query("update public.app_state set value = $2, version = version + 1 where key = $1", [KEY, JSON.stringify(w)])))).toBe("ok");
    const f5 = (await voll(neu)).anfragen.find((a) => a.id === "f5");
    expect(f5.createdAtGeraet).toBe(FALSCH);
    expect(Math.abs(Date.parse(f5.createdAt) - Date.now()) < 120e3).toBe(true);
    expect((await voll(neu)).anfragen.find((a) => a.id === "f0")).toEqual(ALT);
  });
});
