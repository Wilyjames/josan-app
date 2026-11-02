// ============================================================
//  §6 MATERIAL — Konzept Optimierung 08.08.
//  Prévision · réutilisation · état réel · retour par exception ·
//  cascade Storniert · analyse.
//
//  Le fil rouge : ne jamais sortir du neuf sans avoir regardé ce qui
//  traîne déjà dehors, et ne jamais faire disparaître une position — lui
//  donner une suite.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  MAT_LAGE, LAGE_WORT, lageVon, bestandsLage, bedarfPrognose, wiederverwendung,
  rueckgabeAusnahme, stornoKaskade, materialAnalyse,
} from "../bestandslage.js";

// ─────────────────────────── 6.3 ───────────────────────────
describe("§6.3 — les neuf états réels, lus par-dessus l'existant", () => {
  it("les statuts historiques retrouvent leur place", () => {
    expect(lageVon("im Lager")).toBe("verfuegbar");
    expect(lageVon("Ausgabe geplant")).toBe("reserviert");
    expect(lageVon("Ausgabe in Prüfung")).toBe("vorbereitet");
    expect(lageVon("unterwegs")).toBe("unterwegs");
    expect(lageVon("auf Baustelle")).toBe("geliefert");
    expect(lageVon("Rückgabe in Prüfung")).toBe("zurueck");
    expect(lageVon("defekt")).toBe("defekt");
    expect(lageVon("nicht im Bestand")).toBe("verloren");
  });
  it("annuler REND l'article au stock", () => {
    expect(lageVon("storniert")).toBe("verfuegbar");
  });
  it("un statut inconnu ne fait pas disparaître du stock", () => {
    expect(lageVon("irgendwas Neues")).toBe("verfuegbar");
    expect(lageVon(undefined)).toBe("verfuegbar");
  });
  it("les neuf états du concept existent, avec leurs mots", () => {
    expect(MAT_LAGE).toHaveLength(9);
    expect(LAGE_WORT.unterwegs).toBe("In Transit");
  });
  it("l'état réel sépare ce qui est LIBRE de ce qui est PROMIS", () => {
    const b = bestandsLage([
      { menge: 10, status: "im Lager" },
      { menge: 4, status: "Ausgabe geplant" },
      { menge: 3, status: "auf Baustelle" },
      { menge: 2, status: "Rückgabe in Prüfung" },
      { menge: 1, status: "defekt" }]);
    expect(b.verfuegbar).toBe(10);
    expect(b.gebunden, "réservé + livré : promis à quelqu'un").toBe(7);
    // BUGS-947 · S168-5 — ce banc encodait le defaut : « Rückgabe in Prüfung »
    // n'est PAS rentree, elle ne peut donc pas etre comptee libre. `frei` ne
    // compte plus que `verfuegbar`, et les 2 en Prüfung se lisent dans leur
    // propre colonne `zurueck`.
    expect(b.frei, "libre = ce qui est VRAIMENT au comptoir").toBe(10);
    expect(b.zurueck, "…et les 2 en Prüfung restent lisibles a part").toBe(2);
    expect(b.gesamt).toBe(20);
    expect(b.text).toContain("Verfügbar: 10");
  });
});

