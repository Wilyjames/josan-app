// ============================================================
//  REV-KOORDINATION 1111 · 066-F3 — « ⛔ Mitarbeiter nicht planbar » nomme la personne.
//
//  Joué sur les VRAIS calculs des deux cockpits (`useGfZahlen` de GfCockpit,
//  `useKennzahlen` de TeamleiterBereich), hooks de données simulés, `nichtPlanbar`
//  réelle, file `kompassFuerProfil` réelle. Avant : la source était le seul compte
//  (`npl.length`) et la carte ne disait ni qui ni combien. DONNÉES INVENTÉES.
// ============================================================
import { createElement } from "react";
import { describe, it, expect, vi, beforeAll, afterAll } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const MA = [{ id: "m-a", name: "A. Muster" }, { id: "m-b", name: "B. Beispiel" }];
const AUF = { id: "t-auf", name: "Aufenthaltstitel Muster", kategorie: "aufenthalt_arbeit", pflicht: true, warnungTage: [30, 7], voraussetzungFuerFunktionen: [] };
const g = { status: "geprueft", wer: "Verwaltung Muster", am: "2026-01-01T08:00:00Z" };
const DOK = [
  { id: "d-a", mitarbeiterId: "m-a", typId: "t-auf", ablaufAm: "2026-11-08", pruefung: g },
  { id: "d-b", mitarbeiterId: "m-b", typId: "t-auf", ablaufAm: "2028-01-01", pruefung: g },
];

vi.mock("@tanstack/react-query", async (orig) => ({ ...(await orig()), useQuery: () => ({ data: undefined }), useQueryClient: () => ({ getQueryData: () => undefined }) }));
vi.mock("../../modules/fuhrpark/hooks.js", () => ({ useFuhrpark: () => ({ kfzKosten: [], fahrzeuge: [] }) }));
vi.mock("../../modules/verwaltung/hooks.js", () => ({ useVerwaltung: () => ({ maDokumente: DOK, dokumentTypen: [AUF], maFunktionen: {}, kostenPositionen: [] }) }));
vi.mock("../../modules/material/hooks.js", () => ({ useMaterial: () => ({ inventar: [], bewegungen: [], rueckgaben: [] }) }));
vi.mock("../../modules/kraftstoff/hooks.js", () => ({ useLeitstand: () => ({ anfragen: [] }) }));
vi.mock("../../modules/bestaetigung/hooks.js", () => ({ useUnbestaetigt: () => ({ badge: 0, laedt: false }) }));
vi.mock("../../modules/datencenter/veilleQuelle.js", () => ({ useDokumentAuffaelligkeiten: () => undefined }));
vi.mock("../../modules/statistik/hooks.js", () => ({ useStatistik: () => ({}) }));
vi.mock("../../modules/statistik/lohnPforte.js", () => ({ useLohnPforte: () => true }));
vi.mock("../../modules/statistik/firmenQuellen.js", () => ({ useFirmenQuellen: () => ({ data: undefined }) }));

const { useGfZahlen } = await import("../../modules/koordination/components/GfCockpit.jsx");
const { useKennzahlen } = await import("../../modules/koordination/components/TeamleiterBereich.jsx");
const { weltFuerKoordination } = await import("../../modules/koordination/sichten.js");
const { kompassFuerProfil } = await import("../../lib/kompass.js");
const { entscheidungen } = await import("../../lib/entscheidungen.js");

function messe(hook, args) {
  let out = null;
  const Sonde = () => { out = hook(args); return null; };
  renderToStaticMarkup(createElement(Sonde));
  return out;
}
const karten = (profil, welt) => {
  const k = kompassFuerProfil(profil, welt, { jetzt: new Date() });
  const liste = (k && (k.aufgaben || k.liste || k)) || [];
  return (Array.isArray(liste) ? liste : []).filter((a) => a.regel === "ma_nicht_planbar");
};
const sichtbar = (a) => [a.baustelle, a.person, ...(a.objekte || []), a.anzahl > 1 ? String(a.anzahl) : null].filter(Boolean).join(" · ");

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-11T09:00:00")); });
afterAll(() => vi.useRealTimers());

describe("066-F3 · la carte « nicht planbar » nomme la personne gesperrt", () => {
  it("Zahlen-Cockpit (GF) : la source porte le nom, la carte le montre, le Digest garde le compte", () => {
    const z = messe(useGfZahlen, { data: { weeks: [], stammdaten: { mitarbeiter: MA } }, mitarbeiter: MA });
    expect(z.digest.maNichtPlanbar).toBe(1);
    const k = karten("chefin", z.welt);
    expect(k.length).toBeGreaterThan(0);
    expect(k.map(sichtbar).join(" | ")).toContain("A. Muster");
    expect(k.map(sichtbar).join(" | ")).not.toContain("B. Beispiel");
  });
  it("Teamleiter-Bereich : même fait, même nom", () => {
    const kz = messe(useKennzahlen, { ko: { todos: [] }, mitarbeiter: MA, einstellungen: { mitarbeiter: MA } });
    expect(kz.maNichtPlanbar.map((x) => x.person)).toEqual(["A. Muster"]);
    const e = entscheidungen(weltFuerKoordination({ jetzt: new Date(), maNichtPlanbar: kz.maNichtPlanbar }))
      .filter((x) => x.regel === "ma_nicht_planbar");
    expect(e.length).toBe(1);
    expect(JSON.stringify(e[0])).toContain("A. Muster");
  });
});
