// ============================================================
//  AGENT ZEIT · L'AUTORITÉ DES DATES ET SES QUATRE PORTES SANS SERRURE
//
//  CE QUI A FAIT NAÎTRE CE BANC : le dossier R8 (rubrique A12 · LE TEMPS,
//  A5 · LES BORDS, A11 · L'ARGENT) demande que le plan juge à la date de la
//  SCHICHT, que le changement de mois et d'année soit tenu, et rappelle que
//  « une cellule fantôme est de l'argent fantôme ». `src/lib/dates.js` porte
//  cette autorité pour toute la maison : `revDate` la garde, `isoDay` et
//  `monthKey` en font des CLÉS, `dayDate` en fait le jour d'un Einsatz.
//
//  CE QUI EST MESURÉ ICI, jamais supposé : la valeur RENDUE par ces fonctions
//  pures pour des entrées que l'application produit réellement — une Date
//  invalide (que `revDate` laisse passer), un index de jour arrivé sous forme
//  de CHAÎNE (les clés du plan s'écrivent `${tag}_${nom}`, cf.
//  `schluesselKarteNormalisieren` dans format.js), un `monday` encore au
//  format ISO tel qu'il dort dans state:wa (`monday: …toISOString()`, cf.
//  src/lib/__tests__/woche.test.js).
//
//  Les `it.fails` prouvent un défaut : ils PASSENT tant que le défaut vit,
//  et rougiront le jour de la réparation — ce jour-là on les retourne en
//  `it(...)`. Les `it(...)` ordinaires tiennent ce qui est SAIN.
//
//  03.09.2026 — CE JOUR EST ARRIVÉ. Les six portes sans serrure ont été
//  fermées dans `src/lib/dates.js` : `revDate` teste `isNaN` des DEUX côtés,
//  `isoDay` ne fait plus de clé d'une date illisible, `dayDate` convertit son
//  index de jour et refuse ce qui n'est pas un nombre, `monthKey` a une
//  serrure ET lit la chaîne ISO comme le reste du module, `monthLabel` se tait
//  au lieu d'écrire « Invalid Date », `weekTagFor` accepte le `monday` que la
//  maison stocke. Les neuf `it.fails` sont retournés ; les tests « la mesure »
//  racontent désormais l'état RÉPARÉ, avec ce qu'ils mesuraient la veille.
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import {
  revDate, isoDay, dayDate, monthKey, monthLabel, weekTagFor, weekLabel,
  montagVonWeekTag, tagStart, tagEnde, tageBis, heuteIso, heuteMonat,
  zukunftAnker, isoWeek, dateLabel,
} from "../dates.js";
// Les instants du banc sont posés à l'heure LOCALE de l'appareil, à Berlin (minuit du 1er septembre). Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

const SRC = readFileSync(new URL("../dates.js", import.meta.url), "utf8");
const D = (y, m, d, h = 0, mi = 0) => new Date(y, m - 1, d, h, mi, 0, 0);
const MONTAG = D(2026, 8, 10);            // lundi 10.08.2026
const KAPUTT = new Date("pas une date");  // Invalid Date : `isNaN(d)` vaut true

afterEach(() => { vi.useRealTimers(); });

