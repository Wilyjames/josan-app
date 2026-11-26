// ============================================================
//  TAGESBERICHT · KONZEPT-REST B — D5 : « Umbenennen ab Datum » reporte la Frist sur la tâche neuve (clé
//  tagesbericht:fristen). Le harnais de stamm-editor.test.jsx (hooks remplacés par un tiroir à cases, gestes joués
//  par les onClick), doubles : useStamm, le repository, et le report (fristUmziehen) observé. Données inventées.
//   ① clé AUS : le renommage d'hier (mêmes lignes d'aperçu, rien d'autre ne part, aucun report)
//   ② clé AN : l'aperçu le dit ; après l'envoi accepté, le report part avec l'ancienne, la neuve et le jour ; un
//      refus du report se dit sans défaire le renommage ; un renommage sur place (même tâche) : aucun report ;
//      un envoi refusé : aucun report
//   ③ règles pures : fristUmzugPlan, fristUmziehen (règle active de l'ancienne → la neuve, à partir du jour ou de son
//      propre début s'il est plus tard ; sans règle : rien ; un refus : { fehler, code })
//   ④ k97p R2 : renommage daté dans le passé → la Frist de la neuve part d'aujourd'hui (fristUmzugAb), l'aperçu le dit
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const H = vi.hoisted(() => ({ slots: [], i: 0 }));
vi.mock("react", async (orig) => {
  const m = await orig();
  const useState = (init) => {
    const i = H.i++;
    if (!(i in H.slots)) H.slots[i] = typeof init === "function" ? init() : init;
    return [H.slots[i], (v) => { H.slots[i] = typeof v === "function" ? v(H.slots[i]) : v; }];
  };
  const useMemo = (fn) => fn();
  return { ...m, default: { ...m.default, useState, useMemo }, useState, useMemo };
});

const D = vi.hoisted(() => ({ hook: null, schreiben: null, umzug: [], umzugAntwort: null, neu: 0 }));
vi.mock("../hooks.js", () => ({ useStamm: () => D.hook }));
vi.mock("../repository.js", async (orig) => {
  // design 7 (n° 6) : les ops du Rang et de la case « geteilt » sont celles de la porte (rangOp, geteiltOp), pures
  const echt = await orig();
  return { ...echt, tagesberichtRepository: { stammSchreiben: (ops) => D.schreiben(ops) } };
});

vi.mock("../fristenRepository.js", async (orig) => ({ ...(await orig()),
  fristUmziehen: (plan) => { D.umzug.push(plan); return Promise.resolve(D.umzugAntwort); } }));
