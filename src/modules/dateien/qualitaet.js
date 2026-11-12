// ============================================================
//  DOKUMENTE — Konzept Optimierung 08.08 §12.1/§12.2, logique PURE.
//    Doublons : hash, montant, date, référence, fournisseur, OCR
//    Qualité   : illisible, page manquante, signature absente, OCR
//                incertain, orientation, incomplet
//    §12.2     : Vollständigkeit par Baustelle
//
//  Un doublon détecté par le seul hash ne trouve que les copies exactes.
//  Or la même facture arrive photographiée deux fois, scannée puis
//  renvoyée par mail : jamais le même octet, toujours le même argent.
//  D'où deux niveaux : « identique » (le hash) et « très probablement le
//  même document » (l'identité économique).
// ============================================================
import { clean, euro } from "../../lib/format.js";
// n°252 — « QUEL JOUR SOMMES-NOUS ? » NE SE DEMANDE PAS À UTC (lib/dates.js) :
// `isoDay` est l'AUTORITÉ du jour en heure locale. Ce module la lit au lieu de
// recalculer le sien — c'est ainsi qu'une trentaine de sites avaient dérivé.
import { isoDay } from "../../lib/dates.js";

const norm = (s) => clean(s).toLowerCase().replace(/\s+/g, " ");
// Le jour d'une date, en heure LOCALE. `toISOString()` rendait le jour UTC :
// entre 00:00 et 02:00 en Allemagne, c'est encore la VEILLE.
//   · un objet Date         → `isoDay`, heure locale (n°252)
//   · « 2027-08-10 »        → tel quel : un JOUR n'est pas un instant, le
//     reparser le décalerait d'un fuseau (lib/dates.js, 11.08)
//   · « 2027-08-09T22:00Z » → le jour LOCAL de cet instant
//   · illisible             → les 10 premiers caractères, comme avant : une
//     date qu'on n'arrive pas à lire ne fait rien disparaître en silence.
//
// 03.09.2026, R21 A11/A12 — SUITE de la réparation du 02.09 : `heute` lisait
// déjà l'heure locale, mais `datum` et `gueltigBis` restaient sur la coupe
// brute des 10 premiers caractères, c'est-à-dire le jour UTC. Or le Datencenter
// livre des HORODATAGES : `dok()` (datencenter/logic.js l.112-123) passe tout
// `datum` par `toISOString()`, et un LN sans `ts` naît de `dayDate()` à minuit
// LOCAL — soit « 2027-08-09T22:00:00.000Z » pour le mardi 10.08 (CEST).
// MESURÉ sur `dubletten` : ce LN du mardi était rangé au jour « 2027-08-09 »,
// donc (a) JAMAIS rapproché de sa propre copie horodatée le 10.08 en journée,
// et (b) rapproché À TORT du LN du lundi 09.08 — même nom, même chantier,
// « même jour ». Comparer un jour local à un jour UTC, c'est le défaut n°252
// lui-même : les deux moitiés de la comparaison se lisent maintenant pareil.
const tagLokal = (d) => {
  if (d instanceof Date) return isoDay(d);
  const s = String(d == null ? "" : d).trim();
  if (!s) return "";
  if (/^\d{4}-\d{2}-\d{2}[T ]/.test(s)) {              // un INSTANT : jour local
    const x = new Date(s);
    return isNaN(x.getTime()) ? s.slice(0, 10) : isoDay(x);
  }
  return s.slice(0, 10);                                // un JOUR : tel quel
};
const R2 = (x) => Math.round((+x || 0) * 100) / 100;

// ---------- §12.1 les doublons ----------
export const DUBLETTE_SICHER = "identisch";
export const DUBLETTE_WAHRSCHEINLICH = "sehr wahrscheinlich";

/**
 * `dateien` : [{ id, name, hash?, betragCt?, datum?, referenz?,
 *                lieferant?, ocrText? }]
 * Rend les GROUPES de doublons — jamais une décision : le module ne
 * supprime rien, il rapproche.
 */
