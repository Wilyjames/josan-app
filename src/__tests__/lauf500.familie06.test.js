// ============================================================
//  500 SCÉNARIOS — FAMILLE 06, « Kraftstoff, Tankbelege et anomalies »
//  (S126 → S150).
//
//  Contrôles obligatoires, mot pour mot :
//   · le repository doit bloquer une demande invalide MÊME SI L'UI EST
//     CONTOURNÉE ;
//   · les relances 3/7/14 jours ne doivent pas se dupliquer ;
//   · un Belegverlust ne doit pas devenir dette ou remboursement
//     automatique ;
//   · un Lohnabzug ne doit JAMAIS être appliqué deux fois ;
//   · un Tankbeleg ne doit pas produire DEUX coûts via deux Zuordnungen
//     concurrentes.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet, sSet } from "../lib/storage.js";
import { kraftstoffRepository, FUELREQ_KEY } from "../modules/kraftstoff/repository.js";
import { belegDifferenz, saldoAus, belegFehlt, belegFehltSeitTagen, MAHN_STUFEN,
  ocrSummeAusTexten, ocrBetragAusText, ocrAbweichung } from "../modules/kraftstoff/logic.js";
import { plausibilitaet, belegverlustPruefung, gruppierbar } from "../modules/kraftstoff/plausibilitaet.js";
import { notificationsRepository, _resetDemo } from "../modules/notifications/repository.js";

beforeEach(async () => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo && _resetDemo();
});

/** Une demande acceptée, avec sa transaction et son Beleg « fehlt ». */
async function freigegeben({ betrag = 45, maId = "m1", maName = "Anna Muster" } = {}) {
  const a = await kraftstoffRepository.einreichen({ id: "a1", maId, maName,
    kmEinfach: 60, hinRueck: true, betragVorschlag: betrag, status: "eingereicht",
    schichtInfo: { baustelle: "Kaiserslautern Hbf", datum: "2026-08-10" } });
  await kraftstoffRepository.annehmen({ anfrageId: a.id, betragFreigegeben: betrag,
    notiz: "ok", bearbeiter: "KM" });
  const S = await sGet(FUELREQ_KEY, {});
  return { anfrage: S.anfragen.find((x) => x.id === a.id),
    transaktion: S.transaktionen.find((t) => t.anfrageId === a.id),
    beleg: S.belege.find((b) => b.transaktionId === (S.transaktionen.find((t) => t.anfrageId === a.id) || {}).id) };
}

describe("S126 · demande normale après confirmation", () => {
  it("acceptée : une transaction et un Beleg « fehlt » naissent ensemble", async () => {
    const r = await freigegeben();
    expect(r.anfrage.status).toBe("angenommen");
    expect(r.transaktion, "l'argent part").toBeTruthy();
    expect(r.beleg && r.beleg.status, "et l'app attend son justificatif").toBe("fehlt");
  });
});

describe("S127 · demande AVANT confirmation", () => {
  // TROUVÉ ICI : le repository acceptait une demande SANS Mitarbeiter.
  // L'écran passait toujours l'identité, donc ça ne se voyait pas — mais la
  // règle n'existait nulle part, et le contrôle de la famille l'exige :
  // « bloquer même si l'UI est contournée ».
  it("une demande sans Mitarbeiter est refusée par le REPOSITORY", async () => {
    await expect(kraftstoffRepository.einreichen({ id: "x", kmBerechnet: 10 }))
      .rejects.toThrow(/ohne Mitarbeiter/);
    expect((await sGet(FUELREQ_KEY, { anfragen: [] })).anfragen || [],
      "et rien n'a été écrit").toHaveLength(0);
  });
  it("avec le seul NOM, elle passe — tous les Mitarbeiter n'ont pas de compte", async () => {
    const a = await kraftstoffRepository.einreichen({ maName: "Anna Muster", kmBerechnet: 10 });
    expect(a.status).toBe("eingereicht");
  });
});

