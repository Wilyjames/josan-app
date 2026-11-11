// AUDIT 11.11.2026 · domaine ma-einreichen — trois fautes vues à l'écran (360 px, Chromium) et corrigées :
//  A1 · pièce jointe : après le choix d'une photo RIEN ne changeait (« AU fotografieren » restait, pas de nom, pas de retrait) — l'ancien AntragModal
//       montrait le nom et « Datei entfernen ». Le bloc passe à l'état .ok de la palette, montre le nom, offre la croix.
//  A2 · Échap ne fermait ni la feuille ni les formulaires (AntragModal le fait : recette APRÈS-A 2c).
//  A3 · cinq champs et cinq dialogues sans nom accessible ; le refus (#wferr) n'était pas annoncé (role="alert").
// Sans DOM dans ce dépôt : les gestes sont jugés par leurs fonctions (faux événements), les états par le rendu serveur.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { C2Menu, C2Krank, C2Sonst, C2Gespraech, C2Vorschuss } from "../MaC2Einreichen.jsx";
import { C2ProblemWahl } from "../MaC2ProblemWahl.jsx";
import { escapeAktion, dateiName, dateiLeeren } from "../c2Tasten.js";

const MIT_DATEI = [[C2Krank, "AU fotografieren"], [C2Sonst, "Datei anhängen"], [C2Vorschuss, "Dokument anhängen"]];
const block = (h) => h.slice(h.indexOf('id="wf-file-l"') - 60, h.indexOf("</label>", h.indexOf('id="wf-file-l"')));

describe("A1 · la pièce jointe choisie se voit et se retire", () => {
  it("dateiName : le nom du fichier reçu ; choix annulé → vide", () => {
    expect(dateiName({ target: { files: [{ name: "AU-Nov.jpg" }] } })).toBe("AU-Nov.jpg");
    expect(dateiName({ target: { files: [] } })).toBe("");
    expect(dateiName({ target: {} })).toBe("");
    expect(dateiName({ target: { files: [{ name: "" }] } })).toBe("Datei");   // un fichier sans nom reste un fichier joint
  });
  it("dateiLeeren : vide le champ fichier de SON bloc, ne rouvre pas le sélecteur (preventDefault), rend le nom vide", () => {
    const input = { value: "C:\\fakepath\\AU.jpg" };
    let verhindert = 0;
    const label = { querySelector: (s) => (s === 'input[type="file"]' ? input : null) };
    const e = { preventDefault: () => { verhindert++; }, currentTarget: { closest: (s) => (s === "label" ? label : null) } };
    expect(dateiLeeren(e)).toBe("");
    expect(input.value).toBe("");
    expect(verhindert).toBe(1);
    expect(dateiLeeren({})).toBe("");   // bloc introuvable : pas d'exception
  });
  for (const [Sicht, titel] of MIT_DATEI) {
    it(titel + " : sans fichier l'invitation, avec fichier le nom + état .ok + « Datei entfernen »", () => {
      const leer = block(renderToStaticMarkup(<Sicht />));
      expect(leer).toContain(titel);
      expect(leer).not.toContain("Datei entfernen");
      expect(leer).not.toMatch(/class="mx-file [^"]* ok"/);
      const voll = block(renderToStaticMarkup(<Sicht dateiAnfang="AU 😀 sehr langer Name 2026-11.jpg" />));
      expect(voll).toContain("AU 😀 sehr langer Name 2026-11.jpg");
      expect(voll).not.toContain(titel);                                        // mutant : le titre figé d'avant → ROUGE
      expect(voll).toMatch(/class="mx-file mx-c2-\w+ ok"/);
      expect(voll).toMatch(/<button type="button" class="mx-x" aria-label="Datei entfernen">/);
      expect(voll).toContain("Ausgewählt · antippen zum Ändern");
      expect(voll).toContain('id="wf-file"');                                   // le champ reste dans le bloc (antragWerte le lit)
    });
  }
});

describe("A2 · Échap ferme la feuille (geste « w-sheetx » rendu à l'hôte)", () => {
  it("Escape / Esc → une fermeture ; autre touche ou événement déjà traité → rien", () => {
    const log = [];
    const on = (x) => log.push(x);
    expect(escapeAktion({ key: "Escape" }, on)).toBe(true);
    expect(escapeAktion({ key: "Esc" }, on)).toBe(true);
    expect(escapeAktion({ key: "Enter" }, on)).toBe(false);
    expect(escapeAktion({ key: "Escape", defaultPrevented: true }, on)).toBe(false);
    expect(escapeAktion(null, on)).toBe(false);
    expect(log).toEqual([{ a: "w-sheetx", v: null }, { a: "w-sheetx", v: null }]);
    expect(escapeAktion({ key: "Escape" }, undefined)).toBe(true);   // sans hôte : pas d'exception
  });
});

describe("A3 · chaque dialogue et chaque champ a un nom ; le refus est annoncé", () => {
  const SICHTEN = [[C2Menu, "Anträge &amp; Belege"], [C2Krank, "Krankmeldung (AU)"], [C2Sonst, "Sonstiger Antrag"], [C2Gespraech, "Mitarbeitergespräch"], [C2Vorschuss, "Vorschuss"], [C2ProblemWahl, "Problem melden"]];
  it("les six dialogues portent leur titre en aria-label", () => {
    for (const [S, name] of SICHTEN) expect(renderToStaticMarkup(<S />), name).toContain('role="dialog" aria-modal="true" aria-label="' + name + '"');
  });
  it("aucun champ de saisie sans nom (aria-label, ou <label> qui l'enveloppe)", () => {
    for (const [S, name] of SICHTEN) {
      const h = renderToStaticMarkup(<S />);
      const ohneLabel = h.replace(/<label\b[\s\S]*?<\/label>/g, "");
      const nackt = (ohneLabel.match(/<(?:input|textarea)\b[^>]*>/g) || []).filter((t) => !/aria-label="[^"]+"/.test(t));
      expect(nackt, name).toEqual([]);
    }
    expect(renderToStaticMarkup(<C2Vorschuss />)).toMatch(/<input id="wf-betrag"[^>]*aria-label="Betrag in Euro"[^>]*aria-required="true"/);
    expect(renderToStaticMarkup(<C2Sonst />)).toMatch(/<textarea id="wf-anl"[^>]*aria-label="Dein Anliegen"[^>]*aria-required="true"/);
  });
  it("#wferr : role=alert, caché tant qu'il est vide, lisible dès qu'il porte un refus", () => {
    for (const S of [C2Krank, C2Sonst, C2Gespraech, C2Vorschuss]) {
      expect(renderToStaticMarkup(<S />)).toMatch(/<p class="mx-sd-warn sm" id="wferr" role="alert" hidden=""><\/p>/);
      expect(renderToStaticMarkup(<S fehler="Bitte Betrag angeben." />)).toContain('<p class="mx-sd-warn sm" id="wferr" role="alert">Bitte Betrag angeben.</p>');
    }
  });
});
