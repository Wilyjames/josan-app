// ============================================================
//  K4 · 29.10.2026 — K4-LESEN-LOHN « Lesen schreibt nie » (state:lohnkosten).
//  Befund Prod 3.5.5 : master und chefin schreiben schon beim Öffnen der
//  Rentabilität `state:lohnkosten` und die Verlauf-Zeile (`state:eventlog`) ;
//  die Server-Wache antwortet 403. Die EXT-25-Bank (r354-lesen-schreibt-nie-
//  master) blieb grün : sie läuft auf Demo-Speicher, wo es nie eine
//  Rechtetabelle gibt — dort urteilt der Code-Standard, und das ist richtig.
//  GEMESSENE URSACHE (Team-Modus, dieser Banc) : `lohnkostenAblegen`
//  (statistik/lohnkosten.js) fragt `torWache("lohnkosten_ablage").still` →
//  roles.js `schreibRollen("lohnkosten_ablage")`, und das urteilt NICHT nach
//  der gelesenen Tabelle :
//   · im STARTFENSTER (role_permissions noch nicht gelesen ; master und chefin
//     STARTEN auf `rentab`) nach dem Code-Standard [master, chefin, lohn] —
//     der Dépôt geht sofort los, ohne auf die Tabelle zu warten ;
//   · bei gelesener Tabelle wird `master` FEST vorangestellt — auch wenn
//     die Tabelle (oder, für ein noch nicht gesätes Recht, der Standard)
//     ihn nicht nennt.
//  Ein Recht, das die Tabelle noch nicht kennt, folgt dem Standard (Regel :
//  « ein neues Recht darf als Standard an Rollen gehen », wie rechtOderStandard).
//  RECHTE nach dem Prod-Abzug (k4-prod-abzug 85caef48e, docs/abzug/prod-role-
//  permissions.tsv, 1826 Zeilen) : die Zeilen `schreiben.lohnkosten_ablage`
//  und `schreiben.verlauf` stehen unten WÖRTLICH. master = administrator,
//  chefin = geschaeftsfuehrung (rechteSpeicher.js ROLLE_ZU_DROLE, SQL
//  rolle_aus_drole).
//  Fälle (je master UND chefin) :
//   ① Tabelle beim Öffnen noch nicht gelesen : 0 Schreibungen beim Host,
//     0 Warteschlange, 0 Verlauf, solange sie fehlt (ROT ohne Fix) ;
//   ② die Prod-Tabelle kommt : der wartende Dépôt urteilt nach IHR — genau
//     1 Dépôt + 1 Verlauf-Zeile (benannte Ausnahme lohnkosten_ablage) ;
//     statistiker (laut Prod ohne das Recht) : 0 ;
//   ③ Tabelle gelesen, Recht dort UNBEKANNT : der Standard urteilt (Dépôt
//     erlaubt), aber ohne festes `master` — eine Überschreibung nur « lohn »
//     bleibt [lohn] (ROT ohne Fix : [master, lohn]) ;
//   ④ Tabelle gelesen, Recht ohne administrator/geschaeftsfuehrung (erfunden) :
//     `master` wird nicht fest angehängt, kein Dépôt (ROT ohne Fix) ;
//   ⑤ das Warten kippt nie in ein Schreiben : Frist abgelaufen → 0, und der
//     Durchgang schreibt auch nicht nach, wenn die Tabelle danach kommt ;
//   ⑥ Demo (nie eine Tabelle) : unverändert, der Code-Standard urteilt.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

// Prod-Abzug 85caef48e, wörtlich (rolle \t permission).
const PROD_ZEILEN = `
administrator	schreiben.lohnkosten_ablage
administrator	schreiben.verlauf
geschaeftsfuehrung	schreiben.lohnkosten_ablage
geschaeftsfuehrung	schreiben.verlauf
teamleiter	schreiben.verlauf
lohn	schreiben.lohnkosten_ablage
`.trim().split("\n").map((l) => { const [rolle, permission] = l.split("\t"); return { rolle, permission }; });

