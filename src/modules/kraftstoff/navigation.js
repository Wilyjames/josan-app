// ============================================================
//  NAVIGATION DU KRAFTSTOFF — ORDRE DE L'INHABER (30.10.2026, Wortlaut) :
//  « le Ausgabe et le Rückgabe ne se fait pas en pièce détachée mais
//    Baustelle par Baustelle et ça doit être bien visible avec un excellent
//    système de navigation.. pareil pour le Kraftstoff.. »
//
//  CE FICHIER NE MONTE AUCUN ÉCRAN et, depuis le merge de `feat/modul-navigation`
//  (K1-NAVI, RENDU `c1385b0cd`), IL NE REFAIT PLUS CE QUE LA NAVIGATION
//  COMMUNE SAIT FAIRE.
//
//  LE PARTAGE, ET POURQUOI IL EST LÀ. Chercher, filtrer, choisir une semaine
//  et grouper sont les mêmes gestes dans les quatre modules de l'ordre
//  (Material, Leistungsnachweis, Unterkunft, Kraftstoff) : ils vivent une
//  seule fois, dans `gemeinsam/modulNavigation.js`. Ce qui reste ici est ce
//  que seul le carburant sait : ce qu'est une LIGNE (qui, quel véhicule,
//  quel chantier, quelle station, combien, quels km), ce que sont ses
//  LAGEN, et comment on les COMPTE. J'avais écrit les deux ; les miennes
//  sont parties au merge, et ce fichier ne garde que sa part.
//
//  CE QUI EST PARTI, ET CE QUI LE REMPLACE :
//    · `kraftstoffSuche`   → `nav.treffer(liste, KRAFTSTOFF_SUCHFELDER, …)`
//    · `kraftstoffFilter`  → le même `treffer`, avec `KRAFTSTOFF_PRUEFER`
//    · `kwVerschieben` / `kwHeute` / `zeitraumFenster` / `imFenster`
//                          → `kwVerschieben`, `inKw`, `kwVon` (gemeinsam)
//    · le tri des groupes  → `nav.gruppieren`, qui range déjà « ohne » en fin
//
//  UNE SEULE AUTORITÉ POUR CHAQUE FAIT. Rien ici ne recalcule ce que le
//  module sait déjà dire :
//   · la DATE d'une demande vient de `anfrageZeitpunkt` (logic.js) — la même
//     que le Bericht et `anfragenImZeitraum`. Deux dates pour une demande
//     donneraient deux chiffres pour une semaine.
//   · la SEMAINE / le MOIS viennent de `periodenKey`, qui tranche sur le jour
//     de BERLIN (l'entreprise décide, pas le navigateur — étalon n°252).
//   · « la pièce manque-t-elle » vient de `belegFehlt`, avec ses gardes (un
//     Belegverlust enregistré, un Rückzahlung ouvert ou soldé closent la
//     chasse) ; le compteur ne les redéfinit pas.
//   · l'ORDRE de la file vient de `leitstandSortiert` (les eingereicht
//     d'abord, FIFO).
//   · la clé du Baustellenkasten est celle que `repository.js` écrit dans la
//     Zuordnung : les deux PREMIERS segments de la `schichtId`, joints par
//     « | ». Une seconde façon de la fabriquer finirait par ne plus tomber
//     sur les mêmes casiers.
//
//  LES TROIS AXES, PAS UN. L'ordre nomme « je Baustelle/Fahrzeug/Person » :
//  les trois sont offerts, et ce qui n'a pas de valeur sur l'axe choisi (une
//  Besonderheit n'a pas de chantier, une demande peut n'avoir pas de
//  véhicule) va dans un groupe NOMMÉ, rangé en dernier. Jamais jeté : une
//  ligne absente d'un écran de navigation est une ligne perdue.
//
//  « OHNE BELEG » EST EN TRAVERS, PAS UN QUATRIÈME STATUT. Un plein payé
//  dont la pièce manque est freigegeben ET sans Beleg. Le ranger comme un
//  statut parmi les trois autres le ferait disparaître du compte des
//  freigegeben — et c'est précisément l'argent sorti qu'il faut voir.
//
//  NON LU N'EST PAS ZÉRO (règle de la maison, clause 305). Tant que la liste
//  n'est pas revenue du dépôt, les compteurs valent `undefined`. Zéro veut
//  dire « j'ai regardé et il n'y a rien », et il s'affiche en vert.
// ============================================================
import { clean, slug } from "../../lib/format.js";
import { berlinTag } from "../../lib/dates.js";
import { anfrageZeitpunkt, belegFehlt, istGenehmigt, leitstandSortiert,
  periodenKey, betragDerAnfrage, kmDerAnfrage } from "./logic.js";

