// ============================================================
//  Test final 11.08 · DÉFAUT n°70
//  « L'heure qui n'était plus à personne. »
//
//  Chaîne mesurée en production, de bout en bout :
//   ① FINALTEST-MA-03 demande d'échanger sa Schicht du 11.08 (07:00-15:00) ;
//   ② FINALTEST-MA-05 donne son aval — `kollegeAntwort: "ja"`, 15:21 ;
//   ③ l'Einsatzleitung clique « Tausch jetzt im Plan eintragen » ;
//   ④ le plan change bien : la carte porte FINALTEST-MA-05 … **0/1** ;
//   ⑤ `conf2` n'a AUCUNE clé pour MA-05 — pas une entrée vide : rien ;
//   ⑥ la paie perd l'heure : le mois passe de 5 à 4 Einsätze, sans un mot ;
//   ⑦ et MA-05 ne peut pas rattraper — son clic est refusé :
//      « Die Schicht ist vorbei — nachträglich bestätigt nur die Einsatzleitung ».
//
//  La règle du ⑦ est JUSTE (le propriétaire, 11.08). Le défaut n'est pas la porte :
//  c'est que personne ne la franchissait à la place du repreneur, alors qu'il
//  avait dit oui et que l'Einsatzleitung venait précisément d'agir.
//
//  On ne contourne donc rien : la confirmation est posée PAR l'Einsatzleitung,
//  avec motif citant la Zusage, et une source qui dit d'où elle vient.
// ============================================================
import { describe, it, expect } from "vitest";
import { BESTAETIGUNG_QUELLEN, QUELLE_WORT, rueckwirkendFehler } from "../versionierung.js";

describe("n°70 · la Zusage d'un échange est une source de confirmation", () => {
  it("`tausch` est une source déclarée — sinon elle devait se déguiser", () => {
    expect(BESTAETIGUNG_QUELLEN).toContain("tausch");
  });

  it("elle porte un mot qui dit d'où elle vient", () => {
    expect(QUELLE_WORT.tausch).toBe("Zusage beim Schichttausch");
    // et elle ne se confond avec aucune autre : « manuell » aurait effacé
    // l'origine, et le Verlauf n'aurait plus su qui avait dit oui.
    expect(new Set(Object.values(QUELLE_WORT)).size).toBe(BESTAETIGUNG_QUELLEN.length);
  });

  it("chaque source déclarée a son mot — aucune muette", () => {
    for (const q of BESTAETIGUNG_QUELLEN) expect(QUELLE_WORT[q], q).toBeTruthy();
  });
});

describe("n°70 · le verrou rétroactif reste entier — on passe PAR lui", () => {
  const ok = { istEinsatzleiter: true, grund: "Schichttausch: übernommen von X (Zusage 11.08.)", quelle: "tausch" };

  it("l'Einsatzleitung, un motif, une source → recevable", () => {
    expect(rueckwirkendFehler(ok)).toBe(null);
  });

  it("sans l'Einsatzleitung → refusé, quelle que soit la source", () => {
    expect(rueckwirkendFehler({ ...ok, istEinsatzleiter: false }))
      .toMatch(/nur der Einsatzleiter/);
  });

  it("sans motif → refusé : une confirmation muette n'est pas explicable", () => {
    expect(rueckwirkendFehler({ ...ok, grund: "" })).toMatch(/Grund ist Pflicht/);
  });

  it("une source inventée reste refusée — `tausch` n'ouvre pas la porte à tout", () => {
    expect(rueckwirkendFehler({ ...ok, quelle: "irgendwas" })).toMatch(/Quelle fehlt/);
  });
});
