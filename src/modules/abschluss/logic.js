// ============================================================
//  LA CLÔTURE DU MOIS — P8
//
//  Sans clôture, un mois n'est jamais fini. Quelqu'un corrige une Schicht de
//  juin en septembre, et la paie déjà versée ne correspond plus à ce que
//  l'app affiche. Personne ne s'en aperçoit — jusqu'au contrôle.
//
//  Clôturer, c'est deux gestes distincts qu'on confond souvent :
//    1. VÉRIFIER que le mois est en état d'être fermé (rien d'ouvert) ;
//    2. FIGER les chiffres — en garder une photo, pour que le mois raconte
//       toujours la même histoire, même si les données bougent après.
//
//  Le point 2 est le vrai sujet. Un drapeau « clôturé » sans photo ne protège
//  rien : les chiffres continuent de bouger sous le drapeau.
// ============================================================
import { clean } from "../../lib/format.js";
import { lnKey } from "../ln/logic.js";

export const ABSCHLUSS_STATUS = ["offen", "geprueft", "geschlossen"];

/** Les points qui doivent être en ordre avant de fermer. Chacun est une
 *  question simple à laquelle on répond oui ou non — pas un score. */
export function abschlussPruefung({
  einsaetze = [], statusMap = null, lnState = {}, offeneBelege = 0,
  offeneVorschlaege = 0, offeneIstZeiten = 0, monat = null,
  // CORRECTION 08.08 : le Prüfassistent repérait déjà les vacations payées
  // ZÉRO euro (un nom planifié absent des Stammdaten), les journées à quinze
  // heures payées et les heures posées pendant une absence — mais il ne
  // parlait qu'à l'écran Lohn. La clôture ne l'a jamais entendu : un mois se
  // déclarait « prêt » alors que quelqu'un avait travaillé sans être payé.
  // Un garde-fou qui existe et ne se trouve pas sur le chemin ne garde rien.
  lohnBlocker = 0,
  // n°236 : les cas de Lohn-Klärung du mois qui ne sont pas encore « für Lohn
  // freigegeben ». Le circuit du Bloc 13 finit sur ce mot — un mois ne peut
  // pas se déclarer prêt pendant qu'un euro est encore en discussion entre le
  // Lohnbüro et l'Einsatzleitung. Le compte vient de `offeneFaelleImMonat`
  // (modules/lohn/klaerung.js), seule autorité de ce fait.
  offeneKlaerungen = 0,
} = {}) {
  const imMonat = (einsaetze || []).filter((e) =>
    e && e.date && monatVon(e.date) === monat);
  // CORRECTION 08.08 (banc transversal) : `wirk.zaehlt` seul RETIRAIT d'ici
  // les Schichten non confirmées — c'est-à-dire exactement celles que le point
  // « Alle Stunden bestätigt » existe pour compter. Le mois s'affichait donc
  // « bereit » alors que PERSONNE n'avait confirmé : la clôture silencieuse que
  // le concept interdit. Un Storniert reste dehors ; un « pas encore confirmé »
  // entre, puisque c'est LUI la question posée.
  const zaehlende = imMonat.filter((e) => e.wirk && (e.wirk.zaehlt || e.unbestaetigt));

  // Confirmations : une heure non confirmée est une heure qu'on paie sans
  // que personne n'ait dit qu'elle a été faite.
  const unbestaetigt = statusMap
    ? zaehlende.filter((e) => {
      const st = statusMap.get ? statusMap.get(e.id) : null;
      return !st || (st.st || st) !== "bestaetigt";
    }).length
    : 0;

  // LN manquants : les chantiers du mois sans justificatif accepté.
  //
  // CORRECTION 08.08 (S001) : ce point comptait les EINSÄTZE, or un
  // Leistungsnachweis appartient à la SCHICHT (sa clé est `tag|bloc|jour`,
  // sans la personne). Une équipe de trois faisait donc afficher « 3 LN
  // fehlen » pour UN seul manquant, et une équipe de huit en annonçait huit :
  // le chiffre ne voulait plus rien dire. On dédoublonne par clé de Schicht.
  const schichtSchluessel = new Set(zaehlende
    .map((e) => lnKey(e.weekTag || "", e.block, e.tag)));
  const ohneLn = [...schichtSchluessel].filter((k) => {
    const rec = lnState[k];
    return !rec || (rec.st !== "geprueft" && rec.st !== "excel" && rec.st !== "whatsapp");
  }).length;

  const punkte = [
    { id: "bestaetigt", label: "Alle Stunden bestätigt", offen: unbestaetigt,
      hinweis: "Nicht bestätigte Stunden werden bezahlt, ohne dass jemand sie bestätigt hat." },
    { id: "ist", label: "Ist-Zeiten entschieden", offen: offeneIstZeiten,
      hinweis: "Abweichungen ohne Entscheidung verfälschen den Lohn." },
    { id: "belege", label: "Tankbelege eingereicht", offen: offeneBelege,
      hinweis: "Ohne Beleg bleibt vorgestrecktes Geld unbelegt." },
    { id: "ln", label: "Leistungsnachweise vollständig", offen: ohneLn,
      hinweis: "Ohne LN kann die Baustelle nicht abgerechnet werden." },
    { id: "kosten", label: "Kosten-Vorschläge entschieden", offen: offeneVorschlaege,
      hinweis: "Unentschiedene Zuordnungen verfälschen die Rentabilität." },
    { id: "lohnpruefung", label: "Lohn ohne schwere Auffälligkeit", offen: +lohnBlocker || 0,
      hinweis: "Null-Euro-Schichten und doppelte Stunden werden sonst so ausgezahlt." },
    // n°236 — MÊME LEÇON QUE LE 08.08, UN CRAN PLUS LOIN. Le Prüfassistent
    // parlait à son écran sans être entendu ici ; la Lohn-Klärung parlait à son
    // onglet. Le circuit du Bloc 13 se termine sur « für Lohn freigegeben » :
    // tant que ce mot n'est pas prononcé, la paie du point contesté attend.
    { id: "klaerung", label: "Lohn-Klärungen erledigt", offen: +offeneKlaerungen || 0,
      hinweis: "Ein Fall, der noch geklärt wird, ist noch nicht für Lohn freigegeben." },
  ];
  const offenGesamt = punkte.reduce((s, p) => s + (+p.offen || 0), 0);
  return {
    punkte,
    bereit: offenGesamt === 0,
    offenGesamt,
    einsaetze: zaehlende.length,
  };
}

