// (repris de a/parcours-058-1111, vert depuis rev-components 13 / 757f2e2552) — était ROUGE VOULU : la question « Lohn für … freigeben? » (et « Monat schließen ») porte l'icône CORBEILLE 🗑 — le geste qui paie se présente comme une suppression — à verdir par la correction dans src/components/Bestaetigen.jsx (l.80-81)
//
// PARCOURS 058 (Lohnbuchhaltung · Lohn › Lohn (automatisch) › « 💶 Lohn freigeben ») — vu au navigateur, monde de banc local :
// la boîte « Lohn für <Name> freigeben? » s'ouvre avec la pastille rouge 🗑. Cause : Bestaetigen.jsx l.81
// `{gefahr ? "🗑" : "?"}` — tout `gefahr: true` (défaut !) devient « corbeille » ; LohnBereich.jsx l.800 et
// MonatsAbschluss.jsx l.195/235 posent `gefahr: true` pour une Freigabe et une clôture, qui ne suppriment rien.
// Attendu : 🗑 seulement pour une suppression (titre ou bouton « löschen / entfernen / Papierkorb ») ; sinon ⚠.
// Monde inventé, aucun nom réel.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { createElement as h } from "react";
import Bestaetigen from "../../components/Bestaetigen.jsx";

const ikone = (props) => {
  const html = renderToStaticMarkup(h(Bestaetigen, { onOk: () => {}, onAbbrechen: () => {}, ...props }));
  const m = /class="antrag-ic"[^>]*>([^<]*)</.exec(html);
  return m ? m[1] : null;
};

describe("PARCOURS 058 · ④ une Freigabe n'est pas une suppression", () => {
  it("« Lohn für … freigeben? » (gefahr) : pas de corbeille", () => {
    expect(ikone({ titel: "Lohn für Erfunden Eins freigeben?", text: "November 2026 · 150,00 €", gefahr: true, okLabel: "Lohn freigeben" })).not.toBe("🗑");
  });
  it("« Monat schließen » (gefahr) : pas de corbeille", () => {
    expect(ikone({ titel: "November 2026 schließen?", gefahr: true, wort: "SCHLIESSEN", okLabel: "Monat schließen" })).not.toBe("🗑");
  });
  it("garde-fou : une vraie suppression garde 🗑", () => {
    expect(ikone({ titel: "Eintrag löschen?", gefahr: true, okLabel: "Löschen" })).toBe("🗑");
  });
});
