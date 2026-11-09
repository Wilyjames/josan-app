// 09.11.2026 · FIX-TEAM — AUDIT DE PARITÉ G4 (A 00:35Z) : les Hinweise de Für dich se touchent — cible + « lu ».
//  ① hinweisZiel : l'écran de la Stelle d'abord (LN → LN dans Team, Kraftstoff → Tank, Brett → sous-écran) ; puis ziel.tab ;
//     « antr » (page orpheline) → Gesendet de Team ; rien de reconnu → null (lu seulement) ;
//  ② la ligne est un bouton (data-a="w-hinweis", id de la notification) quand le geste est branché ; sinon une ligne ;
//  ③ TeamMaB1 : markGelesen SEULEMENT si quittiert et hors Nur-Ansicht (comme la cloche), puis sous-écran / vue / einreichen.
//  Sonde réelle : werkzeug/hinweis-tippen.cjs (dorian) → « Tankbeleg fehlt » : onglet tank, ligne plus non lue ; LN → « Leistungsnachweise » dans Team.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import { hinweisZiel, mitteilungsZeilen } from "../chatsZeilen.js";
import TeamFuerDich from "../TeamFuerDich.jsx";

const D = { n: 0, ts1: [], tausch: [], gruppen: [] };

describe("Team · Hinweise cliquables (G4)", () => {
  it("① la cible", () => {
    expect(hinweisZiel({ titel: "Leistungsnachweis abgelehnt", ziel: { tab: "antr" } })).toEqual({ bereich: "ln" });
    expect(hinweisZiel({ titel: "Tankbeleg fehlt", ziel: { tab: "antr" } })).toEqual({ tab: "tank" });
    expect(hinweisZiel({ titel: "Schwarzes Brett" })).toEqual({ team: { art: "brett" } });
    expect(hinweisZiel({ titel: "Hallo", ziel: { tab: "stunden" } })).toEqual({ tab: "stunden" });
    expect(hinweisZiel({ titel: "Hallo", ziel: { tab: "antr" } })).toEqual({ ansicht: "sent" });
    expect(hinweisZiel({ titel: "Hallo" })).toBeNull();
    const [z] = mitteilungsZeilen([{ id: 7, titel: "Tankbeleg fehlt", text: "x" }]);
    expect(z).toMatchObject({ nid: 7, ziel: { tab: "tank" }, ungelesen: true });
  });
  it("② bouton quand le geste est branché, ligne sinon", () => {
    const h = mitteilungsZeilen([{ id: 7, titel: "Tankbeleg fehlt", text: "x" }]);
    expect(renderToStaticMarkup(<TeamFuerDich daten={D} hinweise={h} onHinweis={() => {}} />)).toMatch(/data-stelle="kraftstoff" role="button" tabindex="0" data-a="w-hinweis" data-v="7"/);
    expect(renderToStaticMarkup(<TeamFuerDich daten={D} hinweise={h} />)).not.toContain("w-hinweis");
  });
  it("③ lu seulement si quittiert, puis la cible", () => {
    const src = readFileSync(new URL("../TeamMaB1.jsx", import.meta.url), "utf8");
    expect(src).toContain("if (quittiert && !nurLesen && r.ungelesen && r.nid != null && glocke.markGelesen) glocke.markGelesen(r.nid);");
    expect(src).toMatch(/if \(z\.team\) \{ oeffne\(z\.team\); return; \}\s*if \(z\.ansicht\) \{ setAnsicht\(z\.ansicht\); return; \}\s*if \(einreichen\) einreichen\(z\);/);
    expect(src).toContain("onHinweis={hinweisOeffnen}");
  });
});
