// ============================================================
//  l-revue-b (11.11.2026) — UN JOUR MUET N'EST PAS UN JOUR « FREMD ».
//
//  LA RÈGLE, et c'est le fichier lui-même qui l'écrit, deux fois :
//   · « La propriété de la mesure décide de la firme, et JAMAIS un défaut » ;
//   · DEFAUT S069-4 : « `eindeutig` JETTE LES VIDES, DONC LES JOURS SANS
//     MESURE. Un seul jour marqué « josan » parmi des jours sans Zusatz
//     laissait `eigentuemer` à `["josan"]`, et toute la visite passait JOSAN.
//     … la marque ne vaut pour la visite que si CHAQUE jour retenu la porte. »
//
//  LE DÉFAUT : cette phrase a été appliquée à la branche `josan`
//  (`alleTageJosan`, qui exige bien chaque jour) et **pas** à la branche
//  `fremd`, restée sur `eigentuemer.includes("fremd")` — c'est-à-dire « au
//  moins un jour ». Un seul jour marqué « fremd » parmi des jours sans Zusatz
//  imprimait donc « Fremdfirma » ET LE NOM DE LA FIRME dans la section 1 d'un
//  formulaire QM qui part chez un tiers, alors que la propriété des autres
//  jours est INCONNUE. C'est la même faute, dans l'autre sens : la maison ne
//  s'impute pas une mesure, et elle n'en impute pas davantage une à autrui.
//
//  CE QUI N'EST PAS LA MÊME CHOSE, et le banc `bugs947/l03/S069-4` l'épingle
//  comme une DÉCISION : « un jour fremd parmi des jours josan reste
//  Fremdfirma ». Là, aucun jour n'est muet — les jours se CONTREDISENT, et la
//  maison a tranché pour le plus prudent : ne pas s'attribuer la mesure. Cette
//  décision ne bouge pas, et ⑤ ici la garde. Le discriminant n'est donc pas
//  « tous fremd » mais « AUCUN jour muet » : un silence est un inconnu, un
//  désaccord est un fait. (J'avais d'abord écrit « tous fremd », et c'est ce
//  banc-là qui m'a arrêté.)
//
//  ROUGE AVANT : ① et ②. ③, ④ et ⑤ sont les témoins — rien n'est resserré
//  quand chaque jour parle, et la branche `josan` ne bouge pas d'un signe.
//
//  DONNÉES INVENTÉES (« P-Beispielstrecke Süd », « P-Bau Beispiel GmbH »).
// ============================================================
import { describe, it, expect } from "vitest";
import { emptyBlock } from "../woche.js";
import {
  kontrolleVorbereiten, UMFANG_BESUCH, KONTROLLE_GRUENDE, KONTROLLE_MANGEL_LABEL,
} from "../kontrolle.js";

const FIRMA = "P-Bau Beispiel GmbH";

/** Une semaine d'un seul Kasten : deux jours, et l'`eigentum` qu'on veut sur
 *  chacun. `null` = ce jour n'a aucun Zusatz (le cas du défaut). */
function woche(eigentumParJour) {
  const b = emptyBlock();
  const p = () => ({ perDay: Array(7).fill(null).map(() => ({})) });
  b.pers = [p()];
  [0, 1].forEach((d) => {
    b.titles[d] = "P-Beispielstrecke Süd";
    b.days[d] = { ...b.days[d], uhrzeit: "06:00-14:00", kunde: "P-Kunde", sid: "s-revb-" + d };
    b.pers[0].perDay[d] = { gemeldet: "P-Anna Beispiel", funktion: "150 SA" };
    const eig = eigentumParJour[d];
    if (eig) b.days[d].z = { eigentum: eig };
  });
  return { tag: "05.01-11.01.99", monday: new Date(2099, 0, 5).toISOString(), blocks: [b] };
}

const besuch = (eigentumParJour) => kontrolleVorbereiten({
  week: woche(eigentumParJour), bi: 0, tage: [0, 1], umfang: UMFANG_BESUCH,
  akte: "AKTE-2099-0001", vorbereitetVon: "P-Dispo",
});

/** Le manque de la firme, tel que la préparation le pose — ou `null`. */
const mangelFirma = (v) => ((v.entwurf && v.entwurf.zuErgaenzen) || []).find((m) => m.feld === "ausfuehrende_firma") || null;

