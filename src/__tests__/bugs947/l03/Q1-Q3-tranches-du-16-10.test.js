// BUGS-947 / L03 — LES DEUX TRANCHES RENDUES PAR LE PROPRIÉTAIRE LE 16.10.2026.
//
// Q1 · `arbzgPruefung` ne lisait QUE le jour d ARRIVEE d un creux de repos.
//   Un jour dont la Schicht du soir ne laisse que huit heures avant le
//   lendemain passait « frei » a la porte legale, alors qu il est la MOITIE
//   d une infraction. La tranche : le constat se pose sur LES DEUX BORDS,
//   avec le helper `ruheLueckenAmTag` que ce lot avait deja pose.
//   MOTIF retenu : le texte de la maison dit « Ruhe ZWISCHEN ZWEI Schichten »
//   — entre DEUX — et `ruheVerstoesse` nomme ses deux bords depuis toujours.
//   Ce qu elle coute est assume : la porte peut refuser une journee a cause
//   d une Schicht POSTERIEURE. Elle n a aucun appelant en production.
//
// Q3 · LES MINUTES D UN POSTE QUI FRANCHIT MINUIT. L audit decrivait
//   l imputation au jour de DEBUT comme la seconde moitie de S032-3. Je
//   n avais pas voulu trancher en silence ; le propriétaire m a rendu la main en
//   demandant la tranche ET son motif. La regle est donc ECRITE, dans le code
//   et ici : LES MINUTES SONT CELLES DU JOUR OU LE POSTE COMMENCE.
//   Ce banc ne corrige rien — il EPINGLE une decision pour que personne ne
//   coupe a minuit en silence plus tard, et il mesure ce que la coupe
//   TAIRAIT. Les deux premiers cas sont des manquements reels qu elle rend
//   invisibles ; le troisieme est le seul ou elle voit plus loin, et il est
//   deja refuse par la regle des onze heures.
//
// LE REPERE DES NOMBRES, calcule a la main AVANT de lancer : `net` retranche
// la pause de la maison (`PAUSENREGEL` : 30 min des 5 h, 45 des 9 h, 60 des
// 10 h). Donc 08:00 brut = 480 → net 450 ; 12:00 brut = 720 → net 660.
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../../../lib/woche.js";
import { arbzgMessung, arbzgPruefung, ruheLueckenAmTag,
  ARBZG_MINUTEN, ARBZG_URTEIL } from "../../../lib/arbzg.js";

const NAME = "P-Q1Q3-MA Muster";
const MO = 0, DI = 1;
// La porte posee ET la regle de nuit reglee : sans cela, tout jour travaille
// sort en `nicht_bewertet` et masque le changement de verdict qu on mesure.
const REGLES = { arbzg: { torAktiv: true, nachtRegel: true } };

/** Un Kasten = une CELLULE par jour, donc un service par jour. Deux services
 *  le MEME jour demandent deux Kaesten — c est la clef de cellule du lot. */
function kasten(stunden) {
  const b = emptyBlock();
  const tage = Object.keys(stunden).map(Number);
  for (const d of tage) {
    b.titles[d] = "P-Q1Q3-MUSTERSTADT";
    b.days[d] = { ...b.days[d], uhrzeit: stunden[d], status: "Erfolgreich" };
  }
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  for (const d of tage) perDay[d] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
  b.pers = [{ perDay }];
  return b;
}
const woche = (...kaesten) => ({ tag: "17.08-23.08.26", monday: new Date(2026, 7, 17).toISOString(), blocks: kaesten });
const pruefung = (w, tag) => arbzgPruefung({ name: NAME, tag, woche: w, einstellungen: REGLES });
const befund = (p, regel) => p.befunde.find((b) => b.regel === regel);

