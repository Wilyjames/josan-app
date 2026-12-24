// ============================================================
//  Planspiel 1215 · H2 — banc du geste « Netz steuern » (netzSteuerung.js). Données inventées.
//  steuerungRepository (tagesbericht/netzVorschlaege.js) est remplacé par des espions. La Probe = la simulation du jumeau
//  (entwurfAuswerten + simuliereEinstellung, les vraies fonctions), SANS annonce. « Ja » = les deux boutons de
//  NetzSteuerung.jsx : simulationMelden puis anwenden, avec les mêmes arguments ; jamais sans Probe du même brouillon.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const { REPO } = vi.hoisted(() => ({ REPO: {
  verlauf: vi.fn(), versionen: vi.fn(), zurueck: vi.fn(), fortsetzen: vi.fn(),
  simulationMelden: vi.fn(async () => ({ simulation_id: "sim-1", gueltig_bis: "2026-12-15T10:30:00Z" })),
  anwenden: vi.fn(async () => ({ version: 8 })),
} }));
vi.mock("../../../tagesbericht/netzVorschlaege.js", () => ({ steuerungRepository: REPO }));

import { STANDARD } from "../../../../lib/zwilling/reglerSimulation.js";
import { entwurfAuswerten, ergebnisKurz } from "../../../tagesbericht/netzSteuerung.js";
import * as netz from "../netzSteuerung.js";

const STICHTAG = "2026-11-30";
const VERLAUF = { format: 1, stichtag: STICHTAG, von: "2026-11-02", tage: 28, stand: "abc123", einstellungen: { version: 7, werte: { ...STANDARD, testmodus: false } }, stufen: [],
  ablaeufe: [{ id: "arbeitsunfall", schritte: [{ nr: 1, funktion_id: "einsatzleitung", frist_werktage: 0 }, { nr: 2, funktion_id: "verwaltung", frist_werktage: 1 }] }],
  schutz: { "ablauf:arbeitsunfall": null, "schritt:arbeitsunfall#1": null, "schritt:arbeitsunfall#2": null }, feiertage: [],
  funktionen: [{ id: "einsatzleitung", ohne_traeger: [], ohne_vertretung: [] }, { id: "verwaltung", ohne_traeger: [], ohne_vertretung: [] }], gf_anzahl: 2, vorschlaege: [], vorgaenge: [], aktionen: [], dossiers: [] };
const ENTWURF = { werte: {}, stufen: { "ablauf|arbeitsunfall|erinnern": 2 } };
const GRUND = "Weniger Glocken (erfunden)";
const RECHTE = { netzLeitung: true };
const SCHREIBEN = ["simulationMelden", "anwenden", "zurueck", "fortsetzen"];
beforeEach(() => { for (const f of Object.values(REPO)) f.mockClear(); });

describe("netz · darf", () => {
  it("Leitung des Netzes : Administrator und Geschäftsführung ; sonst nur lesen", () => {
    expect(netz.darf("chefin", RECHTE)).toBe(true);
    expect(netz.darf("master", RECHTE)).toBe(true);
    expect(netz.darf("einsatzleiter", RECHTE)).toBe(false);
    expect(netz.darf("chefin", { netzLeitung: false })).toBe(false);
  });
});

