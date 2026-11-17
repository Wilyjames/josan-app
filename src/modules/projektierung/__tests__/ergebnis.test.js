// ============================================================
//  PROJEKTIERUNG · LE RÉSULTAT SUR UN SEUL ÉCRAN
//
//  Ordre du propriétaire, 17.11.2026 : « On doit pouvoir mettre le PDF et puis
//  télécharger le résultat. Ça doit être très simple. On voit les équipes, on
//  voit le matériel, on voit le dessin, on voit tout. Toutes les fonctions
//  doivent être faciles à trouver. Je n'ai pas besoin de voir les exemples. »
//  Et : le contrôle sur le Wochenplan, la connexion du module avec l'app.
//
//  Ce banc épingle :
//    ① l'accueil : le dépôt du PDF, rien d'autre à comprendre, aucun exemple ;
//    ② l'écran de résultat, de haut en bas : téléchargement, feuille et
//       dessin, Personal, Material, Wochenplan, liens avec l'app ;
//    ③ le téléchargement : un vrai fichier, sous son nom ; les octets de la
//       feuille sont un PDF ;
//    ④ « Alle Funktionen » : chaque fonction nommée, avec sa phrase.
//  Plan inventé (szenarienFixture.js) : XX9-26-00001.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import * as pdfLib from "pdf-lib";
import { planVon } from "../dossier.js";
import { dossierMit } from "./szenarienFixture.js";
import { FUNKTIONEN, FUNKTION_SATZ, blattBytes, dateiSpeichern, verbindungen } from "../ergebnis.js";
import { ErgebnisSeite } from "../components/ErgebnisSeite.jsx";
import { FunktionenVerzeichnis } from "../components/FunktionenVerzeichnis.jsx";
import { blattAngaben } from "../components/DossierAblauf.jsx";

globalThis.window = globalThis.window || { addEventListener() {}, removeEventListener() {}, location: { href: "http://localhost/", search: "" } };
globalThis.document = globalThis.document || { addEventListener() {}, removeEventListener() {}, hidden: false, documentElement: { style: {}, classList: { add() {}, remove() {} } } };
globalThis.localStorage = globalThis.localStorage || { getItem: () => null, setItem() {}, removeItem() {}, key: () => null, length: 0 };
globalThis.sessionStorage = globalThis.sessionStorage || globalThis.localStorage;
const Bereich = (await import("../components/ProjektierungBereich.jsx")).default;

const ORDNER = path.resolve(process.cwd(), "src/modules/projektierung");
const html = (k, props) => renderToStaticMarkup(createElement(k, props));
const dossier = dossierMit({}).dossier;
const plan = planVon(dossier, { haus: {} });
const stelle = (text, anker) => text.indexOf(`data-anker="${anker}"`);

describe("① l'accueil : déposer le PDF", () => {
  const bild = html(Bereich, { data: { weeks: [] }, akteur: "Planerin Banc" });
  it("dit ce qu'on attend et ce qu'on obtient, avec un seul geste", () => {
    expect(bild).toContain('data-anker="projektierung-start"');
    expect(bild).toContain("Sicherungsplan (PDF) hier ablegen");
    expect(bild).toContain('data-anker="projektierung-start-lesen"');
    expect(bild).toContain("PDF herunterladen");
  });
  it("aucun exemple, ni à l'écran ni derrière un lien", () => {
    expect(bild).not.toContain("projektierung-beispiel");
    expect(bild).not.toContain("Beispiel");
  });
  it("deux entrées seulement sans dossier : la liste, et toutes les fonctions", () => {
    expect(bild.match(/data-anker="projektierung\.bereich-[a-z]+"/g)).toEqual(['data-anker="projektierung.bereich-uebersicht"', 'data-anker="projektierung.bereich-werkzeuge"']);
    expect(bild).toContain("Alle Funktionen");
    expect(bild).not.toContain("pj-reiter");
  });
});

