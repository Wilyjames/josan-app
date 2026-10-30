// ============================================================
//  NAVIGATION DU KRAFTSTOFF — ORDRE DE L'INHABER (30.10.2026, Wortlaut) :
//  « le Ausgabe et le Rückgabe ne se fait pas en pièce détachée mais
//    Baustelle par Baustelle et ça doit être bien visible avec un excellent
//    système de navigation.. pareil pour le Kraftstoff.. »
//
//  CE FICHIER NE MONTE AUCUN ÉCRAN. Grouper, compter, chercher, filtrer et
//  choisir une semaine sont des règles MÉTIER : elles doivent se lire et se
//  mesurer sans rendre un seul composant. L'écran (barre de recherche, chips,
//  sélecteur ◀ KW nn ▶) vient de la composante commune `ModulNavigation` —
//  ce module lui tend des données déjà rangées, il ne dessine rien.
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
import { clean, zahlAusDe, slug } from "../../lib/format.js";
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

/** Titre du groupe qui recueille ce qui n'a pas de valeur sur l'axe. */
const OHNE_WERT_LABEL = {
  baustelle: "Ohne Baustelle (Besondere Fahrten)",
  fahrzeug: "Ohne Fahrzeug",
  person: "Ohne Namen",
};

/** La Lage d'une demande : les trois cases qui s'excluent. `null` pour un
 *  statut que la maison ne connaît pas — il reste comptable au total, il ne
 *  se range pas de force dans une case. */
function lageVon(a) {
  if (!a) return null;
  if (a.status === "eingereicht") return "offen";
  if (a.status === "abgelehnt") return "abgelehnt";
  return istGenehmigt(a.status) ? "freigegeben" : null;
}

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
    baustelle: clean(a.schichtInfo && a.schichtInfo.baustelle),
    baustelleKey: baustelleKeyVon(a),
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

/** La valeur et le titre d'une ligne sur l'axe choisi. `key` à `null` =
 *  « pas de valeur », et la ligne va dans le groupe nommé de l'axe. */
function achsenWert(zeile, achse) {
  if (achse === "baustelle")
    return { key: zeile.baustelleKey, label: zeile.baustelle || zeile.baustelleKey || "" };
  if (achse === "fahrzeug")
    return { key: zeile.fahrzeugId || null,
      label: zeile.kennzeichen || clean(zeile.fahrzeugId) };
  if (achse === "person")
    return { key: zeile.maId || (zeile.person ? "name:" + slug(zeile.person) : null),
      label: zeile.person };
  return { key: null, label: "" };
}

/** Tri des titres en allemand (ä/ö/ü/ß à leur place, casse ignorée). */
const titelVergleich = (a, b) => String(a || "").localeCompare(String(b || ""), "de", { sensitivity: "base" });

/** Les groupes de l'axe, chacun avec SES compteurs. Ce qui n'a pas de valeur
 *  forme un dernier groupe nommé (`ohneWert`) : rien ne se perd. Un axe
 *  inconnu rend UN groupe avec tout — un écran ne doit pas se vider parce
 *  qu'un réglage mémorisé nomme un axe d'hier.
 *  `undefined` tant que la liste n'est pas lue. */
export function kraftstoffGruppen(zeilen, achse) {
  if (!Array.isArray(zeilen)) return undefined;
  if (!GRUPPIER_ACHSEN.includes(achse))
    return [{ key: "alle", label: "Alle", ohneWert: false,
      zeilen: [...zeilen], zaehler: kraftstoffZaehler(zeilen) }];
  const map = new Map(); const ohne = [];
  for (const z of zeilen) {
    const w = achsenWert(z, achse);
    if (!w.key) { ohne.push(z); continue; }
    if (!map.has(w.key)) map.set(w.key, { key: w.key, label: w.label || String(w.key), ohneWert: false, zeilen: [] });
    map.get(w.key).zeilen.push(z);
  }
  const g = [...map.values()].sort((a, b) => titelVergleich(a.label, b.label));
  if (ohne.length)
    g.push({ key: "__ohne__", label: OHNE_WERT_LABEL[achse] || "Ohne Zuordnung", ohneWert: true, zeilen: ohne });
  for (const x of g) x.zaehler = kraftstoffZaehler(x.zeilen);
  return g;
}

