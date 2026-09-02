// ============================================================
//  AGENT ZEIT · CE QUE LES ÉCRANS DISENT DU TEMPS
//
//  CE QUI A FAIT NAÎTRE CE BANC : le dossier R8 demande, rubrique A13 · LA
//  TRACE, que l'on sache « qui a posé, qui a retiré, qui a copié » — et
//  `src/lib/dates.js` l.119-122 écrit la loi de la maison en toutes lettres :
//  « Chaque Verlauf doit contenir une date et une heure complètes […] jamais
//  un jour/mois sans année, jamais l'heure du navigateur d'un Mitarbeiter en
//  déplacement. » Rubrique A12 · LE TEMPS et A9 · L'ÉCRAN : ce que la carte
//  « nächste Schicht » annonce est lu par un homme qui part travailler.
//
//  Le banc `agenten-zeit-datumsautoritaet.test.js`, voisin de celui-ci, a déjà
//  mesuré les six portes de `dates.js`. Celui-ci mesure ce que `format.js`
//  fait du temps une fois qu'il arrive à l'écran — les deux formateurs de
//  temps qu'il porte et que personne n'avait encore pesés : `fmtCountdown`
//  (l.194) et `tsLabel` (l.4).
//
//  CE QUI EST MESURÉ ICI, jamais supposé : la valeur RENDUE par ces fonctions
//  pures pour des entrées que l'application produit RÉELLEMENT — une durée
//  NÉGATIVE, parce que `nextShifts` (src/lib/woche.js l.732) garde une Schicht
//  jusqu'à SIX HEURES après son début et qu'App.jsx l.9365 en fait
//  `diff=next.start-now` ; un horodatage d'une AUTRE ANNÉE, parce que le
//  Verlauf, les messages et les Belege de Kraftstoff vivent plus d'un an.
//
//  Les `it.fails` prouvent un défaut : ils PASSENT tant que le défaut vit,
//  et rougiront le jour de la réparation — ce jour-là on les retourne en
//  `it(...)`. Les `it(...)` ordinaires tiennent ce qui est SAIN.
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
//  DÉFAUT ① — LE DÉCOMPTE COMPTE À REBOURS DANS LE MAUVAIS SENS :
//  « in -30 Min » SUR LA CARTE DE LA PROCHAINE SCHICHT.
//
//  format.js l.194-197 :
//    export function fmtCountdown(ms){const d=Math.floor(ms/864e5),
//      h=Math.floor(ms%864e5/36e5);
//      …if(d>=1)return…; const m=Math.floor(ms%36e5/6e4);
//      return`${w.i?`${w.i} `:""}${h>=1?`${h} ${w.h} `:""}${m} ${w.m}`;}
//
//  Aucune garde sur le signe. `Math.floor` d'un négatif descend, `%` garde le
//  signe du dividende : le mot « in » (« dans ») reste collé devant un nombre
//  négatif. Le zéro n'est pas non plus distingué du passé.
//
//  L'ENTRÉE EST CELLE DE LA MAISON, pas une invention de ce banc :
//   · woche.js l.732 — `nextShifts` garde une Schicht tant que
//     `e.start >= now - 6*36e5`, soit SIX HEURES APRÈS SON DÉBUT (c'est
//     voulu : l'homme déjà sur le chantier doit encore voir sa Schicht) ;
//   · App.jsx l.9365 — `const diff=next.start-now`, donc NÉGATIF pendant
//     toute cette fenêtre, puis `fmtCountdown(diff)` l.9396.
//
//  SCÉNARIO : Schicht de 07:00, l'homme ouvre l'application à 07:30. La carte
//  titre correctement « HEUTE · NÄCHSTE SCHICHT » (`tageBis` rend 0) et,
//  juste à côté, annonce « in -30 Min ». À 12:30 — cinq heures et demie plus
//  tard, toujours dans la fenêtre — elle annonce de nouveau « in -30 Min » :
//  le même texte pour deux instants distants de cinq heures.
// ------------------------------------------------------------
describe("① fmtCountdown — « dans » moins trente minutes", () => {
  it("le contrat nominal, vers l'avenir", () => {
    expect(fmtCountdown(90 * MIN)).toBe("in 1 Std 30 Min");
    expect(fmtCountdown(2 * 864e5 + 7 * STD)).toBe("in 2 Tagen 7 Std");
    expect(fmtCountdown(864e5)).toBe("in 1 Tag");
  });

  it("une Schicht commencée il y a 30 min ne devrait pas s'annoncer « in -30 Min »", () => {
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
//  DÉFAUT ② — L'HORODATAGE DE LA TRACE PERD SON ANNÉE, ET DEUX FONCTIONS
//  DU MÊME NOM SE PARTAGENT LE MÊME TRAVAIL AVEC DEUX CONTRATS.
//
//  format.js l.4-7 :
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
//  `tsLabel` fait exactement les deux choses interdites : `{day,month}` sans
//  `year`, et aucun `timeZone` — donc l'heure du téléphone, où qu'il soit.
//
//  Ses appelants ne sont pas des écrans de confort : Kraftstoff ▸ Leitstand
//  ▸ Belege l.201/l.217/l.247 (l'heure d'envoi d'une transaction, l'heure du
//  contrôle d'un justificatif), Leitstand ▸ Anfragen l.128, Diagnose ▸ Reset-
//  Audit l.696, les messages Dispo↔MA (App.jsx l.8428, l.8437, l.8498).
//
//  Et le `catch` ne rattrape rien : `toLocaleTimeString` d'une Date invalide
//  ne LÈVE pas, elle REND « Invalid Date ». Un `ts` absent s'affiche donc en
//  toutes lettres, non traduit, dans les six langues (rubrique A8).
//
//  SECOND VISAGE : `DiagnoseView.jsx` l.46 déclare une AUTRE `tsLabel`,
//  privée, qui masque celle de la maison dans tout ce fichier — même nom,
//  contrat différent (« — » au lieu de « Invalid Date », jamais l'heure
//  seule). C'est la faute du n°319, à l'identique : deux autorités pour un
//  seul fait.
//
//  SCÉNARIO : un Beleg de Kraftstoff contrôlé le 15.01.2025 à 08:30, relu
//  au Leitstand aujourd'hui. L'écran affiche « 15.01. 08:30 ». Le contrôle
//  de janvier dernier et celui de janvier prochain portent le même mot.
// ------------------------------------------------------------
describe("② tsLabel — la trace sans son année", () => {
  const ALT = new Date(2025, 0, 15, 8, 30);

  it("le contrat nominal : l'heure seule pour aujourd'hui", () => {
    const heute = new Date();
    heute.setHours(8, 30, 0, 0);
    expect(tsLabel(heute)).toMatch(/^\d{2}:\d{2}$/);
  });

  it("un horodatage d'une autre année devrait porter son année", () => {
    expect(tsLabel(ALT)).toContain("2025");
  });

  it("un horodatage absent ne devrait pas devenir un texte d'écran", () => {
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

  it("la seconde tsLabel, privée et divergente, vit bien dans DiagnoseView", () => {
    expect(DIAGNOSE_SRC, "DiagnoseView.jsx l.46 : une homonyme qui masque la maison")
      .toContain("function tsLabel(iso) {");
    expect(DIAGNOSE_SRC, "…et qui rend « — » là où la maison rend « Invalid Date »")
      .toContain('return isNaN(d) ? "—" : d.toLocaleString(activeLocale()');
    expect(DIAGNOSE_SRC, "elle non plus ne nomme ni l'année ni le fuseau")
      .toContain('{ day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" }');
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
});
