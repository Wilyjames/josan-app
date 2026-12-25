// VERDI le 11.11.2026 par la fenêtre « Correctifs antraege » (branche a/corr-antraege-1111) — P055-F5 : déjà corrigé par P065-G3 (b38422ec7a) — banc repris vert, sans autre changement.
// Banc repris sans .rouge, assertions inchangées. En-tête d'origine : ROUGE VOULU : « ✓ Genehmigen » d'un Vorschuss ouvre une boîte peinte comme un effacement (pastille 🗑, bouton rouge) — à verdir par la correction dans src/modules/antraege/components/SonstigeAntraegeBereich.jsx:80 (`gefahr: status !== "genehmigt"`, ou `gefahr: false`)
// ============================================================
//  PARCOURS 055 · Lohnbuchhaltung · /antr › VORSCHÜSSE › « ✓ Genehmigen ».
//  JOUÉ À L'ÉCRAN : « 🗑 Diesen Antrag genehmigen? … Vorschuss — Dorian …
//  · 250,75 € », bouton rouge « Genehmigen ». La décision du 04.09 (en tête
//  de la carte, l. 44-62) veut la question « SANS le mot d'irréversibilité »
//  — or `gefahr: true` peint la corbeille (components/Bestaetigen.jsx:80-81).
//  Même famille que 095 F3 / 015 F9 (App.jsx « Antrag genehmigen? »), dans
//  un AUTRE fichier : la correction de là-bas ne touche pas celle-ci.
//  Ce banc EXÉCUTE `wrap` (la fonction livrée des deux boutons).
// ============================================================
import { describe, it, expect } from "vitest";
import React from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { quelle, ausschnitt, auswerten, ohneJsx } from "./_quelle.js";
import { clean, euro } from "../../lib/format.js";

const SRC = quelle("modules/antraege/components/SonstigeAntraegeBereich.jsx");
const geste = ausschnitt(SRC, "async (status) => {\n    if (a.dateiId && !dateiGeprueft)",
  'catch (e) { toast && toast(tt(e.message), "err"); }\n  }');
// 25.12 : la suite de l'avance vit dans vorschussFolge (même fichier) : la vraie fonction est jouée avec le geste, pas une doublure.
const code = await ohneJsx(`(() => { ${ausschnitt(SRC, "function vorschussFolge(", "\n}")}\n return ${geste}; })()`);

function spielen(status, notiz = "") {
  const fragen = []; const gerufen = [];
  const wrap = auswerten(code, {
    a: { id: "v1", typ: "vorschuss", status: "pruefung", betrag: 250.75, name: "Erfunden, Eins", mitarbeiterId: "e1" },
    dateiGeprueft: true, toast: () => {}, mitarbeiter: [], drole: "lohn", notiz, clean, euro, tt: (s) => s,
    maName: (_m, _id, fb) => fb, vorschussBetragSichtbar: () => true, ti: { label: "Vorschuss" }, React, FolgenLohnTor: ({ geste, daten }) => React.createElement("i", { "data-folge": geste }, euro(daten.betrag)), abzugFaelligkeit: () => "2026-11",
    frage: async (o) => { fragen.push(o); return false; },
    sa: { antragBearbeiten: async (x) => { gerufen.push(x); } },
  });
  return { fragen, gerufen, lauf: wrap(status) };
}

describe("parcours 055 · F5 — accorder un Vorschuss n'est pas effacer", () => {
  it("témoin : la boîte nomme le Vorschuss et son montant ; « Abbrechen » n'écrit rien", async () => {
    const s = spielen("genehmigt"); await s.lauf;
    expect(s.fragen).toHaveLength(1);
    expect(s.fragen[0].text).toMatch(/Vorschuss — Erfunden, Eins · 250,75/);
    expect(s.gerufen).toHaveLength(0);
    const d = renderToStaticMarkup(s.fragen[0].details);   // 25.12 : sous la phrase, ce que l'avance fait au Lohn, avec son montant
    expect(d).toMatch(/^Der Mitarbeiter wird benachrichtigt\./); expect(d).toContain(`<i data-folge="auszahlung">${euro(250.75)}</i>`);
    const nein = spielen("abgelehnt"); await nein.lauf;
    expect(renderToStaticMarkup(nein.fragen[0].details)).not.toContain("data-folge");
  });

  it("« Diesen Antrag genehmigen? » n'est pas une question de danger", async () => {
    const s = spielen("genehmigt"); await s.lauf;
    expect(s.fragen[0].gefahr).toBe(false);   // ROUGE : true → 🗑 + bouton rouge
  });
});