// ─────────────────────────── 6.1 ───────────────────────────
describe("§6.1 — la prévision du besoin, proposée et traçable", () => {
  const REGELN = { jePerson: [{ artikelId: "weste", name: "Warnweste", menge: 1 }],
    jeFunktion: { SIPO: [{ artikelId: "funk", name: "Funkgerät", menge: 2 }] } };

  it("par personne et par fonction, chaque ligne dit d'où elle vient", () => {
    const p = bedarfPrognose({ teamGroesse: 6, funktionen: ["SIPO"], tage: 1 }, [], REGELN);
    const weste = p.find((x) => x.artikelId === "weste");
    expect(weste.menge).toBe(6);
    expect(weste.quelle).toContain("je Person");
    expect(p.find((x) => x.artikelId === "funk").quelle).toContain("Funktion SIPO");
  });
  it("l'historique des chantiers du MÊME type, ramené à l'équipe et à la durée", () => {
    const historie = [
      { baustelleTyp: "BÜP", artikelId: "kegel", name: "Leitkegel", menge: 20, teamGroesse: 4, tage: 1 },
      { baustelleTyp: "BÜP", artikelId: "kegel", name: "Leitkegel", menge: 30, teamGroesse: 6, tage: 1 },
      { baustelleTyp: "Weiche", artikelId: "kegel", name: "Leitkegel", menge: 200, teamGroesse: 4, tage: 1 },
    ];
    const p = bedarfPrognose({ baustelleTyp: "BÜP", teamGroesse: 8, tage: 2 }, historie, {});
    // Ø 5 par personne et par jour × 8 × 2 = 80 ; le chantier « Weiche » est ignoré
    expect(p.find((x) => x.artikelId === "kegel").menge).toBe(80);
    expect(p[0].quelle).toContain("2 ähnlichen");
  });
  it("deux sources pour le même article : la plus grande, et les deux nommées", () => {
    const p = bedarfPrognose({ baustelleTyp: "BÜP", teamGroesse: 4, tage: 1 },
      [{ baustelleTyp: "BÜP", artikelId: "weste", name: "Warnweste", menge: 12, teamGroesse: 4, tage: 1 }],
      REGELN);
    const w = p.find((x) => x.artikelId === "weste");
    expect(w.menge, "12 de l'historique, pas 4+12").toBe(12);
    expect(w.herkunft).toHaveLength(2);
  });
  it("tout reste une PROPOSITION", () => {
    expect(bedarfPrognose({ teamGroesse: 2 }, [], REGELN)[0].vorschlag).toBe(true);
  });
  it("sans rien, on ne propose rien", () => {
    expect(bedarfPrognose({}, [], {})).toEqual([]);
  });
});

// ─────────────────────────── 6.2 ───────────────────────────
describe("§6.2 — réutiliser avant de sortir du neuf", () => {
  const B = { artikelId: "kegel", name: "Leitkegel", menge: 10, baustelle: "Speyer Bf" };

  it("les cinq sources, dans l'ordre du plus sûr au plus lointain", () => {
    const w = wiederverwendung(B, { vorhanden: [
      { artikelId: "kegel", menge: 2, baustelle: "Worms", lage: "geliefert", distanzKm: 40 },
      { artikelId: "kegel", menge: 2, baustelle: "Speyer Bf", lage: "geliefert", team: true },
      { artikelId: "kegel", menge: 2, baustelle: "Mainz", lage: "verfuegbar", storniert: true },
      { artikelId: "kegel", menge: 2, baustelle: "Lager", lage: "zurueck" },
      { artikelId: "kegel", menge: 2, baustelle: "Ludwigshafen", lage: "geliefert", benutzt: false, distanzKm: 8 },
    ] });
    expect(w.quellen.map((q) => q.grund[0] + q.grund.slice(1, 12))).toEqual([
      "bereits beim", "durch Storni", "in Rückgabe", "ausgegeben, ", "auf Worms (4"]);
    expect(w.gedeckt).toBe(10);
    expect(w.rest).toBe(0);
    expect(w.empfehlung).toContain("keine Neuausgabe");
  });
  it("ce qui manque est dit en clair", () => {
    const w = wiederverwendung(B, { vorhanden: [
      { artikelId: "kegel", menge: 3, lage: "zurueck" }] });
    expect(w.gedeckt).toBe(3);
    expect(w.rest).toBe(7);
    expect(w.empfehlung).toContain("7 neu ausgeben");
  });
  it("rien de réutilisable : on le dit au lieu de rester muet", () => {
    expect(wiederverwendung(B, { vorhanden: [] }).empfehlung).toContain("neu ausgeben");
  });
  it("un autre article ne compte pas", () => {
    expect(wiederverwendung(B, { vorhanden: [{ artikelId: "weste", menge: 50, lage: "zurueck" }] })
      .gedeckt).toBe(0);
  });
  it("le plus proche d'abord, à rang égal", () => {
    const w = wiederverwendung(B, { vorhanden: [
      { artikelId: "kegel", menge: 5, baustelle: "Loin", lage: "verfuegbar", distanzKm: 90 },
      { artikelId: "kegel", menge: 5, baustelle: "Près", lage: "verfuegbar", distanzKm: 5 }] });
    expect(w.quellen[0].baustelle).toBe("Près");
  });
});

