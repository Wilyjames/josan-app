// Banc du lecteur lesen/liste.js (FENÊTRE P · H6, clé planspiel:liste_1218).
import { describe, it, expect } from "vitest";
import { lesenListe, sortiere, filtere, arbeitsStand, listeAn, LISTE_SCHALTER, NUR_LISTE, SIMULATION_SATZ } from "../liste.js";
import { lesenSignale } from "../signale.js";
import { lesenAblaeufe } from "../ablaeufe.js";
import Z from "../innen/zuordnung.gen.json";

const ELEMENTE = Object.keys(Z.elemente || Z);
const BAU = {
  standard: "2026-12-14",
  wochen: [
    { montag: "2026-12-07", kw: "50", gelesen: true, mit: [], ohne: [], ohneName: null },
    { montag: "2026-12-14", kw: "51", gelesen: true,
      mit: [
        { id: "bau.nord", name: "Nordbahnhof", schichten: 3, stunden: 24.5, projekt: { text: "Projekt: Testprojekt" }, zustand: { art: "offen", zeichen: "!", wort: "1 Schicht nicht bestätigt" },
          leute: [{ name: "Test Person A" }, { name: "Test Person B" }] },
        { id: "bau.ahorn", name: "Ahornweg", schichten: 1, stunden: 8, projekt: { text: "ohne Projekt" }, zustand: { art: "ok", zeichen: "✓", wort: "alle Schichten bestätigt" }, leute: null },
      ],
      ohne: [{ id: "bau.zeder", name: "Zederstraße", zuletzt: "50", naechste: null, projekt: { text: "ohne Projekt" } }],
      ohneName: { schichten: 2 } },
  ],
};
const quellen = (mehr = {}) => ({
  baustellen: BAU,
  ablaeufe: lesenAblaeufe({}, { profil: null, heute: "2026-12-18" }),
  signale: lesenSignale({}, { profil: "chefin", heute: "2026-12-18" }),
  elemente: ELEMENTE,
  ...mehr,
});

