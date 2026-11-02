// ============================================================
//  16.08 · TEST 16 · DÉFAUT n°177 — UNE SCHICHT ANNULÉE CONTRAIGNAIT ENCORE.
//
//  Mesuré en production, KW 33 (10.08–16.08.26), personne `T4-MA-STORNO`,
//  relevé dans le magasin :
//
//      Mo 10.08  22:00-06:00  T6-BAU-AUSFALL   · Ausfallschicht unbezahlt
//      Di 11.08  08:00-16:00  T4-BAU-STORNO    · Storniert
//      Sa 15.08  22:00-06:00  T8-BAU-KASKADE   · Storniert
//      So 16.08  08:00-16:00  T10-BAU-CONFIRM  · (offen)
//
//  et à l'écran, dans l'éditeur de la Schicht du dimanche :
//
//      T4-MA-STORNO   Σ 7:30 H/W   ⚠ <11H RUHE
//      ⚠ HINWEISE (1)
//         T4-MA-STORNO · <11H RUHE → Schicht kürzen oder Person tauschen
//
//  La SEULE paire de sa semaine sous onze heures est Sa 22:00→06:00 puis
//  So 08:00 — deux heures. Et cette nuit-là est **STORNIERT** : elle n'a pas
//  eu lieu. L'avertissement de sécurité portait sur du travail qui n'existe
//  pas. (Mo 06:00 → Di 08:00 fait 26 h ; aucune autre paire n'approche 11.)
//
//  CAUSE, famille (ii) — une valeur que personne ne lit. `weekEinsaetze` ne
//  filtre rien : chaque Einsatz porte son `status` et son `wirk`, et le tri
//  appartient au LECTEUR. `ruheVerstoesse` (woche.js) triait, et le disait :
//  « Storniert / Ausfall unbezahlt / Ausfall offen zählen nirgends ».
//  `arbzgMap` (planungsAssistent.js), qui calcule la MÊME loi pour l'écran
//  de saisie, ne lisait pas le statut du tout : `e.name && e.von && e.bis`.
//
//  Deux implémentations de l'ArbZG, deux réponses différentes sur les mêmes
//  données. Celle que le planificateur voit était la fausse.
//
//  CE QUE ÇA COÛTAIT : un faux avertissement de sécurité est pire qu'un
//  avertissement absent — il apprend à passer outre. Le jour où le repos
//  manque vraiment, la pastille a déjà perdu son sens. Et l'app le sait :
//  elle écrit ailleurs qu'une confirmation trop souvent redemandée « apprend
//  au Mitarbeiter à cliquer sans lire ».
//
//  BALAYAGE : la même omission vivait dans `freieKandidaten`, même fichier —
//  `busy` marquait « déjà planifié » quelqu'un dont la seule Schicht du jour
//  était annulée. Un motif faux, sur une personne libre.
// ============================================================
import { namensSchluessel } from "../lib/format.js"; // n°345
import { describe, it, expect } from "vitest";
import { emptyBlock, weekEinsaetze, geplanteSchicht, ruheVerstoesse } from "../lib/woche.js";
import { arbzgMap, freieKandidaten } from "../lib/planungsAssistent.js";

const TAG = "10.08-16.08.26";
const MONTAG = new Date(2026, 7, 10);
const NAME = "T4-MA-STORNO";
const PERDAY = () => Array.from({ length: 7 },
  () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));

/** La semaine mesurée en production : la nuit du samedi, puis le dimanche.
 *  `samstagStatus` est le seul réglage — c'est la variable du défaut. */
function woche(samstagStatus) {
  const b = emptyBlock();
  b.titles[5] = "T8-BAU-KASKADE"; b.titles[6] = "T10-BAU-CONFIRM";
  b.days[5] = { ...b.days[5], uhrzeit: "22:00-06:00", status: samstagStatus };
  b.days[6] = { ...b.days[6], uhrzeit: "08:00-16:00", status: "" };
  b.pers = [{ perDay: PERDAY() }];
  b.pers[0].perDay[5] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
  b.pers[0].perDay[6] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
  return { tag: TAG, monday: MONTAG.toISOString(), blocks: [b] };
}

