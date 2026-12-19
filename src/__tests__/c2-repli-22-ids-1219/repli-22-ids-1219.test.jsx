// ============================================================
//  I172e (compte 2, 19.12.2026) — refus SELBST de repli-22 (67bf8b58b0) + réserve r25-r44 : jamais d'identifiant brut ni de
//  code brut à l'écran. Sans nom → « eine Person » ; Fahrzeug sans Kennzeichen → « ein Fahrzeug » ; sources et familles de
//  contrôles → libellés allemands ; domaine d'exposition inconnu → « weitere Ressource ».
//  Données INVENTÉES : des UUID réels de forme (motif UUID), des codes bruts. Contre-épreuves : l'entrée CONTIENT bien les ids
//  (le banc ne passe pas à vide) ; deux personnes sans nom restent DEUX (le conflit n'est pas perdu) ; même personne → aucun
//  conflit ; avec Kennzeichen, le texte d'avant est inchangé. Clés AUS : rien rendu.
//  Paie : jamais ouverte (3 vi.mock par nom, recette repli-22) ; lancé sous paie-garde.wache.mjs.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
vi.mock("../../lib/lohnKontoProfile.js", () => ({ kontoProfile: () => [], istLohnRecht: () => false }));
vi.mock("../../lib/lohnEntscheide1111.js", () => ({ LOHN_ENTSCHEIDE_SCHALTER: "lohn:entscheide_1111", lohnEntscheidAn: () => false, lohnEntscheidSetzen: () => {}, lohnEntscheideQuelle: () => {} }));
vi.mock("../../modules/lohn/lohnGruppeQuelle.js", () => ({ lohnGruppeQuelleSetzen: () => {} }));
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { alsProfil } from "../../modules/v2/anschluss/__tests__/_rechte.js";
import { fahrzeugWeg } from "../../modules/v2/gedaechtnis/lesen/repli22/fahrzeugWegEcht.js";
import { fahrzeugKonflikte, bettKonflikte } from "../../modules/v2/gedaechtnis/lesen/repli22/einheitDoppeltEcht.js";
import { teilDossiers, teilDossierEchtLesen, V2_TEIL_DOSSIER_ECHT } from "../../modules/v2/gedaechtnis/lesen/repli22/teilDossierEcht.js";
import { uhrBewerten } from "../../modules/v2/gedaechtnis/lesen/repli22/serverUhrEcht.js";
import { Repli22Echt } from "../../modules/v2/ansicht/repli22/Repli22Echt.jsx";
import { RechnungenEcht } from "../../modules/v2/ansicht/rechnungen/RechnungenEcht.jsx";
import { expositionAusLauf } from "../../modules/v2/ansicht/exposition/expositionEcht.js";
import { abgleichEingabe } from "../../modules/v2/ansicht/rechnungen/rechnungenEcht.js";
import { rechnungenAbgleichen } from "../../modules/v2/gedaechtnis/wirtschaft.js";

const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const ROH = /state:|waechter_uhr|rechnung_zuordnungen|ks-beleg|uk-bedarf|material-rueckgabe|xyz_roh/;
const MA1 = "3f2b8c1e-9a4d-4e7f-8b21-5c6d7e8f9a01", MA2 = "7a1c2d3e-4f50-4612-9abc-def012345678";
const FZ1 = "c0ffee00-1234-4abc-8def-0123456789ab", FZ2 = "deadbeef-5678-4cde-9f01-23456789abcd";
const HEUTE = "2026-12-19";
const nurText = (x) => JSON.stringify(x);
afterEach(() => { schalterLeserSetzen(null); });