// ------------------------------------------------------------
//  RÉPARÉ ① (03.09) — `revDate` GARDE MAINTENANT SES DEUX BRANCHES.
//
//  CE QUI ÉTAIT MESURÉ LA VEILLE — dates.js l.37 :
//    export function revDate(x){if(x instanceof Date)return x;
//      if(typeof x==="string"){const d=new Date(x);return isNaN(d)?null:d;}
//      return null;}
//
//  La branche CHAÎNE testait `isNaN`. La branche DATE ne testait RIEN : elle
//  rendait l'objet tel quel. Le contrat annoncé par tous ses appelants — « rend
//  une Date valide ou null » — n'était donc tenu qu'à moitié, et la moitié qui
//  cédait alimentait `dayDate`, `weekLabel`, `tageBis`, `berlinDatum` et
//  `berlinZeit`. `dateLabel`, sa voisine de deux lignes, testait bien `!isNaN` :
//  la maison connaissait la garde, elle ne l'avait pas posée là.
//
//  GESTE : `return isNaN(x)?null:x;` dans la branche Date. Une seule expression,
//  et `tageBis`, `dayDate`, `weekLabel`, les deux formateurs Berlin retrouvent
//  d'un coup le contrat qu'ils annonçaient.
// ------------------------------------------------------------
describe("① revDate — la garde de la maison couvre la Date invalide", () => {
  it("revDate(new Date('x')) rend null, comme pour une chaîne illisible", () => {
    expect(revDate("pas une date")).toBeNull();   // la branche chaîne tient
    expect(revDate(KAPUTT)).toBeNull();           // la branche Date tient aussi
    expect(revDate(MONTAG), "une Date valide passe intacte").toBe(MONTAG);
  });

  it("la preuve du texte : `isNaN` garde désormais les DEUX branches", () => {
    const ligne = SRC.split("\n").find((l) => l.startsWith("export function revDate"));
    expect(ligne, "revDate est bien sur une ligne").toBeTruthy();
    expect(ligne).toContain("if(x instanceof Date)return isNaN(x)?null:x;");
    expect(ligne.slice(0, ligne.indexOf("typeof")), "la garde est posée AVANT la branche chaîne")
      .toContain("isNaN");
  });

  it("la conséquence chez tageBis : une entrée illisible rend null, pas NaN", () => {
    expect(tageBis("pas une date", MONTAG)).toBeNull();  // tenu
    expect(tageBis(KAPUTT, MONTAG)).toBeNull();          // tenu depuis le 03.09
    expect(tageBis(D(2026, 8, 13), MONTAG), "et le nominal ne bouge pas").toBe(3);
  });
});

// ------------------------------------------------------------
//  RÉPARÉ ② (03.09) — `isoDay` N'ÉCRIT PLUS « NaN-NaN-NaN ».
//
//  CE QUI ÉTAIT MESURÉ LA VEILLE :
//
//  dates.js l.10 :
//    export function isoDay(d){return d instanceof Date
//      ?`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-…`:"";}
//
//  `instanceof Date` est vrai pour une Date INVALIDE. `NaN` traverse alors
//  les gabarits et `padStart` : la fonction rend la chaîne « NaN-NaN-NaN ».
//  Or `isoDay` n'est pas un formateur d'écran, c'est une CLÉ : elle date ce
//  que la maison écrit (planung.js l.155 `const datum = isoDay(dayDate(
//  week.monday, d))`, App.jsx l.6220 `tag=d?isoDay(d):null`). Sa voisine
//  `dateLabel` (l.9), elle, teste `!isNaN` et rend "" — deux fonctions
//  jumelles, deux contrats.
//
//  SCÉNARIO : une semaine dont `monday` était une Date déjà invalide (import
//  Excel, restauration de sauvegarde, clé de plan égarée du n°412) →
//  `dayDate` rendait une Date invalide (défaut ③) → `isoDay` la datait
//  « NaN-NaN-NaN » → la ligne partait au repository avec un jour qui n'existe
//  pas, sans une exception, sans une trace.
//
//  GESTE : `d instanceof Date&&!isNaN(d)`, mot pour mot la garde de `dateLabel`
//  deux lignes plus haut. Les deux jumelles ont enfin le même contrat.
// ------------------------------------------------------------
describe("② isoDay — une Date invalide ne devient plus une clé de jour", () => {
  it("isoDay(Date invalide) rend \"\", comme dateLabel", () => {
    expect(dateLabel(KAPUTT), "dateLabel tient son contrat").toBe("");
    expect(isoDay(KAPUTT)).toBe("");   // tenu depuis le 03.09
  });

  it("la mesure exacte de ce qui est écrit aujourd'hui", () => {
    // La veille du 03.09 cette même ligne mesurait « NaN-NaN-NaN » — une clé de
    // jour qui partait au repository. Aujourd'hui la chaîne est vide, donc
    // FAUSSE : `tag=d?isoDay(d):null` et planung.js l.155 n'écrivent plus rien.
    expect(isoDay(KAPUTT)).toBe("");
    expect(isoDay(null), "ni null").toBe("");
    expect(isoDay(dayDate(KAPUTT, 2)), "ni la Date issue d'un lundi illisible").toBe("");
    expect(Boolean(isoDay(KAPUTT)), "une clé vide est FALSY, elle se voit").toBe(false);
    expect(isoDay(MONTAG), "et le nominal ne bouge pas").toBe("2026-08-10");
  });
});

