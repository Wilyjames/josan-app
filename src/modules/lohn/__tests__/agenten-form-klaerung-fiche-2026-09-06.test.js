// ============================================================
//  06.09.2026 (03 h 20) · BANC DE FORME — « L'ONGLET KLÄRUNG DANS LOHN DOIT
//  ÊTRE MIEUX DESIGNÉ — LES TEXTES, ETC. » (Wilfrid).
//
//  CE QUI ÉTAIT MESURÉ SUR L'ÉCRAN, AVANT :
//   ① le numéro du cas (décision 26b, « K-2026-09-014 ») portait un `.wchip` —
//     le jeton de STATUT de la maison, capitales et graisse 900 — alors qu'il
//     n'est pas un statut mais l'identifiant qu'on épelle au téléphone ;
//   ② le statut « Frage gesendet » demandait la couleur « orange », qui
//     n'existe dans AUCUNE déclaration de la feuille : le seul des cinq
//     statuts sortait en jeton gris nu (famille (ii) — une valeur écrite que
//     personne ne lit) ;
//   ③ le MOTIF du cas, une phrase entière, était rangé dans une pastille
//     ronde (`.uk-fakten > span`) faite pour trois mots ;
//   ④ le dialogue tenait sur trois lignes, texte et signature collés en
//     italique au bout : on ne savait plus où finissait la réponse de
//     l'Einsatzleitung et où commençait qui l'avait donnée ;
//   ⑤ les rangées d'actions étaient posées au `style={{…}}` en ligne, à
//     gauche, et l'une d'elles contenait une PHRASE d'attente qui se lisait
//     comme un bouton grisé ;
//   ⑥ le titre disait « DIE PAIE » — un mot français au milieu d'une phrase
//     allemande, recopié tel quel dans les cinq dictionnaires — et la ligne
//     d'aide s'ouvrait sur « Bloc 13 », le numéro du cahier ;
//   ⑦ l'état vide disait ce qu'il n'y avait pas (« nichts zu klären ») au lieu
//     de répondre à la seule question qu'on se pose devant cette liste : la
//     paie peut-elle partir ?
//   ⑧ le motif du blocage de la Freigabe — la phrase même par laquelle le
//     Lohn refuse — n'était écrit NULLE PART sur l'onglet qui porte les cas.
//
//  CE BANC MESURE LA FORME, PAS LE CIRCUIT : les portes, les statuts et les
//  droits sont tenus par leurs propres bancs (S12, 26b, la reprise du 04.09),
//  et rien ici ne les touche. Il tient trois choses ensemble — la SOURCE,
//  le CSS, et les TEXTES dans les cinq langues.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
// Convention du dépôt : `process` s'importe explicitement.
import process from "node:process";
import { css } from "../../../styles.js";
import auto from "../../../i18n.auto.js";

const lire = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const JSX = lire("src/modules/lohn/components/KlaerungTab.jsx");
const REPO = lire("src/modules/lohn/repository.js");

/** Une classe existe-t-elle vraiment dans la feuille ? (jeton entier, jamais
 *  un préfixe : `.klr-msg` ne doit pas être satisfaite par `.klr-msg-k`.) */
const deklariert = (k) => new RegExp("\\." + k + "(?![a-z0-9-])").test(css);

