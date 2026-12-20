// PLANSPIEL-2 · 18.12.2026 — banc de l'intérieur Material (lecteur pur, contrat ../_innen.js).
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import KATALOG from "../../ablaeufeV2_1216.gen.json";
import { lesenInnenMaterial, INNEN_SCHLUESSEL, ABLAUF_IDS } from "../material.js";
import { regelLeserTransitiv, regelLeserDirekt, regelPaie } from "../../../__tests__/planspiel-1215-garde/_regeln.js";

const HEUTE = "2026-12-18";
const RECHTE = ["material", "msgs"];
const uebersicht = () => ({
  inventar: [
    { id: "art-1", name: "Warnbake", kategorie: "Sicherung", bestand: 3, mindest: 10, einheit: "Stk", preis: 1234.56 },
    { id: "art-2", name: "Funkgerät", kategorie: "Technik", bestand: 8, mindest: 2, preis: 987.65 },
  ],
  bewegungen: [
    { id: "b1", artikelId: "art-2", typ: "ausgabe", menge: 1, einheitNr: 7, baustelle: "Kaiserslautern Hbf", empfaengerId: "ma-1", empfaenger: "Erika Muster", ts: "2026-12-15T06:00:00Z" },
    { id: "b2", artikelId: "art-2", typ: "ausgabe", menge: 1, einheitNr: 8, baustelle: "Wörth", empfaengerId: "ma-2", empfaenger: "Max Probe", annahme: "teilweise", ts: "2026-12-14T06:00:00Z" },
    { id: "b3", artikelId: "art-2", typ: "rueckgabe", menge: 1, einheitNr: 8, ts: "2026-12-16T06:00:00Z" },
    { id: "b4", artikelId: "art-1", typ: "verlust", menge: 2, baustelle: "Wörth", empfaengerId: "ma-2", ts: "2026-12-16T08:00:00Z" },
    { id: "b5", artikelId: "art-2", typ: "ausgabe", menge: 1, einheitNr: 9, annahme: "voll", storniert: true, ts: "2026-12-10T06:00:00Z" },
  ],
  rueckgaben: [{ id: "r1", artikelId: "art-2", baustelle: "Wörth", menge: 1, maId: "ma-3", maName: "Ola Test", status: "pruefung", createdAt: "2026-12-17T10:00:00Z" }],
  nichtErhalten: [{ id: "n1", artikelId: "art-1", baustelle: "Kaiserslautern Hbf", datum: "2026-12-17", menge: 4, person: "Erika Muster", gemeldetAm: "2026-12-17T07:00:00Z" },
    { id: "n2", artikelId: "art-1", zurueckgezogen: true }],
  verbrauch: [{ id: "v1", artikelId: "art-1", name: "Warnbake", menge: 2, einheit: "Stk", schicht: { baustelle: "Wörth", tag: "2026-12-16" }, ts: "2026-12-16T18:00:00Z" },
    { id: "v2", artikelId: "art-1", menge: 9, storniert: true }],
  audit: [{ wer: "GEHEIM-AUDIT" }],
});
const baustellen = [{ id: "b-kl", name: "Kaiserslautern Hbf" }, { id: "b-w", name: "Wörth" }];
const mitarbeiter = [{ id: "ma-3", name: "Ola Test" }];
const signale = [{ code: "material_bestand_niedrig", artikelId: "art-1" }, { code: "material_rueckgabe_pruefung", objektId: "rueckgabe:r1" }];
const voll = (o = {}) => lesenInnenMaterial({ uebersicht: uebersicht(), baustellen, mitarbeiter, signale }, { profil: "material", heute: HEUTE, rechte: RECHTE, ...o });