// ------------------------------------------------------------
//  RÉPARÉ ③ (03.09) — `dayDate` ADDITIONNE UN JOUR, PLUS UNE CHAÎNE.
//
//  CE QUI ÉTAIT MESURÉ LA VEILLE — dates.js l.36 :
//    export function dayDate(mon,tag){const m=revDate(mon);if(!m)return null;
//      const d=new Date(m);d.setDate(d.getDate()+tag);return d;}
//
//  `tag` n'était ni validé ni converti. Si `tag` était la CHAÎNE "3",
//  `d.getDate()+tag` n'additionnait pas : il CONCATÉNAIT. Pour un lundi 10.08,
//  10 + "3" valait "103", et `setDate("103")` portait la date au 21.11.2026 —
//  trois mois et onze jours plus loin, en silence, sans exception.
//
//  L'entrée était plausible : les index de jour circulent en chaîne dans cette
//  maison. Les clés du plan s'écrivent `${tag}_${nom}` et se redécoupent par
//  `k.slice(0,i)` (format.js l.105, `schluesselKarteNormalisieren`) ; un
//  `<select>` de jour rend une chaîne — App.jsx l.6414 écrit d'ailleurs
//  `dayDate(week.monday,+md)`, avec un `+` de rattrapage POSÉ CHEZ
//  L'APPELANT. Leçon 21 de la maison : quand l'appelant doit compenser, la
//  faute n'est pas chez lui.
//
//  GESTE : `const t=Number(tag);if(!Number.isFinite(t))return null;` avant
//  l'addition. La chaîne "3" redevient jeudi ; un tag illisible (undefined, un
//  nom de jour) rend null au lieu d'une Date invalide qui franchissait tous les
//  `if(e.date)` de l'application. Le `+` de l'appelant reste — il ne coûte rien
//  et il n'est plus le seul rempart.
// ------------------------------------------------------------
describe("③ dayDate — l'index de jour en chaîne retrouve son jour", () => {
  it("le contrat, quand le tag est un nombre : lundi + 3 = jeudi", () => {
    expect(isoDay(dayDate(MONTAG, 3))).toBe("2026-08-13");
    expect(isoDay(dayDate(MONTAG, 0))).toBe("2026-08-10");
    expect(isoDay(dayDate(MONTAG, 6))).toBe("2026-08-16");
  });

  it("le même jour demandé en chaîne donne le même jour", () => {
    expect(isoDay(dayDate(MONTAG, "3"))).toBe("2026-08-13");   // tenu depuis le 03.09
  });

  it("la mesure : « 3 » est jeudi, « 0 » est le lundi lui-même", () => {
    // La veille du 03.09 cette même ligne mesurait 2026-11-11 et 2026-11-08 :
    // trois mois d'écart, en silence. Les sept jours de la semaine, en chaîne,
    // valent maintenant exactement ce qu'ils valent en nombre.
    expect(isoDay(dayDate(MONTAG, "3"))).toBe("2026-08-13");
    expect(isoDay(dayDate(MONTAG, "0"))).toBe("2026-08-10");
    for (let d = 0; d < 7; d++) expect(isoDay(dayDate(MONTAG, String(d)))).toBe(isoDay(dayDate(MONTAG, d)));
  });

  it("un tag qui n'est pas un jour rend null, plutôt qu'une Date invalide", () => {
    expect(dayDate(MONTAG, undefined), "un tag absent").toBeNull();
    expect(dayDate(MONTAG, "Donnerstag"), "un nom de jour n'est pas un index").toBeNull();
    expect(dayDate(MONTAG, null), "null vaut 0, comme avant").not.toBeNull();
    expect(isoDay(dayDate(MONTAG, null))).toBe("2026-08-10");
  });

  it("l'appelant qui compensait existe toujours dans le code du plan", () => {
    // Le `+` de App.jsx l.6414 n'est plus un rattrapage mais une ceinture : la
    // maison des dates tient désormais le contrat toute seule.
    const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app, "App.jsx l.6414 pose un + de rattrapage").toContain("dayDate(week.monday,+md)");
  });

  it("dayDate d'un lundi invalide rend null, pas une Date invalide", () => {
    expect(dayDate(null, 2), "null tenu").toBeNull();
    expect(dayDate(KAPUTT, 2)).toBeNull();   // tenu depuis le 03.09 (via revDate ①)
  });
});

