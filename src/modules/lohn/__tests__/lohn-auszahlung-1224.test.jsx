// ZWILLING-LOHN 1224 (Z4) — « Lohn bezahlt » : ce que dit la porte, qui voit le bouton, le cas dans « Entscheidungen ». Noms et montants inventés.
import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { auszahlungBestaetigen, auszahlungenLesen, auszahlungZuruecknehmen, darfAuszahlung } from "../auszahlung1224.js";
import { ohneBetraege } from "../kette1223/ohneBetraege.js";
import LohnAuszahlung from "../../zwillingNeu/ablaeufe/LohnAuszahlung.jsx";
import { lohnBlattWuenschen, lohnBlattWunsch } from "../../zwillingNeu/ablaeufe/lohnBlattWunsch.js";
import { AKTION_LABEL } from "../../verlauf/aktionen.js";

const S0 = { bereite: [{ id: "m1", name: "Muster 1", auszahlung: 90 }], bezahlt: [{ id: "m2", name: "Muster 2", am: "2026-12-15", von: "Admin Erfunden" }] };
describe("la porte", () => {
  it("porte absente : l'étape n'existe pas ; autre erreur : nicht gelesen ; sinon les lignes", async () => {
    expect(await auszahlungenLesen(async () => ({ error: { code: "PGRST202" } }))).toBe(undefined); expect(await auszahlungenLesen(async () => ({ error: { code: "57014" } }))).toBe(null); expect(await auszahlungenLesen(async () => { throw new Error("weg"); })).toBe(null);
    expect(await auszahlungenLesen(async () => ({ data: [{ monat: "2026-11", person: "m1", bezahlt_am: "2026-12-15", von: "A", zurueck_ts: null }] }))).toEqual([{ monat: "2026-11", person: "m1", bezahltAm: "2026-12-15", von: "A", zurueck: null }]);
  });
  it("aucun montant ni nom ne part ; un refus se dit", async () => {
    const da = []; const r = await auszahlungBestaetigen({ monat: "2026-11", personen: ["m1"], am: "2026-12-15" }, async (...a) => { da.push(a); return { data: { neu: 1, schon: 0 } }; });
    expect(r).toEqual({ neu: 1, schon: 0 }); expect(da).toEqual([["lohn_auszahlung_bestaetigen", { p_monat: "2026-11", p_personen: ["m1"], p_bezahlt_am: "2026-12-15" }]]);
    expect((await auszahlungZuruecknehmen({ monat: "2026-11", personen: ["m1"], grund: "Kam zurück" }, async () => ({ error: { code: "42501" } }))).fehler).toBe("Nur die Administration bestätigt die Auszahlung.");
    expect(AKTION_LABEL.lohn_auszahlung_bestaetigt && AKTION_LABEL.lohn_auszahlung_zurueck).toBeTruthy();
  });
});
describe("l'écran", () => {
  const h = (profil) => renderToStaticMarkup(<LohnAuszahlung s={S0} monat="2026-11" profil={profil} />);
  it("l'Administrator a les boutons ; les autres lisent qui le fait", () => {
    expect(h("master")).toContain("Zahlung bestätigen"); expect(h("master")).toContain("Bestätigung zurücknehmen");
    for (const p of ["lohn", "chefin"]) { expect(darfAuszahlung(p)).toBe(false); expect(h(p)).not.toContain("<button"); expect(h(p)).toContain("Das bestätigt die Administration."); expect(h(p)).toContain("15.12.2026"); }
  });
  it("sans « Beträge je Person » : qui est à payer, jamais combien ; 0 € se dit « nichts », sans chiffre", () => {
    const D = ohneBetraege({ darf: true, jePerson: false, monat: "2026-11", sd: {}, freigaben: {}, res: { rows: [{ maId: "m1", name: "Muster 1", auszahlung: 90 }, { maId: "m2", name: "Muster 2", auszahlung: 0 }] }, auszahlungen: [{ monat: "2026-11", person: "m1", bezahltAm: "2026-12-15", von: "A", zurueck: null }] });
    expect(D.res.rows).toEqual([{ maId: "m1", name: "Muster 1" }, { maId: "m2", name: "Muster 2", nichts: true }]); expect(D.auszahlungen).toHaveLength(1); expect("auszahlungen" in ohneBetraege({ darf: true, jePerson: false, sd: {}, freigaben: {} })).toBe(false);
  });
  it("le souhait d'ouvrir la feuille s'oublie", () => { lohnBlattWuenschen(1000); expect([lohnBlattWunsch(2000), lohnBlattWunsch(20000)]).toEqual([true, false]); });
});
