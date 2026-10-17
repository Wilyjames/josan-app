// ============================================================
//  n°479 — LA PASTILLE D'UN COÉQUIPIER N'OUVRAIT PAS TOUJOURS LE FIL, ET NE
//  DISAIT RIEN.
//
//  Trouvé le 12.10.2026 en contrôlant l'héritage du lot K8 (constat VT2609
//  n°30 : « la pastille d'un coéquipier n'ouvre pas toujours le fil et ne dit
//  rien : un `console.warn` puis un retour muet »).
//
//  CE QUI SE PASSAIT. Les deux gestes d'ouverture (le fil du chantier, le fil
//  privé d'un collègue) absorbent bien leur rejet — c'est la réparation du
//  03.09, sans laquelle le rejet d'un RPC partait non capturé depuis un
//  `onClick`. Mais ils le confiaient au JOURNAL TECHNIQUE et rendaient la main
//  en silence : `console.warn` puis `return`. Personne ne lit la console d'un
//  téléphone en chantier. L'homme appuie sur le nom de son collègue, rien ne
//  bouge, il appuie encore — et il finit par croire que son téléphone est
//  cassé, ou que le collègue l'a bloqué.
//
//  LE CORRECTIF ne retire rien : la ligne du journal technique reste, elle
//  sert au dépannage, et le motif voyage dans le `title` parce que ce n'est
//  pas une phrase pour un homme en chantier. Ce qui s'ajoute est la phrase à
//  l'écran, là où le doigt vient d'appuyer, et elle s'effaface à l'essai
//  suivant : un message d'erreur qui survit à sa cause devient un mensonge.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { tt, setActiveLang } from "../../../i18n.js";

const SRC = readFileSync(new URL("../components/MaChatSchichten.jsx", import.meta.url), "utf8");
const PHRASE = "Der Faden konnte nicht geöffnet werden — bitte erneut versuchen.";

describe("n°479 · un fil qui ne s'ouvre pas le dit à l'homme, pas à la console", () => {
  it("① LE DÉFAUT est parti : plus un seul retour muet après un `console.warn`", () => {
    expect(SRC).not.toContain('catch (e) { console.warn("[chat] schichtKonvId", e); return; }');
    expect(SRC).not.toContain('catch (e) { console.warn("[chat] direktOeffnen", e); return; }');
    expect(SRC, "ni le fil introuvable, qui partait sans un mot lui aussi")
      .not.toMatch(/if \(!konvId\) \{ console\.warn\([^)]*\); return; \}/);
    expect(SRC).not.toContain("if (!konvId) return;");
  });

  it("② les deux gestes d'ouverture posent le motif, et le journal technique garde le sien", () => {
    for (const geste of ["schichtKonvId", "direktOeffnen"]) {
      // L'APPEL, pas le mot : le nom du geste se lit aussi dans les
      // commentaires du fichier, et un banc qui mesure un commentaire ne
      // mesure rien.
      const i = SRC.indexOf(`await chatRepository.${geste}(`);
      expect(i, geste).toBeGreaterThan(0);
      // TRAIN 3 wagon 4 (17.10.2026) : la fenêtre de 700 caractères était
      // une largeur figée — une ligne de code intercalée l'aurait rougie
      // sans que personne ne casse la règle. La borne se DÉRIVE du contenu :
      // la règle dit que console et motif vivent dans le MÊME rappel que
      // l'appel, donc la fenêtre court jusqu'à sa fermeture (`}, [`).
      const bloc = SRC.slice(i, SRC.indexOf("}, [", i));
      expect(bloc, `${geste} : la console garde sa ligne`).toContain(`console.warn("[chat] ${geste}"`);
      expect(bloc, `${geste} : et l'écran apprend le motif`).toContain("setOeffnenFehler(");
    }
    // Un fil qui n'existe pas ne s'ouvre pas — et le dit.
    expect(SRC).toContain('setOeffnenFehler("Dieser Faden ist noch nicht angelegt")');
  });

  it("③ le message s'effaface au nouvel essai — il ne survit pas à sa cause", () => {
    for (const geste of ["const oeffneGruppe = useCallback(async (s) => {",
      "const oeffneDirekt = useCallback(async (s, partnerName) => {"]) {
      const i = SRC.indexOf(geste);
      expect(i, geste).toBeGreaterThan(0);
      // TRAIN 3 wagon 4 (17.10.2026) : « 260 caractères » voulait dire « au
      // DÉBUT du rappel ». La vraie loi se dérive : le motif s'efface AVANT
      // que la cause ne rejoue — donc avant le premier `await` du corps.
      const debut = SRC.slice(i, SRC.indexOf("await", i));
      expect(debut, `${geste} n'efface pas l'ancien motif`).toContain('setOeffnenFehler("")');
    }
  });

  it("④ la phrase est RENDUE, avec le motif technique dans le `title`", () => {
    const i = SRC.indexOf('data-anker="ma-chat-oeffnen-fehler"');
    expect(i, "la rangée d'avertissement est rendue").toBeGreaterThan(0);
    const bloc = SRC.slice(SRC.lastIndexOf("{!!oeffnenFehler", i), SRC.indexOf("</div>}", i));
    expect(bloc).toContain("title={oeffnenFehler}");
    expect(bloc).toContain(`tt("${PHRASE}")`);
    expect(bloc, "la phrase à l'écran n'est pas le motif technique").not.toContain("{oeffnenFehler}</div>");
  });

  it("⑤ et elle existe dans les six langues", () => {
    for (const langue of ["de", "fr", "en", "tr", "pl", "ro"]) {
      setActiveLang(langue);
      const mot = tt(PHRASE);
      expect(mot, langue).toBeTruthy();
      if (langue !== "de") expect(mot, langue).not.toBe(PHRASE);
    }
    setActiveLang("de");
  });
});
