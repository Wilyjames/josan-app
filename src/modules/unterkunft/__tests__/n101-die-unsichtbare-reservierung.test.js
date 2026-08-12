// ============================================================
//  12.08 · DÉFAUT n°101 — LA RÉSERVATION QU'ON ENREGISTRE ET QU'ON NE REVOIT
//  JAMAIS.
//
//  Trouvé en jouant S-042, dont le sujet EST une attribution avec date de
//  début. Geste : Zuordnung FINALTEST-UK-01 ↔ FINALTEST-BAU-002, du 17.08,
//  2 places. Nous sommes le 12.08. Résultat à l'écran :
//
//      « ZUORDNUNGEN BAUSTELLE ↔ UNTERKUNFT (2) »   ← le compteur la compte
//      GEDECKT de BAU-002 : 0 → 2                    ← le besoin la compte
//      la table                                      ← UNE seule ligne
//
//  Le filtre exigeait un chevauchement avec AUJOURD'HUI. La réservation était
//  écrite, comptée deux fois, et introuvable : ni relisible, ni modifiable,
//  ni clôturable. Le seul indice était un compteur qui disait 2 au-dessus
//  d'une table qui en montrait 1.
//
//  Or planifier un logement, c'est par nature écrire une date FUTURE. Le
//  module cachait exactement ce pour quoi il existe.
//
//  Ce que le banc garde : la liste montrée et le compteur portent sur LE MÊME
//  ensemble, et chaque ligne sait dire pourquoi elle ne pèse pas encore.
// ============================================================
import { describe, it, expect } from "vitest";
import { zuordnungLage, zuordnungenJeUnterkunft, kapazitaetsBilanz } from "../logic.js";

const HEUTE = "2026-08-12";
const UK = { id: "u1", name: "FINALTEST-UK-01", plaetze: 12, status: "Aktiv" };
const LAUFEND = { id: "z1", unterkunftId: "u1", baustelle: "FINALTEST-BAU-001",
  von: "2026-08-11", bis: "", geplant: 3, tatsaechlich: 0, beendet: false };
const KUENFTIG = { id: "z2", unterkunftId: "u1", baustelle: "FINALTEST-BAU-002",
  von: "2026-08-17", bis: "", geplant: 2, tatsaechlich: 0, beendet: false };
const VERGANGEN = { id: "z3", unterkunftId: "u1", baustelle: "FINALTEST-BAU-003",
  von: "2026-07-01", bis: "2026-07-31", geplant: 4, tatsaechlich: 4, beendet: false };
const BEENDET = { id: "z4", unterkunftId: "u1", baustelle: "FINALTEST-BAU-004",
  von: "2026-08-01", bis: "", geplant: 1, tatsaechlich: 1, beendet: true };

describe("n°101 · une réservation future se voit, et se dit", () => {
  it("① le cas du défaut : la réservation du 17.08 est DANS la liste", () => {
    const liste = zuordnungenJeUnterkunft([LAUFEND, KUENFTIG], "u1");
    expect(liste).toHaveLength(2);
    expect(liste.map((z) => z.baustelle))
      .toEqual(["FINALTEST-BAU-001", "FINALTEST-BAU-002"]); // ordre du temps
  });

  it("② …et elle se dit « bevorstehend », au lieu de disparaître", () => {
    expect(zuordnungLage(KUENFTIG, HEUTE)).toBe("bevorstehend");
    expect(zuordnungLage(LAUFEND, HEUTE)).toBe("laufend");
    expect(zuordnungLage(VERGANGEN, HEUTE)).toBe("abgelaufen");
    expect(zuordnungLage(BEENDET, HEUTE)).toBe("beendet");
  });

  it("③ L'INVARIANT : la table montre exactement ce que le compteur compte", () => {
    const alle = [LAUFEND, KUENFTIG, VERGANGEN, BEENDET];
    // Le compteur de la section, tel qu'il est écrit dans l'écran.
    const gezaehlt = alle.filter((z) => !z.beendet).length;
    const gezeigt = zuordnungenJeUnterkunft(alle, "u1").length;
    expect(gezeigt, "un compteur qui dit 3 au-dessus d'une table qui en montre 1")
      .toBe(gezaehlt);
  });

  it("④ ce qui ne compte PAS encore ne pèse pas sur la capacité — S-042 ①", () => {
    // La réservation commence le 17 : aujourd'hui la maison a toujours 9 places.
    const b = kapazitaetsBilanz(UK, [LAUFEND, KUENFTIG], HEUTE);
    expect(b.geplant, "3, pas 5").toBe(3);
    expect(b.frei, "9, pas 7").toBe(9);
  });

  it("⑤ …et le 17.08, elle pèse : −2 exactement — S-042 ⑤", () => {
    const b = kapazitaetsBilanz(UK, [LAUFEND, KUENFTIG], "2026-08-17");
    expect(b.geplant).toBe(5);
    expect(b.frei, "9 − 2").toBe(7);
  });

  it("⑥ une Zuordnung close reste close — on ne ressuscite rien", () => {
    const liste = zuordnungenJeUnterkunft([LAUFEND, BEENDET], "u1");
    expect(liste).toHaveLength(1);
    expect(liste[0].id).toBe("z1");
  });

  it("⑦ chaque maison ne voit que les siennes", () => {
    const fremd = { ...KUENFTIG, id: "z9", unterkunftId: "u2" };
    expect(zuordnungenJeUnterkunft([LAUFEND, fremd], "u1")).toHaveLength(1);
    expect(zuordnungenJeUnterkunft([LAUFEND, fremd], "u2")).toHaveLength(1);
  });

  it("⑧ une période passée mais non close se voit encore — sinon elle est perdue", () => {
    // C'est le pendant du ① : ce qui est fini par la DATE mais pas par le
    // geste reste à l'écran, avec sa mention, tant que personne ne l'a close.
    const liste = zuordnungenJeUnterkunft([VERGANGEN], "u1");
    expect(liste).toHaveLength(1);
    expect(zuordnungLage(liste[0], HEUTE)).toBe("abgelaufen");
  });
});