const monatVon = (d) => {
  const x = d instanceof Date ? d : new Date(d);
  return isNaN(x) ? null : `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}`;
};

// ============================================================
//  n°240 — LA PHOTO NE RETENAIT QUE LE BRUT
//
//  Le TEST 52 a établi qui reçoit quoi : l'AUSZAHLUNG est ce que l'homme
//  touche, le Brutto est ce que la Schicht produit avant retenues. La photo du
//  mois, elle, ne gardait que le Brutto. Conséquence exacte : déplacer un Abzug
//  sur un mois CLOS ne changeait pas le brut, donc `abweichungZumSchnappschuss`
//  ne voyait rien, et l'écran continuait d'afficher « ✓ Unverändert seit dem
//  Abschluss » pendant que le versé avait bougé. La chose que la clôture existe
//  pour rendre visible restait « unbemerkt » — le mot même du n°231.
//
//  La valeur existait pourtant, calculée et juste : `mitAbzuegen` pose
//  `summe.auszahlung`, et le tableau, le PDF, l'Excel, le CSV et le DATEV la
//  lisent tous. Seule la clôture ne la lisait pas — et le composant lui passait
//  d'ailleurs `res` (le calcul NU) là où tout le reste de l'écran lit `resA`.
//  Famille (ii) : une valeur que personne ne lit.
//
//  Une photo d'AVANT ce correctif n'a pas de versé. On ne l'invente pas : le
//  champ reste `null`, l'écart de versé reste `null`, et l'écran dit qu'il ne
//  peut pas comparer. Un zéro serait un mensonge — la règle de `vermerkFelder`,
//  appliquée à la photo elle-même.
// ============================================================

/** LA PHOTO. C'est elle qui fait la clôture — pas le drapeau.
 *  On garde les totaux tels qu'ils étaient au moment de fermer : si quelqu'un
 *  corrige une Schicht le mois suivant, on peut MONTRER l'écart au lieu de le
 *  découvrir au contrôle. */