// ------------------------------------------------------------
//  RÉPARÉ ④ (03.09) — `monthKey` A UNE SERRURE, ET ELLE LIT LA CHAÎNE.
//
//  CE QUI ÉTAIT MESURÉ LA VEILLE — dates.js l.128 :
//    export const monthKey=(d)=>`${d.getFullYear()}-${String(
//      d.getMonth()+1).padStart(2,"0")}`;
//
//  Deux entrées plausibles, deux façons de mentir :
//   · une Date INVALIDE (produite par le défaut ③, et TRUTHY, donc elle
//     franchissait tous les `if(e.date)` de l'application) rendait la chaîne
//     « NaN-NaN ». C'est un mois de paie et de statistique : App.jsx l.4906
//     `[...new Set(monatsQuelle.map(e=>monthKey(e.date)))]` en fait une
//     ENTRÉE DE MENU, l.7663 et l.9683 en font un seau d'agrégation
//     d'heures et d'euros. Rubrique A11 : de l'argent rangé sous un mois
//     qui n'existe pas.
//   · une CHAÎNE ISO — la forme sous laquelle `monday` dort réellement dans
//     state:wa — faisait lever un TypeError non attrapé (`d.getFullYear is not
//     a function`). Tout le reste du module (`revDate`, `tageBis`,
//     `tagStart`, `berlinZeit`) accepte la chaîne ; `monthKey` seul plantait.
//
//  GESTE : une résolution unique avant le gabarit — Date valide, sinon un jour
//  seul `AAAA-MM-JJ` lu en LOCAL comme chez `tagStart` (sinon un `monday` du
//  1ᵉʳ tomberait dans le mois précédent), sinon `revDate` pour l'horodatage
//  complet ; rien de lisible → "". Le seau « NaN-NaN » n'a plus de source, et
//  le mois vide est FALSY : un `if` le voit, une somme ne s'y range pas.
// ------------------------------------------------------------
describe("④ monthKey — la clé du mois a sa serrure", () => {
  it("le contrat nominal", () => {
    expect(monthKey(D(2026, 8, 10))).toBe("2026-08");
  });

  it("une Date invalide ne devient jamais un mois", () => {
    expect(monthKey(KAPUTT)).toBe("");   // tenu depuis le 03.09
  });

  it("la mesure : le seau de mois « NaN-NaN » n'a plus de source", () => {
    // La veille du 03.09 : monthKey(KAPUTT) valait « NaN-NaN », et dayDate(KAPUTT,2)
    // rendait une Date invalide TRUTHY qui franchissait tous les if(e.date).
    expect(monthKey(KAPUTT)).toBe("");
    const faux = dayDate(KAPUTT, 2);
    expect(faux, "la source elle-même a disparu (③)").toBeNull();
    expect(monthKey(faux), "et null ne se range plus sous un mois").toBe("");
    expect(Boolean(monthKey(KAPUTT)), "un mois vide est FALSY, il se filtre").toBe(false);
  });

  it("monthKey accepte la chaîne ISO comme tout le module, sans planter", () => {
    expect(tagStart("2026-08-10"), "tagStart accepte la chaîne").toBeInstanceOf(Date);
    expect(monthKey("2026-08-10")).toBe("2026-08");   // tenu depuis le 03.09
    expect(monthKey(D(2026, 9, 1).toISOString()), "le monday de state:wa, horodatage complet")
      .toBe("2026-09");
    expect(monthKey("2026-09-01"), "un jour seul se lit LOCAL, pas UTC").toBe("2026-09");
    expect(monthKey("pas une date")).toBe("");
    expect(monthKey(null)).toBe("");
  });
});

