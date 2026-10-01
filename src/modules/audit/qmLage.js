// ============================================================
//  QM3 · 01.10.2026 — LA LAGE DU QUALITÄTSMANAGEMENT : CE QU'IL A À FAIRE,
//  RANGÉ DANS LES SIX ESPACES DE SON CONCEPT.
//
//  POURQUOI CE FICHIER EXISTE. Wilfrid, le 01.10 : « Il manque un module dans
//  ce profil qui guide le Qualitätsmanager à avoir un Übersicht general de tt
//  ce qu il a a faire… il doit avoir en quelque sorte un QM assistant qui le
//  guide dans son analyse. » Mesuré le même jour : le profil ouvrait l'app sur
//  le Baustellen-Postfach, qui montre des documents de LN ; la file de
//  décision produisait SEIZE faits pour lui et il n'avait aucune porte pour en
//  voir un seul ; et il était le seul profil chargé de faits sans Kompass.
//
//  CE QUE CE FICHIER NE FAIT PAS, ET C'EST L'ESSENTIEL. Il ne calcule rien, il
//  ne juge rien, il n'ouvre aucune source. Il RANGE ce que la file unique dit
//  déjà, dans les six espaces que le §8 du concept nomme. Un second juge
//  diverge du premier au premier correctif, et la maison l'a payé assez
//  souvent pour qu'on ne recommence pas.
//
//  LA CLEF DE RANGEMENT EST FERMÉE, ET SON RESTE EST VISIBLE. Chaque règle de
//  `ENTSCHEIDUNG_REGELN` est nommée dans un espace, ou elle tombe dans le
//  septième tas, `ausserhalb`, qui se MONTRE. Une règle neuve que personne
//  n'aurait rangée s'y verrait le jour même, au lieu de disparaître dans un
//  total. C'est la seule façon qu'un rangement ne mente pas.
//
//  UN INCONNU N'EST PAS UN ZÉRO. Un fait « nicht gemessen » reste marqué comme
//  tel et il ne compte pas comme une tâche ouverte : il compte comme une
//  source qui n'a pas répondu, et l'espace le dit avec ses mots.
// ============================================================
import { entscheidungenFuer, ENTSCHEIDUNG_REGELN } from "../../lib/entscheidungen.js";

/** Les six espaces fonctionnels du §8 du concept, dans son ordre, avec les
 *  Aufgaben du §2 qu'ils servent. Les libellés sont ceux du concept. */
export const QM_RAEUME = Object.freeze([
  {
    code: "einsatzbereitschaft",
    wort: "Einsatzbereitschaft",
    satz: "Nächste Schichten und dokumentierte Voraussetzungen, die noch offen sind.",
    aufgaben: [2],
    regeln: ["einweisung_fehlt", "schicht_unbestaetigt", "schicht_problem",
      "material_nicht_bereit", "unterkunft_fehlt"],
  },
  {
    code: "kontrollen",
    wort: "Baustellenkontrollen",
    satz: "Geplante Besuche, vorbereitete Mappen, Berichte, Feststellungen und ausstehende Unterschriften.",
    aufgaben: [3],
    regeln: ["kontrolle_offen"],
  },
  {
    code: "abweichungen",
    wort: "Abweichungen und Maßnahmen",
    satz: "Abweichungen, Maßnahmen, Verantwortliche, Fristen, Nachweise und Annahmen.",
    aufgaben: [4, 5],
    regeln: ["nk_wirksamkeit_offen", "nk_frist_ueberschritten"],
  },
  {
    code: "qualifikationen",
    wort: "Qualifikationen und Entwicklung",
    satz: "Prüfungen, Freigaben, Fristen, Nachunterweisungen und dokumentierte Begleitungen.",
    aufgaben: [2],
    regeln: ["ma_nicht_planbar", "nachweis_laeuft_ab", "pflicht_vor_einsatz"],
  },
  {
    code: "audits",
    wort: "Audits und Wirksamkeit",
    satz: "Gezielte Prüfungen, Abdeckung, Wiederholungen, Wirksamkeit und Punkte für die Managementbewertung.",
    aufgaben: [6, 8],
    regeln: ["ln_fehlt", "ln_abgelehnt", "ln_unterschrift_fehlt", "ln_scan_ohne_zuordnung",
      "ln_freigabe_ohne_empfaenger", "ln_ruecklauf_zu_pruefen", "ln_korrektur_angefordert",
      "ln_zuordnung_abweichung", "bericht_kritisch"],
  },
  {
    code: "datenqualitaet",
    wort: "Datenqualität",
    satz: "Fehlende, widersprüchliche oder veraltete Daten; betroffene Module; zu prüfende Korrekturen.",
    aufgaben: [9],
    // 01.10.2026 — CET ESPACE NE SE REMPLIT PAS D UNE REGLE, et c est voulu :
    // sa matière est ce que les sources TAISENT. Il prend donc les faits que
    // la file marque « nicht gemessen », qui sont exactement les sources qui
    // n'ont pas répondu — l'Aufgabe 9 mot pour mot, « sans confusion entre
    // absence d'information et valeur nulle ».
    regeln: [],
    nimmtStumme: true,
  },
]);

