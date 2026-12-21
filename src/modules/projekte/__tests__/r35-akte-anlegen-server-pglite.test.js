// ============================================================
//  r35 · AKTE ANLEGEN — der Server kennt den Domaine « akte ».
//
//  Gemessen auf Staging (27.10.2026) : lnb legt über die Checkliste eine Akte
//  an, die Pforte (aktenRepository.konsolidieren) lässt ihn durch, die Base
//  antwortet 42501 — state:akten kannte nur projekte ∪ checkliste_abzeichnen.
//  Koordinator, Variante (1) : das BESTEHENDE schreiben.akte wird an die
//  Base gebunden (20261029170100). state:akten : nur NEUE Einträge ;
//  state:dokumentationen : nur die Zähler akte|*.
//
//  Die Gesten sind die der Pforte : akteKonsolidieren → aktenRegisterZurueck
//  (lib/akte.js), in der Reihenfolge von aktenRegisterSchreiben (erst der
//  Zähler, dann die Einträge).
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs"; import process from "node:process";
import { baseAufbauen, setzen, lesen, aendern, U } from "../../../__tests__/w4/_ma-schreiben.js";
import { aktenRegisterAus, aktenRegisterZurueck, akteKonsolidieren } from "../../../lib/akte.js";
import { matrixAusDemCode } from "../../../__tests__/bugs947/l15/_matrix-aus-dem-code.js";
// 12.11.2026 · charge (A.u-app3) : la dérivation coûte ~10 s (balayage de src/) ; calculée à la collecte du fichier,
// comme schreibmatrix-dispomsgs et n-extracteur, et non dans le cas (20 s) où elle débordait sous charge.
const PAARE = matrixAusDemCode(process.cwd()).paare.map(([k, b]) => `${k}|${b}`);

const MIG = "20261029170100_r35_akte_server_bindung.sql";
const PROFILE = ["lnb", "teamleiter", "einsatzleiter", "qm", "projektmanager", "lohn"];
const JETZT = new Date("2026-10-27T09:00:00Z");

const DOK = () => ({ eintraege: [{ id: "D-1-v1" }], zaehler: { "2026|LN": 4, "akte|2026": 1 } });
const AKTEN = () => ({ eintraege: [{ nummer: "AKTE-2026-0001", schluessel: ["n:alte baustelle"], baustelle: "Alte Baustelle",
  kunde: "P-Kunde", angelegtAm: "2026-10-01T08:00:00.000Z", geaendertAm: "2026-10-01T08:00:00.000Z", ausgegangen: false }] });

const ok = (r, wer) => expect(r, `${wer} : ${r.message}`).toMatchObject({ ok: true });
const nein = (r, wer) => { expect(r.ok, `${wer} hätte abgelehnt werden müssen`).toBe(false); expect(r.code).toBe("42501"); };

