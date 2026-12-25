// ============================================================
//  04.09.2026 · RONDE DES AUDITS — BANC DE CONSTRUCTION · FAHRGEMEINSCHAFT
//
//  ① AUDIT A1-36 — LE SEUL BOUTON MUET D'UNE RANGÉE OÙ TOUS LES AUTRES
//     DEMANDENT. `FgVorschlaege.jsx:410`, ⏹ « beenden » : il appelait
//     `fahrgemeinschaftenRepository.statusSetzen(f.id, "Beendet", akteur,
//     null)` en direct — le `null` du motif écrit en toutes lettres —
//     pendant que ses QUATRE voisins du même fichier (l.170, `mitGrund`)
//     exigent tous le leur. Le geste dissout un équipage : le conducteur et
//     les passagers redeviennent libres, l'économie de km cesse de courir,
//     et « Beendet — bleibt dokumentiert » ne dit à personne POURQUOI.
//
//     PAS de mot d'irréversibilité : le ↺ « wieder aktivieren » de la même
//     rangée ramène la Fahrgemeinschaft (`NACHTRAG`-style : « Beendet » est
//     un statut, pas une destruction). Leçon n°125 — on ne promet pas une
//     perte définitive qui n'a pas lieu.
//
//  ② AUDIT DES CHAMPS, territoire 3 — les deux champs de la confirmation
//     d'un covoiturage (`FgVorschlaege.jsx:245` et `:247`) portaient un
//     `style={{width:220}}` / `{{width:90}}` réinventé et un placeholder
//     en guise d'étiquette : il disparaît dès qu'on tape, et le champ ne
//     dit plus ce qu'il est. Largeurs nommées de la maison (`w-kurz`,
//     `w-zeit`) + un vrai `<label className="lbl">`.
//
//  L'ordre « la boîte AVANT l'acte » vit dans un `onClick` d'un composant à
//  hooks : il se lit dans le TEXTE de la source, comme le font déjà n°145
//  et n°158.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const FICHIER = path.resolve(process.cwd(),
  "src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx");
const SRC = fs.readFileSync(FICHIER, "utf8");

/** Les trois phrases qui valent « irréversible » (audit §0.2). */
const UNWIDERRUFLICH = /unwiderruflich|kann nicht rückgängig gemacht werden|endgültig/i;

/** Le bouton ⏹ « beenden » et son handler, du garde de statut au label. */
const BEENDEN = (() => {
  const i = SRC.indexOf('{(f.status === "Bestätigt" || f.status === "Problem") &&');
  expect(i, "le bouton ⏹ beenden a disparu").toBeGreaterThan(0);
  return SRC.slice(i, SRC.indexOf('{tt("beenden")}</button>}', i) + 40);
})();

