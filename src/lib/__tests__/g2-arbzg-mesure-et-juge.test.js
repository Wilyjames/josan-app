// ============================================================
//  G2 · LA RÈGLE DU TEMPS DE TRAVAIL — LES DEUX ÉTAGES.
//
//  CE QUE CE BANC MESURE, ET POURQUOI CHAQUE POINT.
//
//   ① LA MESURE EN NOMBRES. `arbzgMap` rend des textes ; juger demande la
//      valeur mesurée et la valeur permise. `arbzgMessung` les rend.
//
//   ② LES DEUX MESURES NE DIVERGENT PAS. Sur la MÊME semaine, ce que
//      `arbzgMap` signale et ce que `arbzgMessung` mesure doivent dire la même
//      chose. C'est la seule protection contre la quatrième copie d'un calcul
//      que cette maison a déjà payée trois fois : si quelqu'un change l'une,
//      ce banc rougit.
//
//   ③ RIEN NE REFUSE AVANT PROPRIETAIRE. L'interrupteur de la porte a pour défaut
//      « non posé », et tant qu'il l'est, un constat dur sort en `hinweis` et
//      JAMAIS en `verweigert`. L'app se comporte comme aujourd'hui.
//
//   ④ LA PÉRIODE DE MOYENNE N'A PAS DE DÉFAUT. Non choisie, la règle de la
//      moyenne rend `nicht_bewertet`, qui n'est ni un oui ni un non, même
//      quand la porte est posée. Choisie mais sans histoire lue, de même.
//
//   ⑤ DIX HEURES NE SE NÉGOCIENT PAS. Au-delà du plafond, aucune moyenne ne
//      rachète la journée : c'est la différence entre la loi et le résumé que
//      le concept DB en avait fait, et c'est tout l'objet de la note du 01.10.
//
//   ⑥ L'EXCEPTION EST HUMAINE ET COMPLÈTE. Sans auteur, sans motif ou sans
//      base légale nommée PAR LA PERSONNE, elle est refusée, et le refus dit
//      lequel des trois manque. On ne déroge pas à ce qui n'est pas évalué.
//
//   ⑦ LES LIBELLÉS SONT TRADUISIBLES ET N'AFFIRMENT AUCUN DROIT. Aucun ne
//      porte de chiffre (sinon `tt()` ne trouve pas sa clé) et aucun ne cite
//      un paragraphe tant que le conseil ne l'a pas relu : un texte juridique
//      non confirmé sera recopié dans un courrier ou montré à un inspecteur.
//
//   ⑧ LES TÉMOINS POSITIFS. Chaque garde est mesurée aussi dans le sens où
//      elle doit LAISSER PASSER.
//
//  CONTRE-ESSAI : ③ tombe si l'interrupteur prend « vrai » par défaut ou si un
//  réglage illisible l'ouvre ; ④ tombe si la période retombe sur la première
//  valeur de la liste ; ⑤ tombe si le plafond passe par la branche de la
//  moyenne ; ⑦ tombe dès qu'un libellé porte un chiffre ou un paragraphe.
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock, ruheVerstoesse } from "../woche.js";
import { arbzgMap } from "../planungsAssistent.js";
import { namensSchluessel } from "../format.js";
import {
  arbzgMessung, arbzgPruefung, arbzgEinstellungen, arbzgDurchschnitt, arbzgAusnahme,
  ausgleichFenster, ARBZG_MINUTEN, ARBZG_URTEIL, ARBZG_TEXT, ARBZG_AUSNAHME_REFUS,
  ARBZG_AUSSAGE, AUSGLEICH_WAHL,
} from "../arbzg.js";
// Les nuits et les jours mesurés sont ceux de Berlin (minuits LOCAUX, changement d'heure). Le fuseau est épinglé AU CHARGEMENT, comme les autres bancs datés (M13, 04.12 : rouge en UTC, vert à Berlin).
process.env.TZ = "Europe/Berlin";

const MONTAG = new Date(2026, 7, 17);        // KW 34 · 17.08.2026
const MO = 0, DI = 1, DO = 3;
const NAME = "P-G2-MA Muster";
const KEY = namensSchluessel(NAME);