// ------------------------------------------------------------
//  RÉPARÉ ⑤ (03.09) — LE MOIS QUI N'EXISTE PAS N'A PLUS DE NOM.
//
//  CE QUI ÉTAIT MESURÉ LA VEILLE — dates.js l.129 :
//    export const monthLabel=(mk)=>{const[y,m]=mk.split("-").map(Number);
//      return new Date(y,m-1,1).toLocaleDateString(activeLocale(),…);};
//
//  Aucun garde-fou. Nourri du « NaN-NaN » du défaut ④ — ou d'un monthKey
//  vide, l'état initial de plus d'un `useState` — il rendait littéralement la
//  chaîne « Invalid Date », en dur, non traduite, dans les six langues.
//  Rubrique A8 : un texte d'écran qui échappe à l'i18n. Et « 2026-13 » rendait
//  « Januar 2027 » : un mois inventé au lieu d'un refus.
//
//  GESTE : la forme est reconnue avant d'être crue — `^(\d{4})-(\d{1,2})$` et
//  un mois entre 1 et 12, sinon "". Rien de neuf à traduire : la fonction se
//  tait, et les 25 écrans qui l'affichent (titres de Sec, options de <select>,
//  en-têtes d'impression Lohn) n'écrivent plus rien plutôt qu'un mot anglais.
// ------------------------------------------------------------
describe("⑤ monthLabel — le mois qui n'existe pas n'a plus de nom", () => {
  it("le contrat nominal", () => {
    expect(monthLabel("2026-08")).toMatch(/2026/);
  });

  it("un monthKey vide ou impossible ne produit plus de texte d'écran", () => {
    expect(monthLabel("")).toBe("");           // tenu depuis le 03.09
  });

  it("la mesure : plus de « Invalid Date » en dur, et le 13ᵉ mois est refusé", () => {
    // La veille du 03.09 : "" et "NaN-NaN" rendaient tous deux le texte
    // « Invalid Date », et "2026-13" inventait « Januar 2027 ».
    expect(monthLabel("")).toBe("");
    expect(monthLabel("NaN-NaN")).toBe("");
    expect(monthLabel("2026-13")).toBe("");
    expect(monthLabel("2026-00")).toBe("");
    expect(monthLabel(null), "un état initial nul non plus").toBe("");
    expect(monthLabel(monthKey(KAPUTT)), "la chaîne du défaut ④ ne fait plus d'écran").toBe("");
    expect(monthLabel("2026-09"), "et le nominal ne bouge pas").toMatch(/2026/);
  });
});

