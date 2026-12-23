// AUDIT ZEITERFASSUNG · ZF-04 (Majeur) — l'Ist que le SAKRA (ou l'Einsatzleitung
// sans droit de Freigabe) saisit dans la Zeiterfassung part SANS marque :
// ni « ok », ni « offen ». La clôture du Lohn ne compte que `st === "offen"`
// (LohnBereich.jsx:463-468), la clôture de la Zeiterfassung ne regarde que la
// présence des bornes (logic.js:349-350) : l'écart passe, le mois ferme, la paie
// reste au plan, et aucune cloche n'est partie (Zeiterfassung.jsx:370-377).
// DONNÉES INVENTÉES.
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { abgleichBeimSpeichern } from "../../modules/zeitbefund/abrechnung.js";
import { abschlussHindernis } from "../../modules/zeitbefund/zeiterfassung.js";
import { istEinsatz } from "../../lib/lohn.js";

// La case telle que `istSetzen` l'écrit après la saisie du Sakra 07:00–19:00
// (plan 07:00–15:00) : abgleich = abgleichBeimSpeichern(null, …) — Zeiterfassung.jsx:374.
const st = abgleichBeimSpeichern(null, "07:00", "19:00");
const fall = { von: "07:00", bis: "19:00", ts: "2026-11-03T19:10:00Z", ...(st ? { st } : {}),
  meldung: { von: "07:00", bis: "19:00", wer: "Sakra Beispiel", ts: "2026-11-03T19:10:00Z" } };
const ID = "2026-11-02_0_1_0";
// Le prédicat de LohnBereich.jsx:466-467, recopié tel quel.
const offeneIstZeiten = (ist, imMonat) => Object.entries(ist || {})
  .filter(([id, r]) => r && r.st === "offen" && imMonat.has(id)).length;

describe("ZF-04 · Ist du Sakra : ni décidé, ni compté ouvert", () => {
  // B.zf01, 06.11.2026 : témoin mis à jour — la contre-épreuve de C (06b860a06) demande que LohnBereich
  // quitte ce prédicat pour la règle unique `istUnentschieden` ; le prédicat recopié ci-dessous reste la
  // mesure de la marque « offen » qu'il suffit à compter.
  it("témoin : LohnBereich compte avec la règle unique des deux clôtures", () => {
    const src = readFileSync(new URL("../../modules/lohn/components/LohnBereich.jsx", import.meta.url), "utf8");
    expect(src).toContain("(istOffenImMonat({ einsaetze, ist: ist || {}, monat: mk }) || []).length");   // A6, 23.12.2026 : la règle est dans abschluss/offen.js, une fois
    expect(readFileSync(new URL("../../modules/abschluss/offen.js", import.meta.url), "utf8")).toContain("istUnentschieden({ ist: ist[e.id], plan:");
  });
  it("la paie reste au plan (non décidé) …", () => {
    const r = istEinsatz({ von: "07:00", bis: "15:00", net: 450 }, fall, "2026-11-03");
    expect(r.ist).toBe(false);
    expect(r.e.net).toBe(450);
  });
  it("… donc la clôture du Lohn doit compter cette Ist-Zeit comme NON décidée", () => {
    expect(offeneIstZeiten({ [ID]: fall }, new Set([ID]))).toBe(1);   // prod : 0 → « Ist-Zeiten entschieden ✓ »
  });
  it("… et la clôture de la Zeiterfassung doit la nommer", () => {
    const zb = { tag: "2026-11-03", person: { name: "Anna Muster" }, ort: { weekTag: "2026-11-02", bi: 0, d: 1, pi: 0 },
      praesenz: { status: "anwesend" }, ist: { von: "07:00", bis: "19:00", abgleich: st },
      plan: { von: "07:00", bis: "15:00", netto: 450 }, durchfuehrung: { status: "durchgefuehrt" } };
    const h = abschlussHindernis({ zeitbefunde: [zb], monat: "2026-11" });
    expect(h.erlaubt).toBe(false);   // prod : true — le mois ferme
  });
});