const mkPers = (name, tage) => {
  const perDay = Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  tage.forEach((d) => { perDay[d] = { funktion: "100 SI", gemeldet: name, abgerechnet: "", auto: "" }; });
  return { perDay };
};

/** Une semaine où CETTE personne travaille aux jours donnés, à ces heures. */
function mkWoche(stunden) {
  const b = emptyBlock();
  const tage = Object.keys(stunden).map(Number);
  for (const d of tage) {
    b.titles[d] = "P-G2-MUSTERSTADT";
    b.days[d] = { ...b.days[d], uhrzeit: stunden[d], status: "Erfolgreich" };
  }
  b.pers = [mkPers(NAME, tage)];
  return { tag: "17.08-23.08.26", monday: MONTAG.toISOString(), blocks: [b] };
}

/** Les réglages, tels que les Stammdaten les porteraient. */
const sd = (arbzg) => (arbzg ? { arbzg } : {});

describe("G2 ① la mesure rend des nombres", () => {
  it("une journée longue est mesurée en minutes, pas en mots", () => {
    const m = arbzgMessung(mkWoche({ [DO]: "06:00-19:00" }), NAME);
    expect(m.gemessen).toBe(true);
    expect(m.jeTag[DO], "au-delà du plafond de dix heures").toBeGreaterThan(ARBZG_MINUTEN.tag_plafond);
  });

  it("le repos entre deux services est mesuré, avec le jour du second", () => {
    const m = arbzgMessung(mkWoche({ [MO]: "06:00-18:00", [DI]: "04:00-12:00" }), NAME);
    const luecke = m.ruheLuecken.find((l) => l.tag === DI);
    expect(luecke, "la lacune du mardi existe").toBeTruthy();
    expect(luecke.minuten, "moins de onze heures").toBeLessThan(ARBZG_MINUTEN.ruhe);
  });

  it("une semaine non lue n'est pas une semaine à zéro heure", () => {
    for (const w of [null, undefined, {}]) {
      const m = arbzgMessung(w, NAME);
      expect(m.gemessen, "rien lu").toBe(false);
      expect(m.jeTag, "surtout pas un objet vide qui vaudrait zéro").toBe(null);
    }
    expect(arbzgMessung(mkWoche({ [DO]: "06:00-19:00" }), "").gemessen).toBe(false);
  });

  it("témoin positif : une journée normale est mesurée et ne dépasse rien", () => {
    const m = arbzgMessung(mkWoche({ [DO]: "07:00-15:00" }), NAME);
    expect(m.gemessen).toBe(true);
    expect(m.jeTag[DO]).toBeLessThanOrEqual(ARBZG_MINUTEN.tag_regel);
  });
});

describe("G2 ② les deux mesures ne divergent pas", () => {
  it("ce qu'`arbzgMap` signale « >10h », `arbzgMessung` le mesure au-delà du plafond", () => {
    const w = mkWoche({ [DO]: "06:00-19:00" });
    const map = arbzgMap(w);
    expect(map[`${KEY}|${DO}`], "l'avertissement de la cellule").toContain(">10h");
    expect(arbzgMessung(w, NAME).jeTag[DO]).toBeGreaterThan(ARBZG_MINUTEN.tag_plafond);
  });

  it("ce qu'`arbzgMap` signale « <11h Ruhe », `arbzgMessung` le mesure sous le seuil", () => {
    const w = mkWoche({ [MO]: "06:00-18:00", [DI]: "04:00-12:00" });
    expect(arbzgMap(w)[`${KEY}|${DI}`]).toContain("<11h Ruhe");
    const luecke = arbzgMessung(w, NAME).ruheLuecken.find((l) => l.tag === DI);
    expect(luecke.minuten).toBeLessThan(ARBZG_MINUTEN.ruhe);
  });

  it("et là où `arbzgMap` se tait, la mesure ne dépasse aucun seuil", () => {
    const w = mkWoche({ [DO]: "07:00-15:00" });
    expect(arbzgMap(w)[`${KEY}|${DO}`], "aucun avertissement").toBeUndefined();
    const m = arbzgMessung(w, NAME);
    expect(m.jeTag[DO]).toBeLessThanOrEqual(ARBZG_MINUTEN.tag_plafond);
    expect(m.ruheLuecken.filter((l) => l.minuten < ARBZG_MINUTEN.ruhe)).toEqual([]);
  });
});

