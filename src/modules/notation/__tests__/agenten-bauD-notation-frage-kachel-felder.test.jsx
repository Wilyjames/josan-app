// ============================================================
//  RONDE DES AUDITS · 04.09.2026 — NOTATION : LA QUESTION, LA CARTE QUI
//  S'OUVRE, LES CHAMPS À LEUR TAILLE.
//
//  LES RÈGLES DE LE PROPRIÉTAIRE (04.09.2026, 13 h 30 – 14 h 15) :
//    (1) avant un acte irréversible ou très important, la boîte de la maison
//        demande « Bist du sicher ? » ET DIT que c'est irréversible ;
//    (2) toute tuile qui résume un objet s'OUVRE ;
//    (3) tout champ de saisie est proportionné (largeur au contenu, étiquette
//        qui ne disparaît pas à la frappe).
//
//  CE QUI L'A FAIT NAÎTRE — audit CONFIRMATION AVANT L'IRRÉVERSIBLE &
//  TUILES QUI S'OUVRENT (docs/AUTOPILOT/V10/RUNDEN/audit-bestaetigung-
//  kacheln-2026-09-04.md), quatre relevés dans ce seul fichier :
//    A1-25 `:446` 🗑 Stellungnahme — « Rien du tout, et le geste efface aussi
//          les bewertungEreignisse (malus de note) attachés ».
//    A1-26 `:320` ↺ point de note — « Motif en ligne, aucune boîte, alors que
//          le geste annule une sanction posée ».
//    A1-27 `:255` ↺ Schuldfrage — « Ni motif ni boîte. Défait une Schuldfrage
//          tranchée. Le pire des trois de ce fichier ».
//    A1-28 `:223` ↺ Standard — « Remet à zéro le barème de notation DE TOUTE
//          LA MAISON ».
//    C-18  `:504-517` la carte ERLEDIGT — « titre + Baustelle + statut, RIEN
//          D'AUTRE », alors que la même Stellungnahme montrait tout tant
//          qu'elle était ouverte.
//  et l'audit DES CHAMPS (audit-felder-2026-09-04.md) : `:172…214` neuf
//  nombres à 1-3 chiffres dans une colonne de 220 px (→ `w-menge`, règle R8),
//  `:258` et `:320` sans étiquette (faute e → `aria-label`).
//
//  CE QUE CE BANC PROUVE, ET COMMENT. La garde du 🗑 est exportée hors du
//  `onClick` (patron `todo/TodoEcke.jsx:210`) : on la joue vraiment, avec un
//  hôte qui répond NON puis OUI. Les trois autres gestes vivent dans des
//  composants à hooks (`useState` par ligne) que `react-dom/server` ne peut
//  pas cliquer : pour eux le banc LIT LA SOURCE et vérifie l'ORDRE — la
//  question AVANT l'acte — comme le font n°145 et n°158.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { frageHostSetzen, _frageZuruecksetzen } from "../../../lib/frage.js";
import { stellungnahmeLoeschenMitFrage } from "../components/StellungnahmeBereich.jsx";

const QUELLE = new URL("../components/StellungnahmeBereich.jsx", import.meta.url)
  .pathname.replace(/^\/([A-Za-z]:)/, "$1");
const src = readFileSync(QUELLE, "utf8");

/** Un hôte de test : il note la question et répond ce qu'on lui dit.
 *  `frage()` sans hôte ATTEND (lib/frage.js) — on ne devine jamais un oui. */
function hoteMontieren(antwort, text = "") {
  const gestellt = [];
  const ab = frageHostSetzen((e) => { gestellt.push(e); e.aufloesen(antwort, text); });
  return { gestellt, ab };
}

/** Le geste entier autour d'un titre de boîte : depuis l'appel `frage({` qui
 *  le porte jusqu'au code qui suit la réponse. C'est l'ORDRE qu'on veut lire —
 *  la question, puis l'acte — donc le bloc doit commencer à `frage({`. */
