// ============================================================
//  BUGS-947 · L02 · S008-2, S009-1, S010-4 (LOW)
//  TROIS PORTES QUI N'AVAIENT PAS LE FILET DE LEUR VOISINE.
//
//  Les trois défauts ont la même forme, et c'est pourquoi ils sont mesurés
//  ensemble : dans chaque fichier, DEUX chemins font le même genre d'acte,
//  l'un est gardé et l'autre non. Le non-gardé n'a l'air de rien jusqu'au
//  jour où il sert.
//
//  S008-2 · `DokumentLeser` — PageUp / PageDown appelaient `setIdx` tout
//  court, là où les boutons passent par `blaettern`, qui remet AUSSI le zoom
//  à AUTO. Une page tournée au clavier s'ouvrait donc au milieu de la feuille
//  précédente, agrandie par le dernier pinçage, alors que la même page
//  tournée au bouton se posait à la largeur de l'écran et en haut. Deux
//  gestes pour le même acte, deux résultats — et le commentaire du fichier
//  promet l'inverse : « une page neuve s'ouvre à la largeur de l'écran, en
//  haut : on la lit depuis son en-tête ».
//
//  S009-1 · `KundenModus` — `anfrage` (demander une correction) avait un
//  `try/finally` SANS `catch`, là où sa voisine `bestaetigen` attrape la
//  panne et la montre telle quelle. Une porte qui JETTE laissait donc le
//  client devant un écran qui rend la main sans un mot : le rejet partait en
//  « unhandled rejection », la demande n'était jamais envoyée, et personne ne
//  le savait.
//
//  S010-4 · `UnterwegsLeiste` — `verwerfenBestaetigen` et `wiederherstellen`
//  n'avaient ni `catch` ni garde de vie, là où leur voisine `uebertragen` a
//  les deux. Et `r.refus` était lu SANS garde : une porte qui ne rend rien du
//  tout levait là, sur la ligne censée AFFICHER l'erreur.
//
//  Ces trois-là se mesurent sur la SOURCE livrée : les trois vivent dans des
//  composants React qui parlent au stockage, au réseau et au DOM, et ce dépôt
//  n'a ni jsdom ni testing-library (c'est écrit en tête de
//  `lib/sessionMeldungen.js`). Ce qui EST mesurable est la symétrie entre les
//  deux chemins voisins — et c'est exactement ce que le défaut a cassé.
// ============================================================
import { describe, it, expect } from "vitest";
import { koerperAb } from "../../_fenster.js"; // TRAIN 3 : la borne d une fenetre se derive
import fs from "node:fs";
import path from "node:path";
import process from "node:process";

const lire = (p) => fs.readFileSync(path.resolve(process.cwd(), p), "utf8");
const LESER = lire("src/components/DokumentLeser.jsx");
const KUNDE = lire("src/components/KundenModus.jsx");
const BAND = lire("src/components/UnterwegsLeiste.jsx");

/** Le corps d'une fonction, de sa déclaration à sa fermeture de même niveau. */
function korpus(src, entete, fin = "\n  };") {
  const i = src.indexOf(entete);
  expect(i, `${entete} introuvable`).toBeGreaterThan(0);
  const j = src.indexOf(fin, i);
  expect(j).toBeGreaterThan(i);
  return src.slice(i, j);
}

// ------------------------------------------------------------
//  S008-2
// ------------------------------------------------------------
describe("S008-2 — le clavier tourne la page comme les boutons", () => {
  const taste = korpus(LESER, "    const taste = (e) => {", "\n    };");

  it("⭐ les deux touches remettent le zoom à AUTO", () => {
    expect((taste.match(/setModus\(LESER_ZOOM\.AUTO\)/g) || []).length,
      "une fois pour PageDown, une fois pour PageUp").toBe(2);
    expect(taste).toContain('e.key === "PageDown"');
    expect(taste).toContain('e.key === "PageUp"');
  });

  it("⭐ plus un seul `setIdx` nu dans le clavier — c'était tout le défaut", () => {
    for (const ligne of taste.split("\n")) {
      const code = ligne.replace(/\/\/.*$/, "");
      if (!code.includes("setIdx(")) continue;
      expect(code, `une touche qui tourne la page sans reposer le zoom : ${ligne.trim()}`)
        .toContain("setModus(LESER_ZOOM.AUTO)");
    }
  });

  it("la règle des boutons, elle, n'a pas bougé — c'est la référence", () => {
    expect(LESER).toContain("const blaettern = (n) => { setIdx(n); setModus(LESER_ZOOM.AUTO); };");
  });

  it("les bornes du clavier sont gardées : jamais hors de la liste", () => {
    // La PROPRIÉTÉ, pas la lettre. Un premier jet de ce banc épinglait les
    // deux expressions mot pour mot, et il a rougi quand la relecture du F23
    // a fait compter le pas depuis la page MONTRÉE plutôt que depuis un `idx`
    // périmé (voir JOSAN-V2-F23.test.js ③). Il avait raison de rougir — mais
    // ce qu'il doit garder est la borne, pas une forme d'écriture.
    expect(taste, "la descente ne dépasse pas la dernière page")
      .toContain("Math.max(0, liste.length - 1)");
    expect(taste, "la montée ne passe pas sous la première").toContain("Math.max(0, ");
    for (const ligne of taste.split("\n")) {
      const code = ligne.replace(/\/\/.*$/, "");
      if (!code.includes("setIdx(")) continue;
      expect(code, `une touche qui part d'un index non borné : ${ligne.trim()}`)
        .toContain("leserSeiteSicher(i, liste.length)");
    }
  });

  it("Échap ferme toujours le lecteur", () => {
    expect(taste).toContain('e.key === "Escape"');
  });
});

