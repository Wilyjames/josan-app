// ERFAHRUNG 26.12.2026 (ordre du Chef : optimiser les sept dimensions) — la bonne leçon, au bon chantier, au bon moment, pour le bon profil, avec un bouton qui aboutit, jamais deux fois. DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { baustellenDerWoche, lehreOffenFuer, lektionenFuerLage } from "../../modules/erfahrung/lageQuellen.js";
import { erfahrungSaetze } from "../../lib/smart/erfahrungSaetze.js";
import { dimensionenVon } from "../../modules/smart/lageListe.js";
import { ALLE_PROFILE, ansichtenVon } from "../../lib/roles.js";
import { GROSS, HEUTE, LEHREN, WOCHE, lehre } from "./welt.js";

const orte = baustellenDerWoche(WOCHE), liste = lektionenFuerLage(LEHREN, { baustellen: orte, heute: HEUTE }), je = (id) => liste.find((l) => l.id === id);
const band = (view, namen = orte.map((o) => o.name)) => erfahrungSaetze(liste, { view, baustellen: namen }).saetze.map((s) => s.id);
const lage = (profil) => dimensionenVon({ eintraege: [], danach: [], nichtGelesen: [], gelesen: true, profil }, { lektionen: liste }).find((d) => d.id === "erfahrung");

describe("la bonne leçon", () => {
  it("le chantier dit tous ses clients, ses fonctions et ses jours ; l'annulé n'y est pas", () => {
    expect(orte.map((o) => o.name)).toEqual(["Musterstadt", "Beispielheim", "Testdorf"]);
    expect(orte[1]).toEqual({ name: "Beispielheim", kunde: "Kunde A", kunden: ["Kunde A", "Kunde C"], funktionen: ["Sakra", "SiPo"], tage: ["2027-01-01", "2027-01-02"] });
  });
  it("le second client d'un chantier a sa leçon, et elle porte SON nom", () => expect([je("c-plan").stand, je("c-plan").kunde]).toEqual(["treffen", "Kunde C"]));
  it("une leçon de fonction vaut là où le plan a cette fonction, quelle que soit son écriture", () => {
    expect([je("sipo").stand, je("sipo").orte]).toEqual(["treffen", ["Testdorf", "Beispielheim"]]);
    expect(lektionenFuerLage([lehre("x", "plan", { funktion: "100 SI" }, "Satz.")], { baustellen: orte, heute: HEUTE })[0].stand).toBe("treffen");
    expect(lektionenFuerLage([lehre("x", "plan", { funktion: "Büp" }, "Satz.")], { baustellen: orte, heute: HEUTE })).toEqual([]);
  });
  it("un matériel que le plan ne dit pas reste « vielleicht », avec le mot qui manque", () => expect([je("b-mat").stand, je("b-mat").fehlt]).toEqual(["unklar", ["material"]]));
});
describe("au bon moment", () => {
  it("le chantier qui revient le plus tôt d'abord, le chantier fini derrière", () => {
    expect(je("a-ln")).toMatchObject({ baustelle: "Beispielheim", orte: ["Beispielheim", "Musterstadt"], tag: "2027-01-01", vorbei: false });
    const l = lektionenFuerLage([lehre("alt", "ln", { kunde: "M" }, "Eins."), lehre("neu", "plan", { kunde: "N" }, "Zwei.")], { heute: HEUTE, baustellen: [{ name: "Fertig", kunde: "M", tage: ["2026-12-28"] }, { name: "Kommt", kunde: "N", tage: ["2027-01-02"] }] });
    expect(l.map((x) => [x.id, x.vorbei])).toEqual([["neu", false], ["alt", true]]);
  });
  it("chaque écran dit d'abord les siennes ; LN, Unterkunft et Material ne disent que les leurs", () => {
    expect(band("plan")).toEqual(["sipo", "a-plan"]); expect(band("ln")).toEqual(["a-ln"]); expect(band("material")).toEqual(["b-mat", "a-alt"]);
  });
  it("le second chantier du même client a aussi son rappel (hier : rien)", () => expect(band("plan", ["Beispielheim"])).toEqual(["sipo", "a-plan"]));
});
describe("jamais deux fois, toujours un bouton qui aboutit", () => {
  it("la même phrase dans deux domaines : une ligne, et l'autre écran la montre aussi", () => {
    expect(liste.filter((l) => l.text === "Unterschrift gleich vor Ort holen.")).toHaveLength(1);
    expect(band("unterkunft")).toEqual(["a-ln"]);
  });
  it("pour chaque profil et chaque leçon : un écran de SON menu", () => {
    for (const p of ALLE_PROFILE) { const e = ansichtenVon(p); for (const l of lektionenFuerLage(LEHREN, { baustellen: orte, heute: HEUTE, erlaubt: e })) expect(e, `${p} ${l.id}`).toContain(l.ziel.view); }
    expect(lehreOffenFuer({ bereich: "ln" }, ansichtenVon("einsatzleiter"))).toEqual({ view: "plan", anker: "planung.lehren" });
    expect(lehreOffenFuer({ bereich: "ln" }, [])).toBeNull();
  });
});
describe("la Lage", () => {
  it("montre les phrases, pas seulement un nombre, et le domaine du profil d'abord", () => {
    const d = lage("lnb"); expect(d.zahl).toBe(d.eintraege.length); expect(d.zahl).toBe(4); expect(d.eintraege[0]).toMatchObject({ id: "lehre:a-ln", was: "Unterschrift gleich vor Ort holen.", roh: true, wo: "Beispielheim, Musterstadt" });
    expect(lage("einsatzleiter").eintraege[0].id).toBe("lehre:sipo");
  });
  it("pas lu reste pas lu", () => { const l = { eintraege: [], danach: [], nichtGelesen: [], gelesen: true }; expect(dimensionenVon(l, { lektionen: null }).find((d) => d.id === "erfahrung").zahl).toBeNull(); });
});
it("vite : une leçon se relit une fois, même avec 60 chantiers (hier 60 × 4 fois, à chaque rendu)", () => {
  let n = 0; const l = GROSS.lehren.map((x) => new Proxy({ ...x }, { get: (o, k) => { if (k === "geltung") n += 1; return o[k]; } })), b = baustellenDerWoche(GROSS.week);
  lektionenFuerLage(l, { baustellen: b, heute: HEUTE }); const erst = n; lektionenFuerLage(l, { baustellen: b, heute: HEUTE });
  expect(erst).toBeLessThanOrEqual(l.length * 2); expect(n).toBe(erst);
});
