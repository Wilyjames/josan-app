// ROUGE VOULU : la QR-Zentrale (Material-QR) offre au QM, profil en LECTURE (« QM sieht alles, aber nur LESEND »,
// roles.js:534 ; MATERIAL_SCHREIBT roles.js:930 sans qm), tous les gestes d'écriture du magasin — le formulaire se
// remplit jusqu'au bout (« STORNIEREN » tapé, Empfänger choisi, Grund écrit) puis le serveur refuse avec
// « Keine Berechtigung: Rolle „Qualitätsmanagement“ darf im Bereich „Material“ nicht schreiben ».
// — à verdir par la correction dans src/modules/material/components/MaterialVerfolgung.jsx (l. 909, 1069, 1079,
//   1084, 1250, 1410, 1652, 1677, 1124), MaterialAktionSheet.jsx (l. 19, 272, 276) et MaterialVorschlaege.jsx
//   (l. 43, 215, 240).
//
// Parcours 074 (11.11.2026), joué au navigateur sur le vrai build (harnisch.mjs) au compte p-rolle-qm@bank.test :
// les gestes ci-dessous sont tous ACTIFS pour le QM et tous refusés à l'enregistrement (magasin inchangé, vérifié).
// Ce banc rend les VRAIS composants (rendu statique React) : le témoin « material » doit voir chaque geste, le QM aucun.
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, setGlobalDemo } from "../../lib/storage.js";
import MaterialVerfolgung from "../../modules/material/components/MaterialVerfolgung.jsx";
import MaterialAktionSheet from "../../modules/material/components/MaterialAktionSheet.jsx";
import MaterialVorschlaege from "../../modules/material/components/MaterialVorschlaege.jsx";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
});

const TAG = 86400000;
const iso = (vorTagen) => new Date(Date.now() - vorTagen * TAG).toISOString();
const MA = "Dorian Hellmann";   // personne inventée (demoData)
const art = (id, name, kategorie, bestand) => ({ id, name, kategorie, einheit: "Stk", bestand, mindest: 1, preis: 10, standort: "Regal" });
const aus = (id, artikelId, name, menge, baustelle, vorTagen, mehr = {}) => ({ id, typ: "ausgabe", artikelId, name, menge, einheit: "Stk",
  baustelle, empfaenger: MA, empfaengerId: "dorian-hellmann", wer: "Lager", ts: iso(vorTagen), ...mehr });
const mat = () => ({
  inventar: [art("a-lampe", "Handlampe LED", "signalmittel", 20), art("a-horn", "Signalhorn", "signalmittel", 10),
    art("a-funk", "Funkgerät", "werkzeug", 8)],
  bewegungen: [aus("b1", "a-lampe", "Handlampe LED", 2, "Baustelle Nord", 3),
    aus("b2", "a-horn", "Signalhorn", 1, "Baustelle Süd", 40),
    aus("b3", "a-funk", "Funkgerät", 2, "Baustelle Nord", 1, { uebergabeArt: "depot", depotOrt: "Container 3", zustand: "einsatzbereit" })],
  rueckgaben: [], verbrauch: [], audit: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {},
});
const MITARBEITER = [{ id: "dorian-hellmann", name: MA }];
const verfolgung = (drole, startTab) => renderToStaticMarkup(createElement(MaterialVerfolgung, {
  mat: mat(), weeks: [], mitarbeiter: MITARBEITER, wer: "P-Rolle", toast: () => {}, drole, startTab,
  admin: false, darfStorno: drole === "material" }));

// Un bouton ACTIF qui porte ce texte (un bouton `disabled` avec son motif est une réponse juste).
const aktiv = (html, text) => [...html.matchAll(/<button([^>]*)>([\s\S]*?)<\/button>/g)]
  .some(([, attr, inner]) => !/\sdisabled=""/.test(attr) && inner.replace(/<[^>]+>/g, "").includes(text));