export function dubletten(dateien = []) {
  const liste = (dateien || []).filter(Boolean);
  const gruppen = new Map();
  const merken = (schluessel, art, grund, d) => {
    const k = art + "|" + schluessel;
    if (!gruppen.has(k)) gruppen.set(k, { art, grund, dateien: [] });
    gruppen.get(k).dateien.push(d);
  };

  // 03.09.2026 — REJEU DES RÉFUTÉS (R21, ordre de le propriétaire : « tout ce qui a
  // été mis en faux positif doit être REJOUÉ et RE-ÉVALUÉ »). Le verdict du
  // 02.09 (« le hash n'empêche rien, le niveau ② n'est pas alimenté ») était
  // rendu à la LECTURE. Rejoué par la porte réelle — le `map` de
  // DokumentPruefung.jsx, qui passe `hash: d.dateiId || ""` — l'état dénoncé SE
  // PRODUIT : la même facture photographiée puis scannée porte DEUX dateiId,
  // donc deux empreintes ; chacune ouvrait son propre groupe ① de taille 1 et
  // le `else if` interdisait au couple d'atteindre le niveau ④ (même nom, même
  // dossier, même jour) — le seul que la porte alimente. Deux dépôts du même
  // document n'étaient jamais signalés, et le contrôle ne pouvait pas voir le
  // double paiement.
  //   RÈGLE POSÉE : l'empreinte n'EXCLUT plus, elle AJOUTE. Un fichier entre
  // dans tous les rapprochements qu'il peut nourrir — le certain (①) ET, à
  // côté, le probable qu'il alimente. Les niveaux ②③④ gardent entre eux leur
  // ordre de préférence (identité économique avant repli sur le nom) : c'est
  // la hiérarchie, pas l'exclusion, qui portait le sens.
  //   CE QUI EST PRÉSERVÉ : la décision du 02.09 (« deux empreintes connues et
  // différentes = deux FICHIERS ») reste vraie — le groupe rendu est
  // « sehr wahrscheinlich », jamais « identisch » : le module rapproche, il ne
  // tranche pas, et rien n'est supprimé. Et un couple déjà certain n'est pas
  // annoncé deux fois (voir le filtre `schonSicher` plus bas).
  for (const d of liste) {
    // ① le même octet : aucun doute
    if (clean(d.hash)) merken(clean(d.hash), DUBLETTE_SICHER, "identische Datei (Prüfsumme)", d);
    // ② la même identité économique : fournisseur + référence
    if (clean(d.lieferant) && clean(d.referenz))
      merken(`${norm(d.lieferant)}#${norm(d.referenz)}`, DUBLETTE_WAHRSCHEINLICH,
        "gleicher Lieferant und gleiche Belegnummer", d);
    // ③ à défaut de référence : fournisseur + montant + date
    //   (03.09.2026, R21 A11 — « gleicher Tag » est le jour LOCAL, cf. `tagLokal`)
    else if (clean(d.lieferant) && +d.betragCt > 0 && tagLokal(d.datum))
      merken(`${norm(d.lieferant)}#${d.betragCt}#${tagLokal(d.datum)}`, DUBLETTE_WAHRSCHEINLICH,
        "gleicher Lieferant, gleicher Betrag, gleicher Tag", d);
    // ④ un document sans fournisseur ni montant — le cas ordinaire du
    //   Datencenter : le même nom, sur le même dossier, le même jour.
    //   (03.09.2026, R21 A11 — c'est ICI que le LN horodaté dérivait d'un jour.)
    else if (clean(d.name) && clean(d.referenz) && tagLokal(d.datum))
      merken(`${norm(d.name)}#${norm(d.referenz)}#${tagLokal(d.datum)}`, DUBLETTE_WAHRSCHEINLICH,
        "gleicher Name, gleiche Zuordnung, gleicher Tag", d);
  }

  const echte = [...gruppen.values()].filter((g) => g.dateien.length > 1);
  // 03.09.2026 (R21, suite du rejeu) — UN COUPLE N'EST ANNONCÉ QU'UNE FOIS.
  // Depuis que ① n'exclut plus, deux copies du MÊME octet portant aussi le même
  // nom, le même dossier et le même jour ouvriraient deux groupes : le certain
  // et le probable. Le contrôle verrait deux alertes pour un seul fait. On ne
  // garde donc un groupe « probable » que s'il apporte quelque chose que le
  // certain ne dit pas déjà — c'est-à-dire s'il n'est pas entièrement contenu
  // dans un groupe « identisch ». Le certain gagne toujours : il en dit plus.
  const sichereMengen = echte.filter((g) => g.art === DUBLETTE_SICHER)
    .map((g) => new Set(g.dateien.map((d) => d && d.id)));
  const schonSicher = (g) => g.art !== DUBLETTE_SICHER
    && sichereMengen.some((s) => g.dateien.every((d) => s.has(d && d.id)));
  return echte
    .filter((g) => !schonSicher(g))
    .map((g) => ({ ...g, anzahl: g.dateien.length,
      betragCt: +((g.dateien[0] || {}).betragCt) || 0,
      text: `${g.dateien.length}× ${clean(g.dateien[0].name) || "Dokument"}`
        + (+g.dateien[0].betragCt ? ` (${euro(R2(g.dateien[0].betragCt / 100))})` : "")
        + ` — ${g.grund}` }))
    // le certain d'abord, puis le plus gros montant
    .sort((a, b) => (a.art === DUBLETTE_SICHER ? -1 : 1) - (b.art === DUBLETTE_SICHER ? -1 : 1)
      || b.betragCt - a.betragCt);
}