const text = (v) => String(v == null ? "" : v).trim();

/** L'index règle → espace, construit UNE fois à partir de la table ci-dessus.
 *  Une règle nommée dans deux espaces serait un fait compté deux fois : la
 *  construction le refuse, bruyamment, au chargement du module. */
const RAUM_JE_REGEL = (() => {
  const index = new Map();
  for (const r of QM_RAEUME) {
    for (const regel of r.regeln) {
      if (index.has(regel)) {
        throw new Error(`qmLage: la règle « ${regel} » est rangée deux fois `
          + `(${index.get(regel)} et ${r.code}) — un fait compterait double.`);
      }
      index.set(regel, r.code);
    }
  }
  return index;
})();

/** Les règles qu'aucun espace ne nomme. Elle se CALCULE, elle ne se recopie
 *  pas : une règle neuve y entre toute seule, et l'écran la montre. */
export function qmUngeordneteRegeln() {
  return ENTSCHEIDUNG_REGELN
    .map((r) => r.regel)
    .filter((regel) => !RAUM_JE_REGEL.has(regel));
}

/** La Lage du Qualitätsmanagement.
 *
 *  `welt` est le MÊME monde que celui de la file de décision : aucune source
 *  n'est relue ici. `null` quand il n'a pas été lu — l'écran écrit alors
 *  « nicht gemessen » et jamais « rien à faire ».
 *
 *  @returns {{raeume: Array, ausserhalb: Array, ungeordnet: string[],
 *             offen: number, stumm: number}|null}
 */
export function qmLage(welt, { profil = "qm" } = {}) {
  if (!welt || typeof welt !== "object") return null;
  const alle = entscheidungenFuer(text(profil) || "qm", welt);

  const parRaum = new Map(QM_RAEUME.map((r) => [r.code, []]));
  const stumme = [];
  const ausserhalb = [];

  for (const e of alle) {
    if (e.nichtGemessen) { stumme.push(e); continue; }
    const code = RAUM_JE_REGEL.get(e.regel);
    if (code) parRaum.get(code).push(e);
    else ausserhalb.push(e);
  }

  const raeume = QM_RAEUME.map((r) => {
    const fakten = parRaum.get(r.code) || [];
    // L'espace de la qualité des données prend les sources muettes : elles
    // SONT sa matière, et non un défaut de mesure de l'écran.
    const stummeHier = r.nimmtStumme ? stumme : [];
    return {
      code: r.code, wort: r.wort, satz: r.satz, aufgaben: r.aufgaben,
      fakten,
      stumm: stummeHier,
      // Le compte des faits OUVERTS. Un inconnu n'y entre pas : il a sa propre
      // ligne, parce qu'une source qui se tait n'est pas une tâche faite.
      offen: fakten.length,
      ungemessen: stummeHier.length,
    };
  });

  return {
    raeume,
    ausserhalb,
    ungeordnet: qmUngeordneteRegeln(),
    offen: raeume.reduce((n, r) => n + r.offen, 0),
    stumm: stumme.length,
  };
}