// ------------------------------------------------------------
//  LA RECHERCHE — Kennzeichen, Person, Baustelle, Tankstelle, Betrag.
//
//  LES ACCENTS ET LES SÉPARATEURS NE COMPTENT PAS. « ozturk » doit trouver
//  Öztürk, et « spjo123 » doit trouver « SP-JO 123 » : un homme qui cherche
//  une plaque ne tape pas le tiret. On compare donc sur une forme réduite
//  (minuscules, accents dépliés, tout ce qui n'est pas lettre ou chiffre
//  retiré) — la fabrique de `slug`, que la maison emploie déjà.
//
//  LE MONTANT SE CHERCHE EN ALLEMAND. « 12,50 » est un montant, pas un mot :
//  la virgule est la décimale (`zahlAusDe`). On le compare au centime, et
//  aussi en PRÉFIXE du montant écrit — « 140 » trouve 140,00 € comme 1 400 €
//  ne devrait pas se cacher derrière un format. Le « € » tapé par habitude
//  ne fait pas échouer la recherche.
//
//  PLUSIEURS MOTS SE CUMULENT (ET). « ahmet aral » veut les pleins d'Ahmet
//  chez Aral, pas tout Ahmet PLUS tout Aral : un OU sur deux mots rend la
//  recherche inutile dès qu'une liste est longue.
// ------------------------------------------------------------
const reduziert = (s) => slug(s).replace(/-/g, "");

/** Le texte d'une ligne où la recherche regarde, en forme réduite. */
function sucheHeu(z) {
  return reduziert([z.kennzeichen, z.fahrzeugName, z.person, z.maId,
    z.baustelle, z.tankstelle].filter(Boolean).join(" "));
}

/** Le montant écrit en allemand, pour la comparaison en préfixe. */
const betragText = (n) => (n == null ? "" : String(n.toFixed(2)).replace(".", ","));

function trifft(z, wort, heu) {
  if (heu.includes(reduziert(wort))) return true;
  // Un mot qui EST un nombre se compare aussi au montant.
  const n = zahlAusDe(wort);
  if (n == null) return false;
  for (const b of [z.betrag, z.betragFreigegeben, z.betragVorschlag]) {
    if (b == null) continue;
    if (Math.abs(b - n) < 0.005) return true;
    const t = betragText(b);
    if (t.startsWith(betragText(n).replace(/,00$/, "")) || t.replace(",", "").startsWith(String(wort).replace(/[^\d]/g, ""))) return true;
  }
  return false;
}

/** Les lignes que la recherche garde. Un texte vide ne cache RIEN.
 *  `undefined` tant que la liste n'est pas lue. */
export function kraftstoffSuche(zeilen, text) {
  if (!Array.isArray(zeilen)) return undefined;
  const woerter = clean(text).split(" ").filter((w) => reduziert(w) || zahlAusDe(w) != null);
  if (!woerter.length) return [...zeilen];
  return zeilen.filter((z) => { const heu = sucheHeu(z); return woerter.every((w) => trifft(z, w, heu)); });
}

/** Une ligne passe-t-elle l'axe Status ? « ohne_beleg » traverse les trois
 *  autres : il s'ajoute (OU), il ne les remplace pas. */
function statusTrifft(z, werte) {
  return werte.some((w) => (w === "ohne_beleg" ? z.ohneBeleg : z.lage === w));
}

/** Les filtres. Un axe vide ne filtre rien ; plusieurs valeurs d'un axe
 *  s'additionnent (OU) ; deux axes se croisent (ET).
 *  `undefined` tant que la liste n'est pas lue. */
export function kraftstoffFilter(zeilen, filter = {}) {
  if (!Array.isArray(zeilen)) return undefined;
  const f = filter || {};
  const liste = (x) => (Array.isArray(x) ? x.filter((v) => v != null && v !== "") : []);
  const st = liste(f.status), bs = liste(f.baustelle), fz = liste(f.fahrzeug), pe = liste(f.person);
  const fenster = { von: f.von || null, bis: f.bis || null };
  return zeilen.filter((z) =>
    (!st.length || statusTrifft(z, st))
    && (!bs.length || bs.includes(z.baustelleKey))
    && (!fz.length || fz.includes(z.fahrzeugId))
    && (!pe.length || pe.includes(z.maId))
    && imFenster(z, fenster));
}