describe("S128 · demande après Storno", () => {
  it("une demande déjà traitée ne se retraite pas — le repository le dit", async () => {
    const r = await freigegeben();
    await expect(kraftstoffRepository.annehmen({ anfrageId: r.anfrage.id,
      betragFreigegeben: 40, notiz: "encore", bearbeiter: "KM" }))
      .rejects.toThrow(/bereits bearbeitet/);
  });
  it("refuser une demande déjà acceptée est refusé aussi", async () => {
    const r = await freigegeben();
    await expect(kraftstoffRepository.ablehnen({ anfrageId: r.anfrage.id,
      grund: "trop tard", bearbeiter: "KM" })).rejects.toThrow();
  });
});

describe("S129 · demande DUPLIQUÉE", () => {
  it("deux demandes le même jour pour le même véhicule se GROUPENT — le doublon se voit", () => {
    const g = gruppierbar([
      { id: "a1", datum: "2026-08-10", fahrzeugId: "fz1", betragVorschlag: 45 },
      { id: "a2", datum: "2026-08-10", fahrzeugId: "fz1", betragVorschlag: 45 },
    ], { nach: "auto" });
    expect(g).toHaveLength(1);
    expect(g[0].anzahl).toBe(2);
    expect(g[0].summe).toBe(90);
  });
});

describe("S130 · montant TRÈS supérieur au calcul", () => {
  it("le score s'alarme, et il DIT pourquoi", () => {
    const p = plausibilitaet({ betragFreigegeben: 250, kmBerechnet: 15, datum: "2026-08-10" });
    expect(p.stufe, "un point « hoch » sort du plausible").not.toBe("plausibel");
    expect(p.punkte.length, "chaque point porte son motif").toBeGreaterThan(0);
    expect(p.punkte.map((x) => x.grund).join(" ")).toMatch(/€/);
  });
  it("un gros montant SANS distance calculée est signalé pour ce qu'il est", () => {
    const p = plausibilitaet({ betragFreigegeben: 180, kmBerechnet: 0, datum: "2026-08-10" });
    expect(p.punkte.map((x) => x.grund).join(" ")).toMatch(/ohne berechnete Strecke/);
  });
});

describe("S131 · montant inférieur au besoin", () => {
  it("moins que prévu n'est pas une anomalie — on ne crie pas pour une économie", () => {
    const p = plausibilitaet({ betragVorschlag: 60, betragFreigegeben: 55,
      kmEinfach: 80, hinRueck: true, datum: "2026-08-10" });
    expect(p.stufe).toBe("plausibel");
  });
});

describe("S132 · adresse Baustelle incorrecte", () => {
  it("sans chantier ni véhicule, une demande ne se groupe avec RIEN", () => {
    expect(gruppierbar([
      { id: "a1", datum: "2026-08-10", betragVorschlag: 40 },
      { id: "a2", datum: "2026-08-10", betragVorschlag: 40 }], { nach: "auto" })).toHaveLength(0);
  });
});

describe("S133 · Fahrgemeinschaft validée avec PLUSIEURS demandes", () => {
  it("les demandes de la même Fahrgemeinschaft se rassemblent, avec leur total", () => {
    const g = gruppierbar([1, 2, 3].map((n) => ({ id: "a" + n, datum: "2026-08-10",
      fgId: "fg1", schichtInfo: { baustelle: "KL Hbf" }, betragFreigegeben: 30 })), { nach: "auto" });
    expect(g).toHaveLength(1);
    expect(g[0].art).toBe("fahrgemeinschaft");
    expect(g[0].summe).toBe(90);
  });
});

describe("S134 · ticket unique correct", () => {
  it("un Beleg déposé n'attend plus rien", async () => {
    const r = await freigegeben({ betrag: 45 });
    await kraftstoffRepository.belegEinreichen({ maId: "m1", transaktionId: r.transaktion.id,
      dateiId: "d1", belegBetrag: 45 });
    const S = await sGet(FUELREQ_KEY, {});
    const b = S.belege.find((x) => x.transaktionId === r.transaktion.id);
    expect(b.status).not.toBe("fehlt");
    expect(b.belegBetrag).toBe(45);
  });
});