// ---------- §12.1 la qualité ----------
export const QUALITAET_MAENGEL = ["unlesbar", "seite_fehlt", "unterschrift_fehlt",
  "ocr_unsicher", "gedreht", "unvollstaendig"];
export const MANGEL_WORT = {
  unlesbar: "unlesbar", seite_fehlt: "Seite fehlt", unterschrift_fehlt: "Unterschrift fehlt",
  ocr_unsicher: "Texterkennung unsicher", gedreht: "gedreht", unvollstaendig: "unvollständig",
};
export const QUALITAET_REGELN_STANDARD = {
  ocrMindestSicherheit: 0.75,  // en dessous, le texte lu ne se croit pas
  mindestSeiten: 1,
};
export const qualitaetRegelnMitStandard = (r) => ({ ...QUALITAET_REGELN_STANDARD, ...(r || {}) });

/**
 * `datei` : { seiten?, seitenErwartet?, ocrSicherheit?, ocrText?,
 *             unterschriftNoetig?, unterschriftGefunden?, drehung?,
 *             lesbar? }
 * Ce qui n'est pas mesuré n'est pas reproché : sans indice de qualité,
 * le document est simplement « nicht geprüft ».
 */
export function qualitaet(datei = {}, regeln = null) {
  const R = qualitaetRegelnMitStandard(regeln);
  const d = datei || {};
  const maengel = [];
  const M = (art, text) => maengel.push({ art, wort: MANGEL_WORT[art], text });

  if (d.lesbar === false) M("unlesbar", "die Datei lässt sich nicht lesen");
  // « Le document de ZÉRO page (ou de compte négatif) est déclaré in Ordnung »
  // (02.09.2026, agents). Les DEUX branches exigeaient `+d.seiten > 0` : le
  // bord zéro n'entrait donc dans aucune, et un PDF tronqué (lesbar, mais 0
  // page sur 3 attendues) sortait « gut / in Ordnung » — le §12.2 le comptait
  // ensuite « vorhanden ». Un compte de pages MESURÉ est un fait, même quand
  // il vaut 0 ou qu'un import erroné le rend négatif ; seul un `seiten` ABSENT
  // reste « non mesuré » (« ce qui n'est pas mesuré n'est pas reproché »).
  const seitenGemessen = d.seiten != null && d.seiten !== "" && Number.isFinite(+d.seiten);
  if (+d.seitenErwartet > 0 && seitenGemessen && +d.seiten < +d.seitenErwartet)
    M("seite_fehlt", `${+d.seiten} von ${d.seitenErwartet} Seiten`);
  else if (seitenGemessen && +d.seiten < R.mindestSeiten)
    M("unvollstaendig", "zu wenige Seiten");
  if (d.unterschriftNoetig && d.unterschriftGefunden === false)
    M("unterschrift_fehlt", "auf dem Dokument ist keine Unterschrift zu finden");
  // 16.10.2026 · BUGS-947 S101-7 — DEUX MESURES QUI MENTAIENT.
  //
  // ① La confiance OCR : `"" != null` est vrai et `+"" === 0`, donc une
  //    mesure ABSENTE (champ vide) etait rapportee « nur 0 % sicher ». Une
  //    mesure qu'on n'a pas n'est pas une mesure mauvaise.
  // ② La rotation : `Math.abs(360) >= 45` est vrai. Une page DROITE, dont le
  //    PDF note la rotation 360 (ou -360), etait declaree de travers. Ce qui
  //    compte est l'ecart au droit le plus court, 0..180 : 360 -> 0, 350 ->
  //    10, 90 -> 90, 270 -> 90.
  const ocrZahl = clean(d.ocrSicherheit) === "" ? null : Number(d.ocrSicherheit); const ocrSicher = Number.isFinite(ocrZahl) ? ocrZahl : null;   // MOD-DATEIEN 3 : « abc » ou un blanc ne sont pas une mesure non plus
  if (ocrSicher != null && Number.isFinite(ocrSicher) && ocrSicher < R.ocrMindestSicherheit)
    M("ocr_unsicher", `Texterkennung nur ${Math.round(ocrSicher * 100)} % sicher — Werte von Hand prüfen`);
  const drehRoh = ((Number(d.drehung) % 360) + 360) % 360;
  const dreh = Number.isFinite(drehRoh) ? Math.min(drehRoh, 360 - drehRoh) : 0;
  if (dreh >= 45) M("gedreht", `um ${Math.round(dreh)}° gedreht`);

  // Un compte de pages de 0 est une MESURE, pas une absence de mesure — sinon
  // le document tronqué retomberait dans « nicht geprüft », l'autre façon de
  // ne rien reprocher (même défaut, 02.09.2026).
  // S101-7 : une chaine vide n'est pas une mesure — ni pour la confiance OCR
  // ni pour la rotation. Un document dont ces deux champs sont vides et dont
  // rien d'autre n'a ete mesure reste « nicht geprueft », au lieu d'etre
  // declare mesure a 0 %.
  const geprueft = d.lesbar != null || seitenGemessen || ocrSicher != null
    || d.unterschriftNoetig != null || (clean(d.drehung) !== "" && Number.isFinite(Number(d.drehung)));
  return {
    maengel, geprueft,
    brauchbar: maengel.every((m) => m.art === "gedreht" || m.art === "ocr_unsicher"),
    stufe: !geprueft ? "ungeprueft"
      : !maengel.length ? "gut"
        : maengel.some((m) => m.art === "unlesbar" || m.art === "seite_fehlt") ? "schlecht" : "brauchbar",
    text: !geprueft ? "nicht geprüft"
      : maengel.length ? maengel.map((m) => m.wort).join(", ") : "in Ordnung",
  };
}