/** Les quatre cases du compteur. `key` porte le CODE, jamais le mot traduit
 *  (même règle que `statusInfo`) ; `quer` dit celle qui traverse les autres. */
//  `farbe` est celle que `statusInfo` donne DÉJÀ à ces mêmes faits : la
//  navigation ne fonde pas un second code couleur. Un compteur à zéro la
//  perd (voir `Zaehler`) — la couleur annonce un fait, pas une colonne.
export const NAV_LAGEN = [
  { key: "offen",       label: "offen",       quer: false, farbe: "orange" },
  { key: "freigegeben", label: "freigegeben", quer: false, farbe: "gruen" },
  { key: "abgelehnt",   label: "abgelehnt",   quer: false, farbe: "rot" },
  { key: "ohne_beleg",  label: "ohne Beleg",  quer: true,  farbe: "rot" },
];

/** Les trois axes de regroupement nommés par l'ordre. */
export const GRUPPIER_ACHSEN = ["baustelle", "fahrzeug", "person"];

/** La Lage d'une demande : les trois cases qui s'excluent. `null` pour un
 *  statut que la maison ne connaît pas — il reste comptable au total, il ne
 *  se range pas de force dans une case. */
function lageVon(a) {
  if (!a) return null;
  if (a.status === "eingereicht") return "offen";
  if (a.status === "abgelehnt") return "abgelehnt";
  return istGenehmigt(a.status) ? "freigegeben" : null;
}

// ------------------------------------------------------------
//  DEUX CLÉS POUR UN CHANTIER, ET IL EN FAUT DEUX.
//
//  `baustelleKey` est celle du BAUSTELLENKASTEN : `${weekTag}|${bi}`, la
//  semaine comprise. C'est la bonne pour la Zuordnung d'un Tankbeleg — un
//  casier appartient à une semaine — et c'est celle que le repository écrit.
//
//  Mais elle ne peut pas grouper l'écran. « Baustelle par Baustelle » (ordre
//  de l'Inhaber) veut dire LE CHANTIER : Mannheim Rbf, pas « Mannheim Rbf en
//  KW 43 » puis « Mannheim Rbf en KW 44 ». Mesuré sur ce banc : un chantier
//  de deux semaines rendait DEUX groupes du même nom, l'un sous l'autre.
//  Un chantier qui dure huit semaines en rendrait huit, et la navigation
//  aurait rangé la file sans la rendre lisible.
//
//  La ligne porte donc les deux : `baustelleKey` pour la Zuordnung, et
//  `baustelleGruppe` — le NOM réduit — pour grouper et filtrer. Sans nom
//  (une Schicht dont `schichtInfo` manque), la clé du casier sert de
//  repli : mieux vaut un groupe par semaine que rien du tout.
// ------------------------------------------------------------
/** La clé du Baustellenkasten — MÊME fabrication que la Zuordnung du
 *  repository (`${teile[0]}|${teile[1]}`). `null` sans Schicht. */
function baustelleKeyVon(a) {
  const teile = String((a && a.schichtId) || "").split("_");
  return teile.length >= 2 && clean(teile[0]) ? `${teile[0]}|${teile[1]}` : null;
}

/** La Tankstelle : celle du Beleg. Le nom n'existe qu'une fois la pièce
 *  déposée — avant, il n'y a rien à chercher, et inventer une chaîne vide
 *  ferait croire à une station sans nom. */
function tankstelleVon(a) {
  return clean(a && a.beleg && a.beleg.tankstelle);
}

