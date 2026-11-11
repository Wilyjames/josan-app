// REVUE 11.11.2026 · ma-einreichen — trois fautes de MaC2Antrag.jsx confiées par le coordinateur (le lot B l'a refusé).
//  H1 (l. 42) : un montant illisible (« 12,345 », « 1e5 ») recevait « Bitte Betrag angeben. » alors qu'on avait écrit quelque chose.
//  H2 (C2Gespraech) : « Thema » portait l'étoile obligatoire mais un Gespräch sans Thema part (comme dans AntragModal).
//      TRANCHÉ au plus prudent (délégation du 10.11) : on retire l'étoile, on n'ajoute pas de refus — rien n'est retiré à personne.
//  H4 (l. 46-61) : si l'envoi (onSubmit d'App) échoue, le verrou et « busy » restaient posés : bouton grisé pour toujours, plus
//      aucun envoi possible sans fermer la feuille, et la promesse rejetée n'était attrapée par personne.
// Le banc joue le VRAI MaC2Antrag (crochets de React remplacés par un petit moteur qui note chaque mise à jour d'état).
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

let gesetzt = [];
vi.mock("react", async (orig) => {
  const echt = await orig();
  const useState = (v) => [typeof v === "function" ? v() : v, (x) => { gesetzt.push(x); }];
  const useRef = (v) => ({ current: v });
  const useEffect = () => {};
  return { ...echt, default: { ...echt, useState, useRef, useEffect }, useState, useRef, useEffect };
});
const { default: MaC2Antrag } = await import("../MaC2Antrag.jsx");
const { C2Gespraech } = await import("../MaC2Einreichen.jsx");

const formulaire = (werte) => ({ querySelector: (sel) => (sel === "#wf-file" ? { files: [] } : (sel.slice(1) in werte ? { value: werte[sel.slice(1)] } : null)) });
function montieren(typ, onSubmit) { return MaC2Antrag({ typ, onClose: () => {}, onSubmit }).props.children.props.onSenden; }
const texte = () => gesetzt.filter((x) => typeof x === "string" && x);
beforeEach(() => { gesetzt = []; });

describe("H1 · un montant illisible est dit illisible", () => {
  it("« 12,345 », « 1e5 », « abc » → « Bitte Betrag als Zahl angeben … », rien n'est envoyé", async () => {
    for (const ein of ["12,345", "1e5", "abc"]) {
      gesetzt = [];
      const onSubmit = vi.fn();
      await montieren("vorschuss", onSubmit)(formulaire({ "wf-betrag": ein }));
      expect(onSubmit, ein).not.toHaveBeenCalled();
      expect(texte(), ein).toEqual(["Bitte Betrag als Zahl angeben, z. B. 300 oder 300,50."]);
      expect(gesetzt).toContainEqual(["wf-betrag"]);
    }
  });
  it("champ vide (ou espaces) → toujours « Bitte Betrag angeben. »", async () => {
    for (const ein of ["", "   "]) {
      gesetzt = [];
      await montieren("vorschuss", vi.fn())(formulaire({ "wf-betrag": ein }));
      expect(texte()).toEqual(["Bitte Betrag angeben."]);
    }
  });
});

describe("H2 · « Thema » n'est plus annoncé obligatoire, et le Gespräch sans Thema part toujours", () => {
  it("le champ Thema dit « (optional) », sans étoile ni aria-required", () => {
    const h = renderToStaticMarkup(<C2Gespraech />);
    const feld = h.slice(h.indexOf('<div class="mx-fld">'), h.indexOf("</textarea>"));
    expect(feld).toContain("Thema (optional)");
    expect(feld).not.toContain("<i>*</i>");
    expect(feld).not.toContain("aria-required");
    expect(feld).toContain('aria-label="Thema (optional)"');
  });
  it("Thema vide → envoyé avec le libellé « Mitarbeitergespräch » (rien n'est retiré) ; Thema écrit → envoyé tel quel", async () => {
    const onSubmit = vi.fn(async () => {});
    await montieren("gespraech", onSubmit)(formulaire({ "wf-thema": "" }));
    await montieren("gespraech", onSubmit)(formulaire({ "wf-thema": "Weiterbildung" }));
    expect(onSubmit.mock.calls.map((c) => c[1].detail)).toEqual(["Mitarbeitergespräch", "Weiterbildung"]);
  });
});

describe("H4 · un envoi qui échoue rend la main", () => {
  it("onSubmit rejette → message affiché, busy retombe, et le second essai part vraiment", async () => {
    let n = 0;
    const onSubmit = vi.fn(async () => { n++; if (n === 1) throw new Error("Netzwerkfehler"); });
    const senden = montieren("sonstige", onSubmit);
    await expect(senden(formulaire({ "wf-anl": "Hose 52" }))).resolves.toBeUndefined();   // avant : promesse rejetée, non attrapée
    expect(texte()).toContain("Netzwerkfehler");
    expect(gesetzt.filter((x) => typeof x === "boolean")).toEqual([true, false]);       // avant : [true] — bouton grisé pour toujours
    await senden(formulaire({ "wf-anl": "Hose 52" }));
    expect(onSubmit).toHaveBeenCalledTimes(2);                                          // avant : 1 — le verrou restait posé
  });
  it("erreur sans message → texte de repli allemand", async () => {
    await montieren("sonstige", vi.fn(async () => { throw {}; }))(formulaire({ "wf-anl": "x" }));
    expect(texte()).toContain("Senden fehlgeschlagen. Bitte erneut versuchen.");
  });
  it("envoi réussi : un seul appel, verrou relâché, aucun message", async () => {
    const onSubmit = vi.fn(async () => {});
    await montieren("sonstige", onSubmit)(formulaire({ "wf-anl": "x" }));
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(texte()).toEqual([]);
    expect(gesetzt.filter((x) => typeof x === "boolean")).toEqual([true, false]);
  });
});
