// BUGS-947 / L03 — interaction revelee a la fusion avec le lot L05.
//
// LE FAIT, et il est a moi. JOSAN-V2-R06 (mon premier lot de commits) compte
// desormais un ecart NEGATIF entre deux services pour ZERO minute de repos :
// un chevauchement est le pire manquement au repos, et l ancien code le
// jetait. Juste. Mais une meme vacation ECRITE DANS DEUX KAESTEN — la meme
// Schicht, le meme `sid`, saisie deux fois — produit elle aussi un ecart
// negatif : entre une Schicht et SA PROPRE COPIE. La mesure sortait donc un
// creux de zero minute, et le plan affichait « <11h Ruhe », sur une journee
// parfaitement legale. Une infraction INVENTEE par une ligne en double.
//
// Sur une regle qui refuse de planifier, un faux positif coute autant qu un
// silence : celui qui le lit cherche une infraction qui n existe pas, et la
// fois suivante il cesse de croire l avertissement.
//
// LE DISCRIMINANT EST L IDENTITE DE LA MAISON, PAS LES HORAIRES. Deux
// cellules du meme `sid` POSE sont UNE Schicht. Deux `sid` differents qui se
// chevauchent restent deux services. Une cellule sans `sid`, ou avec un `sid`
// de PONT (`s0-`, derive de la position par `unpackWeek`), ne porte aucune
// identite : rien n y distingue une ligne en double d un double engagement
// reel, et entre taire une infraction possible et en inventer une, la maison
// garde le constat qui se nomme — le comportement d hier est conserve.
import { describe, it, expect } from "vitest";
import { emptyBlock, weekEinsaetze, effektiveZelle } from "../../../lib/woche.js";
import { arbzgMessung, ARBZG_MINUTEN } from "../../../lib/arbzg.js";
import { arbzgMap } from "../../../lib/planungsAssistent.js";
import { arbzgSchluessel, namensSchluessel } from "../../../lib/format.js";
import { abgeleiteteSid } from "../../../lib/schichtId.js";
import { ARBZG_MINUTEN as SEUIL } from "../../../lib/arbzg.js";

const MO = 0, DI = 1, MI = 2, DO = 3;
const NAME = "P-Adel Mansour";
const KEY = namensSchluessel(NAME);
const LEER = () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" });

const pers = (tage) => {
  const perDay = Array.from({ length: 7 }, LEER);
  for (const d of tage) perDay[d] = { funktion: "100 SI", gemeldet: NAME, abgerechnet: "", auto: "" };
  return { perDay };
};
/** Un Kasten : `zeiten` les horaires par jour, `sids` le `sid` de la cellule. */
function kasten(zeiten, sids = {}) {
  const b = emptyBlock();
  const tage = Object.keys(zeiten).map(Number);
  for (const d of tage) {
    b.titles[d] = "P-BAU-L05B";
    b.days[d] = { ...b.days[d], uhrzeit: zeiten[d], kunde: "InfraGO",
      ...(sids[d] ? { sid: sids[d] } : {}) };
  }
  b.pers = [pers(tage)];
  return b;
}
const TAG = "19.10-25.10.26";
const woche = (bloecke) => ({ tag: TAG, monday: new Date(2026, 9, 19).toISOString(), blocks: bloecke });

// La semaine du banc S084-6 de L05. MO 07:00-23:00 (fin 1 380), DI 06:00-14:00
// (debut 1 800) : repos 420 min, sous le seuil. MI 07:00-23:00, DO 06:00-14:00 :
// 420 aussi. DI 14:00 (2 280) → MI 07:00 (3 300) : 1 020 min, la loi est tenue.
// LE MARDI EST SAISI DEUX FOIS, dans deux Kaesten, sous le MEME `sid`.
const DOPPELT = () => woche([
  kasten({ [MO]: "07:00-23:00", [DI]: "06:00-14:00", [MI]: "07:00-23:00", [DO]: "06:00-14:00" },
    { [MO]: "s-mo", [DI]: "s-di", [DO]: "s-do" }),
  kasten({ [DI]: "06:00-14:00" }, { [DI]: "s-di" }),
]);