describe("Q1 — le creux de repos se juge sur SES DEUX bords", () => {
  // Lundi 14:00-22:00 puis mardi 06:00-14:00. Bornes depuis lundi 00:00 :
  // lundi finit a 1 320, mardi commence a 1 440 + 360 = 1 800. Creux =
  // 1 800 − 1 320 = 480 minutes = HUIT heures, trois de moins que onze.
  const W = woche(kasten({ [MO]: "14:00-22:00", [DI]: "06:00-14:00" }));

  it("le repere : UN seul creux, de 480 minutes, portant ses deux bords", () => {
    const m = arbzgMessung(W, NAME);
    expect(m.ruheLuecken).toHaveLength(1);
    expect(m.ruheLuecken[0]).toMatchObject({ tag: DI, vonTag: MO, minuten: 480 });
    expect(m.jeTag).toEqual({ [MO]: 450, [DI]: 450 });
  });

  it("le jour d ARRIVEE refusait deja, et refuse toujours", () => {
    const p = pruefung(W, DI);
    expect(befund(p, "ruhe")).toMatchObject({ gemessen: 480, erlaubt: ARBZG_MINUTEN.ruhe,
      urteil: ARBZG_URTEIL.verweigert });
    expect(p.urteil).toBe(ARBZG_URTEIL.verweigert);
  });

  it("LA TRANCHE : le jour de DEPART refuse desormais lui aussi", () => {
    // AVANT : aucun constat de repos sur le lundi — 450 minutes travaillees,
    // sous les huit heures, la regle de nuit reglee : la porte rendait
    // « frei » sur un jour qui est la moitie d une infraction de huit heures.
    const p = pruefung(W, MO);
    expect(befund(p, "ruhe")).toMatchObject({ gemessen: 480, erlaubt: ARBZG_MINUTEN.ruhe,
      urteil: ARBZG_URTEIL.verweigert });
    expect(p.urteil).toBe(ARBZG_URTEIL.verweigert);
  });

  it("et un jour SANS creux reste libre — l elargissement ne refuse pas tout", () => {
    const seul = woche(kasten({ [MO]: "06:00-14:00" }));
    const p = pruefung(seul, MO);
    expect(befund(p, "ruhe")).toBe(undefined);
    expect(p.urteil).toBe(ARBZG_URTEIL.frei);
  });

  it("un creux de ONZE heures juste ne refuse ni d un bord ni de l autre", () => {
    // Lundi 06:00-14:00 (fin 840) et mardi 07:00-15:00 (debut 1 860) :
    // 1 860 − 840 = 1 020 minutes, soit dix-sept heures. Large.
    const large = woche(kasten({ [MO]: "06:00-14:00", [DI]: "07:00-15:00" }));
    expect(befund(pruefung(large, MO), "ruhe")).toBe(undefined);
    expect(befund(pruefung(large, DI), "ruhe")).toBe(undefined);
  });

  it("ce que l elargissement doit continuer a REFUSER : un jour qui n est pas un entier", () => {
    // TROUVE PAR CE BANC, pas par relecture : ma premiere ecriture du helper
    // faisait `Number(tag)`, et `Number(null)` vaut 0 — c est-a-dire LUNDI.
    // `arbzgPruefung` a `tag = null` PAR DEFAUT : la porte appelee sans jour
    // se voyait refuser le lundi d un creux qu elle n avait jamais nomme.
    // C est exactement le faux chiffre plausible que ce lot traque, et c est
    // mon propre elargissement qui l aurait pose.
    const m = arbzgMessung(W, NAME);
    for (const faux of [null, undefined, "", "1", 1.5, "lundi", {}, [], false, NaN, -1, 7]) {
      expect(ruheLueckenAmTag(m, faux), String(faux)).toEqual([]);
    }
    // Et la porte elle-meme, appelee SANS jour, ne refuse rien.
    const sansJour = arbzgPruefung({ name: NAME, woche: W, einstellungen: REGLES });
    expect(sansJour.befunde.find((b) => b.regel === "ruhe")).toBe(undefined);
    // Et une lacune dont le jour est ses DEUX bords ne se compte qu une fois.
    const deuxFois = arbzgMessung(woche(kasten({ [MO]: "06:00-14:00" }),
      kasten({ [MO]: "22:00-06:00" })), NAME);
    const l = deuxFois.ruheLuecken.filter((x) => x.tag === MO && x.vonTag === MO);
    expect(l).toHaveLength(1);
    expect(ruheLueckenAmTag(deuxFois, MO)).toHaveLength(1);
  });
});

