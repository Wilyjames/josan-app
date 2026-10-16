// BUGS-947 / L03 — defaut route par le lot L05 : `ruheLuecken` (src/lib/arbzg.js)
// ne portait que le jour de la vacation d ARRIVEE.
//
// LE FAIT. Un repos manquant entre le samedi soir et le dimanche matin n etait
// nomme que par le DIMANCHE. Qui le cherchait par le samedi — l Einsatzleiter
// qui regarde la Schicht qu il faudrait raccourcir — ne le trouvait pas, et la
// cellule du samedi ne portait aucune marque. C est de la duree legale de
// travail qu il s agit.
//
// ET LA MAISON LE DIT DEJA DES DEUX COTES AILLEURS. `ruheVerstoesse`
// (`lib/woche.js`), l AUTRE loi du repos, rend `vonE` ET `zuE` depuis toujours.
// C est donc `arbzgMessung` et sa jumelle `arbzgMap` qui etaient en retard sur
// elle — et le defaut n°177 a deja coute cher pour deux lectures de la meme loi
// qui ne s accordaient pas. Le texte de la maison nomme lui-meme les deux
// bords : « Weniger als elf Stunden Ruhe ZWISCHEN ZWEI SCHICHTEN ».
import { describe, it, expect } from "vitest";
import { arbzgMessung, ruheLueckenAmTag, ARBZG_MINUTEN } from "../../../lib/arbzg.js";
import { arbzgMap } from "../../../lib/planungsAssistent.js";
import { arbzgSchluessel, namensSchluessel } from "../../../lib/format.js";
import { emptyBlock } from "../../../lib/woche.js";
import { ruheVerstoesse } from "../../../lib/woche.js";

const MO = 0, DI = 1;
const NAME = "P-Anna Weber";
const KEY = namensSchluessel(NAME);
const MONTAG = new Date(2026, 7, 17);   // lundi 17.08.2026
const LEER = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });

/** Une semaine d un seul Kasten : une Schicht par jour nomme dans `heures`. */
function woche(heures) {
  const b = emptyBlock();
  const perDay = Array.from({ length: 7 }, LEER);
  for (const [d, uhr] of Object.entries(heures)) {
    const i = Number(d);
    b.titles[i] = "P-BAU-L05";
    b.days[i] = { ...b.days[i], uhrzeit: uhr, kunde: "InfraGO", status: "" };
    perDay[i] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
  }
  b.pers = [{ perDay }];
  return { tag: "17.08-23.08.26", monday: MONTAG.toISOString(), blocks: [b] };
}

// Lundi 06:00-18:00 (fin a 1 080 min depuis lundi 00:00), mardi 04:00-12:00
// (debut a 1 440 + 240 = 1 680). Repos = 1 680 − 1 080 = 600 minutes = DIX
// heures, sous les onze — compte a la main.
const SERRE = woche({ [MO]: "06:00-18:00", [DI]: "04:00-12:00" });

describe("la mesure nomme les DEUX bords du creux", () => {
  it("le creux porte son jour d arrivee ET son jour de depart", () => {
    const m = arbzgMessung(SERRE, NAME);
    expect(m.ruheLuecken).toHaveLength(1);
    const l = m.ruheLuecken[0];
    expect(l.minuten).toBe(600);
    expect(l.minuten).toBeLessThan(ARBZG_MINUTEN.ruhe);   // 660
    expect(l.tag, "le bord d arrivee, inchange").toBe(DI);
    // AVANT : ce champ n existait pas, et le creux etait introuvable par le lundi.
    expect(l.vonTag, "le bord de depart").toBe(MO);
    expect(l.vonVorwoche).toBe(false);
  });

  it("`ruheLueckenAmTag` retrouve le creux par l UN OU L AUTRE bord", () => {
    const m = arbzgMessung(SERRE, NAME);
    expect(ruheLueckenAmTag(m, DI)).toHaveLength(1);
    // AVANT : le lundi ne trouvait rien.
    expect(ruheLueckenAmTag(m, MO)).toHaveLength(1);
    expect(ruheLueckenAmTag(m, MO)[0].minuten).toBe(600);
    // Un jour qu aucun bord ne touche ne trouve rien — la question reste juste.
    expect(ruheLueckenAmTag(m, 4)).toEqual([]);
    // Et elle ne fabrique rien sur une mesure non lue ni sur un jour illisible.
    expect(ruheLueckenAmTag(arbzgMessung(null, NAME), MO)).toEqual([]);
    expect(ruheLueckenAmTag(m, "lundi")).toEqual([]);
  });

  it("le creux venu de la semaine PRECEDENTE dit pourquoi son bord manque", () => {
    // Dimanche 14:00-23:00 la semaine d avant, lundi 06:00 celle-ci.
    const vor = woche({ 6: "14:00-23:00" });
    const m = arbzgMessung(woche({ [MO]: "06:00-14:00" }), NAME, vor);
    expect(m.ruheLuecken).toHaveLength(1);
    const l = m.ruheLuecken[0];
    expect(l.tag).toBe(MO);
    // Le jour de depart est dans l AUTRE semaine : il ne se dit pas dans le
    // repere de celle-ci, et il ne s invente pas.
    expect(l.vonTag).toBe(null);
    expect(l.vonVorwoche).toBe(true);
    // Il ne touche donc, DANS cette semaine, que son jour d arrivee.
    expect(ruheLueckenAmTag(m, MO)).toHaveLength(1);
    expect(ruheLueckenAmTag(m, 6)).toEqual([]);
  });

  it("le bord de depart suit la DERNIERE FIN, pas le voisin de liste", () => {
    // Le piege du defaut 29, vu du bord de depart. Lundi 06:00-22:00 (fin 1 320)
    // et lundi 08:00-10:00 : le tri par heure de DEBUT met le court en second.
    // Mardi 06:00 (1 800) : le repos reel part de 22:00 LUNDI, soit 480 min.
    const b2 = emptyBlock();
    b2.titles[MO] = "P-BAU-L05-B";
    b2.days[MO] = { ...b2.days[MO], uhrzeit: "08:00-10:00", kunde: "InfraGO", status: "" };
    const pd = Array.from({ length: 7 }, LEER);
    pd[MO] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
    b2.pers = [{ perDay: pd }];
    const w = woche({ [MO]: "06:00-22:00", [DI]: "06:00-14:00" });
    w.blocks.push(b2);
    const m = arbzgMessung(w, NAME);
    const vers_mardi = m.ruheLuecken.find((l) => l.tag === DI);
    expect(vers_mardi.minuten).toBe(480);
    // Le bord de depart est le LUNDI, celui qui porte la fin 22:00 — et non
    // « le voisin dans la liste », qui serait le service de 08:00-10:00.
    expect(vers_mardi.vonTag).toBe(MO);
  });
});

