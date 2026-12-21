// ============================================================
//  PROJEKTIERUNG · LE JEU DE RÈGLES (paramètres et catalogue des mesures)
//
//  Demande du propriétaire (16.11.2026) : le module ne s'arrête pas aux
//  plans déjà lus ; il sert pour toute voie, toute mesure et tout matériel,
//  et ses règles de calcul sont soit détectées dans le plan, soit réglables.
//
//  Ce fichier porte donc deux choses, et aucun calcul :
//    1. PARAMETER — chaque valeur qui entre dans un calcul, avec sa valeur
//       par défaut, ses bornes quand une règle officielle en fixe, et sa
//       source. Une valeur se règle à deux étages : les réglages de la
//       maison, puis le dossier. Hors bornes, elle n'est pas refusée en
//       silence : elle sort dans `verstoesse` et bloque la remise au contrôle.
//    2. KATALOG — les mesures du Sicherungsplan (Vordruck 132.0118V10,
//       Abschnitt 2.1 et 2.2), chacune ramenée à un procédé : faut-il
//       avertir, par quoi le signal se déclenche, quelle feuille en sort.
//
//  Sources : DGUV Regel 101-024 (édition 2008), DGUV Vorschrift 78, le
//  Vordruck 132.0118V10 de la DB (pieds du tableau 3.1) et les réponses du
//  propriétaire. Là où aucune source publique ne fixe une valeur, le
//  paramètre n'a PAS de valeur par défaut : il se saisit.
// ============================================================

const Q_HAUS = "Vorgabe des Hauses (16.11.2026)";
const Q_453 = "Vorgabe des Hauses (16.11.2026); DGUV Regel 101-024: in der Regel 15 s (4.5.3), mindestens 10 s (4.5.4)";
const Q_459 = "DGUV Regel 101-024, 4.5.9 und Anhang 4";
const Q_LA = "DGUV Regel 101-024, Anhang 4.1 (La über die ganze Annäherung) oder Anhang 4.2 mit FBBAU-004 (La nur an der Arbeitsstelle)";
const Q_458 = "DGUV Regel 101-024, 4.5.5 und 4.5.8";
const Q_456 = "DGUV Regel 101-024, 4.5.6 und 5.3.1";
const Q_FN1 = "Vordruck 132.0118V10, Tabelle 3.1, Fußnote 1";
const Q_FN2 = "Vordruck 132.0118V10, Tabelle 3.1, Fußnote 2";
const Q_43 = "DGUV Regel 101-024, 4.3";
const Q_571 = "DGUV Regel 101-024, 5.7.1";
const Q_56 = "DGUV Regel 101-024, 5.6";
const Q_VORDRUCK_3DB = "Vordruck 132.0118V10, Abschnitt 2.1 (Ausschlusskriterium Störschall)";
const Q_58 = "DGUV Regel 101-024, 5.8";
const Q_SIGNALBUCH = "Signalbuch (Ril 301), Signale Lf 1 bis Lf 3; der Bremsweg der Strecke steht im VzG";
const Q_A08_150 = "RRil 132.0118 A08, Abschnitt 1 (13), nach DB InfraGO, Foliensatz zur Überarbeitung der RRil 132.0118 (16.01.2023); Herkunft: DGUV Information 201-021, S. 100 (halbe Länge der größten Fließbandmaschine)";
const Q_A08_ZUSCHLAG = "RRil 132.0118 A08, nach DB InfraGO, Foliensatz zur Überarbeitung der RRil 132.0118 (16.01.2023): Mindestsicherheitszuschlag ATWS 20 s; 15 s bei bidirektionalem Funk und 10 s bei reiner Kabelanlage nur mit Zustimmung der BzS";
const Q_ABB5 = "BahnPraxis B 7-8/2013, Abbildung 5 (TM 2013-132): n = ⌈L ÷ 2a⌉ + 1 je Kette; BG BAU Baustein C 432 (üblicher Abstand 30 m, Diagramme bis 30 m)";
const Q_OFFEN = "keine öffentliche Quelle: Wert des Hauses bzw. der Betra";