describe("G2 ③ rien ne refuse avant Proprietaire", () => {
  it("l'interrupteur de la porte a pour défaut « non posé »", () => {
    expect(arbzgEinstellungen(null).torAktiv).toBe(false);
    expect(arbzgEinstellungen({}).torAktiv).toBe(false);
    expect(arbzgEinstellungen(sd({})).torAktiv).toBe(false);
    // Un réglage illisible n'ouvre pas la porte : ici, ouvrir veut dire REFUSER.
    expect(arbzgEinstellungen(sd({ torAktiv: "ja" })).torAktiv).toBe(false);
    expect(arbzgEinstellungen(sd({ torAktiv: 1 })).torAktiv).toBe(false);
  });

  it("porte non posée : le dépassement du plafond AVERTIT et ne refuse pas", () => {
    const r = arbzgPruefung({ name: NAME, tag: DO, woche: mkWoche({ [DO]: "06:00-19:00" }),
      einstellungen: sd({}) });
    const b = r.befunde.find((x) => x.regel === "tag_plafond");
    expect(b, "le constat existe").toBeTruthy();
    expect(b.urteil, "il avertit").toBe(ARBZG_URTEIL.hinweis);
    expect(r.befunde.some((x) => x.urteil === ARBZG_URTEIL.verweigert),
      "aucun refus avant l'interrupteur").toBe(false);
  });

  it("porte posée : le MÊME dépassement refuse, avec ses deux valeurs", () => {
    const r = arbzgPruefung({ name: NAME, tag: DO, woche: mkWoche({ [DO]: "06:00-19:00" }),
      einstellungen: sd({ torAktiv: true }) });
    const b = r.befunde.find((x) => x.regel === "tag_plafond");
    expect(b.urteil).toBe(ARBZG_URTEIL.verweigert);
    expect(b.gemessen).toBeGreaterThan(ARBZG_MINUTEN.tag_plafond);
    expect(b.erlaubt).toBe(ARBZG_MINUTEN.tag_plafond);
    expect(r.urteil).toBe(ARBZG_URTEIL.verweigert);
  });

  it("le repos insuffisant suit la même règle dans les deux sens", () => {
    const w = mkWoche({ [MO]: "06:00-18:00", [DI]: "04:00-12:00" });
    const aus = arbzgPruefung({ name: NAME, tag: DI, woche: w, einstellungen: sd({}) });
    const an = arbzgPruefung({ name: NAME, tag: DI, woche: w, einstellungen: sd({ torAktiv: true }) });
    expect(aus.befunde.find((x) => x.regel === "ruhe").urteil).toBe(ARBZG_URTEIL.hinweis);
    expect(an.befunde.find((x) => x.regel === "ruhe").urteil).toBe(ARBZG_URTEIL.verweigert);
  });
});

