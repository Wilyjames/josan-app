// 09.11 · KOMM-12 — le propriétaire : « l'intégration des Anfragen est très mauvaise … ça doit être une partie intégrante de Team ;
// dans Team tout l'ancien système doit disparaître ; tout ce qui est communication passe par Team ».
// Et : « changer la photo de “Alle Mitarbeiter” et le renommer » ; « quand on met le Vollbild, à un moment ça bugue ».
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { hauptGeste, ART_FARBE } from "../komm/anfragenTeam.js";
import { ARTEN } from "../../mitteilungen/warteschlange.js";
import { alleProfil } from "../../chat/alleProfil.js";
const lies = (r) => readFileSync(new URL(r, import.meta.url), "utf8");

describe("Team › Anfragen natif", () => {
  it("chaque sorte d'Anfrage a sa couleur Team", () => {
    expect(Object.keys(ART_FARBE).sort()).toEqual(Object.keys(ARTEN).sort());
  });
  it("le geste principal reste DANS Team pour la communication, va au module pour le traitement", () => {
    expect(hauptGeste({ art: "nachricht", faden: { konvId: "k" } })).toEqual({ art: "faden", label: "Antworten" });
    expect(hauptGeste({ art: "nachricht", maId: "m1" })).toEqual({ art: "ma", label: "Lesen" });
    expect(hauptGeste({ art: "antrag", aktionen: [{ id: "oeffnen", label: "Entscheiden", ziel: "antr" }] })).toEqual({ art: "antr", label: "Entscheiden" });
    expect(hauptGeste({ art: "kraftstoff", aktionen: [{ id: "oeffnen", label: "Prüfen", ziel: "fuel" }] })).toEqual({ art: "go", label: "Prüfen", view: "fuel" });
    expect(hauptGeste({ art: "nachricht", aktionen: [{ id: "nachrichten" }], ziel: { view: "msgs" } }).art).toBe("keins");   // jamais l'ancien écran « msgs »
    expect(hauptGeste(null).art).toBe("keins");
  });
  it("KommTeam dessine la file lui-même ; l'ancien écran (cible du portail) n'est plus posé", () => {
    const s = lies("../komm/KommTeam.jsx");
    expect(s).toContain('else if (panel === "anfr") links = <Suspense fallback={null}><AnfragenRubrik');
    expect(s).toContain('panel === "anfr" ? <Suspense fallback={null}><AnfrageDetail z={anfWahl}');
    expect(s).not.toContain("ref={anfr}");
    expect(s).toContain("if (g.art === \"faden\") { setPanel(\"post\"); setPostFaden(z.faden); setAnsicht(\"thread\"); return; }");
  });
  it("la file est la même (mêmes sources, mêmes droits) : useQuellen déplacé, MitteilungenZentrale le réutilise", () => {
    expect(lies("../../mitteilungen/components/MitteilungenZentrale.jsx")).toContain('import { useQuellen } from "../useAnfragen.js";');
    const u = lies("../../mitteilungen/useAnfragen.js");
    expect(u).toContain("export function useQuellen(");
    expect(u).toContain("anfragenWarteschlange({ drole, ansichten, schreibRechte, quellen, mitarbeiter, topics })");
  });
  it("le propriétaire (09.11) : « Anfragen reste juste avec les Anfragen des Mitarbeiter » — plus de Nachrichten dans la file de Team, ni ligne ni puce ; une rubrique Anfragen s'ouvre sur la FILE", () => {
    const u = lies("../../mitteilungen/useAnfragen.js");
    // 09.11 (le propriétaire : Nachrichten → Postfach ; capture « Unterkunft prüfen » : le besoin d'Unterkunft vient du plan, pas d'un Mitarbeiter)
    expect(u).toContain('export const NICHT_IN_TEAM = new Set(["nachricht", "unterkunft"]);');
    expect(u).toContain('const zeilen = useMemo(() => schlange.zeilen.filter((x) => !NICHT_IN_TEAM.has(x.art)), [schlange.zeilen]);');
    expect(u).toContain('const arten = useMemo(() => schlange.arten.filter((a) => !NICHT_IN_TEAM.has(a)), [schlange.arten]);');
    expect(u).toContain("return { zeilen, arten, zahlen, auffrischen,");
    const t = lies("../komm/KommTeam.jsx");
    expect(t).toContain('const panelWahl = (k) => { setPanel(k); setAnsicht("list");');
    expect(t).not.toMatch(/setAnsicht\(k === "anfr" \? "thread"/);
  });
});

describe("« Alle Mitarbeiter » · nom et photo", () => {
  it("sans serveur (migration absente) : le nom d'avant, pas de photo, aucun geste", () => {
    expect(alleProfil(null)).toEqual({ name: "Alle Mitarbeiter", beschreibung: "", bild: null, darfVerwalten: false, vomServer: false });
    expect(alleProfil({ name: "Crew", bild: "https://x/y.png", darf_verwalten: true })).toMatchObject({ name: "Crew", bild: null, darfVerwalten: true });
  });
  it("Dispo : le geste n'existe que si le serveur dit darf_verwalten ; la ligne prend nom et photo", () => {
    const s = lies("../komm/KommTeam.jsx");
    expect(s).toContain(": cur === FIX.alle && alleProf && alleProf.darfVerwalten ? () => setAlleVerw(true)");
    expect(lies("../komm/kommAnsicht.js")).toContain('titel: (alleProfil && alleProfil.name) || "Alle Mitarbeiter", bild: (alleProfil && alleProfil.bild) || null');
  });
  it("Mitarbeiter : sa liste Team prend aussi le nom et la photo", () => {
    expect(lies("../../maTeamB1/chatsZeilen.js")).toContain('titel: (alle.profil && alle.profil.name) || "Alle Mitarbeiter"');
    expect(lies("../../maTeamB1/useTeamMaChats.js")).toContain("alleProfilRepository.lesen()");
  });
});

describe("Vollbild : plus de glissement en travers", () => {
  it("tout défilement horizontal des cadres est rendu à 0 tant que le plein écran est là ; CSS overflow-x:clip", () => {
    const v = lies("../komm/KommVollbild.jsx");
    expect(v).toContain('document.addEventListener("scroll", f, { capture: true, passive: true });');
    expect(v).toContain("if (t && t.scrollLeft && t.matches && t.matches(CADRES)) t.scrollLeft = 0;");
    expect(lies("../komm/kommRahmen.css")).toMatch(/html\[data-komm-voll\],html\[data-komm-voll\] body,[^{]*\{overflow-x:clip\}/);
  });
});
