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
import { baseAufbauen, setzen, lesen, upsert, aendern as restAendern, eigenAendern, U } from "./_ma-schreiben.js";

// 27.10.2026 (W4 RLS-Lesen 040780) — state:fuelreq n'est plus lisible en entier
// que par le Leitstand et la paie : le client des autres profils lit et écrit
// par la RPC de part (la ligne cachée, l'update REST touche 0 ligne).
const aendern = async (db, wer, key, fn) => {
  const r = await restAendern(db, wer, key, fn);
  return r.code === "0ROWS" ? eigenAendern(db, wer, key, fn) : r;
};

const MIGRATION_2 = "20261027050000_w4_rls_schreiben_teilrechte.sql";
const PROFILE = ["master", "chefin", "kraftstoff", "lohn", "lnb", "einsatzleiter", "teamleiter", "fuhrpark", "verwaltung", "qm", "statistiker", "projektmanager"];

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

// 2b — les autres clés partagées : [clé, valeur initiale, profil, geste, attendu]
const NK = () => [{ id: "NK-1", titel: "Kabel", bewertung: null, ursache: null, abschluss: null, massnahmen: [],
  erklaerungen: [{ id: "NK-1-E01", name: "Anna Arndt", maId: "anna-a", frage: "Warum?", antwort: null }] }];
const ZWEI_B = [
  // dokumentationen
  ["state:dokumentationen", () => ({ eintraege: [{ id: "D-1-v1" }], zaehler: { "2026|LN": 1, "akte|P1": 1 } }), "lohn",
    (v) => ({ eintraege: [...v.eintraege, { id: "D-2-v1" }], zaehler: { ...v.zaehler, "2026|LN": 2 } }), true],
  ["state:dokumentationen", null, "lohn", (v) => ({ ...v, eintraege: [] }), false],
  // 27.10.2026 R35 (Koordinator, Variante 1 · 20261029170100) : lohn porte `akte` — le compteur akte|* est le sien ;
  // le même geste reste refusé à qm, qui ne porte ni akte ni projekte (même force).
  ["state:dokumentationen", null, "lohn", (v) => ({ ...v, zaehler: { ...v.zaehler, "akte|P1": 9 } }), true],
  ["state:dokumentationen", null, "qm", (v) => ({ ...v, zaehler: { ...v.zaehler, "akte|P1": 9 } }), false],
  ["state:dokumentationen", null, "projektmanager", (v) => ({ ...v, zaehler: { ...v.zaehler, "akte|P1": 2 } }), true],
  // le Projektmanager est aussi du domaine dokumentation : archiver lui est ouvert, retirer non
  ["state:dokumentationen", null, "projektmanager", (v) => ({ ...v, eintraege: [...v.eintraege, { id: "X" }] }), true],
  ["state:dokumentationen", null, "projektmanager", (v) => ({ ...v, eintraege: [] }), false],
  // lnklaerung
  ["state:lnklaerung", () => [{ id: "k1", ref: { weekTag: "KW43", bi: 2, tag: 1 }, status: "offen" }], "teamleiter",
    (l) => l.map((k) => ({ ...k, antwort: "erledigt", antwortVon: "TL", antwortTs: "t", status: "beantwortet" })), true],
  ["state:lnklaerung", null, "teamleiter", (l) => l.map((k) => ({ ...k, status: "abgeschlossen" })), false],
  ["state:lnklaerung", null, "teamleiter", () => [], false],
  ["state:lnklaerung", null, "lnb", (l) => [...l, { id: "k2", status: "offen" }], true],
  ["state:lnklaerung", null, "einsatzleiter", (l) => l.map((k) => ({ ...k, ref: { ...k.ref, bi: 1 } })), true],
  ["state:lnklaerung", null, "einsatzleiter", () => [], true],
  // nichtkonformitaeten
  ["state:nichtkonformitaeten", NK, "fuhrpark", (l) => [...l, { id: "NK-2", titel: "Panne" }], true],
  ["state:nichtkonformitaeten", null, "fuhrpark", (l) => l.map((n) => ({ ...n, bewertung: "gering" })), false],
  ["state:nichtkonformitaeten", null, "fuhrpark", () => [], false],
  ["state:nichtkonformitaeten", null, "qm", (l) => l.map((n) => ({ ...n, bewertung: "gering", ursache: "x" })), true],
  ["state:nichtkonformitaeten", null, "einsatzleiter", (l) => l.map((n) => ({ ...n, sofortmassnahme: "getauscht" })), true],
  ["state:nichtkonformitaeten", null, "einsatzleiter", (l) => l.map((n) => ({ ...n, abschluss: { am: "t" } })), false],
  ["state:nichtkonformitaeten", null, "teamleiter", (l) => l.map((n) => ({ ...n, abschluss: { am: "t" } })), true],
  ["state:nichtkonformitaeten", null, "chefin", () => [], true],
  // statistik
  ["state:statistik", () => ({ zuordnungen: { k1: { baustelle: "A" }, k2: { baustelle: "B" } }, eigeneKosten: [{ id: "e1", baustelle: "A", betrag: 10 }], einstellungen: { satz: 1 } }),
    "verwaltung", (v) => { delete v.zuordnungen.k1; return v; }, true],
  // la part suit le DOMAINE : kosten.write (permission de table) n'élargit pas la Verwaltung
  ["state:statistik", null, "verwaltung", (v) => ({ ...v, zuordnungen: {} }), false],
  ["state:statistik", null, "verwaltung", (v) => ({ ...v, einstellungen: { satz: 9 } }), false],
  ["state:statistik", null, "einsatzleiter", (v) => ({ ...v, einstellungen: { satz: 9 } }), false],
  ["state:statistik", null, "statistiker", (v) => ({ ...v, einstellungen: { satz: 9 }, zuordnungen: {} }), true],
  ["state:statistik", null, "einsatzleiter", (v) => { delete v.zuordnungen.k1; return { ...v, eigeneKosten: [] }; }, true],
  ["state:statistik", null, "einsatzleiter", (v) => ({ ...v, eigeneKosten: [{ id: "e1", baustelle: "A", betrag: 999 }] }), false],
  // warueck
  ["state:warueck", () => [{ id: "w1", tag: "KW43", st: "offen" }], "einsatzleiter", (l) => l.map((w) => ({ ...w, st: "validiert" })), true],
  ["state:warueck", null, "teamleiter", (l) => l.map((w) => ({ ...w, st: "validiert" })), "matrix"],
  ["state:lnklaerung", null, "teamleiter", () => [], false],
];

