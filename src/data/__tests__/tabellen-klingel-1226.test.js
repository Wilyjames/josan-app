// TEMPS RÉEL POUR TOUS LES PROFILS (26.12.2026, Z4) — le client : la carte des tables, la rafale, l'écoute, l'ordre des sondages d'un groupe.
import fs from "node:fs";
import { describe, it, expect, vi, afterEach, beforeAll, afterAll } from "vitest";
import { zieleDerTabelle, istReglerTabelle } from "../tabellenZiele1226.js";
import { tabellenRafale, aufTabellen, tabellenMelden, tabellenKlingelStarten, RUHE_MS, MAX_MS, THEMA_ALLE, THEMA_BUERO } from "../tabellenKlingel1226.js";
import { umfragenEinordnen, gruppenFaden } from "../../modules/maTeamB2/gruppeUmfragen1226.js";
const SQL = fs.readFileSync("supabase/migrations/20261224024000_tabellen_klingel_1226.sql", "utf8");
const liste = SQL.slice(SQL.indexOf("tabellen_klingel_liste()"), SQL.indexOf("revoke all on function public.tabellen_klingel_liste()")).replace(/--.*$/gm, "");
const tabellen = [...liste.matchAll(/'([a-z0-9_]+)'/g)].map((m) => m[1]).filter((x) => !/^tabellen(_alle)?$/.test(x));

describe("die Karte", () => {
  it("jede Tabelle der Migration hat einen Eintrag", () => { expect(tabellen.length).toBeGreaterThan(140); expect(tabellen.filter((t) => t !== "gespraech_termine" && zieleDerTabelle(t) === null)).toEqual([]); });
  it("eine unbekannte Tabelle : null, nicht alles", () => expect(zieleDerTabelle("gibt_es_nicht")).toBe(null));
  it("Regler ja, Aufträge und Vorgänge nein", () => { for (const t of ["zwilling_ablauf_stufe", "zwilling_frist", "netz_steuerung_versionen", "standardwerte"]) expect(istReglerTabelle(t), t).toBe(true); for (const t of ["zwilling_auftraege", "netz_motor_vorgaenge", "notifications"]) expect(istReglerTabelle(t), t).toBe(false); });
});

describe("die Rafale", () => {
  afterEach(() => vi.useRealTimers());
  const bau = (o = {}) => { vi.useFakeTimers(); const inv = [], mel = [], ein = vi.fn(); let zu = false; const r = tabellenRafale({ invalidieren: (z) => inv.push(z), melden: (n, a) => mel.push([[...n], a]), einstellung: ein, zufall: () => 0, versteckt: () => zu, ...o }); return { r, inv, mel, ein, verdeckt: (x) => { zu = x; } }; };
  it("zwanzig Signale einer Tabelle : eine Lesung", () => { const b = bau(); for (let i = 0; i < 20; i++) b.r.kam("notifications"); vi.advanceTimersByTime(RUHE_MS + 1); expect(b.inv).toEqual([["notifications"], ["postfach"]]); expect(b.mel).toEqual([[["notifications"], false]]); expect(b.ein).not.toHaveBeenCalled(); });
  it("Dauerfeuer : spätestens nach MAX_MS wird gelesen", () => { const b = bau(); for (let t = 0; t < MAX_MS + 100; t += 100) { b.r.kam("lohn_auszahlungen"); vi.advanceTimersByTime(100); } expect(b.mel.length).toBeGreaterThan(0); });
  it("verdeckt : gemerkt, erst bei der Rückkehr gelesen", () => { const b = bau(); b.verdeckt(true); b.r.kam("team_alle_nachrichten"); vi.advanceTimersByTime(5000); expect(b.inv).toEqual([]); b.verdeckt(false); b.r.zurueck(); vi.advanceTimersByTime(RUHE_MS + 1); expect(b.inv).toEqual([["team-alle"], ["chat-unread"]]); });
  it("nach einer Lücke : alles einmal, Regler auch", () => { const b = bau(); b.r.alles(); vi.advanceTimersByTime(RUHE_MS + 1); expect(b.inv).toEqual([null]); expect(b.ein).toHaveBeenCalledTimes(1); });
});

describe("das Zuhören", () => {
  beforeAll(() => { vi.stubGlobal("window", {}); vi.stubGlobal("document", { hidden: false, addEventListener() {}, removeEventListener() {} }); }); afterAll(() => vi.unstubAllGlobals());
  it("Büro : drei Themen ; Mitarbeiter : zwei ; ohne Schlüssel keines ; nach dem Ende keines mehr", async () => {
    const themen = async (o) => { const l = [], weg = vi.fn(); const halt = tabellenKlingelStarten({ an: () => true, konto: "k1", porten: { abo: async (t) => { l.push(t); return weg; }, zustand: () => null }, ...o }); await new Promise((r) => setTimeout(r, 5)); halt(); return [l.sort(), weg.mock.calls.length]; };
    expect(await themen({ buero: true })).toEqual([[THEMA_BUERO, THEMA_ALLE, "user:k1"].sort(), 3]); expect(await themen({ buero: false })).toEqual([[THEMA_ALLE, "user:k1"].sort(), 2]);
    expect(await themen({ buero: true, an: () => false })).toEqual([[], 0]);
  });
  it("ein Schirm hört nur seine Tabellen", () => { const f = vi.fn(), ab = aufTabellen(/^team_gruppen/, f); tabellenMelden(["papierkorb"]); expect(f).not.toHaveBeenCalled(); tabellenMelden(["team_gruppen_nachrichten"]); expect(f).toHaveBeenCalledTimes(1); tabellenMelden([], true); expect(f).toHaveBeenCalledTimes(2); ab(); tabellenMelden([], true); expect(f).toHaveBeenCalledTimes(2); });
});

describe("Umfragen in der Gruppe", () => {
  it("in der Reihenfolge der Zeit", () => {
    const k = new Map([["u2", { id: "u2", am: "2026-12-26T12:00:00Z" }], ["u1", { id: "u1", am: "2026-12-26T09:30:00Z" }]]); const r = umfragenEinordnen([{ id: "a", am: "2026-12-26T09:00:00Z" }, { id: "b", am: "2026-12-26T10:00:00Z" }], k);
    expect([...r.vor].map(([n, l]) => [n, l.map((u) => u.id)])).toEqual([["b", ["u1"]]]); expect(r.ende.map((u) => u.id)).toEqual(["u2"]); expect(umfragenEinordnen([], null)).toEqual({ vor: new Map(), ende: [] });
    expect(gruppenFaden("AB-1")).toBe("team:gruppe:ab-1");
  });
});