describe("I172e · Personen und Fahrzeuge ohne Namen", () => {
  const fp = { fahrzeuge: [{ id: FZ1, tuevBis: "2026-12-20" }], zuordnungen: [
    { fahrzeugId: FZ1, mitarbeiterId: MA1, von: "2026-12-19", bis: "2026-12-23" },
    { fahrzeugId: FZ2, mitarbeiterId: MA2, von: "2026-12-21", bis: "2026-12-22" }] };
  it("R15 : « eine Person », « ein Fahrzeug », aucun UUID (contre-épreuve : l'entrée en contient)", () => {
    expect(nurText(fp)).toMatch(UUID);
    const r = fahrzeugWeg(fp, HEUTE);
    expect(r.ungueltig.map((z) => z.code).sort()).toEqual(["FAHRZEUG_ENTFERNT", "FAHRZEUG_GESPERRT"]);
    const t = nurText(r);
    expect(t).not.toMatch(UUID);
    expect(t).toContain("Zuordnung eine Person (21.12.2026–22.12.2026)");
    expect(t).toContain("ein Fahrzeug · Zuordnung eine Person (19.12.2026–23.12.2026): TÜV bis 20.12.2026");
  });
  it("R16 : deux personnes SANS nom restent deux (le conflit reste) ; même personne → aucun conflit ; aucun UUID", () => {
    const zwei = { fahrzeuge: [{ id: FZ1 }], zuordnungen: [
      { fahrzeugId: FZ1, mitarbeiterId: MA1, von: "2026-12-20", bis: "2026-12-22" },
      { fahrzeugId: FZ1, mitarbeiterId: MA2, von: "2026-12-21", bis: "2026-12-23" }] };
    const k = fahrzeugKonflikte(zwei, HEUTE);
    expect(k).toHaveLength(1);
    expect(k[0].text).toBe("ein Fahrzeug: zwei Zuordnungen am selben Fahrzeug 21.12.2026–22.12.2026 (eine Person · eine Person). Nur eine kann gelten: Konflikt, zu klären.");
    expect(nurText(k)).not.toMatch(UUID);
    const eine = { ...zwei, zuordnungen: zwei.zuordnungen.map((z) => ({ ...z, mitarbeiterId: MA1 })) };
    expect(fahrzeugKonflikte(eine, HEUTE)).toEqual([]);
    const mitName = { fahrzeuge: [{ id: FZ1, kennzeichen: "B-JS 101" }], zuordnungen: [
      { fahrzeugId: FZ1, mitarbeiterId: MA1, mitarbeiterName: "Anna Muster", von: "2026-12-20", bis: "2026-12-22" },
      { fahrzeugId: FZ1, mitarbeiterId: MA2, mitarbeiterName: "Ben Beispiel", von: "2026-12-21", bis: "2026-12-23" }] };
    expect(fahrzeugKonflikte(mitName, HEUTE)[0].text).toContain("B-JS 101: zwei Zuordnungen am selben Fahrzeug 21.12.2026–22.12.2026 (Anna Muster · Ben Beispiel)");
    const uk = { unterkuenfte: [{ name: "Pension Linde", belegungen: [{ bett: "b1", maId: MA1, von: "2026-12-20", bis: "2026-12-22" }, { bett: "B1", maId: MA2, von: "2026-12-21", bis: "2026-12-23" }] }] };
    const b = bettKonflikte(uk, HEUTE);
    expect(b).toHaveLength(1);
    expect(b[0].text).toContain("(eine Person · eine Person)");
    expect(nurText(b)).not.toMatch(UUID);
  });
  it("R17 : « eine Person », « ein Fahrzeug » ; avec Kennzeichen le texte d'avant est inchangé ; aucun UUID", () => {
    const f = { fahrzeuge: [{ id: FZ1 }, { id: FZ2, kennzeichen: "B-JS 202" }], zuordnungen: [
      { fahrzeugId: FZ1, mitarbeiterId: MA1, von: "2026-12-20", bis: "2026-12-21" },
      { fahrzeugId: FZ2, mitarbeiterId: MA2, mitarbeiterName: "Cem Probe", von: "2026-12-20", bis: "2026-12-24" }] };
    const r = teilDossiers(f, { unterkuenfte: [] }, HEUTE, "2026-12-25");
    const t = nurText(r.zeilen);
    expect(t).not.toMatch(UUID);
    expect(t).toContain("eine Person: ein Fahrzeug gehalten 20.12.2026–21.12.2026, kein Bett belegt.");
    expect(t).toContain("Cem Probe: Fahrzeug B-JS 202 gehalten 20.12.2026–24.12.2026, kein Bett belegt.");
    const d = teilDossiers({ fahrzeuge: [], zuordnungen: [
      { fahrzeugId: FZ1, mitarbeiterId: MA1, von: "2026-12-20", bis: "2026-12-21" }, { fahrzeugId: FZ2, mitarbeiterId: MA1, von: "2026-12-20", bis: "2026-12-21" }] }, { unterkuenfte: [] }, HEUTE, "2026-12-25");
    expect(d.doppelt).toBe(1);
    expect(nurText(d.zeilen)).toContain("eine Person: zwei Fahrzeuge zugleich 20.12.2026–21.12.2026 (ein Fahrzeug · ein Fahrzeug)");
    expect(nurText(d.zeilen)).not.toMatch(UUID);
  });
});

