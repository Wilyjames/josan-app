// ============================================================
//  04.09.2026 · RONDE DES AUDITS — BANC DE CONSTRUCTION · UNTERKUNFT
//
//  LES QUATRE RÈGLES DE LE PROPRIÉTAIRE (04.09.2026, 13 h 30 – 14 h 15), du côté du
//  module qui loge les gens et paie les loyers :
//
//  ① AVANT UN ACTE IRRÉVERSIBLE, LA BOÎTE LE DIT (audit A2-18, A2-19).
//     · 🗑 « Unterkunft löschen » nommait la maison, ses places et ce qui
//       reste lisible — jamais le fait qu'elle ne revient PAS.
//       `unterkunftRepository.loeschen` n'a aucun Papierkorb (audit §0.3) :
//       « Die Löschung wird im Verlauf protokolliert » promet la TRACE, pas
//       la chose. La phrase d'irréversibilité manquait littéralement.
//     · ⏹ « Zuordnung beenden » posait un `Grund (optional)` et AUCUN
//       `details`, pendant que son voisin `wiederOeffnen` (même fichier)
//       sait dire l'effet financier avant le geste. Le ⏹ produit pourtant
//       CET effet-là : la Baustelle cesse de porter sa part du loyer.
//
//  ② TOUTE TUILE QUI RÉSUME UN OBJET S'OUVRE (audit C-10, « le plus
//     rentable du lot C » : cinq alertes financières, zéro clic). Chaque
//     `.drow` de l'Übersicht nomme une Unterkunft et un montant — « leer —
//     1 200 €/Monat für niemanden », « Miete offen », « doppelte Miete für
//     denselben Kopf ». Elle mène désormais à la maison, au clic ET au
//     clavier ; et l'écran d'arrivée DIT qu'il est filtré.
//
//  ③ LES CHAMPS SONT PROPORTIONNÉS (audit des champs, territoire 3) :
//     « Bemerkungen » annonçait la double largeur (`f2`) sans la hauteur ;
//     les deux nombres geplant/tatsächlich portaient un `width:64` px
//     réinventé au lieu de la largeur nommée de la maison.
//
//  CE QUE CE BANC LIT DANS LE TEXTE DES SOURCES, ET POURQUOI : l'ordre
//  « la boîte AVANT l'acte » vit dans un `onClick` d'un composant à hooks,
//  qu'aucun rendu serveur ne peut déclencher (ni jsdom ni testing-library
//  dans ce dépôt). Le reste est joué sur du HTML réellement rendu.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import UnterkunftUebersicht from "../components/UnterkunftUebersicht.jsx";
import UnterkunftHaeuser from "../components/UnterkunftHaeuser.jsx";

const COMP = path.resolve(process.cwd(), "src/modules/unterkunft/components");
const lies = (f) => fs.readFileSync(path.join(COMP, f), "utf8");
const UEBERSICHT = lies("UnterkunftUebersicht.jsx");
const HAEUSER = lies("UnterkunftHaeuser.jsx");
const ZUORDNUNGEN = lies("UnterkunftZuordnungen.jsx");

/** Les trois phrases qui valent « irréversible » (audit §0.2). */
const UNWIDERRUFLICH = /unwiderruflich|kann nicht rückgängig gemacht werden|endgültig/i;

/** Une maison qui coûte et où personne ne dort : `verschwendung` en fait
 *  une ligne « leer — … für niemanden », avec son `unterkunftId`. */
const HAUS = { id: "u-nord", name: "Haus Nord", plaetze: 4, kostenMonat: 1200,
  baustelle: "BS-Nord", adresse: "Bahnhofstr. 1, 30159 Hannover",
  vertragsBeginn: "2026-01-01", belegungen: [] };

const uebersicht = (props = {}) => renderToStaticMarkup(createElement(UnterkunftUebersicht, {
  unterkuenfte: [HAUS], zuordnungen: [], vertraege: [], zahlungen: [],
  regeln: {}, baustellen: ["BS-Nord"], geladen: true, ...props }));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setActiveLang("de");
});

