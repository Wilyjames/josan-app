// ============================================================
//  DÉFAUT n°251 — LE ZEITRAUM PRÉ-REMPLI COMMENÇAIT UN JOUR TROP TÔT.
//
//  MESURÉ À L'ÉCRAN, en production (chunk index-CeQROZBm.js), Baustellen-
//  Postfach, dossier T11-BAU-NACHTRAG dont le tableau LN ne porte qu'UN
//  Einsatztag : « Mi 05.08.26 ». Le panneau « DOKUMENT HINZUFÜGEN » ouvrait
//  avec Einsatzzeitraum von = bis = 2026-08-**04** et annonçait, en toutes
//  lettres, « 🎯 0 BAUSTELLE ». Corrigées à la main en 2026-08-05, les mêmes
//  bornes donnaient « 🎯 1 BAUSTELLE ».
//
//  Autrement dit : le dossier ouvert ne se visait pas LUI-MÊME. Un LN, une
//  Rechnung ou un Tankbeleg déposé sans rectifier les dates ne se rattachait
//  à RIEN — et les trois portes s'ouvrent sur cet état par défaut.
//
//  LA CAUSE : `toISOString()` sérialise en UTC. Une Date LOCALE à minuit
//  (UTC+2 en été) retombe sur la VEILLE. `dayDate()` rend justement une Date
//  locale à minuit ; `isoOf`/`iso` la repassaient par `toISOString()`.
//
//  CE QUI REND CE DÉFAUT PARTICULIER : LA RÈGLE ÉTAIT DÉJÀ ÉCRITE. L'audit
//  du 23.07 l'a posée dans `ln/hooks.js` l. 283 — « toISOString() bascule en
//  UTC … isoDay (lib/dates) formate en LOCAL » — et l'a appliquée à TROIS
//  endroits (l. 286, 426, 445). DOUZE autres appels du même fait sont restés
//  sur l'ancienne forme : six dans ce même fichier, cinq dans LnPruefPanel,
//  un dans BaustellenPostfach. Ce n'est pas une règle manquante : c'est un
//  balayage de famille laissé au quart de son chemin.
//
//  ET LE MÊME ARGENT AVAIT DÉJÀ ÉTÉ PERDU UNE FOIS. Le n°75 (« le fuseau
//  horaire avalait la facture », 1 800 € entrés, zéro compté) a corrigé le
//  CONSOMMATEUR : `tagStart`/`tagEnde` comparent désormais en jours locaux.
//  Son commentaire dit « le formulaire pré-remplit justement von = bis = le
//  jour de l'Einsatz ». Il ne le pré-remplissait pas : il pré-remplissait la
//  veille. Le n°75 a réparé le bout qui lit ; le n°251 répare le bout qui
//  écrit. Tant que le producteur décale, le consommateur corrigé ne peut
//  toujours rien créditer.
//
//  Famille (i), une porte de trop : la borne du Zeitraum exclut le jour même
//  dont le dossier parle.
//  Invariants touchés : MONEY (un Erlös qui ne se rattache pas),
//  SINGLE_SOURCE (un seul formatage de jour fait foi : isoDay).
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { isoDay, dayDate } from "../../../lib/dates.js";
import { zielBaustellen } from "../../dateien/logic.js";
import { buildGeld } from "../../../lib/geld.js";
import { emptyBlock } from "../../../lib/woche.js";
import { mitStandardStammdaten } from "../../../lib/stammdaten.js";

const TAG = "03.08-09.08.26";
/** Le lundi tel que l'app le RANGE : une Date locale à minuit, sérialisée.
 *  C'est `w.monday` de bout en bout (App.jsx : `monday: m.toISOString()`). */
const MONTAG = new Date(2026, 7, 3);
const MONDAY_ISO = MONTAG.toISOString();
const MITTWOCH_D = 2;              // l'unique Einsatztag du dossier mesuré
const MITTWOCH_ISO = "2026-08-05"; // ce que l'écran affiche : « Mi 05.08.26 »