// ------------------------------------------------------------
//  S009-1
// ------------------------------------------------------------
describe("S009-1 — la demande de correction dit sa panne, comme sa voisine", () => {
  const anfrage = korpus(KUNDE, "  const anfrage = async (art) => {");
  const bestaetigen = korpus(KUNDE, "  const bestaetigen = async () => {");

  it("⭐ `anfrage` a maintenant un `catch`, et il MONTRE la panne", () => {
    expect(anfrage).toContain("} catch (e) {");
    // T44-I1 (16.11, M6.DIAG) : fehler:klartext_breit enveloppe le motif ; la panne est toujours MONTRÉE, élargie en clair.
    expect(anfrage).toContain("setFehler(klartextBreit(String((e && e.message) || e)));");
  });

  it("⭐ la symétrie avec sa voisine est rétablie — mot pour mot", () => {
    // C'est la mesure qui compte : le défaut était l'ASYMÉTRIE entre deux
    // portes qui font le même genre d'acte dans le même écran.
    const motif = "setFehler(klartextBreit(String((e && e.message) || e)));";
    expect(bestaetigen, "la référence").toContain(motif);
    expect(anfrage, "et désormais l'autre aussi").toContain(motif);
  });

  it("le `finally` qui relâche le verrou est gardé dans les deux", () => {
    expect(anfrage).toContain("} finally { setLaeuft(false); }");
    expect(bestaetigen).toContain("} finally { setLaeuft(false); }");
  });

  it("les deux refus déjà gardés n'ont pas bougé", () => {
    expect(anfrage).toContain("if (!r || r.refus) { setFehler(r && r.refus ? r.refus.text : DOKUMENT_REFUS.ohne_person); return; }");
    expect(anfrage).toContain("if (!text) { setFehler(DOKUMENT_REFUS.ohne_genannten_mangel); return; }");
  });

  it("la garde du double geste est toujours là", () => {
    expect(anfrage).toContain("if (laeuft || !nameDa || typeof onKorrektur !== \"function\") return;");
  });
});

// ------------------------------------------------------------
//  S010-4
// ------------------------------------------------------------
describe("S010-4 — les deux gestes du panier disent leur panne", () => {
  const verwerfen = korpus(BAND, "  const verwerfenBestaetigen = async () => {");
  const wieder = korpus(BAND, "  const wiederherstellen = async (id) => {");
  const uebertragen = korpus(BAND, "  const uebertragen = useCallback(async () => {", "\n  }, [sync, neuLesen]);");

  for (const [nom, corps] of [["verwerfenBestaetigen", verwerfen], ["wiederherstellen", wieder]]) {
    it(`⭐ ${nom} attrape la panne et la montre`, () => {
      expect(corps).toContain("} catch (e) {");
      expect(corps).toContain("if (lebt.current) setFehler(klartextBreit(String((e && e.message) || e)));");
    });

    it(`⭐ ${nom} ne lit plus \`r.refus\` sans garde`, () => {
      expect(corps, "une porte qui ne rend rien levait là, sur la ligne de l'erreur")
        .toContain("if (r?.refus) { setFehler(r.refus.text); return; }");
      expect(corps).not.toMatch(/if \(r\.refus\)/);
    });

    it(`${nom} ne touche plus l'état d'une bande démontée`, () => {
      expect(corps).toContain("if (!lebt.current) return;");
    });

    it(`${nom} garde sa porte d'entrée`, () => {
      expect(corps).toContain("if (!sync");
    });
  }

  it("⭐ la symétrie avec `uebertragen` est rétablie — c'est la référence du fichier", () => {
    expect(uebertragen, "la voisine avait déjà les deux").toContain("} catch (e) {");
    expect(uebertragen).toContain("if (lebt.current) setFehler(klartextBreit(String((e && e.message) || e)));");
  });

  it("le relevé se refait après chaque geste réussi", () => {
    expect(verwerfen).toContain('setVerwerfen(null); setFehler(""); neuLesen();');
    expect(wieder).toContain('setFehler(""); neuLesen();');
  });

  it("plus AUCUN des trois gestes n'est sans filet dans ce fichier", () => {
    // Balayage de famille : le motif, pas la ligne. Toute fonction `async`
    // de la bande qui appelle `sync.` doit porter un `catch`.
    const sansFilet = [];
    for (const m of BAND.matchAll(/^ {2}const (\w+) = (?:async |useCallback\(async )/gm)) {
      const nom = m[1];
      const debut = m.index;
      const suite = koerperAb(BAND, debut);
      if (!/\bsync\.\w+\(/.test(suite)) continue;
      if (!/\} catch \(e\) \{/.test(suite)) sansFilet.push(nom);
    }
    expect(sansFilet, "une porte de la bande qui jette sans rien dire").toEqual([]);
  });
});
