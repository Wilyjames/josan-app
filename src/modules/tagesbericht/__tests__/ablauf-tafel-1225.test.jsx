// Z1 · 25.12.2026 (Chef : « Tout doit être remis comme c'était avant ») — Leitwerk, « Entscheidungen & Abläufe » : der Schirm von vorher ist offen und steht zuerst ; die neue Seite danach.
import { describe, it, expect, afterEach } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import fs from "node:fs";
import AblaufTafel from "../components/AblaufTafel.jsx";
import { lohnBlattWuenschen, lohnBlattWunschWeg } from "../../zwillingNeu/ablaeufe/lohnBlattWunsch.js";

const bild = (neu) => r(h(AblaufTafel, { neu }, h("i", null, "vorher")));
describe("Leitwerk, Entscheidungen & Abläufe", () => {
  afterEach(lohnBlattWunschWeg);
  it("der Schirm von vorher zuerst, die neue Seite danach ; ohne sie nur der von vorher", () => {
    expect(bild(h("b", null, "neu"))).toBe("<i>vorher</i><b>neu</b>"); expect(bild(null)).toBe("<i>vorher</i>");
  });
  it("wer aus einer Entscheidung zur Auszahlung kommt, sieht das Lohn-Blatt oben", () => {
    lohnBlattWuenschen(); expect(bild(h("b", null, "neu"))).toBe("<b>neu</b><i>vorher</i>");
  });
  it("beide Fassungen des Teams zeigen ihn ohne einen Klick, mit seiner Lage", () => {
    const s = fs.readFileSync(new URL("../components/TagesberichteTeam.jsx", import.meta.url), "utf8");
    expect(s.match(/<AblaufTafel neu=.*<AblaufVerwaltung /g)).toHaveLength(2); expect(s).not.toContain("weiteres={");
    expect(s).toContain('{reiter === "ablauf" ? <LageAus lage={ablaufLage(lagen.ablauf)} /> : null}');
  });
});
