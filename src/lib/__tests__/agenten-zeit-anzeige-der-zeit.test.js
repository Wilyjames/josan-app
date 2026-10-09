// ============================================================
//  AGENT ZEIT · CE QUE LES ÉCRANS DISENT DU TEMPS
//
//  CE QUI A FAIT NAÎTRE CE BANC : le dossier R8 demande, rubrique A13 · LA
//  TRACE, que l'on sache « qui a posé, qui a retiré, qui a copié » — et
//  `src/lib/dates.js` l.141-144 écrit la loi de la maison en toutes lettres :
//  « Chaque Verlauf doit contenir une date et une heure complètes […] jamais
//  un jour/mois sans année, jamais l'heure du navigateur d'un Mitarbeiter en
//  déplacement. » Rubrique A12 · LE TEMPS et A9 · L'ÉCRAN : ce que la carte
//  « nächste Schicht » annonce est lu par un homme qui part travailler.
//
//  Le banc `agenten-zeit-datumsautoritaet.test.js`, voisin de celui-ci, a déjà
//  mesuré les six portes de `dates.js`. Celui-ci mesure ce que `format.js`
//  fait du temps une fois qu'il arrive à l'écran — les deux formateurs de
//  temps qu'il porte et que personne n'avait encore pesés : `fmtCountdown`
//  (l.194 à la mesure, l.213 depuis la réparation) et `tsLabel` (l.4, l.13
//  depuis la réparation).
//
//  CE QUI EST MESURÉ ICI, jamais supposé : la valeur RENDUE par ces fonctions
//  pures pour des entrées que l'application produit RÉELLEMENT — une durée
//  NÉGATIVE, parce que `nextShifts` (src/lib/woche.js l.732) garde une Schicht
//  jusqu'à SIX HEURES après son début et qu'App.jsx l.9365 en fait
//  `diff=next.start-now` ; un horodatage d'une AUTRE ANNÉE, parce que le
//  Verlauf, les messages et les Belege de Kraftstoff vivent plus d'un an.
//
//  Les `it.fails` prouvaient un défaut : ils PASSAIENT tant que le défaut
//  vivait, et rougissaient le jour de la réparation — ce jour-là on les
//  retourne en `it(...)`. Les `it(...)` ordinaires tiennent ce qui est SAIN.
//
//  ÉTAT AU 03.09.2026 : ce banc ne porte plus aucun `it.fails`. Les deux
//  défauts qu'il a mesurés — ① le décompte négatif, ② l'horodatage sans année
//  ni fuseau — sont réparés dans `src/lib/format.js` depuis le 02.09 ; la
//  troisième plaie qu'il dénonçait, la `tsLabel` privée qui masquait la maison
//  dans `DiagnoseView.jsx`, l'est depuis le 03.09. Les en-têtes ci-dessous
//  gardent le récit de la mesure d'origine : c'est lui qui dit pourquoi le
//  code a la forme qu'il a.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fmtCountdown, tsLabel, fmtH, parseHM } from "../format.js";

const FORMAT_SRC = readFileSync(new URL("../format.js", import.meta.url), "utf8");
const WOCHE_SRC = readFileSync(new URL("../woche.js", import.meta.url), "utf8");
const DATES_SRC = readFileSync(new URL("../dates.js", import.meta.url), "utf8");
const DIAGNOSE_SRC = readFileSync(
  new URL("../../modules/diagnose/components/DiagnoseView.jsx", import.meta.url), "utf8");

const MIN = 6e4, STD = 36e5;