describe("2b — dokumentationen, lnklaerung, nichtkonformitaeten, statistik, warueck", () => {
  let start = {};
  for (const [key, init, wer, geste, erwartet] of ZWEI_B) {
    if (init) start[key] = init;
    const anfang = start[key];
    it(`${key} · ${wer} → ${erwartet ? "passe" : "refusé"}`, async () => {
      await setzen(db, key, anfang());
      const r = await aendern(db, wer, key, geste);
      if (erwartet === "matrix") expect(r.ok, "la matrice refuse déjà").toBe(false);
      else if (erwartet) ok(r, wer); else nein(r, wer);
    });
  }
  it("le droit de domaine schreiben.<bereich> (Rechte-Einheit) tient la part, sans profil Dispo", async () => {
    const id = "00000000-0000-4000-8000-0000000b4b98";
    U.recht = id;
    await db.query("insert into auth.users (id, email) values ($1, 'recht@test')", [id]);
    await db.query("insert into public.profiles (id, email, role, drole, rolle) values ($1, 'recht@test', 'disposition', null, 'unterkunft')", [id]);
    await db.query("insert into public.role_permissions (rolle, permission) values ('unterkunft', 'schreiben.lohn_abzuege') on conflict do nothing");
    try {
      await setzen(db, "state:fuelreq", FUEL());
      ok(await aendern(db, "recht", "state:fuelreq", G.lohnabzugBestaetigen), "recht");
      nein(await aendern(db, "recht", "state:fuelreq", G.geldAendern), "recht");
    } finally {
      await db.query("delete from public.role_permissions where rolle = 'unterkunft' and permission = 'schreiben.lohn_abzuege'");
    }
  });
  it("un compte sans profil Dispo ni permission tenante : la base se tait (comme la matrice)", async () => {
    const id = "00000000-0000-4000-8000-0000000b4b99";
    U.ohne = id;
    await db.query("insert into auth.users (id, email) values ($1, 'ohne@test')", [id]);
    await db.query("insert into public.profiles (id, email, role, drole, rolle) values ($1, 'ohne@test', 'disposition', null, 'unterkunft')", [id]);
    await setzen(db, "state:warueck", [{ id: "w1" }]);
    ok(await aendern(db, "ohne", "state:warueck", (l) => [...l, { id: "w2" }]), "ohne");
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
      expect((await aendern(roh, "fuhrpark_roh", "state:fuelreq", () => ({ anfragen: [] }))).ok).toBe(true);
    } finally { await roh.close(); }
  }, 300000);
});
