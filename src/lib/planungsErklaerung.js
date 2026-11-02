// ============================================================
//  W4 · 29.09.2026 (clause 241 ④) — L'ASSISTANT DIT POURQUOI.
//
//  LE WORTLAUT : « meme le plannung assistenz doit etre verbessern et
//  optimiser...tout doit pouvoir etre expliquer au einsatzleiter ».
//
//  CE QUI EXISTAIT, ET CE QUI MANQUAIT. `scoreBeitraege` (module
//  einsatzsteuerung, E2 · U2.1) ouvre deja la boite du score : chaque terme
//  y porte sa valeur brute, son poids et son produit. Ce que personne ne
//  rendait, c'est une EXPLICATION — une suite de raisons ordonnees, du plus
//  decisif au plus inerte, avec les refus de la porte EN TETE, et un mot
//  pour chaque valeur que la maison ne connait pas.
//
//  TROIS REGLES, ET ELLES SONT LA RAISON D'ETRE DU FICHIER.
//
//  ① AUCUNE RAISON QUI NE VIENNE D'UNE VALEUR MESUREE. Un terme dont la
//     valeur est absente ne disparait pas (ce serait la faute U2.1 F5 : on
//     ne saurait plus s'il valait zero ou s'il n'a pas ete calcule) et ne
//     s'invente pas davantage : il s'ecrit « nicht bekannt », il pese ZERO,
//     et il le DIT. Un tarif horaire a 0 EUR n'est pas un tarif bon marche,
//     c'est un tarif qu'on n'a pas.
//
//  ② LA SOMME DES RAISONS EXPLIQUEES EST LE SCORE. `erklaerungSumme` retombe
//     sur `kandidatScore` au point pres — c'est la seule garantie qu'une
//     explication ne raconte pas une autre histoire que le classement. Les
//     raisons ⛔ de la porte pesent zero : elles n'entrent pas dans un score,
//     elles le REMPLACENT (une porte fermee n'est pas un mauvais rang).
//
//  ③ AUCUN LIBELLE NEUF SANS SES CINQ LANGUES. Les phrases des termes sont
//     celles de `scoreBeitraege`, deja traduites ; les motifs de refus sont
//     ceux de `sperrText`, deja traduits. Ce fichier n'ajoute que les mots
//     d'etat qui manquaient (« nicht bekannt », « keine Angabe », « zaehlt
//     nicht »), et ils entrent dans i18n.auto.js avec leurs signes.
//
//  CE QU'IL N'EST PAS : un second calcul. Il n'additionne rien lui-meme, il
//  ne rejuge aucune porte. Il LIT `scoreBeitraege` et les `gruende` que
//  `darfEingeplantWerden` a deja rendus. Deux implementations d'une meme
//  regle, c'est la famille de pannes que U0.2 a fermee ; on ne la rouvre pas
//  pour une phrase d'ecran.
// ============================================================
import { scoreBeitraege, sperrText } from "../modules/einsatzsteuerung/logic.js";
import { GEWICHT, SCHEIN_GEWICHT } from "./planungsAssistent.js";

/** Le sens d'une raison. « 0 » n'est pas dans le Wortlaut et il est
 *  necessaire : un terme MESURE qui ne pese pas (taux a zero, note absente,
 *  plafond atteint a zero) n'est ni un plus ni un moins, et le faire passer
 *  pour l'un des deux serait une valeur inventee. */
export const RICHTUNG = { PLUS: "+", MINUS: "-", SPERRE: "⛔", NULL: "0" };

/** Ce qu'on ecrit quand la maison ne sait pas. Jamais un zero a la place. */
export const UNBEKANNT_TEXT = "nicht bekannt";
/** Ce qu'on ecrit quand la personne n'a rien declare — un FAIT, pas un trou. */
export const KEINE_ANGABE_TEXT = "keine Angabe";

/** L'unite de chaque terme, pour que l'ecran n'ait pas a la deviner.
 *  `null` = un compte sans unite. */
export const EINHEIT = {
  satz: "EUR/h",
  monatsLast: "min",
  wochenLast: "min",
  note: "Punkte",
};

/** Les etats du Schein, dits en allemand lisible — `qualifikationFuer` rend
 *  des jetons (« ja », « fehlt »…), pas des phrases. */
