// ============================================================
//  LOT M (11.11.2026) — « ALLE FUNKTIONEN » DANS UN FIL DE BAUSTELLE NE PLANTE PLUS.
//  Vu par la fenêtre vidéo dans le Team du Mitarbeiter, reproduit en local : TeamMaB1 ouvrait le fil avec une Schicht
//  { id, baustelle, team } ; « Alle Funktionen » monte ChatFil, qui lit schicht.teamOhneMich.length → TypeError.
//   ① le fil ouvert comme le fait TeamMaB1 (schichtZumOeffnen → bauAktiv) se rend dans ChatFil, avec ses collègues
//      (« Privat schreiben ») ; en Nur-Ansicht les collègues restent lisibles, sans bouton ;
//   ② une Schicht sans collègues, ou sans le champ : ChatFil se rend quand même ;
//   ③ TeamFil reçoit la même Schicht : ses pastilles « Privat schreiben » restent.
//  Rouge avant : ① et ② lèvent « Cannot read properties of undefined (reading 'length') ».
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ChatFil } from "../../chat/components/MaChatSchichten.jsx";
import TeamFil from "../TeamFil.jsx";
import { schichtZumOeffnen, bauAktiv } from "../schichtOeffnen.js";
import { demoData } from "../../../lib/demoData.js";

const tt = (x) => x;
const KONV = "b_01-11-07-11-26_b0";
const ZEILEN = [{ id: "bau:" + KONV, art: "bau", konvId: KONV, titel: "Karlsruhe Hbf", team: ["Kai Winter", "Mara Stein"], archiviert: false }];
const oeffne = (zeilen = ZEILEN) => { const z = zeilen[0]; return bauAktiv(z, schichtZumOeffnen(z, zeilen), KONV); };
const mitQc = (el) => renderToStaticMarkup(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{el}</QueryClientProvider>);
const chatFil = (aktiv, nurLesen = false) => mitQc(<ChatFil aktiv={aktiv} data={demoData()} name="MA-13" michId="ma-13" tt={tt} nurLesen={nurLesen} onZurueck={() => {}} onDirekt={() => {}} onEinreichen={() => {}} />);

describe("Team MA · « Alle Funktionen » sur un fil de Baustelle", () => {
  it("① le fil ouvert par TeamMaB1 se rend dans ChatFil, collègues compris", () => {
    const aktiv = oeffne();
    expect(aktiv.schicht.teamOhneMich).toEqual([{ name: "Kai Winter" }, { name: "Mara Stein" }]);
    expect(aktiv).toMatchObject({ art: "gruppe", konvId: KONV, archiviert: false, schicht: { id: KONV, baustelle: "Karlsruhe Hbf", team: ["Kai Winter", "Mara Stein"] } });
    const h = chatFil(aktiv);
    expect(h).toContain("chat-team-liste"); expect(h).toContain("Kai"); expect(h).toContain("Mara");
    expect((h.match(/title="Privat schreiben"/g) || []).length).toBe(2);
    const lesen = chatFil(aktiv, true);
    expect(lesen).toContain("ma-team.team-pill.lesen"); expect(lesen).not.toContain('title="Privat schreiben"');
  });
  it("② sans collègues, ou sans le champ : ChatFil se rend quand même", () => {
    expect(() => chatFil(oeffne([{ ...ZEILEN[0], team: [] }]))).not.toThrow();
    expect(() => chatFil({ art: "gruppe", konvId: KONV, schicht: { id: KONV, baustelle: "Karlsruhe Hbf", team: ["Kai Winter"] } })).not.toThrow();
  });
  it("③ TeamFil garde ses pastilles « Privat schreiben »", () => {
    const h = mitQc(<TeamFil aktiv={oeffne()} name="MA-13" michId="ma-13" tt={tt} onDirekt={() => {}} />);
    expect((h.match(/data-a="w-direkt"/g) || []).length).toBe(2);
  });
});