export function schnappschuss({ monat, lohnRes = null, rentabilitaet = null, pruefung = null } = {}) {
  const summe = (lohnRes && lohnRes.summe) || {};
  return {
    monat,
    erstelltAm: new Date().toISOString(),
    lohn: {
      mitarbeiter: summe.mitarbeiter || (lohnRes && lohnRes.rows ? lohnRes.rows.length : 0),
      einsaetze: summe.count || 0,
      netMin: summe.netMin || 0,
      grund: r2(summe.grund),
      zuschlaege: r2(summe.zuschlagSum),
      brutto: r2(summe.bruttoGerundet != null ? summe.bruttoGerundet : summe.brutto),
      // n°240 : ce qui est RETENU et ce qui est VERSÉ. `null` — et non zéro —
      // quand l'appelant fournit un calcul sans retenues : on distingue « rien
      // n'a été retenu » de « on n'a pas regardé ».
      abzuege: summe.abzuege != null ? r2(summe.abzuege) : null,
      auszahlung: summe.auszahlung != null ? r2(summe.auszahlung) : null,
    },
    rentabilitaet: rentabilitaet && rentabilitaet.summe ? {
      erloes: r2(rentabilitaet.summe.erloes),
      kosten: r2(rentabilitaet.summe.kosten),
      gewinn: r2(rentabilitaet.summe.gewinn),
      baustellen: (rentabilitaet.zeilen || []).length,
    } : null,
    // Ce qui restait ouvert au moment de fermer : une clôture forcée doit dire
    // ce qu'elle a laissé derrière elle.
    offenBeimSchliessen: pruefung ? pruefung.offenGesamt : null,
  };
}

const r2 = (x) => Math.round((+x || 0) * 100) / 100;

/** L'écart entre la photo et la réalité d'aujourd'hui. Un mois clôturé qui
 *  bouge n'est pas une catastrophe — c'est une chose à EXPLIQUER. Encore
 *  faut-il la voir. */
export function abweichungZumSchnappschuss(snap, lohnRes) {
  if (!snap || !snap.lohn || !lohnRes || !lohnRes.summe) return null;
  const jetzt = r2(lohnRes.summe.bruttoGerundet != null
    ? lohnRes.summe.bruttoGerundet : lohnRes.summe.brutto);
  const damals = r2(snap.lohn.brutto);
  const diff = r2(jetzt - damals);
  // n°240 — LE SECOND MONTANT. Un Abzug posé ou retiré après la clôture ne
  // touche pas le brut : sans cette comparaison-ci, le mois se déclarait
  // « unverändert » pendant que le versé avait bougé. Les deux montants sont
  // comparés séparément, parce qu'ils bougent séparément.
  const ausDamals = snap.lohn.auszahlung != null ? r2(snap.lohn.auszahlung) : null;
  const ausJetzt = lohnRes.summe.auszahlung != null ? r2(lohnRes.summe.auszahlung) : null;
  // Comparer exige les DEUX bouts. Une photo d'avant le n°240, ou un calcul
  // sans retenues, donne `null` : on ne compare pas ce qu'on ne sait pas.
  const ausDiff = (ausDamals != null && ausJetzt != null) ? r2(ausJetzt - ausDamals) : null;
  return {
    damals, jetzt, differenz: diff,
    auszahlungDamals: ausDamals, auszahlungJetzt: ausJetzt, auszahlungDifferenz: ausDiff,
    // Le centime d'arrondi n'intéresse personne ; l'euro, si. Un euro de VERSÉ
    // alerte autant qu'un euro de BRUT — c'est celui-là que l'homme touche.
    auffaellig: Math.abs(diff) >= 1 || (ausDiff != null && Math.abs(ausDiff) >= 1),
    minuten: (lohnRes.summe.netMin || 0) - (snap.lohn.netMin || 0),
  };
}

