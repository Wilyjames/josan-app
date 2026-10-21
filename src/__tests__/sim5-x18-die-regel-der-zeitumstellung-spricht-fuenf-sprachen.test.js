// ============================================================
//  SIM5 · ABW-X18-DST-01 · geste ③ — LA RÈGLE DU CHANGEMENT D'HEURE
//  SE DIT EN SIX LANGUES, ET LE NOMBRE N'ENTRE PAS DANS LA CLEF.
//
//  CE QUI L'A FAIT NAÎTRE. Wilfrid a tranché le 21.10 au soir : la nuit
//  du changement d'heure se compte en temps RÉELLEMENT ÉCOULÉ — la nuit
//  du 24 au 25.10.2026 dure 25 heures, celle de fin mars 23, et cela
//  vaut pour le repos comme pour la paie. Le geste ② (O1) écrit cette
//  règle en toutes lettres sur `/plan` quand la semaine affichée porte
//  un changement d'heure : `src/modules/schale/zeitumstellung.js` porte
//  la phrase allemande (`ZEITUMSTELLUNG_REGEL`) et
//  `ZeitumstellungHinweis.jsx` la rend par
//
//      tt(ZEITUMSTELLUNG_REGEL).replace("{stunden}", String(nacht.stunden))
//
//  L'allemand EST la clef : `tt()` le rend tel quel tant que le
//  dictionnaire ne la porte pas, donc rien n'est cassé en attendant —
//  mais un soudeur polonais, roumain ou turc lit une règle de PAIE et de
//  REPOS en allemand, sur l'écran qui la lui applique. C'est le trou que
//  ce banc ferme.
//
//  CE QUI EST MESURÉ ICI, jamais supposé : la phrase est passée à
//  `ttFor(langue, clef)` — le VRAI traducteur de l'application, celui
//  que `tt()` appelle au rendu. Une clef que `ttFor` rend identique à
//  elle-même est une clef qui s'affiche en allemand.
//
//  ⚠ LE NOMBRE N'ENTRE PAS DANS LA CLEF. `{stunden}` vaut 25 en octobre
//  et 23 fin mars, et il s'interpole APRÈS la traduction. Une clef par
//  valeur ferait deux phrases pour une règle — et le banc d'O1 l'interdit
//  déjà côté allemand (`ZEITUMSTELLUNG_REGEL` ne contient ni 23 ni 25).
//  Les cinq traductions suivent la même loi : le marqueur, une fois et
//  une seule (`.replace` avec une chaîne ne remplace que la PREMIÈRE
//  occurrence), et aucun chiffre figé.
//
//  ⚠ LE PIÈGE POLONAIS, ET LA RAISON QUI LE REND VOLONTAIRE. Le nom
//  polonais s'accorde avec le nombre : 23 veut « godziny », 25 veut
//  « godzin ». Avec un nombre interpolé, une seule clef ne peut pas
//  porter les deux — et deux clefs sont interdites par la règle du
//  nombre ci-dessus. Le polonais écrit donc « {stunden} h », l'unité que
//  la maison écrit déjà ailleurs (« h/W », `fmtH`). La clause 6 le garde
//  explicitement : qui « corrigerait » ce h en un nom décliné rendrait
//  la phrase fausse une saison sur deux, et ce banc rougira d'abord.
//  Le ROUMAIN, lui, est sûr : 23 et 25 prennent tous deux « de ore »
//  (règle des nombres ≥ 20).
// ============================================================
import { describe, expect, it } from "vitest";
import { ttFor } from "../i18n.js";

/** La clef — l'allemand mot pour mot, tel qu'il est écrit dans
 *  `src/modules/schale/zeitumstellung.js` (`ZEITUMSTELLUNG_REGEL`).
 *  Si cette phrase bouge là-bas, elle doit bouger ici : une clef qui
 *  dérive d'un caractère ne trouve plus le dictionnaire. */
const REGEL =
  "Diese Woche trägt die Zeitumstellung: Stunden zählen als tatsächlich verstrichene Zeit — die Nacht der Umstellung dauert {stunden} Stunden. Das gilt für Ruhezeit und Lohn.";