describe("Intérieur Material", () => {
  const r = voll();
  const ob = (id) => r.objekte.find((o) => o.id === id);
  it("sans droit : verweigert ; clé AUS", () => {
    expect(lesenInnenMaterial({ uebersicht: uebersicht() }, { profil: "fuhrpark", heute: HEUTE, rechte: ["fzliste"] })).toEqual({ domaene: "material", verweigert: true });
    expect(INNEN_SCHLUESSEL).toBe("planspiel:innen_material_1218");
  });
  it("articles, bestand, mindest ; aucun prix", () => {
    expect(ob("artikel:art-1").zustandText).toBe("unter Mindestbestand");
    expect(ob("artikel:art-2").zustand).toBe("vorhanden");
    expect(JSON.stringify(r)).not.toMatch(/1234\.56|987\.65|GEHEIM-AUDIT|preis/);
  });
  it("chaque pièce par n° d'inventaire : le dernier mouvement dit où elle est", () => {
    expect(ob("einheit:art-2#7").zustandText).toBe("ausgegeben");
    expect(ob("einheit:art-2#8").zustandText).toBe("im Lager");
    expect(ob("einheit:art-2#9")).toBeUndefined();
    expect(r.links).toContainEqual({ von: "einheit:art-2#7", nach: "baustelle:b-kl", art: "auf_baustelle" });
    expect(r.links).toContainEqual({ von: "einheit:art-2#7", nach: "mitarbeiter:ma-1", art: "bei" });
  });
  it("Ausgaben, Verlust, Rückgabe, nicht erhalten, Verbrauch", () => {
    expect(ob("bewegung:b1").zustandText).toBe("Übergabe offen");
    expect(ob("bewegung:b2").zustand).toBe("teilweise");
    expect(ob("bewegung:b5").zustand).toBe("storniert");
    expect(ob("bewegung:b4").zustand).toBe("verloren");
    expect(ob("rueckgabe:r1").zustandText).toBe("wird geprüft");
    expect(ob("nichterhalten:n1").zustand).toBe("gemeldet");
    expect(ob("nichterhalten:n2").zustand).toBe("zurueckgezogen");
    expect(ob("verbrauch:v1").werte.tag).toBe("2026-12-16");
    expect(ob("verbrauch:v2")).toBeUndefined();
    expect(r.links).toContainEqual({ von: "verbrauch:v1", nach: "baustelle:b-w", art: "auf_baustelle" });
  });
  it("Abläufe en cours", () => {
    const ab = (id) => r.ablaeufe.find((a) => a.ablaufId === id);
    expect(ab("material_ablauf_ma_uebernahme").objekte).toEqual(["bewegung:b1"]);
    expect(ab("material_ablauf_uebergabe_nachsorge").objekte).toEqual(["bewegung:b2"]);
    expect(ab("material_ablauf_rueckgabe_pruefung").objekte).toEqual(["rueckgabe:r1"]);
    expect(ab("material_ablauf_katalog").objekte).toEqual(["artikel:art-1"]);
    expect(ab("material_ablauf_verbrauch").objekte).toEqual(["nichterhalten:n1"]);
    expect(ab("material_ablauf_miete").laufend).toBe("nicht gelesen");
    const ids = new Set(KATALOG.ablaeufe.map((a) => a.id));
    for (const id of ABLAUF_IDS) expect(ids.has(id), id).toBe(true);
  });
  it("gestes existants avec lien de l'écran d'origine", () => {
    const alle = new Set(KATALOG.ablaeufe.flatMap((a) => a.schritte.map((s) => s.gesteId)));
    for (const g of r.gesten) { expect(alle.has(g.gesteId)).toBe(true); expect(g.gesteId).not.toMatch(/lohn|abzug/i); }
    const g = Object.fromEntries(r.gesten.map((x) => [x.gesteId, x]));
    expect(g["material.rueckgabeEntscheiden"].link).toBe("/?ort=%2Fmatverfolgung");
    expect(g["material.rueckgabeEntscheiden"].fuer).toEqual(["rueckgabe:r1"]);
    expect(g["material.uebergabeBestaetigen"].link).toBe("/?ort=%2Fma%2Fmaterial");
    expect(g["material.baustellenQrErzeugen"].link).toBe("/?ort=%2Fmaterial");
    expect(g["app.inventarArtikelSpeichern"].link).toBe("nicht gelesen");
  });
  it("signaux du domaine", () => {
    const s = Object.fromEntries(r.signale.map((x) => [x.code, x]));
    expect(s.material_bestand_niedrig.objekte).toEqual(["artikel:art-1"]);
    expect(s.material_rueckgabe_pruefung.objekte).toEqual(["rueckgabe:r1"]);
    expect(s.material_verlust_ma.anzahl).toBe(0);
  });
  it("règle des noms : bureau = vrais noms (objet, sinon Stammdaten) ; Mitarbeiter = « Du » ; noms seulement dans `namen`", () => {
    const { namen, ...rest } = r;
    expect(namen).toEqual({ "mitarbeiter:ma-1": "Erika Muster", "mitarbeiter:ma-2": "Max Probe", "mitarbeiter:ma-3": "Ola Test" });
    expect(JSON.stringify(rest)).not.toMatch(/Erika|Max Probe|Ola/);
    const m = voll({ profil: "mitarbeiter", selbst: "ma-2" });
    expect(m.namen).toEqual({ "mitarbeiter:ma-2": "Du" });
    expect(JSON.stringify(m)).not.toMatch(/Erika|Max Probe|Ola/);
    expect(voll({ profil: "gast" }).namen).toBeUndefined();
  });
  it("sans source : nicht gelesen ; KW ; déterministe", () => {
    const leer = lesenInnenMaterial({}, { profil: "material", heute: HEUTE, rechte: RECHTE });
    expect(leer.objekte).toEqual([]);
    expect(leer.nichtGelesen.map((x) => x.id)).toEqual(["uebersicht", "verwaltung", "baustellen", "mitarbeiter", "signale"]);
    expect(leer.nichtGelesen[1].text).toBe("verwaltung: kein Recht auf PSA & Kleidung.");
    for (const a of leer.ablaeufe) expect(a.laufend).toBe("nicht gelesen");
    expect(leer.stand.kw).toBe("2026-W51");
    expect(JSON.stringify(voll())).toBe(JSON.stringify(r));
  });
  it("pureté H4", () => {
    const d = "src/modules/planspiel1215/lesen/innen/material.js", src = fs.readFileSync(d, "utf8");
    expect(regelLeserDirekt(d, src)).toEqual([]);
    expect(regelLeserTransitiv(d)).toEqual([]);
    expect(regelPaie(d, src)).toEqual([]);
  });
});

