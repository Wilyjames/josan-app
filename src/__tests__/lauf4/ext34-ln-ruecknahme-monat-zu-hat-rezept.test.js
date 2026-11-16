// ============================================================
//  EXT-34 (28.10.2026, 3.5.5) · JOUBAR 4432 → 4434+ : DEUX GESTES SANS RECETTE.
//
//  Depuis L-B1-rück (3.5.4), les Rücknahme-Türen LN du mois clos passent
//  « ok, vermerkt nachAbschluss ». Avant, le geste attendu était un refus,
//  que le juge laisse passer sans pas d'écran ; maintenant le geste est joué
//  et le juge exige un gabarit. akzeptanzZuruecknehmen et boxZuordnungAufheben
//  n'en avaient pas : « aucune recette d'écran ». Ce banc est rouge sans les
//  deux gabarits, et il fige l'objet : le chemin valide « ok » du mois clos.
// ============================================================
import { describe, it, expect } from "vitest";
import { liesDrehbuch, DREHBUCH_DIR } from "../../../scripts/v10/lauf4/geste-schema.mjs";
import { pruefeGesteAmSchirm, inventarLesen } from "../../../scripts/v10/lauf4/ecran/pruefen.mjs";
import { katalogLesen } from "../../../scripts/v10/lauf4/ecran/rezepte.mjs";

const TOREN = ["lnManagementRepository.akzeptanzZuruecknehmen", "lnManagementRepository.boxZuordnungAufheben"];

describe("EXT-34 · les Rücknahme-Türen LN im geschlossenen Monat sind spielbar", () => {
  const { gesten } = liesDrehbuch(DREHBUCH_DIR);
  const inventar = inventarLesen();
  const katalog = katalogLesen().rezepte;
  for (const tor of TOREN) {
    it(`${tor} : le geste « monat-zu » (ok, nachAbschluss) a sa recette`, () => {
      const g = gesten.filter((x) => x.tor === tor && /monat-zu/.test(x.id));
      expect(g.length, "le geste du mois clos existe").toBeGreaterThanOrEqual(1);
      expect(JSON.stringify(g[0].erwartet), "c'est bien le chemin valide, pas un refus").toContain('"ergebnis":"ok"');
      expect(pruefeGesteAmSchirm(g[0], { inventar, katalog })).toEqual([]);
    });
  }
});