/** Les cinq textes attendus, dans les cinq langues du dictionnaire.
 *  L'allemand n'y est pas : il EST la clef, et `ttFor(…,"de")` le rend
 *  tel quel par construction (clause 1). */
const ATTENDU = {
  fr: "Cette semaine porte le changement d'heure : les heures se comptent en temps réellement écoulé — la nuit du changement dure {stunden} heures. Cela vaut pour le repos et la paie.",
  en: "This week carries the clock change: hours count as time actually elapsed — the night of the change lasts {stunden} hours. This applies to rest periods and pay.",
  tr: "Bu hafta saat değişimini taşıyor: saatler gerçekten geçen süre olarak sayılır — değişim gecesi {stunden} saat sürer. Bu, dinlenme süresi ve ücret için geçerlidir.",
  pl: "W tym tygodniu przypada zmiana czasu: godziny liczone są jako czas faktycznie upływający — noc zmiany trwa {stunden} h. Dotyczy to odpoczynku i wynagrodzenia.",
  ro: "Această săptămână conține schimbarea orei: orele se numără ca timp efectiv scurs — noaptea schimbării durează {stunden} de ore. Acest lucru se aplică timpului de odihnă și salariului.",
};

const LANGUES = ["fr", "en", "tr", "pl", "ro"];

describe("SIM5 X18 · la règle du changement d'heure parle six langues", () => {
  it("1. l'allemand EST la clef : ttFor le rend tel quel", () => {
    expect(ttFor("de", REGEL)).toBe(REGEL);
  });

  it("2. la clef ne porte aucun nombre d'heures figé", () => {
    expect(REGEL).not.toMatch(/\b(23|25)\b/);
    expect(REGEL).toContain("{stunden}");
  });

  it.each(LANGUES)(
    "3. [%s] le dictionnaire porte la règle — elle ne s'affiche plus en allemand",
    (lang) => {
      expect(ttFor(lang, REGEL)).not.toBe(REGEL);
    },
  );

  it.each(LANGUES)("4. [%s] le texte est celui qui a été convenu", (lang) => {
    expect(ttFor(lang, REGEL)).toBe(ATTENDU[lang]);
  });

  it.each(LANGUES)(
    "5. [%s] le marqueur {stunden} survit à la traduction, une fois et une seule, et aucun chiffre n'est figé",
    (lang) => {
      const texte = ttFor(lang, REGEL);
      expect(texte.split("{stunden}").length - 1).toBe(1);
      expect(texte).not.toMatch(/\b(23|25)\b/);
      // Ce que l'écran affiche vraiment, les deux saisons :
      expect(texte.replace("{stunden}", "25")).not.toContain("{stunden}");
      expect(texte.replace("{stunden}", "23")).not.toContain("{stunden}");
    },
  );

  it("6. le polonais écrit « h » À DESSEIN — ne pas le décliner", () => {
    const pl = ttFor("pl", REGEL);
    // 23 veut « godziny », 25 veut « godzin » : une clef unique ne peut
    // pas porter les deux. « h » est juste des deux côtés de l'année.
    expect(pl).toContain("{stunden} h");
    expect(pl).not.toMatch(/\{stunden\}\s+godzin/);
  });

  it("7. le roumain écrit « de ore » — juste pour 23 comme pour 25", () => {
    expect(ttFor("ro", REGEL)).toContain("{stunden} de ore");
  });

  it("8. la règle nomme ses deux effets dans chaque langue", () => {
    const effets = {
      fr: ["repos", "paie"],
      en: ["rest", "pay"],
      tr: ["dinlenme", "ücret"],
      pl: ["odpoczynku", "wynagrodzenia"],
      ro: ["odihnă", "salariului"],
    };
    for (const lang of LANGUES) {
      const texte = ttFor(lang, REGEL);
      for (const mot of effets[lang]) {
        expect(texte.toLowerCase()).toContain(mot.toLowerCase());
      }
    }
  });
});