/**
 * @typedef {{wert:any, einheit?:string, min?:number, max?:number, werte?:string[], quelle:string, erkennung?:string}} Parameter
 * `erkennung` nomme l'endroit du plan où la valeur se lit quand elle s'y trouve.
 */
export const PARAMETER = Object.freeze({
  // ── Sicherheitsfrist ────────────────────────────────────────────────
  sicherheitszuschlagS: { wert: 25, einheit: "s", min: 10, max: 60, quelle: Q_453 },
  /** Räumzeit d'une voie voisine où l'on n'entre pas : la maison ne la compte pas. */
  raeumzeitNglS: { wert: 0, einheit: "s", min: 0, max: 60, quelle: Q_458 },
  /** Räumzeit d'une voie de travail avertie : lue dans l'Abschnitt 1, sinon saisie. */
  raeumzeitAglS: { wert: null, einheit: "s", min: 0, max: 60, quelle: Q_458, erkennung: "abschnitt1.raeumzeit" },
  raeumzeitMaxSipoS: { wert: 20, einheit: "s", min: 0, max: 20, quelle: Q_456 },
  raeumzeitMaxAtwsS: { wert: 30, einheit: "s", min: 0, max: 30, quelle: Q_456 },
  fristMinUeberwachungspostenS: { wert: 20, einheit: "s", min: 20, quelle: Q_FN1 },
  fristMaxUeberwachungspostenS: { wert: 35, einheit: "s", max: 35, quelle: Q_FN1 },
  fristMinBisDreiVersicherteS: { wert: 20, einheit: "s", min: 20, quelle: Q_56 },

  // ── Annäherungsstrecke ──────────────────────────────────────────────
  /** tabelle = les tableaux officiels ; stufe = palier de `stufeKmh` puis formule ; formel = vitesse exacte. */
  asVerfahren: { wert: "tabelle", werte: ["tabelle", "stufe", "formel"], quelle: Q_459 },
  stufeKmh: { wert: 20, einheit: "km/h", min: 5, max: 40, quelle: Q_HAUS },
  /** durchgehend = la vitesse réduite vaut sur toute l'approche ; arbeitsstelle = seulement au chantier. */
  laVerfahren: { wert: "durchgehend", werte: ["durchgehend", "arbeitsstelle"], quelle: Q_LA },
  /** Supplément quand une machine avertit par sa propre installation dans une voie non fermée. */
  maschinenWarnanlageM: { wert: 150, einheit: "m", min: 150, quelle: Q_FN2 },
  maschineneigeneWarnanlage: { wert: false, werte: [false, true], quelle: Q_FN2 },
  /** Les 150 m du Handschalter. Sans réglage (null) la règle décide (regeln.js, `verlaengerung150`) :
   *  d'office pour le TWS mit Handschalter im nicht gesperrten Arbeitsgleis (mesure Arbeitsgleis
   *  n° 4), jamais pour le Handschalter d'une voie voisine. true = forcer, false = retirer ;
   *  dans les deux cas un Hinweis le dit. */
  handschalterVerlaengerung: { wert: null, werte: [false, true], quelle: Q_A08_150 },

  // ── Limites de vitesse des procédés ─────────────────────────────────
  vMaxAbsperrpostenKmh: { wert: 160, einheit: "km/h", max: 160, quelle: Q_43 },
  vMaxAglNichtGesperrtKmh: { wert: 200, einheit: "km/h", max: 200, quelle: Q_571 },

  // ── Avertissement ───────────────────────────────────────────────────
  abstandWarngeberM: { wert: 30, einheit: "m", min: 1, max: 30, quelle: Q_ABB5 },
  /** annaeherung = ⌈Annäherungsstrecke ÷ Abstand⌉ (règle du propriétaire, 16.11.2026 : 420 m ÷ 30 m = 14 ;
   *  420 ÷ 27 = 15,56 → 16) ; haus = longueur du Warnbereich ÷ Abstand (ancienne règle de la maison) ;
   *  aufstellregel = ⌈L ÷ Abstand⌉ + 1 je Kette (BahnPraxis B 7-8/2013, Abbildung 5). */
  // Défaut voulu par le propriétaire (16.11.2026) : "annaeherung". Une feuille peut porter un
  // nombre saisi à la main (dossier.js, blattWertSetzen : « punktuelle Warnung » 1 + 1), qui passe devant.
  // 16.11.2026, essai plan par plan contre les 19 feuilles signées de la maison (ordre du propriétaire :
  // « tester un par un et voir si ça donne vraiment la même chose ») : 18 feuilles portent 1 + 1
  // (« Punktuelle Warnung im Arbeitsbereich »), la 19e 7 + 7 à 27 m sur la Stopfmaschine. « annaeherung »
  // n'en redonne aucune, « haus » neuf. Le défaut redonne donc les feuilles : punktuell = 1 par sens sur
  // un chantier mobile ou ponctuel ; sur machine ou chantier fixe, longueur ÷ Abstand. La règle
  // « Annäherungsstrecke ÷ Abstand » reste calculée et montrée à côté (blatt.warngeber.nachAnnaeherung).
  warngeberZaehlung: { wert: "punktuell", werte: ["punktuell", "annaeherung", "haus", "aufstellregel"], quelle: `${Q_HAUS}; Aufstellregel: ${Q_ABB5}` },
  /** Warngeber posés sur les machines (Abschnitt 2.14 / 3.2) : 27 m (feuille signée FF5 ; « tt les 30 m tu pose 1 ou tt les 27 m »). */
  abstandWarngeberMaschineM: { wert: 27, einheit: "m", min: 1, max: 30, quelle: Q_HAUS },
  warngeberJeRichtungMin: { wert: 1, min: 1, quelle: Q_HAUS },
  warnsignalpegelDbA: { wert: 120, einheit: "dB(A)", min: 80, max: 130, quelle: Q_HAUS },
  warnsignalUeberStoerschallDb: { wert: 3, einheit: "dB", min: 3, quelle: Q_VORDRUCK_3DB },

  // ── Feste Absperrung ────────────────────────────────────────────────
  faHoeheMinM: { wert: 0.75, einheit: "m", min: 0.75, quelle: Q_58 },
  /** Longueur d'un élément et entraxe des poteaux : propres au système posé. */
  faElementLaengeM: { wert: null, einheit: "m", min: 0.5, max: 12, quelle: Q_OFFEN },
  faPfostenAbstandM: { wert: null, einheit: "m", min: 0.5, max: 12, quelle: Q_OFFEN },
  faUeberstandM: { wert: 0, einheit: "m", min: 0, max: 200, quelle: Q_OFFEN },

  // ── Lf-Signalisierung (Langsamfahrstelle) ───────────────────────────
  /** Bremsweg der Strecke : propre à la ligne (400, 700 ou 1000 m), jamais deviné. */
  lfBremswegM: { wert: null, einheit: "m", min: 100, max: 1500, quelle: Q_SIGNALBUCH },
  /** Recul de l'Endscheibe Lf 3 après la fin de la zone (0 = à la fin). */
  lfEndeVersatzM: { wert: 0, einheit: "m", min: 0, max: 1500, quelle: Q_OFFEN },
});

