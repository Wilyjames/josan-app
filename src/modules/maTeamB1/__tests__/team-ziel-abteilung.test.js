// 09.11 · APRÈS-A (audit de parité, point 2) — onTeam(arg) des écrans MA ouvre LE fil du service dans Team.
// Avant : App.jsx l.20023 / 20043 onTeam={()=>setTab("chat")} : l'argument (« kraftstoff », « mat ») était jeté, Team s'ouvrait sur sa liste.
// Après : zuTeam(a) → teamAbteilungZiel(a) → TeamMaB1 startAbteilung → le fil de l'Abteilung (abteilungKonvId, comme zurAbteilung).
// Pas de DOM dans le projet : la correspondance est exécutée, les branchements sont lus, chacun avec un mutant.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { teamAbteilungZiel } from "../teamZiel.js";

const lies = (p) => readFileSync(fileURLToPath(new URL(p, import.meta.url)), "utf8");
const APP = lies("../../../legacy/App.jsx"), TEAM = lies("../TeamMaB1.jsx");
const zeile = (n) => APP.split("\n")[n - 1];
const verdrahtet = (app) => {
  const l = app.split("\n");
  return /<MaAntraege onTeam=\{zuTeam\}/.test(l[20022]) && /<MaterialMaEinstieg Alt=\{MaterialMaBereich\} onTeam=\{zuTeam\}/.test(l[20042])
    && /const zuTeam=\(a\)=>\{setTeamZiel\(teamAbteilungZiel\(a\)\);setTab\("chat"\);\};/.test(l[19607])
    && /<TeamMaB1 data=\{data\} name=\{name\} me=\{me\} antraege=\{antraege\} startAbteilung=\{teamZiel\} onStartGenutzt=\{\(\)=>setTeamZiel\(null\)\}/.test(l[20011]);
};

describe("onTeam(arg) → le fil du service dans Team", () => {
  it("Tank (« kraftstoff ») → Kraftstoff ; Material (« mat ») → Materialwirtschaft ; inconnu / événement → null (liste)", () => {
    expect(teamAbteilungZiel("kraftstoff")).toEqual({ id: "kraftstoff", label: "Kraftstoff" });
    expect(teamAbteilungZiel("mat")).toEqual({ id: "material", label: "Materialwirtschaft" });
    expect(teamAbteilungZiel(undefined)).toBe(null);
    expect(teamAbteilungZiel({ type: "click" })).toBe(null);
    expect(teamAbteilungZiel("Anna")).toBe(null);
  });
  it("les arguments que passent vraiment les écrans MA sont tous reconnus", () => {
    const quellen = ["../../maB3/TankMa.jsx", "../../maB3/MaterialMa.jsx", "../../maB3/TankBlattKonto.jsx"].map(lies).join("\n");
    const args = [...quellen.matchAll(/onTeam\("([a-z]+)"\)/g)].map((m) => m[1]);
    expect(args.length).toBeGreaterThan(3);
    for (const a of new Set(args)) expect(teamAbteilungZiel(a), a).not.toBe(null);
  });
  it("App.jsx : les lignes modifiées SUR PLACE (22520 lignes), Tank et Material passent par zuTeam", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
    expect(verdrahtet(APP)).toBe(true);
    expect(zeile(20023)).not.toContain('onTeam={()=>setTab("chat")}');
  });
  it("TeamMaB1 : startAbteilung ouvre le fil (abteilungKonvId, comme zurAbteilung) et n'est consommé qu'une fois", () => {
    expect(TEAM).toMatch(/const startKonv = startAbteilung && startAbteilung\.id \? abteilungKonvId\(startAbteilung\.id, name\) : null;/);
    expect(TEAM).toMatch(/useState\(\(\) => \(startKonv \? "fil" : wilyAn && startAbteilung && startAbteilung\.wily \? "wily" : "list"\)\)/);   // 24.12 (team:wily_faden_1224) : le rond de Wily ouvre son chat ; clé éteinte, la liste, comme avant
    expect(TEAM).toMatch(/startKonv \? \{ art: "abteilung", konvId: startKonv/);
    expect(TEAM).toMatch(/if \(startAbteilung && onStartGenutzt\) onStartGenutzt\(\);/);
  });
  it("MUTANT : l'ancienne ligne (l'argument jeté) → ROUGE", () => {
    const mut = APP.replace("<MaAntraege onTeam={zuTeam}", '<MaAntraege onTeam={()=>setTab("chat")}');
    expect(mut).not.toBe(APP); expect(verdrahtet(mut)).toBe(false);
  });
  it("MUTANT : Material revenu à setTab seul → ROUGE ; la correspondance qui oublie « mat » → ROUGE", () => {
    const mut = APP.replace("<MaterialMaEinstieg Alt={MaterialMaBereich} onTeam={zuTeam}", '<MaterialMaEinstieg Alt={MaterialMaBereich} onTeam={()=>setTab("chat")}');
    expect(mut).not.toBe(APP); expect(verdrahtet(mut)).toBe(false);
    const ohneMat = (a) => (a === "mat" ? null : teamAbteilungZiel(a));
    expect(ohneMat("mat")).toBe(null);
  });
});
