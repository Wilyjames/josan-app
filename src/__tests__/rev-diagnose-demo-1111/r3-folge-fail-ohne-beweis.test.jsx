// ============================================================
//  REVUE diagnose-demo (11.11.2026) — bancs de COMPORTEMENT des fautes
//  trouvées au second audit. Mondes inventés.
//
//  R1 · le contrôle « Sync » lisait `e.text` ; le journal (errorLog.js,
//       pushFehler) écrit `message`. Une vraie erreur « 409 conflict »
//       capturée ne faisait donc jamais rougir le contrôle : « sauber ».
//  R2 · SystemLupe / Warteschlange : un `ts` illisible sur le disque
//       (« kaputt ») faisait lever `toISOString()` → RangeError, et tout
//       l'écran Diagnose tombait.
//  R3 · Seiten-Abdeckung, détail d'une fonction : une suite FAIL sans
//       `beweis` (registre du banc) faisait lever `c.beweis.statut`.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

describe("R3 · une suite FAIL sans preuve ne fait pas tomber le détail", () => {
  it("SeitenAbdeckung ouvre le détail d'une ligne dont la suite FAIL n'a pas de beweis", async () => {
    const { SeitenAbdeckung } = await import("../../modules/diagnose/components/GateSweepTafel.jsx");
    const zeile = { anker: "f1", funktion: "Fonction-Test", profil: "master", result: "PASS", pdf: 3,
      banc: { stand: "nicht gespielt" }, ecran: { stand: "nicht gespielt" },
      folgen: { rueckweg: { banc: { stand: "FAIL" }, ecran: null } } };
    const abdeckung = { erzeugtAm: "2026-11-10T08:00:00Z", regel: "", zeilen: [zeile],
      summe: { seiten: 1, funktionen: 1, pass: 1, quote: 100, nichtGespielt: 0 }, quellenLauf4: null };
    const html = renderToStaticMarkup(h(SeitenAbdeckung, { abdeckung, start: { detail: "f1" } }));
    expect(html).toContain("Fonction-Test");
    expect(html).toContain('data-folge="rueckweg"');
  });
});
