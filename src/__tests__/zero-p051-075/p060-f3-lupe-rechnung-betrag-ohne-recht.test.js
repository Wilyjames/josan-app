// (vert INTERRUPTEUR suche:rechnungen_nur_recht ALLUMÉ, depuis A.l-zero 11.11.2026 — ex-.rouge ; même interrupteur que P040-02 : la facture entière, montant et état compris, ne se lit plus sans finanzen/ln ; AUS = la loupe d'avant) 060-F3 (MAJEUR) — la loupe (Ctrl K) montre le MONTANT et l'ÉTAT d'une facture saisie à la main
// (Kosten & Erlöse « 2 · Manuell ») à un profil SANS vue finanzen ni ln — à verdir par la correction dans
// src/lib/globalSuche.js (l.263-265 : `euro(r.betrag)` et « offen/bezahlt » posés sans regarder `ziel`).
// Parcours 060 (11.11.2026) : « M-77 » tapé dans la loupe → « Nr. M-77 · Kaiserslautern Hbf · A-2291 · 850,00 € · offen ».
// Monde inventé.
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { sucheAlles, RECHNUNGEN_NUR_RECHT_SCHALTER } from "../../lib/globalSuche.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";

const FIN = { rechnungen: [{ nr: "M-77", baustelle: "Kaiserslautern Hbf", anr: "A-2291", betrag: 850, bezahlt: false }] };
const treffer = (allow) => sucheAlles("M-77", { fin: FIN, allow, antraegeNurAntr: true }).filter((t) => t.titel === "Nr. M-77");

describe("060-F3 · la loupe ne dit pas l'argent à qui n'a pas la vue finanzen / ln", () => {
  beforeAll(() => { _readFromFuerBank({ [RECHNUNGEN_NUR_RECHT_SCHALTER]: "an" }); });   // A.l-zero : retirer un affichage = derrière AUS
  afterAll(() => { _readFromFuerBank(null); });
  it("sans finanzen ni ln : ni montant ni état de paiement", () => {
    const t = treffer(["plan", "stamm"]);
    for (const x of t) {
      expect(x.sub, JSON.stringify(x)).not.toMatch(/850|€/);
      expect(x.sub, JSON.stringify(x)).not.toMatch(/\b(offen|bezahlt)\b/);
    }
  });
  it("témoin : avec finanzen, la ligne garde montant et état", () => {
    const t = treffer(["finanzen"]);
    expect(t.length).toBe(1);
    expect(t[0].sub).toMatch(/850/);
    expect(t[0].sub).toMatch(/offen/);
  });
});