describe("G2 ④ la période de moyenne n'a pas de défaut", () => {
  it("elle vaut « non choisie », et une valeur inconnue ne prend pas la première de la liste", () => {
    expect(arbzgEinstellungen(sd({})).ausgleichszeitraum).toBe(null);
    expect(arbzgEinstellungen(sd({ ausgleichszeitraum: "" })).ausgleichszeitraum).toBe(null);
    expect(arbzgEinstellungen(sd({ ausgleichszeitraum: "8_wochen" })).ausgleichszeitraum).toBe(null);
    expect(AUSGLEICH_WAHL).toEqual(["24_wochen", "6_monate"]);
  });

  it("sans période, une journée entre huit et dix heures n'est NI permise NI refusée", () => {
    const r = arbzgPruefung({ name: NAME, tag: DO, woche: mkWoche({ [DO]: "07:00-16:45" }),
      einstellungen: sd({ torAktiv: true }), bis: "2026-08-20" });
    const b = r.befunde.find((x) => x.regel === "tag_regel");
    expect(b, "la règle de la moyenne s'est posée").toBeTruthy();
    expect(b.urteil, "même porte posée, elle ne se prononce pas").toBe(ARBZG_URTEIL.nicht_bewertet);
    expect(b.grund).toBe(ARBZG_TEXT.ohne_ausgleichszeitraum);
    expect(r.urteil).toBe(ARBZG_URTEIL.nicht_bewertet);
  });

  it("période choisie mais histoire non lue : non évalué, et le motif le dit", () => {
    const r = arbzgPruefung({ name: NAME, tag: DO, woche: mkWoche({ [DO]: "07:00-16:45" }),
      einstellungen: sd({ torAktiv: true, ausgleichszeitraum: "24_wochen" }), bis: "2026-08-20" });
    const b = r.befunde.find((x) => x.regel === "tag_regel");
    expect(b.urteil).toBe(ARBZG_URTEIL.nicht_bewertet);
    expect(b.grund).toBe(ARBZG_TEXT.ohne_historie);
  });

  it("témoin positif : période choisie et moyenne qui tient, la journée longue passe", () => {
    const r = arbzgPruefung({ name: NAME, tag: DO, woche: mkWoche({ [DO]: "07:00-16:45" }),
      einstellungen: sd({ torAktiv: true, ausgleichszeitraum: "24_wochen", nachtRegel: true }),
      bis: "2026-08-20", historie: [{ tag: "2026-08-20", minuten: 480 }] });
    expect(r.befunde.filter((x) => x.regel === "tag_regel")).toEqual([]);
    expect(r.urteil, "rien à signaler").toBe(ARBZG_URTEIL.frei);
  });

  it("et quand la moyenne ne tient pas, la journée longue refuse", () => {
    // Une histoire chargée : la fenêtre est la même, mais la moyenne dépasse.
    const historie = [];
    for (let i = 0; i < 160; i += 1) {
      const d = new Date(2026, 7, 20); d.setDate(d.getDate() - i);
      historie.push({ tag: d.toISOString().slice(0, 10), minuten: 600 });
    }
    const r = arbzgPruefung({ name: NAME, tag: DO, woche: mkWoche({ [DO]: "07:00-16:45" }),
      einstellungen: sd({ torAktiv: true, ausgleichszeitraum: "24_wochen", nachtRegel: true }),
      bis: "2026-08-20", historie });
    const b = r.befunde.find((x) => x.regel === "tag_regel");
    expect(b.urteil).toBe(ARBZG_URTEIL.verweigert);
    expect(b.gemessen, "la moyenne mesurée, pas la journée").toBeGreaterThan(ARBZG_MINUTEN.tag_regel);
    expect(b.fenster.wahl).toBe("24_wochen");
  });
});

describe("G2 ⑤ dix heures ne se négocient pas", () => {
  it("au-delà du plafond, aucune moyenne ne rachète la journée", () => {
    const r = arbzgPruefung({ name: NAME, tag: DO, woche: mkWoche({ [DO]: "06:00-19:00" }),
      einstellungen: sd({ torAktiv: true, ausgleichszeitraum: "24_wochen", nachtRegel: true }),
      bis: "2026-08-20", historie: [{ tag: "2026-08-20", minuten: 0 }] });
    expect(r.befunde.find((x) => x.regel === "tag_plafond").urteil).toBe(ARBZG_URTEIL.verweigert);
    expect(r.befunde.filter((x) => x.regel === "tag_regel"),
      "le plafond ne passe pas par la branche de la moyenne").toEqual([]);
  });

  it("la fenêtre de la moyenne dit sa période, et rien sans choix", () => {
    expect(ausgleichFenster("2026-08-20", null)).toBe(null);
    expect(ausgleichFenster("2026-08-20", "8_wochen")).toBe(null);
    expect(ausgleichFenster("pas une date", "24_wochen")).toBe(null);
    const f = ausgleichFenster("2026-08-20", "24_wochen");
    expect(f.bis).toBe("2026-08-20");
    expect(f.von < f.bis).toBe(true);
    expect(ausgleichFenster("2026-08-20", "6_monate").von).toBe("2026-02-21");
  });

  it("le diviseur de la moyenne SE DIT, et les dimanches n'y entrent pas", () => {
    const f = ausgleichFenster("2026-08-22", "24_wochen");
    const d = arbzgDurchschnitt({ historie: [], fenster: f });
    expect(d.gemessen).toBe(true);
    expect(d.werktageImFenster, "le lecteur voit par quoi on a divisé").toBeGreaterThan(0);
    const tage = Math.round((new Date(f.bis) - new Date(f.von)) / 86400000) + 1;
    expect(d.werktageImFenster, "les dimanches sont retirés").toBeLessThan(tage);
  });

  it("une histoire non lue ne donne pas une moyenne de zéro", () => {
    const f = ausgleichFenster("2026-08-20", "24_wochen");
    const d = arbzgDurchschnitt({ historie: null, fenster: f });
    expect(d.gemessen).toBe(false);
    expect(d.minutenJeWerktag, "surtout pas 0").toBe(null);
  });
});

