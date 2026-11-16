// 09.11.2026 · FIX-TEAM — A 01:32Z, n°7 : en paysage 844×390, le fil ouvert laisse une vraie zone de messages.
// Avant (tête a72ac35985, sonde werkzeug/fil-verankert.cjs) : en-tête coque 153 px + fil → zone de messages 28 px, saisie SOUS la barre
// (saisie 390 / barre 330 → ROUGE). Après : en-tête de coque et bandeau anniversaire retirés quand un fil est ouvert sur un écran bas,
// en-têtes compactés → messages 143 px, saisie 330 = barre 330 (4 tailles OK).
//  ① les règles paysage ; ② l'en-tête du fil Baustelle / privé a un disque plein (avant : maison pâle, presque invisible).
import { describe, it, expect, vi } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../chat/hooks.js", () => ({ useKonversation: () => ({ list: [], senden: async () => ({}) }) }));
vi.mock("../../chat/useReaktionen.js", () => ({ useReaktionen: () => ({ gesten: () => ({}) }) }));
const { default: TeamFil } = await import("../TeamFil.jsx");
const CSS = readFileSync(new URL("../../../styles/ma-app.js", import.meta.url), "utf8");

describe("Team · fil en paysage (n°7)", () => {
  it("① écran bas en paysage : coque retirée sous un fil ouvert, en-têtes compacts", () => {
    const i = CSS.indexOf("@media (orientation:landscape) and (max-height:500px){\n  .maapp:has(.macontent > :is(.mx-team-fil,.mx-team-dispo)) > :is(.mx-top,.bday-banner){display:none}");
    expect(i).toBeGreaterThan(-1);
    const bloc = CSS.slice(i, CSS.indexOf("\n}", i));
    expect(bloc).toContain(".maapp .macontent > :is(.mx-team-fil,.mx-team-dispo) > .mx-ch-h{padding-block:var(--sp-1)}");
    expect(bloc).toContain(".maapp .macontent > :is(.mx-team-fil,.mx-team-dispo) > .mx-comp{padding-block:var(--sp-1)}");
  });
  it("② disque plein pour la Baustelle et le fil privé", () => {
    const bau = renderToStaticMarkup(<TeamFil aktiv={{ art: "gruppe", konvId: "k", schicht: { baustelle: "BS" } }} name="Ich" michId="m" />);
    expect(bau).toContain('class="mx-cav" data-ikone="Baustelle" style="--c:var(--mx-team-bau)"');
    const dm = renderToStaticMarkup(<TeamFil aktiv={{ art: "direkt", konvId: "d", schicht: { baustelle: "BS" }, partner: { name: "Fabian" } }} name="Ich" michId="m" />);
    expect(dm).toContain('data-ikone="Privat" style="--c:var(--mx-team-alle)"');
    expect(bau).not.toContain("mx-team-c-gold");
  });
});
