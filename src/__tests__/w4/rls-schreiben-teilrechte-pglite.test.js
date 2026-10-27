// ============================================================
//  W4 « RLS-Schreiben » phase 2 (27.10.2026) — migration 20261027050000.
//  Chaque domaine n'écrit que SA part de state:fuelreq et de
//  state:tankbelegzuordnung. BANC D'ÉGALITÉ : pour chaque profil Dispo, les
//  gestes réels de ses portes (kraftstoff/repository.js,
//  ln/managementRepository.js, Postfach, cascade de Baustelle) passent comme
//  avant ; hors de sa part, et le « Ganz-Ersetzen », refusés (42501).
//  Puis : le levier, et le banc ROUGE sans la migration.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { baseAufbauen, setzen, lesen, upsert, aendern, U } from "./_ma-schreiben.js";

const MIGRATION_2 = "20261027050000_w4_rls_schreiben_teilrechte.sql";
const PROFILE = ["master", "chefin", "kraftstoff", "lohn", "lnb", "einsatzleiter", "teamleiter", "fuhrpark", "verwaltung"];

let db;
const ok = (r, wer) => expect(r, `${wer} : ${r.message}`).toMatchObject({ ok: true });
const nein = (r, wer) => { expect(r.ok, `${wer} hätte abgelehnt werden müssen`).toBe(false); expect(r.code).toBe("42501"); };

const FUEL = () => ({
  anfragen: [{ id: "an-a", maId: "anna-a", status: "angenommen", schichtInfo: { baustelle: "Baustelle A" } }],
  transaktionen: [{ id: "tx-a", anfrageId: "an-a", betrag: 50 }],
  belege: [{ id: "bl-a", transaktionId: "tx-a", status: "eingereicht", dateiId: "f1", baustellen: ["Baustelle A"] },
           { id: "bl-d", direkt: true, quelle: "postfach", transaktionId: null, dateiId: "f2" }],
  bewegungen: [{ id: "bw-1", maId: "anna-a", betrag: -5, grund: "tankbeleg_differenz" }],
  konten: { "anna-a": { aufrechnungFreigeschaltet: false } },
  chats: [], rueckzahlungen: [], belegverluste: [],
  lohnabzuege: [{ id: "la-1", maId: "anna-a", betrag: 5, status: "vorgeschlagen" }],
});
const TBZ = () => ({ "bl-a": { baustelleKey: "KW43|0", von: "Anna" }, "bl-d": { ziele: [{ baustelleKey: "KW43|1" }], modus: "anr" } });

async function frisch() { await setzen(db, "state:fuelreq", FUEL()); await setzen(db, "state:tankbelegzuordnung", TBZ()); }

// les gestes, tels que les portes les écrivent ({...S, X} sur la valeur fraîche)
const G = {
  annehmen: (s) => ({ ...s, anfragen: s.anfragen.map((a) => ({ ...a, betragFreigegeben: 50 })),
    transaktionen: [...s.transaktionen, { id: "tx-n", anfrageId: "an-a", betrag: 30 }] }),
  lohnabzugBestaetigen: (s) => ({ ...s, lohnabzuege: s.lohnabzuege.map((l) => ({ ...l, status: "bestaetigt", monat: "2026-10", ausgleichId: "bw-2" })),
    bewegungen: [...s.bewegungen, { id: "bw-2", maId: "anna-a", betrag: 5, grund: "lohnabzug" }] }),
  direktAnlegen: (s) => ({ ...s, belege: [...s.belege, { id: "bl-n", direkt: true, quelle: "postfach", transaktionId: null }] }),
  direktLoeschen: (s) => ({ ...s, belege: s.belege.map((b) => (b.id === "bl-d" ? { ...b, geloescht: true, deletedAt: "t", geloeschtVon: "x" } : b)) }),
  dateiLoeschen: (s) => ({ ...s, belege: s.belege.map((b) => (b.id === "bl-a" ? { ...b, dateiId: null, dateiGeloescht: true } : b)) }),
  kaskade: (s) => ({ ...s, anfragen: [], belege: s.belege.filter((b) => b.id !== "bl-a") }),
  // hors part
  geldAendern: (s) => ({ ...s, transaktionen: s.transaktionen.map((t) => ({ ...t, betrag: 999 })) }),
  bewegungLoeschen: (s) => ({ ...s, bewegungen: [] }),
};
const T = {
  zuordnen: (z) => ({ ...z, "bl-a": { baustelleKey: "KW43|1", von: "LN-Management" } }),
  aufheben: (z) => { delete z["bl-d"]; return z; },
  kaskade: (z) => { delete z["bl-a"]; return { ...z, "bl-d": { ...z["bl-d"] } }; },
  zweiAufEinmal: (z) => ({ "bl-a": { baustelleKey: "KW43|9" }, "bl-d": { baustelleKey: "KW43|9" } }),
};