describe("lesenListe — les mêmes éléments que la ville", () => {
  it("Baustellen de la KW montrée (standard), Abläufe et Signale ; chaque ligne a son art", () => {
    const r = lesenListe(quellen(), { profil: "chefin", heute: "2026-12-18" });
    expect(r.stand).toBe("ok");
    expect(r.kw).toBe("51");
    expect(r.zahl.baustelle).toBe(4);
    expect(r.zahl.ablauf).toBeGreaterThan(10);
    expect(r.zahl.signal).toBeGreaterThan(10);
    expect(r.nichtGelesen).toEqual([]);
    expect(r.zeilen.map((z) => z.art).filter((a, i, l) => l.indexOf(a) === i)).toEqual(["baustelle", "ablauf", "signal"]);
  });
  it("une autre KW : celle passée par l'hôte", () => {
    const r = lesenListe(quellen({ kw: "2026-12-07" }), { profil: "chefin" });
    expect(r.kw).toBe("50");
    expect(r.zahl.baustelle).toBe(0);
  });
  it("Baustelle : icône + mot, Std. jamais h, « ohne Name » et sans Schicht", () => {
    const z = lesenListe(quellen(), { profil: "chefin" }).zeilen.filter((x) => x.art === "baustelle");
    const nord = z.find((x) => x.id === "bau.nord");
    expect(nord).toMatchObject({ ziel: "bau.nord", zustand: "offen", zeichen: "!", wort: "1 Schicht nicht bestätigt" });
    expect(nord.text).toBe("3 Schichten · 24,5 Std. · Projekt: Testprojekt");
    expect(z.find((x) => x.id === "bau.ohne-name").text).toBe("2 Schichten ohne Baustelle");
    expect(z.find((x) => x.id === "bau.zeder")).toMatchObject({ zustand: "ohne", zeichen: "○", text: "zuletzt KW 50 · ohne Projekt" });
    expect(JSON.stringify(z)).not.toMatch(/\d\s?h\b/);
  });
  it("les noms selon namenRegel : bureau voit les noms ; Mitarbeiter seulement « Du » ; autre profil aucun", () => {
    const wer = (profil, selbst) => lesenListe(quellen({ selbst }), { profil }).zeilen.find((x) => x.id === "bau.nord").wer;
    expect(wer("chefin")).toEqual(["Test Person A", "Test Person B"]);
    expect(wer("mitarbeiter", "Test Person B")).toEqual(["Du"]);
    expect(wer("mitarbeiter")).toBeUndefined();
    expect(wer("gast")).toBeUndefined();
  });
  it("Signale → sig.<typ>, événements → ev.<bild> : les ids de la ville ; chacun ouvre son intérieur", () => {
    const z = lesenListe(quellen(), { profil: "chefin" }).zeilen.filter((x) => x.art === "signal");
    for (const x of z) expect(ELEMENTE, x.id).toContain(x.ziel);
    expect(z.find((x) => x.id === "ereignis:krankmeldung").ziel).toBe("ev.krank");
  });
  it("les signaux de la paie : « Lohn: manuell », jamais un état réglable", () => {
    const z = lesenListe(quellen(), { profil: "chefin" }).zeilen.filter((x) => /lohn_|monat_nicht|abwesenheit_offen/.test(x.id));
    expect(z.length).toBeGreaterThan(0);
    for (const x of z) expect(x).toMatchObject({ zustand: "geschuetzt", wort: "Lohn: manuell" });
  });
  it("Abläufe : un id de la ville (abl.*) ouvre l'intérieur ; sinon « nur in der Liste », rien d'inventé", () => {
    const z = lesenListe(quellen(), { profil: "chefin" }).zeilen.filter((x) => x.art === "ablauf");
    const mit = z.filter((x) => x.ziel), ohne = z.filter((x) => !x.ziel);
    for (const x of mit) expect(ELEMENTE).toContain(x.ziel);
    for (const x of ohne) expect(x.hinweis).toBe(NUR_LISTE);
    expect(mit.length + ohne.length).toBe(z.length);
  });
  it("ablaufInnen(id) (PLANSPIEL-2) : la ligne passe à un intérieur par son id ; null ou erreur = « nur in der Liste »", () => {
    const ohne = lesenListe(quellen({ elemente: [] }), { profil: "chefin" }).zeilen.filter((x) => x.art === "ablauf");
    expect(ohne.every((x) => x.ziel === null)).toBe(true);
    const mit = lesenListe(quellen({ elemente: [], ablaufInnen: (id) => `ablauf.${id}` }), { profil: "chefin" }).zeilen.filter((x) => x.art === "ablauf");
    expect(mit.every((x) => x.ziel === `ablauf.${x.id.slice(7)}` && !x.hinweis)).toBe(true);
    const kaputt = lesenListe(quellen({ elemente: [], ablaufInnen: () => { throw new Error("x"); } }), { profil: "chefin" }).zeilen.filter((x) => x.art === "ablauf");
    expect(kaputt.every((x) => x.ziel === null && x.hinweis === NUR_LISTE)).toBe(true);
  });
  it("rien fourni : « nicht gelesen » par catégorie, jamais 0", () => {
    const r = lesenListe({}, { profil: "chefin" });
    expect(r.stand).toBe("nicht_gelesen");
    expect(r.zahl).toEqual({ baustelle: null, ablauf: null, signal: null });
    expect(r.nichtGelesen.map((x) => x.satz)).toEqual(["Baustelle: nicht gelesen", "Ablauf: nicht gelesen", "Signal: nicht gelesen"]);
    const w = lesenListe({ baustellen: { standard: "2026-12-14", wochen: [{ montag: "2026-12-14", gelesen: false }] } });
    expect(w.zahl.baustelle).toBeNull();
  });
  it("ne modifie pas ses entrées", () => {
    const q = quellen(); const avant = JSON.stringify(q.baustellen);
    lesenListe(q, { profil: "chefin" });
    expect(JSON.stringify(q.baustellen)).toBe(avant);
  });
});

