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
  return {
    damals, jetzt, differenz: diff,
    // Le centime d'arrondi n'intéresse personne ; l'euro, si.
    auffaellig: Math.abs(diff) >= 1,
    minuten: (lohnRes.summe.netMin || 0) - (snap.lohn.netMin || 0),
  };
}

export function abschlussFehler(a) {
  const x = a || {};
  if (!clean(x.monat) || !/^\d{4}-\d{2}$/.test(clean(x.monat))) return "Monat fehlt (JJJJ-MM)";
  if (x.status && !ABSCHLUSS_STATUS.includes(x.status)) return "Unbekannter Status";
  return null;
}
