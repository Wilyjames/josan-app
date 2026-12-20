// fix:knopf_grund_1220 — ① AUS : knopfGrund rend undefined, le bouton est rendu sans title (octet) ; ② AN : le motif sur le bouton refusé seulement.
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { schalterLeserSetzen } from "../schalterKarte.js";
import { knopfGrund, knopfGrundAn, FIX_KNOPF_GRUND_1220 } from "../fixKnopfGrund1220.js";
import { QuellStempel } from "../../modules/v2/quellen/QuellStempel.jsx";

const karte = (m) => schalterLeserSetzen(() => m);
afterEach(() => schalterLeserSetzen(null));
const knopf = (gesperrt) => r(h("button", { type: "button", disabled: gesperrt, title: knopfGrund(gesperrt, "Schon die erste Seite") }, "x"));

describe("fix:knopf_grund_1220", () => {
  it("① AUS (absente, « aus », autre valeur) : undefined, aucun title rendu", () => {
    for (const m of [{}, { [FIX_KNOPF_GRUND_1220]: "aus" }, { [FIX_KNOPF_GRUND_1220]: "ja" }]) {
      karte(m);
      expect(knopfGrundAn()).toBe(false);
      expect(knopfGrund(true, "Schon die erste Seite")).toBe(undefined);
      expect(knopf(true)).toBe('<button type="button" disabled="">x</button>');
      expect(knopf(false)).toBe('<button type="button">x</button>');
    }
  });
  it("② AN : le motif sur le bouton refusé, rien sur le bouton actif", () => {
    karte({ [FIX_KNOPF_GRUND_1220]: "an" });
    expect(knopfGrundAn()).toBe(true);
    expect(knopf(true)).toBe('<button type="button" disabled="" title="Schon die erste Seite">x</button>');
    expect(knopf(false)).toBe('<button type="button">x</button>');
  });
  it("③ un hôte réel (QuellStempel) : AUS sans title, AN avec le motif pendant la lecture", () => {
    const props = { stempel: { stand: "2026-12-20T10:00:00Z" }, quelle: "x", onNeuLesen: () => {}, liest: true, an: () => true };
    karte({});
    const aus = r(h(QuellStempel, props));
    expect(aus).not.toContain("title=");
    karte({ [FIX_KNOPF_GRUND_1220]: "an" });
    const an = r(h(QuellStempel, props));
    if (aus.includes("data-v2-stempel-neu-lesen")) expect(an).toContain('title="Wird gerade gelesen"');
    else expect(an).toBe(aus);
  });
});