describe("G2 ⑥ l'exception est humaine et complète", () => {
  const pruefung = () => arbzgPruefung({ name: NAME, tag: DO,
    woche: mkWoche({ [DO]: "06:00-19:00" }),
    einstellungen: sd({ torAktiv: true, nachtRegel: true }) });

  it("sans auteur, sans motif ou sans base légale, elle est refusée, et le refus dit lequel", () => {
    const p = pruefung();
    expect(arbzgAusnahme({ pruefung: p }).grund).toBe(ARBZG_AUSNAHME_REFUS.kein_akteur);
    expect(arbzgAusnahme({ pruefung: p, von: "P-G2-GF Muster" }).grund)
      .toBe(ARBZG_AUSNAHME_REFUS.kein_grund);
    expect(arbzgAusnahme({ pruefung: p, von: "P-G2-GF Muster", grund: "Notfall am Bahnübergang" }).grund)
      .toBe(ARBZG_AUSNAHME_REFUS.keine_rechtsgrundlage);
  });

  it("sans constat, il n'y a rien à excepter", () => {
    expect(arbzgAusnahme({ pruefung: null }).grund).toBe(ARBZG_AUSNAHME_REFUS.kein_befund);
    expect(arbzgAusnahme({ pruefung: { befunde: [] } }).grund).toBe(ARBZG_AUSNAHME_REFUS.kein_befund);
  });

  it("on ne déroge pas à ce qui n'est pas évalué : on le mesure d'abord", () => {
    const p = arbzgPruefung({ name: NAME, tag: DO, woche: mkWoche({ [DO]: "07:00-16:45" }),
      einstellungen: sd({ torAktiv: true }), bis: "2026-08-20" });
    expect(p.urteil).toBe(ARBZG_URTEIL.nicht_bewertet);
    const a = arbzgAusnahme({ pruefung: p, von: "P-G2-GF Muster", grund: "x", rechtsgrundlage: "y" });
    expect(a.ok).toBe(false);
    expect(a.grund).toBe(ARBZG_AUSNAHME_REFUS.nicht_bewertet);
  });

  it("témoin positif : avec les trois, elle passe et porte ce qu'elle lève", () => {
    const a = arbzgAusnahme({ pruefung: pruefung(), von: "P-G2-GF Muster",
      grund: "Notfall am Bahnübergang, Ersatz nicht erreichbar",
      rechtsgrundlage: "von der Geschäftsführung benannt" });
    expect(a.ok).toBe(true);
    expect(a.ausnahme.regeln, "elle nomme la règle qu'elle lève").toContain("tag_plafond");
    expect(a.ausnahme.von).toBe("P-G2-GF Muster");
  });

  it("l'app ne propose aucune base légale : elle est nommée par la personne", () => {
    const a = arbzgAusnahme({ pruefung: pruefung(), von: "P-G2-GF Muster", grund: "x",
      rechtsgrundlage: "   " });
    expect(a.ok, "une base légale blanche ne passe pas").toBe(false);
  });
});

