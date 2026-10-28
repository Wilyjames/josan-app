// ============================================================
//  R3.5.1 · L-B3 (28.10.2026, retest LN sur le staging) — UNE LECTURE EN
//  COURS N'EST PAS UNE SOURCE MUETTE.
//
//  Mesuré (lnb, 1280, onglet « Postfach » de la vue LN, 28.10 vers 11 h UTC,
//  lecture du DOM sans auto-attente) : le bandeau disait « Diese Lesung ist
//  unvollständig: Dokumente — nicht gemessen. » pendant 1,7 à 2,1 s, le
//  temps que `state:dokumente` (2 Mo) arrive ; la requête `["dokumente"]`
//  était EN COURS (`pending`/`fetching`). « nicht gemessen » affirme une
//  absence ; ici, la mesure n'était pas finie.
//  Correction du 28.10 : le « dauerhaft » du retest et les « ~30 s » du
//  premier RENDU étaient un défaut de la SONDE (`locator.innerText()` attend
//  30 s qu'un élément disparu revienne ; `/nicht gemessen/` sur toute la page
//  prenait aussi les pastilles des dossiers), pas de l'app.
//
//  Le texte ne ment plus : en cours → « werden gerade gelesen » ; une
//  lecture qui a échoué → « Lesefehler: <motif> » ; seule une source ni lue
//  ni en cours garde « nicht gemessen ». Aucun compteur ne bouge.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { quelleStandWort, NICHT_GEMESSEN } from "../postfach.js";

const PF = fs.readFileSync(path.resolve(process.cwd(), "src/modules/ln/components/LnPostfach.jsx"), "utf8");

describe("R3.5.1 · L-B3 — le bandeau des sources dit ce qui se passe vraiment", () => {
  it("une source lue ne dit rien", () => {
    expect(quelleStandWort("gelesen", { laedt: true })).toBe("");
  });
  it("une lecture en cours se dit en cours — pas « nicht gemessen »", () => {
    expect(quelleStandWort(NICHT_GEMESSEN, { laedt: true })).toBe("werden gerade gelesen");
  });
  it("une lecture échouée dit son motif", () => {
    expect(quelleStandWort(NICHT_GEMESSEN, { laedt: false, fehler: "Lesen hat nicht geantwortet: state:dokumente" }))
      .toBe("Lesefehler: Lesen hat nicht geantwortet: state:dokumente");
  });
  it("seule une source ni lue ni en cours reste « nicht gemessen »", () => {
    expect(quelleStandWort(NICHT_GEMESSEN, {})).toBe(NICHT_GEMESSEN);
  });
  it("l'écran du Postfach passe l'état de SA requête des documents au mot", () => {
    const i = PF.indexOf('data-anker="ln-postfach.quellen"');
    expect(i).toBeGreaterThan(-1);
    const block = PF.slice(i, PF.indexOf("</p>", i));
    expect(block).toMatch(/quelleStandWort\(lesung\.quellen\.dokumente, \{ laedt: dokQ\.isFetching, fehler: /);
    expect(block).not.toMatch(/\$\{tt\("Dokumente"\)\} — \$\{tt\(NICHT_GEMESSEN\)\}/);
  });
});