/** Les valeurs que les chips peuvent proposer, LUES DES DONNÉES, avec leur
 *  nombre. Un filtre qui propose une Baustelle sans ligne fait cliquer dans
 *  le vide. `undefined` tant que la liste n'est pas lue. */
export function kraftstoffAchsenWerte(zeilen) {
  if (!Array.isArray(zeilen)) return undefined;
  const achse = (art) => {
    const map = new Map();
    for (const z of zeilen) {
      const w = achsenWert(z, art);
      if (!w.key) continue;
      if (!map.has(w.key)) map.set(w.key, { key: w.key, label: w.label || String(w.key), n: 0 });
      map.get(w.key).n++;
    }
    return [...map.values()].sort((a, b) => titelVergleich(a.label, b.label));
  };
  const zae = kraftstoffZaehler(zeilen);
  return {
    baustelle: achse("baustelle"),
    fahrzeug: achse("fahrzeug"),
    person: achse("person"),
    status: NAV_LAGEN.map((l) => ({ key: l.key, label: l.label, quer: l.quer,
      n: l.key === "ohne_beleg" ? zae.ohneBeleg
        : l.key === "offen" ? zae.offen
        : l.key === "freigegeben" ? zae.freigegeben : zae.abgelehnt })),
  };
}

// ------------------------------------------------------------
//  LE SÉLECTEUR ◀ KW nn ▶ — L'ANNÉE ISO SE PASSE SANS SE TROMPER D'ANNÉE.
//
//  Reculer d'une semaine depuis la KW 1 de 2027 ne rend pas « 2027-W00 » : il
//  rend la DERNIÈRE de 2026, qui est la W53 — et 2026 en a bien 53. On ne
//  décrémente donc jamais le numéro : on recule de sept jours sur le LUNDI de
//  la semaine, et `periodenKey` renomme la clé. L'arithmétique se fait en UTC,
//  où aucun jour ne dure 23 ni 25 heures.
// ------------------------------------------------------------
const p2 = (x) => String(x).padStart(2, "0");

/** Le lundi d'une clé « AAAA-Www », en Date UTC. `null` si illisible. */
function montagVonKw(key) {
  const m = /^(\d{4})-W(\d{1,2})$/.exec(clean(key));
  if (!m) return null;
  const jahr = +m[1], kw = +m[2];
  if (!(kw >= 1 && kw <= 53)) return null;
  // Le 4 janvier est toujours en KW 1 : son lundi est le lundi de la KW 1.
  const vier = new Date(Date.UTC(jahr, 0, 4));
  const mo1 = new Date(vier);
  mo1.setUTCDate(vier.getUTCDate() - ((vier.getUTCDay() + 6) % 7));
  const d = new Date(mo1);
  d.setUTCDate(mo1.getUTCDate() + (kw - 1) * 7);
  // Une KW 53 qui n'existe pas dans cette année-là retomberait sur la W1 de
  // l'an d'après : la clé était fausse, on ne la devine pas.
  return isoAus(d).startsWith(String(jahr)) || kw < 53 ? d : null;
}

const isoAus = (d) => `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}`;

/** ◀ / ▶ : la clé de la semaine décalée de `n`. `null` si la clé est illisible. */
export function kwVerschieben(key, n) {
  const mo = montagVonKw(key);
  if (!mo) return null;
  const d = new Date(mo);
  d.setUTCDate(mo.getUTCDate() + 7 * (+n || 0));
  return periodenKey(isoAus(d), "woche");
}

/** « heute » : la KW du jour de Berlin. */
export function kwHeute(jetzt = new Date()) {
  return periodenKey(berlinTag(jetzt) || jetzt, "woche");
}

/** Les bornes d'une période. `{ von: null, bis: null }` = pas de bornes,
 *  la navigation montre tout. Deux bornes à l'envers se remettent dans
 *  l'ordre : l'homme qui clique d'abord la fin ne mérite pas une liste vide. */
