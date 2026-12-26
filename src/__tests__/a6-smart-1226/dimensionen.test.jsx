// A6 · 26.12.2026 — les sept dimensions côté Lohn et direction : pas de faux 0, pas de nombre deux fois, pas de ligne huit fois, un geste au bout.
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { eigeneSicht, MONAT_REGEL } from "../../modules/zwillingNeu/kern/teilweise.js";
import { wasLiegtBei } from "../../modules/zwillingNeu/kern/liste.js";
import { dimensionenVon } from "../../modules/smart/lageListe.js";
import { profilRegelkreis } from "../../modules/zwillingRegler/etape4/profilRegelkreis.js";
import LageNeu from "../../modules/smart/components/LageNeu.jsx";

const AM26 = Date.parse("2026-12-26T09:00:00Z"), AM10 = Date.parse("2026-12-10T09:00:00Z");
const gemessen = { gemessen: ["beleg_fehlt"], fakten: [] };
const liste = (profil, faelle, ungelesen = []) => ({ ...wasLiegtBei({ profil, jetzt: AM26, teile: { FILES: { [profil]: { faelle, ungelesen, abgeglichen: true } }, DRAN: { vorgaenge: [], nichtGelesen: [] }, FAELLE: { faelle: [], nichtGelesen: [] }, SPAETER: [] } }), profil, gelesen: true });
const dim = (l, id) => dimensionenVon(l, { auftraege: [], lektionen: [] }).find((d) => d.id === id);

describe("der Monat, den niemand geprüft hat", () => {
  it("ist ab dem 25. bei der Lohnbuchhaltung ungelesen, sonst nirgends", () => {
    const u = (p, m, jetzt) => eigeneSicht(p, [], m, { jetzt }).ungelesen;
    expect(u("lohn", gemessen, AM26)).toEqual([MONAT_REGEL]);
    expect(u("lohn", gemessen, AM10)).toEqual([]);
    expect(u("lohn", null, AM26)).toEqual([]);
    expect(u("chefin", gemessen, AM26)).toEqual([]);
    expect(u("lohn", { gemessen: [MONAT_REGEL], fakten: [] }, AM26)).toEqual([]);
  });
  it("steht nicht mit 0 in der Vorschau, sondern mit Wort und Knopf", () => {
    const d = dim(liste("lohn", [], [MONAT_REGEL]), "vorschau");
    expect(d.zahl).toBeNull();
    expect(d.ungelesen).toMatchObject([{ regel: MONAT_REGEL, thema: "Monatsabschluss", geste: "Monat öffnen", ziel: { view: "lohnauto", anker: "lohn-pruefassistent" } }]);   // der Schirm, der den Abschluss prüft
    expect(dim(liste("lohn", []), "vorschau").zahl).toBe(0);
  });
  it("ist im Regelkreis nicht « erreicht »", () => {
    const k = { gelesen: true, aufgaben: [], stumm: [] }, stand = (g) => profilRegelkreis("lohn", k, { [MONAT_REGEL]: { gibt: true, gemessen: g, treffer: [] }, lohn_ist_abweichung: { gibt: true, gemessen: true, treffer: [] } }).ziele.map((z) => z.stand);
    expect(stand(false).slice(0, 2)).toEqual(["nicht_gemessen", "erreicht"]);
    expect(stand(true).slice(0, 2)).toEqual(["erreicht", "erreicht"]);
  });
});

describe("auf dem Schirm", () => {
  const teil = (l, id) => { const html = renderToStaticMarkup(<LageNeu liste={l} jetzt={AM26} auftraege={[]} lektionen={[]} oeffnen={() => {}} offen />), i = html.indexOf(`data-dimension="${id}"`), e = html.indexOf("data-dimension=", i + 5); return html.slice(i, e < 0 ? undefined : e); };
  it("hat der ungeprüfte Monat seinen Knopf", () => {
    const h = teil(liste("lohn", [], [MONAT_REGEL]), "vorschau");
    expect(h).toContain("nicht gelesen"); expect(h).toContain("Monat öffnen"); expect(h).toContain("noch nicht geprüft"); expect(h).not.toContain("nichts offen");
  });
  it("sagt eine leere Dimension, dass nichts offen ist, und öffnet ihren Schirm", () => {
    const h = teil(liste("chefin", []), "vorschau");
    expect(h).toContain("Dafür ist nichts offen."); expect(h).toContain("Vorschau: Öffnen");
  });
  it("nennt eine Zahl nur einmal", () => {
    const h = teil(liste("lohn", [{ id: "beleg_fehlt:gesamt", regel: "beleg_fehlt", anzahl: 2, schwere: "orange", text: "Beleg fehlt" }]), "kompass");
    expect(h).toMatch(/: 2</); expect(h).not.toContain("2 (2)");
  });
  it("zeigt gleiche Zeilen einmal ; die Zahl im Titel bleibt die der Sachen", () => {
    const f = (i) => ({ id: `pflicht_vor_einsatz:n${i}`, regel: "pflicht_vor_einsatz", schwere: "orange", text: "Nachweis fehlt", baustelle: "Beispielhausen Bf", tag: "2026-12-26", stand: "fehlt" });
    const d = dim(liste("chefin", [1, 2, 3].map(f)), "vorschau");
    expect(d.zahl).toBe(3); expect(d.sachen).toHaveLength(1); expect(d.sachen[0].eintraege).toHaveLength(3);
  });
});
