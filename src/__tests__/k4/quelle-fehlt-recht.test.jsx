// ============================================================
//  K4-QUELLE-NOTATION · 30.10.2026 — Meldung Nr. 13 : der Material-Manager
//  sah « Quelle fehlt: state:notation ».
//
//  Kette (gemessen, Basis ad11ace5f) : PlanEdit `useNotation()` →
//  notationRepository.uebersicht → sGet("state:notation") → Zeile per RLS
//  verborgen → Dispo-Projektion (app_state_eigen_lesen) leer → `quelle_fehlt`
//  → OfflineLeiste. Ebenso Baustellen-Postfach und die Dokumentation
//  (Bücher Einsatzleitung, Koordination).
//
//  UMGESTELLT K4-NOTATION-BAU · 30.10.2026 nach dem Urteil ROT von
//  K1-PRÜFER-R (6531963988) : der erste Griff unterdrückte die ANFRAGE und
//  nahm damit still die Dispo-Projektion weg (B2), und er las das Ganz-Recht
//  aus EINEM Recht nach dem Namen des Schlüssels statt aus der Lesezeile der
//  Matrix (B1). Das Soll ist jetzt :
//  ① material (ohne Menü-Recht) : die Anfrage geht weiter raus, und das Band
//    nennt die eingeschränkte Sicht — keinen Lesefehler ;
//  ② eine Rolle MIT dem Recht, die trotzdem eine leere Projektion bekommt
//    (echter Lesefehler) : das Band bleibt ;
//  ③ ein fehlendes Ganz-Recht (auch fuhrpark/verwaltung) : kein Lesefehler.
//  Die Rechte kommen aus der Tabelle (role_permissions), nie aus einer Liste ;
//  WELCHE Rechte ein Schlüssel kennt, sagt der Spiegel der Lesematrix
//  (kvLeseRecht.js#STATE_GANZ_RECHTE) — Bank quelle-fehlt-lesematrix.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterAll } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const ANFRAGEN = [];
vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
// useQuery : was TanStack täte — eine Abfrage mit `enabled !== false` läuft (queryFn wird gerufen).
vi.mock("@tanstack/react-query", async (orig) => {
  const echt = await orig();
  return { ...echt, useQuery: (o) => { if (o && o.enabled !== false && typeof o.queryFn === "function") { ANFRAGEN.push(o.queryKey); try { Promise.resolve(o.queryFn()).catch(() => {}); } catch { /* egal */ } } return { data: undefined, isLoading: false }; } };
});

