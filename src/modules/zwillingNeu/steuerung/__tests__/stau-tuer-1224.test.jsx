// JUMEAU-3 (24.12.2026, COORD 18:13) — la cloche « N Punkte gehen nicht weiter … Die Gründe stehen in der Zwilling-Steuerung » mène à la page calme :
// celle-ci dit le nombre et ouvre les raisons (« Warum geht es nicht weiter? », derrière « Alle weiteren Einstellungen »).
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import Steuerung from "../Steuerung.jsx";
import { stauZahl, STAU_ZIEL } from "../Host.jsx";
import { daten, JETZT } from "./beispiel.js";

const html = (mehr = {}) => renderToStaticMarkup(<Steuerung d={daten()} jetzt={JETZT} kannZurueck={() => true} {...mehr} />);

describe("la ligne sur la page calme", () => {
  it("sans nombre lu : la page d'hier, à l'octet", () => {
    expect(html({ stau: null })).toBe(html()); expect(html({ stau: { n: 0, auf: () => {} } })).toBe(html());
  });
  it("28 points : la phrase et le bouton ; 1 point : au singulier", () => {
    const h = html({ stau: { n: 28, auf: () => {} } });
    expect(h).toContain("28 Punkte gehen nicht weiter"); expect(h).toContain('data-geste="zst-stau"'); expect(h).toContain("Gründe ansehen");
    expect(html({ stau: { n: 1, auf: () => {} } })).toContain("1 Punkt geht nicht weiter");
  });
});

describe("le nombre : la somme que la cloche annonce", () => {
  it("somme des causes ; refus ou réponse illisible → null, jamais 0", async () => {
    expect(await stauZahl({ lesen: async () => ({ ursachen: [{ id: "auftrag_wartet_ja", anzahl: 15 }, { id: "schritt_ueberfaellig", anzahl: 13 }, { id: "fakt_alt", anzahl: 0 }] }) })).toBe(28);
    expect(await stauZahl({ lesen: async () => ({ fehler: true, code: "42501" }) })).toBeNull();
    expect(await stauZahl({ lesen: async () => { throw new Error("x"); } })).toBeNull();
    expect(await stauZahl({ lesen: async () => ({ ursachen: [] }) })).toBe(0);
  });
  it("la cible est la carte « Warum geht es nicht weiter? »", () => { expect(STAU_ZIEL).toBe('[data-anker="warum-stau"]'); });
});
