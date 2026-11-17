// ============================================================
//  R3.2 « RLS-Felder » (28.10.2026) — migration 20261028020400 : app:stammdaten.
//  BANC D'ÉGALITÉ : chaque écran qui écrit le blob (fiche Mitarbeiter, Austritt,
//  Startadressen, Stundenlöhne/Konditionen, FuelSec/Budget, Funktionen,
//  Sperrregel, Schreibrechte, PARAMETER/PSA/Social), profil par profil.
//  E1 : lohn et kraftstoff OUVERTS à leur part (la clé s'ouvre pour eux) ;
//  E2 : schreibrechte, dispoPin, email FERMÉS. Le reste comme aujourd'hui.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { setzen, lesen, upsert, aendern } from "./_ma-schreiben.js";
import { r32Base, PROFILE, ok, abgewiesen } from "./_r32.js";

const MIGRATION = "20261028020400_r32_feldprojektion_stammdaten.sql";
const SD = () => ({
  firma: "Josan", schreibrechte: {}, dispoPin: "1234", chefTel: "0170", psa: { SiPo: { weste: true } }, kunden: ["Kunde A"],
  baustellenAdr: { "Baustelle A": "Weg 1" },
  mitarbeiter: [
    { id: "anna-a", name: "Anna  Arndt", email: "anna@test", tel: "1", start: "Mainz", vertrag: "vollzeit", steuerklasse: "1", funktionen: ["SiPo"] },
    { id: "bert-b", name: "Bert Brandt", email: "bert@test", tel: "2", start: "Bingen", vertrag: "minijob", steuerklasse: "5", funktionen: [] },
  ],
  austritte: {}, funktionen: ["SiPo", "Sakra"], vertragStunden: 40, pausenregel: { ab6h: 30 }, absenzRegeln: {}, nachweisSaetze: {},
  verbrauch: 8, verbrauchBus: 10, preis: 2, fuelBudget: 500, loehne: { "anna-a": 15 },
});
const ma = (s, id, f) => ({ ...s, mitarbeiter: s.mitarbeiter.map((m) => (m.id === id ? f(m) : m)) });
const G = {
  maTel: (s) => ma(s, "bert-b", (m) => ({ ...m, tel: "99" })),
  maAdd: (s) => ({ ...s, mitarbeiter: [...s.mitarbeiter, { id: "cora-c", name: "Cora Clausen", start: "Worms", tel: "3" }] }),
  maDel: (s) => ({ ...s, mitarbeiter: s.mitarbeiter.filter((m) => m.id !== "bert-b"), austritte: { "bert-b": { name: "Bert Brandt", datum: "2026-10-28" } } }),
  startadresse: (s) => ma(s, "anna-a", (m) => ({ ...m, start: "Alzey" })),
  maEmail: (s) => ma(s, "bert-b", (m) => ({ ...m, email: "anna@test" })),
  vertrag: (s) => ({ ...ma(s, "anna-a", (m) => ({ ...m, vertrag: "teilzeit", steuerklasse: "3" })), vertragStunden: 38 }),
  konditionen: (s) => ({ ...s, pausenregel: { ab6h: 45 }, absenzRegeln: { krank: "100%" }, nachweisSaetze: { a: 1 } }),
  fuelParameter: (s) => ({ ...s, verbrauch: 9, verbrauchBus: 12, preis: 2.1 }),
  fuelBudget: (s) => ({ ...s, fuelBudget: 800 }),
  funktionenKatalog: (s) => ({ ...s, funktionen: [...s.funktionen, "Bahnerder"] }),
  maFunktionen: (s) => ma(s, "bert-b", (m) => ({ ...m, funktionen: ["Sakra"] })),
  psa: (s) => ({ ...s, psa: { SiPo: { weste: false } }, chefTel: "0171" }),
  kunde: (s) => ({ ...s, kunden: [...s.kunden, "Kunde B"] }),
  schreibrechte: (s) => ({ ...s, schreibrechte: { plan: ["einsatzleiter", "teamleiter"] } }),
  dispoPin: (s) => ({ ...s, dispoPin: "0000" }),
  loehne: (s) => ({ ...s, loehne: { "anna-a": 99 } }),
  baustellenAdr: (s) => ({ ...s, baustellenAdr: { ...s.baustellenAdr, "Baustelle A": "Weg 9, 67346 Speyer" } }),   // K1 30.10.2026 (20261031146100)
  zurueck: (s) => s,
};
//  r35 (28.10.2026, Inhaber, Option A) : schreiben.stammdaten_import (master, chefin, teamleiter)
//  ouvre la clé et les groupes stamm / mitarbeiter, comme plan et verwaltung — le Teamleiter
//  garde l'import. L'e-mail reste à la Verwaltung (20261029181000) : identité du compte.
const PLAN_VW = ["master", "chefin", "einsatzleiter", "verwaltung", "teamleiter"];
const HALTEN = {
  maTel: PLAN_VW, maAdd: PLAN_VW, maDel: PLAN_VW, startadresse: PLAN_VW, psa: PLAN_VW, kunde: PLAN_VW,
  maEmail: ["master", "chefin", "verwaltung"],                       // E2 + r35 (28.10, Koordination) : mitarbeiter.write ET schreiben.verwaltung — le Teamleiter (import) non
  vertrag: ["master", "chefin", "lohn"], konditionen: ["master", "chefin", "lohn"],   // E1 : lohn.write
  fuelParameter: ["master", "chefin", "kraftstoff"], fuelBudget: ["master", "chefin", "kraftstoff"],
  funktionenKatalog: ["master", "chefin", "verwaltung"], maFunktionen: ["master", "chefin", "verwaltung"],
  schreibrechte: ["master"], dispoPin: ["master", "chefin"], loehne: ["master", "chefin"],   // P019-F7 (11.11.2026) : `rechte.write` = Administrator seul (Inhaber 27.10, 20261028030100 ④) — le seed ne le redonne plus à la Geschäftsführung, la garde (20261028030000:1442) la refuse comme en production
  baustellenAdr: [...PLAN_VW, "unterkunft"],   // K1 30.10.2026 : groupe baustellen_adresse = Bereiche de stamm + baustellen.adresse_bearbeiten
  zurueck: [...PLAN_VW, "lohn", "kraftstoff", "unterkunft"],   // K1 30.10.2026 : la clé s'ouvre aussi à unterkunft (sa part) ; une écriture identique n'écrit rien
};

