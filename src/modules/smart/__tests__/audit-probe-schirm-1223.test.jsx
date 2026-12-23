// S4-VERBUNDEN · 23.12.2026 — l'écran et l'entrée « Audit-Probe » : six profils, aucun droit nouveau, clé AUS = le menu d'hier.
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { auditProbeMenue, auditProbeNav, AUDIT_PROBE_ANSICHT, auditProbeTitel } from "../auditProbeMenue.js";
import { auditProbeListe } from "../auditProbeListe.js";
import AuditProbeSchirm from "../components/AuditProbeSchirm.jsx";
import { herkunftEins } from "../../../lib/smart/herkunftEins.js";
import { DROLE_LABEL } from "../../../lib/roles.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { queryClient } from "../../../data/queryClient.js";

afterEach(() => { _readFromFuerBank({}); queryClient.clear(); });
const AN = { "smart.radar_lage": "ein", "josan:zwilling_eins_1223": "an" };
const MENU = ["lage", "plan"];
const NAV = [["SMART", [["lage", "Lage"], ["auditmappe", "Audit-Probe"]]], ["QUALITÄT", [["auditmappe", "Audit-Mappe"]]]];
const WEEKS = [{ tag: "KW52", monday: new Date(2026, 11, 21, 12), blocks: ["Musterbau Nord", "Musterbau Süd"].map((t) => ({ titles: Array(7).fill(t), days: Array.from({ length: 7 }, () => ({ uhrzeit: "08:00-16:00" })), pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (d === 2 ? { gemeldet: "Anna Muster", funktion: "Sipo" } : {})) }] })) }];
const PROBEN = [{ ziel_art: "akte", ziel_id: "A-1", bezeichnung: "Musterbau Nord", gedeckt: 4, offen: 1, nicht_bewertet: 1, gesamt: 6, score: 67, luecken: 2, gemessen_am: "2026-12-20T08:00:00Z" },
  { ziel_art: "akte", ziel_id: "A-2", bezeichnung: "Altbau", gedeckt: 6, offen: 0, nicht_bewertet: 0, gesamt: 6, score: 100, luecken: 0, gemessen_am: "2026-10-01T08:00:00Z" }];

describe("le menu", () => {
  it("exactement les six profils qui ont déjà le droit", () => {
    _readFromFuerBank(AN);
    expect(Object.keys(DROLE_LABEL).filter((d) => auditProbeMenue(MENU, d).includes(AUDIT_PROBE_ANSICHT)).sort()).toEqual(["chefin", "lnb", "master", "projektmanager", "qm", "teamleiter"]);
  });
  it("une des deux clés éteinte : le tableau reçu, le même", () => {
    for (const k of [{}, { "smart.radar_lage": "ein" }, { "josan:zwilling_eins_1223": "an" }, { ...AN, "josan:zwilling_eins_1223": "ein" }]) { _readFromFuerBank(k); expect(auditProbeMenue(MENU, "master")).toBe(MENU); }
    expect(auditProbeNav(NAV, MENU, null)).toBe(NAV);
  });
  it("dans SMART, à la place du lien vers la Mappe ; la Mappe reste dans QUALITÄT", () => {
    _readFromFuerBank(AN); expect(auditProbeNav(NAV, [...MENU, AUDIT_PROBE_ANSICHT], null)).toBe(NAV);   // sans sa clé : le menu ne change pas (ordre du Chef, 23.12.)
    _readFromFuerBank({ ...AN, "nav:audit_probe_1223": "an" });
    const n = auditProbeNav(NAV, [...MENU, AUDIT_PROBE_ANSICHT], null);
    expect(n[0][1].map((x) => x[0])).toEqual(["lage", "auditprobe"]); expect(n[1]).toBe(NAV[1]); expect(auditProbeTitel("auditprobe")).toBe("Audit-Probe"); expect(auditProbeTitel("plan")).toBeNull();
  });
  it("menu et barre du bas d'hier : sans l'entrée d'hier, rien de neuf ; avec elle, même place et même nom", () => {
    _readFromFuerBank({ ...AN, "nav:audit_probe_1223": "an" });
    const R = [["COCKPIT", [["lage", "Lage"], ["tagesberichte_team", "Digitaler Zwilling"]]], ["QUALITÄT", [["auditmappe", "Audit-Mappe"]]]], allow = ["lage", AUDIT_PROBE_ANSICHT];
    expect(auditProbeNav(R, allow, null)).toBe(R);
    const M = [["COCKPIT", [["lage", "Lage"], ["auditmappe", "Audit-Probe"], ["entscheidungen", "Entscheidungen"]]], R[1]], n = auditProbeNav(M, allow, null);
    expect(n.map((g) => [g[0], g[1].map((x) => x[1])])).toEqual(M.map((g) => [g[0], g[1].map((x) => x[1])])); expect(n[0][1][1][0]).toBe("auditprobe"); expect(n[1]).toBe(M[1]);
  });
});

describe("la liste", () => {
  it("la plus faible d'abord, l'Akte du chantier retrouvée par son nom, les chantiers jamais vérifiés à part", () => {
    const l = auditProbeListe({ proben: PROBEN, weeks: WEEKS, heute: "2026-12-23" });
    expect(l.gemessen.map((z) => [z.name, z.akte])).toEqual([["Musterbau Nord", "KW52|0"], ["Altbau", null]]);
    expect(l.offen).toEqual([{ name: "Musterbau Süd", akte: "KW52|1" }]);
  });
  it("pas lue n'est pas vide", () => { expect(auditProbeListe({ proben: null, weeks: WEEKS, heute: "2026-12-23" })).toEqual({ gelesen: false, gemessen: [], offen: [] }); });
});

describe("l'écran", () => {
  const html = (vorab) => renderToStaticMarkup(createElement(AuditProbeSchirm, { weeks: WEEKS, vorab }));
  it("le score, les lacunes, « Warum? », et un toucher vers l'Akte", () => {
    const h = html(PROBEN);
    expect(h).toContain("<b>83 %</b>"); expect(h).toContain("So 20.12.2026"); expect(h).toContain("herkunft.knopf"); expect(h).toContain("alles gedeckt");
    expect(h.match(/audit-probe\.akte/g).length).toBeGreaterThanOrEqual(1); expect(h).not.toMatch(/undefined|NaN/);
  });
  it("aucune probe : la marche à suivre, pas un 0 %", () => { const h = html([]); expect(h).toContain("Noch keine Baustelle geprüft"); expect(h).not.toContain("0 %"); });
});

describe("la provenance d'un compte simple", () => {
  it("rien de lu : pas de nombre, un motif ; une partie lue : « teilweise »", () => {
    expect(herkunftEins({ regel: "r", wert: 5, quellen: [{ name: "a", gelesen: false }] })).toMatchObject({ wert: null, stand: "nicht_gemessen", rechnung: [] });
    expect(herkunftEins({ regel: "r", wert: 5, quellen: [{ name: "a", gelesen: true }, { name: "b", gelesen: false }] })).toMatchObject({ wert: 5, stand: "teilweise" });
    expect(herkunftEins({ wert: 5 })).toBeNull();
  });
});