/** Une Anfrage, lue comme une LIGNE navigable. `null` s'il n'y a rien. */
export function kraftstoffZeile(a, { fahrzeuge = [] } = {}) {
  if (!a) return null;
  const f = (fahrzeuge || []).find((x) => x && x.id === a.fahrzeugId) || null;
  const zeitpunkt = anfrageZeitpunkt(a);
  const freigegeben = a.betragFreigegeben == null ? null : +a.betragFreigegeben;
  const vorschlag = a.betragVorschlag == null ? null : +a.betragVorschlag;
  // « PAS de montant » n'est pas « zéro ». `betragDerAnfrage` rend 0 dans les
  // deux cas — c'est juste pour les Kosten, qui additionnent — mais un écran
  // doit pouvoir écrire « Betrag offen » au lieu d'un « 0,00 € » qui ferait
  // croire à une demande chiffrée à rien.
  const chiffriert = freigegeben != null || vorschlag != null;
  const baustelle = clean(a.schichtInfo && a.schichtInfo.baustelle);
  const kasten = baustelleKeyVon(a);
  return {
    id: a.id,
    anfrage: a,                       // la carte garde sa source : l'écran décide
    lage: lageVon(a),
    status: a.status || null,
    ohneBeleg: belegFehlt(a),
    person: clean(a.name || a.maName),
    maId: clean(a.maId),
    fahrzeugId: a.fahrzeugId || null,
    kennzeichen: clean(f && f.kennzeichen),
    fahrzeugName: clean(f && f.name),
    fahrzeugTyp: a.fahrzeugTyp || null,
    baustelle: baustelle,
    baustelleKey: kasten,
    // Pour grouper et filtrer : LE chantier, toutes semaines confondues.
    baustelleGruppe: baustelle ? slug(baustelle) : (kasten || ""),
    tankstelle: tankstelleVon(a),
    // LE MONTANT EST CELUI DU MODULE, pas un second calcul. C'est
    // `betragDerAnfrage` qui remonte dans les Kosten du Statistiker
    // (Wortlaut 19.07) : une navigation qui refait la règle afficherait un
    // jour d'autres euros que la Rentabilität de la même Baustelle, et
    // personne ne saurait lequel croire. Les deux montants restent lisibles
    // à côté — une liste qui n'en montre qu'un cache l'écart de la Freigabe.
    betrag: chiffriert ? betragDerAnfrage(a) : null,
    betragFreigegeben: freigegeben,
    betragVorschlag: vorschlag,
    // Les km de l'ordre (« Wege ») : le serveur d'abord, le recalcul hors
    // ligne ensuite — `kmDerAnfrage` le sait déjà.
    km: kmDerAnfrage(a),
    besonderheit: !!a.besonderheit,
    // Le MOTIF d'une course particulière : sans chantier, c'est lui qui dit
    // pourquoi elle a eu lieu, et c'est sur lui que se décide le montant.
    besonderheitGrund: clean(a.besonderheitGrund),
    iso: berlinTag(zeitpunkt) || "",
    kw: periodenKey(zeitpunkt, "woche"),
    monat: periodenKey(zeitpunkt, "monat"),
  };
}

/** La file entière, en lignes navigables, dans l'ordre du Leitstand.
 *  `undefined` tant que la liste n'est pas lue. */
export function kraftstoffZeilen(anfragen, ctx = {}) {
  if (!Array.isArray(anfragen)) return undefined;
  return leitstandSortiert(anfragen).map((a) => kraftstoffZeile(a, ctx)).filter(Boolean);
}

/** Les quatre compteurs. `undefined` tant que la liste n'est pas lue —
 *  jamais des zéros sur une lecture qui n'a pas abouti. */
export function kraftstoffZaehler(zeilen) {
  if (!Array.isArray(zeilen)) return undefined;
  const z = { gesamt: zeilen.length, offen: 0, freigegeben: 0, abgelehnt: 0, ohneBeleg: 0 };
  for (const x of zeilen) {
    if (x.lage === "offen") z.offen++;
    else if (x.lage === "freigegeben") z.freigegeben++;
    else if (x.lage === "abgelehnt") z.abgelehnt++;
    if (x.ohneBeleg) z.ohneBeleg++;     // EN TRAVERS : il ne retire rien aux trois autres
  }
  return z;
}

