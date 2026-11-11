// CORR-G3 2 (maB3 n°16) · en lecture seule, « Senden » cherchait l'ancre `mitarbeiter-kraftstoff-beleg` de l'ancien
// écran MeineAnfragen ; la page palette (TankMa, #tk-liste) ne la porte plus → aucun défilement vers la pièce.
// Joué dans un vrai navigateur (Chromium) : la fonction de la maison, telle quelle, sur un vrai DOM.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { chromium } from "playwright";
import { zurAnfrageScrollen } from "../../modules/kraftstoff/tankHeld.js";

let browser, page;
beforeAll(async () => { browser = await chromium.launch(); page = await browser.newPage(); }, 60000);
afterAll(async () => { if (browser) await browser.close(); });

// Rend { ok, ziel } : ce que la fonction a rendu, et l'élément vers lequel elle a défilé.
const spiele = (html, id) => page.evaluate(([h, quelle, anfrageId]) => {
  document.body.innerHTML = h;
  const rufe = [];
  Element.prototype.scrollIntoView = function () { rufe.push(this.id || this.getAttribute("data-anker") || this.getAttribute("data-v")); };
  const fn = new Function("return (" + quelle + ")")();
  const ok = fn(anfrageId);
  return { ok, rufe };
}, [html, zurAnfrageScrollen.toString(), id]);

const PALETTE = '<section id="tk-liste"><button data-a="tkDet" data-v="a1">1</button><button data-a="tkDet" data-v="a2">2</button></section>';

describe("zurAnfrageScrollen : alter Anker, sonst die Karte der Palette-Liste", () => {
  it("Palette-Seite (kein alter Anker) : scrollt zur Karte der Anfrage in #tk-liste", async () => {
    expect(await spiele(PALETTE, "a2")).toEqual({ ok: true, rufe: ["a2"] });
  });
  it("Palette-Seite, Karte der Anfrage nicht gefunden : wenigstens zur Liste #tk-liste", async () => {
    expect(await spiele(PALETTE, "a9")).toEqual({ ok: true, rufe: ["tk-liste"] });
  });
  it("alter Bildschirm : der alte Anker gewinnt weiter", async () => {
    expect(await spiele('<div data-anker="mitarbeiter-kraftstoff-beleg" data-id="a1">x</div>' + PALETTE, "a1"))
      .toEqual({ ok: true, rufe: ["mitarbeiter-kraftstoff-beleg"] });
  });
  it("weder Anker noch Liste : false, kein Wurf ; eine id mit Sonderzeichen bricht den Selektor nicht", async () => {
    expect(await spiele("<p>leer</p>", "a1")).toEqual({ ok: false, rufe: [] });
    expect(await spiele("<p>leer</p>", 'a"]\\1')).toEqual({ ok: false, rufe: [] });
  });
});