describe("une Schicht saisie deux fois n est pas deux Schichten", () => {
  it("le mardi EST bien ecrit deux fois — sinon il n y a rien a mesurer", () => {
    expect(weekEinsaetze(DOPPELT()).filter((e) => e.tag === DI)).toHaveLength(2);
  });

  it("la mesure ne porte que les DEUX vrais creux, pas un troisieme invente", () => {
    const m = arbzgMessung(DOPPELT(), NAME);
    const kurz = m.ruheLuecken.filter((l) => l.minuten < ARBZG_MINUTEN.ruhe);
    // AVANT : [DI, DI, DO] — le deuxieme etait un creux de ZERO minute entre
    // la Schicht du mardi et sa propre copie.
    expect(kurz.map((l) => l.tag)).toEqual([DI, DO]);
    expect(kurz.map((l) => l.minuten)).toEqual([420, 420]);
    // Et aucun creux de zero minute nulle part dans la semaine.
    expect(m.ruheLuecken.some((l) => l.minuten === 0)).toBe(false);
  });

  it("la cellule du plan ne crie plus sur une journee legale", () => {
    const map = arbzgMap(DOPPELT());
    // Les deux bords des deux vrais creux : MO/DI et MI/DO.
    for (const d of [MO, DI, MI, DO]) {
      expect(map[arbzgSchluessel(KEY, d)], `jour ${d}`).toContain("<11h Ruhe");
    }
    // Mais le mardi ne le porte pas DEUX fois, et surtout pas pour sa copie.
    expect(map[arbzgSchluessel(KEY, DI)].filter((x) => x === "<11h Ruhe")).toHaveLength(1);
  });

  it("une journee SEULE ecrite deux fois ne declenche plus rien du tout", () => {
    // Le cas nu : une seule vacation de la semaine, saisie dans deux Kaesten.
    // Il n y a aucun second service, donc AUCUN creux — ni vrai ni invente.
    const w = woche([
      kasten({ [DI]: "06:00-14:00" }, { [DI]: "s-solo" }),
      kasten({ [DI]: "06:00-14:00" }, { [DI]: "s-solo" }),
    ]);
    expect(arbzgMessung(w, NAME).ruheLuecken).toEqual([]);
    expect(arbzgMap(w)[arbzgSchluessel(KEY, DI)]).toBeUndefined();
  });

  it("l enveloppe retenue est la plus LARGE — on ne fabrique pas du repos", () => {
    // La meme Schicht, deux ecritures qui ne s accordent pas sur l horaire :
    // 06:00-14:00 et 05:00-16:00. L enveloppe est 05:00-16:00 (fin 1 440 + 960
    // = 2 400). Mercredi 02:00 = 2 880 + 120 = 3 000. Repos = 600 minutes,
    // SOUS le seuil de 660 — compte a la main. Prendre l ecriture la plus
    // etroite (fin 14:00, soit 2 280) donnerait 720 et tairait l infraction.
    const w = woche([
      kasten({ [DI]: "06:00-14:00", [MI]: "02:00-08:00" }, { [DI]: "s-di", [MI]: "s-mi" }),
      kasten({ [DI]: "05:00-16:00" }, { [DI]: "s-di" }),
    ]);
    const l = arbzgMessung(w, NAME).ruheLuecken.find((x) => x.tag === MI);
    expect(l.minuten).toBe(600);
    expect(l.minuten).toBeLessThan(ARBZG_MINUTEN.ruhe);
  });
});

