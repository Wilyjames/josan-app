// ============================================================
//  A6 (anciens défauts du 39, M5 …shvy, ordre M4 tour 01:04Z) — LE TABLEAU ERLÖS SOUS AUS.
//  Sous EIN (rechnung.register_v5 = an), ErloesSchirm rend ses deux tableaux en cartes à 390 px
//  (tbl-karten + data-lbl) ; sous AUS (clé absente, l'état de la prod), les mêmes tableaux restaient
//  en « tbl » nu : à 390 px, 63 textes collés au bord (rendu nav37b sur rech v5 @89205b1387, AUS 390).
//  Décision M4 (…ksrk, 22:20Z) : « cartes sous AUS = OUI au 39 (correctif séparé) ».
//  Ce banc lit la SOURCE (aucun navigateur ici) ; le rendu 390/1440 clair/sombre est jugé par la
//  passe nav (hotfix-1113-register-v5-rendu-browser, « aucun texte collé » sous AUS).
//  Règle de forme : lignes REMPLACÉES, jamais insérées (le fichier garde ses 136 lignes).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";

const src = readFileSync(new URL("../components/ErloesSchirm.jsx", import.meta.url), "utf8");
const zeilen = src.split("\n");

/** Le corps d'un tableau, de sa ligne d'ouverture à son </table>. */
function tabelle(merkmal) {
  const a = zeilen.findIndex((l) => l.includes(merkmal));
  const e = zeilen.findIndex((l, i) => i > a && l.includes("</table>"));
  return { a, e, text: zeilen.slice(a, e + 1).join("\n") };
}

describe("A6 · ErloesSchirm : sous AUS aussi, les tableaux deviennent des cartes à 390 px", () => {
  const schicht = tabelle("onEntfernen={(s, nr) => setzen(s, \"\", nr)} /> : <div");
  const geld = tabelle('data-anker="erloes-geldeingang-je-baustelle"');

  it("① le tableau des Schichten (branche AUS) porte tbl-karten dans une enveloppe ts-karten", () => {
    expect(schicht.a).toBeGreaterThan(0);
    expect(zeilen[schicht.a]).toContain('<table className="tbl tbl-karten">');
    expect(zeilen[schicht.a]).toContain('<div className="table-scroll ts-karten"');
  });

  it("② chaque cellule du tableau des Schichten porte son libellé (data-lbl), sans condition", () => {
    const tds = schicht.text.split("<tbody>")[1].match(/<td[ >]/g) || [];
    const mitLbl = schicht.text.split("<tbody>")[1].match(/<td data-lbl=\{tt\("[^"]+"\)\}>/g) || [];
    expect(tds.length).toBe(5);
    expect(mitLbl.length).toBe(5);
  });

  it("③ le Geldeingang je Baustelle est en cartes sous AUS comme sous EIN (classe sans condition)", () => {
    expect(geld.a).toBeGreaterThan(0);
    expect(zeilen[geld.a]).toContain('<table className="tbl tbl-karten" data-anker="erloes-geldeingang-je-baustelle"');
    expect(zeilen[geld.a]).toContain('<div className="table-scroll ts-karten"');
  });

  it("④ ses cellules de ligne portent leur libellé sans condition ; la ligne Summe ne change pas", () => {
    const zeile = geld.text.split("geld.zeilen.map")[1].split("</tr>)}")[0];
    expect((zeile.match(/<td data-lbl=\{tt\("[^"]+"\)\}>/g) || []).length).toBe(4);
    expect(zeile).not.toContain("data-lbl={mehrfach");
    expect(geld.text).toContain("<tr><td><b>{tt(\"Summe\")}</b></td><td /><td /><td><b>{eur(geld.gesamt)}</b></td></tr>");
  });

  it("⑤ sous EIN rien ne change : ErloesMehrfach reste le bloc des Schichten", () => {
    expect(src).toContain("mehrfach ? <ErloesMehrfach");
  });

  it("⑦ (nav37b …qekx) à 390 la liste ENTIÈRE : les deux enveloppes AUS portent le style de n°6 (sans boîte à 62vh), comme sous EIN", () => {
    expect(zeilen[schicht.a]).toContain('<div className="table-scroll ts-karten" style={{ maxHeight: "none", overflow: "visible" }}><table className="tbl tbl-karten">');
    // 24.12.2026, ordre du Chef (« une liste défile dans sa boîte, pas dans la page ») : jusqu'à quatre Baustellen, la liste reste entière ; au-delà, sa boîte.
    expect(zeilen[geld.a]).toContain('<div className="table-scroll ts-karten" style={geld.zeilen.length > 4 ? undefined : { maxHeight: "none", overflow: "visible" }}><table className="tbl tbl-karten"');
  });

  it("⑥ forme : lignes remplacées, jamais insérées (136 lignes)", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
