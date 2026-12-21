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
import { dossierAnlegen, offenVorPruefung, planVon } from "../dossier.js";
import { siplaModell } from "../siplaModell.js";
import { schulfall } from "./siplaFixture.js";
import { dossierMit } from "./szenarienFixture.js";
import { FUNKTIONEN, FUNKTION_SATZ, blattBytes, dateiSpeichern, letzteProjektierung, verbindungen } from "../ergebnis.js";
import { ErgebnisSeite } from "../components/ErgebnisSeite.jsx";
import { FunktionenVerzeichnis } from "../components/FunktionenVerzeichnis.jsx";
import { blattAngaben, hinweisQuittieren } from "../components/DossierAblauf.jsx";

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
    expect(teil).toMatch(/Warngeber[^<]*<\/span><\/span><span class="pj-pm-menge rechts tnum">2 <span class="pj-pm-einheit">Stück/);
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
  it("ce qui reste à régler est listé sous le bouton, chaque Hinweis avec son geste", () => {
    // Le cas d'école porte un Hinweis à acquitter ; sans vitesse (2.9), des Hinweise à corriger.
    const arten = new Set();
    for (const mehr of [{}, { tabellen: { v: { agl1: 0, ngl2: 0 } } }]) {
      const dossier = dossierAnlegen({ id: "d-offen", modell: siplaModell(schulfall(mehr)), datei: { name: "plan.pdf" }, akteur: { id: "p1", name: "Planerin Banc" }, zeit: "2026-03-02T09:00:00.000Z" }).dossier;
      const plan = planVon(dossier, { haus: {} });
      const bild = html(ErgebnisSeite, { dossier, plan, onZiel() {} });
      const offen = offenVorPruefung(dossier, { haus: {} });
      expect(offen.length).toBeGreaterThan(0);
      offen.forEach((o) => arten.add(o.art));
      expect(bild).toMatch(new RegExp(`data-anker="projektierung-hinweise-klaeren" data-offen="${offen.length}"`));
      expect(bild.match(/data-anker="projektierung-hinweis-offen"/g)).toHaveLength(offen.length);
      expect(bild).toContain("Danach ist das PDF vollständig.");
      expect(bild).toMatch(/data-anker="projektierung-stand" data-stand="entwurf"/);
      // Sans compte ni porte d'écriture on lit, on n'acquitte pas ; avec, chaque « zu prüfen » a son champ et son bouton.
      expect(bild).not.toContain("projektierung-hinweis-quittieren-");
      const mit = html(ErgebnisSeite, { dossier, plan, onDossier() {}, onZiel() {}, planung: { akteur: { id: "p1", name: "Planerin Banc" } } });
      const zuPruefen = offen.filter((o) => o.art === "zu_quittieren").length;
      expect((mit.match(/data-anker="projektierung-hinweis-quittieren-\d+"/g) || [])).toHaveLength(zuPruefen);
      expect((mit.match(/data-anker="projektierung-hinweis-korrigieren-\d+"/g) || [])).toHaveLength(offen.length - zuPruefen);
    }
    expect([...arten].sort()).toEqual(["sperrend", "zu_quittieren"]);
  });
  it("tous les Hinweise traités : la page le dit, l'état est « Planung abgeschlossen », plus de « Entwurf »", () => {
    let fertig = dossierAnlegen({ id: "d-fertig", modell: siplaModell(schulfall()), datei: { name: "plan.pdf" }, akteur: { id: "p1", name: "Planerin Banc" }, zeit: "2026-03-02T09:00:00.000Z" }).dossier;
    expect(offenVorPruefung(fertig, { haus: {} }).length).toBeGreaterThan(0);
    for (const o of offenVorPruefung(fertig, { haus: {} })) {
      const r = hinweisQuittieren(fertig, { schluessel: o.schluessel, bemerkung: "Vor Ort geklärt", akteur: { id: "p1", name: "Planerin Banc" }, zeit: "2026-03-02T09:00:00.000Z" }, { haus: {} });
      expect(r.fehler, o.code).toBeUndefined();
      fertig = r.dossier;
    }
    const seite = html(ErgebnisSeite, { dossier: fertig, plan: planVon(fertig, { haus: {} }), onZiel() {} });
    expect(seite).toMatch(/data-anker="projektierung-hinweise-geklaert" data-stand="vollstaendig"/);
    expect(seite).toContain("Alle Hinweise sind geklärt, das PDF ist vollständig.");
    expect(seite).toMatch(/data-anker="projektierung-stand" data-stand="vollstaendig"[^>]*>Planung abgeschlossen/);
    expect(seite).not.toContain("projektierung-hinweise-klaeren");
    expect(seite).not.toMatch(/Entwurf/);
  });
  it("aucune pastille de jour, rien sans dossier", () => {
    expect(bild).not.toContain("wchip");
    expect(html(ErgebnisSeite, {})).toBe("");
  });
  it("dossier rouvert, sans le PDF du plan : la feuille dit qu'elle sort sans Lageplan et offre de le rechoisir (17.11.2026)", () => {
    const anlagen = [{ seite: 3, zu: "Abschnitt 1", drehung: 0, inhaltDrehung: 0, inhaltKasten: { x0: 40, y0: 40, x1: 540, y1: 400 } }];
    const mitPlan = { ...dossier, modell: { ...dossier.modell, anlagen } };
    const p = planVon(mitPlan, { haus: {} });
    const invite = 'data-anker="projektierung-blatt-ohne-lageplan"';
    const rouvert = html(ErgebnisSeite, { dossier: mitPlan, plan: p, onZiel() {}, onDatei() {} });
    expect(rouvert).toContain(invite);
    expect(rouvert).toContain("Das Blatt steht hier ohne Lageplan.");
    expect(rouvert).toContain('data-anker="projektierung-blatt-plan-waehlen"');
    // Le PDF est là, ou personne ne peut le recevoir, ou le plan n'a pas de Lageplan : pas d'invite.
    expect(html(ErgebnisSeite, { dossier: mitPlan, plan: p, onZiel() {}, onDatei() {}, datei: { arrayBuffer: async () => new ArrayBuffer(0) } })).not.toContain(invite);
    expect(html(ErgebnisSeite, { dossier: mitPlan, plan: p, onZiel() {} })).not.toContain(invite);
    expect(html(ErgebnisSeite, { dossier, plan, onZiel() {}, onDatei() {} })).not.toContain(invite);
  });
});