const AKTEUR = {
  master: { name: "Master (erfunden)", rolle: "Administrator", drole: "master" },
  chefin: { name: "Chefin (erfunden)", rolle: "Geschäftsführung", drole: "chefin" },
  statistiker: { name: "Statistik (erfunden)", rolle: "Statistiker", drole: "statistiker" },
};
const AG = { "Baustelle Nord (erfunden)": 123400, "Baustelle Süd (erfunden)": 56700 };
const LESE = new Set(["get", "getViele", "getPraefix", "getPraefixMit", "getBereich", "kopf", "teilVorlesen", "subscribe", "kontoId", "sitzungBeenden"]);

function hostWelt() {
  const lager = new Map(); const schreib = [];
  const host = new Proxy({}, {
    get(_, name) {
      if (name === "then") return undefined;
      if (name === "get") return async (k) => (lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null);
      if (name === "subscribe") return () => () => {};
      if (name === "sitzungBeenden") return () => {};
      if (LESE.has(name)) return undefined;
      return async (k, v) => { schreib.push(`${String(name)}:${k}`); if (typeof v === "string") lager.set(k, v); return { version: 2 }; };
    },
  });
  return { host, schreib };
}

let welt, S, R, LK, V, roles;
async function laden({ demo = false } = {}) {
  welt = hostWelt();
  const m = new Map();
  vi.stubGlobal("window", {});
  vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) });
  vi.resetModules();
  S = await import("../lib/storage.js");
  R = await import("../lib/rechteSpeicher.js");
  V = await import("../lib/verlauf.js");
  roles = await import("../lib/roles.js");
  LK = await import("../modules/statistik/lohnkosten.js");
  if (demo) { S.setDemo(true); for (const k of Object.keys(S.MEM)) delete S.MEM[k]; }
  else { S.setDemo(false); window.storage = welt.host; }
  R.setRechteZeilen([]);   // Startfenster : Tabelle noch nicht gelesen
  LK._ablageVersuchtLeeren();
}
const ruhe = async () => { for (let i = 0; i < 20; i++) await new Promise((r) => setTimeout(r, 0)); };
const ablage = () => welt.schreib.filter((x) => /state:lohnkosten$/.test(x));
const verlauf = () => welt.schreib.filter((x) => /state:eventlog/.test(x));