export function zeitraumFenster(zeitraum) {
  const z = zeitraum || {};
  if (z.art === "kw") {
    const mo = montagVonKw(z.key);
    if (!mo) return { von: null, bis: null };
    const so = new Date(mo); so.setUTCDate(mo.getUTCDate() + 6);
    return { von: isoAus(mo), bis: isoAus(so) };
  }
  if (z.art === "monat") {
    const m = /^(\d{4})-(\d{1,2})$/.exec(clean(z.key));
    if (!m) return { von: null, bis: null };
    const jahr = +m[1], mon = +m[2];
    if (!(mon >= 1 && mon <= 12)) return { von: null, bis: null };
    const letzter = new Date(Date.UTC(jahr, mon, 0));   // jour 0 du mois suivant
    return { von: `${jahr}-${p2(mon)}-01`, bis: isoAus(letzter) };
  }
  if (z.art === "frei") {
    const a = clean(z.von) || null, b = clean(z.bis) || null;
    if (a && b && a > b) return { von: b, bis: a };
    return { von: a, bis: b };
  }
  return { von: null, bis: null };
}

/** La ligne tombe-t-elle dans la fenêtre ? Bornes INCLUSES. Une ligne sans
 *  jour n'est pas cachée : une demande mal datée doit rester trouvable —
 *  l'écarter silencieusement d'un sélecteur de semaine est le moyen le plus
 *  sûr de ne jamais la corriger. */
export function imFenster(zeile, fenster) {
  const f = fenster || {};
  if (!f.von && !f.bis) return true;
  const iso = clean(zeile && zeile.iso);
  if (!iso) return true;
  if (f.von && iso < f.von) return false;
  if (f.bis && iso > f.bis) return false;
  return true;
}

/** LA PORTE UNIQUE DE L'ÉCRAN : une lecture rend les compteurs, les groupes,
 *  les valeurs d'axes et les lignes. L'écran ne recompose rien — et `leer` /
 *  `gefiltert` lui disent POURQUOI une liste est vide : rien du tout, ou
 *  rien qui corresponde. Les deux états ne se disent pas avec le même mot.
 *  `gelesen: false` tant que la liste n'est pas revenue du dépôt. */
export function kraftstoffNavigation({ anfragen, zeilen: fertig, fahrzeuge = [],
  achse = "baustelle", suche = "", filter = {}, zeitraum = null } = {}) {
  // ----------------------------------------------------------
  //  LE TRAVAIL CHER NE SE REFAIT PAS À CHAQUE LETTRE TAPÉE.
  //
  //  MESURÉ (2 000 demandes, 40 véhicules) : fabriquer les lignes 33,0 ms,
  //  chercher 4,4, filtrer 0,1, grouper 0,7, valeurs des axes 3,4 — 40 ms la
  //  passe. Or la fabrique ne dépend QUE des demandes et des véhicules : la
  //  recherche, les filtres et l'axe ne la changent pas. La refaire à chaque
  //  frappe dans la barre de `ModulNavigation` coûterait 33 ms pour rien.
  //
  //  L'appelant garde donc ses lignes (`useMemo`) et les passe ici. Elles
  //  l'emportent sur `anfragen` : personne ne paie deux fois.
  // ----------------------------------------------------------
  const alle = Array.isArray(fertig) ? fertig : kraftstoffZeilen(anfragen, { fahrzeuge });
  if (!alle) return { gelesen: false, zaehler: undefined, gesamtZaehler: undefined,
    zeilen: undefined, gruppen: undefined, achsenWerte: undefined,
    leer: false, gefiltert: false, achse, fenster: zeitraumFenster(zeitraum) };
  const fenster = zeitraumFenster(zeitraum);
  const gefunden = kraftstoffSuche(alle, suche);
  const zeilen = kraftstoffFilter(gefunden, { ...(filter || {}), von: fenster.von, bis: fenster.bis });
  const eingeschraenkt = zeilen.length !== alle.length;
  return {
    gelesen: true,
    achse,
    fenster,
    zeilen,
    zaehler: kraftstoffZaehler(zeilen),
    // Le total de la maison reste lisible même quand la fenêtre en cache une
    // partie : « 3 sur 4 » se lit, « 3 » tout seul ne se lit pas.
    gesamtZaehler: kraftstoffZaehler(alle),
    gruppen: kraftstoffGruppen(zeilen, achse),
    achsenWerte: kraftstoffAchsenWerte(zeilen),
    leer: zeilen.length === 0,
    gefiltert: eingeschraenkt,
  };
}