describe("② l'écran de résultat", () => {
  const bild = html(ErgebnisSeite, { dossier, plan, kennzahlen: { asMax: 840, warngeber: 2 }, offen: 2, onZiel: () => {}, oeffneZiel: () => true, schichtenZahl: 0,
    planung: { haus: {}, data: { weeks: [] }, heute: "2026-03-01", qualis: [] } });

  it("de haut en bas : téléchargement, feuille, Personal, Material, Wochenplan, liens avec l'app", () => {
    const ordre = ["projektierung-herunterladen", "projektierung-blatt", "projektierung-ergebnis-personal", "projektierung-ergebnis-material", "projektierung-planung-aus-sipla", "projektierung-verbindungen"].map((a) => stelle(bild, a));
    expect(ordre.every((i) => i > -1), ordre.join(",")).toBe(true);
    expect([...ordre].sort((a, b) => a - b)).toEqual(ordre);
  });
  it("le bouton dit ce qu'il fait ; la feuille seule se télécharge aussi", () => {
    expect(bild).toContain("Projektierung herunterladen (PDF)");
    expect(bild).toContain('data-anker="projektierung-blatt-herunterladen"');
  });
  it("on voit les équipes : fonction, nombre, qualification", () => {
    const teil = bild.slice(stelle(bild, "projektierung-ergebnis-personal"), stelle(bild, "projektierung-ergebnis-material"));
    expect(teil).toContain("Sicherungsaufsicht");
    expect(teil).toContain("Sicherungsposten mit Handschalter");
    expect(teil).toContain("425 WS HFE");
  });
  it("on voit le matériel : désignation et quantité", () => {
    const teil = bild.slice(stelle(bild, "projektierung-ergebnis-material"), stelle(bild, "projektierung-planung-aus-sipla"));
    expect(teil).toContain("Zentrale");
    expect(teil).toMatch(/Warngeber[^<]*<\/td><td class="r tnum b">2 Stück/);
    expect(teil).toContain("Handschalter");
  });
  it("on voit la feuille : les valeurs en bande, et la place du dessin", () => {
    const teil = bild.slice(stelle(bild, "projektierung-blatt"), stelle(bild, "projektierung-ergebnis-personal"));
    for (const wort of ["AS-Beginn links", "AS links [m]", "Arbeitsstelle [m]", "AS rechts [m]", "AS-Beginn rechts"]) expect(teil, wort).toContain(wort);
    expect(teil).toMatch(/data-anker="projektierung-blatt-vorschau" data-stand="wird"/);
  });
  it("le Wochenplan est sur l'écran : verdict et geste, sans répéter les exigences déjà montrées", () => {
    expect(bild).toMatch(/data-anker="projektierung-planung-urteil" data-urteil="leer"/);
    expect(bild).toContain("Schicht im Wochenplan anlegen");
    expect(bild).not.toContain("projektierung-planung-vorgaben");
  });
  it("ce qui reste à régler est dit une fois, avec son geste", () => {
    expect(bild).toContain("2 Hinweise sind vor der Planprüfung zu klären.");
    expect(bild).toContain('data-anker="projektierung-naechster-schritt-knopf"');
    expect(html(ErgebnisSeite, { dossier, plan, offen: 0 })).not.toContain("projektierung-naechster-schritt");
  });
  it("aucune pastille de jour, rien sans dossier", () => {
    expect(bild).not.toContain("wchip");
    expect(html(ErgebnisSeite, {})).toBe("");
  });
});

describe("③ les liens avec l'app", () => {
  it("six liens, chacun avec sa phrase ; le Wochenplan dit combien de Schichten citent le plan", () => {
    const v = verbindungen({ schichten: 0 });
    expect(v.map((x) => x.id)).toEqual(["wochenplan", "material", "personal", "dokumente", "erinnerungen", "verlauf"]);
    expect(v.every((x) => x.titel && x.satz.length > 40)).toBe(true);
    expect(v[0].stand).toBe("keine Schicht nennt diesen Plan");
    expect(verbindungen({ schichten: 1 })[0].stand).toBe("1 Schicht nennt diesen Plan");
    expect(verbindungen({ schichten: 3 })[0].stand).toBe("3 Schichten nennen diesen Plan");
    expect(v[0].ziel).toEqual({ view: "plan" });
  });
  it("le dépôt au registre n'est annoncé qu'après le contrôle", () => {
    expect(verbindungen({ geprueft: false }).find((x) => x.id === "dokumente").stand).toBe("erst nach der Planprüfung");
    expect(verbindungen({ geprueft: true }).find((x) => x.id === "dokumente").stand).toBe("");
  });
  it("l'écran les montre tous, avec le chemin quand il y en a un", () => {
    const bild = html(ErgebnisSeite, { dossier, plan, onZiel: () => {}, oeffneZiel: () => true });
    for (const id of ["wochenplan", "material", "personal", "dokumente", "erinnerungen", "verlauf"]) expect(bild).toContain(`data-anker="projektierung-verbindung-${id}"`);
    expect(bild).toContain("Wochenplan öffnen");
    expect(html(ErgebnisSeite, { dossier, plan })).not.toContain("Wochenplan öffnen");
  });
});