describe("S135 · multi-upload de 3 tickets PDF", () => {
  it("trois tickets font UN montant : leur somme", () => {
    expect(ocrSummeAusTexten(["Summe 20,00 EUR", "Gesamt 15,50 EUR", "Total 9,50 EUR"])).toBe(45);
  });
  it("aucun montant lisible : null, pas zéro — l'absence n'est pas un chiffre", () => {
    expect(ocrSummeAusTexten(["blabla", ""])).toBe(null);
    expect(ocrSummeAusTexten([])).toBe(null);
  });
});

describe("S136 · l'OCR détecte 2 montants sur un document", () => {
  it("le mot-clé décide : « Summe » l'emporte sur un montant isolé", () => {
    const b = ocrBetragAusText("Diesel 1,79\nSumme 62,40 EUR");
    expect(b).toBe(62.4);
  });
  it("l'écart entre saisie et lecture est SIGNALÉ, jamais arbitré tout seul", () => {
    const a = ocrAbweichung({ belegBetrag: 45.00, ocrBetrag: 62.40 });
    expect(a).toBeTruthy();
    expect(a.differenz).toBeCloseTo(17.4, 2);
  });
});

describe("S137 · ticket déjà utilisé dans une autre demande", () => {
  it("chaque transaction porte SON Beleg — un dépôt ne touche pas l'autre", async () => {
    const r1 = await freigegeben({ betrag: 45 });
    const S0 = await sGet(FUELREQ_KEY, {});
    await sSet(FUELREQ_KEY, { ...S0,
      anfragen: [...S0.anfragen, { id: "a2", maId: "m1", maName: "Anna Muster",
        status: "freigegeben", betragFreigegeben: 30 }],
      transaktionen: [...S0.transaktionen, { id: "t2", anfrageId: "a2", maId: "m1", betrag: 30 }],
      belege: [...S0.belege, { id: "b2", transaktionId: "t2", status: "fehlt" }] });
    await kraftstoffRepository.belegEinreichen({ maId: "m1", transaktionId: r1.transaktion.id,
      dateiId: "d1", belegBetrag: 45 });
    const S = await sGet(FUELREQ_KEY, {});
    expect(S.belege.find((b) => b.id === "b2").status, "l'autre attend toujours").toBe("fehlt");
  });
});

describe("S138 · ticket HORS PÉRIODE", () => {
  it("un ticket loin de la Schicht est signalé par le score", () => {
    // les DEUX dates sont nécessaires : sans celle de la Schicht, on ne
    // peut pas dire qu'un ticket est « loin » — et on ne le devine pas.
    const p = plausibilitaet({ betragFreigegeben: 45, kmBerechnet: 130 },
      { belegDatum: "2026-07-02", schichtDatum: "2026-08-10" });
    expect(p.stufe).not.toBe("plausibel");
    expect(p.punkte.map((x) => x.grund).join(" ")).toMatch(/Tage auseinander/);
    const ohne = plausibilitaet({ betragFreigegeben: 45, kmBerechnet: 130 },
      { belegDatum: "2026-07-02" });
    expect(ohne.stufe, "une seule date : aucun verdict inventé").toBe("plausibel");
  });
});

describe("S139 · mauvais type de carburant · S140 · mauvais Fahrzeug", () => {
  it("l'écart versé ↔ prouvé se calcule dans le bon sens, quel qu'en soit le motif", () => {
    expect(belegDifferenz(60, 45), "il a dépensé plus : on lui doit 15").toBe(15);
    expect(belegDifferenz(30, 45), "il a dépensé moins : il doit 15").toBe(-15);
  });
  it("le solde d'un compte est la somme de ses mouvements, jamais un cumul deviné", () => {
    expect(saldoAus([{ betrag: -15 }, { betrag: 15 }])).toBe(0);
    expect(saldoAus([{ betrag: -15 }, { betrag: -20 }])).toBe(-35);
    expect(saldoAus([])).toBe(0);
  });
});