describe("les mots d'une ligne", () => {
  const Q = { ablaeufe: { eintraege: [
    { art: "ablauf", id: "a1", name: "Ganz Lohn", von: 2, geschuetzt: true, schritte: [] },
    { art: "ablauf", id: "a2", name: "Teils", von: 3, schritte: [{ nr: 1 }, { nr: 2, geschuetzt: true }, { nr: 3 }] },
    { art: "ablauf", id: "a3", name: "Frei", von: 4, schritte: [] },
  ] }, signale: { eintraege: [{ art: "signal", id: "bestand_niedrig", name: "bestand_niedrig", an: [], anzahl: 0 }, { art: "signal", id: "ln_fehlt", name: "ln_fehlt", an: null }] } };
  it("un Ablauf entier de la paie : « Lohn: manuell » ; quelques pas protégés : l'Ablauf reste un Ablauf ; le nombre de pas une seule fois", () => {
    const z = Object.fromEntries(lesenListe(Q, { profil: "chefin" }).zeilen.map((x) => [x.id, x]));
    expect(z["ablauf:a1"]).toMatchObject({ zustand: "geschuetzt", wort: "Lohn: manuell", text: "2 Schritte" });
    expect(z["ablauf:a2"]).toMatchObject({ zustand: "katalog", wort: "3 Schritte", text: "Geschützte Schritte bleiben manuell" });
    expect(z["ablauf:a3"]).toMatchObject({ wort: "4 Schritte", text: "" });
  });
  it("un signal sans nom propre : le nom de la ville (PL.info), sinon l'id lisible", () => {
    const z = lesenListe({ ...Q, namen: (id) => (id === "sig.bestand_niedrig" ? "Bestand niedrig" : null) }, { profil: "chefin" }).zeilen;
    expect(z.find((x) => x.id === "signal:bestand_niedrig").titel).toBe("Bestand niedrig");
    expect(z.find((x) => x.id === "signal:ln_fehlt").titel).toBe("Ln fehlt");
    const k = lesenListe({ ...Q, namen: () => { throw new Error("x"); } }, { profil: "chefin" }).zeilen;
    expect(k.find((x) => x.id === "signal:bestand_niedrig").titel).toBe("Bestand niedrig");
  });
});

describe("sortiere / filtere", () => {
  const z = lesenListe(quellen(), { profil: "chefin" }).zeilen;
  it("par nom, par état (ce qui demande un geste d'abord), par art", () => {
    const n = sortiere(z, "name").map((x) => x.titel);
    expect(n).toEqual([...n].sort((a, b) => a.localeCompare(b, "de", { sensitivity: "base" })));
    expect(sortiere(z, "zustand")[0].zustand).toBe("offen");
    expect(sortiere(z, "art")[0].art).toBe("baustelle");
    expect(sortiere(z, "inconnu").length).toBe(z.length);
  });
  it("filtre par art et par texte, sans casse", () => {
    expect(filtere(z, { art: "baustelle" }).length).toBe(4);
    expect(filtere(z, { suche: "nordbahn" }).map((x) => x.id)).toEqual(["bau.nord"]);
    expect(filtere(z, { suche: "test person a" }).map((x) => x.id)).toEqual(["bau.nord"]);
    expect(filtere(z, { art: "x" }).length).toBe(z.length);
  });
});

describe("arbeitsStand — le bandeau Echt / Simulation", () => {
  it("Echt, avec l'heure de lecture ou « nicht gelesen »", () => {
    expect(arbeitsStand({ modus: "echt", stand: "22:40" })).toMatchObject({ art: "echt", wort: "Echt", satz: "Echte Daten · Stand 22:40" });
    expect(arbeitsStand({ modus: "echt" }).satz).toBe("Echte Daten · Stand: nicht gelesen");
  });
  it("Was wäre, Probe, Spiel : la phrase du bandeau de Mein Zwilling", () => {
    for (const m of ["simulation", "probe", "spiel"]) expect(arbeitsStand({ modus: m })).toMatchObject({ art: "simulation", satz: SIMULATION_SATZ });
    expect(SIMULATION_SATZ).toBe("Simulation · keine Änderungen am Einsatzplan");
  });
  it("inconnu : jamais « Echt » par défaut", () => {
    expect(arbeitsStand({}).art).toBe("nicht_gelesen");
    expect(arbeitsStand().satz).toBe("Echt oder Simulation: nicht gelesen");
  });
});

describe("la clé", () => {
  it("seul true allume ; erreur = AUS", () => {
    expect(LISTE_SCHALTER).toBe("planspiel:liste_1218");
    expect(listeAn((k) => k === LISTE_SCHALTER)).toBe(true);
    expect(listeAn(() => "an")).toBe(false);
    expect(listeAn(() => { throw new Error("x"); })).toBe(false);
    expect(listeAn(null)).toBe(false);
  });
});
