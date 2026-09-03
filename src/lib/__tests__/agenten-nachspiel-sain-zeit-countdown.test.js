// ============================================================
//  03.09.2026 — NACHSPIEL DES « SAINS » (ZEIT · anzeige-der-zeit).
//
//  LE CAS REJOUÉ. Le 03.09, un agent a trouvé, en relisant sa propre
//  réparation, que `fmtCountdown` (src/lib/format.js l.215) termine sa table
//  des six langues par `}[l]||null;` et déréférence ensuite `w.ds` / `w.h` /
//  `w.m` SANS garde : une langue inconnue ferait LEVER une TypeError sur la
//  carte « nächste Schicht » — l'écran d'un homme qui part travailler. Il l'a
//  classé SAIN avec ce motif : « aucune source de l'app ne produit une
//  septième langue — LANGS (i18n.js l.7) est la seule source du sélecteur ».
//  Le verdict a été rendu en LISANT. Wilfrid ne l'accepte plus.
//
//  CE BANC LE REJOUE PAR LA PORTE RÉELLE. `setActiveLang` est le point de
//  passage UNIQUE de la langue — l'en-tête du n°348 le dit et le vérifie :
//  « les trois appelants (AuthGate ×2, App l.996) passent tous par ici ».
//  On lui donne donc ce que ses appelants peuvent réellement lui donner, et on
//  appelle ensuite `fmtCountdown` pour de bon, sur les valeurs que la maison
//  produit (woche.js garde une Schicht SIX HEURES après son début : la durée
//  passée à `fmtCountdown` est SIGNÉE).
//
//  CE QUE LE REJEU A CORRIGÉ DANS LE MOTIF (le verdict, lui, tient) : il est
//  FAUX qu'aucune source ne produise une septième langue. `src/lib/excel.js`
//  l.29 écrit `sprache: clean(cellV(sd,"U"+r)).toLowerCase() || "de"` — la
//  cellule U de la feuille Stammdaten, telle quelle, sans liste fermée ; et
//  `legacy/App.jsx` l.1171 passe ce champ à `setActiveLang`. Un fichier Excel
//  portant « es », « de-CH » ou « Deutsch » met donc bel et bien un code
//  inconnu dans LANG. Ce qui sauve l'écran n'est pas l'absence de producteur :
//  c'est le repli de `activeLocale()` (`LOCALES[LANG]||LOCALES.de`), qui ne
//  peut rendre que six étiquettes dont les préfixes sont exactement les six
//  clefs de la table. VERDICT : SAIN — mais tenu par une garde, pas par un
//  vide. Le banc reste comme garde-fou : le jour où une septième langue entre
//  dans LOCALES sans entrer dans la table de `fmtCountdown`, ça rougit ICI, et
//  pas sur le téléphone d'un Mitarbeiter.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { fmtCountdown } from "../format.js";
import { setActiveLang, activeLocale, LANGS, tt } from "../../i18n.js";

const MIN = 60000, STD = 3600000, TAG = 86400000;

afterEach(() => { setActiveLang("de"); });

// Ce qu'un fichier Excel peut réellement déposer dans la colonne U, et donc
// dans `ma.sprache`, et donc dans `setActiveLang` : rien ne le filtre.
const AUS_EXCEL = ["es", "it", "de-ch", "deutsch", "rumänisch", "x", "1", "  "];

describe("ZEIT · rejeu FONCTIONNEL — une septième langue casse-t-elle le décompte ?", () => {
  it("les six langues du sélecteur rendent toutes un décompte lisible", () => {
    for (const [code] of LANGS) {
      setActiveLang(code);
      for (const ms of [3 * MIN, 90 * MIN, 5 * STD, 2 * TAG + 3 * STD,
        -20 * MIN, -3 * STD, -2 * TAG]) {
        const s = fmtCountdown(ms);
        expect(typeof s, `${code} / ${ms}`).toBe("string");
        expect(s.trim().length, `${code} / ${ms} : le texte n'est pas vide`)
          .toBeGreaterThan(0);
        expect(s, `${code} / ${ms} : jamais un moins collé au mot « in »`)
          .not.toMatch(/-\d/);
      }
    }
  });

  // LE REJEU PROPREMENT DIT — la porte réelle, nourrie de ce que la porte
  // réelle d'AVANT (l'import Excel) peut lui donner.
  it("SAIN — une langue INCONNUE passée par `setActiveLang` ne fait pas lever le décompte", () => {
    for (const mauvaise of AUS_EXCEL) {
      setActiveLang(mauvaise);
      // le repli d'`activeLocale` : la porte ne rend jamais autre chose que
      // l'une des six étiquettes — c'est LUI la garde, pas l'absence de source
      expect(activeLocale(), `« ${mauvaise} » retombe sur une étiquette connue`)
        .toBe("de-DE");
      for (const ms of [7 * MIN, 4 * STD, 3 * TAG, -45 * MIN, -5 * TAG]) {
        expect(() => fmtCountdown(ms), `« ${mauvaise} » / ${ms} : aucune TypeError`)
          .not.toThrow();
        expect(fmtCountdown(ms).trim().length).toBeGreaterThan(0);
      }
      // et le traducteur ne tombe pas non plus sur un dictionnaire absent
      expect(() => tt("Wochenplan bestätigen")).not.toThrow();
    }
  });

  it("SAIN — `setActiveLang(null)` et `setActiveLang(undefined)` retombent sur l'allemand", () => {
    for (const rien of [null, undefined, ""]) {
      setActiveLang(rien);
      expect(activeLocale()).toBe("de-DE");
      expect(fmtCountdown(90 * MIN)).toBe("in 1 Std 30 Min");
    }
  });

  // LE GARDE-FOU QUI COMPTE POUR DEMAIN : la table de `fmtCountdown` doit
  // couvrir TOUT ce que `activeLocale()` peut rendre. On ne le lit pas dans la
  // source — on le MESURE en faisant passer chaque langue du sélecteur par la
  // porte et en vérifiant que le décompte parle bien SA langue.
  it("chaque langue du sélecteur a bien sa propre table dans le décompte", () => {
    const rendus = new Map();
    for (const [code] of LANGS) {
      setActiveLang(code);
      rendus.set(code, fmtCountdown(2 * TAG + 4 * STD));
    }
    expect(rendus.size).toBe(6);
    // six langues, six textes distincts : aucune ne retombe muettement sur une
    // autre (ce qui serait le symptôme d'une clef manquante avalée par un repli)
    expect(new Set(rendus.values()).size,
      "six langues, six décomptes : aucune n'emprunte la table d'une autre").toBe(6);
    expect(rendus.get("de")).toContain("Tagen");
    expect(rendus.get("fr")).toContain("jours");
    expect(rendus.get("en")).toContain("days");
    expect(rendus.get("pl")).toContain("dni");
    expect(rendus.get("ro")).toContain("zile");
    expect(rendus.get("tr")).toContain("gün");
  });

  // Le turc n'a pas de préposition : son marqueur du passé se place APRÈS.
  // C'est le seul cas où la branche `w.i ? … : …` change de forme — et c'est
  // exactement la branche qui déréférence `w` sans garde.
  it("SAIN — le cas turc, celui qui déréférence le plus, tient dans les deux sens", () => {
    setActiveLang("tr");
    expect(fmtCountdown(90 * MIN)).toBe("1 sa 30 dk");
    expect(fmtCountdown(-90 * MIN)).toBe("1 sa 30 dk önce");
  });
});