describe("S141/S142/S143 · Beleg manquant à J+3, J+7, J+14", () => {
  it("les trois paliers existent, avec une priorité qui MONTE", () => {
    expect(MAHN_STUFEN.map((m) => m.tage)).toEqual([3, 7, 14]);
    expect(MAHN_STUFEN.map((m) => m.prioritaet)).toEqual(["normal", "wichtig", "kritisch"]);
  });
  it("l'ancienneté se compte depuis l'envoi de l'argent", () => {
    const a = { transaktion: { gesendetAm: "2026-08-01T08:00:00Z" }, beleg: { status: "fehlt" } };
    expect(belegFehltSeitTagen(a, new Date("2026-08-08T08:00:00Z"))).toBe(7);
  });
  it("un Beleg déposé ne se relance plus, même très ancien", () => {
    const a = { transaktion: { gesendetAm: "2026-07-01T08:00:00Z" },
      beleg: { status: "geprueft", belegBetrag: 45 } };
    expect(belegFehlt(a)).toBe(false);
    expect(belegFehltSeitTagen(a, new Date("2026-08-10T08:00:00Z"))).toBe(null);
  });
  it("LES RELANCES NE SE DUPLIQUENT PAS : l'id est déterministe", async () => {
    const r = await freigegeben();
    const belegId = r.beleg.id;
    await kraftstoffRepository.erinnern({ belegId });
    await kraftstoffRepository.erinnern({ belegId });
    await kraftstoffRepository.erinnern({ belegId });
    const l = await notificationsRepository.list({ art: "ma", id: "m1" });
    const gleiche = l.filter((n) => n.id === "beleg-fehlt:" + belegId);
    expect(gleiche, "trois relances, UNE cloche — elle se remplace").toHaveLength(1);
  });
});

describe("S144 · Belegverlust — le premier du mois", () => {
  it("le premier passe, et il ne crée NI dette NI remboursement", () => {
    const p = belegverlustPruefung({ maId: "m1", monat: "2026-08", verlauf: [] });
    expect(p.erlaubt).toBe(true);
    expect(p.erzeugtSchuld, "jamais une dette automatique").toBe(false);
    expect(p.inErstattungStatistik, "et hors des remboursements justifiés").toBe(false);
  });
  it("il s'enregistre, et il marque la demande", async () => {
    const r = await freigegeben();
    await kraftstoffRepository.belegverlustErfassen(
      { transaktionId: r.transaktion.id, grund: "Beleg im Regen verloren" }, "KM", "kraftstoff");
    const S = await sGet(FUELREQ_KEY, {});
    expect(S.belegverluste).toHaveLength(1);
    // ------------------------------------------------------------
    //  BUGS-947 L07, 16.10.2026 — TEMOIN RETOURNE, ET CE QU IL GARDE.
    //
    //  Cette ligne cherchait la demande par l id « a1 » recopie en dur, que le
    //  montage passait a `einreichen`. Le correctif S152-8 — « la maison pose
    //  l identite, pas le client » — fait desormais poser l `id` et le `status`
    //  par le depot : une demande ne peut plus naitre avec un identifiant
    //  choisi, ni deja « angenommen ». `find` rendait donc `undefined`, et la
    //  lecture de `.belegVerlust` levait un TypeError.
    //
    //  CE QUE LA NOUVELLE FORME GARDE, et c est tout ce que cette clause
    //  mesurait : le Belegverlust est enregistre (`belegverluste` en porte un),
    //  LA DEMANDE EST MARQUEE (`belegVerlust === true`), et AUCUN mouvement
    //  d argent n est cree. Les trois garanties sont intactes. Seule change la
    //  facon de RETROUVER la demande : par l id que la porte a rendu, et non
    //  par un litteral. Ce n est pas une mise a vide, et ce n est pas un
    //  affaiblissement — c est la meme question posee a la bonne piece.
    //
    //  Le reste de ce fichier le faisait DEJA ainsi (`a.id`, `r.anfrage.id`) :
    //  cette ligne etait la seule a avoir recopie « a1 ». Et dans tout le
    //  depot, ce fichier est le seul qui choisisse l id d une demande — mesure
    //  faite avant de toucher quoi que ce soit.
    // ------------------------------------------------------------
    expect(S.anfragen.find((a) => a.id === r.anfrage.id).belegVerlust).toBe(true);
    // et AUCUN mouvement d'argent n'a été créé
    expect((S.bewegungen || []).filter((b) => b.grund === "belegverlust")).toHaveLength(0);
  });
});