const SCHEIN_WORT = {
  ja: "Schein vorhanden",
  fehlt: "kein Schein hinterlegt",
  abgelaufen: "Schein abgelaufen",
  unbekannt: "keine Anforderung hinterlegt",
  // B3 : le registre n'a pas répondu — ni « kein Schein » ni « Schein vorhanden ».
  ungelesen: "Nachweise noch nicht gelesen",
};

/** Les etats de la declaration du Mitarbeiter. */
const WILL_WORT = { plus: "möchte arbeiten", nein: "nicht verfügbar" };

/** Les trois paliers de proximite portent deja leur mot dans la maison. */
const NAEHE_WORT = { nah: "nah", mittel: "mittel", fern: "fern" };

/** Vrai quand la valeur du terme n'a PAS ete mesuree — donc quand le terme
 *  doit s'ecrire « nicht bekannt » au lieu de montrer son zero.
 *
 *  Le cas `satz === 0` est celui qui coute le plus cher : `rateFor` rend 0
 *  pour un Mitarbeiter sans taux enregistre, et le terme vaut alors 0 point.
 *  Affiche « 0 EUR », il se lit « le moins cher de tous » — l'exact contraire
 *  de ce que la donnee dit. Affiche « nicht bekannt », il se lit pour ce
 *  qu'il est : une fiche a completer. */
function istUnbekannt(code, wert) {
  if (code === "note") return wert == null;
  if (code === "naehe") return !wert;
  if (code === "satz") return !(+wert > 0);
  // B3 : un registre non lu est un INCONNU — le terme vaut 0 point parce qu'on
  // ne sait pas, pas parce que « ça ne compte pas ici ».
  if (code === "schein") return wert === "ungelesen";
  return false;
}

/** Le texte de la valeur d'un terme. Il ne FORMATE pas les nombres (c'est
 *  l'affaire de l'ecran et de ses jetons) : il nomme les etats. */
function wertWort(code, wert, tt) {
  // B3 : le mot précis d'abord — « Nachweise noch nicht gelesen » dit POURQUOI
  // on ne sait pas, « nicht bekannt » ne le dirait pas.
  if (code === "schein" && wert === "ungelesen") return tt(SCHEIN_WORT.ungelesen);
  if (istUnbekannt(code, wert)) return tt(UNBEKANNT_TEXT);
  if (code === "willArbeiten") return wert ? tt(WILL_WORT[wert] || String(wert)) : tt(KEINE_ANGABE_TEXT);
  if (code === "schein") return tt(SCHEIN_WORT[wert] || String(wert || ""));
  if (code === "naehe") return tt(NAEHE_WORT[wert] || String(wert));
  if (wert === true) return tt("ja");
  if (wert == null || wert === "") return tt(UNBEKANNT_TEXT);
  return String(wert);
}

const richtungVon = (punkte) => (punkte > 0 ? RICHTUNG.PLUS : punkte < 0 ? RICHTUNG.MINUS : RICHTUNG.NULL);

/** Le candidat, quelle que soit la forme sous laquelle on le passe.
 *  Une chaine = son seul nom ; un objet = le nom ET le contexte du jour. */
function kandidatLesen(kandidat) {
  if (typeof kandidat === "string") return { name: kandidat };
  const k = kandidat || {};
  return {
    name: k.name || "",
    datum: k.datum != null ? k.datum : null,
    tag: k.tag != null ? k.tag : null,
    funktion: k.funktion != null ? k.funktion : null,
    adresse: k.adresse != null ? k.adresse : null,
    gewichte: k.gewichte || null,
    bereitsGeplant: !!k.bereitsGeplant,
    gruende: Array.isArray(k.gruende) ? k.gruende : [],
  };
}

// ------------------------------------------------------------
//  L'EXPLICATION
// ------------------------------------------------------------
/** Pourquoi CE candidat est a CE rang — une liste de raisons ordonnees.
 *
 *  `kandidat` : le nom, ou `{name, datum, tag, funktion, adresse, gewichte,
 *  bereitsGeplant, gruende}` — `gruende` etant ce que `darfEingeplantWerden`
 *  a rendu pour lui (jamais rejuge ici).
 *  `ctx`      : le contexte de l'assistant (sd, qualis, arbzg, charges…).
 *  `tt`       : la traduction. Le texte rendu est DEJA traduit.
 *  `opt.dateLabel` : le formateur de date de `sperrText` — sans lui, un
 *  conge se nomme sans ses bornes, exactement comme partout ailleurs.
 *
 *  L'ORDRE : les refus de la porte d'abord (ils decident), puis les termes
 *  qui pesent, du plus fort au plus faible en valeur absolue, puis ceux qui
 *  ne pesent pas — presents, jamais retires. */
