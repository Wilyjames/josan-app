// ============================================================
//  11.11.2026 · MIETMATERIAL — LA DÉCISION ADOPTÉE, CÔTÉ ÉCRAN (rendu
//  serveur). (i) l'état ET le montant de la Kaution, la liste « Kaution
//  offen » : aux seuls profils `mieteGeldSicht`. (ii)/(iii) l'en-tête du module
//  compte les mêmes signaux que l'onglet (archive de Baustelle, « nicht im
//  Plan »). Noms fictifs.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import MaterialModulKopf from "../components/MaterialModulKopf.jsx";
import MaterialMiete from "../components/MaterialMiete.jsx";

const miete = (x = {}) => ({ id: "m1", bezeichnung: "Minibagger", menge: 1, vermieter: { name: "Muster-Verleih" }, baustelle: "Bahnhof Nord",
  beginn: "2026-10-20", rueckgabeGeplant: "2026-12-10", preisArt: "tag", preis: 45, nebenkosten: [{ id: "nk1", art: "kaution", betrag: 777 }], status: "im_einsatz", ...x });
const reiter = (liste, drole, extra = {}) => renderToStaticMarkup(createElement(MaterialMiete, { mat: { miete: liste }, weeks: [], drole, kannSchreiben: true, ...extra }));
const kopf = (liste, stammdaten = null) => renderToStaticMarkup(createElement(MaterialModulKopf, { seg: "woche", setSeg: () => {},
  mat: { miete: liste, inventar: [], rueckgaben: [] }, engpass: [], total: 0, week: null, weeks: [], stammdaten }));

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-10T10:00:00Z")); });
afterEach(() => { vi.useRealTimers(); });

describe("(i) Kaution à l'écran", () => {
  it("Materialwirtschaft voit le montant, l'état « Kaution offen » et le bouton « Kaution erstattet »", () => {
    const h = reiter([miete()], "material");
    expect(h).toContain('data-kaution="offen"');
    expect(h).toMatch(/777,00/);
    expect(h).toContain("material-miete-kaution-erstatten");
  });
  it("erstattée : l'état et la date, le retour « wieder offen »", () => {
    const h = reiter([miete({ kautionErstattet: { am: "2026-11-09", von: "Nadja Lager" } })], "material");
    expect(h).toContain('data-kaution="erstattet"');
    expect(h).toContain("09.11.2026");
    expect(h).toContain("material-miete-kaution-offen");
  });
  it("Teamleiter (sans montants) : ni l'état, ni le montant, ni le bouton", () => {
    const h = reiter([miete({ kautionErstattet: { am: "2026-11-09" } })], "teamleiter");
    expect(h).not.toMatch(/777/);
    expect(h).not.toContain("data-kaution");
    expect(h).not.toMatch(/Kaution (offen|erstattet)/);
    expect(h).not.toContain("material-miete-kaution-erstatten");
  });
  it("Buchhaltung : la liste « Kaution offen » pour Materialwirtschaft, pas pour le Teamleiter", () => {
    const l = [miete(), miete({ id: "m2", kautionErstattet: { am: "2026-11-09" } })];
    const ja = reiter(l, "material", { startAnsicht: "buchhaltung" });
    expect(ja).toContain("material-miete-kaution-offen-liste");
    expect((ja.match(/material-miete-kaution-offen-zeile/g) || []).length).toBe(1);
    const nein = reiter(l, "teamleiter", { startAnsicht: "buchhaltung" });
    expect(nein).not.toContain("material-miete-kaution-offen-liste");
  });
});

describe("(ii)/(iii) l'en-tête et l'onglet comptent les mêmes signaux", () => {
  it("Baustelle hors plan, Beginn passé : signal « nicht (mehr) im Plan » dans l'onglet, 1 dans l'en-tête", () => {
    const h = reiter([miete()], "teamleiter");
    expect(h).toContain('data-art="nicht_im_plan"');
    expect(h).toContain("material-miete-nicht-im-plan");
    expect(kopf([miete()])).toMatch(/1 Mietrückgabe fällig/);
  });
  it("Baustelle archivée sans jour au plan : « Baustelle beendet » des deux côtés", () => {
    const sd = { baustellenArchiv: { "Bahnhof Nord": { am: "2026-11-05T09:00:00Z" } } };
    const h = reiter([miete()], "material", { stammdaten: sd });
    expect(h).toContain('data-art="baustelle_beendet"');
    expect(h).not.toContain('data-art="nicht_im_plan"');
    expect(kopf([miete()], sd)).toMatch(/1 Mietrückgabe fällig/);
  });
});