vi.mock("../fristenHooks.js", async (orig) => ({ ...(await orig()), fristenNeuLaden: () => { D.neu += 1; return Promise.resolve(); } }));
import StammEditor from "../components/StammEditor.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const A = "00000000-0000-4000-8000-0000000000a1";
const B = "00000000-0000-4000-8000-0000000000b2";
const C = "00000000-0000-4000-8000-0000000000c3";
const T1 = "10000000-0000-4000-8000-000000000001";
const T2 = "10000000-0000-4000-8000-000000000002";
const Z1 = "20000000-0000-4000-8000-000000000001";
const STAMM = {
  einstellungen: { standardzeit: { von: "09:00", bis: "17:30" } },
  funktionen: [{ id: "tank", name: "Tank", position: 0, archiviert: false }, { id: "verwaltung", name: "Verwaltung", position: 1, archiviert: false }],
  themen: [
    { id: T1, funktion_id: "tank", titel: "Bestellungen", position: 0, gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
    { id: T2, funktion_id: "tank", titel: "Abrechnung", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false },
  ],
  zuordnungen: [{ id: Z1, profil_id: A, email: "anna.arndt@demo.invalid", funktion_id: "tank", art: "haupt", gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false }],
  personen: [],
  signale: [],
};
const KONTEN = [{ profil_id: A, name: "Anna Arndt", email: "anna.arndt@demo.invalid" },
  { profil_id: B, name: "Ben Bauer", email: "ben.bauer@demo.invalid" },
  { profil_id: C, name: "Cem Cakir", email: "cem.cakir@demo.invalid" }];

// --- le petit monteur -------------------------------------------------------------
function montieren(props = {}) {
  H.slots = [];
  let baum = null;
  const rendern = () => { H.i = 0; baum = StammEditor(props); return baum; };
  rendern();
  const alle = () => {
    const out = [];
    const lauf = (n) => {
      if (Array.isArray(n)) return n.forEach(lauf);
      if (!n || typeof n !== "object" || !n.props) return;
      out.push(n);
      lauf(n.props.children);
    };
    lauf(baum);
    return out;
  };
  const finde = (pred, was) => { const e = alle().find(pred); if (!e) throw new Error(`introuvable : ${was}`); return e; };
  const knopf = (aktion) => finde((e) => e.type === "button" && e.props["data-aktion"] === aktion, aktion);
  return {
    html: () => renderToStaticMarkup(baum),
    knopf,
    reiter: (k) => { finde((e) => e.props["data-reiter"] === k, k).props.onClick(); rendern(); },
    tippe: (name, wert) => { finde((e) => e.props.name === name && e.props.onChange, name).props.onChange({ target: { value: wert, checked: wert } }); rendern(); },
    klick: async (aktion) => { const k = knopf(aktion); expect(k.props.disabled, `${aktion} gesperrt`).toBeFalsy(); await k.props.onClick(); await new Promise((r) => setTimeout(r, 0)); rendern(); },
  };
}

const HEUTE = "2026-11-26";
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(`${HEUTE}T10:00:00Z`));
  D.umzug = []; D.neu = 0; D.umzugAntwort = { uebertragen: true, regel: {} };
  D.schreiben = vi.fn(async (ops) => ({ angewendet: ops.length }));
  D.hook = { data: STAMM, isLoading: false, error: null, refetch: vi.fn() };
});

const M = "tagesbericht:modul", F = "tagesbericht:fristen";
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
afterEach(() => { karte(undefined); vi.useRealTimers(); });

async function umbenennen(ab = "2026-12-01", thema = T2) {
  const m = montieren({ konten: KONTEN });
  m.reiter("aufgaben");
  m.tippe(`ttitel.${thema}`, "Rechnungen");
  m.tippe(`tab.${thema}`, ab);
  await m.klick(`tumbenennen.${thema}`);
  return m;
}

describe("① clé AUS : le renommage d'hier, aucun report", () => {
  for (const [nom, k] of [["sans carte", undefined], ["module seul", { [M]: "an" }], ["fristen « aus »", { [M]: "an", [F]: "aus" }],
    ["fristen sans module", { [F]: "an" }]]) {
    it(nom, async () => {
      karte(k);
      const m = await umbenennen();
      expect(m.html()).not.toContain("Frist (falls gesetzt)");
      await m.klick("speichern");
      expect(D.schreiben).toHaveBeenCalledTimes(1);
      expect(D.umzug).toEqual([]);
      expect(D.neu).toBe(0);
      expect(m.html()).toContain("Gespeichert — 2 Änderungen");
      expect(m.html()).not.toContain("Frist");
    });
  }
});