export function kandidatErklaerung(kandidat, ctx = {}, tt = (x) => x, opt = {}) {
  const t = typeof tt === "function" ? tt : (x) => x;
  const k = kandidatLesen(kandidat);
  const dateLabel = opt && typeof opt.dateLabel === "function" ? opt.dateLabel : null;

  const sperren = (k.gruende || []).filter(Boolean).map((g, i) => ({
    code: `sperre:${g.code || "?"}`,
    schluessel: g.text || "",
    // `sperrText` sait dire la periode d'un conge, le theme d'une formation,
    // l'etat d'un document et les fonctions qu'il ferme. On lui passe LE SEUL
    // motif, pour que chaque refus soit sa propre ligne.
    text: sperrText([g], t, dateLabel) || t(g.text || ""),
    wert: g.code || "",
    wertText: t("gesperrt"),
    einheit: null,
    gewicht: 0,
    punkte: 0,
    richtung: RICHTUNG.SPERRE,
    grund: "",
    unbekannt: false,
    rang: i,
  }));

  const sb = scoreBeitraege(k.name, ctx, {
    datum: k.datum, tag: k.tag, funktion: k.funktion, adresse: k.adresse,
    gewichte: k.gewichte, bereitsGeplant: k.bereitsGeplant,
  });

  const terme = sb.beitraege.map((c, i) => {
    const unbekannt = istUnbekannt(c.code, c.wert);
    // `0 * -0.6` rend `-0` en JavaScript, et `-0` se serialise, se compare et
    // s'affiche comme un moins qui n'existe pas. Le zero negatif d'un terme
    // qui n'a PAS joue se lit « il a coute quelque chose » : c'est la meme
    // famille que le tarif a 0 EUR juste au-dessus, en plus discret.
    const punkte = c.punkte === 0 ? 0 : c.punkte;
    return {
      code: c.code,
      schluessel: c.text,
      text: t(c.text),
      wert: c.wert,
      wertText: wertWort(c.code, c.wert, t),
      einheit: EINHEIT[c.code] || null,
      gewicht: c.gewicht,
      punkte,
      richtung: richtungVon(punkte),
      // Le motif d'un terme qui ne pese pas : celui que `scoreBeitraege`
      // donne deja (couverture de la note), sinon le notre.
      grund: c.grund ? t(c.grund) : (unbekannt ? t(UNBEKANNT_TEXT) : (c.punkte ? "" : t("zählt hier nicht"))),
      unbekannt,
      rang: i,
    };
  });

  // Tri stable : ce qui pese d'abord, du plus fort au plus faible ; a poids
  // egal, l'ordre de `scoreBeitraege`, qui est FIXE pour qu'on puisse
  // comparer deux candidats ligne a ligne.
  const gewichtet = terme.filter((x) => x.punkte).sort((a, b) => (Math.abs(b.punkte) - Math.abs(a.punkte)) || (a.rang - b.rang));
  const inert = terme.filter((x) => !x.punkte).sort((a, b) => a.rang - b.rang);
  return [...sperren, ...gewichtet, ...inert];
}

/** La somme des raisons expliquees. Elle DOIT retomber sur `kandidatScore` :
 *  c'est la seule preuve qu'une explication ne raconte pas autre chose que
 *  le classement qu'elle explique. */
export function erklaerungSumme(gruende) {
  return (gruende || []).reduce((s, g) => s + (+((g && g.punkte)) || 0), 0);
}

/** Une ligne compacte pour un `title` : « Nähe zur Baustelle: nah +40 · … ».
 *  Les refus gardent leur ⛔ en tete. */
export function erklaerungText(gruende, tt = (x) => x) {
  const t = typeof tt === "function" ? tt : (x) => x;
  return (gruende || []).map((g) => {
    if (!g) return "";
    if (g.richtung === RICHTUNG.SPERRE) return `⛔ ${g.text}`;
    const pkt = g.punkte ? `${g.punkte > 0 ? "+" : ""}${Math.round(g.punkte * 10) / 10}` : t("zählt hier nicht");
    return `${g.text}: ${g.wertText}${g.einheit ? ` ${g.einheit}` : ""} ${pkt}`;
  }).filter(Boolean).join(" · ");
}

