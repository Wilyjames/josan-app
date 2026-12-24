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
//
//  03.09.2026 — PROPRIETAIRE TRANCHE (Q49) : le brut de la photo est le brut
//  EXACT (`summe.brutto`), jamais `summe.bruttoGerundet`. Une seule autorité
//  pour l'argent du mois, la même que l'Auszahlung, le CSV et le DATEV.
// ============================================================
import { clean } from "../../lib/format.js";
import { tt } from "../../i18n.js";
import { lnKey, lnRecMitInhalt, lnVorhanden } from "../ln/logic.js";
import { lnBaustellenboxen } from "../ln/management.js";   // 12.11 abschluss-ln-box : la règle de l'écran 07, pas une copie
import { kastenHatAngenommenesDokument } from "../ln/lnDokumentAngenommen.js"; import { abgeleiteteLnIndex, abgeleiteterLn } from "../../lib/dokument/abgeleitet.js"; import { abgeleiteteSid } from "../../lib/schichtId.js"; import { N3_SCHALTER, n3An } from "../../lib/business1213.js";

// ============================================================
//  Z1 · LOT N3 (13.12.2026) — audit app-BUSINESS-1213, HAUT 8 : LA PORTE DE CLÔTURE VOIT LES LN-DOCUMENTS.
//  Clé fix:abschluss_ln_dokumente_1213 (AUS par défaut). PORTE SEULEMENT : aucun calcul de paie, aucun chiffre du
//  Schnappschuss ne bouge ; le point « Leistungsnachweise vollständig » ne compte plus « LN fehlt » pour une Schicht que
//  l'écran LN tient pour couverte : LN Büro dérivé du plan (abgeleitet / unterschrieben) et LNW accepté au Postfach.
//  Les documents : passés par l'hôte (`dokumente`), sinon lus par la source posée (le cache de la Dokumentenablage,
//  abschluss/lnDokumente1213.js) — la fonction reste pure (aucun import du stockage ici).
// ============================================================
let dokumenteQuelle = null;
/** Pose la source des documents (`() => liste | undefined`) ; `null` la retire. */
export function abschlussDokumenteQuelleSetzen(fn) { dokumenteQuelle = typeof fn === "function" ? fn : null; }
function abschlussDokumente(dokumente) {
  if (dokumente !== undefined) return Array.isArray(dokumente) ? dokumente : null;
  try { const d = dokumenteQuelle ? dokumenteQuelle() : null; return Array.isArray(d) ? d : null; } catch { return null; }
}
/** La clé de Schicht `tag|bi|d` est-elle couverte par un LN-document (LNW accepté au Postfach, ou LN dérivé du plan) ? */
export function lnDokumentDeckt(key, dokumente, index = abgeleiteteLnIndex(dokumente)) {
  const [tag, bi, d] = String(key || "").split("|");
  if (!tag || bi === undefined || d === undefined || !Array.isArray(dokumente)) return false;
  const kasten = `${tag}|${bi}`;
  if (kastenHatAngenommenesDokument(dokumente, kasten)) return true;
  if (abgeleiteterLn(index, abgeleiteteSid(tag, +bi, +d))) return true;   // cellule sans sid stocké (pont de migration)
  // LN dérivé du plan (507) rangé sous ce Kasten : `sids` posé, ni archivé ni refusé — l'écran LN le tient pour « abgeleitet »
  // ou « unterschrieben » (lnVorhanden). Sans les semaines, le Kasten fait foi (le document est rangé sous sa clé).
  return dokumente.some((x) => x && /^LNW-/i.test(String(x.vorlage || "")) && Array.isArray(x.sids) && x.sids.length > 0
    && x.zustand !== "archiviert" && x.zustand !== "abgelehnt"
    && (String(x.baustelle || "").trim() === kasten || (Array.isArray(x.baustellen) && x.baustellen.some((b) => String(b || "").trim() === kasten))));
}

/** 12.11.2026 · abschluss-ln-box (M2, écart chef-lib-a) — les clés de Schicht que l'ÉCRAN 07 tient pour
 *  « LN liegt vor » : la box entière quand SA ligne l'est (Zeitraum bestätigt, haken sur tous les jours,
 *  pièce dérivée), sinon chaque jour dont la ligne l'est (rec propre, rec couvrant par sa période, haken).
 *  Lu par la clôture SEULEMENT quand l'hôte passe `wochen` (interrupteur ln:vorbereitet_nur_auf_wunsch). */
export function lnVorhandenLautBox(wochen, lnState = {}, nurTags = null, dokumente = null) {   // Z1 N3 (13.12) : `dokumente` — comme l'écran LN (ln/hooks.js:203) ; null = hier
  const da = new Set();
  for (const week of wochen || []) {
    if (!week || (nurTags && !nurTags.has(week.tag))) continue;
    for (const box of lnBaustellenboxen(week, lnState || {}, null, dokumente)) {
      const ganz = lnVorhanden(box.lnStatus);
      for (const t of box.tage || []) if (ganz || lnVorhanden(t.lnStatus)) da.add(t.key);
    }
  }
  return da;
}