// ------------------------------------------------------------
//  LE CAS LE PLUS COURT ET LE PLUS REALISTE : UNE LIGNE D EQUIPE EN DOUBLE.
//
//  `weekEinsaetze` fabrique un Einsatz par (Kasten, JOUR, LIGNE D EQUIPE), et
//  les bornes viennent du JOUR (woche.js l.780) : un homme nomme DEUX FOIS
//  dans la liste d equipe d UN SEUL Kasten produit donc deux Einsaetze aux
//  memes bornes PAR CONSTRUCTION. C est la faute de saisie la plus banale du
//  metier, et la maison la CONNAIT — elle dessine une pastille ambre
//  « Doppel: 2× » sur la cellule.
//
//  AVANT, cette seule ligne en double fabriquait TROIS infractions :
//    creux [0, 420, 0]   — deux faux manquements au repos, le lundi contre
//                          lui-meme et le mardi contre lui-meme ;
//    jeTag {0:1800, 1:900} — trente heures le lundi et quinze le mardi, donc
//                          « >10h » sur un mardi de SEPT HEURES ET DEMIE.
//  Et ca grandit avec le nombre de jours de la ligne.
// ------------------------------------------------------------
describe("une ligne d equipe en double ne fabrique aucune infraction", () => {
  // Un seul Kasten : lundi 07:00-23:00, mardi 06:00-14:00. Le vrai creux est
  // 23:00 → 06:00 = 420 minutes, sous le seuil. Lundi = 960 − 60 de pause =
  // 900 min ; mardi = 480 − 30 = 450 min. Compte a la main.
  const kastenMitZeilen = (n, sid) => {
    const b = emptyBlock();
    for (const d of [MO, DI]) {
      b.titles[d] = "P-BAU-L05B";
      b.days[d] = { ...b.days[d], uhrzeit: d === MO ? "07:00-23:00" : "06:00-14:00",
        kunde: "InfraGO", sid: sid(d) };
    }
    b.pers = Array.from({ length: n }, () => pers([MO, DI]));
    return b;
  };
  const SIDS = {
    pose: (d) => `s1-echt-${d}`,
    pont: (d) => abgeleiteteSid(TAG, 0, d),
    aucun: () => "",
  };

  for (const [art, sid] of Object.entries(SIDS)) {
    it(`avec un sid « ${art} », deux lignes disent la meme chose qu une seule`, () => {
      const sain = woche([kastenMitZeilen(1, sid)]);
      const doppelt = woche([kastenMitZeilen(2, sid)]);
      // La ligne est bien doublee : quatre Einsaetze au lieu de deux.
      expect(weekEinsaetze(doppelt).filter((e) => e.name === NAME)).toHaveLength(4);
      // Et pourtant la mesure est identique, champ pour champ.
      const a = arbzgMessung(sain, NAME);
      const b = arbzgMessung(doppelt, NAME);
      expect(b.ruheLuecken).toEqual(a.ruheLuecken);
      expect(b.jeTag).toEqual(a.jeTag);
      // Les nombres eux-memes, comptes a la main : un seul vrai creux, et des
      // minutes qui ne doublent pas.
      expect(b.ruheLuecken.map((l) => l.minuten)).toEqual([420]);
      expect(b.jeTag).toEqual({ 0: 900, 1: 450 });
      // Le mardi ne porte PAS « >10h » : sept heures et demie de travail.
      expect(b.jeTag[DI]).toBeLessThanOrEqual(SEUIL.tag_plafond);
      expect(arbzgMap(doppelt)[arbzgSchluessel(KEY, DI)]).not.toContain(">10h");
      // Et la cellule dit exactement ce qu elle disait pour l equipe saine.
      for (const d of [MO, DI]) {
        expect(arbzgMap(doppelt)[arbzgSchluessel(KEY, d)], `jour ${d}`)
          .toEqual(arbzgMap(sain)[arbzgSchluessel(KEY, d)]);
      }
    });
  }

  // ------------------------------------------------------------
  //  LES DEUX ROUTES VERS LE DOUBLON, ET LA MAISON N EN SURVEILLE QU UNE.
  //
  //  La pastille « Doppel: 2× » compte sur `gemeldet` SEUL (App.jsx:7762).
  //  Le nom sur lequel la mesure du repos filtre vient d `effektiveZelle`
  //  (woche.js), et la c est `abgerechnet` QUI GAGNE. Les deux ne regardent
  //  donc pas le meme nom :
  //    A · DOUBLON FRANC — les deux lignes portent gemeldet = Adel. La
  //        pastille compte 2, elle CRIE, l homme est averti.
  //    B · REMPLACEMENT — ligne 0 gemeldet = Adel ; ligne 1 gemeldet = Sinan,
  //        abgerechnet = Adel. Chacun compte 1 pour la pastille : elle SE
  //        TAIT. Et pourtant la mesure du repos voit Adel DEUX FOIS.
  //  Un remplacement — quelqu un de prevu, quelqu un d autre decompte — n est
  //  pas une anomalie, c est le quotidien du metier. Le cas B n etait donc
  //  garde par RIEN, et c est celui qui sortait une infraction au repos sans
  //  que personne puisse comprendre d ou elle venait.
  //
  //  CE QUE CETTE CORRECTION NE FAIT PAS, ET C EST VOULU : qu Adel soit
  //  DECOMPTE deux fois sur la meme case reste un probleme de PAIE, et il
  //  reste exactement ou il est. On repare la lecture de la loi du repos ;
  //  on ne touche ni au decompte, ni a la pastille, ni a la saisie.
  // ------------------------------------------------------------
  it("B · un REMPLACEMENT, que la pastille ne voit pas, ne cree plus d infraction", () => {
    const AUTRE = "P-Sinan Kaya";
    const zeile = (gm, ab) => {
      const perDay = Array.from({ length: 7 }, LEER);
      for (const d of [MO, DI]) perDay[d] = { funktion: "100 SI", gemeldet: gm, abgerechnet: ab || "", auto: "" };
      return { perDay };
    };
    const kasten2 = (lignes) => {
      const b = emptyBlock();
      for (const d of [MO, DI]) {
        b.titles[d] = "P-BAU-L05B";
        b.days[d] = { ...b.days[d], uhrzeit: d === MO ? "07:00-23:00" : "06:00-14:00", kunde: "InfraGO" };
      }
      b.pers = lignes;
      return b;
    };
    const sain = woche([kasten2([zeile(NAME)])]);
    const remplacement = woche([kasten2([zeile(NAME), zeile(AUTRE, NAME)])]);
    // `effektiveZelle` fait gagner `abgerechnet` : la seconde ligne est Adel
    // pour la mesure, bien que `gemeldet` nomme quelqu un d autre.
    expect(effektiveZelle({ funktion: "100 SI", gemeldet: AUTRE, abgerechnet: NAME }).name).toBe(NAME);
    expect(weekEinsaetze(remplacement).filter((e) => e.name === NAME)).toHaveLength(4);
    // AVANT : creux [0, 420, 0] et jeTag {0:1800, 1:900} — deux faux
    // manquements au repos et « >10h » sur un mardi de sept heures et demie,
    // sans aucune pastille pour expliquer d ou ca venait.
    const m = arbzgMessung(remplacement, NAME);
    expect(m.ruheLuecken).toEqual(arbzgMessung(sain, NAME).ruheLuecken);
    expect(m.ruheLuecken.map((l) => l.minuten)).toEqual([420]);
    expect(m.jeTag).toEqual({ 0: 900, 1: 450 });
    expect(arbzgMap(remplacement)[arbzgSchluessel(KEY, DI)]).not.toContain(">10h");
  });

  it("trois lignes de la meme personne ne font pas mieux que deux", () => {
    // Le defaut grandissait avec le nombre de lignes : on le mesure.
    const m = arbzgMessung(woche([kastenMitZeilen(3, SIDS.aucun)]), NAME);
    expect(m.ruheLuecken.map((l) => l.minuten)).toEqual([420]);
    expect(m.jeTag).toEqual({ 0: 900, 1: 450 });
  });
});