// ------------------------------------------------------------
//  RÉPARÉ ⑥ (03.09) — UN SEUL CONTRAT POUR LE CHAMP `monday`.
//
//  CE QUI ÉTAIT MESURÉ LA VEILLE — dates.js l.11 :
//    export function weekTagFor(mon){const e=new Date(mon.getTime()+…);…}
//
//  `mon.getTime()` sans `revDate`. Or `week.monday` est stocké en CHAÎNE ISO
//  (`monday: new Date(2026,6,13).toISOString()`, cf. woche.test.js) et
//  `weekLabel`, sa voisine immédiate, commence justement par
//  `const m=revDate(w.monday)`. Deux fonctions du même module, deux contrats
//  pour le même champ : celle-ci levait un TypeError « mon.getTime is not a
//  function » — une exception non attrapée sur une entrée que la maison
//  produit elle-même.
//
//  GESTE : `const m=revDate(mon);if(!m)return"";` puis tout le calcul sur `m`.
//  La chaîne du stockage passe, la Date passe, l'illisible rend "" au lieu du
//  « - » que la concaténation fabriquait.
// ------------------------------------------------------------
describe("⑥ weekTagFor — un seul contrat pour le champ `monday`", () => {
  it("weekLabel, sa voisine, accepte la chaîne ISO du stockage", () => {
    const iso = D(2026, 8, 10).toISOString();
    expect(weekLabel({ monday: iso, tag: "10.08-16.08.26" })).toContain("KW 33");
  });

  it("weekTagFor accepte la même chaîne, sans lever d'exception", () => {
    expect(weekTagFor(D(2026, 8, 10).toISOString())).toBe("10.08-16.08.26");
  });

  it("la mesure : plus d'exception, et la ligne réparée", () => {
    // La veille du 03.09 cette même entrée levait un TypeError.
    expect(() => weekTagFor(D(2026, 8, 10).toISOString())).not.toThrow();
    expect(weekTagFor(D(2026, 8, 10)), "la Date et sa chaîne donnent le même tag")
      .toBe(weekTagFor(D(2026, 8, 10).toISOString()));
    expect(weekTagFor(KAPUTT), "et l'illisible rend \"\", plus un « - » orphelin").toBe("");
    expect(SRC).toContain("export function weekTagFor(mon){const m=montagLokal(mon);if(!m)return\"\";");
    expect(SRC, "weekLabel passe par la même porte (montagLokal, qui lit par revDate — MA-TELEFON 24.12)").toContain("export function weekLabel(w){const m=montagLokal(w.monday)");
  });
});

// ============================================================
//  CE QUI EST MESURÉ SAIN — ces `it(...)` protègent, ils ne dénoncent rien.
// ============================================================
describe("SAIN · le changement d'année (rubrique A5, étalon n°191)", () => {
  it("weekTagFor à cheval sur le Nouvel An porte l'année de la FIN", () => {
    expect(weekTagFor(D(2026, 12, 28))).toBe("28.12-03.01.27");
  });

  it("montagVonWeekTag remonte au lundi de 2026, pas de 2027", () => {
    const mo = montagVonWeekTag("28.12-03.01.27");
    expect(isoDay(mo)).toBe("2026-12-28");
    expect(mo.getDay(), "c'est bien un lundi").toBe(1);
  });

  it("aller-retour weekTagFor → montagVonWeekTag sur les 53 lundis de 2026-27", () => {
    for (let i = 0; i < 53; i++) {
      const mo = new Date(2026, 0, 5 + i * 7);
      expect(isoDay(montagVonWeekTag(weekTagFor(mo))), weekTagFor(mo)).toBe(isoDay(mo));
    }
  });

  it("montagVonWeekTag refuse un tag impossible plutôt que d'inventer un jour", () => {
    expect(montagVonWeekTag("31.02-06.03.26")).toBeNull();
    expect(montagVonWeekTag("00.08-06.08.26")).toBeNull();
    expect(montagVonWeekTag("")).toBeNull();
    expect(montagVonWeekTag(null)).toBeNull();
    expect(montagVonWeekTag("10.08-16.08.2026"), "année à 4 chiffres refusée").toBeNull();
  });

  it("isoWeek tient les charnières d'année (KW 53 et KW 1 du lundi de décembre)", () => {
    expect(isoWeek(D(2025, 12, 29))).toBe(1);
    expect(isoWeek(D(2026, 12, 28))).toBe(53);
    expect(isoWeek(D(2027, 1, 3))).toBe(53);
  });
});