let db;
beforeAll(async () => { db = await r32Base(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("app:stammdaten — chaque écran, chaque profil", () => {
  for (const [geste, halten] of Object.entries(HALTEN)) {
    for (const p of PROFILE) {
      const soll = halten.includes(p);
      it(`${p} · ${geste} → ${soll ? "passe" : "refusé"}`, async () => {
        await setzen(db, "app:stammdaten", SD());
        const r = await aendern(db, p, "app:stammdaten", G[geste]);
        // P019-F7 (11.11.2026) : le Teamleiter n'a plus `rechte.write` du seed — la garde le refuse
        // (42501) comme en production, comme tout autre profil ; RIEN n'est écrit (cas général ci-dessous).
        if (!soll && ["teamleiter", "chefin"].includes(p) && geste === "schreibrechte") expect(r.code, `${p} : ${r.message}`).toBe("42501");
        if (!soll) { abgewiesen(r, p); expect((await lesen(db, "app:stammdaten")).value).toEqual(SD()); return; }
        ok(r, p);
        expect((await lesen(db, "app:stammdaten")).value).toEqual(G[geste](SD()));
      });
    }
  }
});

describe("la projection : la part tenue passe, le reste garde la base", () => {
  it("la Lohnbuchhaltung change le contrat d'un instantané périmé : le contrat passe, la fiche (tel) de la base reste", async () => {
    await setzen(db, "app:stammdaten", G.maTel(SD()));
    ok(await aendern(db, "lohn", "app:stammdaten", () => G.vertrag(SD())), "lohn");
    expect((await lesen(db, "app:stammdaten")).value).toEqual(G.vertrag(G.maTel(SD())));
  });
  it("l'Einsatzleiter ajoute un Mitarbeiter AVEC e-mail : la fiche passe, l'e-mail (E2) non", async () => {
    await setzen(db, "app:stammdaten", SD());
    ok(await aendern(db, "einsatzleiter", "app:stammdaten",
      (s) => ({ ...s, mitarbeiter: [...s.mitarbeiter, { id: "cora-c", name: "Cora", email: "cora@test", vertrag: "x" }] })), "einsatzleiter");
    expect((await lesen(db, "app:stammdaten")).value.mitarbeiter[2]).toEqual({ id: "cora-c", name: "Cora" });
  });
  it("normSd : l'Einsatzleiter change un tel, l'écriture remet un défaut kraftstoff absent — le tel passe, le défaut non", async () => {
    const ohneBus = () => { const s = SD(); delete s.verbrauchBus; return s; };
    await setzen(db, "app:stammdaten", ohneBus());
    ok(await aendern(db, "einsatzleiter", "app:stammdaten", (s) => G.maTel({ ...s, verbrauchBus: 10 })), "einsatzleiter");
    expect((await lesen(db, "app:stammdaten")).value).toEqual(G.maTel(ohneBus()));
    // une écriture qui ne fait QUE compléter : rien n'est écrit, le geste passe
    ok(await aendern(db, "einsatzleiter", "app:stammdaten", (s) => ({ ...s, verbrauchBus: 10 })), "einsatzleiter");
    expect((await lesen(db, "app:stammdaten")).value).toEqual(G.maTel(ohneBus()));
  });
  it("les Mitarbeiter s'apparient par id : un tri alphabétique ne change rien", async () => {
    await setzen(db, "app:stammdaten", SD());
    ok(await aendern(db, "kraftstoff", "app:stammdaten", (s) => G.fuelBudget({ ...s, mitarbeiter: [...s.mitarbeiter].reverse() })), "kraftstoff");
    const v = (await lesen(db, "app:stammdaten")).value;
    expect(v.fuelBudget).toBe(800);
    expect(v.mitarbeiter.map((m) => m.id).sort()).toEqual(["anna-a", "bert-b"]);
  });
  it("le Mitarbeiter change SON téléphone (trg_15), pas celui d'un autre ni son contrat", async () => {
    await setzen(db, "app:stammdaten", SD());
    ok(await aendern(db, "anna", "app:stammdaten", (s) => ma(s, "anna-a", (m) => ({ ...m, tel: "7" }))), "anna");
    abgewiesen(await aendern(db, "anna", "app:stammdaten", (s) => ma(s, "bert-b", (m) => ({ ...m, tel: "7" }))), "anna");
    abgewiesen(await aendern(db, "anna", "app:stammdaten", (s) => ma(s, "anna-a", (m) => ({ ...m, vertrag: "x" }))), "anna");
  });
  it("Ganz-Ersetzen : la Lohnbuchhaltung n'efface que SA part, le Teamleiter rien ; la Geschäftsführung est refusée (Schreibrechte), l'Administrator remplace", async () => {
    await setzen(db, "app:stammdaten", SD());
    ok(await upsert(db, "lohn", "app:stammdaten", { firma: "X" }), "lohn");
    const rest = { ...SD() }; for (const k of ["vertragStunden", "pausenregel", "absenzRegeln", "nachweisSaetze"]) delete rest[k];
    expect((await lesen(db, "app:stammdaten")).value).toEqual(rest);
    await setzen(db, "app:stammdaten", SD());
    // r35 (28.10, Inhaber) : le Teamleiter (stammdaten_import) efface ce qu'il tient — stamm,
    // mitarbeiter —, rien de ce qu'il ne tient pas (lohn, kraftstoff, funktionen, config).
    ok(await upsert(db, "teamleiter", "app:stammdaten", { firma: "X" }), "teamleiter");
    const tl = (await lesen(db, "app:stammdaten")).value;
    for (const f of ["vertragStunden", "pausenregel", "verbrauch", "fuelBudget", "funktionen", "schreibrechte", "dispoPin", "loehne"]) expect(tl[f], f).toEqual(SD()[f]);
    await setzen(db, "app:stammdaten", SD());
    // P019-F7 (11.11.2026) : la Geschäftsführung n'efface pas les Schreibrechte (Administrator seul) — rien n'est écrit ; l'Administrator, lui, remplace tout.
    abgewiesen(await upsert(db, "chefin", "app:stammdaten", { firma: "Y" }), "chefin");
    expect((await lesen(db, "app:stammdaten")).value).toEqual(SD());
    ok(await upsert(db, "master", "app:stammdaten", { firma: "Y" }), "master");
    expect((await lesen(db, "app:stammdaten")).value).toEqual({ firma: "Y" });
  });
});

describe("sans compte (service, scripts du Deploy-Agent) : la ligne entière, rien ne se perd (020700)", () => {
  // 27.10.2026 : trg_17 se tait sans session — claims vides (migration, psql) ou service_role.
  const GANZ = (s) => ({ ...G.dispoPin(G.maEmail(G.vertrag(G.fuelBudget(s)))), loehne: { "anna-a": 20 } });
  for (const [art, claims] of [["sans claims", ""], ["service_role", JSON.stringify({ role: "service_role" })]]) {
    it(`${art} : upsert de la valeur entière, chaque champ arrive`, async () => {
      await setzen(db, "app:stammdaten", SD());
      await db.query("select set_config('request.jwt.claims', $1, false)", [claims]);
      try {
        await db.query(`insert into public.app_state (key, value) values ('app:stammdaten', $1)
                        on conflict (key) do update set value = excluded.value`, [JSON.stringify(GANZ(SD()))]);
      } finally { await db.query("select set_config('request.jwt.claims', '', false)"); }
      expect((await lesen(db, "app:stammdaten")).value).toEqual(GANZ(SD()));
    });
  }
});

describe("ROUGE sans la migration", () => {
  it("sans 20261028020400 : l'Einsatzleiter change l'e-mail ; la Lohnbuchhaltung, refusée sur la clé, ne pose pas le contrat", async () => {
    // 020700 (la porte eigen suit app_state_feld_oeffnet) s'appuie sur 020400 : elle part avec.
    const roh = await r32Base({ ohne: [MIGRATION, "20261028020700_r32_feldprojektion_eigen.sql"] });
    try {
      await setzen(roh, "app:stammdaten", SD());
      ok(await aendern(roh, "einsatzleiter", "app:stammdaten", G.maEmail), "einsatzleiter");
      abgewiesen(await aendern(roh, "lohn", "app:stammdaten", G.vertrag), "lohn");
    } finally { await roh.close(); }
  }, 300000);
});