/**
 * Les réglages effectifs : défauts, puis les couches dans l'ordre (maison,
 * dossier). Une clé inconnue ou une valeur hors bornes sort dans `verstoesse`
 * et la valeur par défaut reste en place.
 * @param  {...object} schichten
 * @returns {{werte: object, herkunft: object, verstoesse: Array<{code:string, parameter:string, wert:any}>}}
 */
export function regelwerk(...schichten) {
  const werte = {};
  const herkunft = {};
  const verstoesse = [];
  for (const [k, p] of Object.entries(PARAMETER)) { werte[k] = p.wert; herkunft[k] = 0; }
  schichten.forEach((schicht, i) => {
    for (const [k, v] of Object.entries(schicht || {})) {
      // Propre à PARAMETER seulement : « constructor » ou « toString » ne sont pas des règles.
      const p = Object.hasOwn(PARAMETER, k) ? PARAMETER[k] : null;
      if (!p) continue; // les autres options du dossier (sens du plan…) ne sont pas des règles
      if (v == null) continue;
      const fehler = p.werte ? !p.werte.includes(v)
        : typeof v !== "number" || !Number.isFinite(v) || (p.min != null && v < p.min) || (p.max != null && v > p.max);
      if (fehler) { verstoesse.push({ code: "parameter_ausserhalb_regel", parameter: k, wert: v }); continue; }
      werte[k] = v;
      herkunft[k] = i + 1;
    }
  });
  return { werte, herkunft, verstoesse };
}

