// ============================================================
//  28.10.2026 · EXT-15 — migration 20261030150000 : BÜRO-PERSONAL AUCH FÜR LOHN
//  (ordre le propriétaire 28.10 « oui, même au lohn » ; Koordinator PR #25 09:44Z).
//
//  Rot ohne die Migration (EXT15_OHNE=1 spielt sie nicht, die Erwartungen
//  bleiben dieselben) : lohn legt eine
//  Büro-Fiche an, ändert sie, stellt einen Baustellen-MA auf Büro um.
//  Grün mit und ohne : lohn ändert Name/Eintritt einer Baustellen-Fiche ✗,
//  legt eine Baustellen-Fiche an ✗ ; verwaltung/master/chefin (und die
//  plan-Profile) unverändert ; MA-Konto ✗.
//  16 Rollen : die 15 Dispo-Profile + ein MA-Konto (anna).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { setzen, lesen, aendern } from "../w4/_ma-schreiben.js";
import { r32Base, PROFILE, ok, abgewiesen } from "../w4/_r32.js";

const MIGRATION = "20261030150000_ext15_buero_personal_lohn.sql";
const OHNE = globalThis.process?.env?.EXT15_OHNE === "1";

const SD = () => ({
  firma: "Josan", schreibrechte: {},
  mitarbeiter: [
    { id: "anna-a", name: "Anna  Arndt", email: "anna@test", tel: "1", vertrag: "vollzeit" },
    { id: "bert-b", name: "Bert Brandt", email: "bert@test", tel: "2", eintritt: "2024-01-01" },
    { id: "olga-o", name: "Olga Office", einsatzbereich: "buero", einsatzbereichAb: "2026-10-01", eintritt: "2026-10-01", datevPersonalnr: "205" },
  ],
  austritte: {},
});
// 28.10.2026 (angepasst, Koordinator #25 11:12Z) : die DATEV-PNr. ist seit 20261030060000 (3.5) ein
// Lohn-Datum (nur lohn.write) — sie fliegt aus den gemeinsamen Gesten und wird im Block « PNr » unten geprüft.
const ma = (s, id, f) => ({ ...s, mitarbeiter: s.mitarbeiter.map((m) => (m.id === id ? f(m) : m)) });
const G = {
  bueroAnlegen: (s) => ({ ...s, mitarbeiter: [...s.mitarbeiter,
    { id: "erik-e", name: "Erik Empfang", start: "", tel: "", einsatzbereich: "buero", einsatzbereichAb: "2026-11-01", eintritt: "2026-11-01" }] }),
  baustelleAnlegen: (s) => ({ ...s, mitarbeiter: [...s.mitarbeiter, { id: "cora-c", name: "Cora Clausen", start: "Worms", tel: "3" }] }),
  bueroAendern: (s) => ma(s, "olga-o", (m) => ({ ...m, name: "Olga Office-Neu", austritt: "2026-12-31" })),
  umstellen: (s) => ma(s, "bert-b", (m) => ({ ...m, einsatzbereich: "buero", einsatzbereichAb: "2026-11-01" })),
  zurueckstellen: (s) => ma(s, "olga-o", (m) => ({ ...m, einsatzbereich: "baustelle", einsatzbereichAb: "2026-11-01" })),
  baustelleAendern: (s) => ma(s, "bert-b", (m) => ({ ...m, name: "Bert Neu", eintritt: "2025-01-01" })),
};
//  Die plan/verwaltung/stammdaten_import-Profile (20261028020400 + r35) halten die Gruppe
//  « mitarbeiter » — für sie ändert sich nichts.
const PLAN_VW = ["master", "chefin", "einsatzleiter", "verwaltung", "teamleiter"];
const MIT = [...PLAN_VW, "lohn"];
const HALTEN = {
  bueroAnlegen: MIT,
  baustelleAnlegen: PLAN_VW,
  bueroAendern: MIT,
  umstellen: MIT,
  zurueckstellen: MIT,
  baustelleAendern: PLAN_VW,
};

