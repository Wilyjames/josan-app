// ============================================================
//  BUGS-947 · L02 · S010-6 (LOW)
//  LE PLI DES CHAÎNES COMPOSÉES VIVAIT DANS UNE SEULE DES DEUX PORTES.
//
//  LE FAIT. `i18n.js` a deux traducteurs :
//    · `tt(str)`        — la langue ACTIVE, celle que le lecteur a choisie ;
//    · `ttFor(lang,str)` — une langue NOMMÉE, celle de quelqu'un d'autre.
//
//  `tt` savait couper une chaîne composée : clef entière d'abord, puis
//  « TITEL (3) », puis « TITEL · ZUSATZ », « TITEL — ZUSATZ », « TITEL: WERT ».
//  C'est le pli du 03.09, écrit pour un cas précis : « Unbekannte Rolle:
//  controlling » sortait en allemand alors que « Unbekannte Rolle » est au
//  dictionnaire.
//
//  `ttFor` ne cherchait QUE la clef exacte. Or `ttFor` est ce que le code de
//  production appelle quand il écrit pour QUELQU'UN D'AUTRE que le lecteur
//  courant — `planNachricht`, le Leistungsnachweis, l'assistent : des textes
//  rédigés dans la langue du SALARIÉ. Le même « Unbekannte Rolle: x » sortait
//  donc en allemand sur un document polonais. Exactement le défaut que le pli
//  avait réparé, et seulement du côté de `tt`.
//
//  « Un garde armé sur UNE porte n'est pas armé sur LES portes » (n°340). Le
//  corps est désormais unique — `ausWoerterbuch(d, str)` — et les deux portes
//  l'appellent. Aucune ligne du pli n'a été réécrite : elles sont déplacées.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { tt, ttFor, setActiveLang } from "../../../i18n.js";

const I18N_SRC = fs.readFileSync(path.resolve(process.cwd(), "src/i18n.js"), "utf8");

// Une clef courte, présente dans les cinq langues, qui sert de porteuse aux
// formes composées. On la lit d'abord seule pour prouver qu'elle EST traduite.
const BASE = "Unbekannte Rolle";

describe("① la clef porteuse est bien au dictionnaire — sans quoi ce banc ne mesurerait rien", () => {
  it("elle se traduit, seule, dans les cinq langues", () => {
    for (const l of ["fr", "en", "tr", "pl", "ro"]) {
      const trad = ttFor(l, BASE);
      expect(trad, `${l} : « ${BASE} » doit être au dictionnaire`).not.toBe(BASE);
      expect(trad.length).toBeGreaterThan(0);
    }
  });
});

describe("② ⭐ `ttFor` plie désormais comme `tt` — la MÊME chaîne, les deux portes", () => {
  const COMPOSEES = [
    `${BASE}: controlling`,
    `${BASE} · controlling`,
    `${BASE} — controlling`,
    `${BASE} (3)`,
  ];

  for (const s of COMPOSEES) {
    it(`« ${s} » ne reste plus en allemand pour une langue nommée`, () => {
      for (const l of ["fr", "en", "tr", "pl", "ro"]) {
        const par = ttFor(l, s);
        expect(par, `${l} : la chaîne composée est restée allemande`).not.toBe(s);
        expect(par, "le début traduit est bien celui de la clef porteuse")
          .toContain(ttFor(l, BASE));
      }
    });

    it(`« ${s} » : les deux portes rendent EXACTEMENT la même chose`, () => {
      for (const l of ["de", "fr", "en", "tr", "pl", "ro"]) {
        setActiveLang(l);
        expect(tt(s), `${l} : deux traducteurs, deux vérités`).toBe(ttFor(l, s));
      }
      setActiveLang("de");
    });
  }

  it("la valeur qui suit le séparateur est gardée quand elle n'est pas au dictionnaire", () => {
    const s = `${BASE}: ein-wort-das-niemand-uebersetzt`;
    expect(ttFor("fr", s)).toBe(`${ttFor("fr", BASE)}: ein-wort-das-niemand-uebersetzt`);
  });
});

describe("③ ce que la réparation ne devait PAS changer", () => {
  it("l'allemand et une langue inconnue rendent la chaîne telle quelle", () => {
    expect(ttFor("de", `${BASE}: x`)).toBe(`${BASE}: x`);
    expect(ttFor("xx", `${BASE}: x`)).toBe(`${BASE}: x`);
    expect(ttFor(null, `${BASE}: x`)).toBe(`${BASE}: x`);
    expect(ttFor("", `${BASE}: x`)).toBe(`${BASE}: x`);
  });

  it("une entrée vide ou nulle traverse sans être transformée, et garde son TYPE", () => {
    for (const rien of ["", null, undefined, 0, false]) {
      expect(ttFor("fr", rien), String(rien)).toBe(rien);
      setActiveLang("fr");
    }
    setActiveLang("de");
  });

  it("une clef qui porte elle-même « : » n'est JAMAIS coupée — elle est trouvée entière", () => {
    // Règle écrite dans le pli du 03.09 : la clef entière est cherchée
    // d'abord. « Kraftstoff: je Tag » est une clef, pas une composition.
    const entiere = "Kraftstoff: je Tag";
    const fr = ttFor("fr", entiere);
    expect(fr, "elle est au dictionnaire telle quelle").not.toBe(entiere);
    expect(fr, "et surtout : pas un recollage morceau par morceau")
      .not.toContain(": je Tag");
  });

  it("une chaîne sans séparateur ni clef retombe sur elle-même", () => {
    const inconnue = "Diese Zeichenkette steht in keinem Woerterbuch 947";
    for (const l of ["fr", "en", "tr", "pl", "ro"]) expect(ttFor(l, inconnue)).toBe(inconnue);
  });
});

describe("④ CHAÎNE — le corps du pli est UNIQUE dans la source livrée", () => {
  it("⭐ `ausWoerterbuch` existe, et les deux portes l'appellent", () => {
    expect(I18N_SRC).toContain("function ausWoerterbuch(d,str){");
    expect(I18N_SRC).toContain("const d=I18N[lang];if(!d)return str;return ausWoerterbuch(d,str);}");
    expect(I18N_SRC).toContain("const d=I18N[LANG];if(!d)return str;\n  return ausWoerterbuch(d,str);}");
  });

  it("⭐ la boucle des séparateurs n'est écrite QU'UNE fois", () => {
    // Deux copies divergeraient au premier correctif : c'est le défaut même.
    expect((I18N_SRC.match(/for\(const sep of \[" · "," — "," – ",": "\]\)/g) || []).length).toBe(1);
  });

  it("⭐ l'ancien `ttFor` à recherche exacte a disparu", () => {
    expect(I18N_SRC).not.toContain('return (d&&d[String(str)]!=null)?d[String(str)]:str;');
  });
});