// ------------------------------------------------------------
//  LA SECTION « WARUM » — CE QUE LE BAREME TIENT POUR IMPORTANT
// ------------------------------------------------------------
/** L'amplitude BORNEE de chaque critere : ce qu'il peut faire bouger, au
 *  maximum, entre son meilleur et son pire etat. Elle n'existe QUE pour les
 *  criteres bornes — un taux horaire, une charge mensuelle et un nombre de
 *  certificats perimes n'ont aucune borne connue.
 *
 *  C'est le coeur de l'honnetete de cette section : une part de pourcentage
 *  calculee sur une somme qui melange le borne et le non borne serait un
 *  nombre invente. Les non bornes disent leur poids PAR UNITE et rien de
 *  plus. */
export function spanneVon(code, G = GEWICHT) {
  const g = G || GEWICHT;
  if (code === "willArbeiten") return Math.abs(+g.willArbeiten || 0);
  // Le Schein ecrase tout, et c'est ecrit : de « ja » (+60) a « abgelaufen »
  // (-500), l'ecart total est 560.
  if (code === "schein") return Math.abs(SCHEIN_GEWICHT.ja - SCHEIN_GEWICHT.abgelaufen);
  if (code === "naehe") return 48;          // NAEHE_BONUS : de +40 (nah) a -8 (fern)
  if (code === "note") return 40;           // 0 a 100 points, 0,4 point de score par point
  if (code === "wochenLast") return Math.abs(+g.wochenLastMax || 0);   // plafonne
  return null;                              // satz, monatsLast, zertifikat, arbzg : sans borne
}

/** Les phrases de la section « Warum » : un critere par ligne, son poids,
 *  sa part QUAND ELLE EXISTE, et « nicht begrenzt » quand elle n'existe pas.
 *
 *  `anteil` est calcule sur la somme des amplitudes BORNEES seulement, et
 *  `basis` dit lesquelles ont ete comptees. Un critere sans borne porte
 *  `anteil: null` — jamais 0, qui se lirait « ne compte pas ». */
export function gewichtsUebersicht(gewichte = null, tt = (x) => x) {
  const t = typeof tt === "function" ? tt : (x) => x;
  const G = gewichte || GEWICHT;
  const codes = [
    ["schein", "Schein für die Funktion"],
    ["willArbeiten", "Hat sich gemeldet"],
    ["naehe", "Nähe zur Baustelle"],
    ["note", "Leistungsnote"],
    ["wochenLast", "Minuten in der Woche"],
    ["satz", "Stundensatz"],
    ["monatsLast", "Minuten im Monat"],
    ["zertifikat", "Abgelaufene Zertifikate"],
    ["arbzg", "Arbeitszeit-Hinweise"],
  ];
  const spannen = codes.map(([c]) => spanneVon(c, G));
  const summe = spannen.reduce((s, x) => s + (x || 0), 0);
  const GEW_JE_EINHEIT = {
    satz: +G.satz || 0, monatsLast: +G.monatsLast || 0,
    zertifikat: +G.zertifikatExpiriert || 0, arbzg: +G.arbzgWarnung || 0,
  };
  return codes.map(([code, schluessel], i) => {
    const spanne = spannen[i];
    return {
      code,
      schluessel,
      text: t(schluessel),
      spanne,
      // Une part n'existe que si l'amplitude existe ET si la somme n'est pas
      // nulle (un bareme entierement a zero ne se divise pas).
      anteil: spanne != null && summe > 0 ? spanne / summe : null,
      gewichtJeEinheit: GEW_JE_EINHEIT[code] != null ? GEW_JE_EINHEIT[code] : null,
      einheit: EINHEIT[code] || null,
      grund: spanne == null ? t("nicht begrenzt") : "",
    };
  });
}

/** Ce que la section « Warum » annonce en tete : sur quoi les parts sont
 *  calculees. Sans cette phrase, un « 30 % » se lit comme une part du TOUT,
 *  alors qu'il est une part des criteres bornes. */
export function gewichtsBasis(gewichte = null) {
  const G = gewichte || GEWICHT;
  const codes = ["schein", "willArbeiten", "naehe", "note", "wochenLast"];
  const ohne = ["satz", "monatsLast", "zertifikat", "arbzg"];
  return {
    begrenzt: codes,
    ohneGrenze: ohne,
    summe: codes.reduce((s, c) => s + (spanneVon(c, G) || 0), 0),
  };
}