// ------------------------------------------------------------
//  DÉFAUT ① — RÉPARÉ le 02.09.2026 — LE DÉCOMPTE COMPTAIT À REBOURS DANS LE
//  MAUVAIS SENS : « in -30 Min » SUR LA CARTE DE LA PROCHAINE SCHICHT.
//
//  format.js l.194-197, TEL QU'IL ÉTAIT AVANT LA RÉPARATION :
//    export function fmtCountdown(ms){const d=Math.floor(ms/864e5),
//      h=Math.floor(ms%864e5/36e5);
//      …if(d>=1)return…; const m=Math.floor(ms%36e5/6e4);
//      return`${w.i?`${w.i} `:""}${h>=1?`${h} ${w.h} `:""}${m} ${w.m}`;}
//
//  Aucune garde sur le signe. `Math.floor` d'un négatif descendait, `%` garde
//  le signe du dividende : le mot « in » (« dans ») restait collé devant un
//  nombre négatif. Le zéro n'était pas non plus distingué du passé.
//
//  RÉPARÉ : `fmtCountdown` lit le signe AVANT de compter (`const vorbei=ms<0`,
//  `Math.abs(ms)`) et le passé se dit « seit / depuis / since / önce / od / de »
//  dans les six langues — le turc, qui n'a pas de préposition, place son
//  marqueur APRÈS. L'instant zéro reste un « in ».
//
//  L'ENTRÉE EST CELLE DE LA MAISON, pas une invention de ce banc :
//   · woche.js l.732 — `nextShifts` garde une Schicht tant que
//     `e.start >= now - 6*36e5`, soit SIX HEURES APRÈS SON DÉBUT (c'est
//     voulu : l'homme déjà sur le chantier doit encore voir sa Schicht) ;
//   · App.jsx l.9365 — `const diff=next.start-now`, donc NÉGATIF pendant
//     toute cette fenêtre, puis `fmtCountdown(diff)` l.9396.
//
//  SCÉNARIO MESURÉ : Schicht de 07:00, l'homme ouvre l'application à 07:30. La
//  carte titrait correctement « HEUTE · NÄCHSTE SCHICHT » (`tageBis` rend 0)
//  et, juste à côté, annonçait « in -30 Min ». À 12:30 — cinq heures et demie
//  plus tard, toujours dans la fenêtre — elle annonçait de nouveau
//  « in -30 Min » : le même texte pour deux instants distants de cinq heures.
//  Elle dit aujourd'hui « seit 30 Min », puis « seit 5 Std 30 Min ».
// ------------------------------------------------------------
describe("① fmtCountdown — RÉPARÉ : ce qui a commencé se dit « seit »", () => {
  it("le contrat nominal, vers l'avenir", () => {
    expect(fmtCountdown(90 * MIN)).toBe("in 1 Std 30 Min");
    expect(fmtCountdown(2 * 864e5 + 7 * STD)).toBe("in 2 Tagen 7 Std");
    expect(fmtCountdown(864e5)).toBe("in 1 Tag");
  });

  it("REPARE — une Schicht commencée il y a 30 min ne s'annonce plus « in -30 Min »", () => {
    expect(fmtCountdown(-30 * MIN)).not.toContain("-");
  });

  it("la mesure exacte de ce qui s'affiche aujourd'hui dans la fenêtre des 6 h", () => {
    // Repare le 02.09.2026 : ce qui a commence se dit « seit », et deux
    // instants distants de cinq heures ne portent plus le meme texte.
    expect(fmtCountdown(-30 * MIN), "07:30 pour une Schicht de 07:00").toBe("seit 30 Min");
    expect(fmtCountdown(-(5 * STD + 30 * MIN)), "12:30, cinq heures plus tard").toBe("seit 5 Std 30 Min");
    expect(fmtCountdown(-2 * STD), "09:00 : le passé se dit « seit »").toBe("seit 2 Std 0 Min");
    expect(fmtCountdown(0), "…et l'instant zéro reste un « in »").toBe("in 0 Min");
  });

  it("la chaîne qui produit l'entrée négative existe bel et bien, des deux côtés", () => {
    expect(WOCHE_SRC, "woche.js l.732 : la fenêtre de six heures APRÈS le début")
      .toContain(".filter(e=>e.start>=new Date(now.getTime()-6*36e5))");
    const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app, "App.jsx l.9365 : la durée signée").toContain("const diff=next.start-now;");
    expect(app, "App.jsx l.9396 : elle part telle quelle au formateur").toContain("fmtCountdown(diff)");
  });

  it("la preuve du texte : le signe est lu AVANT le calcul", () => {
    const bloc = FORMAT_SRC.slice(FORMAT_SRC.indexOf("export function fmtCountdown"));
    expect(bloc, "le signe est une question posee en premier").toContain("const vorbei=ms<0");
    expect(bloc, "et le calcul se fait sur la valeur absolue").toContain("Math.abs(ms)");
  });
});

