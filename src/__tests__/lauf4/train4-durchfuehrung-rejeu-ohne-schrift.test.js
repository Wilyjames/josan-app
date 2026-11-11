// ============================================================
//  LAUF 4 · TÉMOIN — LE CONSTAT REJOUÉ NE RÉÉCRIT PLUS LE MAGASIN
//  (18.10.2026, train 4, colonne PRÜFSTAND, durchfuehrungRepository.setzen).
//
//  CE QUE LE BANC DES 28 JOURS A MESURÉ (04.12, geste M03) : AUDIT « aucune
//  entrée au journal » et NOTIFICATION « aucun avis n'est parti » sur un
//  geste qui rendait « ok ». La mesure directe a tranché la cause : le MÊME
//  constat rejoué ne journalisait pas (Q20, voulu) mais RÉÉCRIVAIT l'entrée
//  avec un `ts` neuf — le Verlauf disait la première main, le magasin la
//  seconde. Deux récits du même fait : exactement le défaut fermé sur
//  dateien.statusSetzen le 23.09 (Gate Sweep ⑦), resté ouvert ici alors que
//  le commentaire d'alors affirmait le magasin « déjà idempotent ».
//
//  LA RÈGLE POSÉE : la répétition se reconnaît avant l'écriture et rend la
//  pièce telle qu'elle est, avec la main qui a décidé.
//
//  ET LE VERROU DU MOIS PARLE D'ABORD (18.10, suite complète). La première
//  version de ce témoin étendait le n°465 (correctif K7 du 12.10, sur
//  rechnungRepository) jusqu'à « même sur un mois clos » — une clause à moi,
//  pas un Wortlaut. L'oracle de la famille des verrous (vt2609-welt :
//  « aucune ligne acceptée sans rien écrire » dans un mois clos) a compté la
//  porte comme acceptant sans écrire, et cette famille appartient à la
//  décision de phase F de Wilfrid. Dans un mois clos, la règle de correction
//  (korrekturKontext) juge donc AVANT la reconnaissance du no-op : refus ou
//  porte de service motivée, même pour une répétition.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { durchfuehrungRepository } from "../../modules/durchfuehrung/repository.js";
import { abschlussRepository } from "../../modules/abschluss/repository.js";
import { verlaufListe } from "../../lib/verlauf.js";
import { sGet } from "../../lib/storage.js";

const GESTE = (zusatz = {}) => ({
  tag: "2026-08-31", name: "Marek Essai", maId: "m98",
  schichtKey: "B01|2026-09-03|22:00-06:00", status: "durchgefuehrt",
  akteur: "Première Main", rolle: "einsatzleiter", baustelle: "B01",
  datumLabel: "03.09.", schichtDatum: "2026-09-03", ...zusatz,
});

describe("train 4 · durchfuehrung.setzen — le rejeu rend l'existant, il ne le réécrit pas", () => {
  it("premier constat : le magasin s'écrit ET le journal porte sa ligne", async () => {
    const r = await durchfuehrungRepository.setzen(GESTE());
    expect(r && r.st).toBe("durchgefuehrt");
    expect(r.unveraendert).toBe(false);
    const j = await verlaufListe("durchfuehrung");
    expect(j.some((e) => e.aktion === "durchfuehrung_durchgefuehrt"),
      "le premier constat laisse sa ligne (défaut n°62)").toBe(true);
  });

  it("rejeu identique : magasin identique à l'octet, pas de seconde ligne, la main d'origine reste", async () => {
    await durchfuehrungRepository.setzen(GESTE());
    const S1 = JSON.stringify(await sGet("state:durchfuehrung", {}));
    const j1 = (await verlaufListe("durchfuehrung")).length;
    await new Promise((x) => setTimeout(x, 5));
    const r = await durchfuehrungRepository.setzen(GESTE({ akteur: "Seconde Main" }));
    expect(r.unveraendert, "le no-op se nomme à l'appelant (K1690)").toBe(true);
    expect(r.akteur, "la pièce garde la main qui a décidé, pas le second clic").toBe("Première Main");
    expect(JSON.stringify(await sGet("state:durchfuehrung", {})),
      "un rejeu qui ne décide rien n'écrit rien — ni ts ni acteur").toBe(S1);
    expect((await verlaufListe("durchfuehrung")).length, "pas de ligne pour un no-op (Q20)").toBe(j1);
  });

  it("le verrou du mois parle AVANT le no-op : la répétition d'un mois clos suit la règle de correction", async () => {
    await durchfuehrungRepository.setzen(GESTE());
    const zu = await abschlussRepository.schliessen({ monat: "2026-09", schnappschuss: {},
      akteur: "Essai Master", rolle: "master", notiz: "LAUF 4 · témoin rejeu" });
    expect(zu && zu.monat, "le décor doit pouvoir clore le mois").toBe("2026-09");
    // L'oracle de la famille (vt2609-welt) exige qu'aucune porte d'argent
    // n'accepte sans écrire dans un mois clos : la répétition sans motif ni
    // rôle de correction est donc REFUSÉE par korrekturKontext, comme toute
    // écriture ; elle ne se glisse pas devant le verrou.
    await expect(durchfuehrungRepository.setzen(GESTE()))
      .rejects.toThrow();
  });

  // Les deux dernières clauses jouent dans UN AUTRE MOIS : la clause n°465
  // ci-dessus vient de clore septembre, et un vrai changement sur un mois
  // clos est une AUTRE règle (korrektur), pas celle que ces clauses mesurent.
  const OKT = { tag: "2026-09-28", schichtKey: "B01|2026-10-01|22:00-06:00",
    schichtDatum: "2026-10-01", datumLabel: "01.10." };

  it("l'autre bout : un VRAI changement s'écrit et se journalise encore", async () => {
    await durchfuehrungRepository.setzen(GESTE(OKT));
    const j1 = (await verlaufListe("durchfuehrung")).length;
    const r = await durchfuehrungRepository.setzen(GESTE({ ...OKT, status: "offen" }));
    expect(r).toBe(null);
    const S = await sGet("state:durchfuehrung", {});
    // La clef du magasin est celle de `dwKey` (tag_nomNormalise) — une clef
    // écrite à la main lisait undefined et la clause passait À VIDE.
    const { dwKey } = await import("../../modules/durchfuehrung/logic.js");
    const k = S[dwKey(OKT.tag, "Marek Essai")];
    expect(k, "l'entrée du magasin se lit par la vraie clef").toBeTruthy();
    expect(k.schichten[OKT.schichtKey], "le retrait retire").toBeUndefined();
    expect((await verlaufListe("durchfuehrung")).length, "le retrait laisse sa ligne").toBe(j1 + 1);
  });

  it("et une NOTE changée est une décision (S68) : elle s'écrit et se journalise", async () => {
    await durchfuehrungRepository.setzen(GESTE(OKT));
    const j1 = (await verlaufListe("durchfuehrung")).length;
    const r = await durchfuehrungRepository.setzen(GESTE({ ...OKT, notiz: "contrôlé sur place" }));
    expect(r.unveraendert).toBe(false);
    expect(r.notiz).toBe("contrôlé sur place");
    expect((await verlaufListe("durchfuehrung")).length).toBe(j1 + 1);
  });
});