const { setRechteZeilen, setRechteKatalog } = await import("../../lib/rechteSpeicher.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { eigenLesen, quelleWiederDa } = await import("../../lib/kvEigen.js");
const { notationRepository } = await import("../../modules/notation/repository.js");
const { useNotation } = await import("../../modules/notation/hooks.js");
const OfflineLeiste = (await import("../../components/OfflineLeiste.jsx")).default;

// Eine Rechtetabelle wie role_permissions nach 20261029180500 : *.daten_lesen bei den Menü-Inhabern.
// (Fixture des Banks — der Code liest nur die Tabelle.)
const ZEILEN = [
  ...["administrator", "geschaeftsfuehrung", "teamleiter", "einsatzleiter"].map((rolle) => ({ rolle, permission: "notation.daten_lesen" })),
  ...["administrator", "geschaeftsfuehrung", "fuhrpark"].map((rolle) => ({ rolle, permission: "fuhrpark.daten_lesen" })),
  ...["administrator", "geschaeftsfuehrung", "verwaltung"].map((rolle) => ({ rolle, permission: "verwaltung.daten_lesen" })),
  ...["administrator", "geschaeftsfuehrung", "lohn"].map((rolle) => ({ rolle, permission: "schreiben.abschluss" })),
  ...["administrator", "geschaeftsfuehrung", "lohn", "teamleiter"].map((rolle) => ({ rolle, permission: "schreiben.durchfuehrung" })),
  { rolle: "materialwirtschaft", permission: "ansicht.material" },
];
// Die benannten Ausnahmen der Lesezeile gehören in den Katalog (gesät in
// 20261028030000:251) : erst wenn die Tabelle zu JEDEM Recht der Zeile etwas
// sagt, ist ein Nein ein gewusstes Nein (kvLeseRecht.js#kvGanzLesbar).
const KATALOG = ["notation.daten_lesen", "fuhrpark.daten_lesen", "verwaltung.daten_lesen",
  "schreiben.durchfuehrung", "schreiben.abschluss", "ansicht.material"];

// Der Server : die Projektion ist leer, der Schlüssel trägt Daten → quelle_fehlt.
const serverLeer = { rpc: async () => ({ data: { value: "{}", version: 3, quelle_fehlt: true }, error: null, status: 200 }) };
const serverVerweigert = { rpc: async () => ({ data: null, error: { code: "42501", message: "permission denied" }, status: 403 }) };

let spion;
beforeEach(() => {
  ANFRAGEN.length = 0;
  setRechteKatalog(KATALOG); setRechteZeilen(ZEILEN);
  for (const k of ["state:notation", "state:fuhrpark", "state:verwaltung"]) quelleWiederDa(k);
  spion && spion.mockRestore();
  spion = vi.spyOn(notationRepository, "uebersicht").mockResolvedValue({ bewertungEreignisse: [], stellungnahmen: [] });
  globalThis.window = globalThis.window || {};
  globalThis.window.storage = globalThis.window.storage || { get: async () => null };
});
afterAll(() => { spion && spion.mockRestore(); setRechteZeilen([]); setRechteKatalog([]); setVerlaufAkteur(null); });

const als = (drole) => setVerlaufAkteur({ name: "Bank " + drole, rolle: drole, drole });
function PlanLeser() { useNotation(); return null; }
const planRendern = () => renderToStaticMarkup(createElement(PlanLeser));
const band = () => renderToStaticMarkup(createElement(OfflineLeiste));
const notationAnfragen = () => ANFRAGEN.filter((k) => Array.isArray(k) && k[0] === "notation").length + spion.mock.calls.length;

describe("① material : die Anfrage geht raus, kein Band", () => {
  it("useNotation (PlanEdit) fragt — der Server liefert die Dispo-Projektion (ROT 6531963988 B2)", () => {
    als("material");
    planRendern();
    expect(notationAnfragen()).toBeGreaterThan(0);
  });
  it("eine LEERE Projektion ist kein Lesefehler und kein Band", async () => {
    als("material");
    await eigenLesen(serverLeer, "state:notation");
    const html = band();
    expect(html).not.toContain("Quelle fehlt");
    expect(html, "23.12.2026 : das Recht des Profils ist keine Meldung — gar kein Band").toBe("");
  });
});

describe("② eine Rolle MIT Recht : liest, und ein echter Lesefehler zeigt das Band", () => {
  it("teamleiter : useNotation fragt", () => {
    als("teamleiter");
    planRendern();
    expect(notationAnfragen()).toBeGreaterThan(0);
  });
  it("teamleiter trägt notation.daten_lesen und bekommt trotzdem eine leere Projektion : Band", async () => {
    als("teamleiter");
    await eigenLesen(serverLeer, "state:notation");
    const html = band();
    expect(html).toContain("Quelle fehlt");
    // l-revue-b (11.11.2026) — LA SOURCE EST NOMMÉE EN ALLEMAND, PAS PAR SA CLÉ.
    // L'en-tête de ce banc dit lui-même que le défaut était de voir
    // « Quelle fehlt: state:notation » ; la correction n°15 de a/l-revue-b-1111
    // (`lib/kollisionsText.js`) donne son nom de maison à sept clés, dont
    // `state:notation` → « Bewertungen ». L'attente est donc l'INTENTION de ce
    // cas, et elle est plus serrée qu'avant : la source est nommée, et la clé
    // technique n'apparaît plus.
    expect(html).toContain("Bewertungen");
    expect(html).not.toContain("state:notation");
  });
});

describe("③ eine Verweigerung wegen Recht ist kein « Quelle fehlt »", () => {
  it("material · state:fuhrpark ohne Ganz-Recht : kein Lesefehler", async () => {
    als("material");
    await eigenLesen(serverLeer, "state:fuhrpark");
    const html = band();
    expect(html).not.toContain("Quelle fehlt");
    expect(html, "23.12.2026 : das Recht des Profils ist keine Meldung — gar kein Band").toBe("");
  });
  it("ein 403/42501 wirft und meldet nichts", async () => {
    als("teamleiter");
    await expect(eigenLesen(serverVerweigert, "state:notation")).rejects.toBeTruthy();
    expect(band()).not.toContain("Quelle fehlt");
  });
  it("fuhrpark trägt fuhrpark.daten_lesen : ein leerer Lesebefund bleibt sichtbar", async () => {
    als("fuhrpark");
    await eigenLesen(serverLeer, "state:fuhrpark");
    expect(band()).toContain("Quelle fehlt");
  });
});

describe("④ kein Leser von state:notation wird mehr unterdrückt (ROT 6531963988 B1/B2)", () => {
  const lies = (p) => readFileSync(fileURLToPath(new URL("../../" + p, import.meta.url)), "utf8");
  it("Baustellen-Postfach : die Abfrage hängt an keinem Recht", () => {
    const s = lies("modules/dateien/components/BaustellenPostfach.jsx");
    expect(s).toMatch(/queryKey: \["notation", "raw"\]/);
    expect(s).not.toMatch(/queryKey: \["notation", "raw"\][^\n]*enabled:/);
  });
  it("Dokumentation : Einsatzleitung und Koordination lesen notation ohne Riegel", () => {
    const s = lies("modules/dokumentation/repository.js");
    expect((s.match(/sGet\(NOTATION_KEY, \{\}\)/g) || []).length).toBe(2);
    expect(s).not.toMatch(/kvLesenErlaubt\(NOTATION_KEY\)/);
  });
});
