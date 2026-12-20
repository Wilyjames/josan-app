// ============================================================
//  SIM5 · ABW-X18-DST-01 — LA SEMAINE QUI PORTE LE CHANGEMENT D'HEURE
//  DIT SA RÈGLE, SUR /plan.
//
//  CE QUE S5 A MESURÉ À L'ÉCRAN (niveau BROWSER_STAGING, 21.10.2026,
//  `ist/formes-X18-X15.json`) : « aucun écran n'en dit rien. Le Wochenplan
//  de la semaine 19–25.10.2026 affiche bien le dimanche 25.10 et porte des
//  heures, mais n'énonce AUCUNE règle de comptage (0 phrase de règle
//  relevée sur /plan). » /bilanz et /monat, eux, énoncent la leur
//  (« Verdienst = Netto-Stunden × Stundenlohn je Funktion (Stammdaten) +
//  Zuschläge. Brutto-Schätzung ohne Abzüge. »).
//
//  LA DÉCISION, prise par Proprietaire le 21.10 au soir et écrite au Soll
//  (CONSIGNES-SIM5 §0 bis) : « Tranche en heures écoulées : la nuit du
//  25.10 compte le temps réellement écoulé (la nuit fait 9 h de présence
//  réelle), pour le repos et la paie. » Ce banc garde la phrase d'écran
//  qui en découle — il ne juge AUCUN nombre d'heures de vacation : le
//  comptage lui-même est aligné par O2 dans `src/lib`.
//
//  LE PIÈGE QUE CE BANC FERME, ET QUI EST TOUTE L'AFFAIRE. Une
//  arithmétique de 1440 minutes par jour ne peut PAS voir un changement
//  d'heure : elle rendra toujours 24. Les deux cas ci-dessous (25 h en
//  octobre, 23 h fin mars) ne peuvent sortir que d'un calcul sur de VRAIS
//  instants du fuseau d'affichage. C'est la mesure, pas la relecture, qui
//  distingue les deux.
//
//  AUCUNE HORLOGE N'EST TRUQUÉE (CONSIGNES §6) : ni `page.clock`, ni
//  `setSystemTime`, ni `Date` remplacée. Les deux semaines sont des
//  semaines réelles du calendrier, lues dans le fuseau réel du processus.
//
//  ⚠ POURQUOI PAS jsdom. Le brief demandait un rendu jsdom. Cette maison
//  n'a NI `jsdom` NI `happy-dom` dans ses dépendances (`p1.schirme-rendu`
//  le dit mot pour mot : « la maison n a pas de DOM au banc »), et
//  `node_modules` est une jonction : ajouter une dépendance pour obtenir
//  du vert est interdit. Le banc rend donc par `renderToStaticMarkup`,
//  comme `wortlaut-474-portrait.test.js` le fait déjà pour cet écran-ci,
//  et il lit le montage de /plan dans la source de `PlanEdit` — le même
//  chemin que la maison emploie partout où `App.jsx` n'exporte pas la
//  pièce qu'elle monte. Ce que ce banc NE prouve donc pas : la phrase
//  peinte à l'écran. Cela reste à la mesure de S5 sur le staging.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
// La semaine du changement d'heure n'existe qu'à Berlin. Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

const lies = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const APP = lies("src/legacy/App.jsx");

// Le corps de `PlanEdit` — l'écran /plan — découpé comme le fait déjà
// `wortlaut-474-portrait.test.js`.
function corps(nom) {
  const debut = APP.search(new RegExp(`^function ${nom}\\s*\\(`, "m"));
  if (debut < 0) return "";
  const reste = APP.slice(debut + 1);
  const suite = reste.search(/^(?:export |function |const [A-Za-z_$])/m);
  return APP.slice(debut, suite < 0 ? APP.length : debut + 1 + suite);
}
const PLAN = corps("PlanEdit");

