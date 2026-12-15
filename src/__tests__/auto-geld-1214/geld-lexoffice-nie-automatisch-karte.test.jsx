// ============================================================
//  AUTO-GELD (14.12.2026, INCIDENT 21:49Z) — l'écran Kraftstoff après 20261214160200 : la carte du Geld-Autopilot n'est plus
//  qu'UNE ligne discrète (icône info + la règle), au style clair de l'onglet Lexoffice : ni compteurs, ni seconde liste, ni
//  bouton, ni « Läuft bald automatisch », ni « Automatische Freigabe », ni « Einspruch ». Plus de bleu nuit dans la feuille.
//  La liste « Bereit zum Senden » de l'onglet (lexofficeTab1212) reste la seule liste. Rouge avant, vert après.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import { geldAutopilotKarte } from "../../modules/kraftstoff/geldAutopilot1214.js";
import { GeldAutopilotAnsicht } from "../../modules/kraftstoff/components/GeldAutopilotKarte.jsx";

const REGEL = "Tankbelege gehen nie automatisch an Lexoffice — jeden Beleg prüfen und selbst freigeben.";
const ANTWORT = { an: true, allein: false, lexoffice_nie_automatisch: true, frist_stunden: 72, heute_automatisch: 3, wartet_auf_dich: 1, demnaechst: 2,
  liste: [{ beleg_id: "bl-1", teil_id: null, voucher_nummer: "TB-0a1b2c3d4e", beleg_datum: "2026-11-12", freigabe_um: null, einspruch: false },
    { beleg_id: "bl-2", teil_id: "t2", voucher_nummer: "TB-0f1e2d3c4b", beleg_datum: "2026-11-15", freigabe_um: null, einspruch: false }] };
const lesen = (rel) => fs.readFileSync(new URL(rel, import.meta.url), "utf8");

describe("la carte : jamais automatique pour Lexoffice, une seule ligne discrète", () => {
  it("le serveur dit lexoffice_nie_automatisch → une ligne : icône info + la règle, rien d'autre", () => {
    const k = geldAutopilotKarte(ANTWORT);
    expect(k).toMatchObject({ allein: false, nieAutomatisch: true });
    expect(k.satz).toBe(REGEL);
    const html = renderToStaticMarkup(<GeldAutopilotAnsicht k={k} onEinspruch={() => {}} />);
    expect(html.startsWith('<p class="geld-auto geld-auto-regel" data-geld-auto="1214" data-anker="kraftstoff.geld-autopilot" role="note">')).toBe(true);
    expect(html).toContain(`<span>${REGEL}</span></p>`);
    expect((html.match(/<svg/g) || []).length).toBe(1);
    expect(html).not.toMatch(/<ul|<li|<button|geld-auto-zahl/);
    expect(html).not.toMatch(/Heute automatisch erledigt|Wartet auf dich|Bereit zum Senden|Vor dem Senden prüfen|TB-0a1b2c3d4e/);
    expect(html).not.toMatch(/Läuft bald automatisch|Automatische Freigabe|Einspruch|automatisch an Lexoffice, wenn/);
  });
  it("même si un vieux serveur disait encore « allein », le drapeau l'emporte : la même ligne", () => {
    const k = geldAutopilotKarte({ ...ANTWORT, allein: true });
    expect(k.allein).toBe(false);
    const html = renderToStaticMarkup(<GeldAutopilotAnsicht k={k} onEinspruch={() => {}} />);
    expect(html).toContain(REGEL);
    expect(html).not.toMatch(/Automatische Freigabe|>Einspruch</);
  });
  it("feuille : plus aucun bleu nuit ni doré en fond ; papier crème et encre de l'onglet, filets 1px", () => {
    const css = lesen("../../modules/kraftstoff/geld-autopilot-1214.css");
    expect(css).not.toMatch(/--nacht|#14213d|--creme|--gold|#c9a227/i);
    expect(css).toContain("background: var(--lx-papier, var(--grund, #faf8f3));");
    expect(css).toContain("color: var(--lx-tinte, var(--tinte, #1c2027));");
    expect(css.match(/\b\d+px\b/g).every((x) => x === "1px")).toBe(true);
    expect(css).not.toMatch(/#000\b/);
  });
  it("rien n'est rebranché ailleurs : la carte n'ouvre plus de feuille, la ligne Lexoffice est celle d'hier", () => {
    expect(lesen("../../modules/kraftstoff/components/GeldAutopilotKarte.jsx")).not.toMatch(/lexofficePruefen|onPruefen/);
    expect(lesen("../../modules/kraftstoff/components/LexofficeStatus.jsx")).not.toMatch(/lexofficePruefen/);
  });
});