describe("I172e · Quellen und Familien auf Deutsch", () => {
  it("R35 : familles connues en allemand, inconnue → « weitere Kontrolle », jamais le code", () => {
    const b = uhrBewerten({ aktiv: true, uebernommen: ["ks-beleg-mahnung", "uk-bedarf", "material-rueckgabe", "xyz_roh"], letzter_tick_alter_s: 60, letzter_lauf_alter_s: 60, letzter_lauf_ok: true });
    expect(b.text).toContain("4 Familie(n) serverseitig: Mahnung fehlender Tankbelege, Unterkunftsbedarf, Materialrückgabe, weitere Kontrolle");
    expect(b.text).not.toMatch(ROH);
  });
  it("R17 lu sans une source : la source manquante est nommée en allemand (jamais « state:… »)", async () => {
    alsProfil("chefin"); schalterLeserSetzen(() => ({ [V2_TEIL_DOSSIER_ECHT]: "an", "concept:v2_echte_daten_1217": "an" }));
    const c = { from: () => ({ select: () => ({ eq: () => ({ maybeSingle: async () => ({ data: null, error: null }) }) }) }) };
    const r = await teilDossierEchtLesen(c, { profil: "chefin", jetzt: new Date("2026-12-19T09:00:00Z") });
    expect(r.text).toBe("Fahrzeug und Bett: nicht gelesen (Fuhrpark, Unterkünfte)");
    const html = renderToStaticMarkup(h(Repli22Echt, { r, titel: "R17" }));
    expect(html).toContain("Fuhrpark: nicht gelesen · Unterkünfte: nicht gelesen");
    expect(html).not.toMatch(ROH);
  });
  it("Repli22Echt : clé inconnue → « weitere Quelle » ; clé AUS → rien rendu", () => {
    const html = renderToStaticMarkup(h(Repli22Echt, { r: { aus: false, recht: true, gelesen: true, text: "x", zeilen: [], quellen: { "waechter_uhr_stand()": "gelesen", "state:xyz_roh": "gelesen" } } }));
    expect(html).toContain("Server-Uhr der Kontrollen: gelesen · weitere Quelle: gelesen");
    expect(html).not.toMatch(ROH);
    expect(renderToStaticMarkup(h(Repli22Echt, { r: { aus: true } }))).toBe("");
  });
  it("RechnungenEcht (réserve r25-r44) : sources en allemand ; clé AUS → rien rendu", () => {
    const r = { aus: false, recht: true, gelesen: true, quellen: { rechnungen: "gelesen", rechnung_zuordnungen: "nicht gelesen", "state:rechnreg": "gelesen", "state:rechnungzuordnung": "nicht gelesen", "state:xyz_roh": "gelesen" },
      ergebnis: { rechnungen: [], dienste: [], hinweise: [] }, zahlungen: "Zahlungen: nicht gemessen" };
    const html = renderToStaticMarkup(h(RechnungenEcht, { r }));
    expect(html).toContain("Rechnungen: gelesen · Zuordnungen der Rechnungen: nicht gelesen · Rechnungsausgang: gelesen · Zahlungszuordnung: nicht gelesen · weitere Quelle: gelesen");
    expect(html).not.toMatch(ROH);
    expect(renderToStaticMarkup(h(RechnungenEcht, { r: { aus: true } }))).toBe("");
  });
  it("Exposition (réserve r25-r44) : domaine inconnu → « weitere Ressource », jamais le code brut ; domaine connu inchangé", () => {
    const seg = { von: Date.parse("2026-12-14T06:00:00Z") / 60000, bis: Date.parse("2026-12-14T14:00:00Z") / 60000 };   // minutes (kern/zeit.js)
    const l = { gelesen: true, woche: new Set(["E1"]), pruef: { E1: { fahrzeug: { geprueft: true }, xyz_roh: { geprueft: true } } },
      g: { jeEngagement: [{ engagementId: "E1", baustelle: "Nord", segment: seg, luecken: [{ domaene: "xyz_roh", typ: "t", segment: seg }, { domaene: "fahrzeug", typ: "t", fahrzeugId: FZ1, segment: seg }] }] } };
    const r = expositionAusLauf(l);
    expect(r.gelesen).toBe(true);
    const t = nurText(r);
    expect(t).toContain("weitere Ressource");
    expect(t).toContain("Fahrzeug");
    expect(t).not.toMatch(/xyz_roh/);
  });
});