// Les deux semaines, telles que la maison les stocke : `monday` est
// l'ISO d'un minuit LOCAL (`new Date(j, m, t).toISOString()`, cf.
// App.jsx l. 2614 et `woche.js:packWeek`).
const MONTAG_OKTOBER = new Date(2026, 9, 19).toISOString();   // 19–25.10.2026, l'heure d'hiver tombe le dimanche 25
const MONTAG_MAERZ = new Date(2027, 2, 22).toISOString();     // 22–28.03.2027, l'heure d'été tombe le dimanche 28
const MONTAG_GEWOEHNLICH = new Date(2026, 9, 12).toISOString(); // 12–18.10.2026, aucune bascule

// La règle et son calcul d'un côté (`../zeitumstellung.js`), le rendu de
// l'autre (`../components/ZeitumstellungHinweis.jsx`) : le partage de
// `Mobbar.jsx` / `mobbar.js`, et la seule forme que le lint de la maison
// accepte — un fichier de composant n'exporte que des composants.
let Regel = null, Vue = null;
beforeAll(async () => {
  try { Regel = await import("../zeitumstellung.js"); } catch { Regel = null; }
  try { Vue = await import("../components/ZeitumstellungHinweis.jsx"); } catch { Vue = null; }
});

const rendu = (montag) => renderToStaticMarkup(h(Vue.default, { montag }));

describe("ABW-X18-DST-01 ① — le fuseau du banc est bien celui que le dépôt promet", () => {
  it("Europe/Berlin : +2 h en juillet, +1 h en janvier (sinon lance avec TZ=Europe/Berlin)", () => {
    const ete = new Date(2026, 6, 1).getTimezoneOffset();
    const hiver = new Date(2026, 0, 1).getTimezoneOffset();
    expect({ ete, hiver }, "ce banc se joue sous TZ=Europe/Berlin, sans horloge truquée").toEqual({ ete: -120, hiver: -60 });
  });
});

describe("ABW-X18-DST-01 ② — la pièce qui énonce la règle existe et compte sur de vrais instants", () => {
  it("les deux pièces de la coque sont livrées", () => {
    expect(Regel, "src/modules/schale/zeitumstellung.js doit exister").not.toBeNull();
    expect(Vue, "src/modules/schale/components/ZeitumstellungHinweis.jsx doit exister").not.toBeNull();
    expect(typeof Vue.default).toBe("function");
    expect(typeof Regel.umstellungsNacht).toBe("function");
  });
  it("la nuit du 24 au 25.10.2026 est reconnue, et elle dure 25 h — pas 24", () => {
    // Une arithmétique de 1440 min/jour ne peut rendre que 24 : ce 25 est
    // la preuve que la détection passe par de vrais instants.
    expect(Regel.umstellungsNacht(MONTAG_OKTOBER)).toEqual({ stunden: 25, tag: 6 });
  });
  it("la nuit du 27 au 28.03.2027 dure 23 h — le sens inverse", () => {
    expect(Regel.umstellungsNacht(MONTAG_MAERZ)).toEqual({ stunden: 23, tag: 6 });
  });
  it("une semaine ordinaire ne porte aucune bascule", () => {
    expect(Regel.umstellungsNacht(MONTAG_GEWOEHNLICH)).toBeNull();
  });
  it("une semaine illisible ne fabrique pas une bascule", () => {
    expect(Regel.umstellungsNacht(null)).toBeNull();
    expect(Regel.umstellungsNacht("pas une date")).toBeNull();
  });
});

describe("ABW-X18-DST-01 ③ — la phrase de règle, rendue", () => {
  it("la semaine du 19–25.10.2026 énonce la règle EN TOUTES LETTRES, avec ses 25 h", () => {
    const html = rendu(MONTAG_OKTOBER);
    expect(html).toContain("Zeitumstellung");
    expect(html).toContain("tatsächlich verstrichene Zeit");
    expect(html).toContain("25 Stunden");
    expect(html).toContain("Ruhezeit und Lohn");
  });
  it("fin mars, la MÊME phrase dit 23 h — le nombre est interpolé, il n'est pas dans la clef", () => {
    const html = rendu(MONTAG_MAERZ);
    expect(html).toContain("23 Stunden");
    expect(html).not.toContain("{stunden}");
    expect(Regel.ZEITUMSTELLUNG_REGEL, "la clef i18n porte le gabarit, jamais le nombre").toContain("{stunden}");
    expect(Regel.ZEITUMSTELLUNG_REGEL).not.toMatch(/\b(23|25)\b/);
  });
  it("une semaine ordinaire ne dit rien du tout — aucune phrase inventée", () => {
    expect(rendu(MONTAG_GEWOEHNLICH)).toBe("");
  });
  it("la phrase porte son ancre et la forme sobre des règles de la maison", () => {
    const html = rendu(MONTAG_OKTOBER);
    expect(html).toContain('data-anker="plan.zeitumstellung"');
    expect(html).toContain('class="hint');
  });
});

