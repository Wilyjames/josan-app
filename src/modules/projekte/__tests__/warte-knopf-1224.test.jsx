// Pendant l'enregistrement, le bouton le dit et ne prend pas de second clic (24.12.) ; vu à l'écran, serveur en panne : 6 à 12 s d'attente.
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import WarteKnopf from "../components/WarteKnopf.jsx";

const zeigen = (p) => renderToStaticMarkup(h(WarteKnopf, { onClick() {}, ...p }, "Speichern"));
describe("le bouton qui attend", () => {
  it("au repos : son mot, il se clique", () => { const t = zeigen({}); expect(t).toContain(">Speichern<"); expect(t).not.toContain("disabled"); expect(t).not.toContain("aria-busy"); });
  it("en cours : « Wird gespeichert … », fermé", () => { const t = zeigen({ laeuft: true }); expect(t).toContain("Wird gespeichert …"); expect(t).toContain("disabled"); expect(t).toContain('aria-busy="true"'); });
  it("une saisie qui manque le ferme sans mentir", () => { const t = zeigen({ disabled: true, title: "Titel fehlt" }); expect(t).toContain(">Speichern<"); expect(t).toContain("disabled"); expect(t).toContain('title="Titel fehlt"'); });
});