// ---------- §12.2 la complétude par Baustelle ----------
export const VOLLSTAENDIG_ZUSTAND = ["vorhanden", "fehlt", "abgelaufen", "abgelehnt", "pruefung"];
export const ZUSTAND_WORT = { vorhanden: "Vorhanden", fehlt: "Fehlt", abgelaufen: "Abgelaufen",
  abgelehnt: "Abgelehnt", pruefung: "In Prüfung" };

/**
 * §12.2 — « Vollständigkeit par Baustelle ». Pour chaque type de document
 * attendu, son état. Ce qui manque se voit d'abord ; ce qui est là ne
 * demande rien.
 *  erwartet : [{ typ, bisDatum? }]
 *  vorhanden: [{ typ, status?, gueltigBis? }]
 */
export function vollstaendigkeit({ baustelle, erwartet = [], vorhanden = [],
  heute = new Date() } = {}) {
  // « La validité d'un document se demande à UTC — la règle n°252 déjà payée
  // est enfreinte » (02.09.2026, agents). MESURÉ : Postfach ouvert le mardi
  // 02.03.27 à 00:30 heure de Berlin, Sicherheitsplan gueltigBis 01.03.27 —
  // `toISOString()` rendait "2027-03-01", la veille, donc « vorhanden », quote
  // 100 %, « vollständig » : l'écran §12.2 déclarait le chantier en règle avec
  // un plan de sécurité périmé. À 12:00 le même jour, il était « abgelaufen ».
  const h = tagLokal(heute);
  const zeilen = (erwartet || []).map((e) => {
    const treffer = (vorhanden || []).filter((v) => v && norm(v.typ) === norm(e.typ));
    if (!treffer.length) return { typ: e.typ, zustand: "fehlt" };
    // l'état le plus favorable gagne : un document refusé puis remplacé
    // n'est pas un document refusé.
    const rang = { vorhanden: 0, pruefung: 1, abgelaufen: 2, abgelehnt: 3 };
    const zustaende = treffer.map((v) => {
      if (clean(v.status) === "abgelehnt") return "abgelehnt";
      if (clean(v.status) === "pruefung") return "pruefung";
      // 03.09.2026, R21 A12 — `h` lisait le jour LOCAL depuis le 02.09, mais la
      // date du document restait coupée à 10 caractères : un `gueltigBis`
      // HORODATÉ (restauration de backup, import — la famille déjà payée en
      // R16 A12, anschlaege/logic.js `gueltigBisTag`) rendait le jour UTC, et un
      // objet Date rendait « Mon Mar 0 », plus grand que tout jour ISO, donc
      // JAMAIS échu. Les deux côtés lisent maintenant la même autorité.
      if (tagLokal(v.gueltigBis) && tagLokal(v.gueltigBis) < h) return "abgelaufen";
      return "vorhanden";
    }).sort((a, b) => rang[a] - rang[b]);
    return { typ: e.typ, zustand: zustaende[0] };
  }).map((z) => ({ ...z, wort: ZUSTAND_WORT[z.zustand] }));

  const zaehler = Object.fromEntries(VOLLSTAENDIG_ZUSTAND.map((z) => [z, 0]));
  for (const z of zeilen) zaehler[z.zustand] += 1;
  const offen = zeilen.filter((z) => z.zustand !== "vorhanden");
  return {
    baustelle: clean(baustelle), zeilen, ...zaehler,
    vollstaendig: offen.length === 0,
    quote: zeilen.length ? Math.round((zaehler.vorhanden / zeilen.length) * 100) : 100,
    // ce qui manque en premier — c'est la seule partie qu'on va traiter
    offen: offen.sort((a, b) => VOLLSTAENDIG_ZUSTAND.indexOf(a.zustand) - VOLLSTAENDIG_ZUSTAND.indexOf(b.zustand)),
    text: offen.length
      ? `${zaehler.vorhanden}/${zeilen.length} — offen: ${offen.map((z) => `${z.typ} (${z.wort})`).join(", ")}`
      : `${zeilen.length}/${zeilen.length} vollständig`,
  };
}