describe("I172f · RechnungenEcht : jamais l'id brut d'une Baustelle", () => {
  const B1 = "8e1f0a2b-3c4d-4e5f-8a9b-0c1d2e3f4a5b", B2 = "b-0002";
  const rechnungen = [{ id: "r1", nummer: "RE-1001", betrag: 1000 }, { id: "r2", nummer: "RE-1002", betrag: 300 }];
  const zuordnungen = [
    { rechnung_id: "r1", baustelle_id: B1, betrag_anteil: 600, bestaetigt_am: "2026-12-10T09:00:00Z" },
    { rechnung_id: "r1", baustelle_id: B2, betrag_anteil: 400, bestaetigt_am: "2026-12-10T09:00:00Z" },
    { rechnung_id: "r2", baustelle_id: B1, betrag_anteil: 300, bestaetigt_am: "2026-12-11T09:00:00Z" }];
  const r = () => ({ aus: false, recht: true, gelesen: true, quellen: { rechnungen: "gelesen" }, ergebnis: rechnungenAbgleichen(abgleichEingabe({ rechnungen, zuordnungen })), zahlungen: "Zahlungen: nicht gemessen" });
  it("sans nom lu → « eine Baustelle » ; deux Baustellen restent deux lignes ; aucun id (contre-épreuve : le moteur les garde)", () => {
    const x = r();
    expect(x.ergebnis.dienste.map((d) => d.dienstId).join(" ")).toContain(B1);   // l'identité du moteur est intacte
    const html = renderToStaticMarkup(h(RechnungenEcht, { r: x }));
    expect(html).not.toContain(B1); expect(html).not.toContain(B2); expect(html).not.toMatch(UUID);
    expect((html.match(/eine Baustelle · Rechnung RE-1001: netto/g) || []).length).toBe(2);
    expect(html).toContain("eine Baustelle · Rechnung RE-1001: netto 600,00 €");
    expect(html).toContain("eine Baustelle · Rechnung RE-1001: netto 400,00 €");
  });
  it("nom lu par l'hôte → « Baustelle <Name> » ; id sans nom → « eine Baustelle » ; clé AUS → rien", () => {
    const html = renderToStaticMarkup(h(RechnungenEcht, { r: r(), baustellen: { [B1]: "Nordring" } }));
    expect(html).toContain("Baustelle Nordring · Rechnung RE-1001: netto 600,00 €");
    expect(html).toContain("eine Baustelle · Rechnung RE-1001: netto 400,00 €");
    expect(html).not.toContain(B1); expect(html).not.toContain(B2);
    expect(renderToStaticMarkup(h(RechnungenEcht, { r: { aus: true }, baustellen: { [B1]: "Nordring" } }))).toBe("");
  });
});
