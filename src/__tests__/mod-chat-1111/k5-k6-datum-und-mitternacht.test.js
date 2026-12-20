// ============================================================
//  11.11.2026 · audit du domaine chat · K5 et K6 — DEUX DATES FAUSSES.
//
//  K5 · La boîte des Abteilungen écrivait la date du dernier message dans la
//  langue DU NAVIGATEUR (`toLocaleDateString(undefined, …)`) : sur un poste
//  réglé en anglais (US), le 4 mars s'affichait « 03/04/25 » — lu en Allemagne
//  comme le 3 avril. Tout le reste de l'app écrit en `activeLocale()` (de-DE).
//
//  K6 · La liste des chantiers du Mitarbeiter gardait le « aujourd'hui » du
//  moment où elle avait été calculée : une app restée ouverte la nuit montrait
//  encore « aktiv » le chantier de la veille, jusqu'au prochain changement du
//  plan. Le jour entre maintenant dans la mémoire du calcul.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { miniReact, reactErsetzen, textVon } from "./_mini.js";
import { emptyBlock } from "../../lib/woche.js";

afterEach(() => { vi.useRealTimers(); vi.resetModules(); vi.doUnmock("react"); vi.doUnmock("../../modules/chat/hooks.js"); vi.doUnmock("@tanstack/react-query"); });

describe("K5 · Posteingang : das Datum steht deutsch da", () => {
  it("04.03. bleibt 04.03. — auch wenn der Browser englisch eingestellt ist", async () => {
    vi.resetModules();
    const mini = miniReact();
    reactErsetzen(mini);
    const fil = { konvId: "a_lohn_jonas-probe", abteilungId: "lohn", abteilung: { id: "lohn", label: "Lohnbuchhaltung", ikone: "💶" },
      wer: "Jonas Probe", maId: "ma-1", anzahl: 2, ungelesen: 1, letzteTs: "2025-03-04T10:15:00", letzterText: "Frage zur Abrechnung", vomBuero: false, archiviert: false };
    vi.doMock("../../modules/chat/hooks.js", async (orig) => ({ ...(await orig()), useAbteilungPosteingang: () => [fil] }));
    // K-PREEX-5 (20.12) : depuis fix:dossier_audit_3_1219 (30f6256a3f), DispoPosteingang appelle useQueryClient (AUS compris) ; le vrai
    //  react-query lit le React d'origine, pas miniReact → null. Un client neutre (getQueryState : rien), comme un cache vide.
    vi.doMock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQueryClient: () => ({ getQueryState: () => undefined }) }));
    const { default: DispoPosteingang } = await import("../../modules/chat/components/DispoPosteingang.jsx");
    mini.start();
    const text = textVon(DispoPosteingang({ drole: "lohn", michId: "d:lohn", michName: "Lena Probe" }));
    expect(text).toContain("04.03.25");
    expect(text).not.toContain("03/04/25");
  });
});

describe("K6 · nach Mitternacht ist gestern vorbei", () => {
  const mkPers = () => ({ perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) });
  function welt() {
    const b0 = emptyBlock();
    b0.titles[0] = "Bf Nord";
    b0.days[0] = { ...b0.days[0], uhrzeit: "07:00-15:00", kunde: "Kunde A" };
    b0.pers = [mkPers(), mkPers()];
    b0.pers[0].perDay[0] = { funktion: "100 SI", gemeldet: "Anna Muster", abgerechnet: "", auto: "" };
    b0.pers[1].perDay[0] = { funktion: "150 SA", gemeldet: "Ben Klar", abgerechnet: "", auto: "" };
    return { weeks: [{ tag: "13.07-19.07.26", monday: new Date(2026, 6, 13).toISOString(), blocks: [b0] }], stammdaten: { mitarbeiter: [] } };
  }

  it("dieselben Daten, ein Tag später → die Baustelle von gestern ist archiviert", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 6, 13, 23, 50));
    vi.resetModules();
    const mini = miniReact();
    reactErsetzen(mini);
    const { useMaBaustellen: baustellen, useMaSchichten: schichten } = await import("../../modules/chat/hooks.js");
    const data = welt();
    const beide = () => ({ b: baustellen(data, "Anna Muster"), s: schichten(data, "Anna Muster") });
    const rendern = () => { mini.start(); return beide(); };
    const abends = rendern();
    expect(abends.b).toHaveLength(1);
    expect(abends.b[0].archiviert).toBe(false);
    expect(rendern().b, "gleicher Tag : dieselbe Liste, nicht neu gerechnet").toBe(abends.b);
    vi.setSystemTime(new Date(2026, 6, 14, 0, 10));
    const nachts = rendern();
    expect(nachts.b[0].archiviert, "die Baustelle von gestern steht noch als aktiv da").toBe(true);
    expect(nachts.s[0].archiviert).toBe(true);
  });
});
