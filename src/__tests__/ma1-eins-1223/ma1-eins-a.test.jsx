// MA-1 · 23.12.2026 — josan:zwilling_eins_1223 chez le Mitarbeiter, un papier encore valable n'est pas « abgelaufen » (la Vorschau le juge au jour de
// la SCHICHT, l'écran parle d'AUJOURD'HUI ; le dernier jour est encore valable).
// Commit B : la carte « Morgen » sous la Schicht, et « alles bereit » seulement quand rien ne manque. DONNÉES INVENTÉES.
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { mitarbeiterListe } from "../../modules/zwillingNeu/kern/listeMitarbeiter.js";
import { nachweisKurz } from "../../modules/zwillingNeu/kern/nachweisWort.js";
import { verbundenEins } from "../../lib/smart/verbundenEins.js";
import { verbundenFuer } from "../../lib/smart/verbunden.js";
vi.mock("../../modules/planspielFassung/josan/schalter.js", async (orig) => ({ ...(await orig()), zwillingEinsAn: () => true }));
const { default: MaAbend, MaAbendAnsicht, MaAbendKarte } = await import("../../modules/smart/profil/MaAbend.jsx");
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
  const ABEND = new Date("2026-12-23T16:30:00Z"), a = { gelesen: true, tag: "2026-12-24", schichten: [{ baustelle: "Musterstadt", uhrzeit: "07:00-15:00", treffpunkt: "Tor 1", unbestaetigt: false }], tun: [], kompassGelesen: true };
  const h = (offen) => renderToStaticMarkup(<MaAbendAnsicht a={a} offen={offen} />);
  it("ne se montre plus au-dessus de Heute, mais dans sa carte à elle", () => {
    const p = { lage: null, data: null, person: { name: "Anna Muster", maId: "m1" }, jetzt: ABEND };
    expect(renderToStaticMarkup(<MaAbend {...p} />)).not.toContain("profil.ma.abend"); expect(renderToStaticMarkup(<MaAbendKarte {...p} />)).toContain("profil.ma.abend");
    expect(renderToStaticMarkup(<MaAbendKarte {...p} jetzt={new Date("2026-12-23T14:30:00Z")} />)).toBe("");
  });
  it("« Für morgen ist alles bereit. » seulement quand la liste de Heute est lue et vide", () => {
    expect(h({ gelesen: true, anzahl: 0 })).toContain("alles bereit");
    for (const o of [{ gelesen: true, anzahl: 1 }, { gelesen: false, anzahl: 0 }, { gelesen: false, anzahl: null }, null]) { expect(h(o)).not.toContain("alles bereit"); expect(h(o)).toContain("Musterstadt"); }
  });
  it("le mot « Treffpunkt » une seule fois, sans l'adresse du lien", () => {
    const x = renderToStaticMarkup(<MaAbendAnsicht a={{ ...a, schichten: [{ ...a.schichten[0], treffpunkt: "Treffpunkt Musterstadt Gbf https://maps.example/x" }] }} />).replace(/<[^>]*>/g, "");
    expect(x.match(/Treffpunkt/g)).toHaveLength(1); expect(x).toContain("Musterstadt Gbf"); expect(x).not.toContain("https");
  });
  it("sa place : juste sous la Schicht, avant « Dein Stand » (au téléphone comme au bureau : `held`)", () => {
    const q = readFileSync(new URL("../../modules/ma-design/MaHeute.jsx", import.meta.url), "utf8");
    expect(q).toMatch(/stand \|\| morgenKarte \|\| krankT\.darunter \? <>\{heldKern\}\{krankT\.darunter\}\{morgenKarte\}\{stand\}<\/> : heldKern/);   // 24.12 : « Krank gemeldet » (nuit en cours) vient entre la Schicht et « Morgen »
  });
});
