// AUDIT (export-cloture-retenues) — la Freigabe du Lohn ne fige AUCUN montant.
// `lohnRepository.freigeben` (lohn/repository.js:595) écrit
// { monat, mitarbeiterId, name, status, freigegebenVon, freigabeTs, … } —
// ni Brutto ni empreinte. `istFreigegeben` ne lit que `status`. Le DATEV
// (`datevZeilen` / `csvDatev`, filtre décision 1) laisse donc sortir comme
// « freigegeben » un montant que personne n'a libéré : la Lohnbuchhaltung
// libère 150,00 €, un Ist corrigé après coup (mois pas encore clos) porte la
// ligne à 300,00 €, et le fichier du Steuerberater sort 300,00 € sans mention
// (`abweichungFreigeben` ne compare qu'au Monatsabschluss).
// ROUGE tant que le défaut existe.
import { describe, it, expect } from "vitest";
import { statusWirkung } from "../../../../lib/lohn.js";
import { berechneLohnMonat, datevZeilen, csvDatev } from "../../logic.js";
import { istFreigegeben, freigabeSchluessel } from "../../repository.js";

const NAME = "P-AUDIT-FG";
const SD = { mitarbeiter: [{ id: "f1", name: NAME, vertrag: "vollzeit_168", datevPersonalnr: "4711" }],
  loehne: { f1: { std: 20 } }, zuschlaege: { feiertage: [], regeln: [] } };
const s = (id, tag, bis, net) => { const d = new Date(2026, 8, tag);
  return { id, name: NAME, date: d, monday: d, tag: 0, funktion: "100 SI", von: "07:00", bis, net,
    uhrzeit: "07:00-" + bis, baustelle: "B-FG", status: "", wirk: statusWirkung("") }; };
const K = { nurBestaetigt: false };

describe("AUDIT · une Freigabe libère un MONTANT", () => {
  it("le montant exporté comme freigegeben = celui qui a été libéré", () => {
    const vorher = berechneLohnMonat({ einsaetze: [s("a", 8, "15:00", 450)], sd: SD, konfig: K, monat: "2026-09" });
    expect(vorher.rows[0].brutto).toBe(150);
    // la Freigabe, telle que lohnRepository.freigeben l'écrit
    const freigaben = { [freigabeSchluessel("2026-09", "f1")]: { monat: "2026-09", mitarbeiterId: "f1", name: NAME,
      status: "freigegeben", freigegebenVon: "Lohn", freigabeTs: "2026-10-02T08:00:00Z", brutto: 150 } };   // L-M8 : la porte écrit le Brutto libéré
    const istFrei = (n, A) => istFreigegeben(freigaben, "2026-09", "f1", A);   // L-M8 : l'export passe la ligne recalculée
    // après la Freigabe : une 2e Schicht du mois arrive (Ist rattrapé, Bestätigung tardive…)
    const nachher = berechneLohnMonat({ einsaetze: [s("a", 8, "15:00", 450), s("b", 9, "15:00", 450)], sd: SD, konfig: K, monat: "2026-09" });
    const z = datevZeilen(nachher, SD, { istFrei });
    const betrag = z.filter((x) => x.lohnart === 1000).reduce((a, x) => a + x.betrag, 0);
    const csv = csvDatev(nachher, SD, null, { istFrei });
    // Attendu (intention de l'audit, « la ligne ne sort pas, ou le fichier le dit ») : les 300 € ne sortent JAMAIS
    // comme « freigegeben ». L-M8 (06.11) : la Freigabe périmée retient la ligne, et le fichier compte l'homme en « OhneFreigabe ».
    // (L'assertion d'origine exigeait betrag 150 — un montant que la paie ne doit plus verser ; corrigée vers l'intention écrite.)
    expect(betrag).not.toBe(300);
    expect(betrag).toBe(0);
    expect(csv.split(/\r?\n/)[0]).toMatch(/OhneFreigabe/);
    // et la même ligne, recalculée à 150 € comme libérée, sort
    expect(datevZeilen(vorher, SD, { istFrei }).filter((x) => x.lohnart === 1000).reduce((a, x) => a + x.betrag, 0)).toBe(150);
  });
});