// ------------------------------------------------------------
//  LA PART DU CARBURANT DANS LA RECHERCHE COMMUNE.
//
//  `nav.treffer` cherche dans les CHAMPS qu'on lui nomme — un nom, un chemin
//  `a.b`, ou une fonction. L'ordre demande : Kennzeichen, Person, Baustelle,
//  Tankstelle, Betrag. Les quatre premiers sont du texte et se donnent tels
//  quels ; le cinquième ne l'est pas.
//
//  LE MONTANT SE CHERCHE EN ALLEMAND. « 12,50 » n'est pas un mot : c'est un
//  nombre dont la virgule est la décimale. On le donne donc à la recherche
//  DÉJÀ ÉCRIT comme l'app l'écrit (`12,50`), et « 140 » retrouve alors
//  « 140,00 » comme un début de mot. Rien à ajouter au moteur commun : il
//  accepte une fonction, et c'est exactement ce qu'il faut ici.
//
//  LES DEUX MONTANTS sont cherchables, pas seulement celui qui compte : on
//  cherche souvent le chiffre qu'on a vu passer, et c'était parfois le
//  Vorschlag refusé.
// ------------------------------------------------------------
/** Un montant comme l'app l'écrit — « 12,5 » devient « 12,50 ». */
const betragText = (n) => (n == null ? "" : n.toFixed(2).replace(".", ","));

/** Les champs où la recherche commune regarde, pour le Kraftstoff. */
export const KRAFTSTOFF_SUCHFELDER = [
  "kennzeichen", "fahrzeugName", "person", "maId", "baustelle", "tankstelle",
  (z) => betragText(z.betragFreigegeben),
  (z) => betragText(z.betragVorschlag),
];

/** Le champ qui DATE une ligne, pour le sélecteur ◀ KW nn ▶. */
export const KRAFTSTOFF_DATUM = "iso";

/** Ce que les filtres comparent. « status » est à part : « ohne_beleg »
 *  traverse les trois autres (un plein payé sans pièce est freigegeben ET
 *  sans Beleg), donc il ne se compare pas à un champ mais se DEMANDE. */
export const KRAFTSTOFF_PRUEFER = {
  status: (z, wert) => (Array.isArray(wert) ? wert : [wert])
    .some((w) => (w === "ohne_beleg" ? !!z.ohneBeleg : z.lage === w)),
  baustelle: "baustelleGruppe",
  fahrzeug: "fahrzeugId",
  person: "maId",
};

// ------------------------------------------------------------
//  LES TROIS AXES — « gruppiert wahlweise nach Baustelle, Fahrzeug oder
//  Person » (ordre K4, point 2).
//
//  `nav.gruppieren` prend une CLÉ (nom de champ ou fonction) et range déjà
//  le groupe sans valeur en dernier. La part du carburant est de dire,
//  pour chaque axe, quelle clé et quel titre — et que le groupe sans valeur
//  porte un nom qui explique ce qu'il contient, pas un « Ohne Zuordnung »
//  muet : une Besonderheit n'a pas de chantier, c'est normal et ça se dit.
// ------------------------------------------------------------
export const ACHSEN = {
  baustelle: {
    label: "Baustelle",
    // LE chantier, pas le casier de la semaine — voir la note plus haut.
    schluessel: "baustelleGruppe",
    titel: (k, zeilen) => clean(zeilen[0] && zeilen[0].baustelle)
      || clean(zeilen[0] && zeilen[0].baustelleKey) || k,
    ohne: "Ohne Baustelle (Besondere Fahrten)",
  },
  fahrzeug: {
    label: "Fahrzeug",
    schluessel: "fahrzeugId",
    titel: (k, zeilen) => clean(zeilen[0] && zeilen[0].kennzeichen) || k,
    ohne: "Ohne Fahrzeug",
  },
  person: {
    // Un homme sans maId mais avec un nom reste UN homme : sans cette
    // retombée, toutes les demandes anonymes d'un même nom se sépareraient.
    label: "Person",
    schluessel: (z) => z.maId || (z.person ? "name:" + slug(z.person) : ""),
    titel: (k, zeilen) => clean(zeilen[0] && zeilen[0].person) || k,
    ohne: "Ohne Namen",
  },
};

/** Les axes, dans la forme que `<ModulNavigation gruppen={…}>` attend. */
export const GRUPPEN_WAHL = GRUPPIER_ACHSEN.map((id) => ({ id, label: ACHSEN[id].label }));

/** Les chips de filtre, lues DES DONNÉES, avec leur nombre — un filtre qui
 *  propose une Baustelle sans ligne fait cliquer dans le vide. Forme de
 *  `<ModulNavigation filter={…}>`. `undefined` tant que rien n'est lu. */
