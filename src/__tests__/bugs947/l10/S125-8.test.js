// ============================================================
//  BUGS-947 / L10 · S125-8 — LE REFUS EFFACAIT LA SAISIE QU'IL REFUSAIT.
//
//  `SchichtDetail.aendern` attrape le refus de la porte et le montre
//  (`setFehler`) — c'est bien. Mais les trois formulaires qui l'appellent
//  vidaient leur champ JUSTE APRES, sans savoir si quelque chose avait ete
//  ecrit : un contact, un Hinweis ou une Bemerkung refuses laissaient un
//  champ vide et un message rouge. L'homme devait retaper ce que l'ecran
//  venait de lui prendre — et sur un Hinweis critique, retaper veut dire
//  reposer la pastille rouge.
//
//  `aendern` rend donc son verdict, et seuls ces trois formulaires le lisent.
//  Le depot n'a ni jsdom ni testing-library : le harnais joue la forme EXACTE
//  des quatre fragments, et les citations ci-dessous verifient que le fichier
//  porte bien cette forme.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kontaktSetzen, hinweisSetzen, bemerkungHinzufuegen } from "../../../modules/einsatzsteuerung/zusatz.js";

const SRC = readFileSync(
  new URL("../../../modules/einsatzsteuerung/components/SchichtDetail.jsx", import.meta.url), "utf8");

// Le harnais : `aendern` tel qu'il est ecrit, et un formulaire qui le lit.
function schirm({ lesen = false, onAendern }) {
  let fehler = "";
  const aendern = (fn) => {
    if (lesen || typeof onAendern !== "function") return false;
    fehler = "";
    try { onAendern(fn()); return true; }
    catch (e) { fehler = (e && e.message) || "Unbekannter Fehler"; return false; }
  };
  let feld = "Bohrmaschine mitbringen";
  const absenden = (zed) => {
    const ok = aendern(() => bemerkungHinzufuegen(zed, {
      id: "b1", text: feld, autor: "Leitung", zeit: "2026-10-16T08:00:00.000Z",
      quelle: "hand", geltung: "schicht",
    }));
    if (ok) feld = "";
    return ok;
  };
  return { absenden, lire: () => ({ feld, fehler }) };
}

describe("S125-8 · un refus garde la saisie", () => {
  it("le refus de la porte laisse le texte dans le champ", () => {
    // La porte REFUSE, comme le fait un mois clos ou un droit manquant.
    const s = schirm({ onAendern: () => { throw new Error("Dieser Monat ist abgeschlossen"); } });
    expect(s.absenden({})).toBe(false);
    expect(s.lire()).toEqual({ feld: "Bohrmaschine mitbringen", fehler: "Dieser Monat ist abgeschlossen" });
  });

  it("un succes vide le champ, comme avant", () => {
    const s = schirm({ onAendern: () => {} });
    expect(s.absenden({})).toBe(true);
    expect(s.lire().feld).toBe("");
  });

  it("en lecture seule, rien ne part et rien n'est efface", () => {
    const s = schirm({ lesen: true, onAendern: () => {} });
    expect(s.absenden({})).toBe(false);
    expect(s.lire().feld).toBe("Bohrmaschine mitbringen");
  });

  it("les portes citees REFUSENT vraiment — le verdict a de quoi etre faux", () => {
    expect(() => kontaktSetzen({}, null, { art: "bauleitung", name: "", tel: "" })).toThrow();
    expect(() => hinweisSetzen({}, { id: "h1", text: "" })).toThrow();
    expect(() => bemerkungHinzufuegen({}, { id: "b1", text: "   " })).toThrow();
  });

  it("le fichier porte bien cette forme : un verdict rendu, trois lectures", () => {
    expect(SRC).toMatch(/const aendern = \(fn\) => \{\s*\n\s*if \(lesen \|\| typeof onAendern !== "function"\) return false;/);
    expect(SRC).toMatch(/try \{ onAendern\(fn\(\)\); return true; \}/);
    expect(SRC).toMatch(/catch \(e\) \{ setFehler\([\s\S]*?\); return false; \}/);
    // Les trois formulaires qui se vident, et eux seuls.
    expect(SRC.match(/if \(ok\) setNeuerKontakt\(/g)).toHaveLength(1);
    expect(SRC.match(/if \(ok\) setNeuerHinweis\(/g)).toHaveLength(1);
    expect(SRC.match(/if \(ok\) setNeueBemerkung\(""\);/g)).toHaveLength(1);
    // Et plus aucun vidage inconditionnel.
    expect(SRC).not.toMatch(/\n\s+setNeuerKontakt\(\{ art: KONTAKT_ARTEN\[0\]/);
    expect(SRC).not.toMatch(/\n\s+setNeueBemerkung\(""\);/);
  });
});