describe("②bis les boutons de l'écran (17.11.2026 : « corriger les boutons, CSS ultra premium »)", () => {
  const bild = html(ErgebnisSeite, { dossier, plan, kennzahlen: { asMax: 840, warngeber: 2 }, onZiel: () => {}, oeffneZiel: () => true, onDossier() {}, schichtenZahl: 0,
    planung: { haus: {}, data: { weeks: [] }, heute: "2026-03-01", qualis: [], updateWeek() {}, akteur: { id: "p1", name: "Planerin Banc" } } });
  const knoepfe = [...bild.matchAll(/<button[^>]*class="([^"]*)"[^>]*>/g)].map((m) => m[1]);
  it("plus aucun lien nu : chaque bouton est un `pj-haupt` (geste principal) ou un `pj-knopf`, hors l'aperçu de la feuille", () => {
    expect(knoepfe.length).toBeGreaterThanOrEqual(11);
    for (const k of knoepfe) expect(/\bpj-(haupt|knopf|vorschau-blatt)\b/.test(k), k).toBe(true);
    expect(bild).not.toContain("linkbtn");
  });
  it("deux gestes principaux seulement : télécharger, créer la Schicht ; chacun avec son signe", () => {
    expect(knoepfe.filter((k) => /\bpj-haupt\b/.test(k))).toHaveLength(2);
    expect(bild.match(/class="pj-zeichen"/g)).toHaveLength(2);
  });
  it("la feuille de style : un bouton fait 40 px au moins (46 au téléphone), a son survol, son focus et son état désactivé", () => {
    const css = fs.readFileSync(path.join(ORDNER, "projektierung.css"), "utf8");
    expect(css).toMatch(/\.pj \.pj-knopf \{[^}]*min-height: 40px/);
    expect(css).toMatch(/\.pj \.pj-haupt \{[^}]*min-height: 48px/);
    for (const regel of [".pj .pj-knopf:hover", ".pj .pj-knopf:focus-visible, .pj .pj-haupt:focus-visible", ".pj .pj-knopf:disabled, .pj .pj-haupt:disabled", ".pj .pj-knopf:active"]) expect(css, regel).toContain(regel);
    expect(css).not.toMatch(/\.linkbtn \{[^}]*min-height: 0/);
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
  it("chacun des six a son bouton et sa cible : un écran du module ou une vue de l'app", () => {
    const v = verbindungen({ schichten: 2 });
    for (const x of v) { expect(x.knopf, x.id).toBeTruthy(); expect(Boolean(x.seg) !== Boolean(x.ziel), x.id).toBe(true); }
    expect(Object.fromEntries(v.map((x) => [x.id, x.seg || x.ziel.view]))).toEqual({ wochenplan: "plan", material: "bedarf", personal: "personal", dokumente: "datencenter", erinnerungen: "lage", verlauf: "dossier" });
    const bild = html(ErgebnisSeite, { dossier, plan, onZiel: () => {}, oeffneZiel: () => true });
    for (const x of v) expect(bild).toContain(`data-anker="projektierung-verbindung-${x.id}-knopf"`);
  });
  it("le dossier ouvert est retenu le temps de la session : on y revient après un détour par le Wochenplan", () => {
    const lager = new Map();
    const vorher = globalThis.sessionStorage;
    globalThis.sessionStorage = { getItem: (k) => (lager.has(k) ? lager.get(k) : null), setItem: (k, w) => lager.set(k, String(w)), removeItem: (k) => lager.delete(k) };
    try {
      expect(letzteProjektierung.lesen()).toBeNull();
      letzteProjektierung.merken("d-7");
      expect(letzteProjektierung.lesen()).toBe("d-7");
      letzteProjektierung.merken(null);
      expect(letzteProjektierung.lesen()).toBeNull();
      // Sans stockage (navigation privée) : rien ne casse, la liste s'ouvre comme avant.
      globalThis.sessionStorage = { getItem() { throw new Error("x"); }, setItem() { throw new Error("x"); }, removeItem() { throw new Error("x"); } };
      expect(() => letzteProjektierung.merken("d-7")).not.toThrow();
      expect(letzteProjektierung.lesen()).toBeNull();
    } finally { globalThis.sessionStorage = vorher; }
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
  // 17.11.2026, le propriétaire devant la production : « pourquoi il y a que 3 fonctions ? ».
  // Sans Projektierung ouverte, la page ne montrait que les fonctions de la maison ; le reste
  // du module semblait absent. Elle nomme maintenant TOUT : ce qui exige un plan paraît en
  // gris, dit pourquoi en clair, et son clic mène à la liste des Projektierungen.
  it("sans dossier : toutes les fonctions se voient, celles du plan en gris avec leur raison", () => {
    const da = (s) => s === "hausregeln" || s === "lffrei" || s === "abgleich";
    const bild = html(FunktionenVerzeichnis, { da, wort: {}, onWahl: () => {}, onListe: () => {}, onLesen: () => {} });
    expect(bild.match(/data-anker="projektierung-reiter-/g)).toHaveLength(3);
    expect(bild.match(/data-anker="projektierung-funktion-ohne-plan-/g)).toHaveLength(segs.length - 3);
    for (const g of FUNKTIONEN) expect(bild).toContain(g.titel);
    for (const s of segs) expect(bild, s).toContain(FUNKTION_SATZ[s]);
    expect(bild).toContain("Erst einen Sicherungsplan öffnen");
    expect(bild).toContain('data-anker="projektierung-funktionen-zur-liste"');
    expect(bild).toContain('data-anker="projektierung-funktionen-lesen"');
    expect(bild).not.toContain("Ohne geöffnete Projektierung");
  });
  it("sans dossier : une fonction éteinte par son réglage ne paraît pas, même en gris", () => {
    const bild = html(FunktionenVerzeichnis, { da: (s) => s === "lffrei", gibt: (s) => s !== "angaben", wort: {}, onWahl: () => {} });
    expect(bild).not.toContain("projektierung-funktion-ohne-plan-angaben");
    expect(bild).toContain("projektierung-funktion-ohne-plan-blatt");
  });
  it("sans dossier : la carte grise mène à la liste, jamais à un écran vide", () => {
    let wahl = null, liste = 0;
    const baum = FunktionenVerzeichnis({ da: (s) => s === "lffrei", wort: {}, onWahl: (s) => { wahl = s; }, onListe: () => { liste += 1; } });
    const alle = (k) => (!k || typeof k !== "object" ? [] : [k, ...[].concat(k.props && k.props.children).flat(9).flatMap(alle)]);
    const grau = alle(baum).find((k) => k.type === "button" && k.props["data-anker"] === "projektierung-funktion-ohne-plan-blatt");
    grau.props.onClick();
    expect(liste).toBe(1);
    expect(wahl).toBe(null);
    expect(grau.props.disabled).toBeFalsy();
  });
  it("avec un dossier : rien de gris, la fonction sans objet reste absente", () => {
    const bild = html(FunktionenVerzeichnis, { da: (s) => s !== "fa", wort: {}, onWahl: () => {}, mitDossier: true });
    expect(bild).not.toContain("projektierung-funktion-ohne-plan-");
    expect(bild).not.toContain("Erst einen Sicherungsplan öffnen");
    expect(bild).not.toContain("projektierung-funktionen-zur-liste");
  });
  it("le geste rend la fonction choisie", () => {
    let wahl = null;
    const baum = FunktionenVerzeichnis({ da: (s) => s === "lffrei", wort: {}, onWahl: (s) => { wahl = s; }, mitDossier: true });
    const finde = (k) => (!k || typeof k !== "object" ? null : k.type === "button" ? k : [].concat(k.props && k.props.children).flat(9).map(finde).find(Boolean) || null);
    finde(baum).props.onClick();
    expect(wahl).toBe("lffrei");
  });
});

// ============================================================
//  17.11.2026 (suite) · « Où est-ce qu'on voit le matériel et le personnel ?
//  Il doit y avoir juste un écran pour ça, premium et bien distinct. » Et :
//  « ça doit être responsive, téléphone, tablette. »
// ============================================================
const { PersonalMaterialSeite } = await import("../components/PersonalMaterialSeite.jsx");
const { personalMaterial } = await import("../ergebnis.js");
const { bedarfVon: materialVon } = await import("../bedarf.js");
const { bedarfVon: personalVon } = await import("../besetzung.js");

describe("⑥ l'écran « Personal und Material »", () => {
  const bedarf = { material: materialVon(plan, { optionen: dossier.optionen || {}, modell: dossier.modell, weitereListen: [], schichten: [] }), personal: personalVon(plan) };
  const l = personalMaterial(bedarf);
  const bild = html(PersonalMaterialSeite, { dossier, bedarf, onZiel: () => {}, onPdf: async () => {} });

  it("les équipes : une ligne par fonction, le nombre, la qualification exigée, le total", () => {
    expect(l.personen.map((r) => r.rolle)).toEqual(bedarf.personal.rollen.filter((r) => r.anzahl == null || r.anzahl > 0 || r.offen).map((r) => r.rolle));
    expect(l.personen.every((r) => r.qualifikation)).toBe(true);
    expect(l.koepfe.zahl).toBe(l.personen.reduce((a, r) => a + (r.anzahl || 0), 0));
    expect(l.koepfe.mindestens).toBe(true);
    const teil = bild.slice(stelle(bild, "projektierung-pm-personal"), stelle(bild, "projektierung-pm-material"));
    expect(teil.match(/data-anker="projektierung-pm-rolle"/g)).toHaveLength(l.personen.length);
    expect(teil).toContain("425 WS HFE");
    expect(teil).toMatch(/data-anker="projektierung-pm-koepfe"><b class="tnum">mindestens \d+<\/b>/);
  });
  it("le matériel : rangé par famille, chaque position avec sa quantité ou « Menge offen »", () => {
    expect(l.familien.length).toBeGreaterThan(0);
    expect(l.familien.flatMap((f) => f.positionen)).toHaveLength(bedarf.material.positionen.length);
    expect(l.positionen).toBe(bedarf.material.positionen.length);
    expect(l.offen).toBe(bedarf.material.positionen.filter((p) => p.menge == null).length);
    const teil = bild.slice(stelle(bild, "projektierung-pm-material"));
    expect(teil.match(/data-anker="projektierung-pm-familie"/g)).toHaveLength(l.familien.length);
    expect(teil).toContain("Zentrale");
    expect(teil).toContain("Warnsystem");
  });
  it("deux panneaux distincts, le personnel avant le matériel ; la liste se télécharge", () => {
    expect(bild).toMatch(/class="sec pj-pm-feld pj-pm-personal"/);
    expect(bild).toMatch(/class="sec pj-pm-feld pj-pm-material"/);
    expect(stelle(bild, "projektierung-pm-personal")).toBeLessThan(stelle(bild, "projektierung-pm-material"));
    expect(bild).toContain("Liste herunterladen (PDF)");
    expect(html(PersonalMaterialSeite, { dossier, bedarf })).not.toContain("projektierung-pm-pdf");
    expect(html(PersonalMaterialSeite, {})).toBe("");
  });
  it("l'écran a son entrée dans la barre du module, et le résultat y mène", () => {
    const bereich = fs.readFileSync(path.join(ORDNER, "components", "ProjektierungBereich.jsx"), "utf8");
    expect(bereich).toMatch(/\{ id: "einsatz", titel: "Personal und Material", segs: \["personal"\] \}/);
    expect(html(ErgebnisSeite, { dossier, plan, onZiel: () => {} })).toContain('data-anker="projektierung-personal-oeffnen"');
  });
});

describe("⑦ téléphone et tablette", () => {
  const css = fs.readFileSync(path.join(ORDNER, "projektierung.css"), "utf8");
  const schmal = css.slice(css.indexOf("@media (max-width: 760px)"));
  it("la feuille du module a ses deux seuils : tablette (colonnes empilées), téléphone", () => {
    expect(css).toMatch(/@media \(max-width: 1000px\) \{[^@]*\.pj \.pj-pm-spalten \{ grid-template-columns: minmax\(0, 1fr\); \}/);
    expect(schmal.length).toBeGreaterThan(1500);
  });
  it("sur un téléphone : marges réduites, colonnes empilées, gestes à la largeur du doigt", () => {
    for (const regel of [".pj .sec { margin: 12px 12px 0;", ".pj .pj-schritte { display: grid;", ".pj .pj-fn-liste { grid-template-columns: minmax(0, 1fr); }",
      ".pj .pj-band { grid-template-columns: minmax(0, 1fr);", ".pj .pj-laden-knopf, .pj .pj-pm-gesten .btn-prim { width: 100%; min-height: 54px; }", ".pj .pj-knopf { min-height: 46px;", ".pj .table-scroll { overflow-x: auto;"]) expect(schmal, regel).toContain(regel);
  });
  it("aucune largeur fixe en pixels au-delà d'un téléphone étroit dans les grilles du module", () => {
    const fest = [...css.matchAll(/(?<![a-z-])(?:min-width|width):\s*(\d+)px/g)].map((m) => Number(m[1])).filter((n) => n > 320);
    expect(fest).toEqual([]);
  });
});