describe("② clé AN : la Frist suit la tâche neuve", () => {
  it("l'aperçu le dit ; après l'envoi accepté : le report (ancienne, neuve, jour), la relecture, le message", async () => {
    karte({ [M]: "an", [F]: "an" });
    const m = await umbenennen();
    expect(m.html()).toContain("Frist (falls gesetzt) gilt ab 01.12.2026 für die neue Aufgabe; die alte behält ihre Erledigungen");
    await m.klick("speichern");
    const ops = D.schreiben.mock.calls[0][0];
    expect(D.umzug).toEqual([{ alt: T2, neu: ops[1].id, ab: "2026-12-01", heute: HEUTE }]);
    expect(D.neu).toBe(1);
    expect(m.html()).toContain("Gespeichert — 2 Änderungen · Frist übertragen ab 01.12.2026");
  });
  it("sans règle sur l'ancienne : rien à dire ; un refus du report se dit, le renommage reste fait", async () => {
    karte({ [M]: "an", [F]: "an" });
    D.umzugAntwort = { uebertragen: false };
    let m = await umbenennen();
    await m.klick("speichern");
    expect(m.html()).toContain("Gespeichert — 2 Änderungen<");
    D.umzugAntwort = { fehler: "Keine Berechtigung — Fristen legt die Leitung fest", code: "42501" };
    m = await umbenennen();
    await m.klick("speichern");
    expect(m.html()).toContain("Gespeichert — 2 Änderungen · Frist nicht übertragen:");
    expect(m.html()).toMatch(/role="alert"/);
  });
  it("renommage sur place (la tâche ne commence qu'à ce jour) : la même tâche, aucun report", async () => {
    karte({ [M]: "an", [F]: "an" });
    const m = await umbenennen("2026-01-01");
    expect(m.html()).not.toContain("Frist (falls gesetzt)");
    await m.klick("speichern");
    expect(D.schreiben.mock.calls[0][0]).toHaveLength(1);
    expect(D.umzug).toEqual([]);
  });
  it("envoi du renommage refusé : aucun report", async () => {
    karte({ [M]: "an", [F]: "an" });
    D.schreiben = vi.fn(async () => ({ fehler: "Keine Berechtigung", code: "42501" }));
    const m = await umbenennen();
    await m.klick("speichern");
    expect(D.umzug).toEqual([]);
  });
});

describe("③ règles pures", async () => {
  const R = await vi.importActual("../fristenRepository.js");
  const S = await vi.importActual("../stammOps.js");
  const thema = { id: T2, funktion_id: "tank", titel: "Abrechnung", position: 1, gueltig_ab: "2026-01-01", gueltig_bis: null, archiviert: false };
  it("fristUmzugPlan : le renommage daté seulement", () => {
    const ops = S.themaUmbenennen({ thema, neuerTitel: "Rechnungen", ab: "2026-12-01" });
    expect(R.fristUmzugPlan(ops, thema)).toEqual({ alt: T2, neu: ops[1].id, ab: "2026-12-01" });
    expect(R.fristUmzugPlan(S.themaUmbenennen({ thema: { ...thema, gueltig_ab: "2026-12-01" }, neuerTitel: "X", ab: "2026-12-01" }), thema)).toBeNull();
    expect(R.fristUmzugPlan(S.themaBeenden({ thema, ab: "2026-12-01" }), thema)).toBeNull();
    expect(R.fristUmzugPlan([ops[1], ops[0]], thema)).toBeNull();
    expect(R.fristUmzugPlan([ops[0], { ...ops[1], funktion_id: "verwaltung" }], thema)).toBeNull();
    expect(R.fristUmzugPlan(null, thema)).toBeNull();
  });
  it("fristUmziehen : la règle ACTIVE de l'ancienne posée sur la neuve, au jour (ou à son propre début s'il est plus tard)", async () => {
    const aufrufe = [];
    const repo = (regeln, antwort = (f) => ({ id: "neu", ...f })) => ({
      regeln: async () => regeln,
      schreiben: async (a) => { aufrufe.push(a); return antwort(a.frist); },
    });
    const regel = { art: "monatlich", tag: 10 };
    expect(await R.fristUmziehen({ alt: T2, neu: "n", ab: "2026-12-01" }, repo([{ id: "x", thema_id: T2, regel, gueltig_ab: "2026-03-01", archiviert: false }])))
      .toMatchObject({ uebertragen: true });
    expect(await R.fristUmziehen({ alt: T2, neu: "n", ab: "2026-12-01" }, repo([{ id: "x", thema_id: T2, regel, gueltig_ab: "2027-01-01", archiviert: false }])))
      .toMatchObject({ uebertragen: true });
    expect(aufrufe).toEqual([{ frist: { thema_id: "n", regel, gueltig_ab: "2026-12-01" } }, { frist: { thema_id: "n", regel, gueltig_ab: "2027-01-01" } }]);
    expect(await R.fristUmziehen({ alt: T2, neu: "n", ab: "2026-12-01" }, repo([{ id: "y", thema_id: T1, regel }, { id: "z", thema_id: T2, regel, archiviert: true }])))
      .toEqual({ uebertragen: false });
    expect(aufrufe).toHaveLength(2);
    expect(await R.fristUmziehen({ alt: T2, neu: "n", ab: "x" }, repo([]))).toEqual({ uebertragen: false });
    expect(await R.fristUmziehen({ alt: T2, neu: "n", ab: "2026-12-01" }, repo({ fehler: "Fristen sind ausgeschaltet", code: "42501" })))
      .toEqual({ fehler: "Fristen sind ausgeschaltet", code: "42501" });
    expect(await R.fristUmziehen({ alt: T2, neu: "n", ab: "2026-12-01" }, repo([{ id: "x", thema_id: T2, regel }], () => ({ fehler: "gültig ab: zwischen 01.01.2026 und heute + 366 Tagen", code: "22023" }))))
      .toEqual({ fehler: "gültig ab: zwischen 01.01.2026 und heute + 366 Tagen", code: "22023" });
  });
});