// ─────────────────────────────────────────────────────────────────────
//  Les procédés
//
//  warnung        : un signal avertit les Versicherten d'une circulation
//  einschaltung   : ce qui le déclenche — "handschalter" (un poste appuie),
//                   "technisch" (détection sur la voie), "posten" (le poste
//                   donne lui-même le signal), null (personne n'avertit)
//  blatt          : la feuille qui en sort, ou null
//  art31          : la forme de la colonne du tableau 3.1
//  raeumzeitMax   : le paramètre qui borne la Räumzeit dans une voie de
//                   travail non fermée
//  ueberwachung   : un Überwachungsposten fait partie de la mesure
// ─────────────────────────────────────────────────────────────────────
const V = (o) => Object.freeze({ warnung: false, einschaltung: null, blatt: null, raeumzeitMax: null, ueberwachung: false, ...o });

export const VERFAHREN = Object.freeze({
  sperrung: V({ art31: "sperrung" }),
  sperrung_fahrten_20: V({ art31: "sperrung" }),
  /** Voie fermée où roulent des véhicules de chantier, avec avertissement. */
  sperrung_fahrten_warnung: V({ art31: "sperrung_warnung", warnung: true, einschaltung: "wahl", blatt: "warnsystem" }),
  feste_absperrung: V({ art31: "feste_absperrung", blatt: "feste_absperrung" }),
  feste_absperrung_atws: V({ art31: "feste_absperrung_warnung", warnung: true, einschaltung: "technisch", blatt: "warnsystem" }),
  atws: V({ art31: "warnung", warnung: true, einschaltung: "technisch", blatt: "warnsystem", raeumzeitMax: "raeumzeitMaxAtwsS" }),
  atws_ueberwachung: V({ art31: "warnung", warnung: true, einschaltung: "technisch", blatt: "warnsystem", raeumzeitMax: "raeumzeitMaxAtwsS", ueberwachung: true }),
  handschalter: V({ art31: "warnung", warnung: true, einschaltung: "handschalter", blatt: "warnsystem", raeumzeitMax: "raeumzeitMaxSipoS" }),
  handschalter_ueberwachung: V({ art31: "warnung", warnung: true, einschaltung: "handschalter", blatt: "warnsystem", raeumzeitMax: "raeumzeitMaxSipoS", ueberwachung: true }),
  sicherungsposten: V({ art31: "warnung", warnung: true, einschaltung: "posten", blatt: "postenplan", raeumzeitMax: "raeumzeitMaxSipoS" }),
  /** Le Fahrdienstleiter prévient le chantier avant chaque circulation. */
  benachrichtigung: V({ art31: "benachrichtigung" }),
  absperrposten: V({ art31: "absperrposten" }),
  /** Signalabhängige Arbeitsstellen-Sicherungsanlage : l'installation de la ligne avertit. */
  asa: V({ art31: "warnung", warnung: true, einschaltung: "technisch", blatt: null }),
});

