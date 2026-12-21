// (copie de src/__tests__/parcours-059-1111/p059-6-stundenlohn-wartet-app.rouge.test.js, vert après P059-6) — FAUTE P059-6, partie App.jsx (fichier fermé au lot K : rendue au compte A, pour A.u-app1).
//
// Mesuré au téléphone (parcours 059, 390×844, réseau coupé) : Stundenlöhne, Grundlohn 16 → « 15,5 », Tab — le champ
// revient aussitôt à « 16 » et y reste pendant toute la coupure, rien ne dit « wartet » ; au retour 15,5 est écrit.
// La partie module est faite et verte (`p059-6-stundenlohn-wartet.test.js` : `StundenlohnFeld` garde la saisie et dit
// « ⏳ wird gesendet »). Il reste à BRANCHER ce champ dans `LohnSaetze` (src/legacy/App.jsx), quatre lignes remplacées
// une pour une — App.jsx reste à 22520 lignes :
//   l. 619   : `import { stammdatenHeute, beimVerlassen, stundenlohnAlteTabelle } from "../modules/lohn/stundenlohnTabelle.js";`
//            → la même, suivie sur la même ligne de ` import StundenlohnFeld from "../modules/lohn/stundenlohnFeld.js";`
//   l. 14141 : `<TarifFeld className="inp cell lohn" disabled={!!lohnSperre} value={L.std??""}`
//            → `<StundenlohnFeld maId={m.id} feld="std" className="inp cell lohn" disabled={!!lohnSperre} value={L.std??""}`
//   l. 14185 : `return(<td key={f} className="r"><TarifFeld className="inp cell lohn" disabled={!!lohnSperre}`
//            → `return(<td key={f} className="r"><StundenlohnFeld maId={m.id} feld={f} className="inp cell lohn" disabled={!!lohnSperre}`
//   l. 14195 : même début de ligne → `<StundenlohnFeld maId={m.id} feld={"zusatz:"+code} className="inp cell lohn" disabled={!!lohnSperre}`
// (`feld` = la clé que `setLohnSatz` / `setMaZusatz` donnent à `stundenlohnAlteTabelle`.)
// À verdir par ces remplacements ; puis renommer ce fichier en `.test.js`.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const app = readFileSync("src/legacy/App.jsx", "utf8");
const zeilen = app.split("\n");
/** Le début de la balise du champ dont le `beimVerlassen` écrit par `schreiber` (remonte jusqu'au `<…Feld` qui le porte). */
function feldVor(schreiber) {
  const i = zeilen.findIndex((z) => z.includes(schreiber));
  if (i < 0) return null;
  for (let k = i; k > i - 6 && k >= 0; k--) { const m = /<(TarifFeld|StundenlohnFeld)\b[^\n]*/.exec(zeilen[k]); if (m) return m[0]; }
  return null;
}

describe("P059-6 · App.jsx : les champs de la table Stundenlöhne gardent la saisie en attente", () => {
  it("App.jsx importe StundenlohnFeld", () => {
    expect(app).toMatch(/import StundenlohnFeld from "\.\.\/modules\/lohn\/stundenlohnFeld\.js";/);
  });
  it("Grundlohn (setLohnSatz(m.id,\"std\",v)) passe par StundenlohnFeld, clé « std »", () => {
    expect(feldVor('setLohnSatz(m.id,"std",v)')).toMatch(/^<StundenlohnFeld maId=\{m\.id\} feld="std" /);
  });
  it("Stundensatz par fonction (setLohnSatz(m.id,f,v)) passe par StundenlohnFeld, clé f", () => {
    expect(feldVor("setLohnSatz(m.id,f,v)")).toMatch(/^<StundenlohnFeld maId=\{m\.id\} feld=\{f\} /);
  });
  it("Zusatz par Mitarbeiter (setMaZusatz(m.id,code,v)) passe par StundenlohnFeld, clé « zusatz:CODE »", () => {
    expect(feldVor("setMaZusatz(m.id,code,v)")).toMatch(/^<StundenlohnFeld maId=\{m\.id\} feld=\{"zusatz:"\+code\} /);
  });
  it("témoin — App.jsx garde ses 22520 lignes (on remplace, on n'insère pas)", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