describe("④ k97p R2 : renommage daté dans le passé", async () => {
  const R = await vi.importActual("../fristenRepository.js");
  it("fristUmzugAb : max(ab, heute)", () => {
    expect(R.fristUmzugAb("2026-11-16", "2026-11-26")).toBe("2026-11-26");
    expect(R.fristUmzugAb("2026-12-01", "2026-11-26")).toBe("2026-12-01");
    expect(R.fristUmzugAb("2026-11-26", "2026-11-26")).toBe("2026-11-26");
    expect(R.fristUmzugAb("2026-12-01", undefined)).toBe("2026-12-01");
    expect(R.fristUmzugAb("x", "2026-11-26")).toBe("");
  });
  it("fristUmziehen : la règle de la neuve part d'aujourd'hui, jamais du jour passé", async () => {
    const aufrufe = [];
    const repo = { regeln: async () => [{ id: "x", thema_id: T2, regel: { art: "woechentlich", wochentag: 5 }, gueltig_ab: "2026-11-01" }],
      schreiben: async (a) => { aufrufe.push(a.frist.gueltig_ab); return { id: "n", ...a.frist }; } };
    expect(await R.fristUmziehen({ alt: T2, neu: "n", ab: "2026-11-16", heute: HEUTE }, repo)).toMatchObject({ uebertragen: true, regel: { gueltig_ab: HEUTE } });
    expect(await R.fristUmziehen({ alt: T2, neu: "m", ab: "2026-12-01", heute: HEUTE }, repo)).toMatchObject({ uebertragen: true });
    expect(aufrufe).toEqual([HEUTE, "2026-12-01"]);
  });
  it("l'écran : l'aperçu dit le jour réel et pourquoi ; le report part avec heute ; le message dit le jour posé", async () => {
    karte({ [M]: "an", [F]: "an" });
    D.umzugAntwort = { uebertragen: true, regel: { gueltig_ab: HEUTE } };
    const m = await umbenennen("2026-11-16");
    expect(m.html()).toContain("Frist (falls gesetzt) gilt ab 26.11.2026 für die neue Aufgabe; die alte behält ihre Erledigungen (rückwirkend umbenannt: Fälligkeiten vor heute werden nicht übertragen)");
    await m.klick("speichern");
    const ops = D.schreiben.mock.calls[0][0];
    expect(D.umzug).toEqual([{ alt: T2, neu: ops[1].id, ab: "2026-11-16", heute: HEUTE }]);
    expect(m.html()).toContain("Gespeichert — 2 Änderungen · Frist übertragen ab 26.11.2026");
  });
  it("daté dans le futur : l'aperçu d'avant, sans la parenthèse", async () => {
    karte({ [M]: "an", [F]: "an" });
    const m = await umbenennen("2026-12-01");
    expect(m.html()).toContain("gilt ab 01.12.2026 für die neue Aufgabe; die alte behält ihre Erledigungen<");
    expect(m.html()).not.toContain("rückwirkend");
  });
});
