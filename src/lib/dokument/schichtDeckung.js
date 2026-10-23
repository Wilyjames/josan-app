// ============================================================
//  K2 · 01.10.2026, LA COUVERTURE D'UNE PÉRIODE : UN LN PAR SCHICHT.
//  (Concept Datencenter v3 §8 et §9 ; mission K2, livrable ③ ; les cas du
//  §13 : pièce reçue tard, LN qui traverse deux KW, source indisponible,
//  retrait d'un Zeiger, recherche sous droits restreints.)
//
//  CE FICHIER NE JUGE PAS UN LN. Le Leistungsnachweis-Postfach de la clause
//  266 (`modules/ln/postfach.js`, `deckung`) est l'AUTORITÉ de la couverture
//  des LN : il lit les attentes confirmées, les dossiers papier et digitaux,
//  les Zeiger PROBANTS du registre (une proposition n'y compte pas), les
//  exceptions motivées et les chevauchements. Le registre des obligations S1
//  reprend déjà son état sans le refaire ; ce fichier fait de même. Un
//  quatrième juge des LN aurait divergé des trois autres au premier correctif
// , exactement le défaut que le banc `k2-ein-richter-nicht-drei` a mesuré
//  sur les pièces du personnel.
//
//  CE QU'IL AJOUTE, ET SEULEMENT CELA :
//   · les HUIT résultats du §8, partie par partie (une partie = une Schicht,
//     avec son `sid` et son jour), et une synthèse qui NOMME les Schichten et
//     les jours encore ouverts au lieu d'un pourcentage ;
//   · la SECONDE question du §9 (`bekanntAm`) : un LN reçu après l'instant
//     de la décision justifie la période, il ne prouve pas que la maison le
//     possédait alors, il est écarté et NOMMÉ ; un LN dont la réception est
//     inconnue rend la partie « non évaluée » ;
//   · les DROITS : un lecteur qui ne voit pas les LN n'obtient pas « fehlt »,
//     il obtient « non évalué », parce qu'une absence d'accès ne prouve pas
//     une absence de pièce ;
//   · la lecture partielle : une source qui n'a pas répondu, un plan non lu,
//     des dossiers non lus rendent « non évalué » en se nommant.
//
//  Logique pure : aucune I/O, aucune horloge, aucun React.
// ============================================================
import { deckung as postfachDeckung, ERWARTUNG_STAND, KONTROLLE_ABGELEHNT } from "../../modules/ln/postfach.js";
import { normZeiger } from "./register.js";
import { DECKUNG, DECKUNG_SATZ, normAnforderung } from "./deckung.js";
import { regelVon } from "../entscheidungen.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** L'exigence par défaut : celle du catalogue (`ln.je_schicht`), avec
 *  l'autorité que la file nomme pour `ln_fehlt`. Son blocage n'est décidé par
 *  personne : elle ne bloque donc pas, et le résultat le dit. */
const lnAnforderung = () => {
  const r = regelVon("ln_fehlt");
  return normAnforderung({ code: "ln.je_schicht", typ: "ln", kategorie: "ln",
    quelle: "src/modules/ln/postfach.js#attentenAusPlan", autoritaet: r && r.besitzer ? r.besitzer : null });
};

/** La traduction d'un état du Postfach dans les huit résultats. Écrite UNE
 *  fois ; elle suit celle de S1 (`lib/pflichten/deckung.js`, LN_ABBILDUNG),
 *  à une nuance près, lue dans le dossier : un LN dont TOUS les dossiers
 *  couvrants ont été refusés par le LN-Management est « refusé », pas
 *  « contrôle attendu ». */