// ─────────────────────────── 6.4 ───────────────────────────
describe("§6.4 — « tout est revenu », puis les exceptions seulement", () => {
  const POS = [{ id: "p1", name: "Leitkegel", menge: 20 },
    { id: "p2", name: "Funkgerät", menge: 4 },
    { id: "p3", name: "Warnweste", menge: 6 }];

  it("aucune exception : tout est rentré, en un geste", () => {
    const r = rueckgabeAusnahme(POS, []);
    expect(r.allesZurueck).toBe(true);
    expect(r.zeilen.every((z) => z.zurueck === z.gesamt)).toBe(true);
    expect(r.text).toContain("3 Position(en) vollständig");
  });
  it("deux exceptions sur quarante lignes : seules les deux se saisissent", () => {
    const r = rueckgabeAusnahme(POS, [
      { id: "p1", art: "fehlt", menge: 3 },
      { id: "p2", art: "defekt", menge: 1, notiz: "Display gebrochen" }]);
    expect(r.allesZurueck).toBe(false);
    expect(r.mitAusnahme).toHaveLength(2);
    expect(r.zeilen[0].zurueck).toBe(17);
    expect(r.zeilen[0].text).toContain("17/20");
    expect(r.zeilen[1].ausnahmen[0].notiz).toBe("Display gebrochen");
    expect(r.zeilen[2].zurueck, "la troisième est rentrée entière").toBe(6);
  });
  it("sans quantité, l'exception porte sur toute la ligne", () => {
    const r = rueckgabeAusnahme([{ id: "p1", menge: 5 }], [{ id: "p1", art: "verloren" }]);
    expect(r.zeilen[0].zurueck).toBe(0);
    expect(r.zeilen[0].ausnahmen[0].menge).toBe(5);
    expect(r.zeilen[0].lage).toBe("verloren");
  });
  it("chaque exception mène à un état de stock", () => {
    const r = rueckgabeAusnahme([{ id: "p1", menge: 4 }],
      [{ id: "p1", art: "transfer", menge: 4 }]);
    expect(r.zeilen[0].ausnahmen[0].lage).toBe("unterwegs");
  });
  it("une exception inconnue est ignorée, pas inventée", () => {
    expect(rueckgabeAusnahme([{ id: "p1", menge: 4 }], [{ id: "p1", art: "bizarre" }])
      .allesZurueck).toBe(true);
  });
});

