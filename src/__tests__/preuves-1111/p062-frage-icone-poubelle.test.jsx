// ROUGE VOULU : « Nachweis akzeptieren? » (et « Korrektur » d'une Ist-Zeit) s'ouvrent avec l'icône 🗑 de la suppression — à verdir par la correction dans src/components/Bestaetigen.jsx:83-84
// ============================================================
//  PARCOURS 062 · Geschäftsführung · Leistungsnachweise et heures.
//
//  GESTE JOUÉ AU NAVIGATEUR : LN › Eingang & Prüfung › « ✓ Akzeptieren » :
//  la boîte « Nachweis akzeptieren? » porte une POUBELLE rouge 🗑 à côté du
//  titre ; idem « Korrektur » dans la Zeiterfassung. Celui qui accepte une
//  journée de travail lit « supprimer ». `gefahr: true` est voulu ici (banc
//  agenten-bauE-frage-ln : « c'est une pièce de paie ») — c'est l'ICÔNE qui
//  ment : Bestaetigen.jsx rend 🗑 pour TOUT `gefahr`, et `gefahr` vaut `true`
//  par défaut.
//
//  ATTENDU : 🗑 seulement pour un acte de suppression ; une décision grave
//  qui n'efface rien porte un signe d'avertissement (⚠). Correction proposée
//  (Bestaetigen.jsx:83-84) : une prop `ic` facultative, et par défaut
//  `gefahr ? (/lösch|entfern|papierkorb/i.test(`${titel} ${okLabel || ""}`) || !titel ? "🗑" : "⚠") : "?"`.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Bestaetigen from "../../components/Bestaetigen.jsx";

const rendu = (props) => renderToStaticMarkup(h(Bestaetigen, { onOk: () => {}, onAbbrechen: () => {}, ...props }));

describe("P062 · l'icône de la boîte dit l'acte", () => {
  it("« Nachweis akzeptieren? » ne montre pas la poubelle", () => {
    const html = rendu({ titel: "Nachweis akzeptieren?", okLabel: "Ja, akzeptieren", gefahr: true,
      text: "BÜ Erfunden · Sa 07.11.26 · Gf Erfunden" });
    expect(html).toContain("Nachweis akzeptieren?");
    expect(html).not.toContain("🗑");
  });

  it("« Korrektur » (Zeiterfassung, gefahr par défaut) ne montre pas la poubelle", () => {
    const html = rendu({ titel: "Korrektur", okLabel: "Weiter", eingabe: { label: "Kategorie", pflicht: true } });
    expect(html).not.toContain("🗑");
  });

  it("témoin vert : « Datei löschen? » garde la poubelle", () => {
    const html = rendu({ titel: "Datei löschen?", okLabel: "Löschen", gefahr: true });
    expect(html).toContain("🗑");
  });
});