function bloc(titre, longueur = 900) {
  const i = src.indexOf(titre);
  expect(i, `repère introuvable dans la source : ${titre}`).toBeGreaterThan(0);
  const debut = src.lastIndexOf("frage({", i);
  expect(debut, `aucun frage({ ne porte ${titre}`).toBeGreaterThan(0);
  return src.slice(debut, i + longueur);
}

const AFFAIRE = {
  id: "st-1", betreff: "Beschädigte Absperrung", baustelle: "A7",
  status: "offen", verursacher: ["m1", "m2"], text: "Absperrung umgefahren.",
  createdAt: "2026-09-01T08:00:00.000Z",
};

// ------------------------------------------------------------
//  A1-25 — LE 🗑 D'UNE STELLUNGNAHME, JOUÉ POUR DE VRAI
// ------------------------------------------------------------
describe("NOTATION · A1-25 — effacer une Stellungnahme demande d'abord", () => {
  beforeEach(() => _frageZuruecksetzen());
  afterEach(() => _frageZuruecksetzen());

  it("① SANS OUI, RIEN N'EST SUPPRIMÉ", async () => {
    const { gestellt, ab } = hoteMontieren(false);
    let appels = 0;
    const r = await stellungnahmeLoeschenMitFrage(AFFAIRE, () => { appels += 1; });
    ab();
    expect(gestellt.length, "la question doit être posée").toBe(1);
    expect(appels, "un NON n'efface rien").toBe(0);
    expect(r, "et l'appelant l'apprend").toBe(false);
  });

  it("② un OUI efface, et le MOTIF traverse la porte", async () => {
    const { ab } = hoteMontieren(true, "Doppelt erfasst");
    const gruende = [];
    const r = await stellungnahmeLoeschenMitFrage(AFFAIRE, (g) => { gruende.push(g); });
    ab();
    expect(r).toBe(true);
    expect(gruende, "un motif qui s'arrête à l'écran n'est pas une trace")
      .toEqual(["Doppelt erfasst"]);
  });

  it("③ la boîte NOMME l'affaire, DIT l'irréversible, et exige le mot", async () => {
    const { gestellt, ab } = hoteMontieren(false);
    await stellungnahmeLoeschenMitFrage(AFFAIRE, () => {});
    ab();
    const q = gestellt[0];
    expect(q.text, "ce qu'on efface est nommé — sinon la boîte ne protège rien")
      .toBe("Beschädigte Absperrung");
    // Les trois phrases qui valent « irréversible » (audit §0.2).
    expect(q.details, "l'audit §0.2 : unwiderruflich / kann nicht rückgängig / endgültig")
      .toMatch(/unwiderruflich|kann nicht rückgängig gemacht werden|endgültig/i);
    expect(q.details, "les points de note emportés doivent être dits")
      .toMatch(/Notenpunkte/);
    expect(q.gefahr, "gefahr:false désarmerait le rouge (audit §0.1)").not.toBe(false);
    expect(q.wort, "un acte qui emporte beaucoup se tape (règle 1)").toBeTruthy();
    expect(q.okLabel, "n°145 : le bouton nomme son acte").toBeTruthy();
    expect(q.eingabe && q.eingabe.pflicht, "le motif est obligatoire").toBe(true);
  });
});

