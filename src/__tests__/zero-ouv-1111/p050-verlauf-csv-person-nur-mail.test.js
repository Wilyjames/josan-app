// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : l'export « ⬇ CSV » du Verlauf écrit dans la colonne « Person » l'ADRESSE E-MAIL SEULE
// (« vera.probe@bank.test ») là où l'écran, pour la même ligne, écrit le nom (« Vera Probe ») et l'adresse
// en petit — ordre du propriétaire (modules/verlauf/wer.js, 06.09.2026) : « qui = nom de la personne,
// jamais une adresse e-mail seule ». Le fichier qui SORT de la maison (contrôleur, Geschäftsführung) est
// justement celui qui la montre seule — à verdir par la correction dans
// src/modules/verlauf/components/VerlaufView.jsx:397 (colonne Person de `csvExport`) :
//   [werName(personText(e.akteur)), werMail(personText(e.akteur))].filter(Boolean).join(" · "),
// (werName/werMail sont déjà importés, l. 56 ; un vrai nom passe intact, sans adresse inventée).
//
// PARCOURS 050 (Verwaltung, 11.11.2026), monde de banc local, Verwaltung & System › Stammdaten › Verlauf
// (propre, `read_from.verlauf = "tables"`) › ⬇ CSV → Verlauf_2026-11-11.csv, colonne Person =
// « p-rolle-verwaltung@bank.test » ; l'écran : « P Rolle Verwaltung » + l'adresse en petit.
//
// Le banc exécute la VRAIE fonction de colonnes de csvExport et le vrai `personText` (lus dans
// VerlaufView.jsx : ils vivent dans le composant) avec le vrai constructeur du fichier (csv.js).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { verlaufCsvText } from "../../modules/verlauf/csv.js";
import { werName, werMail, rolleWort } from "../../modules/verlauf/wer.js";

const VUE = readFileSync(new URL("../../modules/verlauf/components/VerlaufView.jsx", import.meta.url), "utf8");
const pa = VUE.indexOf("const personText = (v) => {");
const personTextQuelle = VUE.slice(pa, VUE.indexOf("\n};", pa) + 3);
const sa = VUE.indexOf("verlaufCsvText(gefiltert, (e) => [");
const spaltenQuelle = VUE.slice(VUE.indexOf("(e) => [", sa), VUE.indexOf("], quelle.length)", sa) + 1);

const spalten = new Function("berlinZeit", "dLabel", "aktionLabel", "tt", "DROLE_LABEL", "bezugText", "werName", "werMail", "rolleWort",
  personTextQuelle + "\nreturn " + spaltenQuelle + ";")(
  () => "11.11.2026, 00:31", (d) => d, (a) => a, (s) => s, { verwaltung: "Verwaltung" }, () => "", werName, werMail, rolleWort);

const personSpalte = (akteur) => {
  const text = verlaufCsvText([{ id: "x", ts: "2026-11-10T23:31:00.000Z", domaene: "antraege", aktion: "antrag_genehmigt", akteur, rolle: "verwaltung" }], spalten);
  return text.split("\n")[1].split(";")[3].replace(/^"|"$/g, "");
};

describe("PARCOURS 050 · le CSV du Verlauf nomme la personne, pas sa boîte aux lettres", () => {
  it("les deux morceaux de VerlaufView sont trouvés", () => {
    expect(pa).toBeGreaterThan(0);
    expect(sa).toBeGreaterThan(0);
  });
  it("akteur = adresse seule → la colonne Person porte le nom (l'adresse peut suivre)", () => {
    const p = personSpalte("vera.probe@bank.test");
    expect(p).not.toBe("vera.probe@bank.test");
    expect(p).toContain("Vera Probe");
  });
  it("témoin : un vrai nom passe intact, sans adresse inventée", () => {
    expect(personSpalte("Vera Probe")).toBe("Vera Probe");
  });
});