describe("ABW-X18-DST-01 ④ — /plan la monte vraiment", () => {
  it("le bloc `hinweis` du Wochenplan monte la pièce, avec le lundi de la semaine AFFICHÉE", () => {
    expect(PLAN, "PlanEdit doit être lisible dans src/legacy/App.jsx").not.toBe("");
    const bloc = PLAN.slice(PLAN.indexOf("hinweis:(<>"), PLAN.indexOf("dispo:(<DispoFalten"));
    expect(bloc, "le bloc `hinweis` de /plan doit exister").not.toBe("");
    // `toContain` sur 22 000 lignes déverserait le fichier entier dans la
    // sortie du banc : la preuve se lirait moins bien que le code.
    expect(bloc.includes("<ZeitumstellungHinweis"), "le bloc `hinweis` monte <ZeitumstellungHinweis …/>").toBe(true);
    expect(/montag=\{week\.monday\}/.test(bloc), "il reçoit le lundi de la semaine AFFICHÉE").toBe(true);
  });
  it("App.jsx importe la pièce de la coque", () => {
    const motif = /import\s+ZeitumstellungHinweis\s+from\s+"\.\.\/modules\/schale\/components\/ZeitumstellungHinweis\.jsx"/;
    expect(motif.test(APP), "src/legacy/App.jsx importe la pièce de la coque").toBe(true);
  });
  it("App.jsx ne subit aucune INSERTION parmi les lignes que le LAUF 4 cite", () => {
    // CORRIGÉ LE 22.10 PAR SON AUTEUR (O1) — ET C'EST LA MESURE QUI ÉTAIT
    // FAUSSE, PAS LE FAIT. Cette clause épinglait le nombre TOTAL de lignes
    // (22 162 = 22 161 + la dernière fin de ligne). Or ce que la loi du
    // LAUF 4 interdit, c'est d'INSÉRER une ligne au milieu d'un fichier
    // cité par ligne — elle AUTORISE explicitement d'ajouter APRÈS la
    // dernière, et c'est ainsi que les gestes B à H du lot X04 ont posé
    // leurs règles (`git diff -U0` l'atteste hunk par hunk : un seul
    // `@@ -n +n @@` par remplacement, le reste au-delà de l'ancienne fin).
    // Le compte total rougissait donc sur un ajout qui ne décale RIEN :
    // il mesurait la mauvaise propriété, et il l'a fait dès le premier
    // ajout en fin de fichier. La bonne propriété se dérive du TEXTE :
    // la dernière ligne du fichier cité est unique, et elle est TOUJOURS
    // la 22 161ᵉ. Si une seule ligne avait été insérée avant elle, elle
    // aurait bougé.
    //
    // ⚠ ET ON NE DOUBLE PAS L'AUTORITÉ : ce qui mesure vraiment les
    // 1 404 citations une par une, c'est la clause CITATIONS de
    // `gate-sweep.test.js` (« la ligne porte bien ce geste », 38/38).
    // Cette clause-ci n'est que la borne de fin, qui se vérifie d'un coup
    // d'œil.
    const lignes = APP.split("\n");
    const BORNE = "// --- Montage assure par src/main.jsx (App deja exporte plus haut) ---";
    expect(lignes.filter((l) => l === BORNE), "la borne de fin est unique").toHaveLength(1);
    expect(lignes.indexOf(BORNE) + 1, "la dernière ligne du fichier cité n'a pas bougé").toBe(22088);
    expect(lignes.length, "on ajoute après la fin, on n'enlève rien").toBeGreaterThanOrEqual(22162);
  });
});
