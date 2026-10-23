// ============================================================
//  torWache TRADUIT — LE REFUS D'UNE PORTE GARDÉE SE LIT DANS LES 5 LANGUES.
//
//  Trouvaille d'O1 (0c089e25b), pas de la coordination (23.10, 03 h 07,
//  extension écrite de ce lot à src/lib/torwache.js — O2 inactive) : le motif
//  de refus de `torWache` était construit par interpolation (torwache.js:80-81),
//  `tt()` ne l'attrapait pas et `ttSatz` ne dénude que les chiffres — tout
//  refus d'une porte gardée sortait en allemand nu dans les cinq langues,
//  pour les 34 domaines de la matrice.
//
//  LA RÈGLE DE LA MAISON (formulierung.js, règle ③) : « une phrase qui porte
//  un nom n'est pas une clé » — le CADRE se traduit nu (clé de patron, marques
//  `{rolle}`/`{bereich}`), les morceaux variables se posent APRÈS.
//
//  DEUX GARDES À LA FOIS :
//   · en allemand, le texte reste BYTE-IDENTIQUE à l'historique — la chaîne
//     LAUF-4 le cite mot pour mot (kontrollen.mjs:61 `wacheMotif`,
//     kontrollen.test.js:364 fenêtre 77-83 de torwache.js) ;
//   · dans les quatre autres langues, le refus se lit entier, valeurs posées.
// ============================================================
import { describe, it, expect, beforeAll, afterEach } from "vitest";
import AUTO from "../../i18n.auto.js";
import { setActiveLang, uebersetzungenEinmischen } from "../../i18n.js";
import { torWache } from "../torwache.js";
import { setVerlaufAkteur } from "../verlauf.js";

beforeAll(() => { uebersetzungenEinmischen(AUTO); });
afterEach(() => { setActiveLang("de"); setVerlaufAkteur(null); });

const GABARIT = "Keine Berechtigung: Rolle „{rolle}“ darf im Bereich „{bereich}“ nicht schreiben";
/** Le refus mesuré : la Lohnbuchhaltung pousse la porte du Fuhrpark
 *  (FUHRPARK_SCHREIBT = master/chefin/fuhrpark — « lohn » n'y est pas). */
const refus = () => {
  setVerlaufAkteur({ name: "P-TOR", drole: "lohn" });
  return torWache("fuhrpark")("essaiSchreiben");
};

describe("torWache traduit · ① l'allemand reste byte-identique à l'historique (LAUF-4 le cite mot pour mot)", () => {
  it("de : « Keine Berechtigung: Rolle „Lohnbuchhaltung“ darf im Bereich „Fuhrpark“ nicht schreiben »", () => {
    setActiveLang("de");
    expect(refus()).toBe("Keine Berechtigung: Rolle „Lohnbuchhaltung“ darf im Bereich „Fuhrpark“ nicht schreiben");
  });
});

describe("torWache traduit · ② le refus se lit dans les quatre autres langues, valeurs posées après la traduction", () => {
  const ATTENDU = {
    fr: "Pas d'autorisation : le rôle « Lohnbuchhaltung » ne peut pas écrire dans le domaine « Fuhrpark »",
    en: "No permission: role “Lohnbuchhaltung” may not write in the “Fuhrpark” area",
    tr: "Yetki yok: „Lohnbuchhaltung“ rolü „Fuhrpark“ alanında yazamaz",
    pl: "Brak uprawnień: rola „Lohnbuchhaltung” nie może pisać w obszarze „Fuhrpark”",
    ro: "Fără permisiune: rolul „Lohnbuchhaltung” nu poate scrie în zona „Fuhrpark”",
  };
  for (const [lang, text] of Object.entries(ATTENDU)) {
    it(`${lang} : le refus entier, pas d'allemand nu`, () => {
      setActiveLang(lang);
      expect(refus()).toBe(text);
    });
  }
});

describe("torWache traduit · ③ le gabarit vit au dictionnaire avec les MÊMES marques dans les cinq langues", () => {
  it("chaque bloc porte la clé de patron, {rolle} et {bereich} intacts", () => {
    for (const lang of ["fr", "en", "tr", "pl", "ro"]) {
      const t = AUTO[lang][GABARIT];
      expect(t, `${lang} : la clé manque au dictionnaire`).toBeTruthy();
      expect(t, `${lang} : la marque {rolle}`).toContain("{rolle}");
      expect(t, `${lang} : la marque {bereich}`).toContain("{bereich}");
    }
  });
});
