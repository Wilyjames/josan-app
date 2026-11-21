// ============================================================
//  n°143 (NUIT 21.11.2026, atju point 10) — GARDE SERVEUR des chats[] de state:fuelreq.
//  Migration 20261121120000_n143_fuelreq_chats_garde.sql, sous read_from["eigen_eintrag.chats_autor"].
//  Quatre cas, interrupteur AN : auteur juste (passe), auteur faux, marque > 30 min, retrait (42501).
//  Témoin AUS : les mêmes gestes donnent, à l'octet, ce que donne la base SANS la migration.
//  Témoin de carte : seul "an" allume.
//  Rouge avant : sans la migration, les trois refus passent.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { baseAufbauen as w4Base, setzen, lesen, aendern, U } from "../w4/_ma-schreiben.js";

// Le compte du bureau : la Disposition « kraftstoff » (fuelreq entier, W4 teilrechte) — le décor W4 la tient sous `dispo`.
async function baseAufbauen(o) {
  const db = await w4Base(o);
  await db.query("update public.profiles set role = 'dispo', drole = 'kraftstoff' where id = $1", [U.dispo]);
  return db;
}

const MIG = "20261121120000_n143_fuelreq_chats_garde.sql";
const KEY = "state:fuelreq";
const vor = (min) => new Date(Date.now() - min * 60000).toISOString();

const fuel = () => ({
  anfragen: [{ id: "an-a", maId: "anna-a", status: "offen" }],
  transaktionen: [{ id: "tx-a", anfrageId: "an-a" }],
  belege: [], bewegungen: [], konten: {},
  chats: [
    { id: "c-ks-jung", transaktionId: "tx-a", von: "kraftstoff", name: "Büro", text: "Beleg unscharf", createdAt: vor(5) },
    { id: "c-ks-alt", transaktionId: "tx-a", von: "kraftstoff", name: "Büro", text: "Bitte melden", createdAt: vor(31) },
    { id: "c-ma-jung", transaktionId: "tx-a", von: "ma", name: "A", text: "Mache ich", createdAt: vor(4) },
  ],
});
const marke = { am: "2026-11-21T10:00:00.000Z", von: "Büro", grund: "Irrtum" };
const markieren = (id) => (v) => ({ ...v, chats: v.chats.map((m) => (m.id === id ? { ...m, zurueckgenommen: marke } : m)) });
const anhaengen = (m) => (v) => ({ ...v, chats: [...v.chats, { transaktionId: "tx-a", name: "x", text: "neu", createdAt: vor(0), ...m }] });

const schalter = (db, wert) => (wert === undefined
  ? db.query("update public.app_config set value = value - 'eigen_eintrag.chats_autor' where key = 'read_from'")
  : db.query(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object('eigen_eintrag.chats_autor', $1::jsonb))
              on conflict (key) do update set value = public.app_config.value || excluded.value`, [JSON.stringify(wert)]));

// Les gestes du banc : [nom, compte, fn]
const GESTEN = {
  juste_bureau_neu: ["dispo", anhaengen({ id: "n-ks", von: "kraftstoff" })],
  juste_bureau_marque: ["dispo", markieren("c-ks-jung")],
  juste_ma_neu: ["anna", anhaengen({ id: "n-ma", von: "ma" })],
  faux_bureau_au_nom_ma: ["dispo", anhaengen({ id: "n-faux", von: "ma" })],
  faux_bureau_marque_ma: ["dispo", markieren("c-ma-jung")],
  frist_31_min: ["dispo", markieren("c-ks-alt")],
  retrait: ["dispo", (v) => ({ ...v, chats: v.chats.filter((m) => m.id !== "c-ks-jung") })],
};
async function geste(db, name) {
  await setzen(db, KEY, fuel());
  const [wer, fn] = GESTEN[name];
  const r = await aendern(db, wer, KEY, fn);
  const nach = await lesen(db, KEY);
  return { r, chats: nach.value.chats.map(({ createdAt, ...m }) => m) };
}
const ok = (r) => expect(r, r.message).toMatchObject({ ok: true });
const nein = (r) => { expect(r.ok, JSON.stringify(r)).toBe(false); expect(r.code).toBe("42501"); };

describe("n°143 — garde serveur des chats[] de state:fuelreq (interrupteur AN)", () => {
  let db;
  beforeAll(async () => { db = await baseAufbauen(); await schalter(db, "an"); }, 240000);

  it("① auteur juste : le bureau écrit et marque le sien < 30 min, le Mitarbeiter écrit le sien", async () => {
    ok((await geste(db, "juste_bureau_neu")).r);
    const m = await geste(db, "juste_bureau_marque");
    ok(m.r);
    expect(m.chats.find((c) => c.id === "c-ks-jung").zurueckgenommen).toEqual(marke);
    ok((await geste(db, "juste_ma_neu")).r);
  });
  it("② auteur faux : le bureau n'écrit pas au nom du Mitarbeiter et ne marque pas son message", async () => {
    nein((await geste(db, "faux_bureau_au_nom_ma")).r);
    nein((await geste(db, "faux_bureau_marque_ma")).r);
    expect((await lesen(db, KEY)).value.chats.find((c) => c.id === "c-ma-jung").zurueckgenommen).toBeUndefined();
  });
  it("③ marque > 30 min (horloge serveur) : refusée", async () => {
    nein((await geste(db, "frist_31_min")).r);
  });
  it("④ retrait d'un message : refusé", async () => {
    const g = await geste(db, "retrait");
    nein(g.r);
    expect(g.chats.map((c) => c.id)).toContain("c-ks-jung");
  });
});

describe("n°143 — témoin AUS = aujourd'hui, témoin de carte", () => {
  let mit, ohne;
  beforeAll(async () => { mit = await baseAufbauen(); ohne = await baseAufbauen({ ohne: [MIG] }); }, 480000);

  it("AUS : chaque geste donne, à l'octet, ce que donne la base sans la migration", async () => {
    for (const name of Object.keys(GESTEN)) {
      const a = await geste(mit, name);
      const b = await geste(ohne, name);
      expect({ name, ok: a.r.ok, code: a.r.code, chats: a.chats }).toEqual({ name, ok: b.r.ok, code: b.r.code, chats: b.chats });
    }
  });
  it("carte : absente, \"\", \"aus\", \"ein\", true, \"AN\" → éteint ; seul \"an\" allume", async () => {
    for (const w of [undefined, "", "aus", "ein", true, "AN"]) {
      await schalter(mit, w);
      expect((await mit.query("select public.fuelreq_chats_garde_an() a")).rows[0].a, String(w)).toBe(false);
      const a = await geste(mit, "faux_bureau_au_nom_ma");
      const b = await geste(ohne, "faux_bureau_au_nom_ma");
      expect({ w: String(w), ok: a.r.ok, chats: a.chats }).toEqual({ w: String(w), ok: b.r.ok, chats: b.chats });
    }
    await schalter(mit, "an");
    expect((await mit.query("select public.fuelreq_chats_garde_an() a")).rows[0].a).toBe(true);
    nein((await geste(mit, "faux_bureau_au_nom_ma")).r);
  });
});