describe("S145 · Belegverlust — le DEUXIÈME du mois", () => {
  it("refusé, et le refus dit combien de fois et sur quelle limite", async () => {
    const r = await freigegeben();
    await kraftstoffRepository.belegverlustErfassen(
      { transaktionId: r.transaktion.id, grund: "verloren" }, "KM", "kraftstoff");
    const S = await sGet(FUELREQ_KEY, {});
    await sSet(FUELREQ_KEY, { ...S,
      transaktionen: [...S.transaktionen, { id: "t2", anfrageId: "a1", maId: "m1", betrag: 40 }] });
    await expect(kraftstoffRepository.belegverlustErfassen(
      { transaktionId: "t2", grund: "schon wieder" }, "KM", "kraftstoff"))
      .rejects.toThrow(/bereits 1× .* Grenze 1\/Monat/);
  });
  it("UN AUTRE PROFIL est refusé — le repository, pas l'écran", async () => {
    const r = await freigegeben();
    await expect(kraftstoffRepository.belegverlustErfassen(
      { transaktionId: r.transaktion.id, grund: "x" }, "Dispo", "einsatzleiter"))
      .rejects.toThrow(/NUR der Kraftstoff-Manager/);
  });
  it("sans motif, refusé — un Belegverlust sans raison n'est pas relisible", async () => {
    const r = await freigegeben();
    await expect(kraftstoffRepository.belegverlustErfassen(
      { transaktionId: r.transaktion.id, grund: "" }, "KM", "kraftstoff"))
      .rejects.toThrow(/Grund/);
  });
});

describe("S146 · différence POSITIVE (il a avancé de sa poche)", () => {
  // L'app ne VERSE JAMAIS d'argent toute seule. Un écart positif est un
  // remboursement à décider, pas une écriture automatique : le compte du
  // Mitarbeiter ne devient pas créditeur sans que personne n'ait tranché.
  // Ce que l'app doit garantir, c'est que l'écart SE VOIT.
  it("le compte ne se crédite pas tout seul — mais l'écart est calculé et lisible", async () => {
    const r = await freigegeben({ betrag: 45 });
    await kraftstoffRepository.belegEinreichen({ maId: "m1", transaktionId: r.transaktion.id,
      dateiId: "d1", belegBetrag: 58 });
    await kraftstoffRepository.belegPruefen({ belegId: r.beleg.id, betragFinal: 58,
      ocrUebernommen: false, bearbeiter: "KM" });
    const S = await sGet(FUELREQ_KEY, {});
    expect(saldoAus((S.bewegungen || []).filter((b) => b.maId === "m1")),
      "aucun versement automatique").toBe(0);
    const b = S.belege.find((x) => x.id === r.beleg.id);
    expect(b.belegBetrag, "le montant prouvé est enregistré tel quel").toBe(58);
    expect(belegDifferenz(b.belegBetrag, 45), "et l'écart se calcule : 13 € avancés").toBe(13);
  });
});

describe("S147 · différence NÉGATIVE à compléter", () => {
  it("il a dépensé moins : le compte lui est débiteur", async () => {
    const r = await freigegeben({ betrag: 45 });
    await kraftstoffRepository.belegEinreichen({ maId: "m1", transaktionId: r.transaktion.id,
      dateiId: "d1", belegBetrag: 32 });
    await kraftstoffRepository.belegPruefen({ belegId: r.beleg.id, betragFinal: 32,
      ocrUebernommen: false, bearbeiter: "KM" });
    const S = await sGet(FUELREQ_KEY, {});
    expect(saldoAus((S.bewegungen || []).filter((b) => b.maId === "m1"))).toBe(-13);
  });
});

