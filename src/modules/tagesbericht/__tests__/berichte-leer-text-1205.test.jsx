// ============================================================
//  M40-NZ (05.12, demande M3) — l'état vide de « Berichte » (PersonLeser, aucune personne choisie) dit la vérité à TOUS les rôles :
//  le rapport d'autrui ne s'écrit pas ici ; les Rückmeldungen (clé tagesbericht:dialog) sont SOUS le rapport, sans promettre à
//  personne le droit d'y répondre. Texte seul : aucune logique de droit, aucune requête, aucune prop de rôle.
//  ROUGE avant (« … erscheint hier, nur zum Lesen. »), vert après.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import PersonLeser from "../components/PersonLeser.jsx";

const PERS = [{ profil_id: "p-ida", email: "ida@example.test", funktionen: [{ funktion_id: "f" }] }];
const karte = (k) => schalterLeserSetzen(k === undefined ? null : () => k);
afterEach(() => karte(undefined));
const leer = (k) => {
  karte(k);
  const h = renderToStaticMarkup(<PersonLeser profil={null} personen={PERS} namen={{}} onWahl={() => {}} />);
  const m = /<p class="tb-lz-leer-text">([^<]*)<\/p>/.exec(h);
  return m ? m[1] : null;
};
const MIT_DIALOG = "Links eine Person wählen — ihr Bericht erscheint hier. Schreiben kann ihn nur die Person selbst; Rückmeldungen stehen unter dem Bericht.";
const OHNE_DIALOG = "Links eine Person wählen — ihr Bericht erscheint hier. Schreiben kann ihn nur die Person selbst.";

describe("Berichte · état vide : un texte vrai pour tous les rôles", () => {
  it("clé tagesbericht:dialog AN : le rapport s'écrit par la personne seule, les Rückmeldungen sont sous le rapport", () => {
    expect(leer({ "tagesbericht:modul": "an", "tagesbericht:design": "an", "tagesbericht:dialog": "an" })).toBe(MIT_DIALOG);
  });
  it("clé tagesbericht:dialog AUS : aucune mention des Rückmeldungen (elles n'existent pas)", () => {
    expect(leer({ "tagesbericht:modul": "an", "tagesbericht:design": "an" })).toBe(OHNE_DIALOG);
    expect(leer({ "tagesbericht:modul": "an" })).toBe(null);   // sans la clé design : pas d'état vide (la mise en page d'hier, inchangée)
  });
  it("plus de « nur zum Lesen » ; aucun droit promis (« schreiben Sie », « können Sie antworten ») ; ni « Sie » ni « Wähle »", () => {
    for (const t of [MIT_DIALOG, OHNE_DIALOG]) {
      expect(t).not.toMatch(/nur zum Lesen/i);
      expect(t).not.toMatch(/\bSie\b|Wähle|antworten|Rückmeldung schreiben/);
    }
  });
  it("le composant ne lit aucun rôle : PersonLeser n'a pas de prop de rôle et ne fait aucune requête pour ce texte", async () => {
    const fs = await import("node:fs");
    const src = fs.readFileSync("src/modules/tagesbericht/components/PersonLeser.jsx", "utf8");
    const sig = /export default function PersonLeser\(\{([^}]*)\}/.exec(src)[1];
    expect(sig).not.toMatch(/rolle|drole|darf|admin/i);
    const block = src.slice(src.indexOf("const LEER_TEXT"), src.indexOf("});", src.indexOf("const LEER_TEXT")));
    expect(block).not.toMatch(/rpc|fetch|repo|await/);
  });
});