beforeAll(async () => {
  db = await baseAufbauen();
  let i = 10;
  for (const d of PROFILE) {
    const id = `00000000-0000-4000-8000-0000000b4b${i++}`;
    U[d] = id;
    await db.query("insert into auth.users (id, email) values ($1, $2)", [id, `${d}@test`]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', $3)", [id, `${d}@test`, d]);
  }
}, 300000);
afterAll(async () => { if (db) await db.close(); });

// [profil, geste, attendu] — l'attendu vient de la porte : domaine du geste
// (torWache) ∈ domaines du profil (roles.js SCHREIB_BEREICHE).
const FUEL_FAELLE = [
  ["kraftstoff", "annehmen", true], ["chefin", "annehmen", true], ["master", "geldAendern", true],
  ["lohn", "lohnabzugBestaetigen", true], ["lohn", "direktAnlegen", true],
  ["lohn", "annehmen", false], ["lohn", "geldAendern", false],
  ["fuhrpark", "direktAnlegen", true], ["fuhrpark", "direktLoeschen", true], ["fuhrpark", "dateiLoeschen", true],
  ["fuhrpark", "lohnabzugBestaetigen", false], ["fuhrpark", "bewegungLoeschen", false],
  ["verwaltung", "direktAnlegen", true], ["verwaltung", "annehmen", false],
  ["teamleiter", "dateiLoeschen", true], ["teamleiter", "geldAendern", false],
  ["lnb", "dateiLoeschen", true], ["lnb", "annehmen", false],
  ["einsatzleiter", "kaskade", true], ["einsatzleiter", "direktAnlegen", true],
  ["einsatzleiter", "bewegungLoeschen", false], ["einsatzleiter", "geldAendern", false],
];
const TBZ_FAELLE = [
  ["kraftstoff", "zweiAufEinmal", true], ["master", "zweiAufEinmal", true],
  ["lnb", "zuordnen", true], ["lnb", "zweiAufEinmal", false],
  ["fuhrpark", "zuordnen", true], ["fuhrpark", "aufheben", true], ["fuhrpark", "zweiAufEinmal", false],
  ["lohn", "aufheben", true], ["verwaltung", "zweiAufEinmal", false],
  ["einsatzleiter", "kaskade", true], ["einsatzleiter", "zweiAufEinmal", false],
];

describe("state:fuelreq — chaque domaine, sa part", () => {
  for (const [wer, geste, erwartet] of FUEL_FAELLE) {
    it(`${wer} · ${geste} → ${erwartet ? "passe" : "refusé"}`, async () => {
      await frisch();
      const r = await aendern(db, wer, "state:fuelreq", G[geste]);
      if (erwartet) ok(r, wer); else nein(r, wer);
    });
  }
  it("Ganz-Ersetzen : refusé à tous sauf au Kraftstoff-Management", async () => {
    for (const wer of ["lohn", "fuhrpark", "teamleiter", "lnb", "einsatzleiter", "verwaltung"]) {
      await frisch();
      nein(await upsert(db, wer, "state:fuelreq", { anfragen: [] }), wer);
    }
    await frisch();
    ok(await upsert(db, "kraftstoff", "state:fuelreq", FUEL()), "kraftstoff");
  });
});

describe("state:tankbelegzuordnung — une attribution par geste", () => {
  for (const [wer, geste, erwartet] of TBZ_FAELLE) {
    it(`${wer} · ${geste} → ${erwartet ? "passe" : "refusé"}`, async () => {
      await frisch();
      const r = await aendern(db, wer, "state:tankbelegzuordnung", T[geste]);
      if (erwartet) ok(r, wer); else nein(r, wer);
    });
  }
  it("Ganz-Ersetzen par le Postfach : refusé ; la carte reste", async () => {
    await frisch();
    nein(await upsert(db, "fuhrpark", "state:tankbelegzuordnung", {}), "fuhrpark");
    expect(Object.keys((await lesen(db, "state:tankbelegzuordnung")).value).sort()).toEqual(["bl-a", "bl-d"]);
  });
});

describe("ce que la phase 2 ne touche pas", () => {
  it("le Mitarbeiter reste jugé par trg_15 (son Beleg passe)", async () => {
    await frisch();
    ok(await aendern(db, "anna", "state:tankbelegzuordnung", (z) => ({ ...z, "bl-a": { ziele: [{ baustelleKey: "KW43|0" }], modus: "manuell" } })), "anna");
  });
  it("une écriture hors session (service, semis) passe", async () => {
    await setzen(db, "state:fuelreq", {});
    expect((await lesen(db, "state:fuelreq")).value).toEqual({});
  });
  it("le levier éteint la phase 2", async () => {
    await frisch();
    await db.query("update public.app_state_ma_schalter set teil_scharf = false");
    ok(await upsert(db, "fuhrpark", "state:tankbelegzuordnung", {}), "fuhrpark");
    await db.query("update public.app_state_ma_schalter set teil_scharf = true");
  });
});

describe("ROUGE sans la migration", () => {
  it("le Postfach (fuhrpark) remplace l'argent du carburant", async () => {
    const roh = await baseAufbauen({ ohne: [MIGRATION_2] });
    try {
      const id = "00000000-0000-4000-8000-0000000b4c99";
      U.fuhrpark_roh = id;
      await roh.query("insert into auth.users (id, email) values ($1, 'fr@test')", [id]);
      await roh.query("insert into public.profiles (id, email, role, drole) values ($1, 'fr@test', 'disposition', 'fuhrpark')", [id]);
      await setzen(roh, "state:fuelreq", FUEL());
      expect((await upsert(roh, "fuhrpark_roh", "state:fuelreq", { anfragen: [] })).ok).toBe(true);
    } finally { await roh.close(); }
  }, 300000);
});