describe("G2 ⑦ les libellés sont traduisibles et n'affirment aucun droit", () => {
  it("aucun texte ne porte de chiffre", () => {
    for (const [code, t] of Object.entries(ARBZG_TEXT)) {
      expect(t, `${code} doit trouver sa clé`).not.toMatch(/\d/);
    }
    for (const [code, t] of Object.entries(ARBZG_AUSNAHME_REFUS)) {
      expect(t, `${code} doit trouver sa clé`).not.toMatch(/\d/);
    }
  });

  it("aucun texte ne cite un paragraphe tant que le conseil ne l'a pas relu", () => {
    const alle = [...Object.values(ARBZG_TEXT), ...Object.values(ARBZG_AUSNAHME_REFUS)];
    for (const t of alle) {
      expect(t, "une affirmation juridique non relue sera recopiée ailleurs").not.toMatch(/§/);
      expect(t).not.toMatch(/ArbZG/);
    }
  });

  it("la règle dit ce qu'elle ne prouve pas", () => {
    expect(ARBZG_AUSSAGE.nichtBelegt.join(" ")).toMatch(/nicht bewerteter Befund ist keine Freigabe/);
    expect(ARBZG_AUSSAGE.belegt.length).toBeGreaterThan(0);
  });
});

describe("G2 ⑧ l'ordre des verdicts", () => {
  it("un refus l'emporte sur un non évalué, et un non évalué sur une autorisation", () => {
    // Journée au-delà du plafond ET règle de nuit non réglée : le refus gagne.
    const r = arbzgPruefung({ name: NAME, tag: DO, woche: mkWoche({ [DO]: "06:00-19:00" }),
      einstellungen: sd({ torAktiv: true }) });
    expect(r.befunde.some((x) => x.urteil === ARBZG_URTEIL.nicht_bewertet)).toBe(true);
    expect(r.urteil, "le refus l'emporte").toBe(ARBZG_URTEIL.verweigert);
  });

  it("une question sans réponse ne se résout pas en oui", () => {
    const r = arbzgPruefung({ name: NAME, tag: DO, woche: mkWoche({ [DO]: "07:00-15:00" }),
      einstellungen: sd({ torAktiv: true }) });
    expect(r.urteil, "la nuit n'est pas réglée : non évalué, pas libre")
      .toBe(ARBZG_URTEIL.nicht_bewertet);
  });

  it("témoin positif : tout réglé et rien dépassé donne « frei »", () => {
    const r = arbzgPruefung({ name: NAME, tag: DO, woche: mkWoche({ [DO]: "07:00-15:00" }),
      einstellungen: sd({ torAktiv: true, ausgleichszeitraum: "24_wochen", nachtRegel: true }),
      bis: "2026-08-20", historie: [{ tag: "2026-08-20", minuten: 450 }] });
    expect(r.urteil).toBe(ARBZG_URTEIL.frei);
    expect(r.befunde).toEqual([]);
  });

  it("une personne dont la semaine n'est pas lue n'est jamais « frei »", () => {
    const r = arbzgPruefung({ name: NAME, tag: DO, woche: null,
      einstellungen: sd({ torAktiv: true, ausgleichszeitraum: "24_wochen", nachtRegel: true }) });
    expect(r.urteil).toBe(ARBZG_URTEIL.nicht_bewertet);
    expect(r.befunde[0].text).toBe(ARBZG_TEXT.ohne_messung);
  });
});

// ============================================================
//  G2 ⑨ · LA TROISIÈME LOI DU REPOS ENTRE DANS LE CROISEMENT (21.10.2026).
//
//  POURQUOI CETTE SECTION EXISTE. Ce banc a été écrit pour empêcher que
//  « deux lois du même nom divergent » — c'est l'en-tête d'`arbzg.js`. Il
//  croisait `arbzgMap` contre `arbzgMessung`, c'est-à-dire LES DEUX JUMELLES
//  QUI COMPTENT DÉJÀ PAREIL : toutes deux additionnent `jour × 1440 +
//  minutes`. La TROISIÈME loi du repos, `ruheVerstoesse` (woche.js), compte
//  en temps réellement écoulé, et le banc ne la citait nulle part — zéro
//  occurrence, vérifié le 21.10 par la ligne O3.
//
//  Résultat : trente-deux tests verts, et une divergence d'une heure pleine
//  qui passait dessous. UNE GARDE QUI SE COMPARE À ELLE-MÊME RESTE VERTE.
//
//  CE QUE CETTE SECTION AJOUTE, ET CE QU'ELLE N'ENLÈVE PAS. Rien au-dessus
//  n'est touché : aucune assertion retirée, aucun seuil déplacé. On ajoute le
//  troisième terme au croisement, et on le joue sur les semaines qui portent
//  un changement d'heure — les seules où les trois lectures peuvent se
//  séparer. Sur une semaine ordinaire les trois disaient déjà la même chose,
//  et le témoin ci-dessous le tient pour que la section ne puisse pas devenir
//  verte en ne mesurant plus rien.
//
//  Décision de Proprietaire du 21.10.2026 : la durée se compte en temps écoulé,
//  pour le repos et pour la paie. `ruheVerstoesse` est donc l'arbitre, et les
//  deux jumelles doivent la suivre.
// ============================================================
const LUNDIS = {
  "semaine ordinaire": new Date(2026, 7, 17),   // 17.08.2026, aucun changement d'heure
  "nuit de 25 h (octobre)": new Date(2026, 9, 19),  // 19.10.2026
  "nuit de 23 h (mars)": new Date(2026, 2, 23),     // 23.03.2026
};
const SA = 5, SO = 6;