describe("Intérieur Material — PSA & Kleidung (COORD 18.12 19:58 : stock, sorties, tailles agrégées ; jamais de nom lié à une taille)", () => {
  const verwaltung = () => ({
    psaArtikel: [
      { id: "p1", name: "Warnweste", kategorie: "Kleidung", groesse: "L", bestand: 2, mindest: 5, einheit: "Stk", betrag: 12.34,
        ausgabeBuchungen: { a1: { menge: 1, abgebucht: 1 }, a2: { menge: 2, abgebucht: 2, zurueck: true } } },
      { id: "p2", name: "Warnweste", kategorie: "Kleidung", groesse: "XL", bestand: 7, mindest: 3 },
      { id: "p3", name: "Helm", kategorie: "PSA", groesse: "L", bestand: 4 },
    ],
    psaBestellungen: [{ id: "o1", artikelId: "p1", menge: 10, status: "bestellt", datum: "2026-12-16", lieferant: "Geheim GmbH", betrag: 99.99, notiz: "für Erika" },
      { id: "o2", artikelId: "p2", menge: 5, status: "geliefert", datum: "2026-12-01" }],
    psaAusgaben: [{ id: "a1", maId: "ma-1", maName: "Erika Muster", artikelId: "p1", groesse: "L" }],
  });
  const R = ["material", "psakleidung"];
  const r = lesenInnenMaterial({ uebersicht: uebersicht(), verwaltung: verwaltung(), baustellen, mitarbeiter, signale }, { profil: "verwaltung", heute: HEUTE, rechte: R });
  const ob = (id) => r.objekte.find((o) => o.id === id);
  it("articles PSA : stock, Mindestbestand, sorties agrégées ; tailles agrégées", () => {
    expect(ob("psaartikel:p1").zustandText).toBe("unter Mindestbestand");
    expect(ob("psaartikel:p1").werte).toMatchObject({ groesse: "L", ausgaben: 2, ausgegebeneMenge: 3, zurueckgebucht: 1 });
    expect(r.stand.psa).toEqual({ ausgaben: 2, zurueckgebucht: 1, bestandJeGroesse: { L: 6, XL: 7 } });
    expect(ob("psabestellung:o1").zustand).toBe("bestellt");
    expect(r.links).toContainEqual({ von: "psabestellung:o1", nach: "psaartikel:p1", art: "artikel" });
    const ab = r.ablaeufe.find((a) => a.ablaufId === "d4_verwaltung_psa_bestand");
    expect(ab.objekte).toEqual(["psaartikel:p1", "psabestellung:o1"]);
    expect(r.ablaeufe.find((a) => a.ablaufId === "d4_verwaltung_psa_ausgabe").laufend).toBe("nicht gelesen");
    const g = Object.fromEntries(r.gesten.map((x) => [x.gesteId, x]));
    expect(g["verwaltung.psaBestellungLiefern"].link).toBe("/?ort=%2Fpsakleidung");
  });
  it("jamais de nom, de prix, de fournisseur ni de remise à une personne", () => {
    const { namen, ...rest } = r;
    const s = JSON.stringify(rest);
    for (const v of ["12.34", "99.99", "Geheim GmbH", "für Erika", "psaAusgaben", "maName"]) expect(s).not.toContain(v);
    expect(r.objekte.some((o) => o.art === "psaartikel" && r.links.some((l) => l.von === o.id && l.nach.startsWith("mitarbeiter:")))).toBe(false);
    void namen;
  });
  it("droits par section : sans psakleidung, pas de PSA ; avec psakleidung seul, pas de Lager", () => {
    const ohnePsa = lesenInnenMaterial({ uebersicht: uebersicht(), verwaltung: verwaltung() }, { profil: "material", heute: HEUTE, rechte: ["material"] });
    expect(ohnePsa.objekte.some((o) => o.art.startsWith("psa"))).toBe(false);
    expect(ohnePsa.stand.psa).toBe("nicht gelesen");
    const nurPsa = lesenInnenMaterial({ uebersicht: uebersicht(), verwaltung: verwaltung() }, { profil: "verwaltung", heute: HEUTE, rechte: ["psakleidung"] });
    expect(nurPsa.objekte.every((o) => o.art.startsWith("psa"))).toBe(true);
    expect(nurPsa.nichtGelesen[0]).toEqual({ id: "uebersicht", text: "uebersicht: kein Recht auf das Lager." });
  });
});