/** Le dossier mesuré : une Baustelle, un seul jour vivant — mercredi. */
function daten() {
  const b = emptyBlock();
  b.titles[MITTWOCH_D] = "T11-BAU-NACHTRAG";
  b.days[MITTWOCH_D] = { ...b.days[MITTWOCH_D], uhrzeit: "07:00-15:00", kunde: "InfraGo", anr: "" };
  b.pers = [{ perDay: Array.from({ length: 7 }, () => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) }];
  b.pers[0].perDay[MITTWOCH_D] = { funktion: "100 SI", gemeldet: "Anna Weber", abgerechnet: "", auto: "" };
  return {
    stammdaten: mitStandardStammdaten({ ma: [{ id: "ma-1", name: "Anna Weber", funktion: "100 SI" }] }),
    weeks: [{ tag: TAG, monday: MONDAY_ISO, blocks: [b] }],
  };
}

/** L'ANCIENNE forme, gardée ici comme témoin : c'est elle qu'on remplace. */
const alteForm = (d) => dayDate(MONDAY_ISO, d).toISOString().slice(0, 10);

// ------------------------------------------------------------
//  ÉTAGE UNIT — la règle, par la surface exportée de lib/dates.
// ------------------------------------------------------------
describe("n°251 · UNIT — un jour d'Einsatz se formate en LOCAL", () => {
  it("① chaque index de jour rend SA date de calendrier", () => {
    const attendu = ["2026-08-03", "2026-08-04", "2026-08-05", "2026-08-06",
      "2026-08-07", "2026-08-08", "2026-08-09"];
    // Vrai sous tout fuseau : le lundi fait l'aller-retour par le même instant,
    // `dayDate` ajoute des jours LOCAUX, `isoDay` lit des getters LOCAUX.
    expect(attendu.map((_, d) => isoDay(dayDate(MONDAY_ISO, d)))).toEqual(attendu);
  });

  it("② le mercredi mesuré à l'écran est bien le 05.08, jamais le 04.08", () => {
    expect(isoDay(dayDate(MONDAY_ISO, MITTWOCH_D))).toBe(MITTWOCH_ISO);
  });

  it("③ le piège lui-même : à l'est de Greenwich, toISOString() rend la VEILLE", () => {
    const mi = dayDate(MONDAY_ISO, MITTWOCH_D);
    expect(isoDay(mi)).toBe(MITTWOCH_ISO);
    if (mi.getTimezoneOffset() < 0) {
      // Europe/Berlin en août = UTC+2 : c'est le cas mesuré en production.
      expect(alteForm(MITTWOCH_D), "l'ancienne forme décalait d'un cran").toBe("2026-08-04");
      expect(alteForm(MITTWOCH_D)).not.toBe(isoDay(mi));
    } else {
      // Sous UTC les deux formes coïncident : le défaut est invisible ici.
      expect(alteForm(MITTWOCH_D)).toBe(MITTWOCH_ISO);
    }
  });
});

// ------------------------------------------------------------
//  ÉTAGE KETTE — les VRAIS modules voisins, dans les DEUX sens.
// ------------------------------------------------------------
describe("n°251 · KETTE — appelant → module → consommateur", () => {
  // --- sens 1 : le Postfach vers le ciblage (dateien/logic.js) ---
  it("④ le dossier ouvert se vise LUI-MÊME — « 🎯 1 Baustelle »", () => {
    const von = isoDay(dayDate(MONDAY_ISO, MITTWOCH_D));
    const ziele = zielBaustellen(daten().weeks,
      { name: "T11-BAU-NACHTRAG", anr: "", vonISO: von, bisISO: von });
    expect(ziele, "l'écran annonçait 0, il doit annoncer 1").toHaveLength(1);
    expect(ziele[0].tage).toEqual([MITTWOCH_D]);
    expect(ziele[0].key).toBe(`${TAG}|0`);
  });

  it("⑤ avec la borne décalée d'un jour, il ne visait RIEN — le défaut mesuré", () => {
    const veille = "2026-08-04";
    expect(zielBaustellen(daten().weeks,
      { name: "T11-BAU-NACHTRAG", anr: "", vonISO: veille, bisISO: veille }),
    ).toHaveLength(0);
  });

  // --- sens 2 : le Zeitraum écrit vers l'argent (lib/geld.js) ---
  const erloes = (von, bis) => {
    const g = buildGeld(daten(), {
      rechnungen: [{ id: "r1", nr: "P-2026-251", anr: "", baustelle: "T11-BAU-NACHTRAG",
        betrag: 900, datum: MITTWOCH_ISO, von, bis, bezahlt: true }],
    }, {});
    return { total: Object.values(g.erloes).reduce((s, v) => s + v, 0), unmatched: g.unmatched.length };
  };

  it("⑥ une Rechnung dont le Zeitraum vient de la règle CRÉDITE l'Einsatz", () => {
    const von = isoDay(dayDate(MONDAY_ISO, MITTWOCH_D));
    const r = erloes(von, von);
    expect(r.total, "900 € doivent se rattacher").toBeCloseTo(900, 2);
    expect(r.unmatched, "rien ne disparaît en silence").toBe(0);
  });

  it("⑦ avec l'ancienne borne, l'argent ne se rattachait à rien — n°75 au producteur", () => {
    const r = erloes("2026-08-04", "2026-08-04");
    expect(r.total, "le consommateur corrigé ne peut rien pour un producteur décalé").toBe(0);
    expect(r.unmatched, "la facture payée tombe dans les non rattachées").toBe(1);
  });

  it("⑧ le Zeitraum du jour même reste INCLUSIF aux deux bornes", () => {
    const von = isoDay(dayDate(MONDAY_ISO, MITTWOCH_D));
    expect(erloes(von, "2026-08-09").total).toBeCloseTo(900, 2); // borne de fin large
    expect(erloes("2026-08-03", von).total).toBeCloseTo(900, 2); // borne de début large
  });
});

