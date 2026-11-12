// ROUGE VOULU : la loupe (« Suche in der ganzen App ») répond « Nichts gefunden. » à « Papierkorb » pour la
// Verwaltung, qui a pourtant le droit de le lire (darfPapierkorbLesen) : le Papierkorb de TOUTES les
// suppressions (Ausgangsdokumente, LN, Anträge, Wochenplan, Projekte…) vit au bas de Personal › Dokumente &
// Befähigungen (VerwaltungBereich.jsx:3111), sans entrée de menu, et la loupe ne connaît que les écrans du
// menu (`schirme`, App.jsx:5603). Quelqu'un qui cherche une pièce supprimée ne trouve pas où la reprendre.
// Recommandation la plus prudente (aucun droit touché, aucun écran déplacé) — à verdir par la correction
// dans src/legacy/App.jsx:5603, ligne remplacée une pour une :
//   schirme={[...NAV.flatMap(([grp,items])=>items.map(([id,lbl])=>({view:id,label:lbl,gruppe:grp}))),
//     ...(darfPapierkorbLesen(drole)&&allow.includes("dokumente")?[{view:"dokumente",label:"Papierkorb (gelöschte Einträge)",gruppe:"PERSONAL"}]:[])]}
// + `import { darfPapierkorbLesen } from "../modules/papierkorb/logic.js"` posé sur une ligne d'import
// existante (aucune ligne ajoutée). Un profil qui ne lit pas le Papierkorb ne voit pas l'entrée.
//
// PARCOURS 050 (Verwaltung, téléphone 390×844, 11.11.2026), monde de banc local : loupe › « Papierkorb »
// → « Nichts gefunden. Josan fragen : Papierkorb → ».
//
// Le banc exécute la VRAIE expression `schirme` lue dans App.jsx, puis le vrai moteur `sucheAlles`.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { sucheAlles } from "../../lib/globalSuche.js";
import { darfPapierkorbLesen } from "../../modules/papierkorb/logic.js";
import { menueZentrale, zentraleVon } from "../../modules/gemeinsam/zentralen.js";

const APP = readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const a = APP.indexOf("schirme={", APP.indexOf("{sucheOpen&&<GlobalSearch")) + "schirme=".length;
let tiefe = 0, b = a;
for (; b < APP.length; b++) { if (APP[b] === "{") tiefe++; else if (APP[b] === "}" && --tiefe === 0) break; }
const AUSDRUCK = APP.slice(a + 1, b);
// u-app1-h (32m, RÉÉCRITURE D'ENTRÉE DÉCLARÉE) : la loupe passe aussi `papierkorbLesbar` (prop de <GlobalSearch> dans
// App.jsx, lue ici dans la VRAIE balise) ; le banc la transmet à sucheAlles comme le fait la loupe. Assertions inchangées.
const LESBAR = /<GlobalSearch papierkorbLesbar=\{([^}]*\))\}/.exec(APP.slice(APP.indexOf("{sucheOpen&&<GlobalSearch")))[1];

// Le menu de la Verwaltung tel que l'écran le montre (Ressorts), sans Papierkorb.
const NAV = [["PERSONAL", [["dokumente", "Personal"], ["schulungen", "Schulungen"]]], ["VERWALTUNG", [["stamm", "Verwaltung & System"]]],
  ["PROTOKOLL", [["dokumentation", "Protokoll & Archiv"]]], ["TEAM", [["konto", "Mein Konto"]]]];
const allow = ["dokumente", "schulungen", "stamm", "dokumentation", "konto"];
const treffer = (drole) => {
  const schirme = new Function("NAV", "drole", "allow", "darfPapierkorbLesen", "menueZentrale", "zentraleVon", "return " + AUSDRUCK + ";")(NAV, drole, allow, darfPapierkorbLesen, menueZentrale, zentraleVon);   // fonte 33 : la ligne schirme lit aussi le titre de la Zentrale (lot C) — union des deux entrées, assertions inchangées
  const papierkorbLesbar = new Function("drole", "darfPapierkorbLesen", "return " + LESBAR + ";")(drole, darfPapierkorbLesen);
  return sucheAlles("papierkorb", { schirme, allow, papierkorbLesbar }).filter((r) => r.art === "Bildschirm");
};

describe("PARCOURS 050 · la loupe mène au Papierkorb celui qui a le droit de le lire", () => {
  it("l'expression `schirme` de la loupe est trouvée dans App.jsx", () => {
    expect(AUSDRUCK).toContain("NAV.flatMap");
  });
  it("Verwaltung : « Papierkorb » → l'écran qui le porte (dokumente)", () => {
    expect(darfPapierkorbLesen("verwaltung")).toBe(true);
    expect(treffer("verwaltung").map((r) => r.view)).toContain("dokumente");
  });
  it("témoin : un profil qui ne lit pas le Papierkorb ne reçoit aucune entrée", () => {
    expect(darfPapierkorbLesen("teamleiter")).toBe(false);
    expect(treffer("teamleiter")).toEqual([]);
  });
});
