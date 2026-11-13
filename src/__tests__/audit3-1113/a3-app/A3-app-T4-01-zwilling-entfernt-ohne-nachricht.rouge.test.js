// A3-app-T4-01 (audit métier, 13.11) — DANS LA BULLE « ZWILLING » D'UN KASTEN, UN HOMME
// CONFIRMÉ QU'ON RETIRE N'EST JAMAIS PRÉVENU.
// Wochenplan › Kasten › « ⟳ Zwilling » (bulle armée) › on vide la case d'un homme qui avait
// bestätigt (× / 🗑 / autre nom) › « ✓ Zwilling fertig ».
// - Pendant la bulle, `melde` retient TOUT avis dont le ziel tombe dans la bulle (App.jsx ~8879),
//   y compris « Aus Schicht entfernt » de `meldeEntfernt` (ziel {weekTag,block,tag}) ; la clé de
//   dédoublonnage `entferntNotifiziert` est déjà posée, l'avis ne repart jamais.
// - « Zwilling fertig » (`zwillingFertig`, ~8899) n'écrit qu'à `zwillingNeuBestaetigen`, c'est-à-dire
//   à qui porte la case MAINTENANT (« der Entfernte nicht ») ; son commentaire dit « Die Entfernten
//   bekommen ihren Rueckzug ueber setP -> meldeEntfernt » — avis que la bulle vient de retenir.
// - Le toast final dit « nichts geändert, niemand benachrichtigt » quand le seul changement est ce retrait.
// Rouge sur ee18 ; vert quand le retrait sort de la bulle ou part à « Zwilling fertig ».
import { describe, it, expect } from "vitest";
import { quelle } from "../../_quelle.js";
import { zwillingNeuBestaetigen } from "../../../modules/einsatzsteuerung/personen.js";

function zwischen(src, von, bis) {
  const a = src.indexOf(von);
  expect(a, `introuvable : ${von}`).toBeGreaterThan(0);
  const b = src.indexOf(bis, a + von.length);
  expect(b, `introuvable après ${von} : ${bis}`).toBeGreaterThan(a);
  return src.slice(a, b);
}

describe("A3-app-T4-01 · bulle Zwilling : le retiré confirmé doit apprendre qu'il n'y va plus", () => {
  it("témoin : « Zwilling fertig » ne vise que l'occupant ACTUEL de la case (le retiré n'y est pas)", () => {
    const seit = { "0|0|2": { name: "Person Alpha", maId: "ma-alpha", uhrzeit: "06:00-14:00", funktion: "100 SI" } };
    const jetzt = { "0|0|2": { name: "", maId: null, uhrzeit: "06:00-14:00", funktion: "" } };
    expect(zwillingNeuBestaetigen(seit, jetzt).has("ma-alpha")).toBe(false);
  });

  it("le retrait n'est ni retenu par la bulle, ni oublié par « Zwilling fertig »", () => {
    const src = quelle();
    const melde = zwischen(src, "const melde=(n)=>{", "return notificationsRepository.sende(n)");
    const bulle = zwischen(melde, "const bl=zwillingBlase", "return Promise.resolve(false);}");
    const fertig = zwischen(src, "const zwillingFertig=()=>{", "const zwillingAuftrag=");
    // `meldeEntfernt` pose bien un avis de type « schicht_entfernt » avec un ziel block/tag :
    const entf = zwischen(src, "const meldeEntfernt=(bi,pi,d,altName,altId,grund)=>{", "// REVUE 08.08");
    expect(entf).toContain('typ:"schicht_entfernt"');
    expect(entf).toContain("ziel:{tab:\"plan\",wi,weekTag:week.tag,block:bi,tag:d}");
    const bulleLaisseLeRetrait = bulle.includes("schicht_entfernt");
    const fertigPrevientLeRetire = /schicht_entfernt|Aus Schicht entfernt|entfallen|meldeEntfernt\(/.test(fertig);
    expect(bulleLaisseLeRetrait || fertigPrevientLeRetire,
      "un confirmé retiré pendant la bulle ne reçoit aucun « Aus Schicht entfernt » : la bulle le retient, « Zwilling fertig » ne le connaît pas").toBe(true);
  });
});