function teilErgebnis(e, dossierVon) {
  if (e.ausnahme) return { ergebnis: DECKUNG.FEHLT, ausnahme: e.ausnahme,
    fehlend: [{ art: "beleg", text: "Ausnahme genehmigt: der Nachweis fehlt trotzdem" }] };
  if (e.deckende.length > 1) return { ergebnis: DECKUNG.KONFLIKT,
    fehlend: [{ art: "konflikt", text: "Zwei Nachweise beanspruchen dieselbe Leistung" }] };
  // 16.10.2026 · BUGS-947 (L05, cause S159-8 chez L09) — UN REFUS TRANCHE N'EST
  // PAS UNE ABSENCE. Depuis que le Postfach sort les refus de `deckende` et
  // les nomme dans `abgelehnte` (postfach.js), le lecteur doit les lire la :
  // `fehlt` dit « on ne sait pas », `abgelehnt` dit « quelqu'un a decide ».
  // La garde `!e.deckende.length` n'est pas decorative : un refus A COTE d'un
  // Nachweis valable ne doit pas faire dire « refuse » a une prestation couverte.
  if (!e.deckende.length && e.abgelehnte && e.abgelehnte.length) {
    return { ergebnis: DECKUNG.ABGELEHNT, fehlend: [{ art: "annahme", text: "Vom LN-Management abgelehnt" }] };
  }
  switch (e.stand) {
    case ERWARTUNG_STAND.GEDECKT: return { ergebnis: DECKUNG.GEDECKT, fehlend: [] };
    case ERWARTUNG_STAND.PRUEFUNG_ERWARTET: {
      const ds = e.deckende.map((id) => dossierVon.get(id)).filter(Boolean);
      if (ds.length && ds.every((d) => d.kontrolle && d.kontrolle.stand === KONTROLLE_ABGELEHNT)) {
        return { ergebnis: DECKUNG.ABGELEHNT, fehlend: [{ art: "annahme", text: "Vom LN-Management abgelehnt" }] };
      }
      return { ergebnis: DECKUNG.PRUEFUNG, fehlend: [{ art: "annahme", text: "Nachweis vorhanden, die Prüfung durch das LN-Management steht aus" }] };
    }
    case ERWARTUNG_STAND.RUECKLAUF_ERWARTET:
      return { ergebnis: DECKUNG.TEILWEISE, fehlend: [{ art: "unterschrift", text: "Rücklauf mit Unterschrift erwartet" }] };
    case ERWARTUNG_STAND.IN_VORBEREITUNG:
      return { ergebnis: DECKUNG.TEILWEISE, fehlend: [{ art: "unterschrift", text: "Nachweis in Vorbereitung: noch nicht versandt" }] };
    case ERWARTUNG_STAND.LN_FEHLT:
      return { ergebnis: DECKUNG.FEHLT, fehlend: [{ art: "beleg", text: "Kein zulässiger Nachweis in den gelesenen Quellen" }] };
    case ERWARTUNG_STAND.ZU_BESTAETIGEN:
      return { ergebnis: DECKUNG.NICHT_BEWERTET, fehlend: [{ art: "leistung", text: "Leistung nicht bestätigt: ob ein Nachweis geschuldet ist, ist nicht bekannt" }] };
    default:
      return { ergebnis: DECKUNG.NICHT_BEWERTET, fehlend: [{ art: "stand", text: "Unbekannter Stand des Postfachs" }] };
  }
}

const nichtBewertet = (a, fehlend, extra = {}) => ({
  ziel: null, ergebnis: DECKUNG.NICHT_BEWERTET, erklaerung: DECKUNG_SATZ[DECKUNG.NICHT_BEWERTET],
  anteil: null, blockierend: [], nichtBewertet: null, ergebnisse: null, fehlend, anforderung: a, ...extra,
});

/** L'instant de réception d'un dossier, ou `null` quand il n'est pas connu. */
const empfang = (d) => {
  const t = new Date(txt(d && d.empfangAm)).getTime();
  return txt(d && d.empfangAm) && !Number.isNaN(t) ? t : null;
};