describe("S148 · proposition de Lohnabzug", () => {
  it("proposée, elle attend la Lohnbuchhaltung — elle ne s'applique pas seule", async () => {
    const r = await freigegeben({ betrag: 45 });
    await kraftstoffRepository.belegEinreichen({ maId: "m1", transaktionId: r.transaktion.id,
      dateiId: "d1", belegBetrag: 20 });
    await kraftstoffRepository.belegPruefen({ belegId: r.beleg.id, betragFinal: 20,
      ocrUebernommen: false, bearbeiter: "KM" });
    const v = await kraftstoffRepository.lohnabzugVorschlagen({ maId: "m1",
      maName: "Anna Muster", monat: "2026-08", bearbeiter: "KM", grund: "Tankbeleg-Differenz" });
    expect(v.status).toBe("vorgeschlagen");
    const S = await sGet(FUELREQ_KEY, {});
    expect(saldoAus((S.bewegungen || []).filter((b) => b.maId === "m1")),
      "tant que le Lohn n'a pas confirmé, le compte ne bouge pas").toBe(-25);
  });
});

describe("S149 · Lohnabzug confirmé DEUX FOIS", () => {
  it("la seconde confirmation ne retire pas l'argent une seconde fois", async () => {
    const r = await freigegeben({ betrag: 45 });
    await kraftstoffRepository.belegEinreichen({ maId: "m1", transaktionId: r.transaktion.id,
      dateiId: "d1", belegBetrag: 20 });
    await kraftstoffRepository.belegPruefen({ belegId: r.beleg.id, betragFinal: 20,
      ocrUebernommen: false, bearbeiter: "KM" });
    const v = await kraftstoffRepository.lohnabzugVorschlagen({ maId: "m1",
      maName: "Anna Muster", monat: "2026-08", bearbeiter: "KM", grund: "Differenz" });
    await kraftstoffRepository.lohnabzugBestaetigen({ id: v.id, bearbeiter: "Lohn", monat: "2026-08" });
    const nach1 = saldoAus(((await sGet(FUELREQ_KEY, {})).bewegungen || []).filter((b) => b.maId === "m1"));
    // deuxième confirmation : soit refusée, soit sans effet — jamais deux fois
    await kraftstoffRepository.lohnabzugBestaetigen({ id: v.id, bearbeiter: "Lohn", monat: "2026-08" })
      .catch(() => {});
    const nach2 = saldoAus(((await sGet(FUELREQ_KEY, {})).bewegungen || []).filter((b) => b.maId === "m1"));
    expect(nach2, "le compte ne bouge pas une seconde fois").toBe(nach1);
    expect(nach1, "confirmé : le compte est soldé").toBe(0);
  });
});

describe("S150 · Tankbeleg associé par LN et Kraftstoff DIFFÉREMMENT", () => {
  it("un Beleg n'a qu'UNE Zuordnung à la fois — la dernière décision remplace", async () => {
    const r = await freigegeben();
    const S0 = await sGet(FUELREQ_KEY, {});
    await sSet(FUELREQ_KEY, { ...S0, belege: S0.belege.map((b) =>
      (b.id === r.beleg.id ? { ...b, zuordnung: { baustelleKey: "kl-hbf", baustelle: "Kaiserslautern Hbf" } } : b)) });
    const S1 = await sGet(FUELREQ_KEY, {});
    await sSet(FUELREQ_KEY, { ...S1, belege: S1.belege.map((b) =>
      (b.id === r.beleg.id ? { ...b, zuordnung: { baustelleKey: "homburg", baustelle: "Homburg (Saar)" } } : b)) });
    const S = await sGet(FUELREQ_KEY, {});
    const b = S.belege.find((x) => x.id === r.beleg.id);
    expect(b.zuordnung.baustelle, "une seule affectation, la dernière").toBe("Homburg (Saar)");
    expect(Array.isArray(b.zuordnung), "jamais une pile de deux affectations").toBe(false);
  });
  it("un Beleg sans affectation ne compte sur AUCUNE Baustelle — il ne se répartit pas au hasard", async () => {
    const r = await freigegeben();
    const S = await sGet(FUELREQ_KEY, {});
    expect(S.belege.find((x) => x.id === r.beleg.id).zuordnung).toBeFalsy();
  });
});