beforeEach(() => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
});
afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("K4-LESEN-LOHN · master und chefin schreiben beim Öffnen nur, was die Tabelle vergibt", () => {
  for (const drole of ["master", "chefin"]) {
    it(`①② ${drole} : vor der Tabelle nichts ; mit der Prod-Tabelle genau 1 Dépôt + 1 Verlauf`, async () => {
      await laden();
      V.setVerlaufAkteur(AKTEUR[drole]);
      const lauf = LK.lohnkostenAblegen("2026-W44", AG);
      await ruhe();
      expect(welt.schreib, `${drole} : Schreibungen vor der Tabelle`).toEqual([]);
      expect(S.ausstehendeSchreibungen(), `${drole} : Warteschlange`).toEqual([]);
      R.setRechteZeilen(PROD_ZEILEN);   // die Tabelle kommt (Prod-Abzug)
      const r = await lauf;
      await ruhe();
      expect(r.geschrieben, `${drole} : Dépôt nach der Tabelle`).toBe(true);
      expect(ablage()).toHaveLength(1);
      expect(verlauf().length, `${drole} : Verlauf-Zeile`).toBeGreaterThan(0);
      expect(S.ausstehendeSchreibungen()).toEqual([]);
    });
    it(`③ ${drole} : Tabelle gelesen, Recht dort unbekannt — Standard, ohne festes master`, async () => {
      await laden();
      V.setVerlaufAkteur(AKTEUR[drole]);
      R.setRechteZeilen(PROD_ZEILEN.filter((z) => z.permission !== "schreiben.lohnkosten_ablage"));
      expect([...roles.schreibRollen("lohnkosten_ablage", null)].sort()).toEqual(["chefin", "lohn", "master"]);
      expect(roles.schreibRollen("lohnkosten_ablage", { lohnkosten_ablage: ["lohn"] })).toEqual(["lohn"]);
      expect(roles.darfSchreiben("lohnkosten_ablage", drole, null)).toBe(true);
      const r = await LK.lohnkostenAblegen("2026-W44", AG);
      await ruhe();
      expect(r.geschrieben).toBe(true);
      expect(ablage()).toHaveLength(1);
      expect(S.ausstehendeSchreibungen()).toEqual([]);
    });
    it(`④ ${drole} : Tabelle vergibt das Recht nur an lohn (erfunden) — ${drole} wird nicht angehängt`, async () => {
      await laden();
      V.setVerlaufAkteur(AKTEUR[drole]);
      R.setRechteZeilen([...PROD_ZEILEN.filter((z) => z.permission !== "schreiben.lohnkosten_ablage"),
        { rolle: "lohn", permission: "schreiben.lohnkosten_ablage" }]);
      expect(roles.schreibRollen("lohnkosten_ablage", null)).toEqual(["lohn"]);
      const r = await LK.lohnkostenAblegen("2026-W44", AG);
      await ruhe();
      expect(r.geschrieben).toBe(false);
      expect(welt.schreib, `${drole} : Schreibungen`).toEqual([]);
    });
  }
  it("② statistiker (laut Prod ohne das Recht) : auch nach der Tabelle kein Dépôt", async () => {
    await laden();
    V.setVerlaufAkteur(AKTEUR.statistiker);
    const lauf = LK.lohnkostenAblegen("2026-W44", AG);
    await ruhe();
    R.setRechteZeilen(PROD_ZEILEN);
    const r = await lauf;
    await ruhe();
    expect(r.geschrieben).toBe(false);
    expect(welt.schreib).toEqual([]);
  });
  it("②' mit gelesener Prod-Tabelle : schreibRollen folgt ihr wörtlich", async () => {
    await laden();
    R.setRechteZeilen(PROD_ZEILEN);
    expect([...roles.schreibRollen("lohnkosten_ablage", null)].sort()).toEqual(["chefin", "lohn", "master"]);
    expect([...roles.schreibRollen("verlauf", null)].sort()).toEqual(["chefin", "master", "teamleiter"]);
  });
  it("⑤ Frist abgelaufen : nichts geschrieben, auch nicht, wenn die Tabelle danach kommt", async () => {
    await laden();
    V.setVerlaufAkteur(AKTEUR.master);
    vi.useFakeTimers();
    const lauf = LK.lohnkostenAblegen("2026-W44", AG);
    await vi.advanceTimersByTimeAsync(LK.LOHNKOSTEN_RECHTE_FRIST_MS + 10);
    const r = await lauf;
    vi.useRealTimers();
    expect(r.geschrieben).toBe(false);
    R.setRechteZeilen(PROD_ZEILEN);
    await ruhe();
    expect(welt.schreib).toEqual([]);
    expect(S.ausstehendeSchreibungen()).toEqual([]);
    // der nächste Anstoß (neues Rendern) darf es dann nach der Tabelle versuchen
    const r2 = await LK.lohnkostenAblegen("2026-W44", AG);
    expect(r2.geschrieben).toBe(true);
  });
  it("⑥ Demo (nie eine Tabelle) : unverändert, der Code-Standard urteilt", async () => {
    await laden({ demo: true });
    V.setVerlaufAkteur(AKTEUR.chefin);
    const r = await LK.lohnkostenAblegen("2026-W44", AG);
    expect(r.geschrieben).toBe(true);
  });
});
