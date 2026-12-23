// MA-1 · 23.12.2026 — josan:zwilling_eins_1223 chez le Mitarbeiter, commit A : un papier encore valable n'est pas « abgelaufen » (la Vorschau le juge au jour de
// la SCHICHT, l'écran parle d'AUJOURD'HUI ; le dernier jour est encore valable), et la carte « Morgen » attend sa bonne place. DONNÉES INVENTÉES.
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { mitarbeiterListe } from "../../modules/zwillingNeu/kern/listeMitarbeiter.js";
import { nachweisKurz } from "../../modules/zwillingNeu/kern/nachweisWort.js";
import { verbundenEins } from "../../lib/smart/verbundenEins.js";
import { verbundenFuer } from "../../lib/smart/verbunden.js";
vi.mock("../../modules/planspielFassung/josan/schalter.js", async (orig) => ({ ...(await orig()), zwillingEinsAn: () => true }));
const { default: MaAbend } = await import("../../modules/smart/profil/MaAbend.jsx");
afterEach(() => vi.useRealTimers());

const HEUTE = "2026-12-23";
const eine = (gueltigBis, name = "SiPo-Schein (Übung)") => mitarbeiterListe({ personId: "p1", heute: HEUTE, vorneVon: (x) => x, ma: { schichten: [], horizonte: [{ kompass: { gelesen: true, punkte: [] },
  nachweise: { gelesen: true, liste: [{ stueck: { name, gueltigBis, stand: "abgelaufen" } }] } }] } });
const zeile = (d, n) => { const r = eine(d, n); return [...r.eintraege, ...r.danach][0]; };

describe("un papier encore valable n'est pas « abgelaufen »", () => {
  it("la liste du Mitarbeiter : la date tranche ; hier, le dernier jour, le jour de la Schicht plus tard", () => {
    expect(zeile("2027-01-01")).toMatchObject({ was: "SiPo-Schein (Übung): läuft am 01.01.2027 ab", wann: null, dringend: false, schwere: "orange" });
    expect(zeile("2026-12-23")).toMatchObject({ was: "SiPo-Schein (Übung): läuft heute ab", schwere: "orange" });
    expect(zeile("2026-12-22")).toMatchObject({ was: "SiPo-Schein (Übung): abgelaufen", wann: "gültig bis 22.12.2026", dringend: true, schwere: "rot" });
    expect(zeile(null)).toMatchObject({ was: "SiPo-Schein (Übung): abgelaufen", wann: null });   // sans date lisible, le mot de la source reste
  });
  it("le Führerschein encore valable n'interdit pas de conduire", () => {
    expect(zeile("2027-01-01", "Führerschein").folge).toBe("Ab dann darfst du ohne neuen Führerschein nicht fahren.");
    expect(zeile("2026-12-01", "Führerschein").folge).toBe("Ohne gültigen Führerschein darfst du nicht fahren.");
  });
  it("la liste du bureau : « Abgelaufen » seulement une fois la date passée", () => {
    expect(nachweisKurz("pflicht_vor_einsatz", "abgelaufen", "Schein A", "2027-01-01", HEUTE)).toBe("Läuft ab: Schein A"); expect(nachweisKurz("pflicht_vor_einsatz", "abgelaufen", "Schein A", HEUTE, HEUTE)).toBe("Läuft ab: Schein A");
    expect(nachweisKurz("pflicht_vor_einsatz", "abgelaufen", "Schein A", "2026-12-22", HEUTE)).toBe("Abgelaufen: Schein A"); expect(nachweisKurz("pflicht_vor_einsatz", "fehlt", "Schein A", null, HEUTE)).toBe("Nachweis fehlt: Schein A");
  });
  it("« Verbunden » : à la personne aujourd'hui, pour la Schicht « dann abgelaufen »", () => {
    const zelle = { funktion: "Sipo" }, tage = (d) => Array.from({ length: 7 }, (_, i) => (i === d ? { sid: "s2", uhrzeit: "08:00-16:00", status: "Geplant" } : {}));
    const welt = (bis) => ({ jetzt: HEUTE, weeks: [{ tag: "KW52", monday: new Date(2026, 11, 21, 12), blocks: [{ titles: ["", "", "", "Musterbau", "", "", ""], days: tage(3), pers: [{ perDay: Array.from({ length: 7 }, (_, i) => (i === 3 ? { ...zelle, gemeldet: "Anna Muster" } : {})) }] }] }],
      stammdaten: { mitarbeiter: [{ id: "m1", name: "Anna Muster" }], baustellen: [] }, dokumentTypen: [{ id: "t1", name: "G25", pflicht: true }], maFunktionen: {}, funktionenJePerson: {},
      maDokumente: [{ id: "d1", mitarbeiterId: "m1", maName: "Anna Muster", typId: "t1", ablaufAm: bis, pruefung: { status: "geprueft" } }] });
    const schicht = (bis) => verbundenEins({ art: "schicht", sid: "s2" }, welt(bis), { darf: () => true }).gruppen.find((x) => x.id === "nachweise").eintraege[0].text;
    expect(schicht("2026-12-23")).toBe("dann abgelaufen"); expect(schicht("2026-12-22")).toBe("abgelaufen"); expect(schicht("2026-12-24")).toBe("keine Sperre");
    const person = (bis) => JSON.stringify(verbundenFuer({ art: "person", name: "Anna Muster" }, welt(bis), { profil: "master" }));
    expect(person("2026-12-23")).not.toContain("Nachweis abgelaufen"); expect(person("2026-12-22")).toContain("Nachweis abgelaufen");
  });
});

describe("la carte « Morgen »", () => {
  it("ne se montre pas encore chez le Mitarbeiter", () => {
    const h = renderToStaticMarkup(<MaAbend lage={null} data={null} person={{ name: "Anna Muster", maId: "m1" }} jetzt={new Date("2026-12-23T16:30:00Z")} />);
    expect(h).not.toContain("profil.ma.abend");
  });
});