export function kraftstoffFilterChips(zeilen) {
  if (!Array.isArray(zeilen)) return undefined;
  const zae = kraftstoffZaehler(zeilen);
  const zahlFuer = (k) => (k === "ohne_beleg" ? zae.ohneBeleg : k === "offen" ? zae.offen
    : k === "freigegeben" ? zae.freigegeben : zae.abgelehnt);
  const achse = (id) => {
    const a = ACHSEN[id], map = new Map();
    for (const z of zeilen) {
      const k = typeof a.schluessel === "function" ? a.schluessel(z) : z[a.schluessel];
      if (!k) continue;
      if (!map.has(k)) map.set(k, []);
      map.get(k).push(z);
    }
    return [...map.entries()]
      .map(([wert, zs]) => ({ wert, label: a.titel(wert, zs), anzahl: zs.length }))
      .sort((x, y) => String(x.label).localeCompare(String(y.label), "de", { sensitivity: "base" }));
  };
  return [
    { id: "status", label: "Status", mehrfach: true,
      optionen: NAV_LAGEN.map((l) => ({ wert: l.key, label: l.label, anzahl: zahlFuer(l.key) })) },
    { id: "baustelle", label: "Baustelle", mehrfach: true, optionen: achse("baustelle") },
    { id: "fahrzeug", label: "Fahrzeug", mehrfach: true, optionen: achse("fahrzeug") },
  ];
}

/** LA PORTE UNIQUE DE L'ÉCRAN. Une lecture rend les compteurs, les groupes
 *  et les lignes — l'écran ne recompose rien.
 *
 *  `nav` est l'état de la navigation commune (`useModulNavigation`) : c'est
 *  LUI qui cherche, filtre et choisit la semaine, avec les champs et les
 *  prüfer du carburant. Ce qui est ajouté ici est ce que lui ne peut pas
 *  savoir : les quatre compteurs du module, par groupe et en tête.
 *
 *  `leer` / `gefiltert` disent POURQUOI une liste est vide : rien du tout,
 *  ou rien qui corresponde. Les deux ne se réparent pas de la même façon.
 *  `gelesen: false` tant que la liste n'est pas revenue du dépôt.
 *
 *  Les lignes passées (`zeilen`) ne sont pas refabriquées — voir la mesure
 *  plus haut : 33 ms des 40 ms d'une passe.
 */
export function kraftstoffNavigation({ anfragen, zeilen: fertig, fahrzeuge = [], nav = null } = {}) {
  const alle = Array.isArray(fertig) ? fertig : kraftstoffZeilen(anfragen, { fahrzeuge });
  const achse = (nav && ACHSEN[nav.gruppe] ? nav.gruppe : "baustelle");
  if (!alle) return { gelesen: false, achse, zaehler: undefined, gesamtZaehler: undefined,
    zeilen: undefined, gruppen: undefined, filterChips: undefined, leer: false, gefiltert: false };
  const zeilen = nav && typeof nav.treffer === "function"
    ? nav.treffer(alle, KRAFTSTOFF_SUCHFELDER, { pruefer: KRAFTSTOFF_PRUEFER, datum: KRAFTSTOFF_DATUM })
    : alle;
  const a = ACHSEN[achse];
  const roh = nav && typeof nav.gruppieren === "function"
    ? nav.gruppieren(zeilen, a.schluessel, { label: a.titel, ohne: a.ohne })
    : [{ schluessel: "alle", label: "Alle", anzahl: zeilen.length, eintraege: zeilen, ohne: false }];
  return {
    gelesen: true,
    achse,
    zeilen,
    // Les groupes de la navigation commune, PLUS les quatre compteurs du
    // carburant : « 12 Buchungen » ne dit pas combien attendent une décision.
    gruppen: roh.map((g) => ({ ...g, zaehler: kraftstoffZaehler(g.eintraege) })),
    zaehler: kraftstoffZaehler(zeilen),
    // Le total reste lisible même quand la semaine en cache une partie :
    // « 3 von 12 » se lit, « 3 » tout seul ne se lit pas.
    gesamtZaehler: kraftstoffZaehler(alle),
    filterChips: kraftstoffFilterChips(alle),
    leer: zeilen.length === 0,
    gefiltert: zeilen.length !== alle.length,
  };
}