// ------------------------------------------------------------
//  (a) LA SOURCE — CHAQUE CAS SE LIT COMME UNE FICHE
// ------------------------------------------------------------
describe("(a) la source — l'en-tête, les faits, le fil, les gestes", () => {
  it("l'en-tête : le numéro en identifiant, le nom, le mois, le statut à droite", () => {
    expect(JSX).toContain('<div className="uk-kopf klr-kopf">');
    expect(JSX, "le numéro 26b est redevenu un jeton de statut (défaut ①)")
      .toContain('<span className="klr-nr">{f.nummer}</span>');
    expect(JSX, "le numéro ne doit plus porter .wchip — ce n'est pas un statut")
      .not.toMatch(/<span className="wchip">\{f\.nummer\}<\/span>/);
    expect(JSX).toMatch(/<b className="uk-name">\{f\.name\}<\/b>/);
    expect(JSX, "le mois de paie du cas ne se lit plus dans l'en-tête")
      .toContain('<span className="klr-monat">{monthLabel(f.monat)}</span>');
    expect(JSX).toMatch(/className=\{"wchip " \+ \(STATUS_FARBE\[f\.status\] \|\| ""\)\}/);
  });

  it("chaque couleur de statut demandée existe VRAIMENT dans la feuille (défaut ②)", () => {
    const bloc = /const STATUS_FARBE = \{([\s\S]*?)\};/.exec(JSX);
    expect(bloc, "la table des couleurs de statut a disparu").toBeTruthy();
    const inconnues = [...bloc[1].matchAll(/: "([a-z]+)"/g)]
      .map((m) => m[1]).filter((c) => !new RegExp("\\.wchip\\." + c + "(?![a-z0-9-])").test(css));
    expect(inconnues, "couleur(s) de jeton jamais déclarées — le statut sort gris nu")
      .toEqual([]);
  });

  it("les faits vivent dans la grille de la carte Vorschlag, le motif en pleine largeur", () => {
    expect(JSX, "la grille de faits (.mv-fakten) a quitté la fiche")
      .toContain('<dl className="mv-fakten klr-fakten">');
    for (const k of ["Grund", "Quelle", "Frist", "Verantwortlich", "Angelegt am"])
      expect(JSX, `le fait « ${k} » n'est plus nommé sur la fiche`)
        .toContain(`<Fakt k={tt("${k}")}`);
    expect(JSX, "le motif est une PHRASE : il prend la ligne entière (défaut ③)")
      .toMatch(/tt\("Grund"\)\} v=\{f\.grund\} breit/);
    expect(JSX, "le motif ne retourne pas dans une pastille de trois mots")
      .not.toContain('<div className="uk-fakten">');
  });

  it("le fil : trois voix, chacune avec son en-tête daté et signé (défaut ④)", () => {
    expect(JSX).toContain('<div className="klr-faden">');
    for (const voix of ["frage", "antwort", "fertig"])
      expect(JSX, `la voix « ${voix} » a perdu sa place dans le fil`)
        .toContain(`<div className="klr-dialog klr-msg ${voix}">`);
    expect((JSX.match(/className="klr-msg-k"/g) || []).length,
      "chaque message porte son en-tête (voix, auteur, heure)").toBeGreaterThanOrEqual(3);
    expect((JSX.match(/className="klr-msg-t"/g) || []).length,
      "chaque message porte son texte, séparé de sa signature").toBeGreaterThanOrEqual(3);
    expect(JSX, "l'auteur et l'heure passent par UNE seule main")
      .toContain("const stimme = (wer, ts)");
    expect(JSX, "un cas repris se lit dans le fil, à UN seul endroit")
      .toContain('tt("Entscheidung zurückgenommen")');
  });

  it("les gestes : une rangée à part, à droite, sans une seule ligne de style posée à la main (défaut ⑤)", () => {
    expect(JSX).toContain('<div className="rowbtns klr-akt no-print">');
    expect(JSX, "un style en ligne ne se replie pas sous 640 px et ne suit pas le thème")
      .not.toContain("style={{");
    expect(JSX, "l'attente est une phrase, pas un bouton grisé au milieu des gestes")
      .toContain('<div className="hint klr-warte no-print">');
  });
});

// ------------------------------------------------------------
//  (b) LE CSS — DÉCLARÉ, ET DÉCLARÉ DEUX FOIS (CLAIR ET SOMBRE)
// ------------------------------------------------------------
const KLASSEN = [
  "klr-leiste", "klr-sperre", "klr-kandidaten", "klr-kandidat", "klr-neu", "klr-neu-g",
  "klr-leer", "klr-fall", "klr-kopf", "klr-nr", "klr-monat", "klr-fakten", "klr-fakt-breit",
  "klr-faden", "klr-msg", "klr-msg-k", "klr-msg-t", "klr-storno", "klr-warte",
  "klr-akt", "klr-form",
];