/**
 * Mesure cochée → procédé. `null` = la mesure existe mais ne se calcule
 * pas (le code d'erreur dit pourquoi).
 */
export function verfahrenVon(art, massnahme, unter = {}) {
  if (unter.asa) return { verfahren: "asa" };
  if (unter.besondere) return { fehler: "besondere_massnahme_2_13" };
  if (massnahme == null) return { fehler: "keine_massnahme_angekreuzt" };
  if (art === "agl") {
    switch (massnahme) {
      case 1: return { verfahren: "sperrung" };
      case 2:
        if (unter.hoechstens20 && unter.warnungAtwsSipo) return { fehler: "agl_2_beide_unterkaestchen" };
        if (unter.hoechstens20) return { verfahren: "sperrung_fahrten_20" };
        if (unter.warnungAtwsSipo) return { verfahren: "sperrung_fahrten_warnung" };
        return { fehler: "agl_massnahme_ohne_regel" };
      case 3: return { verfahren: "atws_ueberwachung" };
      case 4: return { verfahren: "handschalter_ueberwachung" };
      case 5: return { verfahren: "benachrichtigung" };
      case 6: return { fehler: "persoenliches_warngeraet_nicht_zugelassen" };
      case 7: return { verfahren: "sicherungsposten" };
      default: return { fehler: "agl_massnahme_ohne_regel" };
    }
  }
  if (art === "ngl") {
    switch (massnahme) {
      case 1: return { verfahren: "sperrung" };
      case 2: return { verfahren: "feste_absperrung" };
      case 3: return { verfahren: "feste_absperrung_atws" };
      case 4: return { verfahren: "atws" };
      case 5: return { verfahren: unter.ueberwachungsposten ? "handschalter_ueberwachung" : "handschalter" };
      case 6: return { verfahren: "benachrichtigung" };
      case 7: return { fehler: "persoenliches_warngeraet_nicht_zugelassen" };
      case 8: return { verfahren: unter.sicherungspostenOhneWarnsystem ? "sicherungsposten" : "absperrposten" };
      default: return { fehler: "ngl_massnahme_ohne_regel" };
    }
  }
  return { fehler: "gleisart_unbekannt" };
}

/**
 * Bornes de la règle qui ne sont pas des réglages : elles lèvent un Hinweis à acquitter.
 * Source : RRil 132.0118 A08, citée par le Foliensatz DB InfraGO du 16.01.2023 (systeme.js,
 * QUELLEN.db_foliensatz_4).
 */
export const A08_GRENZEN = Object.freeze({
  /** Sicherheitszuschlag minimal d'un ATWS ; en dessous, la condition doit être remplie. */
  zuschlagMinAtwsS: Object.freeze({ wert: 20, einheit: "s", quelle: Q_A08_ZUSCHLAG }),
  zuschlagMinFunkBidirektionalS: Object.freeze({ wert: 15, einheit: "s", quelle: Q_A08_ZUSCHLAG }),
  zuschlagMinKabelS: Object.freeze({ wert: 10, einheit: "s", quelle: Q_A08_ZUSCHLAG }),
  /** TWS mit Handschalter im nicht gesperrten Arbeitsgleis (Abschnitt 1 (13)). */
  handschalterAglVerlaengerungM: Object.freeze({ wert: 150, einheit: "m", quelle: Q_A08_150 }),
  handschalterAglRaeumzeitMaxS: Object.freeze({ wert: 20, einheit: "s", quelle: Q_A08_150 }),
  handschalterAglZuschlagMinS: Object.freeze({ wert: 15, einheit: "s", quelle: Q_A08_150 }),
});

/** Les mesures dont la colonne 3.1 a été lue sur un plan signé (corpus). */
export const MIT_VORBILD = Object.freeze(["sperrung", "sperrung_fahrten_20", "feste_absperrung", "handschalter", "absperrposten"]);