describe("la cellule du plan marque les DEUX jours", () => {
  it("l avertissement se pose sur le jour de depart AUSSI", () => {
    const map = arbzgMap(SERRE);
    expect(map[arbzgSchluessel(KEY, DI)]).toContain("<11h Ruhe");
    // AVANT : le lundi ne portait rien, et c est pourtant la Schicht qu il
    // faudrait raccourcir.
    expect(map[arbzgSchluessel(KEY, MO)]).toContain("<11h Ruhe");
  });

  it("la marque ne se pose qu UNE fois sur un jour qui borde deux creux", () => {
    // Lundi, mardi, mercredi serres : le mardi est le bord d arrivee d un creux
    // et le bord de depart du suivant.
    const w = woche({ [MO]: "06:00-18:00", [DI]: "04:00-12:00", 2: "04:00-12:00" });
    expect(arbzgMap(w)[arbzgSchluessel(KEY, DI)].filter((x) => x === "<11h Ruhe"))
      .toHaveLength(1);
  });

  it("un vrai repos ne marque AUCUN des deux jours", () => {
    // Lundi 06:00-14:00 : la fin est a 14 × 60 = 840 min depuis lundi 00:00.
    // Mardi 06:00 = 1 440 + 360 = 1 800. Repos = 1 800 − 840 = 960 minutes,
    // soit SEIZE heures — bien au-dessus des onze. Compte a la main.
    const w = woche({ [MO]: "06:00-14:00", [DI]: "06:00-14:00" });
    const map = arbzgMap(w);
    expect(map[arbzgSchluessel(KEY, MO)]).toBeUndefined();
    expect(map[arbzgSchluessel(KEY, DI)]).toBeUndefined();
    expect(arbzgMessung(w, NAME).ruheLuecken[0].minuten).toBe(960);
  });
});

describe("les deux lois du repos de la maison nomment les memes deux bords", () => {
  it("`ruheVerstoesse` nommait deja ses deux bords : la mesure le fait enfin aussi", () => {
    // Le radar de `lib/woche.js` (lot L04) rend `vonE` et `zuE`. C est le
    // modele que cette correction rejoint — le banc l APPELLE, il ne recopie
    // pas sa forme.
    const v = ruheVerstoesse({ weeks: [SERRE] }).filter((x) => x.name === NAME);
    expect(v).toHaveLength(1);
    expect(v[0].vonE.tag, "le radar nomme le jour de depart").toBe(MO);
    expect(v[0].zuE.tag, "et le jour d arrivee").toBe(DI);
    // La mesure dit maintenant la meme paire de jours, pour le meme creux.
    const l = arbzgMessung(SERRE, NAME).ruheLuecken[0];
    expect([l.vonTag, l.tag]).toEqual([v[0].vonE.tag, v[0].zuE.tag]);
    // Et la cellule du plan marque exactement ces deux jours.
    const map = arbzgMap(SERRE);
    for (const d of [v[0].vonE.tag, v[0].zuE.tag]) {
      expect(map[arbzgSchluessel(KEY, d)], `jour ${d}`).toContain("<11h Ruhe");
    }
  });
});