export const ABSCHLUSS_STATUS = ["offen", "geprueft", "geschlossen"];

// ============================================================
//  05.09.2026 (16 h) · DÉCISION 29 — À QUELLE PAIE UN FICHIER APPARTIENT.
//
//  « Deux cloches séparées : une à la clôture chantier, une à la clôture Büro,
//  chacune avec son compte. Aucune fusion, aucun geste lié. »
//
//  LE CANAL SE LIT SUR LA PIÈCE, PAS SUR UN SECOND REGISTRE. Le témoin du
//  n°378 nomme déjà son module (`ref.modul`) : « Büro-Stunden » pour la porte
//  du bureau, « Lohn-Monat » pour les quatre portes du chantier. Une ligne
//  sans module — le journal est append-only, celles d'avant n'en portent
//  pas — compte pour le CHANTIER : c'est là qu'elles ont été écrites.
//
//  05.09.2026 · BEFUND LNS-L03 — LA RÈGLE DESCEND CHEZ LES PURES. Elle vivait
//  dans `repository.js`, où la clôture s'en servait seule. Le DÉPÔT des
//  fichiers de paie (`dateien/lohnexport.js`) en a besoin pour exactement la
//  même raison — ranger deux paies sous deux clefs — et un dépôt qui
//  importerait la porte de la clôture, laquelle lit désormais le dépôt,
//  fermerait un cercle. La règle est PURE : sa place est ici. La porte de la
//  clôture la ré-expose sous son nom d'hier, donc aucun appelant ne bouge.
// ============================================================
/** Les deux canaux de paie de la maison (n°143). */
export const EXPORT_KANAELE = ["baustelle", "buero"];

/** À quelle paie appartient une pièce — d'après le module qu'elle nomme
 *  elle-même. Sans module, elle appartient au chantier. */
export function exportKanal(ref) {
  return /b(?:ü|ue)ro/i.test(String((ref && ref.modul) || "")) ? "buero" : "baustelle";
}

// « Un mois qui n'existe pas se ferme (2026-13, 2026-00) » (02.09.2026,
// agents). La FORME était vérifiée (`\d{4}-\d{2}`), le MOIS ne l'était pas :
// un appelant qui construit `annee + "-" + (m+1)` posait son verrou sur
// « 2026-13 » — invisible, puisque aucun écran n'affiche un treizième mois —
// pendant que décembre, le vrai, restait ouvert. L'entrée 156 : la clôture
// suit le mois CALENDAIRE, et un mois calendaire va de 01 à 12. UNE SEULE
// définition de « c'est un mois » pour tout le module.
const istMonat = (m) => /^\d{4}-(0[1-9]|1[0-2])$/.test(clean(m) || "");

// « Un compte négatif efface les points ouverts » (02.09.2026, agents) : un
// nombre d'objets à traiter ne descend pas sous zéro. Voir `abschlussPruefung`.
const anzahl = (n) => Math.max(0, +n || 0);

/** Les points qui doivent être en ordre avant de fermer. Chacun est une
 *  question simple à laquelle on répond oui ou non — pas un score. */
