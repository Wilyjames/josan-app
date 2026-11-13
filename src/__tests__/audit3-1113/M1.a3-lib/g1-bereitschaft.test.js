// ============================================================
//  AUDIT 3e tour (M1.a3-lib, groupe g1) — SCHICHT-BEREITSCHAFT.
//
//  FAUTE : la Stellungnahme ouverte (« hinweis ») est déclarée « JAMAIS
//  bloquant » (bereitschaft.js:93-99, Wortlaut §117.2 « une alerte graduée,
//  aucun verrou »). Mais à moins de 24 h du départ, bereitschaft.js:145 rend
//  « Kritisch » dès qu'UN contrôle quelconque est ouvert : une Schicht
//  complète, confirmée, sans aucun problème, porte alors la pastille rouge
//  « Kritisch » — le même mot que « niemand eingeplant » — parce qu'une
//  Schuldfrage d'un homme est ouverte dans Notation, ce qu'aucun geste de
//  l'Einsatzleiter ne peut lever avant le départ.
//
//  Monde inventé. ATTENDU : la Schicht n'est pas « kritisch ». ROUGE aujourd'hui.
// ============================================================
import { describe, it, expect } from "vitest";
import { schichtBereitschaft } from "../../../lib/bereitschaft.js";

describe("g1 · Bereitschaft — le signal qui suit l'homme reste non bloquant", () => {
  it("à 10 h du départ, une Schicht prête + une Schuldfrage ouverte n'est pas « Kritisch »", () => {
    const br = schichtBereitschaft({
      personen: [{ name: "A. Muster", funktion: "150 SA", bestaetigt: true }],
      zeitOk: true, stundenBisStart: 10,
      hinweise: [{ name: "A. Muster", text: "Schuldfrage offen: Muster-Vorfall" }],
    });
    expect(br.blockiert).toBe(false);
    expect(br.stufe).not.toBe("kritisch");
  });
});