// ------------------------------------------------------------
//  LE BALAYAGE DE FAMILLE, TENU FERMÉ.
//
//  C'est la moitié qui a manqué au 23.07 : la règle avait été écrite et
//  appliquée à trois appels sur douze. Une assertion sur les SOURCES est le
//  seul garde-fou qui empêche le douzième de repousser — même technique que
//  `interaktion.invalidation-clefs`.
// ------------------------------------------------------------
const RACINE = new URL("../../../", import.meta.url);
const FICHIERS = [
  "modules/ln/hooks.js",
  "modules/ln/components/LnPruefPanel.jsx",
  "modules/dateien/components/BaustellenPostfach.jsx",
];
/** Sans les commentaires : ces fichiers PARLENT du piège, exprès. */
const sansCommentaires = (s) =>
  s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/.*$/gm, "$1");

describe("n°251 · FAMILLE — plus un seul jour d'Einsatz sérialisé en UTC", () => {
  it.each(FICHIERS)("%s n'écrit plus toISOString().slice(0, 10) sur une date-jour", (f) => {
    const src = sansCommentaires(readFileSync(new URL(f, RACINE), "utf8"));
    // `new Date().toISOString()` complet (un horodatage) reste légitime ;
    // c'est la troncature à 10 caractères qui fabrique un JOUR.
    const jours = src.match(/toISOString\(\)\s*\.slice\(0,\s*10\)/g) || [];
    const surHeute = src.match(/new Date\(\)\s*\.toISOString\(\)\s*\.slice\(0,\s*10\)/g) || [];
    // Reste tolérée ici : la famille « HEUTE » (new Date()), traitée à part —
    // voir RETEST-QUEUE. Aucun autre décalage ne doit subsister.
    expect(jours.length - surHeute.length,
      `${f} : un jour d'Einsatz repasse par UTC`).toBe(0);
  });

  it("⑨ isoDay reste la seule forme, et elle est bien celle des hooks LN", () => {
    const src = readFileSync(new URL("modules/ln/hooks.js", RACINE), "utf8");
    const alle = src.match(/instanceof Date \?[^\n]*/g) || [];
    const viaIsoDay = alle.filter((l) => /isoDay\(/.test(l));
    // Neuf aiguillages de jour à l'origine : les TROIS que le 23.07 avait
    // corrigés (l. 286, 426, 445) et les SIX qu'il avait laissés.
    // 05.09.2026 (S67) : ce banc comptait NEUF tout court. Chaque geste de
    // jour LÉGITIME ajouté depuis — ici le dépôt groupé du LN,
    // `gleicheBaustellenLnRec` — le faisait tomber sans qu'aucune date ne
    // soit repassée par UTC. Ce qu'il doit garder n'est pas un NOMBRE mais
    // une LOI : tout aiguillage de jour passe par isoDay, et la famille
    // corrigée ne rétrécit jamais.
    expect(alle.length, "les aiguillages de jour du module LN").toBeGreaterThanOrEqual(9);
    expect(viaIsoDay.length,
      "un aiguillage de jour ne passe pas par isoDay").toBe(alle.length);
  });
});