function mkWocheAm(monday, stunden) {
  const b = emptyBlock();
  const tage = Object.keys(stunden).map(Number);
  for (const d of tage) {
    b.titles[d] = "P-G2-MUSTERSTADT";
    b.days[d] = { ...b.days[d], uhrzeit: stunden[d], status: "Erfolgreich" };
  }
  b.pers = [mkPers(NAME, tage)];
  return { tag: "G2-DST", monday: monday.toISOString(), blocks: [b] };
}

/** Les trois lectures du repos du dimanche, pour une même semaine. */
function dreiLesungen(w) {
  const luecke = arbzgMessung(w, NAME).ruheLuecken.find((l) => l.tag === SO);
  return {
    messung: luecke ? luecke.minuten < ARBZG_MINUTEN.ruhe : false,
    karte: (arbzgMap(w)[`${KEY}|${SO}`] || []).includes("<11h Ruhe"),
    radar: ruheVerstoesse({ weeks: [w] }).some((v) => v.gap < 11),
    minuten: luecke ? luecke.minuten : null,
  };
}

describe("G2 ⑨ les TROIS lois du repos ne divergent pas, changement d'heure compris", () => {
  for (const [nom, lundi] of Object.entries(LUNDIS)) {
    it(`${nom} · un repos qui tient : les trois se taisent ensemble`, () => {
      const l = dreiLesungen(mkWocheAm(lundi, { [SA]: "08:00-16:00", [SO]: "08:00-16:00" }));
      expect(l, `${nom} — aucune des trois ne crie`).toMatchObject({ messung: false, karte: false, radar: false });
    });

    it(`${nom} · un repos trop court : les trois le disent ensemble`, () => {
      const l = dreiLesungen(mkWocheAm(lundi, { [SA]: "08:00-22:00", [SO]: "04:00-12:00" }));
      expect(l, `${nom} — les trois voient la même violation`).toMatchObject({ messung: true, karte: true, radar: true });
    });
  }

  it("octobre : un repos réellement de 11:30 h ne prend AUCUN constat, par les trois portes", () => {
    const l = dreiLesungen(mkWocheAm(LUNDIS["nuit de 25 h (octobre)"], { [SA]: "14:00-22:00", [SO]: "08:30-16:00" }));
    expect(l.minuten, "la mesure compte les instants, pas l'horloge").toBe(690);
    expect(l, "aucun faux constat sur une nuit de 25 h").toMatchObject({ messung: false, karte: false, radar: false });
  });

  it("mars : un repos réellement de 10 h PREND un constat, par les trois portes", () => {
    const l = dreiLesungen(mkWocheAm(LUNDIS["nuit de 23 h (mars)"], { [SA]: "13:00-21:00", [SO]: "08:00-16:00" }));
    expect(l.minuten, "dix heures réelles, même si l'horloge en affiche onze").toBe(600);
    expect(l, "le radar n'est pas muet pendant une violation réelle").toMatchObject({ messung: true, karte: true, radar: true });
  });

  it("le banc cite bien la troisième loi — une garde qui se compare à elle-même reste verte", () => {
    expect(typeof ruheVerstoesse, "`ruheVerstoesse` est croisée ici, pas seulement nommée").toBe("function");
  });
});
