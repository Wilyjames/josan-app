// ============================================================
//  NUIT 21.11.2026 · M8.fuhrpark · n°114 vws-zeile-2 — TÉMOIN : clé lohn:vws_zeile_eingabe_1121 ÉTEINTE = la prod 726322de76,
//  markup à l'octet (gesperrt ou non, Mitarbeiter choisi ou non). Le markup de référence est celui de la prod, figé ici.
//  Témoin des cartes : absente, "", "aus", "ein", true, "AN" → AUS ; seule "an" allume. Monde fictif.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createHash } from "node:crypto";
import { _readFromFuerBank } from "../../../../data/backendFlag.js";
import VertragsWochenstunden, { VWS_ZEILE_SCHALTER, vwsZeileAn } from "../../components/VertragsWochenstunden.jsx";
import { wochenstundenSetzen } from "../../vertragsWochen.js";

const CLE = "lohn:vws_zeile_eingabe_1121";
const SD = wochenstundenSetzen({ mitarbeiter: [{ id: "m1", name: "Testa Muster" }, { id: "m2", name: "Lea Erfunden" }] }, "m1", "2026-09-01", 38.8);
const html = (p = {}) => renderToStaticMarkup(createElement(VertragsWochenstunden, { sd: SD, setStammdaten: () => {}, journal: () => {}, standard: 40, ...p }))
  .replace(/value="\d{4}-\d{2}-\d{2}"/g, 'value="HEUTE"');
const md5 = (s) => createHash("md5").update(s).digest("hex");
// Empreintes md5 du markup de la PROD 726322de76, mesurées avant le correctif (même rendu, date du jour neutralisée).
// 22.11.2026 · M8 (M6 5mih) — BOMBE DE DATE : la neutralisation ci-dessus ne couvre que value="AAAA-MM-JJ" ; DatumFeld
// peint AUSSI la date du jour en clair (toLocaleDateString), donc les empreintes ne valaient que le 21.11 (rouges dès
// minuit UTC le 22.11, sur toutes les têtes). L'horloge du banc est FIGÉE au jour de la mesure : les empreintes de la
// prod restent à l'octet, quel que soit le jour où le banc tourne. Composant inchangé, assertions inchangées.
const JOUR_DE_MESURE = new Date("2026-11-21T12:00:00Z");

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(JOUR_DE_MESURE); _readFromFuerBank(null); });
afterEach(() => { vi.useRealTimers(); });

describe("NUIT 21.11 · n°114 — clé éteinte : l'écran Vertragliche Wochenstunden d'aujourd'hui, à l'octet", () => {
  it("la clé : son nom ; lue « an » seulement (témoin des cartes)", () => {
    expect(VWS_ZEILE_SCHALTER).toBe(CLE);
    for (const k of [null, {}, { [CLE]: "" }, { [CLE]: "aus" }, { [CLE]: "ein" }, { [CLE]: true }, { [CLE]: "AN" }]) { _readFromFuerBank(k); expect(vwsZeileAn(), JSON.stringify(k)).toBe(false); }
    _readFromFuerBank({ [CLE]: "an" }); expect(vwsZeileAn()).toBe(true);
  });
  for (const [nom, karte] of [["carte absente", null], ['"ein"', { [CLE]: "ein" }], ['"AN"', { [CLE]: "AN" }]])
    it(`clé éteinte (${nom}) : markup = la prod (ouvert et gesperrt) ; ni « Neu eintragen », ni saisie par ligne, ni « Nur lesen », placeholder « 38 »`, () => {
      _readFromFuerBank(karte);
      const o = html(), g = html({ gesperrt: true });
      expect(md5(o)).toBe("1a4c2718f3dc7450e8f4b9fd82cf6fec"); expect(md5(g)).toBe("22df88a3a85cee3c679dea8325c7c540");
      expect(o).not.toContain("Neu eintragen"); expect(o).not.toContain('data-testid="vws-zeile"'); expect(o).toContain('placeholder="38"');
      expect(g).not.toContain("vws-nur-lesen");
    });
  it("clé allumée : la saisie par ligne apparaît (le comportement vit sous la clé)", () => {
    _readFromFuerBank({ [CLE]: "an" });
    expect(html()).toContain("Neu eintragen"); expect(html({ gesperrt: true })).toContain("vws-nur-lesen");
  });
});