// ------------------------------------------------------------
//  ② LES ALERTES S'OUVRENT — C-10
// ------------------------------------------------------------
describe("C-10 · les cinq alertes financières de l'Übersicht mènent à la maison", () => {
  it("l'instrument voit bien l'alerte qu'il prétend rendre ouvrable", () => {
    // Sans ce garde-fou, un rendu vide rendrait les deux tests suivants
    // verts pour la pire des raisons : ne plus rien regarder.
    const html = uebersicht({ oeffneHaus: () => {} });
    expect(html, "la ligne « leer … für niemanden » n'est pas rendue")
      .toMatch(/für niemanden/);
  });

  it("la ligne d'alerte est une porte : role=button, tabindex, klickbar", () => {
    const html = uebersicht({ oeffneHaus: () => {} });
    expect(html).toMatch(/class="drow klickbar"/);
    expect(html, "pas de rôle de bouton").toMatch(/role="button"/);
    expect(html, "inatteignable au clavier").toMatch(/tabindex="0"/);
    expect(html, "une porte muette ne dit pas où elle mène").toMatch(/title="[^"]*Öffnen/);
  });

  it("SANS `oeffneHaus`, la ligne reste du texte — un bouton qui ne fait rien est pire", () => {
    const html = uebersicht();
    expect(html, "la ligne est toujours là").toMatch(/für niemanden/);
    expect(html, "role=button sans porte derrière").not.toMatch(/role="button"/);
    expect(html).not.toMatch(/klickbar/);
  });

  it("les huit familles de `.drow` passent par `drowProps` — aucune n'est oubliée", () => {
    // Le relevé C-10 nomme « OPTIMIERUNG » ET « KOSTET FÜR NICHTS · OFFENE
    // MIETEN · FRISTEN » : kündigen, zusammenlegen, Auslastung, Fälligkeit,
    // Vertragsalarm, Rückstand, Verschwendung, doppelte Miete.
    const restants = UEBERSICHT.match(/className="drow"/g) || [];
    expect(restants, "une ligne d'alerte est restée muette").toEqual([]);
    // 04.11.2026 · AUD-D12-001/002/D17-009 : trois familles de plus, qui MÈNENT
    // aussi à la maison — « Zwei Verträge », « Zuordnung doppelt » et
    // « Statistik ≠ Leerstand ».
    expect((UEBERSICHT.match(/\{\.\.\.drowProps\(/g) || []).length,
      "onze familles de lignes attendues").toBe(11);
    // 05.09.2026 · S98 — LA NEUVIÈME FAMILLE, ET POURQUOI ELLE N'EST PAS UNE
    // PORTE. La relance 168 h ajoute deux lignes qui ne MÈNENT nulle part :
    // elles portent leur propre geste (« ⏰ Noch aktuell ») ou ne disent qu'un
    // état (« stumm · frei, keine Nachfrage »). Les faire ouvrir la maison
    // volerait le clic au bouton qu'elles portent. Elles sont donc NOMMÉES
    // (`drow nachfass`) — la garde ci-dessus garde toute sa force, et une
    // ligne d'alerte muette qui se glisserait ici rougirait toujours.
    expect((UEBERSICHT.match(/className="drow nachfass"/g) || []).length,
      "les deux lignes de la relance 168 h, nommées").toBe(2);
  });

  it("`drowProps` ouvre la MAISON désignée, au clic et à Entrée/Espace", () => {
    expect(UEBERSICHT).toMatch(/klickbar\(\(\) => oeffneHaus\(hausId\)\)/);
    expect(UEBERSICHT, "Espace ferait défiler la page sous les doigts")
      .toMatch(/e\.key === "Enter" \|\| e\.key === " "[\s\S]{0,60}preventDefault/);
  });
});

// ------------------------------------------------------------
//  ② (suite) L'ÉCRAN D'ARRIVÉE DIT QU'IL EST FILTRÉ
// ------------------------------------------------------------
describe("C-10 · la maison ouverte s'annonce, et la sortie reste visible", () => {
  const haeuser = (props = {}) => renderToStaticMarkup(createElement(UnterkunftHaeuser, {
    unterkuenfte: [HAUS, { ...HAUS, id: "u-sued", name: "Haus Süd" }],
    zuordnungen: [], vertraege: [], zahlungen: [], mitarbeiter: [],
    baustellen: ["BS-Nord"], baustellenAdr: {}, drole: "verwaltung", ...props }));

  it("sans focus, les deux maisons sont là", () => {
    const html = haeuser();
    expect(html).toMatch(/Haus Nord/);
    expect(html).toMatch(/Haus Süd/);
    expect(html).not.toMatch(/data-testid="uk-fokus"/);
  });

  it("avec focus, la maison désignée est SEULE — et l'écran le dit", () => {
    const html = haeuser({ fokusHaus: "u-nord", fokusLoeschen: () => {} });
    expect(html, "l'écran ne dit pas d'où l'on vient").toMatch(/data-testid="uk-fokus"/);
    expect(html).toMatch(/Haus Nord/);
    expect(html, "la liste n'a pas été réduite").not.toMatch(/Haus Süd/);
    expect(html, "aucune porte de sortie du focus").toMatch(/alle Unterkünfte zeigen/);
  });

  it("une maison supprimée entre-temps ne vide pas l'écran", () => {
    // Un écran vide sans explication est un pire mensonge que pas de porte.
    const html = haeuser({ fokusHaus: "u-weg" });
    expect(html).toMatch(/Haus Nord/);
    expect(html).toMatch(/Haus Süd/);
    expect(html).not.toMatch(/data-testid="uk-fokus"/);
  });
});

// ------------------------------------------------------------
//  ① LA QUESTION DIT CE QU'ELLE COÛTE
// ------------------------------------------------------------
describe("A2-18 · 🗑 Unterkunft löschen dit enfin que rien ne revient", () => {
  const boite = HAEUSER.slice(HAEUSER.indexOf('titel: tt("Unterkunft wirklich löschen?")'));

  it("l'appel existe toujours", () => {
    expect(HAEUSER.indexOf('titel: tt("Unterkunft wirklich löschen?")')).toBeGreaterThan(0);
  });

  it("la boîte porte une des trois phrases d'irréversibilité (audit §0.2)", () => {
    expect(boite.slice(0, 2400)).toMatch(UNWIDERRUFLICH);
  });

  it("ce qui était déjà tenu ne se perd pas : rouge, mot, motif, acte nommé", () => {
    // La fenêtre couvre l'appel `frage({…})` entier, commentaires compris —
    // ils expliquent le POURQUOI de chaque clé et font partie de la boîte.
    const arg = boite.slice(0, 2400);
    expect(arg, "la gravité").toMatch(/gefahr: true/);
    expect(arg, "le mot à taper — la maison emporte ses Zuordnungen").toMatch(/wort: tt\("LÖSCHEN"\)/);
    expect(arg, "le motif obligatoire").toMatch(/pflicht: true/);
    expect(arg, "n°145 — la boîte nomme son acte").toMatch(/okLabel: tt\("OK, löschen"\)/);
    expect(arg, "n°125 — on ne promet pas une destruction qui n'a pas lieu")
      .toMatch(/Verträge & Zahlungen bleiben lesbar/);
  });
});

describe("A2-19 · ⏹ Zuordnung beenden : le motif et l'effet financier", () => {
  const beenden = ZUORDNUNGEN.slice(ZUORDNUNGEN.indexOf("const beenden = async (z) =>"),
    ZUORDNUNGEN.indexOf("/** 04.09.2026, ronde ABC — LE RETOUR."));

  it("la boîte vient AVANT la porte du repository", () => {
    const iFrage = beenden.indexOf("await frage({");
    const iTuer = beenden.indexOf("unterkunftZuordnungRepository.beenden(");
    expect(iFrage, "plus de boîte du tout").toBeGreaterThan(0);
    expect(iTuer, "plus d'appel à la porte").toBeGreaterThan(0);
    expect(iFrage, "l'acte partirait avant la question").toBeLessThan(iTuer);
  });

  it("le motif est OBLIGATOIRE — comme pour son voisin `wiederOeffnen`", () => {
    expect(beenden).toMatch(/pflicht: true/);
    expect(beenden, "un motif vide passerait encore")
      .toMatch(/!String\(a\.text \|\| ""\)\.trim\(\)/);
  });

  it("elle DIT l'effet : la Baustelle cesse de porter sa part du loyer", () => {
    expect(beenden).toMatch(/keinen Anteil der Miete mehr/);
    expect(beenden, "l'objet n'est pas nommé").toMatch(/zuordnungBezeichnung\(z,/);
    expect(beenden, "n°145 — l'acte est nommé").toMatch(/okLabel: tt\("Zuordnung beenden"\)/);
  });

  it("elle NE promet PAS l'irréversible — le ↺ ramène la ligne", () => {
    // Leçon n°125 : un dialogue qui annonce une perte définitive qui n'a
    // pas lieu est aussi faux que celui qui la tait.
    expect(beenden.replace(/Rückgängig[^"]*/g, "")).not.toMatch(UNWIDERRUFLICH);
    expect(ZUORDNUNGEN, "le retour existe toujours").toMatch(/wiederOeffnen\(z\)/);
  });
});

// ------------------------------------------------------------
//  ③ LES CHAMPS
// ------------------------------------------------------------
describe("Champs · la remarque a la hauteur que sa largeur annonce", () => {
  it("« Bemerkungen » est une textarea de la maison, sur trois lignes", () => {
    const html = renderToStaticMarkup(createElement(UnterkunftHaeuser, {
      unterkuenfte: [], zuordnungen: [], vertraege: [], zahlungen: [],
      mitarbeiter: [], baustellen: [], baustellenAdr: {}, drole: "verwaltung" }));
    expect(html, "le formulaire de création n'est pas rendu").toMatch(/Bemerkungen/);
    expect(html).toMatch(/<textarea class="inp ta" rows="3"/);
  });

  it("geplant / tatsächlich portent la largeur NOMMÉE, plus un px réinventé", () => {
    expect(ZUORDNUNGEN, "largeur en px de retour").not.toMatch(/style=\{\{ width: 64 \}\}/);
    expect((ZUORDNUNGEN.match(/className="inp cell r w-menge"/g) || []).length).toBe(2);
  });
});