export const NICHT_BESTAETIGT_HINWEIS = "Nicht bestätigte Stunden werden nicht bezahlt, solange der Mitarbeiter sie nicht bestätigt hat — sie fehlen im Lohn dieses Monats.";
/** Les Schichten que ce point compte (A6, 23.12 : la même liste est nommée par `offen.js`, pour le Prüfassistent). */
export const nichtBestaetigt = (zaehlende, statusMap) => zaehlende.filter((e) => {
  if (e.zusagePflicht === false) return false; const st = statusMap.get ? statusMap.get(e.id) : null;   // P058-1 : un Ausfall bezahlt n’a pas à être confirmé (comme lib/woche.js)
  return !st || (st.st || st) !== "bestaetigt";
});
export function abschlussPruefung({
  einsaetze = [], statusMap = null, lnState = {}, offeneBelege = 0,
  offeneVorschlaege = 0, offeneIstZeiten = 0, monat = null,
  // CORRECTION 08.08 : le Prüfassistent repérait déjà les vacations payées
  // ZÉRO euro (un nom planifié absent des Stammdaten), les journées à quinze
  // heures payées et les heures posées pendant une absence — mais il ne
  // parlait qu'à l'écran Lohn. La clôture ne l'a jamais entendu : un mois se
  // déclarait « prêt » alors que quelqu'un avait travaillé sans être payé.
  // Un garde-fou qui existe et ne se trouve pas sur le chemin ne garde rien.
  lohnBlocker = 0, lohnUngelesen = false,
  // n°236 : les cas de Lohn-Klärung du mois qui ne sont pas encore « für Lohn
  // freigegeben ». Le circuit du Bloc 13 finit sur ce mot — un mois ne peut
  // pas se déclarer prêt pendant qu'un euro est encore en discussion entre le
  // Lohnbüro et l'Einsatzleitung. Le compte vient de `offeneFaelleImMonat`
  // (modules/lohn/klaerung.js), seule autorité de ce fait.
  offeneKlaerungen = 0, offeneKonstate = 0, konstatPflicht = false,   // FAUTE-A2-partiels-21 (13.11) : les constats de Durchführung ouverts du mois ; `konstatPflicht` = interrupteur (lu par l'appelant, la fonction reste pure)
  // 12.11.2026 · abschluss-ln-box : les semaines du plan, passées par l'hôte SOUS ln:vorbereitet_nur_auf_wunsch
  // seulement. Absent ou null : la clôture de c502, mot pour mot. Présent : le point LN AJOUTE ce que l'écran 07
  // tient pour présent (lnVorhandenLautBox) — il n'enlève jamais une couverture d'hier.
  wochen = null, dokumente = undefined,   // Z1 N3 HAUT 8 : les LN-documents (fix:abschluss_ln_dokumente_1213 ; AUS : ignorés)
  // ============================================================
  //  05.09.2026 · KONF2 · S06 — LE NACHWEIS QUE LA CLÔTURE NE VOYAIT PAS.
  //
  //  Les jours de chantier ACTIFS, sous la forme `{ key, date }` — `key` est
  //  la clé d'un Leistungsnachweis (`tag|bloc|jour`), `date` le jour réel.
  //  Le lecteur (`LohnBereich`) les tire de `blockDays`, la définition maison
  //  du « jour de chantier actif », et écarte les jours `Storniert` (n°116 :
  //  un jour annulé ne doit plus rien).
  //
  //  POURQUOI IL MANQUAIT. Le point « Leistungsnachweise vollständig » plus
  //  bas n'énumère les LN QUE par les Einsätze — et `weekEinsaetze` écarte en
  //  silence tout poste sans nom (`const name=ab||gm; if(!name)return;`,
  //  woche.js l.379). Un Nachweis posé sur une journée que PERSONNE ne porte
  //  au plan — nom retiré, homme sorti, équipe pas encore affectée, ou
  //  refusée à la porte documentaire — n'avait donc AUCUNE clé ici : le mois
  //  se déclarait « bereit » avec, sur la table, un Leistungsnachweis que le
  //  client venait de renvoyer REFUSÉ.
  //
  //  C'est la faute jumelle de celle mesurée à l'écran le même jour (S06,
  //  KONF2 : « Table 'table.tbl tbody tr' : 0 ligne ») et corrigée dans
  //  `LNView` — une porte de plus qui exigeait une ÉQUIPE NOMMÉE là où le
  //  document appartient à la JOURNÉE. Famille du n°50 : deux lecteurs du
  //  même jour qui ne disent pas la même chose.
  //
  //  ON N'INVENTE AUCUN MANQUE : un jour sans équipe ET sans rec ne compte
  //  pas — personne n'a jamais dit qu'un Nachweis y était dû. Ce qui compte,
  //  c'est ce que la maison AFFIRME DÉJÀ TENIR : un rec qui existe et qui
  //  n'est pas accepté. Défaut `[]` — tout appelant qui l'ignore garde
  //  exactement le comportement d'avant.
  // ============================================================
  nachweisTage = [], nurBestaetigt = undefined,   /* audit 10.11 Lohn m1 : la Konfig « nur bestätigt » — absente, elle se lit dans `statusMap` (posé seulement quand elle est active) */
} = {}) { if (nurBestaetigt === undefined) nurBestaetigt = !!statusMap;
  // « Un contrôle sans mois nommé se déclare prêt » (02.09.2026, agents).
  // `monat = null` par défaut : `monatVon(date) === null` ne retenait que les
  // dates ILLISIBLES — donc zéro Einsatz, zéro point ouvert, et la pastille
  // verte « bereit » sur un mois ANONYME. Un contrôle qui ne sait pas de quel
  // mois il parle ne conclut rien : il ne compte rien, et il ne déclare rien.
  const monatOk = istMonat(monat);
  const imMonat = monatOk
    ? (einsaetze || []).filter((e) => e && e.date && monatVon(e.date) === monat)
    : [];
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
    ? nichtBestaetigt(zaehlende, statusMap).length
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
  // UNE seule définition de « ce LN est encore ouvert », lue par les deux
  // comptes ci-dessous — c'est la divergence de deux définitions voisines qui
  // avait fait le n°262.
  const lnOffen = (rec) => !rec
    || (rec.st !== "geprueft" && rec.st !== "excel" && rec.st !== "whatsapp");
  const n3Dok = n3An(N3_SCHALTER.abschlussLnDokumente) ? abschlussDokumente(dokumente) : null; const n3Index = n3Dok ? abgeleiteteLnIndex(n3Dok) : null;   // Z1 N3 HAUT 8 (AUS : null, la ligne d'hier)
  const laut07 = Array.isArray(wochen) ? lnVorhandenLautBox(wochen, lnState, new Set(zaehlende.map((e) => e.weekTag).concat((nachweisTage || []).map((t) => t && String(t.key || "").split("|")[0]))), n3Dok) : null;   // 12.11 abschluss-ln-box
  const dokDeckt = (k) => !!n3Dok && lnDokumentDeckt(k, n3Dok, n3Index);   // Z1 N3 HAUT 8
  const ohneLn = [...schichtSchluessel].filter((k) => lnOffen(lnState[k]) && !(laut07 && laut07.has(k)) && !dokDeckt(k)).length;
  // S06 (KONF2) — LES NACHWEISE SANS SCHICHT. Le mois ne se déclare pas prêt
  // pendant qu'un Leistungsnachweis qu'il TIENT n'est pas accepté, même si
  // plus aucun nom ne porte sa journée. L'exclusion se fait sur TOUS les
  // Einsätze du mois (`imMonat`), pas sur les seuls `zaehlende` : une journée
  // qui a encore un nom au plan garde EXACTEMENT le verdict d'avant, quel que
  // soit l'effet de sa Schicht. Ce compte-ci ne parle que des journées que
  // plus personne ne porte.
  const mitNamen = new Set(imMonat.map((e) => lnKey(e.weekTag || "", e.block, e.tag)));
  const ohneSchicht = new Set();
  (nachweisTage || []).forEach((t) => {
    if (!t || !t.key || !t.date || mitNamen.has(t.key)) return;
    if (!monatOk || monatVon(t.date) !== monat) return;
    const rec = lnRecMitInhalt(lnState[t.key]);   // la coquille vide = pas de rec
    // Pas de rec = personne n'a rien déposé et personne n'a rien promis : on
    // ne fabrique pas un manque là où la maison ne tient rien.
    if (rec && lnOffen(rec) && !(laut07 && laut07.has(t.key)) && !dokDeckt(t.key)) ohneSchicht.add(t.key);   // 12.11 abschluss-ln-box ; Z1 N3 HAUT 8
  });
  const ohneLnGesamt = ohneLn + ohneSchicht.size;

  const punkte = [
    { id: "bestaetigt", label: "Alle Stunden bestätigt", offen: unbestaetigt,
      hinweis: nurBestaetigt === false ? "Nicht bestätigte Stunden werden bezahlt, ohne dass jemand sie bestätigt hat." : NICHT_BESTAETIGT_HINWEIS },   // audit 10.11 Lohn m1 : « Nur bestätigte Stunden zählen » — le Lohn-Monat les EXCLUT ; le point le dit
    { id: "ist", label: "Ist-Zeiten entschieden", offen: anzahl(offeneIstZeiten),
      hinweis: "Abweichungen ohne Entscheidung verfälschen den Lohn." },
    { id: "belege", label: "Tankbelege eingereicht", offen: anzahl(offeneBelege),
      hinweis: "Ohne Beleg bleibt vorgestrecktes Geld unbelegt." },
    { id: "ln", label: "Leistungsnachweise vollständig", offen: ohneLnGesamt,
      hinweis: "Ohne LN kann die Baustelle nicht abgerechnet werden." },
    { id: "kosten", label: "Kosten-Vorschläge entschieden", offen: anzahl(offeneVorschlaege),
      hinweis: "Unentschiedene Zuordnungen verfälschen die Rentabilität." },
    { id: "lohnpruefung", label: lohnUngelesen ? "Lohn: Mitarbeiter oder Stundensätze nicht gelesen" : "Lohn ohne schwere Auffälligkeit", offen: lohnUngelesen ? 1 : anzahl(lohnBlocker),
      hinweis: "Null-Euro-Schichten und doppelte Stunden werden sonst so ausgezahlt." },
    // n°236 — MÊME LEÇON QUE LE 08.08, UN CRAN PLUS LOIN. Le Prüfassistent
    // parlait à son écran sans être entendu ici ; la Lohn-Klärung parlait à son
    // onglet. Le circuit du Bloc 13 se termine sur « für Lohn freigegeben » :
    // tant que ce mot n'est pas prononcé, la paie du point contesté attend.
    { id: "klaerung", label: "Lohn-Klärungen erledigt", offen: anzahl(offeneKlaerungen),
      hinweis: "Ein Fall, der noch geklärt wird, ist noch nicht für Lohn freigegeben." }, ...(konstatPflicht ? [{ id: "konstat", label: "Durchführung festgestellt", offen: anzahl(offeneKonstate), hinweis: "Eine Schicht ohne Feststellung der Durchführung ist für den Lohn noch nicht entschieden." }] : []),   // FAUTE-A2-partiels-21 : sous EIN, un point ROUGE (durchfuehrung/abschluss.js l.8) ; sous AUS, la liste d'avant
  ];
  // « Un compte négatif efface les points ouverts et déclare le mois bereit »
  // (02.09.2026, agents). `offenGesamt` était une SOMME, et `bereit` la
  // testait à zéro : `offeneVorschlaege = -3` effaçait trois Ist-Zeiten
  // encore ouvertes, et l'écran affichait dans la MÊME vue la ligne ambre
  // « 3 offen » et la pastille verte « bereit ». Deux gestes : chaque compte
  // est ramené à un nombre d'objets (`anzahl`, aucun point ne se soustrait à
  // un autre), et `bereit` demande « AUCUN point ouvert », pas « somme nulle ».
  const offenGesamt = punkte.reduce((s, p) => s + p.offen, 0);
  return {
    punkte,
    bereit: monatOk && punkte.every((p) => !p.offen),
    offenGesamt,
    einsaetze: zaehlende.length,
  };
}

