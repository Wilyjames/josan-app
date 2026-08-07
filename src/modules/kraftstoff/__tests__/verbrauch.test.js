// ============================================================
//  LA CONSOMMATION RÉELLE — le km-Stand enfin lu
//
//  Constat du 25.07 : le Mitarbeiter saisissait le compteur à chaque plein,
//  et RIEN dans l'app ne relisait ce chiffre. Un geste demandé pour rien.
//
//  C'est pourtant le seul moyen de savoir ce qu'un véhicule boit vraiment —
//  donc de repérer une fuite, un injecteur mort, ou des kilomètres qui ne
//  sont pas ceux de l'entreprise. Méthode du plein à plein, celle de
//  n'importe quel chauffeur avec un carnet.
// ============================================================
import { describe, it, expect } from "vitest";
import { echterVerbrauch, verbrauchAbweichung, VERBRAUCH_MAX_KM } from "../logic.js";

const FZ = [{ id: "fz-1", kennzeichen: "KL-JS 100", name: "Sprinter", verbrauch: 9 }];

/** Un jeu de pleins : chaque entrée = { km, eur }. */
const bauen = (pleins, fahrzeugId = "fz-1") => ({
  anfragen: pleins.map((_, i) => ({ id: "a" + i, name: "Anna", fahrzeugId })),
  transaktionen: pleins.map((_, i) => ({ id: "t" + i, anfrageId: "a" + i })),
  belege: pleins.map((p, i) => ({ id: "b" + i, transaktionId: "t" + i,
    kmStand: p.km, belegBetrag: p.eur, createdAt: `2026-07-${String(10 + i).padStart(2, "0")}` })),
});

describe("Mesurer d'un plein à l'autre", () => {
  it("deux pleins donnent une consommation, pas trois chiffres inventés", () => {
    // 500 km parcourus, 45 L au second plein (90 € à 2 €/L) → 9,0 L/100.
    const r = echterVerbrauch(bauen([{ km: 10000, eur: 80 }, { km: 10500, eur: 90 }]),
      { preisEurL: 2, fahrzeuge: FZ });
    expect(r, "un véhicule mesuré").toHaveLength(1);
    expect(r[0].km, "① 500 km entre les deux pleins").toBe(500);
    expect(r[0].istVerbrauch, "② 45 L / 500 km = 9,0 L/100").toBe(9);
    expect(r[0].messungen, "③ une seule mesure exploitable").toBe(1);
    expect(r[0].kennzeichen, "④ la plaque, pas un identifiant").toBe("KL-JS 100");
  });

  it("le PREMIER plein ne mesure rien — il n'y a pas d'avant", () => {
    const r = echterVerbrauch(bauen([{ km: 10000, eur: 80 }]), { preisEurL: 2, fahrzeuge: FZ });
    expect(r[0].messungen, "un point ne fait pas une distance").toBe(0);
    expect(r[0].istVerbrauch, "…et surtout : pas de chiffre inventé").toBeNull();
  });

  it("sans prix au litre, on rend les kilomètres et l'argent — pas une consommation", () => {
    const r = echterVerbrauch(bauen([{ km: 10000, eur: 80 }, { km: 10500, eur: 90 }]),
      { fahrzeuge: FZ });
    expect(r[0].km, "les km restent vrais").toBe(500);
    expect(r[0].eurJe100, "et le coût aux 100 km aussi").toBe(18);
    expect(r[0].istVerbrauch, "mais les litres, on ne les invente pas").toBeNull();
  });
});

