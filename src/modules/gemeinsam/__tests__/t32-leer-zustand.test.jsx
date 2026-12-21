// T32 (M3.css37b, 13.11) — l'état vide commun <LeerZustand> rend le balisage écrit à la main aujourd'hui,
// avec en plus un geste proposé ; AUS (ui:fehlerzustand absent), `quelle` ne change rien.
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { readFileSync } from "node:fs";
import LeerZustand from "../LeerZustand.jsx";
import NachweisPanel from "../../einsatzsteuerung/components/NachweisPanel.jsx";

describe("T32 · LeerZustand", () => {
  it("① texte seul = <div class=\"empty\">texte</div>", () => {
    expect(r(h(LeerZustand, { text: "Keine Einträge." }))).toBe('<div class="empty">Keine Einträge.</div>');
  });
  it("② icône + texte + grund = le balisage manuel (.empty-ic, .empty-grund), avec data-anker", () => {
    expect(r(h(LeerZustand, { anker: "x-leer", ic: "☀", text: "Nichts.", grund: "Weil." })))
      .toBe('<div class="empty" data-anker="x-leer"><span class="empty-ic" aria-hidden="true">☀</span>Nichts.<span class="empty-grund">Weil.</span></div>');
  });
  it("③ le geste proposé : un bouton .btn-ghost sous le texte, hors impression", () => {
    const html = r(h(LeerZustand, { text: "Noch nichts.", aktion: { text: "Anlegen", anker: "x-neu", onClick: () => {} } }));
    expect(html).toBe('<div class="empty">Noch nichts.<span class="empty-grund no-print"><button type="button" class="btn-ghost" data-anker="x-neu">Anlegen</button></span></div>');
  });
  it("④ un geste sans onClick n'est pas montré (pas de bouton mort)", () => {
    expect(r(h(LeerZustand, { text: "A", aktion: { text: "B" } }))).toBe('<div class="empty">A</div>');
  });
  it("⑤ AUS : `quelle` rend le même vide", () => {
    expect(r(h(LeerZustand, { text: "A", quelle: "state:ln" }))).toBe('<div class="empty">A</div>');
  });
  it("⑥ NachweisPanel : les 3 vides passent par LeerZustand, au même balisage", () => {
    const src = readFileSync(new URL("../../einsatzsteuerung/components/NachweisPanel.jsx", import.meta.url), "utf8");
    for (const a of ["nw-material-leer", "nw-team-leer", "nw-meldung-leer"]) expect(src).toContain(`<LeerZustand anker="${a}"`);
    expect(src).not.toMatch(/<div className="empty" data-anker="nw-(material|team|meldung)-leer">/);
    const html = r(h(NachweisPanel, { personen: [] }));
    expect(html).toContain('<div class="empty" data-anker="nw-team-leer">Im Baustellenkasten ist für diesen Tag niemand eingeteilt.<span class="empty-grund">Ohne Team hat der Nachweis dieses Tages keine Zeile.</span></div>');
  });
});