// ------------------------------------------------------------
//  A1-26 / A1-27 / A1-28 — LA QUESTION EST ÉCRITE AVANT L'ACTE
//  (composants à hooks : lecture de la source, comme n°145.)
// ------------------------------------------------------------
describe("NOTATION · la question vient AVANT l'acte", () => {
  it("A1-27 · reprendre une Schuldfrage tranchée : frage() puis onEntscheiden", () => {
    const b = bloc('titel: tt("Entscheidung zur Schuldfrage zurücknehmen?")');
    expect(b, "la question doit précéder la reprise")
      .toMatch(/frage\(\{[\s\S]*?if \(!a\.ok\) return;[\s\S]*?onEntscheiden\("offen"/);
    expect(b, "avec eingabe, frage() rend { ok, text } — jamais un booléen")
      .toContain("a.ok");
    expect(b, "le motif manquait totalement (audit A1-27)").toMatch(/pflicht: true/);
    expect(b, "l'homme et sa décision sont nommés").toContain("name + \" · \"");
    expect(b, "n°145 : le bouton nomme son acte").toMatch(/okLabel: tt\(/);
    // Décision RÉVISABLE (rondes 6-7) → pas de mot d'irréversible ici.
    expect(b, "une décision révisable ne se déclare pas irréversible")
      .not.toMatch(/unwiderruflich/);
  });

  it("A1-26 · reprendre un point de note : frage() puis onLoeschen", () => {
    const b = bloc('titel: tt("Notenpunkt zurücknehmen?")');
    expect(b).toMatch(/frage\(\{[\s\S]*?\}\)\) return;[\s\S]*?onLoeschen\(e\.id/);
    expect(b, "le point est nommé : sa valeur et sa source").toContain("quelleLabel(e.quelle)");
    expect(b, "ce qui disparaît est dit").toMatch(/endgültig/);
    expect(src, "sans eingabe, frage() rend un BOOLÉEN → if (!await frage(…)) return")
      .toMatch(/if \(!await frage\(\{\s*\n\s*titel: tt\("Notenpunkt zurücknehmen\?"\)/);
  });

  it("A1-28 · remettre le barème de TOUTE la maison au standard", () => {
    const b = bloc('titel: tt("Bewertungsregeln auf Standard zurücksetzen?")');
    // 23.09.2026 (Gate Sweep ⑤) — la boîte demande le MOTIF (`eingabe`) : la
    // garde lit `a.ok`, et l'acte emporte le mot. Même ordre.
    expect(b).toMatch(/frage\(\{[\s\S]*?\}\);\s*\n\s*if \(!a \|\| !a\.ok\) return;[\s\S]*?await onReset\(a\.text\.trim\(\)\)/);
    expect(b, "le motif est exigé").toMatch(/eingabe: \{[^}]*pflicht: true/);
    expect(b, "acte qui emporte beaucoup → mot à saisir").toMatch(/wort: tt\("ZURÜCKSETZEN"\)/);
    expect(b, "et il est irréversible").toMatch(/unwiderruflich/);
    expect(b, "n°145").toMatch(/okLabel: tt\(/);
  });

  it("aucun de ces trois gestes ne se désarme par gefahr:false", () => {
    for (const repere of ['titel: tt("Entscheidung zur Schuldfrage zurücknehmen?")',
      'titel: tt("Notenpunkt zurücknehmen?")',
      'titel: tt("Bewertungsregeln auf Standard zurücksetzen?")']) {
      expect(bloc(repere, 700), repere).toMatch(/gefahr: true/);
    }
  });
});

// ------------------------------------------------------------
//  C-18 — LA CARTE « ERLEDIGT » S'OUVRE
// ------------------------------------------------------------
describe("NOTATION · C-18 — une affaire close se relit", () => {
  const bereich = src.slice(src.indexOf('{tt("ERLEDIGT")}'));

  it("la carte est un <details> repliable, pas un cul-de-sac", () => {
    expect(bereich, "la tuile ne s'ouvrait pas (audit C-18)").toContain("<details");
    expect(bereich, "et son en-tête est le déclencheur clavier natif").toContain("<summary");
  });

  it("ce qu'elle rouvre est bien le contenu que la clôture avait fait disparaître", () => {
    expect(bereich, "le texte de l'affaire").toContain("{s.text}");
    expect(bereich, "les hommes nommés").toContain("maName(mitarbeiter, maId)");
    expect(bereich, "et la Schuldfrage décidée").toContain("schuldStand(s, maId");
  });

  it("LECTURE SEULE : aucun geste de décision n'est recopié dans la carte close", () => {
    expect(bereich, "une affaire close ne se re-décide pas depuis cette carte")
      .not.toContain("onEntscheiden");
    expect(bereich).not.toContain("stellungnahmeLoeschenMitFrage");
  });
});

// ------------------------------------------------------------
//  AUDIT DES CHAMPS — R8 (largeur nommée) et faute (e) (étiquette)
// ------------------------------------------------------------
describe("NOTATION · les champs à leur taille", () => {
  it("les neuf nombres du barème portent la largeur nommée w-menge (R8)", () => {
    const n = (src.match(/className="inp w-menge" type="number"/g) || []).length;
    expect(n, "un nombre à 1-3 chiffres ne prend pas une colonne de 220 px").toBe(9);
  });

  it("aucun nombre du barème ne reste en `inp` nu", () => {
    expect(src, "audit des champs, ligne 172-214")
      .not.toMatch(/className="inp" type="number"/);
  });

  // ------------------------------------------------------------
  //  05.09.2026 — CE BANC SE RESSERRE, IL NE SE DÉSARME PAS.
  //
  //  Il comptait DEUX champs « Begründung » — l'inventaire du jour où il a
  //  été écrit. La décision n°20 de le propriétaire (« Pünktlichkeit : proposition
  //  puis décision humaine », ENTSCHEIDUNGEN-26-2026-09-05.md) en amène un
  //  TROISIÈME : la ligne qui accepte ou refuse un point de note proposé porte
  //  le même motif obligatoire que la Schuldfrage. Un nombre gravé aurait
  //  forcé le choix entre rougir sur du travail juste et se désarmer.
  //
  //  La règle vraie n'a jamais été « il y en a deux » : c'est « CHACUN d'eux
  //  porte son étiquette, et sa largeur nommée ». Elle se dit sans compter à
  //  l'avance — le banc tient pour trois comme pour trente, et rougit au
  //  premier champ nu.
  // ------------------------------------------------------------
  it("CHAQUE champ « Begründung » porte une étiquette qui ne s'efface pas", () => {
    const platzhalter = (src.match(/placeholder=\{tt\("Begründung"\)\}/g) || []).length;
    const etiketten = (src.match(/aria-label=\{tt\("Begründung"\)\}/g) || []).length;
    expect(platzhalter, "l'écran porte au moins les trois motifs connus")
      .toBeGreaterThanOrEqual(3);
    expect(etiketten, "faute (e) : le placeholder disparaît à la frappe")
      .toBe(platzhalter);
  });

  it("la largeur du modèle du territoire est NOMMÉE (w-kurz), plus jamais en px", () => {
    // 04.09.2026, ronde RESPONSIVE — l'audit des champs (15 h) disait « ne
    // touche pas, la largeur est juste » : `minWidth: 160` et `minWidth: 140`.
    // Elle l'était AU POSTE DE TRAVAIL, et nulle part ailleurs : un
    // `min-width` en px ne rend jamais la place, et deux champs de 160 px
    // côte à côte poussaient la rangée hors d'un écran de 390 px (loi L1).
    // `w-kurz` (20ch) donne la MÊME largeur de lecture au bureau, et
    // `@media(max-width:390px){.inp[class*="w-"]{max-width:100%}}` la ramène
    // à 100 % sous le pouce. La largeur reste juste — elle est désormais dite
    // avec le vocabulaire de la maison au lieu d'un nombre.
    expect(src, "plus aucune largeur en px dans ce fichier")
      .not.toMatch(/style=\{\{[^}]*(?:min|max)?[Ww]idth:\s*\d/);
    // 05.09.2026 (décision n°20) — même resserrement qu'au-dessus : la règle
    // est « AUTANT de largeurs nommées que de champs de motif », jamais un
    // nombre gravé qui vieillit au premier champ ajouté.
    expect((src.match(/className="inp sm w-kurz"/g) || []).length,
      "chaque champ « Begründung » porte la largeur nommée")
      .toBe((src.match(/placeholder=\{tt\("Begründung"\)\}/g) || []).length);
  });
});
