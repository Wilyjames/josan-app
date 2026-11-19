// Hotfix 19.11 — ui:fzteam_leer_klartext_1119 : « Fahrzeuge meines Teams » dit à quoi il sert et pourquoi il est vide.
// AUS = l'écran d'aujourd'hui mot pour mot ; AN = ligne d'aide + motif en clair. Données fictives seulement.
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement } from "react";
import TeamFahrzeuge from "../components/TeamFahrzeuge.jsx";
import { fzteamLeerKlartextSetzen, fzteamLeerKlartextAn, fzteamLeerMotiv, FZTEAM_HILFE, FZTEAM_LEER, FZTEAM_LEER_SCHALTER } from "../../../lib/fzteamLeerKlartext.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { teamFahrzeugeLesen } from "../teamFahrzeugeLesen.js";

const NOW = new Date("2026-11-19T08:00:00Z");
const leer = { fahrzeuge: [], protokolle: [], fuehrerscheine: {} };
const html = (props) => renderToStaticMarkup(createElement(TeamFahrzeuge, { fp: leer, team: [], now: NOW, ...props }));

afterEach(() => { fzteamLeerKlartextSetzen(null); schalterLeserSetzen(null); });

describe("ui:fzteam_leer_klartext_1119", () => {
  it("la clé : AUS sans carte, AN seulement sur « an »", () => {
    expect(fzteamLeerKlartextAn()).toBe(false);
    schalterLeserSetzen(() => ({ [FZTEAM_LEER_SCHALTER]: "ein" }));
    expect(fzteamLeerKlartextAn()).toBe(false);
    schalterLeserSetzen(() => ({ [FZTEAM_LEER_SCHALTER]: "an" }));
    expect(fzteamLeerKlartextAn()).toBe(true);
  });

  it("AUS : le texte d'aujourd'hui, pas de ligne d'aide, quel que soit le motif", () => {
    fzteamLeerKlartextSetzen(false);
    for (const p of [{}, { grund: "aus" }, { grund: "keine_akte" }, { woche: "16.11-22.11.26" }]) {
      const h = html(p);
      expect(h).toContain("Kein Mitarbeiter im Team.");
      expect(h).not.toContain("team-fahrzeuge-hilfe");
      expect(h).not.toContain("team-fahrzeuge-leer");
    }
    expect(html({ grund: "keine_akte" })).toBe(html({}));
  });

  it("AN : chacun des 4 motifs en clair, avec la ligne d'aide", () => {
    fzteamLeerKlartextSetzen(true);
    const faelle = [[{ grund: "aus" }, "aus"], [{ grund: "keine_akte" }, "keine_akte"], [{}, "kein_einsatz"], [{ woche: "16.11-22.11.26" }, "allein"]];
    for (const [p, motiv] of faelle) {
      expect(fzteamLeerMotiv(p)).toBe(motiv);
      const h = html(p);
      expect(h).toContain(`data-motiv="${motiv}"`);
      expect(h).toContain(FZTEAM_LEER[motiv]);
      expect(h).toContain(FZTEAM_HILFE);
      expect(h).not.toContain("Kein Mitarbeiter im Team.");
    }
  });

  it("AN, équipe non vide : le tableau reste, la ligne d'aide est au-dessus, pas de motif", () => {
    fzteamLeerKlartextSetzen(true);
    const h = html({ team: [{ id: "x-1", name: "P-Bank-Fik" }], woche: "16.11-22.11.26" });
    expect(h).toContain("P-Bank-Fik");
    expect(h).toContain("team-fahrzeuge-hilfe");
    expect(h).not.toContain("team-fahrzeuge-leer");
  });

  it("le lecteur rend le grund de la RPC (ou null)", async () => {
    const rpc = (data) => async () => ({ rpc: async () => ({ data, error: null }) });
    expect((await teamFahrzeugeLesen(rpc({ woche: null, team: [], grund: "keine_akte" }))).grund).toBe("keine_akte");
    const r = await teamFahrzeugeLesen(rpc({ woche: "16.11-22.11.26", team: [] }));
    expect(r.grund).toBe(null);
    expect(r.woche).toBe("16.11-22.11.26");
  });
});