describe("④ le téléchargement", () => {
  it("les octets de la feuille sont un PDF d'une page par Blatt", async () => {
    const { bytes } = await blattBytes(pdfLib, { dossier, plan, datei: null, angaben: blattAngaben(dossier, "Firma Banc") });
    expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe("%PDF-");
    expect((await pdfLib.PDFDocument.load(bytes)).getPageCount()).toBe(plan.blaetter.length);
  });
  it("le fichier est remis sous son nom, par un lien de téléchargement", () => {
    const gemerkt = { alt: [globalThis.document, globalThis.URL.createObjectURL, globalThis.URL.revokeObjectURL] };
    const a = { click() { a.geklickt = true; }, remove() { a.entfernt = true; } };
    globalThis.document = { createElement: (art) => { a.art = art; return a; }, body: { appendChild: (x) => { a.haengt = x === a; } } };
    globalThis.URL.createObjectURL = () => "blob:banc";
    globalThis.URL.revokeObjectURL = () => {};
    try {
      dateiSpeichern(new Uint8Array([37, 80, 68, 70]), "Projektierung_XX9-26-00001.pdf");
      expect(a).toMatchObject({ art: "a", href: "blob:banc", download: "Projektierung_XX9-26-00001.pdf", haengt: true, geklickt: true, entfernt: true });
    } finally { [globalThis.document, globalThis.URL.createObjectURL, globalThis.URL.revokeObjectURL] = gemerkt.alt; }
  });
});

describe("⑤ « Alle Funktionen »", () => {
  const segs = FUNKTIONEN.flatMap((g) => g.segs);
  it("chaque fonction a sa phrase, aucune n'est rangée deux fois", () => {
    expect(new Set(segs).size).toBe(segs.length);
    for (const s of segs) expect(FUNKTION_SATZ[s], s).toMatch(/\.$/);
    expect(Object.keys(FUNKTION_SATZ).sort()).toEqual([...segs].sort());
  });
  it("chaque fonction a son écran et son nom dans le module", () => {
    const bereich = fs.readFileSync(path.join(ORDNER, "components", "ProjektierungBereich.jsx"), "utf8");
    const wort = bereich.slice(bereich.indexOf("const REITER_WORT = {"), bereich.indexOf("const zelle ="));
    for (const s of segs) expect(wort, s).toMatch(new RegExp(`\\b${s}: "`));
  });
  it("la page nomme les fonctions disponibles, et seulement celles-là", () => {
    const da = (s) => !["fa", "versionen", "aufbau"].includes(s);
    const bild = html(FunktionenVerzeichnis, { da, wort: { blatt: "Projektierungsblatt", bedarf: "Personal und Material" }, onWahl: () => {}, mitDossier: true });
    expect(bild).toContain('data-anker="projektierung-reiter-bedarf"');
    expect(bild).toContain("Personal und Material");
    expect(bild).toContain(FUNKTION_SATZ.bedarf);
    for (const s of ["fa", "versionen", "aufbau"]) expect(bild).not.toContain(`projektierung-reiter-${s}"`);
    for (const g of FUNKTIONEN) expect(bild).toContain(g.titel);
  });
  it("sans dossier : seules les fonctions de la maison, et l'écran le dit", () => {
    const bild = html(FunktionenVerzeichnis, { da: (s) => s === "hausregeln" || s === "lffrei", wort: {}, onWahl: () => {} });
    expect(bild.match(/data-anker="projektierung-reiter-/g)).toHaveLength(2);
    expect(bild).toContain("Ohne geöffnete Projektierung");
    expect(bild).not.toContain("Nachvollziehen");
  });
  it("le geste rend la fonction choisie", () => {
    let wahl = null;
    const baum = FunktionenVerzeichnis({ da: (s) => s === "lffrei", wort: {}, onWahl: (s) => { wahl = s; }, mitDossier: true });
    const finde = (k) => (!k || typeof k !== "object" ? null : k.type === "button" ? k : [].concat(k.props && k.props.children).flat(9).map(finde).find(Boolean) || null);
    finde(baum).props.onClick();
    expect(wahl).toBe("lffrei");
  });
});