async function profileAnlegen(db, start) {
  let i = start;
  for (const d of PROFILE) {
    const id = `00000000-0000-4000-8000-0000000c5c${i++}`;
    U[d] = id;
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, `${d}@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', $3)", [id, `${d}@test`, d]);
  }
}

/** Die Pforte, Schritt für Schritt : erst der Zähler im Carnet, dann die Einträge. */
async function anlegen(db, wer, gruppe = { baustelle: "Neue Baustelle", anrs: ["A-77"] }) {
  const k = akteKonsolidieren(aktenRegisterAus((await lesen(db, "state:akten")).value, (await lesen(db, "state:dokumentationen")).value),
    { gruppe, kunde: "P-Kunde", jetzt: JETZT });
  expect(k.neu).toBe(true);
  const z = await aendern(db, wer, "state:dokumentationen", (dok) => aktenRegisterZurueck(k.register, dok).dok);
  if (!z.ok) return z;
  return aendern(db, wer, "state:akten", () => aktenRegisterZurueck(k.register, null).akten);
}

async function frisch(db) { await setzen(db, "state:dokumentationen", DOK()); await setzen(db, "state:akten", AKTEN()); }

let db;
beforeAll(async () => { db = await baseAufbauen(); await profileAnlegen(db, 10); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("r35 · Akte anlegen auf dem Server (schreiben.akte)", () => {
  for (const wer of ["lnb", "teamleiter", "einsatzleiter"]) {
    it(`${wer} legt eine Akte an : Zähler und Eintrag`, async () => {
      await frisch(db);
      ok(await anlegen(db, wer), wer);
      const a = (await lesen(db, "state:akten")).value.eintraege.map((e) => e.nummer);
      expect(a).toEqual(["AKTE-2026-0001", "AKTE-2026-0002"]);
      expect((await lesen(db, "state:dokumentationen")).value.zaehler).toEqual({ "2026|LN": 4, "akte|2026": 2 });
    });
  }

  it("qm (ohne schreiben.akte) legt weiterhin keine an", async () => {
    await frisch(db);
    nein(await anlegen(db, "qm"), "qm");
    expect((await lesen(db, "state:akten")).value).toEqual(AKTEN());
  });

  it("niemand ohne projekte entfernt oder überschreibt eine fremde Akte (akte, checkliste_abzeichnen)", async () => {
    for (const wer of ["lnb", "teamleiter", "einsatzleiter", "qm"]) {
      await frisch(db);
      nein(await aendern(db, wer, "state:akten", () => ({ eintraege: [] })), `${wer} · löschen`);
      nein(await aendern(db, wer, "state:akten", (v) => ({ eintraege: v.eintraege.map((e) => ({ ...e, baustelle: "Fremd" })) })), `${wer} · ändern`);
      nein(await aendern(db, wer, "state:akten", (v) => ({ ...v, extra: 1 })), `${wer} · Nebenfeld`);
      expect((await lesen(db, "state:akten")).value).toEqual(AKTEN());
    }
  });

  it("im Carnet nur die Zähler akte|* : keine Dokumentation, kein fremder Zähler", async () => {
    await frisch(db);
    nein(await aendern(db, "lnb", "state:dokumentationen", (v) => ({ ...v, eintraege: [] })), "lnb · Einträge weg");
    expect((await lesen(db, "state:dokumentationen")).value).toEqual(DOK());
    // Fast alle Profile tragen AUCH « dokumentation » (eigene Regel) : die Regel von « akte » allein.
    const urteil = async (neu) => (await db.query(`select public.app_state_ma_pruefen(t.regel, $1::jsonb, $2::jsonb, null, null, '{}'::jsonb) as g
      from public.app_state_teilrecht t where t.grundschluessel = 'state:dokumentationen' and t.bereich = 'akte'`,
    [JSON.stringify(DOK()), JSON.stringify(neu)])).rows[0].g;
    expect(await urteil({ ...DOK(), zaehler: { ...DOK().zaehler, "akte|2026": 2 } })).toBe(null);
    expect(await urteil({ ...DOK(), zaehler: { ...DOK().zaehler, "2026|LN": 9 } })).toMatch(/zaehler/);
    expect(await urteil({ ...DOK(), eintraege: [...DOK().eintraege, { id: "D-9-v1" }] })).toMatch(/eintraege/);
  });

  it("die Halter von projekte schreiben das Register weiter ganz (setzen)", async () => {
    await frisch(db);
    ok(await aendern(db, "projektmanager", "state:akten", (v) => ({ eintraege: v.eintraege.map((e) => ({ ...e, baustelle: "Umbenannt" })) })), "projektmanager");
    for (const wer of ["einsatzleiter", "qm"]) {
      await frisch(db);
      // die Geste von punktGeprueft : { eintraege } mit den pruefungen EINES Eintrags
      ok(await aendern(db, wer, "state:akten", (v) => ({ eintraege: v.eintraege.map((e) => ({ ...e,
        pruefungen: { ...(e.pruefungen || {}), "a:x": { geprueft: true, geprueftVon: wer, geprueftAm: "t", rolle: wer } } })) })), `${wer} · abzeichnen`);
    }
  });

  //  28.10.2026 · #11 (Inhaber, Freigabe direkt in der Sitzung) : war « Grenze (gemeldet) … abgelehnt ».
  //  Migration 20261029170200 : eine bestehende Akte WÄCHST um Schlüssel (+ geaendertAm), sonst nichts.
  it("#11 : eine gewachsene Gruppe erweitert die bestehende Akte — mit nur akte erlaubt", async () => {
    for (const wer of ["lohn", "einsatzleiter", "lnb"]) {
      await frisch(db);
      const k = akteKonsolidieren(aktenRegisterAus(AKTEN(), DOK()), { gruppe: { baustelle: "Alte Baustelle", anrs: ["A-78"] }, jetzt: JETZT });
      expect(k.neu).toBe(false);
      ok(await aendern(db, wer, "state:akten", () => aktenRegisterZurueck(k.register, null).akten), `${wer} · Gruppe gewachsen`);
      const e = (await lesen(db, "state:akten")).value.eintraege[0];
      expect(e.schluessel).toEqual(expect.arrayContaining(["n:alte baustelle", "a:a-78"]));
    }
  });

  it("#11 : nur wachsen — ein Schlüssel weg, ein Titel, ein Kunde, eine Prüfung : abgelehnt", async () => {
    const mit = (f) => (v) => ({ eintraege: v.eintraege.map(f) });
    for (const wer of ["lohn", "einsatzleiter"]) {
      await setzen(db, "state:akten", { eintraege: [{ ...AKTEN().eintraege[0], schluessel: ["a:a-78", "n:alte baustelle"] }] });
      nein(await aendern(db, wer, "state:akten", mit((e) => ({ ...e, schluessel: ["n:alte baustelle"] }))), `${wer} · Schlüssel weg`);
      nein(await aendern(db, wer, "state:akten", mit((e) => ({ ...e, schluessel: [...e.schluessel, "a:a-79"], baustelle: "Neu" }))), `${wer} · wachsen + Titel`);
      nein(await aendern(db, wer, "state:akten", mit((e) => ({ ...e, kunde: "Anderer" }))), `${wer} · Kunde`);
      nein(await aendern(db, wer, "state:akten", mit((e) => ({ ...e, schluessel: [...e.schluessel, "a:a-79"], ausgegangen: true }))), `${wer} · wachsen + ausgegangen`);
    }
    // qm hat akte nicht mehr : auch das Wachsen bleibt ihm verwehrt
    await frisch(db);
    nein(await aendern(db, "qm", "state:akten", mit((e) => ({ ...e, schluessel: [...e.schluessel, "a:a-79"] }))), "qm · wachsen");
  });

  it("rejouable : ein zweites Einspielen ändert keine Zeile", async () => {
    const zahl = async () => (await db.query(`select (select count(*) from public.app_state_teilrecht)::int t,
      (select count(*) from public.app_state_schreibmatrix)::int m, (select count(*) from public.app_state_bereich_standard)::int s`)).rows[0];
    const vorher = await zahl();
    await db.exec(__anwenden(() => fs.readFileSync(`supabase/migrations/${MIG}`, "utf8")));
    expect(await zahl()).toEqual(vorher);
  });

  it("Matrix = Code : die Pforte juge akte, die Ableitung trägt die beiden Paare", () => {
    const paare = PAARE;
    expect(paare).toEqual(expect.arrayContaining(["state:akten|akte", "state:dokumentationen|akte"]));
  });
});

describe("r35 · ohne die Migration : heute rot", () => {
  let alt;
  beforeAll(async () => { alt = await baseAufbauen({ ohne: [MIG] }); await profileAnlegen(alt, 30); }, 300000);
  afterAll(async () => { if (alt) await alt.close(); });
  it("lnb wird beim Anlegen abgelehnt", async () => {
    await frisch(alt);
    nein(await anlegen(alt, "lnb"), "lnb");
  });
});

describe("#11 · ohne 20261029170200 : das Wachsen ist heute rot", () => {
  let alt;
  beforeAll(async () => { alt = await baseAufbauen({ ohne: ["20261029170200_r35_akte_gruppe_waechst.sql"] }); await profileAnlegen(alt, 50); }, 300000);
  afterAll(async () => { if (alt) await alt.close(); });
  it("einsatzleiter erweitert eine bestehende Akte : abgelehnt", async () => {
    await frisch(alt);
    const k = akteKonsolidieren(aktenRegisterAus(AKTEN(), DOK()), { gruppe: { baustelle: "Alte Baustelle", anrs: ["A-78"] }, jetzt: JETZT });
    nein(await aendern(alt, "einsatzleiter", "state:akten", () => aktenRegisterZurueck(k.register, null).akten), "einsatzleiter · ohne #11");
  });
});