const SONNTAG = `${namensSchluessel(NAME)}|6`; // n°345 : la clé est abaissée

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : la règle de tri, seule.
// ------------------------------------------------------------
describe("n°177 · UNIT — ce qui contraint, et ce qui ne contraint plus", () => {
  it("① une Schicht ordinaire compte", () => {
    expect(geplanteSchicht({ wirk: { zaehlt: true } })).toBe(true);
  });

  it("② ⭐ une Schicht qui ne compte nulle part ne contraint plus", () => {
    expect(geplanteSchicht({ wirk: { zaehlt: false } })).toBe(false);
  });

  it("③ mais une Schicht NON CONFIRMÉE contraint toujours — la sécurité se juge sur le plan", () => {
    // C'est la moitié de la règle qu'il ne faut pas perdre en corrigeant
    // l'autre : « le repos entre deux gardes se juge sur le plan, pas sur la
    // paie ». Une Schicht en attente de confirmation est bel et bien prévue.
    expect(geplanteSchicht({ wirk: { zaehlt: false }, unbestaetigt: true })).toBe(true);
  });

  it("④ un Einsatz mal formé ne fait rien exploser", () => {
    for (const x of [null, undefined, {}, { wirk: null }]) expect(geplanteSchicht(x)).toBe(false);
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la vraie semaine, les vrais lecteurs.
//  Sens 1 (plan → avertissement) : ce que le statut dit doit changer ce que
//    l'écran de saisie affiche.
//  Sens 2 (les deux lecteurs entre eux) : `arbzgMap` et `ruheVerstoesse`
//    calculent la même loi — ils doivent répondre la même chose.
// ------------------------------------------------------------
describe("n°177 · KETTE — l'écran de saisie et le radar disent enfin pareil", () => {
  it("⑤ le défaut d'origine, REJOUÉ : sans tri, la nuit annulée crée l'avertissement", () => {
    // l'ancienne règle, telle qu'elle était écrite
    const E = weekEinsaetze(woche("Storniert")).filter((e) => e.name && e.von && e.bis);
    expect(E.length, "les deux Schichten sont bien là, statut compris").toBe(2);
    expect(E.some((e) => e.tag === 5 && !geplanteSchicht(e)),
      "et celle du samedi ne compte nulle part — c'est ce que l'ancienne règle ignorait").toBe(true);
  });

  it("⑥ ⭐ une nuit STORNIERT ne produit plus « <11h Ruhe » sur le dimanche", () => {
    expect(arbzgMap(woche("Storniert"))[SONNTAG]).toBeUndefined();
  });

  it("⑦ ⭐ la même nuit RÉELLE le produit toujours — on n'a rien éteint", () => {
    expect(arbzgMap(woche(""))[SONNTAG]).toContain("<11h Ruhe");
  });

  it("⑧ une Ausfallschicht unbezahlt ne contraint pas non plus — elle n'a pas eu lieu", () => {
    expect(arbzgMap(woche("Ausfallschicht unbezahlt"))[SONNTAG]).toBeUndefined();
  });

  it("⑨ ⭐ les DEUX lecteurs de l'ArbZG répondent enfin la même chose", () => {
    // C'est le cœur du défaut : deux implémentations de la même loi, dont une
    // seule triait. Elles doivent s'accorder, dans les deux sens.
    for (const status of ["Storniert", "Ausfallschicht unbezahlt", ""]) {
      const w = woche(status);
      const radar = ruheVerstoesse({ weeks: [w] }).filter((v) => v.name === NAME).length > 0;
      const schirm = !!(arbzgMap(w)[SONNTAG] || []).includes("<11h Ruhe");
      expect(schirm, `désaccord sur « ${status || "(offen)"} »`).toBe(radar);
    }
  });

  it("⑩ le compteur « >10h » se tait aussi sur une journée annulée", () => {
    const b = emptyBlock();
    b.titles[2] = "P-BAU"; b.days[2] = { ...b.days[2], uhrzeit: "06:00-20:00", status: "Storniert" };
    b.pers = [{ perDay: PERDAY() }];
    b.pers[0].perDay[2] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
    const w = { tag: TAG, monday: MONTAG.toISOString(), blocks: [b] };
    expect(arbzgMap(w)[`${namensSchluessel(NAME)}|2`], "une journée de 14 h qui n'a pas eu lieu").toBeUndefined();
    b.days[2].status = "";
    expect(arbzgMap(w)[`${namensSchluessel(NAME)}|2`], "mais une vraie journée de 14 h, oui").toContain(">10h");
  });
});

describe("n°177 · KETTE — l'assistant ne raye plus une personne libre", () => {
  // `freieKandidaten` rend des NOMS, et `busy` les EXCLUT de la liste : le
  // défaut ne posait donc pas un motif faux, il faisait DISPARAÎTRE quelqu'un.
  // C'est le danger que le n°155 avait déjà nommé — « le danger n'est pas de
  // proposer un non-qualifié, c'est d'effacer un qualifié, en silence ».
  const ctx = { sd: { mitarbeiter: [{ id: "ma-1", name: NAME, funktion: "100 SI" }] } };
  const einTag = (status) => {
    const b = emptyBlock();
    b.titles[6] = "T8-BAU-KASKADE";
    b.days[6] = { ...b.days[6], uhrzeit: "08:00-16:00", status };
    b.pers = [{ perDay: PERDAY() }];
    b.pers[0].perDay[6] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
    return { tag: TAG, monday: MONTAG.toISOString(), blocks: [b] };
  };
  const kandidaten = (w) => freieKandidaten(w, 6, ctx, { alleZeigen: true });

  it("⑪ une VRAIE Schicht ce jour-là le retire des propositions — inchangé", () => {
    expect(kandidaten(einTag("")),
      "on ne propose pas quelqu'un qui travaille déjà").not.toContain(NAME);
  });

  it("⑫ ⭐ une Schicht ANNULÉE ne le retire plus — il est libre, il est proposé", () => {
    expect(kandidaten(einTag("Storniert"))).toContain(NAME);
    expect(kandidaten(einTag("Ausfallschicht unbezahlt"))).toContain(NAME);
  });

  it("⑬ et une Schicht non confirmée le retire toujours — elle est prévue", () => {
    // La moitié de la règle qu'on ne voulait pas perdre : `unbestaetigt` garde
    // la Schicht dans le plan. Le jour du dimanche 16.08 est postérieur au
    // Stichtag, mais la porte n'est pas branchée dans ce banc, donc la Schicht
    // ordinaire ci-dessus suffit à le montrer — on vérifie ici l'invariant.
    expect(geplanteSchicht({ wirk: { zaehlt: false }, unbestaetigt: true })).toBe(true);
  });
});
