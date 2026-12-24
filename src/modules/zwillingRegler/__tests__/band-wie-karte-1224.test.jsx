// 24.12.2026 (C4) — la bande du haut et la carte de l'écran disent la même chose (Medizin. Unterlagen : « 0 · ruhig » au-dessus de « 40 Schichten gefährdet »). Données INVENTÉES.
import { describe, it, expect, afterEach } from "vitest";
import fs from "node:fs"; import { renderToStaticMarkup } from "react-dom/server";
import BandPremium from "../premium/BandPremium.jsx";
import { befundKurz, befundSetzen } from "../verhalten/befundStand1224.js";

const BEFUND = { titel: "Vorsorge vor 40 geplanten Schichten fällig", zahlen: [{ n: 40, text: "Schichten gefährdet", ton: "rot" }, { n: 4, text: "Personen betroffen" }],
  zeilen: [{ tag: "Do 24.12.", wer: "Testperson", grund: "Vorsorge fällig", ton: "rot" }] };
const S0 = { modul: "Vorsorge", satz: "Fällige Vorsorge vor der Schicht", anzahl: 0, faelle: [], stunden: null, ungemessen: 0 };
const zeig = (s, b) => { befundSetzen("zwilling.vorsorge", befundKurz(b)); return renderToStaticMarkup(<BandPremium s={s} view="medizinisch" drole="chefin" />).replace(/<[^>]+>/g, ""); };
afterEach(() => befundSetzen("zwilling.vorsorge", null));

describe("bande et carte", () => {
  it("file vide, carte rouge : le chiffre et les mots de la carte ; la carte part, la bande redevient calme", () => {
    const t = zeig(S0, BEFUND); expect(t).toContain("40"); expect(t).toContain("Schichten gefährdet"); expect(t).toContain("dringend"); expect(t).not.toContain("ruhig");
    const u = zeig(S0, null); expect(u).toContain("ruhig"); expect(u).toContain("Punkte warten");
  });
  it("carte calme : la bande est calme aussi", () => { expect(zeig(S0, { ruhig: true, ruhigText: "Alles gültig", zahlen: [], zeilen: [] })).toContain("ruhig"); });
  it("la file a des points : la bande les compte, comme hier", () => { const t = zeig({ ...S0, anzahl: 3, schwere: "orange" }, BEFUND); expect(t).toContain("Punkte warten"); expect(t).not.toContain("Schichten gefährdet"); });
  it("écran de la paie : rien n'est repris de la carte", () => { expect(zeig({ ...S0, schutz: "lohn" }, BEFUND)).not.toContain("40"); });
  it("chaque carte dépose son fait et l'enlève en partant", () => {
    const q = fs.readFileSync(new URL("../verhalten/ZwillingBefund.jsx", import.meta.url), "utf8"); expect(q).toMatch(/useBefundMelden\(anker, b\);/);
    befundSetzen("b", { n: 2, text: "x", ton: "orange" }); expect(zeig(S0, BEFUND)).toContain("40"); befundSetzen("b", null);
  });
  it("befundKurz : jamais un montant, jamais un nom ; sans tuile, les lignes se comptent", () => {
    expect(befundKurz({ zahlen: [{ n: "1.200 €", text: "offen" }], zeilen: BEFUND.zeilen })).toEqual({ n: 1, text: "Punkt wartet", ton: "rot" });
    expect(befundKurz({ zahlen: [{ n: 5, text: "bereit" }], zeilen: [{ ton: "ok" }] })).toBe(null);
    expect(befundKurz({ fehler: true })).toBe(null); expect(befundKurz(null)).toBe(null);
  });
});