// ─────────────────────────── 6.5 ───────────────────────────
describe("§6.5 — Storniert : chaque position reçoit une suite", () => {
  it("les cinq cas du concept, chacun avec son sort", () => {
    const k = stornoKaskade([
      { id: "1", name: "Bedarf", menge: 5, status: "" },
      { id: "2", name: "Reserviert", menge: 5, status: "Ausgabe geplant" },
      { id: "3", name: "Vorbereitet", menge: 5, status: "Ausgabe in Prüfung" },
      { id: "4", name: "Transit", menge: 5, status: "unterwegs" },
      { id: "5", name: "Geliefert", menge: 5, status: "auf Baustelle" }]);
    expect(k.positionen.map((p) => p.neueLage)).toEqual([
      "verfuegbar", "verfuegbar", "verfuegbar", "unterwegs", "geliefert"]);
    expect(k.zuErledigen.map((p) => p.name), "trois demandent un geste humain")
      .toEqual(["Vorbereitet", "Transit", "Geliefert"]);
    expect(k.positionen[4].folge).toContain("zurückholen");
  });
  it("la valeur en jeu est CHIFFRÉE — mais rien n'est déduit tout seul", () => {
    const k = stornoKaskade([
      { id: "1", name: "Reserviert", menge: 1, status: "reserviert", kostenCt: 5000 },
      { id: "2", name: "Benutzt", menge: 1, status: "benutzt", kostenCt: 3000 }]);
    expect(k.wertBetroffenCt, "ce qui a servi reste dû ; seul le réservé se libère").toBe(5000);
    expect(k.positionen[0].kostenEntfaellt).toBe(true);
    expect(k.positionen[1].kostenEntfaellt).toBe(false);
    // le coût du matériel n'arrive à la Statistik que par une Kostenposition
    // saisie à la main : une annulation ne doit pas l'effacer en douce.
    expect(k.kostenHinweis).toContain("Nichts wird automatisch abgezogen");
  });
  it("sans valeur en jeu, aucune phrase sur les coûts", () => {
    expect(stornoKaskade([{ id: "1", menge: 1, status: "reserviert" }]).kostenHinweis).toBe("");
  });
  it("l'histoire ne s'efface pas", () => {
    expect(stornoKaskade([{ id: "1", menge: 1 }]).verlaufBleibt).toBe(true);
  });
  it("sans matériel, on le dit", () => {
    expect(stornoKaskade([]).text).toContain("kein Material");
  });
});

// ─────────────────────────── 6.6 ───────────────────────────
describe("§6.6 — ce que le matériel coûte pour rien", () => {
  it("pertes et casse, par Baustelle, en euros", () => {
    const a = materialAnalyse([
      { name: "Funkgerät", baustelle: "Speyer Bf", menge: 2, status: "nicht im Bestand", preisCt: 12000 },
      { name: "Weste", baustelle: "Speyer Bf", menge: 4, status: "defekt", preisCt: 1500 },
      { name: "Kegel", baustelle: "Worms", menge: 1, status: "verloren", preisCt: 800 }], []);
    expect(a.verlustCt).toBe(24800);
    expect(a.defektCt).toBe(6000);
    expect(a.verlusteJeBaustelle[0].baustelle, "le plus cher d'abord").toBe("Speyer Bf");
    expect(a.verlusteJeBaustelle[0].verloren).toBe(2);
    expect(a.text).toContain("248,00 € verloren");
  });
  it("le capital qui dort dehors", () => {
    const a = materialAnalyse([
      { name: "Kegel", baustelle: "Mainz", menge: 40, status: "auf Baustelle", preisCt: 500, seitTagen: 90 },
      { name: "Weste", baustelle: "Mainz", menge: 4, status: "auf Baustelle", preisCt: 1500, seitTagen: 3 }], []);
    expect(a.immobil).toHaveLength(1);
    expect(a.immobilCt).toBe(20000);
    expect(a.text).toContain("liegt seit über 30 Tagen");
  });
  it("sous le minimum, et le surstock qui dort en rayon", () => {
    const a = materialAnalyse([], [
      { name: "Funkgerät", menge: 1, minMenge: 6, verbrauch30: 2 },
      { name: "Kegel", menge: 900, minMenge: 50, verbrauch30: 10 },
      { name: "Altbestand", menge: 40, verbrauch30: 0 }]);
    expect(a.knapp[0].fehlt).toBe(5);
    expect(a.ueberbestand.map((u) => u.name)).toContain("Kegel");
    expect(a.ueberbestand.find((u) => u.name === "Kegel").monate).toBe(90);
    expect(a.ueberbestand.find((u) => u.name === "Altbestand").monate,
      "jamais consommé : pas de durée calculable, mais signalé").toBe(null);
  });
  it("rien d'anormal se dit aussi", () => {
    expect(materialAnalyse([], []).text).toBe("nichts Auffälliges");
  });
});
