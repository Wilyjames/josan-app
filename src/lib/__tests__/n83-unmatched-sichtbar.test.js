// ============================================================
//  12.08 · DÉFAUT n°83 — LA FACTURE QUI NE TROUVAIT PAS SON CHANTIER
//  DISPARAISSAIT SANS UN MOT.
//
//  `buildGeld` range depuis toujours ces factures dans `unmatched` — une
//  liste qu'AUCUN écran ne lisait ; seuls les tests la connaissaient.
//  Mesuré le 12.08 : trois factures payées, 1 800 €, comptées nulle part et
//  signalées nulle part.
//
//  Le n°75 a supprimé UNE cause de non-rattachement (le fuseau horaire). Le
//  SILENCE, lui, restait entier — et il aurait survécu à la cause suivante.
//  Même famille que les n°31, n°52 et n°72 : une valeur construite, et
//  personne pour la consommer.
//
//  Ces bancs tiennent les deux moitiés : la facture est signalée, ET elle
//  dit POURQUOI — parce que corriger une période et corriger un nom de
//  chantier ne sont pas le même geste.
// ============================================================
import { describe, it, expect } from "vitest";
import { buildGeld } from "../geld.js";
import { emptyBlock } from "../woche.js";
import { mitStandardStammdaten } from "../stammdaten.js";

const TAG = "10.08-16.08.26";

/** Une semaine vivante : mardi 11.08, une personne, 7:30 h sur BAU-001. */
function daten() {
  const b = emptyBlock();
  b.titles[1] = "FINALTEST-BAU-001";
  b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "InfraGo" };
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[1] = { funktion: "100 SI", gemeldet: "Anna Weber", abgerechnet: "", auto: "" };
  return {
    stammdaten: mitStandardStammdaten({ ma: [{ id: "ma-1", name: "Anna Weber", funktion: "100 SI" }] }),
    weeks: [{ tag: TAG, monday: new Date(2026, 7, 10).toISOString(), blocks: [b] }],
  };
}

const facture = (over = {}) => ({
  id: "r1", nr: "FT-1", anr: "", baustelle: "FINALTEST-BAU-001",
  betrag: 900, bezahlt: true, von: "", bis: "", ...over,
});
const nichtZugeordnet = (r) => buildGeld(daten(), { rechnungen: [r] }, {}).unmatched;

describe("n°83 · une facture non rattachée se signale, et se motive", () => {
  it("① celle qui trouve son chantier ne figure pas dans la liste", () => {
    expect(nichtZugeordnet(facture())).toHaveLength(0);
  });

  it("② période hors sujet → signalée, motif « zeitraum »", () => {
    const [u] = nichtZugeordnet(facture({ von: "2026-08-20", bis: "2026-08-21" }));
    expect(u.grund).toBe("zeitraum");
    expect(u.eingNetto, "le montant qui ne compte nulle part").toBe(900);
    expect(u.von, "de quoi corriger sans rouvrir la fiche").toBe("2026-08-20");
  });

  it("③ chantier sans aucune Schicht qui compte → motif distinct", () => {
    const [u] = nichtZugeordnet(facture({ baustelle: "FINALTEST-BAU-INCONNU" }));
    expect(u.grund, "ce n'est pas la même correction qu'une période").toBe("baustelle_ohne_schichten");
    expect(u.baustelle).toBe("FINALTEST-BAU-INCONNU");
  });

  it("④ aucune cible du tout → on le dit aussi", () => {
    const [u] = nichtZugeordnet(facture({ baustelle: "", nr: "", anr: "" }));
    expect(u.grund).toBe("kein_ziel");
  });

  it("⑤ les trois motifs sont distincts — sinon l'écran dirait la même chose", () => {
    const g = [
      nichtZugeordnet(facture({ von: "2026-08-20", bis: "2026-08-21" }))[0].grund,
      nichtZugeordnet(facture({ baustelle: "AUTRE" }))[0].grund,
      nichtZugeordnet(facture({ baustelle: "", nr: "", anr: "" }))[0].grund,
    ];
    expect(new Set(g).size).toBe(3);
  });

  it("⑥ une facture NON payée n'est pas « non rattachée » — elle est une créance", () => {
    const g = buildGeld(daten(), { rechnungen: [facture({ bezahlt: false, baustelle: "AUTRE" })] }, {});
    expect(g.unmatched, "on ne réclame pas de rattacher ce qui n'est pas encaissé").toHaveLength(0);
    expect(g.forderungen).toHaveLength(1);
  });

  it("⑦ un montant nul ne réveille personne", () => {
    expect(nichtZugeordnet(facture({ betrag: 0, baustelle: "AUTRE" }))).toHaveLength(0);
  });

  it("⑧ l'écran a de quoi nommer la facture — id, n°, montant", () => {
    const [u] = nichtZugeordnet(facture({ baustelle: "AUTRE" }));
    expect(u.id).toBe("r1");
    expect(u.nr).toBe("FT-1");
    expect(u.quelle).toBe("manuell");
  });
});

// ============================================================
//  LA SUITE, MESURÉE LE MÊME JOUR : UNE ALARME QUI CRIE 324 NE DIT RIEN.
//
//  La liste rendue visible a immédiatement affiché **324 lignes** — le
//  registre couvre 2025 et au-delà, alors que deux semaines de 2026 sont
//  chargées. Ces factures n'ont jamais eu la moindre chance de trouver un
//  jour : ce n'est pas un défaut de rattachement, c'est une semaine absente.
//
//  `imBereich` sépare les deux. L'écran alarme sur ce qui est corrigeable,
//  et compte le reste à voix basse — sans rien cacher.
// ============================================================
describe("n°83 bis · l'alarme ne sonne que sur ce qui est corrigeable", () => {
  it("⑨ une facture d'un mois SANS semaine chargée n'est pas une faute", () => {
    const [u] = nichtZugeordnet(facture({ baustelle: "", nr: "R-2025", anr: "",
      von: "2025-12-14", bis: "2025-12-18" }));
    expect(u.imBereich, "aucune semaine de décembre 2025 n'est chargée").toBe(false);
  });

  it("⑩ …mais une période qui CHEVAUCHE les semaines chargées, si", () => {
    const [u] = nichtZugeordnet(facture({ baustelle: "", nr: "R-X", anr: "",
      von: "2026-08-10", bis: "2026-08-16" }));
    expect(u.imBereich, "elle visait une semaine qu'on a sous les yeux").toBe(true);
  });

  it("⑪ un chantier CONNU du plan met la facture en portée, même sans période", () => {
    const [u] = nichtZugeordnet(facture({ baustelle: "FINALTEST-BAU-001", von: "2026-12-01", bis: "2026-12-31" }));
    expect(u.imBereich, "le chantier existe : l'écart se corrige").toBe(true);
  });

  it("⑫ un chantier inconnu ET une période lointaine restent hors de portée", () => {
    const [u] = nichtZugeordnet(facture({ baustelle: "Pirmasens", von: "2025-12-14", bis: "2025-12-18" }));
    expect(u.imBereich).toBe(false);
  });
});
