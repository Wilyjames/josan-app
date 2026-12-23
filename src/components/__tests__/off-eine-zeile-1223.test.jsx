// 23.12.2026 — la barre du haut : UNE à la fois (la plus grave), UNE ligne de 2,5 rem, le reste sous « Mehr ».
import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const lage = { teil: [], beiseite: [], geraet: [], rejeu: [] };
vi.mock("../../supabase.js", () => ({ supabase: null, IST_STAGING: false, UMGEBUNG: "test", sitzungOertlichSchliessen: () => {} }));
vi.mock("../../lib/storage.js", async (orig) => ({ ...(await orig()), modus: () => "team", teilAbgelehnteSchreibungen: () => lage.teil, beiseiteGelegteSchreibungen: () => lage.beiseite }));
vi.mock("../../data/repositories/planung.js", async (orig) => ({ ...(await orig()), planAusGeraet: () => lage.geraet, planRejeuOffen: () => lage.rejeu }));
const { quelleFehltMelden, quelleWiederDa } = await import("../../lib/kvEigen.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const { OFF_EINE_CSS, OFF_HOEHE_CSS } = await import("../../lib/offLeisteHoehe.js");
const { default: OfflineLeiste } = await import("../OfflineLeiste.jsx");
const band = () => renderToStaticMarkup(createElement(OfflineLeiste));
const titel = (h) => (h.match(/<b>(.*?)<\/b>/) || [])[1];

describe("une barre à la fois, la plus grave d'abord", () => {
  it("abgelehnt → nicht gesendet → Plan-Woche → Quelle fehlt → Server ; réglée, la suivante paraît", () => {
    setVerlaufAkteur({ name: "Bank", drole: "master" });
    quelleFehltMelden("state:notation");
    Object.assign(lage, { beiseite: [{ key: "state:ln" }], teil: [{ key: "state:ln" }], rejeu: [{ tag: "05.10-11.10.26", text: "geändert", grund: "x" }], geraet: ["05.10-11.10.26"] });
    const gesehen = [];
    for (const weg of [() => { lage.beiseite = []; }, () => { lage.teil = []; }, () => { lage.rejeu = []; }, () => quelleWiederDa("state:notation"), () => { lage.geraet = []; }]) {
      const h = band();
      expect(h.match(/off-leiste/g), "une seule barre").toHaveLength(1);
      expect(h).toMatch(/class="off-leiste[^"]* off-eine"/);
      gesehen.push(titel(h)); weg();
    }
    expect(gesehen).toEqual(["1 Eingabe vom Server abgelehnt", "1 Eingabe konnte nicht gesendet werden", "Plan-Woche nicht übernommen", "Quelle fehlt", "Keine Verbindung zum Server"]);
    expect(band()).toBe("");
  });
});

describe("une ligne", () => {
  it("2,5 rem, rien ne passe à la ligne, le texte entier reste à un toucher", () => {
    expect(OFF_HOEHE_CSS).toContain(OFF_EINE_CSS);
    expect(OFF_EINE_CSS).toMatch(/flex-wrap:nowrap;box-sizing:border-box;[^}]*height:calc\(2\.5rem \+ env\(safe-area-inset-top\)\)/);
    expect(OFF_EINE_CSS).not.toMatch(/\dpx/);
    const q = readFileSync("src/components/OfflineLeiste.jsx", "utf8");
    expect(q).toMatch(/const weit = auf \|\| !!meldung \|\| nichtGesendet, offKlasse = weit \? offBasis : `\$\{offBasis\} off-eine`;/);
    expect(q).toMatch(/className="off-btn off-mehr" aria-expanded=\{weit\}/);
  });
});
