// ============================================================
//  BUGS-947 · L08 · LE ROUGE DEJA PRESENT SUR LA BASE, ROUTE A CE LOT.
//
//  `src/components/__tests__/band-nennt-was-wartet-n404-suite.test.js`
//  echouait sur origin/bugs947/base, 1 sur 4, cas « ③ apres la sauvegarde ET
//  apres le controle ».
//
//  CE QUI SE PASSAIT. Le cas ③ epinglait la LISTE D'ARGUMENTS d'un appel,
//  point-virgule compris :
//
//    VERW.indexOf("await vw.dokumentSpeichern({ ...form, mitarbeiterId: maId });")
//
//  Le 15.10.2026, la campagne D-IDEM a fait frapper sa clef d'idempotence a
//  cet emetteur (commit 0837d05ce) : la ligne porte desormais
//  `clientRequestId: dokRuf()` en plus. Le litteral ne trouvait donc plus
//  rien, `indexOf` rendait -1, et l'assertion `expect(i).toBeGreaterThan(0)`
//  tombait. Aucune des trois lignes que ce banc garde n'avait bouge.
//
//  CE QUI A ETE TRANCHE, ET POURQUOI. Le banc citait une forme qui n'existe
//  plus : c'est LUI qui se corrige. Mais on n'efface pas une mesure sans
//  prouver que le comportement garde est toujours assure — c'est l'objet de
//  ce banc-ci, qui mesure le FAIT aux DEUX emetteurs, independamment de la
//  forme de leurs arguments. S'il rougit un jour, c'est le comportement qui
//  sera parti, et il faudra le remettre, pas le reformuler.
//
//  NOTE DE PERIMETRE. Le fichier accuse est
//  `src/modules/verwaltung/components/VerwaltungBereich.jsx`, qui n'est PAS
//  dans le perimetre de L08 (dokumentation, datencenter, dateien) — il
//  appartient a la verwaltung. Il n'a RIEN a corriger : ce banc le prouve, et
//  aucune ligne n'y a ete touchee. Le seul fichier modifie est le banc
//  lui-meme, pour ce seul cas.
//
//  PORTE REELLE : la source des deux emetteurs, lue telle quelle.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";

const VERW = fs.readFileSync(
  new URL("../../../modules/verwaltung/components/VerwaltungBereich.jsx", import.meta.url), "utf8");

/** Les deux emetteurs que le cas ③ garde, nommes par leur APPEL. */
const EMETTEURS = [
  ["dokumentSpeichern", "await vw.dokumentSpeichern({ ...form, mitarbeiterId: maId"],
  ["dokumentPruefen", "await vw.dokumentPruefen({ id: d.id, status,"],
];

describe("Rouge de base · la regle de n°410-suite tient toujours aux deux emetteurs", () => {
  it("la regle de la maison est ecrite une seule fois, et cet ecran l'appelle", () => {
    expect(VERW).toContain("const stempelNehmen = () => ausstandStempel(ausstehendeSchreibungen(), AUSSTAND_KEYS)");
    expect(VERW).toContain("neuZurueckgehalten(ausstehendeSchreibungen(), AUSSTAND_KEYS, vorher)");
    expect(VERW).toContain("const AUSSTAND_KEYS = [VERWALTUNG_KEY, PERSONALAKTE_KEY]");
    expect(VERW, "la question posee a l'etat de la file n'est pas revenue")
      .not.toContain("const zurueckgehalten = () => ausstehendeSchreibungen()");
  });

  for (const [nom, appel] of EMETTEURS) {
    it(`${nom} : instantane AVANT, comparaison APRES, refus AVANT le mot de succes`, () => {
      const i = VERW.indexOf(appel);
      expect(i, "l'emetteur existe").toBeGreaterThan(0);

      // ① L'instantane est pris AVANT l'ecriture, sinon il ne compare rien.
      const stempel = VERW.lastIndexOf("const vorher = stempelNehmen();", i);
      expect(stempel, "un instantane precede cet appel").toBeGreaterThan(0);
      // Et il est PROCHE : pas celui d'un autre geste, cent lignes plus haut.
      expect(VERW.slice(stempel, i).split("\n").length,
        "l'instantane appartient bien a ce geste").toBeLessThan(12);

      // ② La comparaison suit l'ecriture, et ③ elle precede le mot de succes.
      const fin = VERW.indexOf('toast && toast("\u2713 "', i);
      const suite = VERW.slice(i, VERW.indexOf("\n", fin));
      const check = suite.indexOf("const wort = zurueckgehalten(vorher);");
      const ok = suite.indexOf('toast && toast("✓ "');
      expect(check, "la comparaison suit l'ecriture").toBeGreaterThan(0);
      expect(ok, "et un mot de succes existe").toBeGreaterThan(0);
      expect(check, "la verification precede le toast de succes").toBeLessThan(ok);

      // ④ Et le refus RETOURNE : sans cela le mot de succes passerait quand meme.
      const refus = suite.indexOf('if (wort) { toast && toast("⛔ " + wort, "err"); return; }');
      expect(refus, "K-0199 : un refus se dit et arrete le geste").toBeGreaterThan(check);
      expect(refus, "et il arrete AVANT le mot de succes").toBeLessThan(ok);
    });
  }

  it("la session morte garde SA phrase, les deux autres motifs prennent la leur", () => {
    expect(VERW).toContain('return e.grund === "sitzung" ? tt(NICHT_GESENDET) : haltGrundSatz(e.grund);');
  });

  it("et le banc d'origine ne depend plus de la liste d'arguments d'un appel", () => {
    const banc = fs.readFileSync(
      new URL("../../../components/__tests__/band-nennt-was-wartet-n404-suite.test.js", import.meta.url), "utf8");
    expect(banc, "le litteral perime est parti")
      .not.toContain("mitarbeiterId: maId });");
    expect(banc, "et l'ancre nomme l'appel, pas ses arguments")
      .toContain('VERW.indexOf("await vw.dokumentSpeichern({ ...form, mitarbeiterId: maId")');
  });
});
