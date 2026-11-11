// ============================================================
//  PR-lohn-l-02 (.rouge) — `azkEntscheidUebersicht` (carte « AZK-Entscheid » du Lohn-Monat)
//  DONNE TOUS LES EINSÄTZE DE LA MAISON À CHAQUE MITARBEITER.
//  Wortlaut (44) : « PERFORMANCE (pas de double calcul …) ».
//  src/modules/lohn/azkAuszahlungMonat.js:219, 227, 228, 232, 234 passent `einsaetze` (tout le monde)
//  à nachweisAufteilung / nachweisMonat / azkVormonatAufbauFuer / azkVormonatAuto, qui filtrent chacun
//  par `gleicherName(e.name, name)` — alors que la sœur `azkAuszahlungJeMa` (même fichier, l. 94-103,
//  correction D19-G1 du 05.11 « Lohn-Monatswechsel 2,8 s ») ne donne que les Einsätze DU Mitarbeiter
//  (`einsaetzeJeName`). Mesuré à une ouverture de Lohn (automatisch), mois plein inventé :
//  azkEntscheidUebersicht 435 ms sur 1 290 ms de script ; nachweisMonat 1 067 appels ;
//  gleicherName 1 660 737 appels ; namensSchluessel 3 680 479 appels.
//  Preuve sans horloge : on compte les comparaisons de noms.
// ============================================================
import { describe, it, expect, vi, beforeEach } from "vitest";

const Z = vi.hoisted(() => ({ gleicherName: 0 }));
vi.mock("../../lib/format.js", async (original) => {
  const m = await original();
  return { ...m, gleicherName: (a, b) => { Z.gleicherName++; return m.gleicherName(a, b); } };
});

const { azkEntscheidUebersicht, azkAuszahlungJeMa } = await import("../../modules/lohn/azkAuszahlungMonat.js");
const { lohnEinsaetzeAus } = await import("../../modules/lohn/lohnMonatQuelle.js");
const { moisPleinDaten } = await import("./lohn-l-monde.js");

const MONAT = "2026-10";
function welt(personen) {
  const { data, sd, bank } = moisPleinDaten({ personen, wochen: 9, erster: "2026-09-07" });
  return { sd, einsaetze: lohnEinsaetzeAus(data), personal: bank };
}

describe("PR-lohn-l-02 — AZK-Entscheid : le coût suit le nombre d'Einsätze, pas personnes × Einsätze", () => {
  beforeEach(() => { Z.gleicherName = 0; });
  // BORNES (posées ici, mesurées le 11.11 sur la candidate du train 30) : la sœur corrigée fait 64 comparaisons par Einsatz
  // et × 2,9 quand on double les personnes (et donc les Einsätze) ; la carte AZK-Entscheid en fait 1 067 et × 3,97.
  // Borne commune : ≤ 100 par Einsatz, ≤ × 3,2 — la sœur passe, la carte non.
  it("témoin : la sœur azkAuszahlungJeMa (D19-G1) — doubler les personnes ne quadruple pas les comparaisons (≤ × 3,2)", () => {
    const a = welt(30); Z.gleicherName = 0; azkAuszahlungJeMa({ monat: MONAT, sd: a.sd, einsaetze: a.einsaetze, personal: a.personal }); const n30 = Z.gleicherName;
    const b = welt(60); Z.gleicherName = 0; azkAuszahlungJeMa({ monat: MONAT, sd: b.sd, einsaetze: b.einsaetze, personal: b.personal }); const n60 = Z.gleicherName;
    expect(n60).toBeLessThanOrEqual(Math.max(1, n30) * 3.2);
    expect(n60 / b.einsaetze.length).toBeLessThanOrEqual(100);
  });
  it("ROUGE : azkEntscheidUebersicht — 60 personnes coûtent au plus 3,2 × 30 personnes (aujourd'hui × 3,97)", () => {
    const a = welt(30); Z.gleicherName = 0; azkEntscheidUebersicht({ monat: MONAT, sd: a.sd, einsaetze: a.einsaetze, personal: a.personal }); const n30 = Z.gleicherName;
    const b = welt(60); Z.gleicherName = 0; azkEntscheidUebersicht({ monat: MONAT, sd: b.sd, einsaetze: b.einsaetze, personal: b.personal }); const n60 = Z.gleicherName;
    expect(n30).toBeGreaterThan(0);
    expect(n60).toBeLessThanOrEqual(n30 * 3.2);
  });
  it("ROUGE : azkEntscheidUebersicht — au plus 100 comparaisons de noms par Einsatz de la liste (aujourd'hui 1 067)", () => {
    const b = welt(60); Z.gleicherName = 0;
    azkEntscheidUebersicht({ monat: MONAT, sd: b.sd, einsaetze: b.einsaetze, personal: b.personal });
    expect(Z.gleicherName / b.einsaetze.length).toBeLessThanOrEqual(100);
  });
});
