// ROUGE VOULU : après « Zurücknehmen » d'un message direct (DM), la ligne de la liste Chats montre un aperçu VIDE —
//   à verdir par la correction dans src/modules/dispoteam/logic.js:252 (nachrichtVorschau). Rapport : docs/PARCOURS-1111/067.md (P067-4).
// ============================================================
//  PARCOURS 067 (11.11.2026) · Geschäftsführung · Team.
//  Geste joué au navigateur (monde PGlite) : DM à P-Rolle-Einsatzleiter, menu du message › Zurücknehmen + motif.
//  Le serveur (dispo_nachricht_feld 'zuruecknehmen', 20261106150400) vide le message et le marque :
//  { text: "", titel: "", dateiId: null, zurueckgezogen: true }. Dans le fil : « Gelöscht ». Dans la liste : rien.
//  Alle Mitarbeiter (kommAnsicht.js:171) et les groupes (:219) disent « Nachricht zurückgezogen » ; le DM doit le dire aussi.
// ============================================================
import { describe, it, expect } from "vitest";
import { nachrichtVorschau } from "../../../modules/dispoteam/logic.js";
import { chatZeilen } from "../../../modules/dispoteam/komm/kommAnsicht.js";

const ICH = { email: "gf@bank.test", kontoId: "k-gf", name: "Gina Feld", drole: "chefin" };
const KOLLEGE = { email: "el@bank.test", name: "Emil Leit" };
// La forme rendue par le serveur après « Zurücknehmen » (mes propres mots, retirés).
const ZURUECK = { id: "m1", from: ICH.email, fromName: ICH.name, to: KOLLEGE.email, text: "", titel: "", dateiId: null, dateiName: null,
  zurueckgezogen: true, ts: "2026-11-11T00:51:00.000Z" };

describe("P067-4 · DM zurückgenommen — l'aperçu dit ce qui s'est passé", () => {
  it("nachrichtVorschau : un message retiré se lit « Nachricht zurückgezogen », pas une chaîne vide", () => {
    const v = nachrichtVorschau(ZURUECK, ICH);
    expect(v.mein).toBe(true);
    expect(v.inhalt).toBe("Nachricht zurückgezogen");
  });
  it("chatZeilen : la ligne du DM porte le même aperçu que « Alle Mitarbeiter » et les groupes", () => {
    const zeilen = chatZeilen({ ich: ICH, jetzt: Date.parse("2026-11-11T01:00:00Z"),
      gespraeche: [{ ...KOLLEGE, anzeige: KOLLEGE.name, letzte: nachrichtVorschau(ZURUECK, ICH) }] });
    const dm = zeilen.find((z) => z.id === "dm:" + KOLLEGE.email);
    expect(dm, "la ligne du DM existe").toBeTruthy();
    expect(dm.pv).toBe("Nachricht zurückgezogen");
  });
  it("garde : un message normal garde son texte (aucune régression de l'aperçu)", () => {
    expect(nachrichtVorschau({ ...ZURUECK, text: "Hallo", zurueckgezogen: false }, ICH).inhalt).toBe("Hallo");
  });
});