describe("kontrolleVorbereiten · « Fremdfirma » ne s'imprime que si AUCUN jour retenu n'est muet", () => {
  // ----------------------------------------------------------
  //  ① UN SEUL JOUR MARQUÉ « fremd », l'autre sans Zusatz.
  // ----------------------------------------------------------
  it("① un jour « fremd » et un jour inconnu : la firme n'est PAS imprimée", () => {
    const v = besuch([{ massnahme: "fremd", firma: FIRMA }, null]);
    expect(v.refus, JSON.stringify(v.refus || {})).toBeFalsy();
    expect(v.entwurf.felder.ausfuehrende_firma, "← rouge avant : la firme s'imprimait").toBeUndefined();
    expect(v.entwurf.felder.massnahme_eigentum, "← rouge avant : « Fremdfirma » était affirmé").toBeUndefined();
    // ET LE MANQUE EST POSÉ, avec le motif qui dit la vérité : on ne sait pas
    // à qui est la mesure.
    const m = mangelFirma(v);
    expect(m, "la firme manquante est nommée").toBeTruthy();
    expect(m.label).toBe(KONTROLLE_MANGEL_LABEL.ausfuehrende_firma);
    expect(m.grund).toBe(KONTROLLE_GRUENDE.firma_unbekannt);
  });

  // ----------------------------------------------------------
  //  ② LE MÊME CAS, DANS L'AUTRE ORDRE — le jour inconnu d'abord.
  // ----------------------------------------------------------
  it("② l'ordre des jours n'y change rien", () => {
    const v = besuch([null, { massnahme: "fremd", firma: FIRMA }]);
    expect(v.entwurf.felder.ausfuehrende_firma).toBeUndefined();
    expect(v.entwurf.felder.massnahme_eigentum).toBeUndefined();
    expect(mangelFirma(v).grund).toBe(KONTROLLE_GRUENDE.firma_unbekannt);
  });

  // ----------------------------------------------------------
  //  ③ TÉMOIN — LA MARQUE UNANIME GARDE SON EFFET. Rien n'est resserré.
  // ----------------------------------------------------------
  it("③ les DEUX jours « fremd » avec la même firme : elle s'imprime", () => {
    const eig = { massnahme: "fremd", firma: FIRMA };
    const v = besuch([eig, { ...eig }]);
    expect(v.entwurf.felder.massnahme_eigentum.wert).toBe("Fremdfirma");
    expect(v.entwurf.felder.ausfuehrende_firma.wert).toBe(FIRMA);
    expect(mangelFirma(v)).toBeNull();

    // Deux firmes DIFFÉRENTES restent un manque, avec son propre motif —
    // inchangé : « welche gilt, sagt der Kontrolleur ».
    const zwei = besuch([eig, { massnahme: "fremd", firma: "P-Andere Beispiel AG" }]);
    expect(zwei.entwurf.felder.massnahme_eigentum.wert).toBe("Fremdfirma");
    expect(zwei.entwurf.felder.ausfuehrende_firma).toBeUndefined();
    expect(mangelFirma(zwei).grund).toBe(KONTROLLE_GRUENDE.firma_fremd);
  });

  // ----------------------------------------------------------
  //  ④ TÉMOIN — LA BRANCHE `josan` NE BOUGE PAS D'UN SIGNE (S069-4).
  // ----------------------------------------------------------
  it("④ « josan » : unanime il s'imprime, partiel il reste inconnu", () => {
    const j = { massnahme: "josan", firma: "" };
    const alle = besuch([j, { ...j }]);
    expect(alle.entwurf.felder.ausfuehrende_firma.wert).toBe("Josan GmbH");
    expect(alle.entwurf.felder.massnahme_eigentum.wert).toBe("JOSAN");
    expect(mangelFirma(alle)).toBeNull();

    const halb = besuch([j, null]);
    expect(halb.entwurf.felder.ausfuehrende_firma, "S069-4 : un seul jour ne suffit pas").toBeUndefined();
    expect(halb.entwurf.felder.massnahme_eigentum).toBeUndefined();
    expect(mangelFirma(halb).grund).toBe(KONTROLLE_GRUENDE.firma_unbekannt);
  });

  // ----------------------------------------------------------
  //  ⑤ TÉMOIN — LA DÉCISION DE LA MAISON NE BOUGE PAS : quand chaque jour
  //  PARLE et qu'ils se contredisent, « fremd » l'emporte. Ce n'est pas un
  //  silence, c'est un désaccord, et `bugs947/l03/S069-4` l'épingle.
  // ----------------------------------------------------------
  it("⑤ un jour « fremd » parmi des jours « josan » reste Fremdfirma", () => {
    const v = besuch([{ massnahme: "josan", firma: "" }, { massnahme: "fremd", firma: FIRMA }]);
    expect(v.entwurf.felder.massnahme_eigentum.wert).toBe("Fremdfirma");
    expect(v.entwurf.felder.ausfuehrende_firma.wert).toBe(FIRMA);
    expect(mangelFirma(v)).toBeNull();
  });
});
