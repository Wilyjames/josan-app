// ============================================================
//  11.11.2026 · M1.ba-01 (audit métier, application Mitarbeiter) — les portes de Heute (Vidéo V-18, V-19, V-20 ;
//  routées à M1.c-ma1 / M1.c-ma2 le 11.11 09:01Z, jamais traitées).
//  V-20 : « N Leistungsnachweise offen » menait à la semaine en cours → la Schicht du LN que la ligne nomme.
//  V-19 : « PSA & Kleidung bestätigen » ouvrait la feuille tout en haut (PSA ~2000 px plus bas, repliée) → la
//         section PSA dépliée et montrée (Plan.jsx lit schichtZiel.abschnitt === "psa").
//  V-18 : « Unterweisung lesen und bestätigen » / Aushang « Lesen » menaient à la LISTE de Team → le groupe / le
//         Schwarzes Brett ouverts (cible de départ de Team, teamStartUnter).
//  Le branchement de l'hôte (App.jsx : onTeamGruppe, onBrett, abschnitt transmis à setSchichtZiel) est un RENDU
//  « FAUTE » à A ; ce banc tient la part des modules.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { heuteBasis } from "../heuteBasis.js";
import { teamStartUnter } from "../../maTeamB1/teamZiel.js";

const lies = (rel) => readFileSync(new URL(rel, import.meta.url), "utf8");

describe("V-20 · la ligne LN ouvre la Schicht concernée", () => {
  const ln = [{ weekTag: "2026-W45", tag: 2, block: 3, datum: "2026-11-04", baustelle: "BS-014", status: "angefordert" },
    { weekTag: "2026-W44", tag: 0, block: 1, datum: "2026-10-26", baustelle: "BS-009", status: "angefordert" }];
  it("onSchicht reçoit semaine, Kasten et jour du LN que la ligne montre (lnReihenfolge : refusés, puis le plus récent)", () => {
    const onSchicht = vi.fn(); const onPlan = vi.fn();
    const z = heuteBasis({ lnFehlt: ln, onPlan, onSchicht }).find((x) => x.id === "ln");
    z.tuer();
    expect(onSchicht).toHaveBeenCalledWith({ weekTag: "2026-W45", block: 3, tag: 2, abschnitt: "ln" });
    expect(onPlan).not.toHaveBeenCalled();
  });
  it("sans Kasten connu (ancienne forme) ou sans onSchicht : le Plan, comme avant", () => {
    const onPlan = vi.fn();
    const ohne = heuteBasis({ lnFehlt: [{ weekTag: "W", tag: 1, datum: "2026-11-01", baustelle: "B" }], onPlan, onSchicht: vi.fn() }).find((x) => x.id === "ln");
    expect(ohne.tuer).toBe(onPlan);
    expect(heuteBasis({ lnFehlt: ln, onPlan }).find((x) => x.id === "ln").tuer).toBe(onPlan);
  });
  it("MaHeuteTor passe q.onSchicht à heuteBasis", () => {
    expect(lies("../MaHeuteTor.jsx")).toMatch(/heuteBasis\(\{[^}]*onSchicht: q && q\.onSchicht/);
  });
});

describe("V-19 · PSA : la section, pas le haut de la feuille", () => {
  it("la ligne PSA de Heute demande l'abschnitt « psa »", () => {
    const src = lies("../../maHeute/aufgabenQuellen.js");
    const zeile = src.split("\n").find((l) => l.includes('verb: "PSA & Kleidung bestätigen"'));
    const folge = src.slice(src.indexOf(zeile), src.indexOf(zeile) + zeile.length + 400);
    expect(folge).toMatch(/onSchicht\(\{ \.\.\.s, abschnitt: "psa" \}\)/);
  });
  it("Plan.jsx : abschnitt « psa » → la section PSA s'ouvre (open = true) et vient à l'écran", () => {
    const p = lies("../../maDesign2/plan/Plan.jsx");
    expect(p).toMatch(/setZielPsa\(schichtZiel\.abschnitt === "psa" \? e\.id : null\)/);
    expect(p).toMatch(/psaZiel=\{zielPsa === offenE\.id\}/);
    expect(p).toMatch(/<ul className="mx-psa-l" ref=\{psaRef\}>/);
    expect(p).toMatch(/psaRef\.current\.closest\("details"\)[^\n]*el\.open = true;[^\n]*scrollIntoView/);
  });
});

describe("V-18 · Unterweisung / Aushang : le groupe, le Brett", () => {
  it("teamStartUnter : groupe, Brett, rien ; le groupe reste fermé en vue empruntée", () => {
    expect(teamStartUnter({ gruppe: "g-7" })).toEqual({ art: "gruppe", id: "g-7" });
    expect(teamStartUnter({ gruppe: "g-7" }, { nurLesen: true })).toBe(null);
    expect(teamStartUnter({ brett: true })).toEqual({ art: "brett", id: null });
    expect(teamStartUnter({ id: "kraftstoff", label: "Kraftstoff" })).toBe(null);
    expect(teamStartUnter(null)).toBe(null);
  });
  it("Team ouvre ce sous-écran au montage, sans ouvrir le chantier d'office", () => {
    const t = lies("../../maTeamB1/TeamMaB1.jsx");
    expect(t).toMatch(/const startUnter = startKonv \? null : teamStartUnter\(startAbteilung, \{ nurLesen \}\)/);
    expect(t).toMatch(/const startUnterRef = useRef\(startUnter\);/);
    expect(t).toMatch(/startUnterRef\.current = null; standardOffen\.current = true; setUnter\(u\); setAnsicht\("unter"\);/);
  });
  it("Heute transmet onTeamGruppe à la liste, et « Lesen » prend q.onBrett quand l'hôte le donne", () => {
    expect(lies("../MaHeute.jsx")).toMatch(/onTeamGruppe: \(q && q\.onTeamGruppe\) \|\| null/);
    expect(lies("../MaHeuteTor.jsx")).toMatch(/onAushaenge=\{q && q\.onBrett \? \(\) => q\.onBrett\(\)/);
  });
});
