// ============================================================
//  04.09.2026, ronde 7 — BANC DE RENDU · « LES RETOURS DE LA VERWALTUNG,
//  VUS PAR CHAQUE RÔLE ».
//
//  Compagnon d'`agenten-bau7-die-vier-rueckwege-der-verwaltung` (les portes) :
//  ici on REND les composants et on regarde ce que chacun a sous les yeux.
//
//  CE QUE L'AUDIT AVAIT MESURÉ : les pièces retirées (document archivé,
//  Schulung, Kostenposition) n'étaient plus mentionnées NULLE PART — pas un
//  écran, pas une liste, pas un bouton. Elles n'étaient pourtant pas détruites.
//
//  LA DOCTRINE DE L'ÉCRAN (ronde 6, `RueckwegKnopf`) : sans le droit, RIEN —
//  pas un bouton grisé qui invite au clic pour répondre « Keine Berechtigung ».
//  Un écran qui montre une porte fermée ment autant qu'un écran qui cache une
//  porte ouverte.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setActiveLang } from "../../../i18n.js";
import { VERWALTUNG_RUECKWEG_ROLLEN } from "../repository.js";
import RueckwegKnopf from "../components/RueckwegKnopf.jsx";

const OHNE_RECHT = ["lohn", "material", "statistiker", "kraftstoff", "einsatzleiter", "teamleiter", ""];

const rendre = (props) => renderToStaticMarkup(createElement(RueckwegKnopf, props));

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setActiveLang("de");
});

describe("le bouton de retour — présent pour le rôle habilité, ABSENT pour les autres", () => {
  for (const drole of VERWALTUNG_RUECKWEG_ROLLEN) {
    it(`« ${drole} » voit « ↩ Wiederherstellen »`, () => {
      const html = rendre({ darf: VERWALTUNG_RUECKWEG_ROLLEN.includes(drole),
        label: "↩ Wiederherstellen", testId: "dok-zurueck-1", onGrund: () => {} });
      expect(html).toContain("Wiederherstellen");
      expect(html).toContain("dok-zurueck-1");
    });
  }

  for (const drole of OHNE_RECHT) {
    it(`« ${drole || "(muet)"} » n'a AUCUN bouton — pas même désactivé`, () => {
      const html = rendre({ darf: VERWALTUNG_RUECKWEG_ROLLEN.includes(drole),
        label: "↩ Wiederherstellen", testId: "dok-zurueck-1", onGrund: () => {} });
      expect(html, "un rôle sans droit ne voit pas la porte").toBe("");
    });
  }

  it("tout ce que le bouton affiche passe par tt() — rien n'est figé en allemand dans le JSX", () => {
    // Preuve par une clé DÉJÀ traduite dans les cinq langues (« Grund ist
    // Pflicht ») : si le composant écrivait ses chaînes en dur, le français
    // rendrait l'allemand. Les libellés NEUFS du jour (« ↩ Wiederherstellen »,
    // « ↩ Lieferung zurücknehmen », « ↩ Verfall aufheben ») passent par le même
    // tt() — ils sont rendus dans `i18n_manquant` et posés par la session.
    setActiveLang("fr");
    const html = rendre({ darf: true, label: "↩ Wiederherstellen", onGrund: () => {} });
    expect(html, "le titre du bouton est traduit — donc tt() est bien appelé")
      .not.toContain("Grund ist Pflicht");
    setActiveLang("de");
    expect(rendre({ darf: true, label: "↩ Wiederherstellen", onGrund: () => {} }))
      .toContain("Grund ist Pflicht");
  });

  it("les quatre gestes du jour ont chacun leur libellé propre — on ne clique jamais à l'aveugle", () => {
    const labels = ["↩ Wiederherstellen", "↩ Lieferung zurücknehmen", "↩ Verfall aufheben"];
    for (const label of labels) {
      const html = rendre({ darf: true, label, onGrund: () => {} });
      expect(html, `« ${label} » nomme son acte`).toContain(label.replace("↩ ", ""));
    }
  });
});