const monatVon = (d) => {
  if (typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d.trim())) return d.trim().slice(0, 7); const x = d instanceof Date ? d : new Date(d);   // rev 11.11 : un jour civil est son mois, quel que soit le fuseau de l'appareil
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
export function schnappschuss({ monat, lohnRes = null, rentabilitaet = null, pruefung = null, vorher = null, nachtragZaehlt = false } = {}) {   // LN-ABGLEICH 04.11.2026 : `vorher` = die Photo, die der Monat schon trug (Wieder-Schließen)
  const summe = (lohnRes && lohnRes.summe) || {};
  return {
    monat, ...(vorher && (vorher.bereitsAusgezahlt || vorher.lohn) ? { bereitsAusgezahlt: bereitsAusgezahltAus(vorher) } : {}), ...(nachtragZaehlt ? { nachtragZaehlt: true } : {}),   // LN-ABGLEICH (Inhaber « B ») : was die ERSTE Photo trug, ist ausgezahlt — beim Wieder-Schließen VERERBT, nie überschrieben (lohn/lohnAusgleich.js)
    erstelltAm: new Date().toISOString(),
    lohn: {
      mitarbeiter: summe.mitarbeiter || (lohnRes && lohnRes.rows ? lohnRes.rows.length : 0),
      einsaetze: summe.count || 0,
      netMin: summe.netMin || 0,
      grund: r2(summe.grund),
      zuschlaege: r2(summe.zuschlagSum),
      // 02.09.2026 — décision de Proprietaire, les 245 : UN BRUT ABSENT EST
      // INCONNU, PAS ZÉRO. L'ancienne règle — celle que la note de `r2` pose
      // deux paragraphes plus bas, « un montant ABSENT garde le zéro qu'il a
      // toujours eu » — est remplacée ICI, pour le brut de la photo. Sur un
      // `summe` vide (clôture partie avant que le calcul de paie soit là),
      // `r2(undefined)` rendait 0 : la photo figeait un mois à 0,00 €, puis
      // `abweichungZumSchnappschuss` annonçait +709,29 € d'écart sur un mois
      // où personne n'avait touché à rien, et le DATEV portait
      // « MonatAbschlussBrutto 0.00 ». Même règle que `abzuege` et
      // `auszahlung` juste en dessous (n°240) : on distingue « rien » de
      // « on n'a pas regardé ».
      // 03.09.2026 — PROPRIETAIRE TRANCHE (Q49, renvoi n°10) : LA PHOTO PREND LE
      // BRUT EXACT. `bruttoGerundet` est un chiffre d'AFFICHAGE des
      // Konditionen ; il ne décide plus d'un euro depuis que `mitAbzuegen`
      // fait descendre l'Auszahlung de `summe.brutto` (lohn/logic.js l.596) et
      // que `csvMonat`/`datevZeilen` publient ce même brut au centime
      // (lohn/logic.js l.758, l.878). La photo était la dernière porte à lire
      // l'arrondi : en mode `rundung: "euro"`, un mois à 202,51 € se
      // photographiait à 203,00 € et `abweichungZumSchnappschuss` annonçait
      // -0,49 € d'écart sur un mois où PERSONNE n'avait touché à rien — un
      // faux mouvement, et le DATEV du Steuerberater qui ne s'additionnait
      // plus avec la colonne `MonatAbschlussBrutto`. MESURÉ : brutto 202,51 /
      // bruttoGerundet 203 donnait `lohn.brutto === 203` ; il vaut 202,51.
      // Le repli sur `bruttoGerundet` reste — lecture prudente : un appelant
      // qui n'apporterait QUE l'arrondi garde une photo chiffrée plutôt qu'un
      // `null` qui effacerait le mois ; on ne lit l'arrondi qu'à défaut d'exact.
      brutto: summe.brutto != null ? r2(summe.brutto)
        : (summe.bruttoGerundet != null ? r2(summe.bruttoGerundet) : null),
      // n°240 : ce qui est RETENU et ce qui est VERSÉ. `null` — et non zéro —
      // quand l'appelant fournit un calcul sans retenues : on distingue « rien
      // n'a été retenu » de « on n'a pas regardé ».
      abzuege: summe.abzuege != null ? r2(summe.abzuege) : null,
      auszahlung: summe.auszahlung != null ? r2(summe.auszahlung) : null,
      // ------------------------------------------------------------
      //  03.09.2026 — PROPRIETAIRE TRANCHE (Q15, la moitié qui restait) : LA PHOTO
      //  PORTE AUSSI LA LIGNE DE CHAQUE HOMME.
      //
      //  L'Einsatzleitung voit les montants STOCKÉS du suivi ; les montants
      //  DÉRIVÉS restaient « — », parce qu'ils se recalculent dans le
      //  navigateur à partir du barème (`rateFor` → `sd.loehne`) et que depuis
      //  Q15 (migration 20260903091000, permission `lohnsatz.select`) la RLS ne
      //  lui rend plus une seule ligne de `state:lohnsaetze`.
      //
      //  ON NE RECALCULE PAS LA PAIE AILLEURS — l'argent n'a qu'une autorité
      //  (lohn/logic.js), et surtout pas en SQL. Ce qui manquait à l'écran
      //  n'est pas un calcul, c'est une valeur FIGÉE : la clôture en fige déjà
      //  une. `lohn` ne gardait que les TOTAUX ; la ventilation du Büro-Tab lit
      //  une ligne PAR HOMME. La voici — même instant, mêmes chiffres que le
      //  total juste au-dessus, un cran plus fin.
      //
      //  RÈGLES REPRISES TELLES QUELLES, jamais réinventées :
      //   · le brut suit Q49 — l'exact d'abord, `bruttoGerundet` seulement à
      //     défaut (un appelant qui n'apporte que l'arrondi garde un chiffre) ;
      //   · retenues et versé restent `null` et non zéro (n°240) : un `lohnRes`
      //     NU, sans `mitAbzuegen`, n'a pas de versé — on ne l'invente pas ;
      //   · `maId` peut valoir `null` : les lignes ouvertes par la SEULE
      //     retenue (Q11, lohn/logic.js) n'ont pas d'Einsatz donc pas
      //     d'identifiant, et le nom reste leur seule clé, comme au DATEV.
      //
      //  PAR BAUSTELLE : PAS AJOUTÉ. Aucun écran ne le lit aujourd'hui et
      //  `rentabilitaet` fige déjà le total du mois ; une photo porte ce qui se
      //  relit, pas ce qui pourrait servir un jour.
      // ------------------------------------------------------------
      jeMitarbeiter: (lohnRes && Array.isArray(lohnRes.rows) ? lohnRes.rows : []).map((A) => ({
        maId: (A && A.maId) || null,
        name: (A && A.name) || "",
        netMin: (A && A.netMin) || 0,
        brutto: A && A.brutto != null ? r2(A.brutto)
          : (A && A.bruttoGerundet != null ? r2(A.bruttoGerundet) : null),
        abzuege: A && A.abzuege != null ? r2(A.abzuege) : null,
        auszahlung: A && A.auszahlung != null ? r2(A.auszahlung) : null, ...(A && A.azkAufbauEuro != null ? { azkEinbehalten: r2(A.azkAufbauEuro), azkEinbehaltenStunden: r2(A.azkAufbauStunden) } : {}), ...(A && A.ausgleich ? { ausgleich: r2(A.ausgleich) } : {}), ...(A && A.vma != null ? { vma: r2(A.vma) } : {}),   // LN-ABGLEICH : der einbehaltene AZK-Aufbau und der Ausgleich des Vormonats, wie ausgezahlt
      })),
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

// « L'arrondi de la photo n'est pas symétrique, et ravale l'illisible en
// zéro » (02.09.2026, agents). Deux faits dans une seule ligne :
//   · `Math.round` pousse le demi vers +l'infini : 0,125 montait à 0,13 et
//     -0,125 montait à -0,12. Un mois déficitaire s'écartait donc d'un
//     centime du `toFixed(2)` qu'écrivent les écrans — étalon n°231, le
//     fichier dit NI PLUS NI MOINS que l'écran. On arrondit à l'écart de
//     zéro, exactement comme `toFixed`.
//   · `+x || 0` transformait un montant PRÉSENT mais illisible (« 709,29 »,
//     virgule allemande, donc NaN) en 0,00 € sans un mot. Un montant qu'on
//     ne sait pas lire est INCONNU, pas nul : `null`, la règle que le n°240
//     pose déjà pour les retenues quelques lignes plus haut. Un montant
//     ABSENT, lui, garde le zéro qu'il a toujours eu — ce défaut-là (le brut
//     à zéro d'un mois jamais calculé) est un autre fait, non tranché ici.
/** Das VMA einer Photo-Zeile (24.12.2026, lohn:nachtrag_vma_1224) : wie festgehalten ; eine Photo von davor trägt es nur in ihrer Auszahlung
 *  (Brutto + VMA − Abzüge). Ohne Auszahlung oder ohne Brutto : unbekannt, kein Feld. */
const photoVma = (j) => { if (j.vma != null) return { vma: +j.vma || 0 }; if (j.auszahlung == null || j.brutto == null) return {}; const v = Math.round(((+j.auszahlung || 0) + (+j.abzuege || 0) - (+j.brutto || 0)) * 100) / 100; return v ? { vma: v } : { vma: 0 }; };
/** LN-ABGLEICH : der Stand « bereits ausgezahlt » aus einer Photo (vererbt, sonst sie selbst). */ export const bereitsAusgezahltAus = (v) => v.bereitsAusgezahlt || { erstelltAm: v.erstelltAm || null, brutto: v.lohn.brutto != null ? v.lohn.brutto : null, jeMitarbeiter: (v.lohn.jeMitarbeiter || []).map((j) => ({ maId: j.maId || null, name: j.name || "", brutto: j.brutto != null ? j.brutto : null, ausgleich: +j.ausgleich || 0, azkEinbehalten: j.azkEinbehalten != null ? j.azkEinbehalten : null, azkEinbehaltenStunden: j.azkEinbehaltenStunden != null ? j.azkEinbehaltenStunden : null, ...photoVma(j) })) }; const r2 = (x) => {
  if (x == null || x === "") return 0;
  const n = +x;
  if (!Number.isFinite(n)) return null;
  const betrag = Math.round(Math.abs(n) * 100) / 100;
  return n < 0 ? -betrag : betrag;
};

/** L'écart entre la photo et la réalité d'aujourd'hui. Un mois clôturé qui
 *  bouge n'est pas une catastrophe — c'est une chose à EXPLIQUER. Encore
 *  faut-il la voir. */
export function abweichungZumSchnappschuss(snap, lohnRes) {
  if (!snap || !snap.lohn || !lohnRes || !lohnRes.summe) return null;
  // 03.09.2026 — PROPRIETAIRE TRANCHE (Q49, renvoi n°10) : LE MÊME BRUT DES DEUX
  // CÔTÉS DE LA COMPARAISON. La photo prend `summe.brutto` (voir
  // `schnappschuss` ci-dessus) ; « aujourd'hui » le prenait arrondi. Deux
  // autorités pour un seul centime, c'est-à-dire un écart PERMANENT sur tout
  // mois en `rundung: "euro"` : 202,51 photographié, 203,00 relu, -0,49 €
  // annoncés à l'écran et au DATEV chaque fois qu'on ouvre le mois. On
  // compare désormais l'exact à l'exact ; le repli sur l'arrondi est le même
  // qu'à la photo, et pour la même raison.
  const jetzt = r2(lohnRes.summe.brutto != null
    ? lohnRes.summe.brutto : lohnRes.summe.bruttoGerundet);
  // 02.09.2026, les 245 : UNE PHOTO SANS BRUT NE SE COMPARE PAS. `r2(null)`
  // rendait 0, et l'écart annonçait tout le brut d'aujourd'hui comme un
  // mouvement du mois. On ne compare pas ce qu'on ne sait pas — c'est déjà la
  // règle du VERSÉ trois lignes plus bas (n°240) : `damals` reste `null`, et
  // aucun écart n'est annoncé sur un mois dont la photo n'a jamais eu de brut.
  const damals = snap.lohn.brutto != null ? r2(snap.lohn.brutto) : null;
  const diff = damals != null ? r2(jetzt - damals) : 0;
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
    ...(snap.lohn.auszahlung != null && Array.isArray(snap.lohn.jeMitarbeiter) ? { vmaDifferenz: r2((lohnRes.summe.vma || 0) - snap.lohn.jeMitarbeiter.reduce((s, j) => s + (photoVma(j || {}).vma || 0), 0)) } : {}),   // lohn:nachtrag_vma_1224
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
    differenz: abw && abw.damals != null ? abw.differenz : null,   // rev 11.11 : sans brut photographié, l'écart est INCONNU — pas « 0.00 » au DATEV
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
  // Un montant illisible rend désormais `null` (voir `r2`) : la colonne reste
  // VIDE plutôt que d'écrire un 0,00 € que personne n'a calculé.
  const z = (x) => { const n = x == null ? null : r2(x); return n == null ? "" : n.toFixed(2); };
  const vz = (x) => (x == null ? "" : (x > 0 ? "+" : "") + z(x));
  return [v.status, z(v.damals), vz(v.differenz),
    z(v.auszahlungDamals), vz(v.auszahlungDifferenz)].join(";");
}

// ============================================================
//  06.09.2026 — S99 (KONF2) · « DER GESCHLOSSENE MONAT, ÜBERALL ZUGLEICH ».
//
//  CE QUE LA CONFIRMATION A RENDU. Les quatre portes réparées le 05.09
//  (`neuZuordnen`/`boxNeuZuordnen`, l'ordre porte-avant-plan de la Box, les
//  refus de la Bestätigung passés par `tt()`, `rueckzahlungErledigen`) sont
//  VRAIES au code — le mesureur a atteint leurs trois écrans, et AUCUNE
//  cellule n'a été lue à une valeur fausse. Il n'a pourtant pu en confirmer
//  aucune, pour une seule raison : IL N'A PAS TROUVÉ DE MOIS CLOS. Debout sur
//  le panneau qui PORTE la clôture, il a dû écrire « aucun mois réel n'est
//  actuellement clos en production » en le DÉDUISANT d'un seul mois — celui
//  qui s'affichait.
//
//  LE TROU : l'app ne répond nulle part à « QUELS mois sont fermés ? ».
//  `abschlussRepository.fuerMonat(mk)` ne connaît qu'un mois à la fois et la
//  barre ‹ mois › ne porte aucun signe de verrou. Le registre entier existe
//  pourtant — `list()`, déjà lu tel quel par `DurchfuehrungBoard` (l.92) et
//  `PraesenzKontrolle` (l.77) — personne ne le montrait là où la clôture se
//  prend. C'est le sujet MÊME du scénario : un mois clos doit se sentir
//  PARTOUT à la fois, à commencer par son propre panneau.
// ============================================================
/** Les mois FERMÉS du registre, en ordre de calendrier. `alle` est la carte
 *  entière rendue par `abschlussRepository.list()` : mois → enregistrement.
 *  Le doute ne fabrique rien : une carte absente ou abîmée rend une liste
 *  vide, jamais une exception à l'écran. */
export function geschlosseneMonate(alle) {
  const S = alle && typeof alle === "object" ? alle : {};
  return Object.keys(S)
    .filter((m) => S[m] && S[m].status === "geschlossen")
    .sort();
}

export function abschlussFehler(a) {
  const x = a || {};
  // 02.09.2026, agents : `\d{4}-\d{2}` laissait passer 2026-13, 2026-00,
  // 2026-99. Le message ne change pas — c'est bien un mois qui manque.
  if (!istMonat(x.monat)) return "Monat fehlt (JJJJ-MM)";
  if (x.status && !ABSCHLUSS_STATUS.includes(x.status)) return "Unbekannter Status";
  return null;
}


// 03.09.2026 — K-1729 : un refus de la porte (`abschlussRepository`) arrivait
// à l'écran EN ALLEMAND alors que le catalogue connaissait déjà sa phrase :
// le point d'affichage passait `e.message` nu au toast. Aucun texte neuf ici,
// seulement le BRANCHEMENT qui manquait. Un motif inconnu du catalogue retombe
// sur lui-même (repli identité de `tt`), donc rien ne se perd.
export function abschlussFehlerText(e) {
  const roh = e && e.message ? e.message : String(e == null ? "" : e);
  return tt(roh);
}

// ============================================================
//  16.10.2026 · BUGS-947 S089-2 — UNE HEURE DE TROP DANS LE NEGATIF.
//
//  L'écart du mois (« lohn.netMin » du Schnappschuss) s'écrivait, à l'écran,
//  `Math.floor(min / 60)` d'un côté et `Math.abs(min) % 60` de l'autre.
//  `Math.floor(-30 / 60)` vaut -1 : une demi-heure en moins se lisait donc
//  « -1:30 », une heure et demie en moins, et -90 min se lisait « -2:30 ».
//  C'est le chiffre qui est juste au-dessus du bouton qui ferme le mois.
//
//  Le signe se pose à part, la grandeur se divise : le négatif devient le
//  miroir exact du positif. La règle vit en logique pure et non dans le JSX —
//  un format d'heures est une règle, et l'écran n'est pas un endroit où un
//  banc peut l'épingler.
// ============================================================
export function stundenText(min) {
  const m = Number(min) || 0, a = Math.abs(m);
  return `${m < 0 ? "-" : ""}${Math.floor(a / 60)}:${String(a % 60).padStart(2, "0")}`;
}

// ============================================================
//  04.11.2026 · AUD-D16-G5-002 (Business-Audit) — UN MOIS SE FERME APRÈS SON
//  DERNIER JOUR.
//
//  Wortlaut (156) : « LA CLÔTURE SUIT LE MOIS CALENDAIRE. Le Monatsabschluss
//  se fait par KALENDERMONAT — du 1er au dernier jour du mois civil. »
//  Mesuré au staging : octobre fermé le 08.10, septembre le 04.10 (erzwungen),
//  et « 🔒 Trotzdem schließen » offert le 04.11 pour novembre. Un mois fermé
//  avant sa fin reçoit ensuite ses Schichten : octobre est passé de
//  9.897,60 € (photo) à 35.203,92 € (AUD-D16-G5-001). `heute` = AAAA-MM-JJ
//  (Berlin). Un mois illisible rend `false` : la porte n'invente pas de date.
// ============================================================
export function monatLaeuftNoch(monat, heute) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(monat == null ? "" : monat).trim());
  if (!m || +m[2] < 1 || +m[2] > 12) return false;
  const h = String(heute || "").slice(0, 7);
  return /^\d{4}-\d{2}$/.test(h) && h <= m[0];
}

/** Le premier jour où `monat` peut se fermer (AAAA-MM-01 du mois suivant). */
export function abschliessbarAb(monat) {
  const m = /^(\d{4})-(\d{2})$/.exec(String(monat == null ? "" : monat).trim());
  if (!m) return null;
  const j = +m[1] + (+m[2] === 12 ? 1 : 0); const mo = +m[2] === 12 ? 1 : +m[2] + 1;
  return `${j}-${String(mo).padStart(2, "0")}-01`;
}

// ============================================================
//  13.11.2026 · FAUTE-A2-partiels-21 — LE MOIS SE FERMAIT SUR DES
//  CONSTATS OUVERTS. L'en-tête de l'Ampel (durchfuehrung/abschluss.js l.8)
//  promet « un point ROUGE empêche la clôture » ; la clôture ne lisait pas
//  les constats de Durchführung. Interrupteur
//  read_from["abschluss.durchfuehrung_pflicht"] = "an"
//  (docs/schalter/abschluss-durchfuehrung-pflicht.md), lu par l'appelant
//  (LohnBereich) et passé en `konstatPflicht`. Absent = AUS : les points
//  d'avant, mot pour mot. Le compte vient de `konstatOffenImMonat`, la même
//  porte que le Prüfassistent.
// ============================================================
export const KONSTAT_PFLICHT_SCHALTER = "abschluss.durchfuehrung_pflicht";
