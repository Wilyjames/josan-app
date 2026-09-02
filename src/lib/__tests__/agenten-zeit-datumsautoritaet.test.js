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
// ============================================================
import { describe, it, expect, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import {
  revDate, isoDay, dayDate, monthKey, monthLabel, weekTagFor, weekLabel,
  montagVonWeekTag, tagStart, tagEnde, tageBis, heuteIso, heuteMonat,
  zukunftAnker, isoWeek, dateLabel,
} from "../dates.js";

const SRC = readFileSync(new URL("../dates.js", import.meta.url), "utf8");
const D = (y, m, d, h = 0, mi = 0) => new Date(y, m - 1, d, h, mi, 0, 0);
const MONTAG = D(2026, 8, 10);            // lundi 10.08.2026
const KAPUTT = new Date("pas une date");  // Invalid Date : `isNaN(d)` vaut true

afterEach(() => { vi.useRealTimers(); });

// ------------------------------------------------------------
//  DÉFAUT ① — `revDate` GARDE LA CHAÎNE ET LAISSE PASSER LA DATE INVALIDE.
//
//  dates.js l.37 :
//    export function revDate(x){if(x instanceof Date)return x;
//      if(typeof x==="string"){const d=new Date(x);return isNaN(d)?null:d;}
//      return null;}
//
//  La branche CHAÎNE teste `isNaN`. La branche DATE ne teste RIEN : elle rend
//  l'objet tel quel. Le contrat annoncé par tous ses appelants — « rend une
//  Date valide ou null » — n'est donc tenu qu'à moitié, et la moitié qui
//  cède est celle qui alimente `dayDate`, `weekLabel`, `tageBis`,
//  `berlinDatum` et `berlinZeit`. `dateLabel`, sa voisine de deux lignes,
//  teste bien `!isNaN` : la maison connaît la garde, elle ne l'a pas posée là.
// ------------------------------------------------------------
describe("① revDate — la garde de la maison ne couvre pas la Date invalide", () => {
  it.fails("revDate(new Date('x')) devrait rendre null, comme pour une chaîne illisible", () => {
    expect(revDate("pas une date")).toBeNull();   // la branche chaîne tient
    expect(revDate(KAPUTT)).toBeNull();           // ← la branche Date cède
  });

  it("la preuve du texte : `isNaN` n'apparaît que dans la branche chaîne", () => {
    const ligne = SRC.split("\n").find((l) => l.startsWith("export function revDate"));
    expect(ligne, "revDate est bien sur une ligne").toBeTruthy();
    expect(ligne).toContain("if(x instanceof Date)return x;");
    expect(ligne.slice(0, ligne.indexOf("typeof")), "aucune garde avant la branche chaîne")
      .not.toContain("isNaN");
  });

  it.fails("la conséquence chez tageBis : une entrée illisible doit rendre null, pas NaN", () => {
    expect(tageBis("pas une date", MONTAG)).toBeNull();  // tenu
    expect(tageBis(KAPUTT, MONTAG)).toBeNull();          // ← rend NaN
  });
});

// ------------------------------------------------------------
//  DÉFAUT ② — `isoDay` ÉCRIT « NaN-NaN-NaN » ET PERSONNE NE LE RELIT.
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
//  SCÉNARIO : une semaine dont `monday` est une Date déjà invalide (import
//  Excel, restauration de sauvegarde, clé de plan égarée du n°412) →
//  `dayDate` rend une Date invalide (défaut ③) → `isoDay` la date
//  « NaN-NaN-NaN » → la ligne part au repository avec un jour qui n'existe
//  pas, sans une exception, sans une trace.
// ------------------------------------------------------------
describe("② isoDay — une Date invalide devient une clé de jour", () => {
  it.fails("isoDay(Date invalide) devrait rendre \"\", comme dateLabel", () => {
    expect(dateLabel(KAPUTT), "dateLabel tient son contrat").toBe("");
    expect(isoDay(KAPUTT)).toBe("");   // ← rend "NaN-NaN-NaN"
  });

  it("la mesure exacte de ce qui est écrit aujourd'hui", () => {
    expect(isoDay(KAPUTT)).toBe("NaN-NaN-NaN");
  });
});

// ------------------------------------------------------------
//  DÉFAUT ③ — `dayDate` ADDITIONNE UNE CHAÎNE AU LIEU D'UN JOUR.
//
//  dates.js l.36 :
//    export function dayDate(mon,tag){const m=revDate(mon);if(!m)return null;
//      const d=new Date(m);d.setDate(d.getDate()+tag);return d;}
//
//  `tag` n'est ni validé ni converti. Si `tag` est la CHAÎNE "3",
//  `d.getDate()+tag` n'additionne pas : il CONCATÈNE. Pour un lundi 10.08,
//  10 + "3" vaut "103", et `setDate("103")` porte la date au 21.11.2026 —
//  trois mois et onze jours plus loin, en silence, sans exception.
//
//  L'entrée est plausible : les index de jour circulent en chaîne dans cette
//  maison. Les clés du plan s'écrivent `${tag}_${nom}` et se redécoupent par
//  `k.slice(0,i)` (format.js l.105, `schluesselKarteNormalisieren`) ; un
//  `<select>` de jour rend une chaîne — App.jsx l.6414 écrit d'ailleurs
//  `dayDate(week.monday,+md)`, avec un `+` de rattrapage POSÉ CHEZ
//  L'APPELANT. Leçon 21 de la maison : quand l'appelant doit compenser, la
//  faute n'est pas chez lui.
// ------------------------------------------------------------
describe("③ dayDate — un index de jour en chaîne déplace la Schicht de trois mois", () => {
  it("le contrat, quand le tag est un nombre : lundi + 3 = jeudi", () => {
    expect(isoDay(dayDate(MONTAG, 3))).toBe("2026-08-13");
    expect(isoDay(dayDate(MONTAG, 0))).toBe("2026-08-10");
    expect(isoDay(dayDate(MONTAG, 6))).toBe("2026-08-16");
  });

  it.fails("le même jour demandé en chaîne devrait donner le même jour", () => {
    expect(isoDay(dayDate(MONTAG, "3"))).toBe("2026-08-13");   // ← rend 2026-11-11
  });

  it("la mesure : « 3 » envoie la Schicht au 11.11.2026, « 0 » au 08.11.2026", () => {
    expect(isoDay(dayDate(MONTAG, "3"))).toBe("2026-11-11");
    expect(isoDay(dayDate(MONTAG, "0"))).toBe("2026-11-08");
  });

  it("l'appelant qui compense existe bel et bien dans le code du plan", () => {
    const app = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
    expect(app, "App.jsx l.6414 pose un + de rattrapage").toContain("dayDate(week.monday,+md)");
  });

  it.fails("dayDate d'un lundi invalide devrait rendre null, pas une Date invalide", () => {
    expect(dayDate(null, 2), "null tenu").toBeNull();
    expect(dayDate(KAPUTT, 2)).toBeNull();   // ← rend Invalid Date, truthy
  });
});

// ------------------------------------------------------------
//  DÉFAUT ④ — `monthKey` N'A AUCUNE GARDE : « NaN-NaN » DEVIENT UN MOIS.
//
//  dates.js l.128 :
//    export const monthKey=(d)=>`${d.getFullYear()}-${String(
//      d.getMonth()+1).padStart(2,"0")}`;
//
//  Deux entrées plausibles, deux façons de mentir :
//   · une Date INVALIDE (produite par le défaut ③, et TRUTHY, donc elle
//     franchit tous les `if(e.date)` de l'application) rend la chaîne
//     « NaN-NaN ». C'est un mois de paie et de statistique : App.jsx l.4906
//     `[...new Set(monatsQuelle.map(e=>monthKey(e.date)))]` en fait une
//     ENTRÉE DE MENU, l.7663 et l.9683 en font un seau d'agrégation
//     d'heures et d'euros. Rubrique A11 : de l'argent rangé sous un mois
//     qui n'existe pas.
//   · une CHAÎNE ISO — la forme sous laquelle `monday` dort réellement dans
//     state:wa — fait lever un TypeError non attrapé (`d.getFullYear is not
//     a function`). Tout le reste du module (`revDate`, `tageBis`,
//     `tagStart`, `berlinZeit`) accepte la chaîne ; `monthKey` seul plante.
// ------------------------------------------------------------
describe("④ monthKey — la clé du mois n'a pas de serrure", () => {
  it("le contrat nominal", () => {
    expect(monthKey(D(2026, 8, 10))).toBe("2026-08");
  });

  it.fails("une Date invalide ne devrait jamais devenir un mois", () => {
    expect(monthKey(KAPUTT)).toBe("");   // ← rend "NaN-NaN"
  });

  it("la mesure : le seau de mois « NaN-NaN » existe, et il est TRUTHY", () => {
    expect(monthKey(KAPUTT)).toBe("NaN-NaN");
    const faux = dayDate(KAPUTT, 2);
    expect(Boolean(faux), "il franchit tous les if(e.date)").toBe(true);
    expect(monthKey(faux)).toBe("NaN-NaN");
  });

  it.fails("monthKey devrait accepter la chaîne ISO comme tout le module, pas planter", () => {
    expect(tagStart("2026-08-10"), "tagStart accepte la chaîne").toBeInstanceOf(Date);
    expect(monthKey("2026-08-10")).toBe("2026-08");   // ← TypeError
  });
});

// ------------------------------------------------------------
//  DÉFAUT ⑤ — `monthLabel` AFFICHE « Invalid Date » À L'ÉCRAN.
//
//  dates.js l.129 :
//    export const monthLabel=(mk)=>{const[y,m]=mk.split("-").map(Number);
//      return new Date(y,m-1,1).toLocaleDateString(activeLocale(),…);};
//
//  Aucun garde-fou. Nourri du « NaN-NaN » du défaut ④ — ou d'un monthKey
//  vide, l'état initial de plus d'un `useState` — il rend littéralement la
//  chaîne « Invalid Date », en dur, non traduite, dans les six langues.
//  Rubrique A8 : un texte d'écran qui échappe à l'i18n. Et « 2026-13 » rend
//  « Januar 2027 » : un mois inventé au lieu d'un refus.
// ------------------------------------------------------------
describe("⑤ monthLabel — le mois qui n'existe pas a quand même un nom", () => {
  it("le contrat nominal", () => {
    expect(monthLabel("2026-08")).toMatch(/2026/);
  });

  it.fails("un monthKey vide ou impossible ne devrait pas produire de texte d'écran", () => {
    expect(monthLabel("")).toBe("");           // ← rend "Invalid Date"
  });

  it("la mesure : « Invalid Date » en dur, et un 13ᵉ mois accepté sans un mot", () => {
    expect(monthLabel("")).toBe("Invalid Date");
    expect(monthLabel("NaN-NaN")).toBe("Invalid Date");
    expect(monthLabel("2026-13")).toMatch(/2027/);
  });
});

// ------------------------------------------------------------
//  DÉFAUT ⑥ — `weekTagFor` EST LA SEULE À REFUSER LE `monday` DE state:wa.
//
//  dates.js l.11 :
//    export function weekTagFor(mon){const e=new Date(mon.getTime()+…);…}
//
//  `mon.getTime()` sans `revDate`. Or `week.monday` est stocké en CHAÎNE ISO
//  (`monday: new Date(2026,6,13).toISOString()`, cf. woche.test.js) et
//  `weekLabel`, sa voisine immédiate, commence justement par
//  `const m=revDate(w.monday)`. Deux fonctions du même module, deux contrats
//  pour le même champ : celle-ci lève un TypeError « mon.getTime is not a
//  function » — une exception non attrapée sur une entrée que la maison
//  produit elle-même.
// ------------------------------------------------------------
describe("⑥ weekTagFor — deux contrats pour un seul champ `monday`", () => {
  it("weekLabel, sa voisine, accepte la chaîne ISO du stockage", () => {
    const iso = D(2026, 8, 10).toISOString();
    expect(weekLabel({ monday: iso, tag: "10.08-16.08.26" })).toContain("KW 33");
  });

  it.fails("weekTagFor devrait accepter la même chaîne, pas lever une exception", () => {
    expect(weekTagFor(D(2026, 8, 10).toISOString())).toBe("10.08-16.08.26");
  });

  it("la mesure : l'exception exacte, et la ligne fautive", () => {
    expect(() => weekTagFor(D(2026, 8, 10).toISOString())).toThrow(TypeError);
    expect(SRC).toContain("export function weekTagFor(mon){const e=new Date(mon.getTime()");
    expect(SRC, "weekLabel, elle, passe par revDate").toContain("export function weekLabel(w){const m=revDate(w.monday)");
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