/**
 *  LA COUVERTURE DES SCHICHTEN D'UNE PÉRIODE.
 *
 *    schichtDeckung({ erwartungen, dossiers, zeiger, ausnahmen, stand,
 *                     bekanntAm, zugriff, anforderung })
 *
 *  `erwartungen` : `attentenAusPlan(schichten)` du Postfach (`null` = plan non
 *  lu). `dossiers` : `postfachLesen(...).dossiers` (`null` = non lus).
 *  `zeiger` : les Zeiger du registre (`null` = non lus : le Postfach n'ajoute
 *  ni ne retire rien). `stand` : celui du lecteur commun. `zugriff` :
 *  `{ kategorien }`, les catégories que le lecteur a le droit de voir.
 *
 *  Rend la forme de `deckungFuerObjekt` (ergebnis, erklaerung, anteil,
 *  ergebnisse partie par partie), plus `fehlend` (les Schichten et les jours
 *  ouverts, NOMMÉS), `ueberschneidungen` et `zumStichtag`.
 */
export function schichtDeckung({ erwartungen = null, dossiers = null, zeiger = null, ausnahmen = null,
  stand = null, bekanntAm = null, zugriff = null, anforderung = null } = {}) {
  const a = normAnforderung(anforderung) || lnAnforderung();
  // ① LES DROITS : celui qui ne voit pas les LN ne reçoit pas un manque.
  if (zugriff && Array.isArray(zugriff.kategorien) && !zugriff.kategorien.includes(a.kategorie || "ln")) {
    return nichtBewertet(a, [{ art: "zugriff", kategorie: a.kategorie || "ln", text: "Keine Leseberechtigung für diese Nachweise: nicht bewertet" }]);
  }
  // ② LA LECTURE PARTIELLE NE SE JUGE PAS.
  const fq = stand && Array.isArray(stand.fehlendeQuellen) ? stand.fehlendeQuellen : null;
  if (fq == null) return nichtBewertet(a, [{ art: "quellen", text: "Nicht bekannt, ob alle Quellen gelesen wurden" }]);
  if (fq.length) return nichtBewertet(a, fq.map((q) => ({ art: "quelle", quelle: q, text: "Quelle nicht lesbar" })));
  if (!Array.isArray(erwartungen)) return nichtBewertet(a, [{ art: "plan", text: "Plan nicht gelesen" }]);
  if (!Array.isArray(dossiers)) return nichtBewertet(a, [{ art: "eintraege", text: "Nachweise nicht gelesen" }]);

  // ③ CE QUI ÉTAIT CONNU À L'INSTANT DEMANDÉ (§9).
  const grenze = bekanntAm ? new Date(bekanntAm).getTime() : null;
  if (bekanntAm && Number.isNaN(grenze)) return nichtBewertet(a, [{ art: "stichtag", text: "Zeitpunkt unlesbar" }]);
  const bekannt = [], unbekannt = [], spaeter = [];
  for (const d of dossiers) {
    if (!d) continue;
    if (grenze == null) { bekannt.push(d); continue; }
    const t = empfang(d);
    if (t == null) unbekannt.push(d);
    else if (t > grenze) spaeter.push(d);
    else bekannt.push(d);
  }
  //  BUGS-947/S056-2 — UN LIEN FERME APRES LE STICHTAG ETAIT VALABLE CE
  //  JOUR-LA. Le filtre ne retenait que la date de POSE ; le Zeiger gardait
  //  son `geschlossenAm`, et `postfach.deckung` l'ecartait ensuite par
  //  `zeigerOffen`. Un rattachement pose avant le Stichtag et ferme apres
  //  disparaissait donc de la lecture « ce qui etait connu ce jour-la », et la
  //  couverture a cette date sortait SOUS-ESTIMEE. La fermeture posterieure
  //  est donc retiree pour cette lecture-la, et pour elle seule : `mitSpaeter`
  //  continue de voir les Zeiger tels qu'ils sont aujourd'hui.
  const zeigerDamals = zeiger == null ? null : (Array.isArray(zeiger) ? zeiger : []).map(normZeiger).filter(Boolean)
    .filter((z) => grenze == null || !z.gesetztAm || new Date(z.gesetztAm).getTime() <= grenze)
    .map((z) => {
      if (grenze == null || !z.geschlossenAm) return z;
      const zu = new Date(z.geschlossenAm).getTime();
      return Number.isNaN(zu) || zu <= grenze ? z : { ...z, geschlossenAm: null };
    });

  // Le Postfach juge ; on lui demande trois fois quand la date compte : ce
  // qui était connu, ce qui l'aurait été si la réception inconnue avait été
  // à temps, et ce qui est arrivé ensuite (pour le NOMMER, jamais le compter).
  //  BUGS-947/S056-4 — UN LIEN SANS DATE DE POSE N'EST PAS UN LIEN QUI
  //  EXISTAIT. Le filtre laissait passer `!z.gesetztAm` comme s'il avait ete
  //  pose avant le Stichtag. Or la maison traite l'inconnu autrement partout
  //  ailleurs : un dossier dont la reception est inconnue rend
  //  « nicht bewertet » et NE COMPTE PAS comme present. Les deux cas se
  //  jugeaient donc differemment pour une seule et meme ignorance. Les Zeiger
  //  sans date forment donc un groupe « incertain », et une Schicht qu'eux
  //  seuls couvrent sort « nicht bewertet », comme pour un dossier.
  const zeigerSicher = zeigerDamals == null ? null
    : zeigerDamals.filter((z) => grenze == null || z.gesetztAm);
  const zeigerUnklar = zeigerDamals == null ? []
    : zeigerDamals.filter((z) => grenze != null && !z.gesetztAm);

  const jetzt = postfachDeckung(erwartungen, [...bekannt, ...unbekannt], { ausnahmen, zeiger: zeigerDamals });
  const nurBekannt = grenze == null ? jetzt : postfachDeckung(erwartungen, bekannt, { ausnahmen, zeiger: zeigerDamals });
  //  La meme lecture SANS les liens incertains : c'est l'ecart entre les deux
  //  qui dit « on ne sait pas », et rien d'autre.
  const ohneUnklare = grenze == null || !zeigerUnklar.length
    ? nurBekannt : postfachDeckung(erwartungen, bekannt, { ausnahmen, zeiger: zeigerSicher });
  const mitSpaeter = grenze == null ? null : postfachDeckung(erwartungen, [...bekannt, ...unbekannt, ...spaeter], { ausnahmen, zeiger });
  const dossierVon = new Map(dossiers.filter(Boolean).map((d) => [d.id, d]));
  const unbekanntIds = new Set(unbekannt.map((d) => d.id));

  const ergebnisse = nurBekannt.erwartungen.map((e, i) => {
    const mitUnbekannt = jetzt.erwartungen[i];
    let teil = teilErgebnis(e, dossierVon);
    // Un LN dont on ignore la réception aurait couvert : on ne sait pas.
    const nurUnbekannt = mitUnbekannt.deckende.filter((id) => unbekanntIds.has(id));
    if (grenze != null && nurUnbekannt.length && teil.ergebnis !== DECKUNG.GEDECKT) {
      teil = { ergebnis: DECKUNG.NICHT_BEWERTET,
        fehlend: [{ art: "eingang", text: "Eingangsdatum unbekannt: ob der Nachweis damals vorlag, ist nicht bekannt" }] };
    }
    //  BUGS-947/S056-4 — l'ecart cause par un lien sans date de pose.
    if (grenze != null && zeigerUnklar.length && teil.ergebnis !== DECKUNG.NICHT_BEWERTET) {
      const ohne = teilErgebnis(ohneUnklare.erwartungen[i], dossierVon);
      if (ohne.ergebnis !== teil.ergebnis) {
        teil = { ergebnis: DECKUNG.NICHT_BEWERTET,
          fehlend: [{ art: "zeiger", text: "Zuordnung ohne Datum: ob sie zum Stichtag schon bestand, ist nicht bekannt" }] };
      }
    }
    const spaeterDeckend = mitSpaeter
      ? mitSpaeter.erwartungen[i].deckende.filter((id) => spaeter.some((d) => d.id === id)) : [];
    if (spaeterDeckend.length && teil.ergebnis === DECKUNG.FEHLT) {
      teil = { ...teil, fehlend: [{ art: "beleg", text: "Der Nachweis ging erst später ein: er lag zum Stichtag nicht vor" }] };
    }
    return Object.freeze({
      anforderung: a,
      teil: { sid: e.sid, datum: e.datum, baustelleKey: e.baustelleKey || null },
      ergebnis: teil.ergebnis,
      erklaerung: DECKUNG_SATZ[teil.ergebnis],
      belege: e.deckende.map((id) => (dossierVon.get(id) ? txt(dossierVon.get(id).wurzel) || id : id)),
      fehlend: teil.fehlend,
      ausnahme: teil.ausnahme || null,
      gesteErlaubt: !!teil.ausnahme,
      vorgeschlagen: e.vorgeschlagen || [],
      spaeterEingegangen: spaeterDeckend,
      blockierend: false,
    });
  });

  const zaehle = (code) => ergebnisse.filter((r) => r.ergebnis === code).length;
  const gedeckt = zaehle(DECKUNG.GEDECKT);
  let gesamt;
  if (!ergebnisse.length) gesamt = DECKUNG.NICHT_BEWERTET;
  else if (zaehle(DECKUNG.NICHT_BEWERTET)) gesamt = DECKUNG.NICHT_BEWERTET;
  else if (zaehle(DECKUNG.KONFLIKT)) gesamt = DECKUNG.KONFLIKT;
  else if (gedeckt === ergebnisse.length) gesamt = DECKUNG.GEDECKT;
  else if (gedeckt === 0) {
    //  BUGS-947/S056-3 — ZERO COUVERT NE VEUT PAS DIRE « IL MANQUE TOUT ».
    //  Avec plusieurs sortes de resultats (par exemple une Schicht en
    //  `pruefung` et une en `teilweise`), le verdict tombait sur FEHLT, qui
    //  CACHE qu'une preuve existe ou qu'elle est en cours d'examen. L'ordre va
    //  du plus informe au moins informe, et FEHLT ne reste que quand rien de
    //  mieux ne s'applique.
    const arten = [...new Set(ergebnisse.map((r) => r.ergebnis))];
    gesamt = arten.length === 1 ? arten[0]
      : arten.includes(DECKUNG.TEILWEISE) ? DECKUNG.TEILWEISE
        : arten.includes(DECKUNG.PRUEFUNG) ? DECKUNG.PRUEFUNG
          : DECKUNG.FEHLT;
  } else gesamt = DECKUNG.TEILWEISE;

  return {
    ziel: null,
    anforderung: a,
    ergebnis: gesamt,
    erklaerung: ergebnisse.length ? DECKUNG_SATZ[gesamt] : "Keine erwartete Leistung im Zeitraum: nichts zu beurteilen.",
    // Le périmètre du compte, dit avec lui : des Schichten, et combien.
    anteil: { gedeckt, anwendbar: ergebnisse.length, gesamt: ergebnisse.length, einheit: "Schicht" },
    // Le blocage d'un LN n'est décidé par personne (§15 ⑤) : rien ne bloque,
    // et `blockierendEntschieden` le dit au lieu de le taire.
    blockierend: [],
    blockierendEntschieden: false,
    nichtBewertet: zaehle(DECKUNG.NICHT_BEWERTET),
    // CE QUI MANQUE, NOMMÉ : la Schicht, son jour, et ce que dit sa partie.
    fehlend: ergebnisse.filter((r) => r.ergebnis !== DECKUNG.GEDECKT)
      .map((r) => ({ sid: r.teil.sid, datum: r.teil.datum, ergebnis: r.ergebnis,
        text: r.fehlend.length ? r.fehlend[0].text : DECKUNG_SATZ[r.ergebnis] })),
    // Un LN qui couvre plusieurs Schichten (deux KW, deux mois) ne compte
    // qu'une fois parmi les preuves : une seule racine.
    belege: [...new Set(ergebnisse.flatMap((r) => r.belege))],
    ueberschneidungen: nurBekannt.ueberschneidungen,
    zumStichtag: grenze == null ? null : {
      bekanntAm, spaeterEingegangen: spaeter.map((d) => d.id), eingangUnbekannt: unbekannt.map((d) => d.id),
    },
    ergebnisse,
  };
}
