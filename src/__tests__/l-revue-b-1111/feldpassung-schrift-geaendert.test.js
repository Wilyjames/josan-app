// ============================================================
//  l-revue-b (11.11.2026) — APRÈS UN CHANGEMENT DE TAILLE OU DE POLICE, LE
//  PLACEHOLDER RESTAIT MESURÉ AVEC L'ANCIENNE POLICE.
//
//  CE QUE LA PERSONNE VOYAIT. `usePasstPlatzhalter` existe pour qu'un
//  placeholder qui ne tient pas dans son champ soit remplacé par sa forme
//  courte — sinon « Baustelle, Person, Kunde, Nummer, Datei oder KW suchen »
//  se lit « Baustelle, Person, Kunde, Nu » (r363.6 · K1-CSS-AUDIT-2 ②).
//  La mesure est juste au premier affichage. Mais quelqu'un qui AGRANDIT la
//  police (Einstellungen → Schriftgröße, `ui-schrift.js` pose
//  `data-fs-prozent` et `data-schrift` sur <html>) ou qui CHANGE de police
//  gardait l'ancienne mesure : la décision « ça tient » restait prise avec la
//  petite police, et le texte long revenait coupé — exactement le défaut que
//  ce fichier existe pour corriger. Jusqu'au prochain changement de taille de
//  FENÊTRE ou au prochain F5.
//
//  CAUSE. `schriftVon` (PERF 03.11) garde la police LUE par CLASSE de champ,
//  et ne vide ce cache qu'à l'événement `resize` de la fenêtre. Or la police
//  d'un champ ne dépend pas que de sa classe : elle dépend aussi des réglages
//  du poste, qui ne déclenchent aucun `resize`.
//
//  CORRECTION. La clé du cache porte la GÉNÉRATION de police du poste (les
//  attributs de <html> que `ui-schrift.js` et `applyUi` posent). Deux
//  attributs lus par appel, aucune lecture de mise en page, aucun observateur
//  de plus : le gain de PERF 03.11 est gardé (son banc
//  `perf-0311/rendu-divers` — « la police est lue une fois par classe » —
//  reste vert, inchangé).
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";

afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

/** Le poste : une racine <html> avec ses attributs, et une police courante. */
function welt() {
  //  n°54 (11.11.2026) — LE FAUX <html> RÉPOND COMME LE VRAI. Dans le DOM,
  //  `dataset.fsProzent` et `getAttribute("data-fs-prozent")` sont LE MÊME
  //  magasin ; ce faux-ci ne servait que `data-fs` et rendait `null` pour les
  //  deux autres. Depuis que la mécanique lit les trois réglages en attributs
  //  (plus de repli `dataset || {}`, qui gardait un manque impossible), un faux
  //  qui mentirait là-dessus rendrait VERT une mécanique morte. Les attentes
  //  des quatre cas, elles, n'ont pas bougé d'une virgule.
  const wurzel = {
    dataset: {}, _fs: null,
    getAttribute: (n) => {
      if (n === "data-fs") return wurzel._fs || null;
      const k = String(n).replace(/^data-/, "").replace(/-([a-z])/g, (_, c) => c.toUpperCase());
      return k in wurzel.dataset ? String(wurzel.dataset[k]) : null;
    },
  };
  const etat = { fontSize: "14px", schrift: "X" };
  let lectures = 0;
  vi.stubGlobal("document", {
    documentElement: wurzel,
    body: { appendChild() {} }, createElement: () => ({}),
  });
  vi.stubGlobal("getComputedStyle", () => {
    lectures += 1;
    return { paddingLeft: "8px", paddingRight: "8px", font: `${etat.fontSize} ${etat.schrift}`,
      fontSize: etat.fontSize, fontFamily: etat.schrift, fontWeight: "400", fontStyle: "normal", letterSpacing: "normal" };
  });
  // Une lettre vaut la MOITIÉ de la taille de la police : 14px → 7px, 20px → 10px.
  vi.stubGlobal("OffscreenCanvas", class {
    getContext() {
      return { font: "", measureText(t) { const px = parseFloat((this.font.match(/(\d+(?:\.\d+)?)px/) || [])[1] || "14"); return { width: (px / 2) * t.length }; } };
    }
  });
  return { wurzel, etat, lectures: () => lectures };
}

const FELD = { className: "inp cell", tagName: "INPUT", get clientWidth() { throw new Error("pas de layout"); } };
const LANG = "x".repeat(26);   // 26 × 7 = 182 ≤ 184 + 1 : ça tient en 14px

describe("feldPassung · la police du poste change, la mesure suit", () => {
  it("la personne agrandit la police : le placeholder long ne tient plus, et on le sait", async () => {
    const w = welt();
    const { platzhalterPasst } = await import("../../lib/feldPassung.js");
    expect(platzhalterPasst(FELD, LANG, 184), "en 14px, le texte long tient").toBe(true);

    // Einstellungen → Schriftgröße 140 % : `ui-schrift.js` pose les attributs,
    // la police calculée du champ suit. Aucun `resize` de fenêtre.
    w.etat.fontSize = "20px";
    w.wurzel.dataset.fsProzent = "140";

    expect(platzhalterPasst(FELD, LANG, 184), "en 20px, 26 lettres font 260 px : il ne tient plus").toBe(false);
  });

  it("la personne change de police : la mesure suit aussi", async () => {
    const w = welt();
    const { platzhalterPasst } = await import("../../lib/feldPassung.js");
    expect(platzhalterPasst(FELD, LANG, 184)).toBe(true);
    w.etat.fontSize = "22px";
    w.wurzel.dataset.schrift = "gross";
    expect(platzhalterPasst(FELD, LANG, 184)).toBe(false);
  });

  it("témoin — sans changement de réglage, la police est lue UNE fois par classe (le gain de PERF 03.11)", async () => {
    const w = welt();
    const { platzhalterPasst } = await import("../../lib/feldPassung.js");
    for (let i = 0; i < 20; i++) {
      expect(platzhalterPasst(FELD, LANG, 184)).toBe(true);
      expect(platzhalterPasst(FELD, "x".repeat(27), 184)).toBe(false);
    }
    expect(w.lectures(), "champ + ::placeholder, une seule fois").toBe(2);
  });

  it("témoin — revenir au réglage d'avant ne coûte pas une nouvelle lecture", async () => {
    const w = welt();
    const { platzhalterPasst } = await import("../../lib/feldPassung.js");
    platzhalterPasst(FELD, LANG, 184);
    w.etat.fontSize = "20px"; w.wurzel.dataset.fsProzent = "140";
    platzhalterPasst(FELD, LANG, 184);
    const nach = w.lectures();
    w.etat.fontSize = "14px"; delete w.wurzel.dataset.fsProzent;
    expect(platzhalterPasst(FELD, LANG, 184)).toBe(true);
    expect(w.lectures(), "le réglage d'avant est encore en mémoire").toBe(nach);
  });
});
