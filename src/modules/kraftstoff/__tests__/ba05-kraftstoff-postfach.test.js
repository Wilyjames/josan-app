// ============================================================
//  BA-05 E-01 (audit métier 11.11.2026) — LE KRAFTSTOFF-POSTFACH (523 ③).
//  Wortlaut 523 ③ : « une boîte, à l'image du Baustellen-Postfach, où
//  arrivent les choses du carburant : demandes de Tankgeld, Tankbelege à
//  valider, alertes […], pour la Kraftstoff-Leitung ». 525 ② : chaque entrée
//  porte son geste, son état et sa provenance ; une source muette se dit,
//  jamais un zéro ; trois lectures (à traiter, par période, couverture).
//  L'écran n'existait pas (WORTLAUT-ABDECKUNG : « règle sans preuve »).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kraftstoffPostfach, isoKw, POSTFACH_QUELLEN } from "../kraftstoffPostfach.js";

const A = (id, mehr = {}) => ({ id, maId: "m" + id, name: "MA " + id, status: "angenommen", betragFreigegeben: 30,
  schichtId: "09.11-15.11.26_0_1_0", createdAt: "2026-11-09T07:00:00Z", ...mehr });

describe("BA-05 E-01 · Kraftstoff-Postfach", () => {
  it("une entrée par chose à traiter, avec geste, état et provenance", () => {
    const anfragen = [A("1", { status: "eingereicht" }), A("2", { beleg: { id: "b2", status: "eingereicht" } }),
      A("3", { beleg: { id: "b3", status: "fehlt" } }), A("4")];
    const r = kraftstoffPostfach({ anfragen, rueckFaelle: [{ anfrage: A("5"), grundLabel: "Schicht storniert", betrag: 20 }],
      rueckzahlungen: [{ id: "r9", status: "offen", maName: "MA 9", betrag: 12, createdAt: "2026-11-02T08:00:00Z" }],
      zuordnungListe: [{ belegId: "b2", status: "auto", maName: "MA 2", datum: "2026-11-10" }, { belegId: "b7", status: "manuell" }] });
    const arten = r.eintraege.map((e) => e.art).sort();
    expect(arten).toEqual(["anfrage", "beleg_fehlt", "beleg_pruefen", "rueckzahlung", "rueckzahlung", "zuordnung"]);
    for (const e of r.eintraege) {
      expect(e.geste, e.art).toMatch(/^(anfragen|belege|zuordnung|rueck)$/);
      expect(e.stand, e.art).toBeTruthy();
      expect(e.herkunft, e.art).toBeTruthy();
      expect(e.wer, e.art).toBeTruthy();
    }
    // le plus ancien d'abord (à traiter)
    expect(r.eintraege[0].art).toBe("rueckzahlung");
  });
  it("une source non chargée se dit « nicht geladen », jamais 0", () => {
    const r = kraftstoffPostfach({ anfragen: [], zuordnungListe: null, rueckFaelle: null });
    const q = Object.fromEntries(r.quellen.map((x) => [x.id, x.n]));
    expect(q.anfragen).toBe(0);
    expect(q.zuordnung).toBeNull();
    expect(q.rueck).toBeNull();
    expect(POSTFACH_QUELLEN.map((x) => x.id)).toEqual(["anfragen", "belege", "zuordnung", "rueck"]);
  });
  it("lecture par période : semaines ISO, la plus récente d'abord", () => {
    expect(isoKw("2026-11-11")).toBe("KW 46/2026");
    expect(isoKw("2026-01-01")).toBe("KW 1/2026");
    expect(isoKw("2027-01-01")).toBe("KW 53/2026");
    const r = kraftstoffPostfach({ anfragen: [A("1", { status: "eingereicht" }),
      A("2", { status: "eingereicht", schichtId: "02.11-08.11.26_0_1_0" })], zuordnungListe: [], rueckFaelle: [] });
    expect(r.perioden.map((p) => p.kw)).toEqual(["KW 46/2026", "KW 45/2026"]);
  });
  it("l'onglet existe dans le Leitstand et ouvre l'écran", () => {
    const src = readFileSync("src/modules/kraftstoff/components/KraftstoffLeitstand.jsx", "utf8");
    expect(src).toMatch(/seg === "postfach" \? "on" : ""\} data-gruppe="eingang"/);
    expect(src).toMatch(/\{seg === "postfach" && <KraftstoffPostfach /);
  });
});