describe("Ce qu'on refuse de mesurer", () => {
  it("un compteur qui RECULE est écarté — pas retenu à l'envers", () => {
    // AUDIT G04 — ce test portait le bon titre et l'assertion inverse : il
    // gelait le tri par kilométrage, qui rendait la garde inatteignable. Un
    // compteur ne recule pas ; c'est une faute de saisie (41 000 tapé 39 000),
    // et la remettre « dans l'ordre » publie un intervalle qui n'a jamais eu
    // lieu. Le 10 juillet le camion affichait 10 500, le 11 il affiche
    // 10 000 : il n'y a rien à mesurer là-dedans.
    const r = echterVerbrauch(bauen([{ km: 10500, eur: 90 }, { km: 10000, eur: 80 }]),
      { preisEurL: 2, fahrzeuge: FZ });
    expect(r[0].km, "aucun kilomètre retenu").toBe(0);
    expect(r[0].messungen, "aucune mesure exploitable").toBe(0);
    expect(r[0].istVerbrauch, "et pas de consommation inventée").toBeNull();
    expect(r[0].verworfen, "l'intervalle écarté est COMPTÉ, pas tu").toBe(1);
  });

  it("sans aucune date, l'ordre du compteur reste le seul repère", () => {
    // Les vieux Belege n'ont pas de createdAt : on ne peut pas dater, donc on
    // classe par kilométrage — le comportement d'avant, pour ces cas-là seuls.
    const sansDatum = bauen([{ km: 10500, eur: 90 }, { km: 10000, eur: 80 }]);
    sansDatum.belege = sansDatum.belege.map((b) => ({ ...b, createdAt: null }));
    const r = echterVerbrauch(sansDatum, { preisEurL: 2, fahrzeuge: FZ });
    expect(r[0].km, "faute de date, 10 000 puis 10 500").toBe(500);
    expect(r[0].verworfen, "rien à écarter").toBe(0);
  });

  it("deux pleins au MÊME kilométrage ne mesurent rien", () => {
    const r = echterVerbrauch(bauen([{ km: 10000, eur: 80 }, { km: 10000, eur: 90 }]),
      { preisEurL: 2, fahrzeuge: FZ });
    expect(r[0].messungen, "zéro kilomètre ne se divise pas").toBe(0);
  });

  it("un saut ABSURDE veut dire qu'un plein manque — on se tait", () => {
    // 4 000 km entre deux pleins : quelqu'un a payé de sa poche, ou oublié le
    // justificatif. Publier « 2 L/100 » serait un mensonge rassurant.
    const r = echterVerbrauch(bauen([{ km: 10000, eur: 80 }, { km: 14000, eur: 90 }]),
      { preisEurL: 2, fahrzeuge: FZ });
    expect(r[0].messungen, "l'intervalle est écarté").toBe(0);
    expect(VERBRAUCH_MAX_KM, "le seuil est nommé, pas caché").toBe(2500);
  });

  it("un plein SANS compteur ne casse pas la série", () => {
    const d = bauen([{ km: 10000, eur: 80 }, { km: 10500, eur: 90 }]);
    d.belege.push({ id: "bx", transaktionId: "t0", kmStand: null, belegBetrag: 50 });
    const r = echterVerbrauch(d, { preisEurL: 2, fahrzeuge: FZ });
    expect(r[0].istVerbrauch, "les pleins renseignés suffisent").toBe(9);
  });

  it("un plein sans véhicule identifié n'est rattaché à personne", () => {
    const d = bauen([{ km: 10000, eur: 80 }, { km: 10500, eur: 90 }], null);
    expect(echterVerbrauch(d, { preisEurL: 2, fahrzeuge: FZ }),
      "on ne devine pas le véhicule").toEqual([]);
  });

  it("aucune donnée : aucune ligne, aucune exception", () => {
    expect(echterVerbrauch({})).toEqual([]);
    expect(echterVerbrauch()).toEqual([]);
  });
});

