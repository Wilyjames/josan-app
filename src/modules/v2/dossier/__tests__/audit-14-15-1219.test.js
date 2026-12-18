// C2-AUDIT-14-15 (compte 2, 19.12.2026) — bancs ciblés sur les trois écarts corrigés de l'audit §14/§15
// (docs/plan-1217/audit/AUDIT-14-15.md) : concept 14.2 (variante recalculée sans réécrire l'histoire),
// concept 14.3 (conflit + alternative), concept 15.3 (cadre de réponse affiché). Clé concept:v2_audit_14_15_1219.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { reinheit } from "../../kern/__tests__/reinheit.js";
import { dossierOeffnen, varianteHinzufuegen, operationPlanen } from "../entscheidung.js";
import { varianteNeuRechnen, variantenVersionen, AUDIT_14_15_SCHALTER } from "../variantenVerlauf.js";
import { vorAnwendung } from "../../ausfuehrung/vorpruefung.js";
import { konfliktMitAlternative } from "../../ausfuehrung/konfliktAlternative.js";
import { rahmenZeilen, mitRahmen, berlinMinute } from "../../gedaechtnis/rahmenZeilen.js";
import { antwortRahmen } from "../../gedaechtnis/assistent.js";

const AN = { [AUDIT_14_15_SCHALTER]: "an" };
const T0 = Math.round(Date.UTC(2026, 11, 18, 15, 40) / 60000);   // Fr 18.12.2026 16:40 Berlin
const offen = () => dossierOeffnen({
  mandat: { objekt: "Baustelle Nord", verantwortlich: "einsatzleiter", kostenGrenze: 470 },
  ausgang: { stichtag: T0, versionen: { plan: "v1" }, quellen: { plan: "gelesen" } },
});

describe("concept 14.2 — une variante recalculée garde son résultat historique", () => {
  it("le défaut relevé : sans nouveau parent, varianteHinzufuegen REMPLACE le résultat (moteur inchangé)", () => {
    let d = varianteHinzufuegen(offen(), { name: "P1", ergebnis: { posten: 5 } });
    d = varianteHinzufuegen(d, { name: "P1", ergebnis: { posten: 6 } });
    expect(d.varianten).toHaveLength(1);
    expect(d.varianten[0].ergebnis).toEqual({ posten: 6 });
  });
  it("varianteNeuRechnen : trois calculs → trois versions chaînées, aucune réécrite", () => {
    let d = offen();
    for (const posten of [5, 6, 7]) {
      const r = varianteNeuRechnen(d, { name: "P1", ergebnis: { posten } }, AN);
      expect(r.ok).toBe(true);
      d = r.dossier;
    }
    const k = variantenVersionen(d, "P1");
    expect(k.map((v) => v.ergebnis.posten)).toEqual([5, 6, 7]);
    expect(k[1].parent).toBe(k[0].id);
    expect(k[2].parent).toBe(k[1].id);
  });
  it("clé AUS : rien ne change (même objet)", () => {
    const d = offen();
    const r = varianteNeuRechnen(d, { name: "P1", ergebnis: { posten: 5 } }, {});
    expect(r.ok).toBe(false);
    expect(r.dossier).toBe(d);
  });
});

describe("concept 14.3 point 4 — le second dossier reçoit un conflit ET une alternative", () => {
  const mitBett = () => operationPlanen(offen(), { schritt: "bett", modul: "unterkunft", geste: "unterkunft_anfrage", art: "umkehrbar", ziel: "Pension Linde" }).dossier;
  it("lit déjà tenu par un autre dossier → conflit, alternative « anderes Bett », opération préparatoire planifiée, rien envoyé", () => {
    const d = mitBett();
    const p = vorAnwendung(d, { quellen: { plan: "gelesen" }, belegt: { "Pension Linde": "ent-autre" } });
    expect(p.konflikt).toHaveLength(1);
    const k = konfliktMitAlternative(d, p, AN);
    expect(k.aktiv).toBe(true);
    expect(k.konflikte[0].alternative.text).toContain("Anderes Bett suchen");
    expect(k.konflikte[0].durch).toBe("ent-autre");
    const alt = k.dossier.operationen.find((o) => o.schritt === "alternative:bett");
    expect(alt.status).toBe("geplant");
    expect(alt.nurMensch).toBe(true);
    expect(k.text).toBe("1 Konflikt · je eine Alternative vorbereitet, nichts gesendet");
  });
  it("sans conflit : « Kein Konflikt » ; clé AUS : { aktiv: false }", () => {
    const d = mitBett();
    const p = vorAnwendung(d, { quellen: { plan: "gelesen" } });
    expect(konfliktMitAlternative(d, p, AN).text).toBe("Kein Konflikt");
    expect(konfliktMitAlternative(d, p, null)).toEqual({ aktiv: false });
  });
});

describe("concept 15.3 — date, périmètre, source, calcul, données manquantes et action affichés", () => {
  it("six lignes allemandes, date en Europe/Berlin, champ absent « nicht gelesen »", () => {
    const r = antwortRahmen({ datum: T0, umfang: "Wochenplan dieser Woche", quelle: "Wochenplan (gelesen)", rechnung: "V2 personal", fehlendeDaten: ["Folgewochen nicht gelesen"], aktion: { text: "Im Wochenplan ansehen" } });
    expect(rahmenZeilen(r).map((z) => z.text)).toEqual([
      "Stand: Fr 18.12. 16:40", "Umfang: Wochenplan dieser Woche", "Quelle: Wochenplan (gelesen)", "Rechnung: V2 personal",
      "Fehlende Daten: Folgewochen nicht gelesen", "Vorgeschlagene Aktion: Im Wochenplan ansehen",
    ]);
    expect(rahmenZeilen(antwortRahmen({}))[0].text).toBe("Stand: nicht gelesen");
    expect(rahmenZeilen(antwortRahmen({}))[2].text).toBe("Quelle: nicht gelesen");
    expect(berlinMinute(Math.round(Date.UTC(2026, 6, 1, 22, 5) / 60000))).toBe("Do 02.07. 00:05");
  });
  it("mitRahmen : clé AN ajoute le cadre après les lignes ; clé AUS → même objet", () => {
    const a = { kopf: "Diese Woche", zeilen: [{ text: "x" }], rahmen: antwortRahmen({ datum: T0 }) };
    expect(mitRahmen(a, AN).zeilen).toHaveLength(7);
    expect(mitRahmen(a, AN).zeilen[0]).toEqual({ text: "x" });
    expect(mitRahmen(a, {})).toBe(a);
    expect(mitRahmen(a)).toBe(a);
  });
});

describe("pureté et clé AUS = app identique", () => {
  const V2 = new URL("../../", import.meta.url).pathname;
  for (const f of ["dossier/variantenVerlauf.js", "ausfuehrung/konfliktAlternative.js", "gedaechtnis/rahmenZeilen.js"]) {
    it(`${f} : aucun supabase, réseau ni stockage, même transitif`, () => {
      expect(reinheit(join(V2, f)).verboten).toEqual([]);
    });
  }
  it("aucun index.js ne ré-exporte les ajouts (rien ne les importe hors banc)", () => {
    for (const i of ["dossier/index.js", "ausfuehrung/index.js", "gedaechtnis/index.js"]) {
      expect(readFileSync(join(V2, i), "utf8")).not.toMatch(/variantenVerlauf|konfliktAlternative|rahmenZeilen/);
    }
  });
});