describe("p074-1 · QR-Zentrale, onglet Übersicht — le QM lit, il ne storniert ni ne transfère", () => {
  it("témoin : la Materialwirtschaft voit Storno, Transfer et la Sammel-Rückgabe", () => {
    const html = verfolgung("material", "uebersicht");
    expect(aktiv(html, "Ganze Position stornieren")).toBe(true);
    expect(aktiv(html, "Transferieren")).toBe(true);
    expect(html).toContain("Sammel-Rückgabe: Baustelle wählen");
  });
  it("QM : aucun « Ganze Position stornieren » actif (MaterialVerfolgung.jsx:1079)", () => {
    expect(aktiv(verfolgung("qm", "uebersicht"), "Ganze Position stornieren")).toBe(false);
  });
  it("QM : aucun « ⇄ Transferieren » actif (MaterialVerfolgung.jsx:1084, et l. 1250 au Bericht)", () => {
    expect(aktiv(verfolgung("qm", "uebersicht"), "Transferieren")).toBe(false);
    expect(aktiv(verfolgung("qm", "bericht"), "Transferieren")).toBe(false);
  });
  it("QM : pas de sélecteur « Sammel-Rückgabe » (MaterialVerfolgung.jsx:905-909)", () => {
    expect(verfolgung("qm", "uebersicht")).not.toContain("Sammel-Rückgabe: Baustelle wählen");
  });
  it("QM : la fiche reste ouvrable, mais elle s'appelle « Details », pas « Zurücknehmen » (l. 1069)", () => {
    const html = verfolgung("qm", "uebersicht");
    expect(aktiv(html, "Zurücknehmen / Details")).toBe(false);
  });
});

describe("p074-1 · Journal et Artikel", () => {
  it("témoin : la Materialwirtschaft peut signaler « Nicht angekommen » et ouvrir « Ausgeben / Zurücknehmen »", () => {
    expect(aktiv(verfolgung("material", "journal"), "Nicht angekommen")).toBe(true);
    expect(aktiv(verfolgung("material", "artikel"), "Ausgeben / Zurücknehmen")).toBe(true);
  });
  it("QM : « ⚠ Nicht angekommen » n'est pas offert (MaterialVerfolgung.jsx:1410)", () => {
    expect(aktiv(verfolgung("qm", "journal"), "Nicht angekommen")).toBe(false);
  });
  it("QM : « Ausgeben / Zurücknehmen » n'est pas offert sur chaque article (MaterialVerfolgung.jsx:1652)", () => {
    expect(aktiv(verfolgung("qm", "artikel"), "Ausgeben / Zurücknehmen")).toBe(false);
  });
});

describe("p074-1 · la fiche d'article (MaterialAktionSheet) et les Vorschläge du radar", () => {
  const sheet = (darfSchreiben) => renderToStaticMarkup(createElement(MaterialAktionSheet, {
    artikel: mat().inventar[1], bewegungen: mat().bewegungen, baustellen: ["Baustelle Süd"], mitarbeiter: MITARBEITER,
    wer: "P-Rolle", mat: mat(), onClose: () => {}, toast: () => {}, darfSchreiben }));
  it("témoin : avec le droit, la fiche offre la sortie et le retour", () => {
    const html = sheet(true);
    expect(aktiv(html, "Materialausgabe starten")).toBe(true);
    expect(aktiv(html, "Zurücknehmen (zurück ins Lager)")).toBe(true);
  });
  it("QM (darfSchreiben=false, passé par MaterialVerfolgung l. 1677) : ni sortie ni retour offerts", () => {
    const html = sheet(false);
    expect(aktiv(html, "Materialausgabe starten")).toBe(false);
    expect(aktiv(html, "Zurücknehmen (zurück ins Lager)")).toBe(false);
    expect(html, "la lecture reste : le stock de l'article").toMatch(/im Lager/);
  });

  const vorschlaege = (darfSchreiben) => renderToStaticMarkup(createElement(MaterialVorschlaege, {
    mat: mat(), weeks: [], mitarbeiter: MITARBEITER, wer: "P-Rolle", toast: () => {}, onAktion: () => {}, darfSchreiben }));
  it("témoin : avec le droit, un Vorschlag se reprend ou se refuse", () => {
    const html = vorschlaege(true);
    expect(html, "le radar propose de rapatrier le Signalhorn (40 jours dehors)").toMatch(/Signalhorn/);
    expect(aktiv(html, "Ablehnen")).toBe(true);
  });
  it("QM (darfSchreiben=false, passé par MaterialVerfolgung l. 1124) : le Vorschlag se lit, ne se décide pas", () => {
    const html = vorschlaege(false);
    expect(html).toMatch(/Signalhorn/);
    expect(aktiv(html, "Ablehnen")).toBe(false);
    expect(aktiv(html, "Rückgabe-Prozess öffnen")).toBe(false);
  });
});