describe("(b) le CSS — une classe inventée ne casse rien, elle ne fait rien", () => {
  it("chaque classe neuve de la fiche est déclarée dans la feuille", () => {
    expect(KLASSEN.filter((k) => !deklariert(k)),
      "classe(s) écrites à l'écran et jamais définies").toEqual([]);
  });

  it("le numéro du cas est en chasse fixe, chiffres alignés, jamais coupé", () => {
    const r = /\.lohn-klr \.klr-nr\{([^}]*)\}/.exec(css);
    expect(r, ".klr-nr n'est plus déclarée").toBeTruthy();
    expect(r[1]).toContain("font-family:var(--jf-mono)");
    expect(r[1]).toContain("font-variant-numeric:tabular-nums");
    expect(r[1]).toContain("white-space:nowrap");
  });

  it("le motif prend la ligne entière et cesse d'être aligné comme un nombre", () => {
    expect(css).toContain(".lohn-klr .klr-fakt-breit{grid-column:1/-1}");
    expect(css).toMatch(/\.lohn-klr \.klr-fakt-breit dd\{[^}]*font-variant-numeric:normal/);
  });

  it("chaque surface neuve qui peint a son pendant sombre (loi §10)", () => {
    const sansNuit = ["klr-nr", "klr-monat", "klr-msg-t", "klr-storno"]
      .filter((k) => !new RegExp("\\[data-theme=dark\\] \\.lohn-klr \\." + k + "(?![a-z0-9-])").test(css));
    expect(sansNuit, "surface(s) sans version sombre").toEqual([]);
    expect(css, "les étiquettes et les valeurs des faits ont leur nuit")
      .toMatch(/\[data-theme=dark\] \.lohn-klr \.mv-fakt dt\{/);
    expect(css).toMatch(/\[data-theme=dark\] \.lohn-klr \.mv-fakt dd\{/);
  });

  it("aucun letter-spacing dans le bloc de la Klärung (Wilfrid, 05.09 : « les textes sont moches »)", () => {
    const debut = css.indexOf(".lohn-klr .klr-leiste");
    const fin = css.indexOf("fin Klaerung");
    expect(debut, "le bloc de forme de la Klärung a disparu de la feuille").toBeGreaterThan(0);
    expect(fin).toBeGreaterThan(debut);
    expect(css.slice(debut, fin)).not.toContain("letter-spacing");
  });

  it("les gestes font 44 px au pouce sous 820 px, et se rangent sous 640 px (loi L2)", () => {
    expect(css).toMatch(/\.lohn-klr \.klr-akt>\.btn-mini,\.lohn-klr \.klr-akt>\.linkbtn\{min-height:var\(--tap\)\}/);
    expect(css, "sous 640 px les faits tiennent sur une colonne")
      .toContain(".lohn-klr .klr-fakten{grid-template-columns:1fr}");
  });
});

// ------------------------------------------------------------
//  (c) LES TEXTES — COURTS, SANS DOUBLON, SANS MOT DE MACHINE
// ------------------------------------------------------------
const CLES = [...new Set([...JSX.matchAll(/tt\("((?:[^"\\]|\\.)*)"\)/g)].map((m) => m[1]))];
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

// LA DETTE DE L'ORDRE DU 06.09 — NOMMÉE, PLAFONNÉE, ET QUI NE PEUT QUE
// RÉTRÉCIR. Ces dix phrases sont nées cette nuit ; leurs cinq traductions
// sont rendues à la vague dans `i18n_manquant` et entrent par les
// dictionnaires, pas par cet écran. Une phrase NEUVE non traduite n'est pas
// dans cette liste et fait rougir le banc sur-le-champ — c'est exactement le
// scénario que le n°356 nomme (un garde qui parle allemand aux cinq autres).
const NEUE_TEXTE = [
  "LOHN-KLÄRUNG — FÄLLE, DIE DER LOHN NICHT ALLEIN ENTSCHEIDET",
  "Der Fall trägt sein Gespräch: Frage an die Einsatzleitung, Antwort, Entscheidung — dann für den Lohn freigeben.",
  "Kein Fall gefunden.",
  "Keine offenen Klärungen — die Freigabe ist nicht blockiert.",
  "Verantwortlich",
  "Angelegt am",
  "Frage",
  "an die Einsatzleitung",
  "Wartet auf die Antwort der Einsatzleitung.",
  "Entscheidung festhalten",
];

describe("(c) les textes — l'écran parle la langue du lecteur, jamais celle du cahier", () => {
  it("aucun identifiant interne ni mot étranger dans une phrase de l'écran (défaut ⑥)", () => {
    const fautifs = CLES.filter((k) => /Bloc \d|PAIE/.test(k));
    expect(fautifs, "phrase(s) portant un numéro de cahier ou un mot hors de la langue")
      .toEqual([]);
  });

  it("le motif du blocage est CELUI de la Freigabe, mot pour mot (défaut ⑧)", () => {
    expect(JSX, "l'onglet des cas ne dit pas ce qui retient la paie")
      .toContain('tt("Lohn-Freigabe wartet auf Klärung:")');
    expect(REPO, "la phrase du refus a changé de clef : deux formulations pour un verrou")
      .toContain('tt("Lohn-Freigabe wartet auf Klärung:")');
    expect(JSX, "les cas nommés viennent de l'autorité du mois, jamais d'un filtre refait")
      .toContain("offeneFaelleImMonat(q.data || [], monat)");
  });

  it("le vide répond à la question qu'on se pose devant la liste (défaut ⑦)", () => {
    expect(JSX).toContain('tt("Keine offenen Klärungen — die Freigabe ist nicht blockiert.")');
    expect(JSX, "un filtre posé ne promet rien sur la Freigabe")
      .toContain('tt("Kein Fall gefunden.")');
  });

  it("le mot du statut ne se répète pas sur un bouton, et aucun bouton n'élide", () => {
    expect(JSX, "« geklärt … » était le statut redit avec trois points de suspension")
      .not.toContain('tt("geklärt …")');
    expect(JSX).toContain('tt("Entscheidung festhalten")');
    expect(CLES.filter((k) => k.includes("…")),
      "un libellé qui s'interrompt n'est pas un verbe").toEqual([]);
  });

  it("l'échéance et l'ouverture se lisent en date allemande, jamais en ISO nu", () => {
    expect(JSX).toContain("berlinDatum(f.frist)");
    expect(JSX, "l'échéance ne doit plus sortir telle qu'elle dort (2026-10-05)")
      .not.toMatch(/tt\("Frist"\)\} \{f\.frist\}/);
  });

  it("les cinq langues — la dette du 06.09 est nommée, et rien ne s'y ajoute", () => {
    const ohne = CLES.filter((k) => LANGUES.some((l) => !auto[l] || !(k in auto[l])));
    const unerwartet = ohne.filter((k) => !NEUE_TEXTE.includes(k));
    expect(unerwartet,
      "phrase(s) neuves sans traduction, hors de la dette nommée de l'ordre du 06.09")
      .toEqual([]);
  });
});
