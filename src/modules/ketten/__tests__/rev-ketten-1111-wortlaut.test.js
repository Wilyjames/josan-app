// ============================================================
//  REVUE DU DOMAINE « ketten » (11.11.2026) — D-3 : AUCUN NOM TECHNIQUE À L'ÉCRAN.
//  La prévisualisation de CHAQUE chaîne du catalogue est peinte ; le texte
//  peint ne contient ni nom de dépôt (`planungRepository.…`), ni code de
//  domaine sur la ligne « Tür », ni code de précondition. Les codes restent
//  dans les données. Monde inventé.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import ErsatzVorbereiten from "../components/ErsatzVorbereiten.jsx";
import { TUER_WORT, BEREICH_WORT, GESPERRT_WORT, VORBEDINGUNG_WORT, SCHIRM_WORT } from "../wortlaut.js";
import { KETTEN_DEFINITIONEN } from "../../../lib/ketten/repository.js";
import { kettenVorschau, OHNE_TUER } from "../../../lib/ketten/kette.js";

const text = (html) => html.replace(/<!-- -->/g, "").replace(/<[^>]+>/g, "\n").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, "\"");
const peindre = (def, props = {}) => text(renderToStaticMarkup(createElement(ErsatzVorbereiten, {
  kontext: { abwesender: "Karim Muster", baustelle: "Musterstadt", datum: "2026-10-02" },
  vorschau: kettenVorschau(def, { darfBereich: () => true }), ...props })));

describe("rev-ketten D-3 · la porte, le domaine et la précondition se disent en allemand", () => {
  const defs = Object.values(KETTEN_DEFINITIONEN);
  it("le catalogue a bien des chaînes à peindre", () => { expect(defs.length).toBeGreaterThanOrEqual(4); });

  for (const def of Object.values(KETTEN_DEFINITIONEN)) {
    it(`« ${def.code} » : chaque étape dit sa porte et son domaine par leur mot`, () => {
      const t = peindre(def);
      expect(t, "aucun nom de dépôt ou de méthode").not.toMatch(/Repository|dokumentAblage\.|todoSpeichern|writeWeek|\.js#|admin-accounts|darf[A-Z]/);
      for (const s of def.schritte) {
        expect(TUER_WORT[s.tor], `mot de la porte ${s.tor}`).toBeTruthy();
        expect(BEREICH_WORT[s.bereich], `mot du domaine ${s.bereich}`).toBeTruthy();
        expect(t).toContain(`${SCHIRM_WORT.tor}: ${TUER_WORT[s.tor]} · ${BEREICH_WORT[s.bereich]}`);
        if (s.zielTor && s.zielTor !== OHNE_TUER) expect(t).toContain(TUER_WORT[s.zielTor] || s.zielTor);
        for (const v of s.vorbedingungen || []) expect(VORBEDINGUNG_WORT[v], `mot de ${v}`).toBeTruthy();
      }
    });
  }

  it("un motif d'exclusion se dit par le mot du Wochenplan, un code inconnu reste nu (honnête)", () => {
    const def = KETTEN_DEFINITIONEN.abwesenheit;
    const t = peindre(def, { kandidaten: { kandidaten: [], gelesen: true, nachgereiht: null,
      gesperrt: { anzahl: 3, personen: [], nachCode: { dokument: 2, nicht_verfuegbar: 1, neuer_code: 1 }, ohneGrund: 0 } } });
    expect(t).toContain(GESPERRT_WORT.dokument + " · 2");
    expect(t).toContain(GESPERRT_WORT.nicht_verfuegbar + " · 1");
    expect(t).toContain("neuer_code · 1");
    expect(t).not.toMatch(/\ndokument · /);
  });

  it("la précondition non lue d'une étape bloquée est nommée par son mot", () => {
    const def = KETTEN_DEFINITIONEN.abwesenheit;
    const kette = { id: "abwesenheit:sid-1:karim muster", kette: "abwesenheit", abgebrochen: null,
      schritte: def.schritte.map((s) => ({ code: s.code, stand: s.code === "informationen" ? "blockiert" : "offen",
        refus: s.code === "informationen" ? { code: "vorbedingung_offen", text: "x", ungelesen: ["plan_geschrieben", "kundenregel_geprueft"] } : null })) };
    const t = peindre(def, { kette });
    expect(t).toContain(`${SCHIRM_WORT.vorbedingung}: ${VORBEDINGUNG_WORT.plan_geschrieben} · ${VORBEDINGUNG_WORT.kundenregel_geprueft}`);
    expect(t).not.toContain("plan_geschrieben");
  });
});

describe("rev-ketten · pas de « oui » sans les étapes vues (§10)", () => {
  it("prévisualisation non lue : le bouton « Kette starten » n'est pas posé ; lue : il l'est", () => {
    const def = KETTEN_DEFINITIONEN.abwesenheit;
    const ohne = renderToStaticMarkup(createElement(ErsatzVorbereiten, { kontext: { abwesender: "Karim Muster" },
      vorschau: null, onStart: () => {} }));
    expect(ohne).not.toContain(SCHIRM_WORT.start);
    expect(ohne).not.toContain('data-anker="kette.start"');
    expect(ohne, "et l'écran dit pourquoi").toContain(SCHIRM_WORT.nichtBewertet);
    expect(peindre(def, { onStart: () => {} })).toContain(SCHIRM_WORT.start);
  });
});
