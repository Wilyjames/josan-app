// ROUGE VOULU : l'Urlaubskonto accepte n'importe quelle année (« 20266 ») ; ensuite chaque congé accordé « vom Konto abgezogen » part dans une poche invisible et le Rest affiché ne bouge plus — à verdir par la correction dans src/modules/verwaltung/logic.js (urlaubFehler, l. 1342-1354)
// ============================================================
//  PARCOURS 055 · Lohnbuchhaltung · Personal › Urlaub (urlaubverw) ›
//  « ✎ bearbeiten » (la paie lit ET écrit les comptes : QCM B7, 30.10).
//  JOUÉ À L'ÉCRAN : Jahr « 20266 » (un chiffre de trop), Anspruch 275 →
//  « ✓ Urlaubskonto gespeichert », la ligne dit « Übertrag verfällt
//  01.04.20266 ». Puis Anträge › ☎ Urlaub 23.–27.11.2026 : toast
//  « 🏖 5 Urlaubstag(e) vom Konto abgezogen », MAIS la ligne reste
//  « Genommen 1 · Rest 274 » : les 5 jours sont dans `genommenJahre[2026]`
//  (compte « de l'année 20266 »). Chiffre faux, en silence, pour la paie.
//  CAUSE : `urlaubFehler` (verwaltung/logic.js:1342) ne regarde que
//  anspruch / genommen / uebertrag ; `urlaubSpeichern`
//  (verwaltung/repository.js:2002-2034) prend `konto.jahr` tel quel.
//  CORRECTION PROPOSÉE (dans urlaubFehler, avant `return null;`) :
//    const j = k && k.jahr;
//    if (j != null && String(j) !== "" && !(Number.isInteger(+j) && +j >= 2000 && +j <= 2100))
//      return "Jahr ungültig — bitte vierstellig, z. B. 2026";
//  (bornes au choix du domaine ; l'idée : une année de quatre chiffres.)
// ============================================================
import { describe, it, expect } from "vitest";
import { urlaubFehler } from "../../modules/verwaltung/logic.js";
import { urlaubGenehmigungVorschau } from "../../modules/abwesenheit/urlaubGenehmigung.js";

describe("parcours 055 · F2 — l'année du compte de congés est une année", () => {
  it("témoin : un compte 2026 normal passe", () => {
    expect(urlaubFehler({ jahr: 2026, anspruch: 24, genommen: 1, uebertrag: 0 })).toBe(null);
    expect(urlaubFehler({ jahr: "2026", anspruch: "24" })).toBe(null);
  });

  it("mesure de la conséquence : un compte « 20266 » ne décompte rien d'un congé de novembre 2026", () => {
    const v = urlaubGenehmigungVorschau({
      antrag: { id: "a1", typ: "urlaub", art: "Urlaub", von: "2026-11-23", bis: "2026-11-27" },
      konto: { jahr: 20266, anspruch: 275, genommen: 1, uebertrag: 0, gebuchteAntraege: {} },
      now: new Date("2026-11-11T12:00:00Z"),
    });
    expect(v.tage).toBe(0);           // rien sur le compte…
    expect(v.folgejahr).toBe(5);      // …tout « hors de l'année du compte »
  });

  it("« 20266 » est refusé à la saisie", () => {
    expect(urlaubFehler({ jahr: 20266, anspruch: 24 })).toBeTruthy();   // ROUGE : null
  });

  it("une année vide de sens (26, 1999.5, « abc ») est refusée", () => {
    for (const jahr of [26, 1999.5, "abc"]) {
      expect(urlaubFehler({ jahr, anspruch: 24 }), String(jahr)).toBeTruthy();   // ROUGE
    }
  });
});