describe("Q3 — les minutes d un poste sont celles du jour ou il COMMENCE", () => {
  it("① un service UNIQUE de douze heures depasse le plafond, et la coupe a minuit le tairait", () => {
    // Lundi 20:00-08:00 : brut 720, pause 60 des dix heures, donc net 660.
    // 660 > 600 : le plafond de dix heures est depasse.
    const W = woche(kasten({ [MO]: "20:00-08:00" }));
    const m = arbzgMessung(W, NAME);
    expect(m.jeTag).toEqual({ [MO]: 660 });
    expect(befund(pruefung(W, MO), "tag_plafond")).toMatchObject({
      gemessen: 660, erlaubt: ARBZG_MINUTEN.tag_plafond, urteil: ARBZG_URTEIL.verweigert });
    // CE QUE LA COUPE TAIRAIT : 20:00-24:00 = 240 brut, 00:00-08:00 = 480.
    // Meme en donnant TOUTE la pause a l autre moitie, aucune des deux ne
    // depasse 600 — le service de douze heures ne serait refuse NULLE PART.
    expect(Math.max(240, 480)).toBeLessThanOrEqual(ARBZG_MINUTEN.tag_plafond);
  });

  it("② deux services le meme lundi font 900 minutes, et la coupe en ferait 570", () => {
    // Lundi 06:00-14:00 (net 450) et lundi 22:00-06:00 (net 450) : 900.
    const W = woche(kasten({ [MO]: "06:00-14:00" }), kasten({ [MO]: "22:00-06:00" }));
    const m = arbzgMessung(W, NAME);
    expect(m.jeTag).toEqual({ [MO]: 900 });
    expect(befund(pruefung(W, MO), "tag_plafond")).toMatchObject({
      gemessen: 900, urteil: ARBZG_URTEIL.verweigert });
    // La coupe laisserait au lundi 450 + 120 = 570 — SOUS le plafond — et au
    // mardi 330. Seize heures de travail, aucun refus de plafond.
    expect(450 + 120).toBeLessThanOrEqual(ARBZG_MINUTEN.tag_plafond);
  });

  it("③ le seul cas ou la coupe verrait plus loin est DEJA refuse par les onze heures", () => {
    // Lundi 22:00-06:00 puis mardi 06:00-14:00 : le repos vaut ZERO minute.
    const W = woche(kasten({ [MO]: "22:00-06:00" }), kasten({ [DI]: "06:00-14:00" }));
    const m = arbzgMessung(W, NAME);
    expect(m.jeTag).toEqual({ [MO]: 450, [DI]: 450 });
    // Aucun plafond depasse au jour de debut...
    expect(befund(pruefung(W, DI), "tag_plafond")).toBe(undefined);
    // ... mais le creux vaut 0 minute, et il refuse les deux jours.
    expect(m.ruheLuecken).toEqual([{ tag: DI, vonTag: MO, vonVorwoche: false, minuten: 0 }]);
    expect(pruefung(W, DI).urteil).toBe(ARBZG_URTEIL.verweigert);
    expect(pruefung(W, MO).urteil).toBe(ARBZG_URTEIL.verweigert);
  });

  it("④ et la regle ecrite tient aussi au bord de la semaine : rien ne glisse au dimanche", () => {
    // Un poste du DIMANCHE 22:00 au lundi 06:00 appartient au dimanche de SA
    // semaine : il ne pose aucune minute sur le lundi de celle-ci.
    const W = woche(kasten({ 6: "22:00-06:00" }));
    expect(arbzgMessung(W, NAME).jeTag).toEqual({ 6: 450 });
  });
});
