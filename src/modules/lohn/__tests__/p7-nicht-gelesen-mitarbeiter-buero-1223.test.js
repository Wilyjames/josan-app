// P7-LOHN (23.12.2026) — eine gefallene Lesung ist weder « keine Abrechnung » noch « kein Urlaub ». Erfundene Daten.
import { beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";

const welt = vi.hoisted(() => ({ gefallen: {}, werte: {}, team: true, homonym: false }));
vi.mock("../../../lib/storage.js", async (echt) => ({ ...(await echt()), DEMO: false, istGlobalDemo: () => false, istTeamModus: () => welt.team,
  sGet: async (k, fb) => (k in welt.werte && !welt.gefallen[k] ? welt.werte[k] : fb),
  sGetStand: async (k, fb) => ({ wert: k in welt.werte && !welt.gefallen[k] ? welt.werte[k] : fb, gefallen: welt.gefallen[k] ? "500" : null }) }));
vi.mock("../lohnGruppeMaId.js", async (echt) => ({ ...(await echt()), lohnGruppeMaIdAn: () => welt.homonym }));

import { abrechnungenUngelesen } from "../meineAbrechnungen.js";
import { bueroKategorienGelesen } from "../buero.js";
import { antragTage } from "../bueroKalender.js";
import { sammelFreigegebene } from "../monatsende.js";

beforeEach(() => { welt.gefallen = {}; welt.werte = { "state:antraege": [], "state:verwaltung": {} }; welt.team = true; welt.homonym = false; });

describe("Mitarbeiter : Meine Lohnabrechnungen", () => {
  it("keine Antwort vom Server : ungelesen, nicht « keine »", () => {
    expect(abrechnungenUngelesen({ gefragt: true, vomServer: null, anzahl: 0 })).toBe(true);
  });
  it("Antwort leer, noch nicht gefragt, schon etwas da oder ohne Server : wie bisher", () => {
    expect(abrechnungenUngelesen({ gefragt: true, vomServer: [], anzahl: 0 })).toBe(false);
    expect(abrechnungenUngelesen({ gefragt: false, vomServer: null, anzahl: 0 })).toBe(false);
    expect(abrechnungenUngelesen({ gefragt: true, vomServer: null, anzahl: 2 })).toBe(false);
    welt.team = false;
    expect(abrechnungenUngelesen({ gefragt: true, vomServer: null, anzahl: 0 })).toBe(false);
  });
  it("beide Schirme fragen danach", () => {
    expect(readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8")).toMatch(/abrechnungenUngelesen\(\{ ?gefragt: ?lohnGefragt/);
    // MA-3 (Réunion) : im Profil sagt lohnStand dasselbe, dazu « Wird geladen … » und « Erneut laden »
    expect(readFileSync(new URL("../../ma-profil/ProfilMaquette.jsx", import.meta.url), "utf8")).toMatch(/lohnStand\(vomServer, meine\.length\)/);
  });
});

describe("Büro-Monat schließen", () => {
  const sd = { mitarbeiter: [{ id: "b1", name: "Bea Probe", funktion: "Büro", bueroFix: 2400 }] };
  it("gelesen : es rechnet", async () => {
    await expect(bueroKategorienGelesen([], sd, "2026-11", [])).resolves.toBeTruthy();
  });
  it.each(["state:antraege", "state:verwaltung"])("%s gefallen : es wird nichts geschlossen", async (k) => {
    welt.gefallen[k] = true;
    await expect(bueroKategorienGelesen([], sd, "2026-11", [])).rejects.toThrow(/nicht lesbar/);
  });
});

describe("Büro-Kalender : zwei Fichen, ein Name", () => {
  const a = { id: "m1", name: "Kim Probe" }, b = { id: "m2", name: "Kim Probe" };
  const sd = { mitarbeiter: [a, b] };
  const antraege = [{ id: "x", typ: "urlaub", status: "genehmigt", name: "Kim Probe", maId: "m2", von: "2026-11-02", bis: "2026-11-03" }];
  it("lohn:gruppe_maid_1122 AN : nur die eigene Fiche ; AUS : der Name, wie bisher", () => {
    expect(antragTage(antraege, a, "2026-11", sd).size).toBe(2);
    welt.homonym = true;
    expect(antragTage(antraege, a, "2026-11", sd).size).toBe(0);
    expect(antragTage(antraege, b, "2026-11", sd).size).toBe(2);
  });
});

describe("Sammel-PDF : der Knopf zählt, was gedruckt wird", () => {
  it("auch der Ausgetretene ohne Fiche", () => {
    const sd = { mitarbeiter: [{ id: "m1", name: "Kim Probe" }], austritte: { m9: { name: "Lou Probe", datum: "2026-11-20" } } };
    const f = { "2026-11|m9": { status: "freigegeben" } };
    expect(sammelFreigegebene({ sd, monat: "2026-11", freigaben: f }).map((m) => m.id)).toEqual(["m9"]);
    expect(sammelFreigegebene({ sd, monat: "2026-11", freigaben: {} })).toEqual([]);
  });
});