describe("SAIN · minuit et le fuseau Berlin (rubrique A12, étalon n°252)", () => {
  it("à 00:30 le 1ᵉʳ septembre, le jour ET le mois sont ceux de Berlin, pas d'UTC", () => {
    vi.useFakeTimers();
    vi.setSystemTime(D(2026, 9, 1, 0, 30));
    expect(new Date().toISOString().slice(0, 10), "UTC est encore la veille").toBe("2026-08-31");
    expect(heuteIso(), "l'autorité de la maison dit le 1ᵉʳ").toBe("2026-09-01");
    expect(heuteMonat(), "…et le mois de septembre, pas août déjà clos").toBe("2026-09");
  });

  it("tagStart / tagEnde ramènent un jour ISO aux bornes LOCALES (11.08, pas 10.08 22:00)", () => {
    const s = tagStart("2026-08-11"), e = tagEnde("2026-08-11");
    expect(isoDay(s)).toBe("2026-08-11");
    expect(s.getHours()).toBe(0);
    expect(isoDay(e)).toBe("2026-08-11");
    expect(e.getHours()).toBe(23);
    expect(tagStart(null)).toBeNull();
    expect(tagStart("")).toBeNull();
  });

  it("une Schicht née de dayDate tombe DANS sa propre période (le piège du 11.08)", () => {
    const schicht = dayDate(D(2026, 8, 10), 1);            // mardi 11.08 minuit LOCAL
    expect(+schicht).toBeGreaterThanOrEqual(+tagStart("2026-08-11"));
    expect(+schicht).toBeLessThanOrEqual(+tagEnde("2026-08-11"));
  });

  it("dayDate franchit le changement d'heure sans perdre ni gagner un jour", () => {
    // 29.03.2026 : journée de 23 h. 25.10.2026 : journée de 25 h.
    expect(isoDay(dayDate(D(2026, 3, 23), 6))).toBe("2026-03-29");
    expect(isoDay(dayDate(D(2026, 3, 30), 0))).toBe("2026-03-30");
    expect(isoDay(dayDate(D(2026, 10, 19), 6))).toBe("2026-10-25");
    expect(isoDay(dayDate(D(2026, 10, 26), 0))).toBe("2026-10-26");
  });

  it("weekTagFor franchit lui aussi les deux nuits de changement d'heure", () => {
    expect(weekTagFor(D(2026, 3, 23))).toBe("23.03-29.03.26");
    expect(weekTagFor(D(2026, 10, 19))).toBe("19.10-25.10.26");
  });
});

describe("SAIN · l'ancre du futur (rubrique A12 · le futur sans fin, étalon n°412)", () => {
  it("le passage d'année ne fait pas reculer l'ancre", () => {
    const heute = D(2026, 12, 30, 10, 0);
    expect(isoDay(zukunftAnker(null, heute))).toBe("2026-12-28");
    expect(isoDay(zukunftAnker(D(2027, 1, 11), heute))).toBe("2027-01-11");
  });

  it("une ancre lointaine ou passée retombe sur le lundi courant", () => {
    const heute = D(2026, 12, 30, 10, 0);
    expect(isoDay(zukunftAnker(D(2078, 2, 28), heute))).toBe("2026-12-28");
    expect(isoDay(zukunftAnker(D(2026, 3, 2), heute))).toBe("2026-12-28");
  });

  it("52 semaines exactes restent l'ancre, même quand l'intervalle traverse deux changements d'heure", () => {
    // du lundi 24.08.2026 au lundi 23.08.2027 : 52 semaines, un aller-retour
    // d'heure d'été complet — l'écart en ms n'est pas un multiple exact de 7 j.
    expect(isoDay(zukunftAnker(D(2027, 8, 23), D(2026, 8, 29, 10, 0)))).toBe("2027-08-23");
  });
});