describe("ce qui n est PAS reuni, et c est voulu", () => {
  it("deux `sid` DIFFERENTS qui se chevauchent restent deux services", () => {
    // Un vrai double engagement : deux vacations distinctes, deux identites.
    const w = woche([
      kasten({ [DI]: "06:00-18:00" }, { [DI]: "s-un" }),
      kasten({ [DI]: "10:00-14:00" }, { [DI]: "s-deux" }),
    ]);
    const m = arbzgMessung(w, NAME);
    expect(m.ruheLuecken).toHaveLength(1);
    expect(m.ruheLuecken[0].minuten).toBe(0);
    expect(arbzgMap(w)[arbzgSchluessel(KEY, DI)]).toContain("<11h Ruhe");
  });

  it("sans `sid`, le comportement d hier est conserve mot pour mot", () => {
    // C est le cas de JOSAN-V2-R06 : aucune identite sur les cellules. Rien
    // n y distingue une ligne en double d un double engagement reel, et la
    // maison garde le constat qui se nomme.
    const w = woche([kasten({ [DI]: "06:00-18:00" }), kasten({ [DI]: "10:00-14:00" })]);
    expect(arbzgMessung(w, NAME).ruheLuecken[0].minuten).toBe(0);
  });

  it("un `sid` de PONT ne porte pas d identite : il ne reunit rien", () => {
    // `s0-…` est derive de la POSITION (`unpackWeek`), donc deux cellules de
    // deux Kaesten differents en ont deja deux differents : s en servir pour
    // reunir serait reunir par la position, la faute que S077-1 a reparee.
    const pont0 = abgeleiteteSid(TAG, 0, DI);
    const pont1 = abgeleiteteSid(TAG, 1, DI);
    expect(pont0).not.toBe(pont1);
    const w = woche([
      kasten({ [DI]: "06:00-18:00" }, { [DI]: pont0 }),
      kasten({ [DI]: "10:00-14:00" }, { [DI]: pont1 }),
    ]);
    expect(arbzgMessung(w, NAME).ruheLuecken[0].minuten).toBe(0);
    // Et meme le MEME pont sur les deux ne reunit pas : un pont n est pas une
    // identite, c est un repere de position.
    const w2 = woche([
      kasten({ [DI]: "06:00-18:00" }, { [DI]: pont0 }),
      kasten({ [DI]: "10:00-14:00" }, { [DI]: pont0 }),
    ]);
    expect(arbzgMessung(w2, NAME).ruheLuecken[0].minuten).toBe(0);
  });
});

describe("les deux lois de la maison reunissent pareil", () => {
  it("la mesure et la cellule s accordent sur la semaine du double mardi", () => {
    const w = DOPPELT();
    const m = arbzgMessung(w, NAME);
    const map = arbzgMap(w);
    // Chaque creux sous le seuil marque ses deux bords, et rien d autre ne
    // porte la marque.
    const marques = new Set();
    for (const l of m.ruheLuecken.filter((x) => x.minuten < ARBZG_MINUTEN.ruhe)) {
      marques.add(l.tag);
      if (l.vonTag != null) marques.add(l.vonTag);
    }
    for (let d = 0; d < 7; d += 1) {
      const hat = (map[arbzgSchluessel(KEY, d)] || []).includes("<11h Ruhe");
      expect(hat, `jour ${d}`).toBe(marques.has(d));
    }
  });
});