describe("L'écart avec ce qui était prévu — le signal qui compte", () => {
  it("un véhicule qui boit 20 % de plus est signalé", () => {
    // Fiche : 9 L/100. Réel : 12 L/100. Ce n'est plus de la conduite.
    const r = echterVerbrauch(bauen([{ km: 10000, eur: 80 }, { km: 10500, eur: 120 }]),
      { preisEurL: 2, fahrzeuge: FZ });
    const a = verbrauchAbweichung(r[0]);
    expect(r[0].istVerbrauch, "60 L / 500 km = 12,0").toBe(12);
    expect(a.auffaellig, "l'écart mérite qu'on aille voir").toBe(true);
    expect(a.richtung).toBe("mehr");
    expect(Math.round(a.prozent), "+33 %").toBe(33);
  });

  it("un écart normal ne déclenche rien — sinon plus personne ne regarde", () => {
    const r = echterVerbrauch(bauen([{ km: 10000, eur: 80 }, { km: 10500, eur: 95 }]),
      { preisEurL: 2, fahrzeuge: FZ });
    expect(verbrauchAbweichung(r[0]).auffaellig, "9,5 contre 9,0 : c'est la vie").toBe(false);
  });

  it("sans consommation de référence, aucun jugement", () => {
    const sansSoll = [{ id: "fz-1", kennzeichen: "KL-JS 100" }];
    const r = echterVerbrauch(bauen([{ km: 10000, eur: 80 }, { km: 10500, eur: 90 }]),
      { preisEurL: 2, fahrzeuge: sansSoll });
    expect(verbrauchAbweichung(r[0]), "comparer à rien ne dit rien").toBeNull();
  });

  it("le plus gourmand sort en premier", () => {
    const d = bauen([{ km: 10000, eur: 80 }, { km: 10500, eur: 90 }]);
    d.anfragen.push({ id: "a9", name: "Bernd", fahrzeugId: "fz-2" });
    d.anfragen.push({ id: "a10", name: "Bernd", fahrzeugId: "fz-2" });
    d.transaktionen.push({ id: "t9", anfrageId: "a9" }, { id: "t10", anfrageId: "a10" });
    d.belege.push({ id: "b9", transaktionId: "t9", kmStand: 5000, belegBetrag: 80 });
    d.belege.push({ id: "b10", transaktionId: "t10", kmStand: 5400, belegBetrag: 140 });
    const r = echterVerbrauch(d, { preisEurL: 2,
      fahrzeuge: [...FZ, { id: "fz-2", kennzeichen: "KL-JS 200", verbrauch: 9 }] });
    expect(r[0].kennzeichen, "17,5 L/100 avant 9,0").toBe("KL-JS 200");
  });
});

// ============================================================
//  LA RELANCE DU TANKBELEG MANQUANT — sans qu'un humain y pense
//
//  La relance existait, mais elle exigeait un clic du gestionnaire. Quand il
//  est occupé — c'est-à-dire toujours — personne n'était relancé, et l'argent
//  avancé restait sans justificatif pendant des semaines.
// ============================================================
import { MAHN_STUFEN, belegFehltSeitTagen } from "../logic.js";

const anfrageOhneBeleg = (tageOffen) => {
  const ab = new Date(Date.now() - tageOffen * 86400000).toISOString();
  return { id: "a1", maId: "ma-anna", name: "Anna", status: "ausgezahlt",
    transaktion: { id: "t1", gesendetAm: ab },
    beleg: { id: "b1", transaktionId: "t1", status: "fehlt", createdAt: ab } };
};

describe("Les étages de relance", () => {
  it("ils montent du rappel poli au dossier à traiter", () => {
    expect(MAHN_STUFEN.map((s) => s.tage), "3, 7, 14 jours").toEqual([3, 7, 14]);
    expect(MAHN_STUFEN[0].prioritaet, "on ne crie pas au troisième jour").toBe("normal");
    expect(MAHN_STUFEN[2].prioritaet, "…mais au bout de deux semaines, si").toBe("kritisch");
  });

  it("on choisit UN étage, le plus haut atteint — pas les trois d'un coup", () => {
    // Le quatorzième jour, le Mitarbeiter doit recevoir UN message, pas trois.
    const hoechste = (tage) => [...MAHN_STUFEN].reverse().find((s) => tage >= s.tage);
    expect(hoechste(2), "avant trois jours : rien").toBeFalsy();
    expect(hoechste(3).tage).toBe(3);
    expect(hoechste(10).tage, "dix jours : l'étage de sept").toBe(7);
    expect(hoechste(20).tage, "vingt jours : le dernier").toBe(14);
  });

  it("le compteur de jours part du versement, pas de la demande", () => {
    // C'est l'argent sorti qui ouvre le délai — pas le moment où le
    // Mitarbeiter a demandé.
    expect(belegFehltSeitTagen(anfrageOhneBeleg(5)), "cinq jours").toBe(5);
    expect(belegFehltSeitTagen(anfrageOhneBeleg(0)), "le jour même : zéro").toBe(0);
  });

  it("un Beleg DÉJÀ déposé ne relance plus personne", () => {
    const a = anfrageOhneBeleg(30);
    a.beleg.status = "eingereicht";
    expect(belegFehltSeitTagen(a), "rien à relancer").toBeNull();
  });

  it("sans date de versement, on ne relance pas au hasard", () => {
    const a = anfrageOhneBeleg(10);
    a.transaktion.gesendetAm = null; a.beleg.createdAt = null;
    expect(belegFehltSeitTagen(a)).toBeNull();
  });
});
