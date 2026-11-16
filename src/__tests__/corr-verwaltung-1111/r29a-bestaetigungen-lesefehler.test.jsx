// ============================================================
//  R29A-2 (11.11.2026) — PERSONAL › BESTÄTIGUNGEN : UNE LECTURE TOMBÉE N'EST
//  PAS UN DOSSIER VIDE.
//
//  `sGet` ne jette pas : quand la lecture de `state:conf2` ou `state:warueck`
//  tombe, il rend le repli (`{}` / `[]`) et note le Lesefehler
//  (lib/leseFehler.js). L'onglet affirmait alors « Keine erfasste Bestätigung
//  für diesen Mitarbeiter. » / « Keine erfasste Rückmeldung. » — dans le
//  document qu'on vient lire quand une Schicht est contestée. Son propre
//  commentaire promettait « l'écran le DIT plus bas » ; rien ne le disait.
//
//  Attendu : la forme d'erreur de la maison (`LeseFehlerHinweis`, « Konnte
//  nicht geladen werden … », « Erneut laden »), jamais l'affirmation du vide.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import BestaetigungenTab from "../../modules/verwaltung/components/BestaetigungenTab.jsx";
import { leseFehlerMelden, _leseFehlerVergessen } from "../../lib/leseFehler.js";

const MA = [{ id: "r29a", name: "R29A, Anna" }];
const html = () => renderToStaticMarkup(<BestaetigungenTab mitarbeiter={MA} maId="r29a" weeks={[]} conf2={{}} rueck={[]} />);
const LEER_B = "Keine erfasste Bestätigung für diesen Mitarbeiter.";
const LEER_R = "Keine erfasste Rückmeldung.";
const FEHLER = "Konnte nicht geladen werden";

afterEach(() => _leseFehlerVergessen());

describe("R29A-2 · Bestätigungen : lecture tombée ≠ rien d'erfasst", () => {
  it("témoin : lecture passée, rien d'erfasst → les deux phrases du vide", () => {
    const h = html();
    expect(h).toContain(LEER_B);
    expect(h).toContain(LEER_R);
    expect(h).not.toContain(FEHLER);
  });

  it("state:conf2 non lu → pas de « Keine erfasste Bestätigung », la forme d'erreur avec « Erneut laden »", () => {
    leseFehlerMelden("state:conf2", new Error("Failed to fetch"));
    const h = html();
    expect(h).not.toContain(LEER_B);
    expect(h).toContain(FEHLER);
    expect(h).toContain("Erneut laden");
    expect(h, "les Rückmeldungen, elles, ont été lues").toContain(LEER_R);
  });

  it("state:warueck non lu → pas de « Keine erfasste Rückmeldung »", () => {
    leseFehlerMelden("state:warueck", new Error("Failed to fetch"));
    const h = html();
    expect(h).not.toContain(LEER_R);
    expect(h).toContain(FEHLER);
    expect(h, "les confirmations, elles, ont été lues").toContain(LEER_B);
  });

  it("la tuile « Stellvertretend bestätigt » n'affirme pas 0 sur une lecture tombée", () => {
    leseFehlerMelden("state:conf2", new Error("Failed to fetch"));
    expect(html()).not.toMatch(/data-testid="bestaetigungen-vertreten"[^>]*>0</);
  });
});
