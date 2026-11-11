// (vert depuis A.l-zero 11.11.2026, ex-.rouge) la loupe (Suche in der ganzen App) écrit sous chaque écran le code INTERNE du groupe NAV
// (« SMART », « TEAM », « STEUERUNG », « PROTOKOLL ») et ne trouve pas un écran par le nom de son Ressort
// tel que la barre latérale l'écrit (« Assistenz », « Mein Konto », « Controlling », « Protokoll & Archiv »)
// — à verdir par la correction dans src/lib/globalSuche.js (boucle `schirme`, ~l. 147-152) : prendre le
// titre du Ressort par `zentraleVon(s.view)` (src/modules/gemeinsam/zentralen.js), comme le fil d'Ariane
// le fait déjà (src/modules/navigation/NavFaden.jsx:17, « VARIANTE »).
//
// PARCOURS 020 (Teamleiter, téléphone 390×844, 11.11.2026), monde de banc local : loupe → « Archiv » →
// « Nichts gefunden. » ; « Konto » → « Mein Konto · Bildschirm · TEAM » ; « Lage » → « Bildschirm · SMART » ;
// au bureau, « ma » met « Lage » en tête (le code caché « SMART » contient « ma »).
// Les entrées `schirme` sont celles qu'App.jsx:5603 construit depuis NAV (App.jsx:3483-3500).
import { describe, it, expect } from "vitest";
import { sucheAlles } from "../../lib/globalSuche.js";

const SCHIRME = [
  { view: "verlauf", label: "Verlauf (wer hat was getan)", gruppe: "PROTOKOLL" },
  { view: "dokumentation", label: "Dokumentation", gruppe: "PROTOKOLL" },
  { view: "konto", label: "Mein Konto", gruppe: "TEAM" },
  { view: "finanzen", label: "Kosten & Erlöse", gruppe: "STEUERUNG" },
  { view: "lage", label: "Lage", gruppe: "SMART" },
];
const allow = SCHIRME.map((s) => s.view);
const bildschirme = (q) => sucheAlles(q, { schirme: SCHIRME, allow }).filter((r) => r.art === "Bildschirm");

describe("PARCOURS 020 · la loupe parle avec les mots de la barre latérale", () => {
  it("« Archiv » trouve le Verlauf et la Dokumentation (Ressort « Protokoll & Archiv »)", () => {
    expect(bildschirme("archiv").map((r) => r.view).sort()).toEqual(["dokumentation", "verlauf"]);
  });
  it("« Controlling » trouve Kosten & Erlöse", () => {
    expect(bildschirme("controlling").map((r) => r.view)).toContain("finanzen");
  });
  it("la ligne d'un écran nomme son Ressort, jamais le code interne du groupe", () => {
    const konto = bildschirme("konto").find((r) => r.view === "konto");
    expect(konto && konto.sub).toBe("Mein Konto");
    const verlauf = bildschirme("verlauf").find((r) => r.view === "verlauf");
    expect(verlauf && verlauf.sub).toBe("Protokoll & Archiv");
  });
  it("« ma » ne trouve pas « Lage » par le code caché « SMART » (bureau : 1er résultat de « ma » = Lage)", () => {
    expect(bildschirme("ma").map((r) => r.view)).not.toContain("lage");
  });
  it("témoin : le verrou `allow` tient toujours (écran hors profil absent)", () => {
    expect(sucheAlles("verlauf", { schirme: SCHIRME, allow: ["konto"] }).filter((r) => r.art === "Bildschirm")).toEqual([]);
  });
});