// ------------------------------------------------------------
//  DÉFAUT ② — RÉPARÉ (la maison le 02.09.2026, DiagnoseView le 03.09.2026) —
//  L'HORODATAGE DE LA TRACE PERDAIT SON ANNÉE, ET DEUX FONCTIONS DU MÊME NOM
//  SE PARTAGEAIENT LE MÊME TRAVAIL AVEC DEUX CONTRATS.
//
//  format.js l.4-7, TEL QU'IL ÉTAIT AVANT LA RÉPARATION :
//    export function tsLabel(ts){try{const d=new Date(ts);const t=new Date();
//      const sameDay=d.toDateString()===t.toDateString();
//      const time=d.toLocaleTimeString(activeLocale(),{hour:"2-digit",minute:"2-digit"});
//      return sameDay?time:d.toLocaleDateString(activeLocale(),
//        {day:"2-digit",month:"2-digit"})+" "+time;}catch{return "";}}
//
//  La loi est écrite dans la maison même, dates.js l.119-122 : « Chaque
//  Verlauf doit contenir une date et une heure complètes. Ces deux formateurs
//  sont LA façon d'afficher un horodatage de trace : jamais un jour/mois sans
//  année, jamais l'heure du navigateur d'un Mitarbeiter en déplacement. »
//  `tsLabel` faisait exactement les deux choses interdites : `{day,month}`
//  sans `year`, et aucun `timeZone` — donc l'heure du téléphone, où qu'il fût.
//
//  Ses appelants ne sont pas des écrans de confort : Kraftstoff ▸ Leitstand
//  ▸ Belege l.201/l.217/l.247 (l'heure d'envoi d'une transaction, l'heure du
//  contrôle d'un justificatif), Leitstand ▸ Anfragen l.128, Diagnose ▸ Reset-
//  Audit l.696, les messages Dispo↔MA (App.jsx l.8428, l.8437, l.8498).
//
//  Et le `catch` ne rattrapait rien : `toLocaleTimeString` d'une Date invalide
//  ne LÈVE pas, elle REND « Invalid Date ». Un `ts` absent s'affichait donc en
//  toutes lettres, non traduit, dans les six langues (rubrique A8). Le
//  formateur réparé teste `isNaN(d.getTime())` et rend "" — rien du tout.
//
//  SECOND VISAGE : `DiagnoseView.jsx` l.46 déclarait une AUTRE `tsLabel`,
//  privée, qui masquait celle de la maison dans tout ce fichier — même nom,
//  contrat différent (« — » au lieu de « Invalid Date », jamais l'heure
//  seule) et, elle aussi, `{day,month,hour,minute}` sans `year` ni `timeZone`.
//  C'était la faute du n°319, à l'identique : deux autorités pour un seul
//  fait. Elle servait quatre surfaces qui durent plus d'un an — le Fehler-
//  Journal, la dernière mesure de synchro, le dernier événement, et surtout le
//  « Protokoll der Zurücksetzungen », qui est exactement la rubrique A13 · LA
//  TRACE (« qui a posé, qui a retiré »).
//
//  RÉPARÉ le 03.09.2026 : l'homonyme est morte, `DiagnoseView` importe la
//  `tsLabel` de la maison, et ne garde qu'un `tsOderStrich` — un helper
//  d'AFFICHAGE, qui ne porte plus le nom d'un formateur et dont tout le
//  travail est de rendre le tiret « — » là où la maison rend "".
//
//  SCÉNARIO MESURÉ : un Beleg de Kraftstoff contrôlé le 15.01.2025 à 08:30,
//  relu au Leitstand aujourd'hui. L'écran affichait « 15.01. 08:30 » — le
//  contrôle de janvier dernier et celui de janvier prochain portaient le même
//  mot. Il affiche aujourd'hui « 15.01.2025 08:30 », heure de Berlin.
// ------------------------------------------------------------
describe("② tsLabel — RÉPARÉ : la trace porte son année et son fuseau", () => {
  const ALT = new Date(2025, 0, 15, 8, 30);

  it("le contrat nominal : l'heure seule pour aujourd'hui", () => {
    const heute = new Date();
    heute.setHours(8, 30, 0, 0);
    expect(tsLabel(heute)).toMatch(/^\d{2}:\d{2}$/);
  });

  it("REPARE — un horodatage d'une autre année porte son année", () => {
    expect(tsLabel(ALT)).toContain("2025");
  });

  it("REPARE — un horodatage absent ne devient pas un texte d'écran", () => {
    expect(tsLabel(undefined)).toBe("");
  });

  it("la mesure exacte de ce qui s'affiche aujourd'hui", () => {
    // Repare le 02.09.2026 : l'annee et le fuseau Europe/Berlin, et rien du
    // tout quand il n'y a pas d'horodatage.
    expect(tsLabel(ALT), "jour, mois ET annee").toBe("15.01.2025 08:30");
    expect(tsLabel(undefined), "un horodatage absent n'est pas un texte d'ecran").toBe("");
    expect(tsLabel(null), "null non plus ne devient pas le 1er janvier 1970").toBe("");
  });

  it("la loi que ce formateur enfreint est écrite dans la maison même", () => {
    expect(DATES_SRC, "dates.js l.119-122 : la loi du Verlauf")
      .toContain("jamais un jour/mois sans année, jamais");
    expect(DATES_SRC, "berlinZeit, elle, nomme le fuseau ET l'année")
      .toContain('timeZone:BERLIN_TZ,day:"2-digit",month:"2-digit",year:"numeric"');
    const ligne = FORMAT_SRC.split("\n").find((l) => l.startsWith("export function tsLabel"));
    expect(ligne, "tsLabel est bien sur une ligne").toBeTruthy();
    const bloc = FORMAT_SRC.slice(FORMAT_SRC.indexOf("export function tsLabel"),
      FORMAT_SRC.indexOf("// ---------- Helpers ----------"));
    // Repare le 02.09.2026 : le formateur obeit desormais a la loi de la maison.
    expect(bloc, "le fuseau est nomme").toContain("timeZone:BERLIN_TZ");
    expect(bloc, "l'annee est demandee").toContain('year:"numeric"');
  });

  it("REPARE — DiagnoseView n'a plus d'homonyme : elle lit le formateur de la maison", () => {
    // Repare le 03.09.2026, meme plaie que le n°319 (« deux autorites pour un
    // seul fait ») : la tsLabel privee de DiagnoseView.jsx l.46 est morte. Elle
    // servait quatre horodatages qui durent plus d'un an — dont le « Protokoll
    // der Zuruecksetzungen », rubrique A13 · LA TRACE — avec
    // {day,month,hour,minute} : ni annee, ni fuseau. Ne survit qu'un helper
    // d'AFFICHAGE, tsOderStrich, qui ne porte plus le nom d'un formateur et ne
    // fait qu'une chose : rendre « — » la ou la maison rend "".
    expect(DIAGNOSE_SRC, "plus aucune homonyme declaree dans ce fichier")
      .not.toContain("function tsLabel(");
    expect(DIAGNOSE_SRC, "le formateur vient de la maison, une seule autorite")
      .toContain('import { tsLabel } from "../../../lib/format.js";');
    expect(DIAGNOSE_SRC, "le tiret de l'ecran survit, sans usurper le nom")
      .toContain('const tsOderStrich = (iso) => tsLabel(iso) || "—";');
    expect(DIAGNOSE_SRC, "l'option sans annee ni fuseau a disparu")
      .not.toContain('{ day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }');
    const appels = DIAGNOSE_SRC.match(/tsOderStrich\(/g) || [];
    // 05.09.2026 (verificateur, vague « front-end premium ») — LE COMPTE MONTE
    // DE 4 A 10, ET LA REGLE NE BOUGE PAS. Ce chiffre dit « toutes les surfaces
    // de cet ecran passent par le formateur de la maison » ; il ne plafonne pas
    // leur nombre. L'ecran Datensicherung (sauvegardes, points de restauration,
    // retours de mois) en a ouvert six de plus, toutes servies par
    // `tsOderStrich`. L'essentiel est tenu par les trois mesures au-dessus :
    // aucune homonyme declaree, une seule autorite importee, aucune option
    // d'affichage sans annee ni fuseau.
    // 25.09.2026 — DE 10 A 11, ET LA REGLE NE BOUGE PAS DAVANTAGE. La carte
    // de la Datensicherung porte une surface de plus : le motif du chemin de
    // retour PERDU, a la place qu aurait prise la ligne ↩. Elle passe par le
    // formateur de la maison comme les dix autres.
    // 10.10.2026, clause 531 — DE 11 A 12. La carte « Synchronisation /
    // Echtzeit » dit depuis quand le canal temps reel est dans son etat
    // (« Zustand seit ») ; la surface passe par le formateur de la maison.
    expect(appels.length, "toutes les surfaces de l'ecran, reprises par le formateur de la maison").toBe(12);
    expect(DIAGNOSE_SRC, "le Protokoll der Zuruecksetzungen en fait partie")
      .toContain("{tsOderStrich(a.ts)} · <b>{a.wer}</b>");
  });
});

// ============================================================
//  CE QUI EST MESURÉ SAIN — ces `it(...)` protègent, ils ne dénoncent rien.
// ============================================================
describe("SAIN · les heures d'un poste (rubrique A12)", () => {
  it("parseHM lit les deux séparateurs et refuse ce qui n'est pas une heure", () => {
    expect(parseHM("07:30")).toBe(450);
    expect(parseHM("7.05")).toBe(425);
    expect(parseHM("24:00"), "minuit écrit en fin de poste").toBe(1440);
    expect(parseHM("")).toBeNull();
    expect(parseHM(null)).toBeNull();
    expect(parseHM("7:5"), "une minute à un chiffre est refusée").toBeNull();
  });

  it("fmtH survit au vide, au nul et au non-nombre sans rendre NaN", () => {
    expect(fmtH(0)).toBe("0:00");
    expect(fmtH(null)).toBe("0:00");
    expect(fmtH(undefined)).toBe("0:00");
    expect(fmtH(NaN), "NaN||0 vaut 0").toBe("0:00");
    expect(fmtH(90)).toBe("1:30");
    expect(fmtH(1440), "vingt-quatre heures se disent 24:00").toBe("24:00");
  });

  it("fmtCountdown nomme les six langues, et le pluriel allemand du jour", () => {
    const bloc = FORMAT_SRC.slice(FORMAT_SRC.indexOf("export function fmtCountdown"));
    for (const l of ["de:", "fr:", "en:", "tr:", "pl:", "ro:"]) expect(bloc).toContain(l);
    expect(fmtCountdown(864e5), "un jour").toBe("in 1 Tag");
    expect(fmtCountdown(2 * 864e5), "deux jours").toBe("in 2 Tagen");
  });

  it("SAIN — le repli `||null` de fmtCountdown est hors d'atteinte : six langues, six tables", () => {
    // Mesure du 03.09.2026, en relisant la reparation ① : `w` se termine par
    // `||null`, et la ligne suivante fait `w.ds` — donc une langue inconnue
    // ferait LEVER la carte « nächste Schicht » au lieu de l'afficher. Le
    // scenario n'existe pas : `activeLocale()` (i18n.js l.2709) ne rend que les
    // six etiquettes de LOCALES, `.slice(0,2)` de chacune est une clef de la
    // table, et le repli de LOCALES lui-meme retombe sur de-DE. Rien a reparer
    // — mais la preuve se garde, pour que l'ajout d'une septieme langue rougisse
    // ICI plutot que sur le telephone d'un homme qui part travailler.
    const I18N_SRC = readFileSync(new URL("../../i18n.js", import.meta.url), "utf8");
    const ligne = I18N_SRC.split("\n").find((l) => l.startsWith("const LOCALES="));
    expect(ligne, "la table des etiquettes vit bien la").toBeTruthy();
    const etiquettes = [...ligne.matchAll(/"([a-z]{2}-[A-Z]{2})"/g)].map((m) => m[1]);
    expect(etiquettes.length, "six langues, pas une de plus").toBe(6);
    const bloc = FORMAT_SRC.slice(FORMAT_SRC.indexOf("export function fmtCountdown"));
    for (const e of etiquettes)
      expect(bloc, `${e} → la table connaît « ${e.slice(0, 2)} »`).toContain(`${e.slice(0, 2)}:{`);
    expect(I18N_SRC, "et une langue absente retombe sur de-DE, jamais sur undefined")
      .toContain("LOCALES[LANG]||LOCALES.de");
  });
});
