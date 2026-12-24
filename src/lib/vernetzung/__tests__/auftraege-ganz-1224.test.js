// JUMEAU-2 · 24.12.2026 — die Lage sagte 128 « angekündigt », die Datenbank hatte 179 : die 200 letzten Aufträge verdeckten die älteren, noch angekündigten.
import { describe, it, expect, vi } from "vitest";
import { auftraegeGanz, istGekuerzt, FERTIGE_STAENDE, OFFENE_STAENDE } from "../auftraegeGanz.js";
import { berichtVon } from "../../../modules/zwillingBericht/bericht.js";

const JETZT = Date.parse("2026-12-24T19:00:00Z"), iso = (min) => new Date(JETZT + min * 60000).toISOString();
const A = (id, status, alt) => ({ id, geste: "x", ablauf: "D1.abwesenheit.auMahnung", stufe: 4, status, erstellt_am: iso(-alt), ...(status === "einspruch_frist" ? { einspruch_bis: iso(600) } : { ausgefuehrt_am: iso(-1) }) });
// 72 heute fertige, neuer als alles ; 179 angekündigte : die ohne Filter gelesenen 200 enthalten nur 128 davon
const DB = [...Array.from({ length: 72 }, (_, i) => A(`f${i}`, "ausgefuehrt", i)), ...Array.from({ length: 179 }, (_, i) => A(`w${i}`, "einspruch_frist", 100 + i))];
const server = (db) => vi.fn(async (a = {}) => db.filter((x) => !a.p_status || a.p_status.includes(x.status)).sort((x, y) => y.erstellt_am.localeCompare(x.erstellt_am)).slice(0, a.p_status ? 1000 : 200));
const zahl = (l) => berichtVon({ auftraege: l }, { jetzt: JETZT }).angekuendigt.length;

describe("alle Aufträge, einmal jeder", () => {
  it("vorher 128, jetzt 179 ; heute erledigt : alle 72", async () => {
    const s = server(DB); expect(zahl(await s({}))).toBe(128);
    const l = await auftraegeGanz(s); expect(zahl(l)).toBe(179); expect(l).toHaveLength(251); expect(new Set(l.map((x) => x.id)).size).toBe(251); expect(istGekuerzt(l)).toBe(false);
    expect(berichtVon({ auftraege: l }, { jetzt: JETZT }).allein).toHaveLength(72);
  });
  it("weniger als 200 : ein einziger Aufruf ; nicht gelesen bleibt nicht gelesen", async () => {
    const s = server(DB.slice(0, 50)); expect(await auftraegeGanz(s)).toHaveLength(50); expect(s).toHaveBeenCalledTimes(1);
    expect(await auftraegeGanz(async () => ({ fehler: true, code: "55000" }))).toEqual({ fehler: true, code: "55000" });
  });
  it("eine der zwei weiteren Lesungen fällt aus : die 200, und es wird gesagt", async () => {
    const s = server(DB), l = await auftraegeGanz((a) => (a.p_status && a.p_status.includes("fehler") ? Promise.reject(new Error("weg")) : s(a))); expect(l).toHaveLength(200); expect(istGekuerzt(l)).toBe(true); expect(berichtVon({ auftraege: l }, { jetzt: JETZT }).gekuerzt).toBe(true);
  });
  it("jeder Zustand der Tabelle steht in genau einer der zwei Listen", () => {
    expect([...OFFENE_STAENDE, ...FERTIGE_STAENDE].sort()).toEqual(["abgelehnt", "ausgefuehrt", "einspruch", "einspruch_frist", "faellig", "fehler", "rueckgaengig", "rueckgaengig_laeuft", "verworfen", "vorschlag", "wartet_ja"]);
  });
});