describe("A1-36 · ⏹ beenden ne dissout plus un équipage en silence", () => {
  it("l'appel direct au repository, avec son motif `null`, a disparu", () => {
    expect(SRC, "le geste part encore sans rien demander")
      .not.toMatch(/statusSetzen\(f\.id, "Beendet", akteur, null\)/);
  });

  it("il passe par `mitGrund` — le patron des quatre voisins", () => {
    expect(BEENDEN).toMatch(/onClick=\{\(\) => mitGrund\("Fahrgemeinschaft beenden — warum\? \(Pflicht\)"/);
    expect(BEENDEN, "le statut « Beendet » est bien ce qui s'écrit")
      .toMatch(/statusSetzen\(f\.id, "Beendet", akteur, grund\)/);
  });

  it("`mitGrund` demande AVANT d'agir, et refuse un motif vide", () => {
    const fn = SRC.slice(SRC.indexOf("const mitGrund = async"),
      SRC.indexOf("const tagesVorschlaege ="));
    const iFrage = fn.indexOf("await frage({");
    const iFn = fn.indexOf("await fn(a.text)");
    expect(iFrage).toBeGreaterThan(0);
    expect(iFn, "l'acte a disparu").toBeGreaterThan(0);
    expect(iFrage, "l'acte partirait avant la question").toBeLessThan(iFn);
    expect(fn, "avec `eingabe`, la réponse se lit sur `a.ok`").toMatch(/!a \|\| !a\.ok \|\| !String\(a\.text\)\.trim\(\)/);
    expect(fn, "le motif obligatoire").toMatch(/pflicht: true/);
  });

  it("la boîte NOMME l'équipage : chantier, jour, conducteur, passagers", () => {
    expect(BEENDEN).toMatch(/text: `🚗 \$\{f\.baustelle\} · \$\{tagDe\(f\.datum\)\}/);   // rev 11.11 · R3 : le jour, lu en allemand (07.09.2026)
    expect(BEENDEN).toMatch(/f\.fahrer && f\.fahrer\.name/);
    expect(BEENDEN).toMatch(/\(f\.mitfahrer \|\| \[\]\)\.length/);
  });

  it("elle DIT l'effet — et le chemin du retour", () => {
    expect(BEENDEN).toMatch(/Fahrer und Mitfahrer werden wieder frei/);
    expect(BEENDEN).toMatch(/wieder aktivieren/);
  });

  it("elle NE promet PAS l'irréversible — le ↺ ramène la Fahrgemeinschaft", () => {
    expect(BEENDEN.replace(/Rückgängig[^"]*/g, "")).not.toMatch(UNWIDERRUFLICH);
    expect(SRC, "le retour existe toujours")
      .toMatch(/mitGrund\("Wieder aktivieren — warum\? \(Pflicht\)"/);
  });

  it("`mitGrund` sait porter un objet et un effet — sans rien changer aux quatre voisins", () => {
    // Les quatre appels d'origine ne passent pas le 4ᵉ argument : le patron
    // doit continuer à rendre exactement la même boîte pour eux.
    expect(SRC).toMatch(/const mitGrund = async \(titel, okLabel, fn, \{ text = "", details = "", folgen = null \} = \{\}\)/);
    for (const voisin of ["Durchführung zurücknehmen — warum? (Pflicht)",
      "Bestätigung zurücknehmen — warum? (Pflicht)",
      "Ablehnung aufheben — warum? (Pflicht)",
      "Wieder aktivieren — warum? (Pflicht)"])
      expect(SRC, `le voisin « ${voisin} » a bougé`).toContain(voisin);
  });
});

// ------------------------------------------------------------
//  ③ LA CORBEILLE DIT QU'ELLE EST UNE CORBEILLE
// ------------------------------------------------------------
describe("Audit §B · 🗑 Fahrt : une corbeille cesse d'être gardée comme du définitif", () => {
  const BEREICH = fs.readFileSync(path.resolve(process.cwd(),
    "src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx"), "utf8");
  const boite = (() => {
    const i = BEREICH.indexOf('titel: tt("Fahrt wirklich löschen?")');
    expect(i, "la boîte de suppression d'une Fahrt a disparu").toBeGreaterThan(0);
    return BEREICH.slice(i, BEREICH.indexOf("});", i) + 3);
  })();

  it("elle DIT que la Fahrt se récupère — c'est ce qu'elle taisait", () => {
    // Le repository met bien au Papierkorb (`papierkorb` / `wiederherstellen`) :
    // la boîte décrivait une destruction que la porte ne fait pas.
    expect(boite).toMatch(/geht in den Papierkorb und kann wiederhergestellt werden/);
    expect(boite, "une corbeille ne promet jamais l'irréversible").not.toMatch(UNWIDERRUFLICH);
  });

  it("le mot à taper est levé — « plus prudent que nécessaire » (audit §B)", () => {
    // Un mot qu'on tape dix fois par semaine pour du réversible n'est plus
    // un frein : il entraîne le réflexe qu'il devait empêcher.
    expect(boite).not.toMatch(/wort: tt\("LÖSCHEN"\)/);
  });

  it("ce qui protège vraiment reste : rouge, motif obligatoire, Fahrt nommée", () => {
    expect(boite, "la gravité").toMatch(/gefahr: true/);
    expect(boite, "le motif obligatoire").toMatch(/pflicht: true/);
    // 24.09.2026 : l'ancienne forme `${f.fahrer || f.id}` rendait TOUJOURS
    // l'UUID (`f.fahrer` n'existe pas sur la Fahrt de l'écran) — l'objet
    // n'était nommé qu'en apparence. Il l'est maintenant comme sur sa carte.
    expect(boite, "l'objet nommé").toMatch(/text: `\$\{tagDe\(f\.datum\) \|\| f\.datum \|\| ""\} · \$\{f\.baustelle \|\| "—"\} · \$\{f\.fahrerName \|\| "—"\}`/);
    expect(boite, "n°145 — la boîte nomme son acte").toMatch(/okLabel: tt\("In den Papierkorb legen"\)/);
  });
});

describe("Champs · la confirmation d'un covoiturage a des champs à sa taille", () => {
  it("les deux largeurs en px réinventées ont disparu", () => {
    expect(SRC).not.toMatch(/style=\{\{ width: 220 \}\}/);
    expect(SRC).not.toMatch(/style=\{\{ width: 90 \}\}/);
  });

  it("le Treffpunkt porte la largeur nommée « nom court » et une vraie étiquette", () => {
    expect(SRC).toMatch(/<label className="lbl">\{tt\("Treffpunkt \(statt Privatadressen\)"\)\}/);
    expect(SRC).toMatch(/<input className="inp w-kurz"/);
  });

  it("l'heure de départ porte la largeur « HH:MM » et ses chiffres tabulaires", () => {
    // `.num` est le pendant de `.inp[type=number]` pour un champ qui porte
    // un nombre sans être `type="number"` (règle R1 de l'audit des champs).
    expect(SRC).toMatch(/<label className="lbl">\{tt\("Abfahrt"\)\}/);
    expect(SRC).toMatch(/<input className="inp w-zeit num"/);
  });

  it("le placeholder reste — comme EXEMPLE, plus comme étiquette", () => {
    expect(SRC).toMatch(/placeholder=\{tt\("Treffpunkt \(statt Privatadressen\)"\)\}/);
    expect(SRC).toMatch(/placeholder=\{tt\("Abfahrt"\)\}/);
  });
});