let db;
beforeAll(async () => { db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe(`app:stammdaten · Büro-Personal — 16 Rollen${OHNE ? " (OHNE Migration)" : ""}`, () => {
  for (const [geste, halten] of Object.entries(HALTEN)) {
    for (const p of [...PROFILE, "anna"]) {
      const soll = halten.includes(p);
      it(`${p} · ${geste} → ${soll ? "passe" : "refusé"}`, async () => {
        await setzen(db, "app:stammdaten", SD());
        const r = await aendern(db, p, "app:stammdaten", G[geste]);
        if (!soll) {
          // Abgewiesen ODER still auf die Basis projiziert (der Teamleiter-Fall von r35) : nie geschrieben.
          if (r.ok) expect((await lesen(db, "app:stammdaten")).value).toEqual(SD());
          else abgewiesen(r, p);
          expect((await lesen(db, "app:stammdaten")).value).toEqual(SD());
          return;
        }
        ok(r, p);
        expect((await lesen(db, "app:stammdaten")).value).toEqual(G[geste](SD()));
      });
    }
  }
});

describe("die Grenze für lohn : genau Büro, genau das Feld", () => {
  it("Umstellen UND Umbenennen in einer Schreibung : der Einsatzbereich passt, der Name der Baustellen-Fiche nicht", async () => {
    await setzen(db, "app:stammdaten", SD());
    await aendern(db, "lohn", "app:stammdaten", (s) => ma(G.umstellen(s), "bert-b", (m) => ({ ...m, name: "Bert Neu" })));
    const bert = (await lesen(db, "app:stammdaten")).value.mitarbeiter.find((m) => m.id === "bert-b");
    expect(bert).toMatchObject({ name: "Bert Brandt", einsatzbereich: "buero" });
  });
  it("lohn setzt keine E-Mail — weder an einer neuen noch an einer bestehenden Büro-Fiche (Konto-Bindung bleibt Verwaltung)", async () => {
    await setzen(db, "app:stammdaten", SD());
    await aendern(db, "lohn", "app:stammdaten", (s) => ({ ...s, mitarbeiter: [...s.mitarbeiter,
      { id: "erik-e", name: "Erik", einsatzbereich: "buero", email: "erik@test" }] }));
    const erik = (await lesen(db, "app:stammdaten")).value.mitarbeiter.find((m) => m.id === "erik-e");
    expect(erik).toEqual({ id: "erik-e", name: "Erik", einsatzbereich: "buero" });
    await setzen(db, "app:stammdaten", SD());
    const r = await aendern(db, "lohn", "app:stammdaten", (s) => ma(s, "olga-o", (m) => ({ ...m, email: "olga@test" })));
    if (!r.ok) abgewiesen(r, "lohn");
    expect((await lesen(db, "app:stammdaten")).value).toEqual(SD());
  });
  it("lohn setzt den Urlaubsanspruch einer Büro-Fiche — nicht den einer Baustellen-Fiche", async () => {
    await setzen(db, "app:stammdaten", SD());
    ok(await aendern(db, "lohn", "app:stammdaten", (s) => ma(s, "olga-o", (m) => ({ ...m, urlaubTage: 30 }))), "lohn");
    expect((await lesen(db, "app:stammdaten")).value.mitarbeiter.find((m) => m.id === "olga-o").urlaubTage).toBe(30);
    const r = await aendern(db, "lohn", "app:stammdaten", (s) => ma(s, "bert-b", (m) => ({ ...m, urlaubTage: 30 })));
    if (!r.ok) abgewiesen(r, "lohn");
    expect((await lesen(db, "app:stammdaten")).value.mitarbeiter.find((m) => m.id === "bert-b").urlaubTage).toBeUndefined();
  });
  it("lohn entfernt keine Fiche (das Austritt-Register bleibt bei der Stammdaten-Tür)", async () => {
    await setzen(db, "app:stammdaten", SD());
    await aendern(db, "lohn", "app:stammdaten", (s) => ({ ...s, mitarbeiter: s.mitarbeiter.filter((m) => m.id !== "olga-o") }));
    expect((await lesen(db, "app:stammdaten")).value.mitarbeiter.map((m) => m.id)).toContain("olga-o");
  });
  it("rejouierbar : die Migration ein zweites Mal — dieselbe Form", async () => {
    const vor = (await db.query("select form from public.app_state_feldprojektion where grundschluessel = 'app:stammdaten'")).rows[0].form;
    const { spielen } = await import("../bugs947/l15/_pglite-dekor.js");
    await spielen(db, MIGRATION);
    const nach = (await db.query("select form from public.app_state_feldprojektion where grundschluessel = 'app:stammdaten'")).rows[0].form;
    expect(nach).toEqual(vor);
    expect(JSON.stringify(nach)).toContain("\"p\":\"falls\"");
  });
});

// Koordinator PR #25 09:53Z : « die Sabotage in die Bank ». Jede Sabotage verändert
// die gespielte Form und zeigt, dass die Bank oben sie fängt ; danach zurück.
describe.skipIf(OHNE)("Sabotage — die Bank fängt sie", () => {
  const form = async () => (await db.query("select form from public.app_state_feldprojektion where grundschluessel = 'app:stammdaten'")).rows[0].form;
  const setzeForm = (f) => db.query("update public.app_state_feldprojektion set form = $1 where grundschluessel = 'app:stammdaten'", [JSON.stringify(f)]);
  const sabotiert = async (aendern_, fn) => {
    const echt = await form();
    try { await setzeForm(aendern_(structuredClone(echt))); await fn(); } finally { await setzeForm(echt); }
  };
  it("ohne den « falls »-Zweig : lohn kann eine Büro-Fiche NICHT mehr ändern → « lohn · bueroAendern » wäre rot", async () => {
    await sabotiert((f) => { f.teile.mitarbeiter.element = f.teile.mitarbeiter.element.andernfalls; return f; }, async () => {
      await setzen(db, "app:stammdaten", SD());
      const r = await aendern(db, "lohn", "app:stammdaten", G.bueroAendern);
      expect(r.ok && JSON.stringify((await lesen(db, "app:stammdaten")).value) === JSON.stringify(G.bueroAendern(SD()))).toBe(false);
    });
  });
  it("« auf: neu » statt « alt » : lohn benennt eine Baustellen-Fiche beim Umstellen um → « Umstellen UND Umbenennen » wäre rot", async () => {
    await sabotiert((f) => { f.teile.mitarbeiter.element.auf = "neu"; return f; }, async () => {
      await setzen(db, "app:stammdaten", SD());
      await aendern(db, "lohn", "app:stammdaten", (s) => ma(G.umstellen(s), "bert-b", (m) => ({ ...m, name: "Bert Neu" })));
      expect((await lesen(db, "app:stammdaten")).value.mitarbeiter.find((m) => m.id === "bert-b").name).toBe("Bert Neu");
    });
  });
  it("nach der Sabotage : die echte Form gilt wieder", async () => {
    await setzen(db, "app:stammdaten", SD());
    await aendern(db, "lohn", "app:stammdaten", (s) => ma(G.umstellen(s), "bert-b", (m) => ({ ...m, name: "Bert Neu" })));
    expect((await lesen(db, "app:stammdaten")).value.mitarbeiter.find((m) => m.id === "bert-b").name).toBe("Bert Brandt");
  });
});

describe("Bank 10 : das MA-Konto sieht keine fremde Büro-Fiche ; lohn legt die Fiche eines Dispo-Profils an", () => {
  it("anna (MA) liest app:stammdaten : Olga (Büro) fehlt, die eigene Fiche und Bert (Baustelle) sind da", async () => {
    await setzen(db, "app:stammdaten", SD());
    const { eigenLesen } = await import("../w4/_ma-schreiben.js");
    const v = (await eigenLesen(db, "anna", "app:stammdaten")).value;
    const ids = v.mitarbeiter.map((m) => m.id);
    expect(ids).toContain("anna-a");
    expect(ids).toContain("bert-b");   // eine Baustellen-Fiche bleibt ({id, name}, wie in E8)
    expect(ids).not.toContain("olga-o");
  });
  it("lohn legt die Fiche eines Dispo-Profils an (kontoId, Funktion, Telefon) — die E-Mail nicht", async () => {
    await setzen(db, "app:stammdaten", SD());
    ok(await aendern(db, "lohn", "app:stammdaten", (s) => ({ ...s, mitarbeiter: [...s.mitarbeiter,
      { id: "k1", kontoId: "lohn@josan.de", name: "Lena Lohn", start: "", tel: "0171", bueroFunktion: "Lohnbuchhaltung", einsatzbereich: "buero", einsatzbereichAb: "2026-10-28" }] })), "lohn");
    expect((await lesen(db, "app:stammdaten")).value.mitarbeiter.find((m) => m.id === "k1")).toMatchObject({ kontoId: "lohn@josan.de", tel: "0171" });
  });
});

// ============================================================
//  Koordinator #25 11:12Z — Reihenfolge 060000 (EXT-06, 3.5) → 150000 (EXT-15) :
//  der Eintrag `datevPersonalnr → lohn` bleibt beim Umbau auf « falls » in BEIDEN
//  Zweigen. Erste Eingabe einer PNr (Schlüssel fehlt noch) durch lohn/master/chefin
//  bleibt gespeichert — an einer Baustellen-Fiche UND an einer Büro-Fiche ; die
//  anderen 13 setzen sie nicht. Rot, wenn 150000 den Eintrag verliert (Sabotage).
// ============================================================
const EXT06 = "20261030060000_ext06_datev_personalnr_lohn.sql";
const LOHN = ["master", "chefin", "lohn"];
const PNR_SD = () => ({ ...SD(), mitarbeiter: [...SD().mitarbeiter,
  { id: "ida-i", name: "Ida Info", einsatzbereich: "buero", einsatzbereichAb: "2026-10-01", eintritt: "2026-10-01" }] });
const pnrVon = async (id) => (await lesen(db, "app:stammdaten")).value.mitarbeiter.find((m) => m.id === id).datevPersonalnr ?? null;
const ersteEingabe = async (p, id, wert) => {
  await setzen(db, "app:stammdaten", PNR_SD());
  await aendern(db, p, "app:stammdaten", (s) => ma(s, id, (m) => ({ ...m, datevPersonalnr: wert })));
  return pnrVon(id);
};

describe.skipIf(OHNE)("PNr · 060000 → 150000 : erste Eingabe, 16 Rollen", () => {
  for (const [wer, id] of [["Baustellen-MA", "bert-b"], ["Büro-Fiche", "ida-i"]]) {
    for (const p of [...PROFILE, "anna"]) {
      const soll = LOHN.includes(p);
      it(`${wer} · ${p} → ${soll ? "gespeichert" : "nicht gesetzt"}`, async () => {
        expect(await ersteEingabe(p, id, "31337")).toBe(soll ? "31337" : null);
      });
    }
  }
  it("die Form : datevPersonalnr → lohn in dann UND andernfalls, neu_streng unverändert", async () => {
    const f = (await db.query("select form from public.app_state_feldprojektion where grundschluessel = 'app:stammdaten'")).rows[0].form;
    const el = f.teile.mitarbeiter.element;
    expect(el.p).toBe("falls");
    expect(el.dann.teile.datevPersonalnr).toEqual({ g: "lohn" });
    expect(el.andernfalls.teile.datevPersonalnr).toEqual({ g: "lohn" });
    expect(f.teile.mitarbeiter.neu_streng.datevPersonalnr).toBe("lohn");
  });
  it("Sabotage : verliert 150000 den Eintrag (beide Zweige), wird die erste Eingabe von lohn NICHT gespeichert", async () => {
    const q = "select form from public.app_state_feldprojektion where grundschluessel = 'app:stammdaten'";
    const echt = (await db.query(q)).rows[0].form;
    const kaputt = structuredClone(echt);
    delete kaputt.teile.mitarbeiter.element.dann.teile.datevPersonalnr;
    delete kaputt.teile.mitarbeiter.element.andernfalls.teile.datevPersonalnr;
    try {
      await db.query("update public.app_state_feldprojektion set form = $1 where grundschluessel = 'app:stammdaten'", [JSON.stringify(kaputt)]);
      expect(await ersteEingabe("lohn", "bert-b", "31337")).toBeNull();
    } finally {
      await db.query("update public.app_state_feldprojektion set form = $1 where grundschluessel = 'app:stammdaten'", [JSON.stringify(echt)]);
    }
  });
});

describe.skipIf(OHNE)("PNr · rejouierbar auch OHNE 060000 : nichts erfunden", () => {
  let ohne06;
  beforeAll(async () => { ohne06 = await r32Base({ ohne: [EXT06] }); }, 300000);
  afterAll(async () => { if (ohne06) await ohne06.close(); });
  it("falls steht, kein datevPersonalnr in den Zweigen ; zweites Spielen → dieselbe Form", async () => {
    const q = "select form from public.app_state_feldprojektion where grundschluessel = 'app:stammdaten'";
    const vor = (await ohne06.query(q)).rows[0].form;
    expect(vor.teile.mitarbeiter.element.p).toBe("falls");
    expect(vor.teile.mitarbeiter.element.dann.teile.datevPersonalnr).toBeUndefined();
    expect(vor.teile.mitarbeiter.element.andernfalls.teile.datevPersonalnr).toBeUndefined();
    const { spielen } = await import("../bugs947/l15/_pglite-dekor.js");
    await spielen(ohne06, MIGRATION);
    expect((await ohne06.query(q)).rows[0].form).toEqual(vor);
  });
});