// ============================================================
//  n°231 — CE QU'UN EXPORT DOIT DIRE D'UN MOIS CLOS
//
//  L'écran savait déjà tout : il montre la photo, le chiffre d'aujourd'hui et
//  l'écart, et il écrit lui-même la règle — « Beim Schließen wird ein Stand
//  festgehalten — danach ist jede Abweichung sichtbar statt unbemerkt. »
//  Les fichiers qui SORTENT de la maison, eux, ne portaient aucune trace de
//  cette clôture : ils émettaient les chiffres de la règle du jour comme si le
//  mois n'avait jamais été arrêté. Août 2026 clos à 709,29 € laissait partir
//  759,91 € chez le Steuerberater, sans un mot. Le fait existait, calculé et
//  affiché — personne ne le lisait à la porte d'export. Famille (ii).
//
//  UNE SEULE AUTORITÉ pour ce fait : `abweichungZumSchnappschuss`, celle de
//  l'écran. Les quatre portes (CSV et DATEV, module et legacy) écrivent ce
//  qu'elle dit — elles ne le recalculent pas.
//
//  Aucun montant versé n'est réécrit : l'export porte les mêmes chiffres
//  qu'avant et NOMME en plus l'état du mois. Nommer n'est pas verrouiller.
// ============================================================

/** L'état du mois tel qu'un fichier doit le porter, ou `null` si le mois est
 *  inconnu — on ne prétend rien d'un mois dont on n'a pas l'enregistrement. */
export function abschlussVermerk(abschluss, lohnRes) {
  const ab = abschluss || null;
  if (!ab || !ab.status) return null;
  // L'ÉCART NE SE MONTRE QUE SUR UN MOIS FERMÉ. Mesuré à l'écran le
  // 17.08.2026 : MonatsAbschluss ne rend ce bloc que sous `geschlossen &&
  // schnappschuss` — un mois rouvert n'affiche plus d'écart, bien que sa
  // photo survive. Le fichier dit ce que l'écran dit, ni plus ni moins :
  // comparer à une photo que l'application ne présente plus serait une règle
  // inventée. Un mois rouvert est redevenu vivant, et le fichier le NOMME.
  const abw = (ab.status === "geschlossen" && ab.schnappschuss)
    ? abweichungZumSchnappschuss(ab.schnappschuss, lohnRes) : null;
  return {
    status: ab.status,
    damals: abw ? abw.damals : null,
    jetzt: abw ? abw.jetzt : null,
    differenz: abw ? abw.differenz : null,
    // n°240 : le fichier porte le VERSÉ comme l'écran le porte. Une porte qui
    // ne connaît pas les retenues (le menu legacy, le DATEV du Büro) laisse ces
    // champs vides — elle ne prétend pas un versé qu'elle n'a pas calculé.
    auszahlungDamals: abw ? abw.auszahlungDamals : null,
    auszahlungJetzt: abw ? abw.auszahlungJetzt : null,
    auszahlungDifferenz: abw ? abw.auszahlungDifferenz : null,
    auffaellig: !!(abw && abw.auffaellig),
  };
}

/** Les colonnes ajoutées EN QUEUE de ligne : un lecteur positionnel
 *  (l'import DATEV du Steuerberater) garde ses colonnes 1..n intactes.
 *  Le préfixe `Monat` dit que le fait est celui du MOIS, pas de la ligne —
 *  la photo ne retient que des totaux, jamais un écart par Mitarbeiter.
 *
 *  n°240 : les deux dernières disent le VERSÉ. Sans elles, un mois dont seul
 *  un Abzug a bougé partait chez le Steuerberater marqué « MonatAbweichung
 *  0.00 » — la porte répétait le silence que l'écran venait de perdre. */
export const VERMERK_SPALTEN =
  "MonatStatus;MonatAbschlussBrutto;MonatAbweichung;MonatAbschlussAuszahlung;MonatAbweichungAuszahlung";

/** Les cinq champs, dans l'ordre de `VERMERK_SPALTEN`. Vides quand on ne
 *  sait pas : un champ vide est honnête, un zéro serait un mensonge. */
export function vermerkFelder(v) {
  if (!v || !v.status) return ";;;;";
  const z = (x) => (x == null ? "" : r2(x).toFixed(2));
  const vz = (x) => (x == null ? "" : (x > 0 ? "+" : "") + z(x));
  return [v.status, z(v.damals), vz(v.differenz),
    z(v.auszahlungDamals), vz(v.auszahlungDifferenz)].join(";");
}

export function abschlussFehler(a) {
  const x = a || {};
  if (!clean(x.monat) || !/^\d{4}-\d{2}$/.test(clean(x.monat))) return "Monat fehlt (JJJJ-MM)";
  if (x.status && !ABSCHLUSS_STATUS.includes(x.status)) return "Unbekannter Status";
  return null;
}
