// 09.11.2026 · FIX-TEAM (A 00:26Z / 00:31Z, APRÈS-A ①) — Leistungsnachweis, Schicht-Tausch, Vorschuss depuis Team > Anträge & Belege :
//  ils ouvraient l'onglet legacy « antr » (page orpheline /ma/antr : aucun onglet actif, kopf vide). Désormais DANS l'onglet Team,
//  avec LE MÊME MaAntraege (SakraLnBereich, MaSonstigeAntraege : même chemin serveur), et « Zurück » ramène à Team.
//  ① le geste `bereich` de TeamMaB1 ne fait plus setTab("antr") : il pose antrOeffne { team:true } ;
//  ② l'onglet Team rend MaAntraege (zurueckZuTeam, onTeam = sortir) quand antrOeffne.team ;
//  ③ dans MaAntraege, Zurück de LN et de Tausch/Vorschuss → onTeam en mode Team.
//  MUTANT : remettre setTab("antr") dans le geste de TeamMaB1 → ① ROUGE. Sonde 412 : /ma/chat, onglet Team actif, Zurück → Team.
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

const APP = fs.readFileSync(path.resolve(import.meta.dirname, "../../../legacy/App.jsx"), "utf8");
const teamZeile = APP.split("\n").find((l) => l.includes("<TeamMaB1 data={data}")) || "";
const teamTeil = teamZeile.slice(teamZeile.indexOf(":antrOeffne&&antrOeffne.team?"));

describe("Team MA · LN / Tausch / Vorschuss dans Team", () => {
  it("① le geste bereich de TeamMaB1 reste dans Team", () => {
    const geste = teamTeil.slice(teamTeil.indexOf("<TeamMaB1"));
    expect(geste).toContain('if(z.bereich){setAntrOeffne({bereich:z.bereich,t:Date.now(),team:true});}');
    expect(geste).not.toContain('setTab("antr")');
  });
  it("② l'onglet Team rend le même MaAntraege, retour à Team", () => {
    expect(teamTeil).toMatch(/^:antrOeffne&&antrOeffne\.team\?<MaAntraege onTeam=\{\(z\)=>\{setAntrOeffne\(null\);if\(z\)setTeamZiel\(z==="dispo"\?\{dispo:true\}:teamAbteilungZiel\(z\)\);\}\} zurueckZuTeam /); // MA-3, 24.12 : sans z, retour à Team ; avec z (Antworten), la conversation
    expect(teamTeil).toMatch(/oeffne=\{antrOeffne\}/);
  });
  it("③ Zurück de LN et de Tausch/Vorschuss → Team", () => {
    expect((APP.match(/onZurueck=\{\(\)=>zurueckZuTeam&&onTeam\?onTeam\(\):setBereich\(null\)\}/g) || []).length).toBe(2);
  });
});