describe("netz · probe schreibt nichts", () => {
  it("vier Wochen nachgespielt, keine Meldung an den Server", () => {
    const p = netz.probe({ entwurf: ENTWURF, grund: GRUND }, { verlauf: VERLAUF });
    expect(p).toMatchObject({ ok: true, geschrieben: false });
    expect(p.auswertung.p_stufen).toEqual([{ art: "ablauf", element: "arbeitsunfall", aktion: "erinnern", stufe: 2 }]);
    expect(p.kurz).toEqual(ergebnisKurz(p.ergebnis));
    expect(p.satz).toBe("Probe · nichts wird gespeichert: vier Wochen nachgespielt, 1 Änderung.");
    for (const f of SCHREIBEN) expect(REPO[f]).not.toHaveBeenCalled();
  });
  it("Grund zu lang, ohne Änderung, ohne Verlauf : abgelehnt", () => {
    expect(netz.probe({ entwurf: ENTWURF, grund: "x".repeat(301) }, { verlauf: VERLAUF }).nein).toBe("Der Grund ist zu lang (höchstens 300 Zeichen)."); expect(netz.probe({ entwurf: ENTWURF, grund: "" }, { verlauf: VERLAUF }).ok).toBe(true);
    expect(netz.probe({ entwurf: { werte: {}, stufen: {} }, grund: GRUND }, { verlauf: VERLAUF }).ok).toBe(false);
    expect(netz.probe({ entwurf: ENTWURF, grund: GRUND }, {}).ok).toBe(false);
    for (const f of SCHREIBEN) expect(REPO[f]).not.toHaveBeenCalled();
  });
});

describe("netz · ja : Simulieren melden, dann Übernehmen (NetzSteuerung.jsx)", () => {
  it("dieselben Argumente wie simulieren() und uebernehmen()", async () => {
    const p = netz.probe({ entwurf: ENTWURF, grund: GRUND }, { verlauf: VERLAUF });
    const r = await netz.ja({ entwurf: ENTWURF, grund: `  ${GRUND} ` }, { profil: "chefin", rechte: RECHTE, verlauf: VERLAUF, probe: p });
    expect(r).toEqual({ version: 8 });
    const a = entwurfAuswerten(VERLAUF, ENTWURF);
    expect(REPO.simulationMelden.mock.calls).toEqual([[{ werte: a.p_werte, stufen: a.p_stufen, version: 7, ergebnis: { ...ergebnisKurz(p.ergebnis), verlauf_stand: "abc123", verlauf_tage: 28 } }]]);
    expect(REPO.anwenden.mock.calls).toEqual([[{ werte: a.p_werte, stufen: a.p_stufen, grund: GRUND, version: 7, simulation: "sim-1" }]]);
  });
  it("ohne Probe oder Entwurf seit der Probe geändert : « Erst simulieren. », kein Aufruf", async () => {
    expect(await netz.ja({ entwurf: ENTWURF, grund: GRUND }, { profil: "chefin", rechte: RECHTE, verlauf: VERLAUF })).toMatchObject({ code: "55000", text: "Erst simulieren." });
    const p = netz.probe({ entwurf: ENTWURF, grund: GRUND }, { verlauf: VERLAUF });
    const anders = { werte: {}, stufen: { "ablauf|arbeitsunfall|erinnern": 1 } };
    expect(await netz.ja({ entwurf: anders, grund: GRUND }, { profil: "chefin", rechte: RECHTE, verlauf: VERLAUF, probe: p })).toMatchObject({ code: "55000" });
    for (const f of SCHREIBEN) expect(REPO[f]).not.toHaveBeenCalled();
  });
  it("Meldung abgelehnt : kein Übernehmen", async () => {
    REPO.simulationMelden.mockResolvedValueOnce({ fehler: "nein", code: "42501" });
    const p = netz.probe({ entwurf: ENTWURF, grund: GRUND }, { verlauf: VERLAUF });
    const r = await netz.ja({ entwurf: ENTWURF, grund: GRUND }, { profil: "master", rechte: RECHTE, verlauf: VERLAUF, probe: p });
    expect(r).toMatchObject({ code: "42501", schritt: "simulieren", text: "Nur die Geschäftsführung steuert das Netz." });
    expect(REPO.anwenden).not.toHaveBeenCalled();
  });
  it("ohne Recht : kein Aufruf", async () => {
    const p = netz.probe({ entwurf: ENTWURF, grund: GRUND }, { verlauf: VERLAUF });
    expect(await netz.ja({ entwurf: ENTWURF, grund: GRUND }, { profil: "teamleiter", rechte: RECHTE, verlauf: VERLAUF, probe: p })).toMatchObject({ code: "42501", lokal: true });
    for (const f of SCHREIBEN) expect(REPO[f]).not.toHaveBeenCalled();
  });
});
