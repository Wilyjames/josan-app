// ============================================================
//  UPDATE 5 · 29.09.2026 — PRÉPARER LES LNW FWD ET INFRAGO DEPUIS LA DISPO.
//  (Concept du 28.09, clause 219 du Wortlaut, phase C, update 5 ; relevé
//  mesuré `docs/UPDATES-13/D6-D11-lnw-matrices.md`, pièces D6 à D11.)
//
//  CE QUE CE FICHIER PRODUIT — ET CE QU'IL NE PRODUIT PAS.
//
//  Il produit une VORBEREITUNG : un brouillon destiné à être imprimé, porté
//  sur la voie, complété à la main et signé. Le concept le dit sans détour :
//  « Le document est une Vorbereitung pour signature, pas un LN accepté ni un
//  constat d'heures. » Aucune fonction d'ici ne coche, ne signe, ne date une
//  validation, ne remplit une case que la maison ne sait pas remplir.
//
//  ============================================================
//  DEUX IMPRIMÉS, DEUX MISES EN PAGE, JAMAIS L'UNE POUR L'AUTRE.
//
//  Le relevé §2 est catégorique : « Rien de la mise en page InfraGO ne
//  s'applique ici, et rien de la mise en page FWD ne s'applique à InfraGO. »
//  Et la différence n'est pas cosmétique, elle est de NATURE :
//   · Le FWD s'appelle `Tagesnachweis/-Protokoll Personal`. Son en-tête porte
//     UN `Datum` au singulier : c'est un justificatif de JOURNÉE. Une feuille
//     couvre un jour, dix lignes, et chaque LIGNE porte la signature du
//     salarié.
//   · L'InfraGO s'appelle `Leistungsnachweis`, porte `Monat` et `Jahr`, et une
//     date par LIGNE : c'est un justificatif de PÉRIODE. Douze lignes par
//     feuille sur le gabarit fourni.
//  `lnwGabarit` refuse tout type qui n'est pas l'un des deux, plutôt que de
//  rendre « le plus proche ».
//
//  ============================================================
//  LES CINQ CHOSES QUE CE FICHIER REFUSE D'INVENTER.
//
//  ① UNE LETTRE DE FONCTION. Sept codes JOSAN sur treize n'ont pas de
//     correspondance SÛRE sur le FWD. Un code sans correspondance laisse la
//     case BLANCHE, entre dans « zu ergänzen » en PFLICHT, et bloque donc
//     l'envoi par la porte de C1 (`uebergangPruefen` refuse `gesendet` tant
//     qu'une obligation reste ouverte). Il ne se rabat jamais sur « la ligne
//     la plus proche » — et `300 SAS → O` reste interdit côté FWD, y compris
//     contre un réglage d'écran (`lib/kunden.js#ROLLEN_VERBOTEN`).
//  ② UNE HEURE. `istEinsatz` (`lib/lohn.js`) est l'autorité unique : le réel
//     ne remplace le prévu QUE si `state:ist` porte `st === "ok"` avec des
//     bornes exploitables. Sinon la ligne sort marquée `geplant`, et
//     `lnwDarfZumKunden` répond NON — « un brouillon marqué `geplant` ne se
//     transmet pas au client » (relevé §4). Au Sakra, si : c'est justement lui
//     qui va constater.
//  ③ UNE CONSOMMATION DE MATÉRIEL. `bewegungBuchen` ne connaît que `ausgabe`
//     et `rueckgabe` ; il n'existe AUCUN type `verbrauch` (relevé §6.3). Une
//     sortie de stock n'est pas une consommation : les colonnes matériel des
//     deux imprimés restent donc BLANCHES, et le matériel seulement planifié
//     va dans un encart `geplant` nommé comme tel.
//  ④ UNE JOURNÉE TOMBÉE CONVERTIE EN HEURES. `lib/kunden.js#ausfallEntscheidung`
//     décide si la ligne figure ; ses heures restent vides dans tous les cas.
//  ⑤ UNE SIGNATURE. La colonne `Unterschrift Mitarbeiter` du FWD et les deux
//     blocs `Sachlich richtig` de l'InfraGO sortent VIDES, toujours.
//
//  ============================================================
//  DEUX ÉCRITURES CHOISIES, ET DITES (relevé, « ce qui reste à trancher »).
//
//  · Le jour du FWD s'écrit `SO. 22` — abréviation, point, quantième. Le
//    relevé mesure deux écritures dans les pièces (`So` nu sur le manuscrit,
//    `MO. 09` dans les classeurs) et demande d'en retenir UNE. La plus riche
//    est retenue : elle ne perd pas le quantième, et les deux moitiés se
//    déduisent de la même date réelle — aucune valeur n'est fabriquée.
//  · Le nom s'écrit en CAPITALES (`in Druckbuchstaben`, exigence imprimée) et
//    dans l'ORDRE où JOSAN le porte. `e.name` est une chaîne unique
//    (`lib/woche.js`), la fiche Mitarbeiter ne sépare pas nom et prénom : les
//    réordonner en « Nom, Prénom » serait deviner lequel est lequel. L'ordre
//    reste donc à trancher, et il figure au rapport.
//
//  CE FICHIER EST PUR : aucune I/O, aucun `new Date()`. C'est l'écran qui
//  appelle la porte `lib/dokument/ablage.js`.
// ============================================================
import { DAYS_S, isoDay, isoWeek, revDate } from "./dates.js";
import { parseHM } from "./format.js";
import { istEinsatz, pauseMinFor } from "./lohn.js";
import { funktionsCode } from "./funktionen.js";
import { ZU_ERGAENZEN_TEXT, zuErgaenzenEintrag } from "./dokument/objekt.js";
import {
  LNW_FWD, LNW_INFRAGO, istMusterTyp,
  PERIODE_STANDARD, PERIODE_ISO_WOCHE, PERIODE_HALBMONAT,
  periodizitaetFuer, rollenCodeFuer, ausfallEntscheidung, refusKunde,
  AUSFALL_REGULAER, AUSFALL_ART_LABEL, PERIODIZITAETEN,
} from "./kunden.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** La marque que la maison pose quand elle a REGARDÉ et qu'il n'y a rien.
 *  Distincte de « zu ergänzen », qui dit qu'elle NE SAIT PAS — le moteur PDF
 *  de C1 emploie déjà les deux mots pour la même distinction. */
export const NICHTS_ZU_MELDEN = "—";

/** Dix rangs imprimés sur le gabarit FWD comme sur l'exemple manuscrit
 *  (relevé §2.4, vérifié sur les deux pièces). */
export const FWD_ZEILEN_PRO_BLATT = 10;

/** Douze rangs numérotés sur `Vorlage LNW _Infrago-Josan_leer.xls`, lignes 26
 *  à 37 de la feuille `SiLei` (relevé §1.5). L'exemple `Lohr am Main_13.09`
 *  en porte QUINZE : le gabarit fourni ne peut pas produire l'exemple fourni.
 *  Douze est donc PROVISOIRE (clause 223) et l'écran l'affiche comme tel. */
export const INFRAGO_ZEILEN_PRO_BLATT = 12;

export const INFRAGO_ZEILEN_HINWEIS =
  "Vorläufig zwölf Zeilen je Blatt: die Vorlage zeigt zwölf, das vorliegende Beispiel fünfzehn. Die maßgebliche Fassung ist noch von der Musterverantwortung zu bestätigen.";

export const INFRAGO_BUERO_HINWEIS =
  "Spalten SVS, NK, ÜZ, NZ, SZ, FZ: *** Im Büro auszufüllen!!! *** — nicht vom Sakra. LE: Leistungseinheit = NK + ÜZ.";

export const MATERIAL_HINWEIS =
  "Die Materialspalten bleiben leer: das Haus kennt heute nur Ausgabe und Rückgabe, keinen bestätigten Verbrauch. Eine Lagerausgabe ist kein Nachweis.";

export const GEPLANT_HINWEIS =
  "Zeiten mit der Marke „geplant“ stammen aus dem Plan, nicht aus einer freigegebenen Ist-Zeit. Ein so markierter Entwurf geht nicht an den Auftraggeber.";

export const LNW_REFUS = {
  kein_muster: "Für diesen LNW-Typ hinterlegt das Haus kein Muster",
  keine_tage: "Kein Zeitraum — ohne Datum gibt es keine Zeile",
  keine_zeilen: "Für diesen Zeitraum gibt es keine Einsätze",
  kein_empfaenger: "Kein Sakra und keine benannte Verantwortung — bitte Empfänger wählen",
  nicht_zum_auftraggeber: "Dieser Entwurf trägt geplante Zeiten und geht nicht an den Auftraggeber",
};

const refusLnw = (code, extra) => ({ code, text: LNW_REFUS[code] || LNW_REFUS.kein_muster, ...(extra || {}) });

// ------------------------------------------------------------
//  DATES. Rien ici ne lit l'horloge : tout part des chaînes `YYYY-MM-DD`.
// ------------------------------------------------------------
const alsDatum = (x) => revDate(x);
const tagePlus = (d, n) => { const t = new Date(d); t.setDate(t.getDate() + n); t.setHours(0, 0, 0, 0); return t; };
const spanneTage = (a, b) => Math.round((tagePlus(b, 0) - tagePlus(a, 0)) / 86400000) + 1;

/** L'année ISO d'une date : celle du JEUDI de sa semaine. Sans cette règle, le
 *  31.12 tombe dans la semaine 1 de l'année suivante et l'étiquette ment. */
function isoJahr(d) {
  const t = tagePlus(d, 0);
  t.setDate(t.getDate() + 3 - ((t.getDay() + 6) % 7));
  return t.getFullYear();
}

/** `TT.MM.JJJJ` — l'écriture allemande d'une pièce contractuelle. Fixe, et pas
 *  celle de la locale : un justificatif signé ne change pas de format parce que
 *  son lecteur a mis l'application en polonais. */
export function datumDeutsch(x) {
  const d = alsDatum(x);
  if (!d) return "";
  const p = (n) => String(n).padStart(2, "0");
  return `${p(d.getDate())}.${p(d.getMonth() + 1)}.${d.getFullYear()}`;
}

/** `MO` … `SO`, la légende du pied des deux imprimés. */
export const tagKuerzel = (x) => {
  const d = alsDatum(x);
  return d ? DAYS_S[(d.getDay() + 6) % 7].toUpperCase() : "";
};

/** `SO. 22` — l'écriture retenue pour la colonne `Tag Datum / Abkürz.`. */
export const fwdTagSchreibweise = (x) => {
  const d = alsDatum(x);
  if (!d) return "";
  return `${tagKuerzel(d)}. ${String(d.getDate()).padStart(2, "0")}`;
};

// ------------------------------------------------------------
//  ① LA PÉRIODISATION.
//
//  La règle de la maison, mot pour mot : « mission de 1 à 7 jours calendaires
//  = un brouillon couvrant exactement les jours de la mission, même si trois
//  jours traversent une limite de KW ; mission plus longue = un LN par semaine
//  ISO, première et dernière semaines partielles ». Une périodicité réglée
//  chez le Kunde prend la main — et ne touche à aucun dossier déjà signé,
//  parce que ce fichier ne réécrit rien : il compose des BROUILLONS NEUFS.
// ------------------------------------------------------------
/**
 *  Rend `[{ von, bis, art, kw, isoJahr, label, tage }]`, dates en `YYYY-MM-DD`.
 *  `art` nomme la découpe, pour que l'écran dise POURQUOI il y a quatre LN et
 *  pas un seul.
 */
export function lnwPerioden({ von, bis, periodizitaet = PERIODE_STANDARD } = {}) {
  const a = alsDatum(von), b = alsDatum(bis);
  if (!a || !b) return [];
  const anfang = tagePlus(a < b ? a : b, 0);
  const ende = tagePlus(a < b ? b : a, 0);
  const tage = spanneTage(anfang, ende);
  const art = PERIODIZITAETEN.includes(periodizitaet) ? periodizitaet : PERIODE_STANDARD;

  const stueck = (v, s, wie) => ({
    von: isoDay(v), bis: isoDay(s), art: wie, tage: spanneTage(v, s),
    kw: isoWeek(v), isoJahr: isoJahr(v),
    label: wie === "einsatz"
      ? `${datumDeutsch(v)} – ${datumDeutsch(s)}`
      : `KW ${isoWeek(v)}/${isoJahr(v)} · ${datumDeutsch(v)} – ${datumDeutsch(s)}`,
  });

  if (art === PERIODE_STANDARD && tage <= 7) {
    // Exactement les jours de la mission, même à cheval sur deux KW.
    return [stueck(anfang, ende, "einsatz")];
  }
  if (art === PERIODE_STANDARD || art === PERIODE_ISO_WOCHE) {
    const out = [];
    let cur = anfang;
    while (cur <= ende) {
      // Le dimanche de la semaine ISO de `cur` : lundi = 0 … dimanche = 6.
      const bisWoche = tagePlus(cur, 6 - ((cur.getDay() + 6) % 7));
      const stop = bisWoche < ende ? bisWoche : ende;
      out.push(stueck(cur, stop, "iso_woche"));
      cur = tagePlus(stop, 1);
    }
    return out;
  }
  if (art === PERIODE_HALBMONAT) {
    const out = [];
    let cur = anfang;
    while (cur <= ende) {
      const letzter = new Date(cur.getFullYear(), cur.getMonth() + 1, 0);
      const grenze = cur.getDate() <= 15 ? new Date(cur.getFullYear(), cur.getMonth(), 15) : letzter;
      const stop = grenze < ende ? grenze : ende;
      out.push(stueck(cur, tagePlus(stop, 0), "halbmonat"));
      cur = tagePlus(stop, 1);
    }
    return out;
  }
  const out = [];
  let cur = anfang;
  while (cur <= ende) {
    const letzter = new Date(cur.getFullYear(), cur.getMonth() + 1, 0);
    const stop = letzter < ende ? letzter : ende;
    out.push(stueck(cur, tagePlus(stop, 0), "monat"));
    cur = tagePlus(stop, 1);
  }
  return out;
}

// ------------------------------------------------------------
//  ② LA MATRICE COMMUNE — une ligne de personnel, des deux côtés.
// ------------------------------------------------------------
/** Les minutes BRUTES d'une plage, minuit compris. Même geste que
 *  `netMinutes` (`lib/lohn.js` l.728) et `spanneMinuten`
 *  (`modules/durchfuehrung/differenz.js`) — sans quoi `21:00 → 09:45` vaudrait
 *  moins onze heures. Ici on ne retranche PAS la pause : c'est elle qu'on
 *  cherche, et `netMinutes` l'a déjà déduite. */
export function bruttoMinuten(von, bis) {
  const a = parseHM(von), b = parseHM(bis);
  if (a == null || b == null) return 0;
  let d = b - a;
  if (d === 0) return 0;
  if (d < 0) d += 1440;
  return d;
}

/** La date de FIN réelle d'un service : le lendemain quand il passe minuit.
 *  Elle ne s'écrit sur AUCUN des deux imprimés — les deux exemples mesurés
 *  gardent une ligne unique datée du jour de DÉBUT (relevé §5.1) — mais
 *  l'écran la montre, et le banc la vérifie. */
export function endeDatum(datum, von, bis) {
  const d = alsDatum(datum);
  if (!d) return null;
  const a = parseHM(von), b = parseHM(bis);
  if (a == null || b == null) return isoDay(d);
  return isoDay(b <= a ? tagePlus(d, 1) : d);
}

/**
 *  UNE LIGNE DE PERSONNEL, avec tout ce que la maison sait et rien d'autre.
 *
 *  Rend `{ zeile, offen, blockiert }` :
 *   · `zeile` porte les valeurs et leurs marques (`geplant`, `ausfall`) ;
 *   · `offen` est la liste « zu ergänzen » que cette ligne ajoute au document ;
 *   · `blockiert` dit que la feuille ne peut pas partir tant que c'est là.
 */
export function lnwZeile(einsatz, { kunde, ist = null, personalnummern = null } = {}) {
  const e = einsatz || {};
  const datum = txt(e.datum);
  const offen = [];
  const istRec = ist && typeof ist === "object" ? ist[e.id] : undefined;
  const { e: eff, ist: istTranche } = istEinsatz(e, istRec);

  // — les heures —
  const aus = ausfallEntscheidung(kunde, e.status);
  const leereZeiten = aus.zeiten === "leer";
  const hatZeiten = !!(eff.von && eff.bis);
  const brutto = hatZeiten ? bruttoMinuten(eff.von, eff.bis) : 0;
  const von = leereZeiten || !hatZeiten ? null : eff.von;
  const bis = leereZeiten || !hatZeiten ? null : eff.bis;
  const pause = leereZeiten || !brutto ? null : String(pauseMinFor(brutto));
  const geplant = !leereZeiten && hatZeiten && !istTranche;

  if (!leereZeiten && !hatZeiten) {
    offen.push(zuErgaenzenEintrag({
      feld: `zeit_${e.id}`, label: `Arbeitszeit — ${txt(e.name)}, ${datumDeutsch(datum)}`,
      pflicht: true, grund: "Weder eine freigegebene Ist-Zeit noch eine geplante Uhrzeit vorhanden.",
    }));
  }

  // — la fonction, et le blocage qui en découle —
  const r1 = rollenCodeFuer(kunde, e.funktion);
  const zweit = txt(e.zweitfunktion);
  const r2 = zweit ? rollenCodeFuer(kunde, zweit) : null;
  const beide = zweit ? [r1, r2] : [r1];
  const codeFehlt = beide.some((r) => !r.bekannt);
  const taetigkeit = codeFehlt ? null : beide.map((r) => r.code).join("/");
  if (codeFehlt) {
    for (const r of beide) {
      if (r.bekannt) continue;
      const js = r.josanCode || funktionsCode(r === r1 ? e.funktion : zweit) || "?";
      offen.push(zuErgaenzenEintrag({
        feld: `funktion_${js}`,
        label: `Funktionscode ${js} → ${txt(kunde && kunde.lnwTyp)}`,
        pflicht: true,
        grund: (r.refus && (r.refus.grund || r.refus.text)) || "Keine anerkannte Zuordnung.",
      }));
    }
  }

  // — la personne —
  const name = txt(e.name);
  const pnrTabelle = personalnummern && typeof personalnummern === "object" ? personalnummern : null;
  const personalnr = pnrTabelle ? txt(pnrTabelle[name]) || null : null;
  if (!personalnr) {
    offen.push(zuErgaenzenEintrag({
      feld: `personalnr_${name}`, label: `Personalnummer — ${name}`, pflicht: false,
      grund: pnrTabelle ? "In der Mitarbeiterakte ist keine Personalnummer hinterlegt."
        : "Die Mitarbeiterakten wurden nicht gelesen.",
    }));
  }

  if (aus.blockiert) {
    offen.push(zuErgaenzenEintrag({
      feld: `ausfall_${e.id}`, label: `Ausfallschicht — ${name}, ${datumDeutsch(datum)}`,
      pflicht: true, grund: aus.grund,
    }));
  }

  const bemerkung = [
    geplant ? "geplant" : "",
    AUSFALL_ART_LABEL[aus.art] || "",
  ].filter(Boolean).join(" · ");

  return {
    blockiert: aus.blockiert || codeFehlt || (!leereZeiten && !hatZeiten),
    offen,
    zeile: {
      id: txt(e.id), sid: txt(e.sid) || null, datum,
      tag: tagKuerzel(datum), tagFwd: fwdTagSchreibweise(datum),
      datumLang: datumDeutsch(datum),
      endeDatum: von && bis ? endeDatum(datum, von, bis) : null,
      name: name ? name.toUpperCase() : null,
      personalnr, taetigkeit,
      funktionJosan: [txt(e.funktion), zweit].filter(Boolean).join(" / ") || null,
      kandidat: beide.map((r) => r.kandidat).filter(Boolean).join("/") || null,
      von, bis, pause,
      geplant, ausfall: aus.art !== AUSFALL_REGULAER ? aus.art : null,
      aufnehmen: aus.aufnehmen,
      bemerkungen: bemerkung || NICHTS_ZU_MELDEN,
      // La colonne d'attestation du salarié. `null` : le PDF imprime « zu
      // ergänzen », ce qui est exactement vrai — et jamais un paraphe.
      unterschrift: null,
    },
  };
}

/**
 *  TOUTES LES LIGNES D'UNE PÉRIODE, triées par date puis par nom. Une personne
 *  sur trois jours occupe trois lignes : c'est la règle des DEUX imprimés
 *  (relevé §1.6 et §5.2), et c'est ce qui fait qu'un chantier de vingt
 *  salariés sur trois jours produit soixante lignes.
 */
export function lnwZeilen(einsaetze, opt = {}) {
  const alle = Array.isArray(einsaetze) ? einsaetze : [];
  const offen = [];
  const zeilen = [];
  let blockiert = false;
  const sortiert = alle.slice().sort((a, b) => {
    const d = txt(a && a.datum).localeCompare(txt(b && b.datum));
    return d || txt(a && a.name).localeCompare(txt(b && b.name));
  });
  const gesehen = new Set();
  for (const e of sortiert) {
    const r = lnwZeile(e, opt);
    if (r.blockiert) blockiert = true;
    for (const o of r.offen) {
      // Un même code de fonction manquant ne se répète pas soixante fois : la
      // liste « zu ergänzen » doit se LIRE, pas se subir.
      if (gesehen.has(o.feld)) continue;
      gesehen.add(o.feld);
      offen.push(o);
    }
    if (r.zeile.aufnehmen) zeilen.push(r.zeile);
  }
  return { zeilen, offen, blockiert };
}

/** Le verrou du relevé §4 : un brouillon marqué `geplant` ne va pas au client.
 *  Au Sakra, si — c'est lui qui constatera. La porte est NOMMÉE pour que
 *  l'écran dise pourquoi il refuse au lieu d'éteindre un bouton. */
export function lnwDarfZumKunden(zeilen) {
  const liste = Array.isArray(zeilen) ? zeilen : [];
  const geplant = liste.filter((z) => z && z.geplant);
  if (geplant.length) {
    return { ok: false, grund: GEPLANT_HINWEIS, betroffen: geplant.length };
  }
  return { ok: true, grund: "", betroffen: 0 };
}

// ------------------------------------------------------------
//  ③ LES DEUX GABARITS. Des DONNÉES, lues par `lib/dokument/pdf.js`.
//
//  Les poids des colonnes ne sont pas décoratifs : `messeDokumentPdf` compare
//  le plus long mot INSÉCABLE de chaque cellule à la largeur qu'il reçoit, et
//  liste les débordements. Un libellé du formulaire qui se casse en deux sur
//  le papier (`Einschalt-` / `stellen`) est donc écrit ici AVEC sa coupure :
//  c'est le Wortlaut de l'imprimé, et c'est aussi ce qui le fait tenir.
// ------------------------------------------------------------
//  LES POIDS SONT MESURÉS, PAS ESTIMÉS. Chacun vaut le plus long mot
//  insécable de sa colonne — libellé en gras 8 pt ou contenu en 8,5 pt, le
//  plus large des deux — plus les 8 pt de gouttière du moteur, puis un peu
//  d'air. La somme des minima vaut 708 pt côté FWD et 732 pt côté InfraGO,
//  pour 766 pt de largeur utile en A4 paysage : c'est serré, et c'est pour
//  cela que `messeDokumentPdf` est jouée AVANT le tracé dans le banc de
//  chaîne. Le premier essai a d'ailleurs rougi sur `Datum` — « 13.09.2026 »
//  voulait 42,2 pt et n'en recevait que 35,1. C'est exactement le n°452, pris
//  cette fois avant que la feuille parte.
const FWD_SPALTEN = [
  { feld: "tagFwd", label: "Tag\nDatum /\nAbkürz.", gewicht: 42 },
  { feld: "name", label: "Mitarbeiter\n(Name, Vorname)\nin Druckbuchstaben", gewicht: 88 },
  { feld: "personalnr", label: "Personal-\nnummer", gewicht: 48 },
  { feld: "taetigkeit", label: "beschäftigt\nals", gewicht: 55 },
  { feld: "von", label: "von\nUhrzeit", gewicht: 38 },
  { feld: "bis", label: "bis\nUhrzeit", gewicht: 38 },
  { feld: "pause", label: "Pause\nStd./Min", gewicht: 42, ausrichtung: "right" },
  { feld: "mfw", label: "Betriebs-\nzeit MFW\nh", gewicht: 48, ausrichtung: "right" },
  { feld: "einschaltstellen", label: "Einschalt-\nstellen\nSt", gewicht: 50, ausrichtung: "right" },
  { feld: "handeinschalter", label: "Handein-\nschalter\nSt", gewicht: 48, ausrichtung: "right" },
  { feld: "baustellenlaenge", label: "Baustellen-\nlänge\nm", gewicht: 55, ausrichtung: "right" },
  { feld: "sh2", label: "Sh2 -\nScheiben\nSt", gewicht: 48, ausrichtung: "right" },
  { feld: "warngeber", label: "Warngeber\nSt", gewicht: 54, ausrichtung: "right" },
  { feld: "bemerkungen", label: "Bemerkungen", gewicht: 66 },
  { feld: "unterschrift", label: "Meine Angaben sind\nvollständig und richtig\nUnterschrift Mitarbeiter", gewicht: 56 },
];

const INFRAGO_SPALTEN = [
  { feld: "nr", label: "Nr", gewicht: 18, ausrichtung: "right" },
  { feld: "name", label: "Name /\nMitarbeiter", gewicht: 80 },
  { feld: "datumLang", label: "Datum", gewicht: 53 },
  { feld: "tag", label: "Tag", gewicht: 23 },
  { feld: "von", label: "von\nStd. / Min.", gewicht: 30 },
  { feld: "bis", label: "bis\nStd. / Min.", gewicht: 30 },
  { feld: "pause", label: "Pause\nMin.", gewicht: 33, ausrichtung: "right" },
  { feld: "taetigkeit", label: "Tätigkeit", gewicht: 42 },
  { feld: "gsmr", label: "GSMR", gewicht: 45, ausrichtung: "right" },
  { feld: "wgh", label: "WGH", gewicht: 45, ausrichtung: "right" },
  { feld: "eg", label: "EG", gewicht: 45, ausrichtung: "right" },
  { feld: "eb", label: "EB", gewicht: 45, ausrichtung: "right" },
  { feld: "sh2", label: "Sh2", gewicht: 45, ausrichtung: "right" },
  { feld: "pkwKm", label: "PKW /\nkm", gewicht: 45, ausrichtung: "right" },
  { feld: "svs", label: "SVS", gewicht: 25, ausrichtung: "right" },
  { feld: "nk", label: "NK", gewicht: 20, ausrichtung: "right" },
  { feld: "uez", label: "ÜZ", gewicht: 20, ausrichtung: "right" },
  { feld: "nz", label: "NZ", gewicht: 20, ausrichtung: "right" },
  { feld: "sz", label: "SZ", gewicht: 19, ausrichtung: "right" },
  { feld: "fz", label: "FZ", gewicht: 19, ausrichtung: "right" },
  { feld: "bemerkungen", label: "Bemerkungen", gewicht: 64 },
];

/** Les champs de gestion répétés sur CHAQUE feuille (relevé §1.2 et §2.2).
 *  Les intitulés sont ceux des imprimés, à la lettre — `Firma  und Name` porte
 *  ses DEUX espaces, parce que c'est le Wortlaut du fichier. */
const FWD_KOPFFELDER = [
  { schluessel: "nr", label: "Tagesnachweis/-Protokoll Personal Nr." },
  { schluessel: "aar", label: "zur AAR Nummer" },
  { schluessel: "sap", label: "zur SAP / IH-Nummer" },
  { schluessel: "bahnstelle", label: "Bahnstelle" },
  { schluessel: "rahmenkostenstelle", label: "Rahmenkostenstelle" },
  { schluessel: "buendel", label: "Bündelmaßnahme zu:" },
  { schluessel: "baumassnahme", label: "Baumaßnahme" },
  { schluessel: "monatJahr", label: "Monat / Jahr der Ausführung" },
  { schluessel: "interneNr", label: "interne Nr. / Objektnr." },
  { schluessel: "ortStrecke", label: "Ort / Strecke, km" },
  { schluessel: "datum", label: "Datum" },
  { schluessel: "auftragnehmer", label: "Auftragnehmer / Beauftragter des Auftragnehmers" },
];

const INFRAGO_KOPFFELDER = [
  { schluessel: "lnNr", label: "Leistungsnachweis - Nr.:" },
  { schluessel: "monat", label: "Monat" },
  { schluessel: "jahr", label: "Jahr" },
  { schluessel: "objektNr", label: "Objekt-Nr.:" },
  { schluessel: "auftraggeber", label: "Auftraggeber:" },
  { schluessel: "projekt", label: "Projekt:" },
  { schluessel: "einsatzort", label: "Einsatzort:" },
  { schluessel: "projektNr", label: "Projekt-Nr.:" },
];

/** Les zones de signature : dessinées, VIDES, toujours. */
const FWD_UNTERSCHRIFTEN = [
  { label: "Auftraggeber · sachl. richtig — OE, Datum" },
  { label: "Name in Druckbuchstaben" },
  { label: "Unterschrift, Funktion" },
  { label: "Firmenintern geprüft; sachlich richtig — Datum, Unterschrift Vorgesetzter" },
];

const INFRAGO_UNTERSCHRIFTEN = [
  { label: "Sachlich richtig durch SAKRA — Datum, Unterschrift" },
  { label: "Firma  und Name des SAKRA in Blockschrift" },
  { label: "Sachlich richtig durch Auftraggeber — Datum, Unterschrift" },
  { label: "Firma  und Name des Auftraggebers in Blockschrift" },
];

export const LNW_SPALTEN = { [LNW_FWD]: FWD_SPALTEN, [LNW_INFRAGO]: INFRAGO_SPALTEN };
export const LNW_KOPFFELDER = { [LNW_FWD]: FWD_KOPFFELDER, [LNW_INFRAGO]: INFRAGO_KOPFFELDER };
export const LNW_ZEILEN_PRO_BLATT = { [LNW_FWD]: FWD_ZEILEN_PRO_BLATT, [LNW_INFRAGO]: INFRAGO_ZEILEN_PRO_BLATT };

/** Le découpage en FEUILLES.
 *  · FWD : une feuille par JOUR (l'en-tête porte UN `Datum`), dix lignes par
 *    feuille, feuilles supplémentaires au-delà.
 *  · InfraGO : douze lignes par feuille, sur toute la période. */
export function lnwBlaetter(typ, zeilen) {
  const liste = Array.isArray(zeilen) ? zeilen : [];
  const max = LNW_ZEILEN_PRO_BLATT[txt(typ)] || liste.length || 1;
  const out = [];
  if (txt(typ) === LNW_FWD) {
    const tage = [...new Set(liste.map((z) => z.datum))].sort();
    for (const t of tage) {
      const desTages = liste.filter((z) => z.datum === t);
      for (let i = 0; i < desTages.length; i += max) {
        out.push({ datum: t, zeilen: desTages.slice(i, i + max) });
      }
    }
    // Une période sans une seule ligne garde UNE feuille : le brouillon existe
    // et dit ce qui manque, au lieu de rendre un gabarit sans sections que
    // personne ne saurait lire.
    return out.length ? out : [{ datum: null, zeilen: [] }];
  }
  for (let i = 0; i < liste.length; i += max) {
    out.push({ datum: null, zeilen: liste.slice(i, i + max) });
  }
  return out.length ? out : [{ datum: null, zeilen: [] }];
}

// ------------------------------------------------------------
//  ④ LA COMPOSITION D'UN BROUILLON.
// ------------------------------------------------------------
const monatJahr = (periode) => {
  const a = alsDatum(periode.von), b = alsDatum(periode.bis);
  if (!a || !b) return { monat: null, jahr: null, gespalten: false };
  const gespalten = a.getFullYear() !== b.getFullYear() || a.getMonth() !== b.getMonth();
  if (gespalten) return { monat: null, jahr: null, gespalten: true };
  return { monat: String(a.getMonth() + 1).padStart(2, "0"), jahr: String(a.getFullYear()), gespalten: false };
};

/** Le matériel PLANIFIÉ, en encart nommé — jamais dans les colonnes comptées.
 *  `null` (on n'a pas regardé) et `[]` (on a regardé, il n'y a rien) restent
 *  deux choses différentes jusque dans le PDF. */
function materialEncart(material) {
  if (material == null) return null;
  if (!Array.isArray(material)) return null;
  return material.map((m) => ({
    artikel: txt(m && m.name) || null,
    menge: m && m.menge != null && txt(m.menge) !== "" ? txt(m.menge) : null,
    einheit: txt(m && m.einheit) || NICHTS_ZU_MELDEN,
    boxen: m && m.boxen != null && txt(m.boxen) !== "" ? txt(m.boxen) : NICHTS_ZU_MELDEN,
    lage: "geplant",
  }));
}

/**
 *  LE GABARIT D'UNE PÉRIODE — construit à partir des feuilles réellement
 *  nécessaires. Le gabarit est une DONNÉE (C1) : le nombre de feuilles en fait
 *  donc partie, et chaque feuille porte son en-tête de gestion COMPLET, comme
 *  les exemplaires de carnet qu'elle remplace.
 */
export function lnwGabarit(typ, { blaetter = [], vorlageVersion = null, material = null } = {}) {
  const t = txt(typ);
  if (!istMusterTyp(t)) return { refus: refusKunde("kein_muster", { lnwTyp: t || null }) };
  const istFwd = t === LNW_FWD;
  const kopffelder = LNW_KOPFFELDER[t];
  const spalten = LNW_SPALTEN[t];
  const abschnitte = [];

  blaetter.forEach((bl, i) => {
    const n = i + 1;
    const titel = istFwd && bl.datum
      ? `Blatt ${n} von ${blaetter.length} · ${datumDeutsch(bl.datum)}`
      : `Blatt ${n} von ${blaetter.length}`;
    abschnitte.push({
      art: "felder", titel,
      felder: kopffelder.map((k) => ({ feld: `b${n}_${k.schluessel}`, label: k.label })),
    });
    abschnitte.push({ art: "tabelle", titel: "Arbeitszeit und Personal", tabelle: `blatt${n}`, spalten });
  });

  if (!istFwd) abschnitte.push({ art: "hinweis", text: INFRAGO_BUERO_HINWEIS });
  if (!istFwd) abschnitte.push({ art: "hinweis", text: INFRAGO_ZEILEN_HINWEIS });
  abschnitte.push({ art: "hinweis", text: MATERIAL_HINWEIS });
  if (material != null) {
    abschnitte.push({
      art: "tabelle", titel: "Material — geplant, nicht bestätigt", tabelle: "material_geplant",
      spalten: [
        { feld: "artikel", label: "Artikel", gewicht: 4 },
        { feld: "menge", label: "Menge", gewicht: 1, ausrichtung: "right" },
        { feld: "einheit", label: "Einheit", gewicht: 1 },
        { feld: "boxen", label: "Box", gewicht: 1, ausrichtung: "right" },
        { feld: "lage", label: "Lage", gewicht: 1 },
      ],
    });
  }

  return {
    gabarit: {
      id: istFwd ? "LNW-FWD" : "LNW-INFRAGO",
      version: txt(vorlageVersion) || "ohne Musterversion",
      titel: istFwd ? "Tagesnachweis/-Protokoll Personal" : "Leistungsnachweis",
      untertitel: "Vorbereitung zur Unterschrift — kein angenommener Leistungsnachweis",
      quelle: istFwd
        ? "DB Fahrwegdienste GmbH · FB B1-02-01"
        : "Vorlage LNW InfraGO / Josan · Blatt SiLei",
      // Les deux imprimés relevés sont des A4 PAYSAGE (842 × 595 pt).
      querformat: true,
      kopf: [
        { feld: "auftraggeber", label: "Auftraggeber" },
        { feld: "baustelle", label: "Baustelle" },
        { feld: "zeitraum", label: "Zeitraum" },
        { feld: "anr", label: "A-Nr." },
      ],
      abschnitte,
      unterschriften: istFwd ? FWD_UNTERSCHRIFTEN : INFRAGO_UNTERSCHRIFTEN,
    },
  };
}

const schicht = (wert, s) => (wert == null || wert === "" ? null : { wert, schicht: s });

/**
 *  LE BROUILLON D'UNE PÉRIODE : ce qu'il faut passer à
 *  `dokumentAblage.entwurfAnlegen`, et le gabarit qui l'imprime.
 *
 *  Chaque valeur connue entre AVEC sa couche F2 (`plan` pour ce qui vient du
 *  Wochenplan, `befund` pour une Ist-Zeit tranchée). Une valeur sans couche ne
 *  vaut pas preuve, et `feldSetzen` refuserait une couche inconnue.
 */
export function lnwEntwurf({
  kunde, periode, einsaetze, ist = null, personalnummern = null, material = null,
  akte = null, baustelleKey = null, kopf = {},
} = {}) {
  const typ = txt(kunde && kunde.lnwTyp);
  if (!istMusterTyp(typ)) return { refus: refusKunde("kein_muster", { lnwTyp: typ || null }) };
  if (!periode || !periode.von || !periode.bis) return { refus: refusLnw("keine_tage") };

  const { zeilen, offen, blockiert } = lnwZeilen(einsaetze, { kunde, ist, personalnummern });
  const blaetter = lnwBlaetter(typ, zeilen);
  const g = lnwGabarit(typ, { blaetter, vorlageVersion: kunde && kunde.vorlageVersion, material });
  if (g.refus) return g;

  const istFwd = typ === LNW_FWD;
  const mj = monatJahr(periode);
  const zeitraumText = `${datumDeutsch(periode.von)} – ${datumDeutsch(periode.bis)}`;
  const felder = {};
  const tabellen = {};
  const zuErgaenzen = offen.slice();
  const merke = (feld, label, grund, pflicht = false) =>
    zuErgaenzen.push(zuErgaenzenEintrag({ feld, label, pflicht, grund }));

  // --- l'identité du document, une fois ---
  const setze = (name, wert, s) => { const v = schicht(wert, s); if (v) felder[name] = v; };
  setze("auftraggeber", txt(kopf.auftraggeber) || txt(kunde.name), "plan");
  setze("baustelle", txt(kopf.baustelle), "plan");
  setze("zeitraum", zeitraumText, "plan");
  setze("anr", txt(kopf.anr), "plan");
  if (!txt(kopf.baustelle)) merke("baustelle", "Baustelle", "Im Plan trägt der Tag keinen Titel.");
  if (!txt(kopf.anr)) merke("anr", "A-Nr.", "Im Plan ist keine A-Nummer eingetragen.");

  // --- l'en-tête de gestion, répété sur chaque feuille ---
  blaetter.forEach((bl, i) => {
    const n = i + 1;
    const p = (s) => `b${n}_${s}`;
    tabellen[`blatt${n}`] = bl.zeilen.map((z, k) => zeileFuerTabelle(typ, z, k + 1));

    if (istFwd) {
      setze(p("sap"), txt(kopf.sap), "plan");
      setze(p("baumassnahme"), [txt(kopf.massnahme), txt(kopf.anr)].filter(Boolean).join(" ") || null, "plan");
      setze(p("monatJahr"), bl.datum ? monatJahrKompakt(bl.datum) : null, "plan");
      setze(p("ortStrecke"), ortStrecke(kopf), "plan");
      setze(p("datum"), bl.datum ? datumDeutsch(bl.datum) : null, "plan");
      setze(p("auftragnehmer"), "Josan GmbH", "plan");
      if (!txt(kopf.sap)) merke(p("sap"), `Blatt ${n} · zur SAP / IH-Nummer`, "Im Plan ist keine SAP-Nr. (FWD) eingetragen.");
      merke(p("nr"), `Blatt ${n} · Tagesnachweis/-Protokoll Personal Nr.`, "Diese Nummer stammt aus dem FWD-Block, nicht aus dem Haus.");
      merke(p("aar"), `Blatt ${n} · zur AAR Nummer`, "Beide gemessenen Muster lassen das Feld leer und schreiben die A-Nummer in die Baumaßnahme — die Zuordnung ist nicht belegt.");
      merke(p("bahnstelle"), `Blatt ${n} · Bahnstelle`, "Im Haus gibt es dieses Feld nicht.");
      merke(p("rahmenkostenstelle"), `Blatt ${n} · Rahmenkostenstelle`, "Im Haus gibt es dieses Feld nicht.");
      merke(p("buendel"), `Blatt ${n} · Bündelmaßnahme zu:`, "Im Haus gibt es dieses Feld nicht; Share-ID ist nur ein ungeprüfter Kandidat.");
      merke(p("interneNr"), `Blatt ${n} · interne Nr. / Objektnr.`, "Im Haus gibt es dieses Feld nicht.");
      if (!strekeBekannt(kopf)) merke(p("ortStrecke") + "_strecke", `Blatt ${n} · Strecke und km`, "Im Haus ist nur die Adresse modelliert, weder Streckennummer noch Kilometer.");
      return;
    }
    setze(p("monat"), mj.monat, "plan");
    setze(p("jahr"), mj.jahr, "plan");
    setze(p("auftraggeber"), txt(kopf.auftraggeber) || txt(kunde.name), "plan");
    setze(p("projekt"), txt(kopf.anr), "plan");
    setze(p("einsatzort"), txt(kopf.baustelle), "plan");
    setze(p("projektNr"), txt(kopf.pnr), "plan");
    merke(p("lnNr"), `Blatt ${n} · Leistungsnachweis - Nr.:`, "Das Haus führt keine Leistungsnachweis-Nummer; die Rechnungsnummer ist etwas anderes.");
    merke(p("objektNr"), `Blatt ${n} · Objekt-Nr.:`, "Weder Projekt-Nr. noch A-Nr. noch SAP gehören in dieses Feld.");
    if (!txt(kopf.pnr)) merke(p("projektNr"), `Blatt ${n} · Projekt-Nr.:`, "Im Plan ist keine Projekt-Nr. eingetragen.");
    if (mj.gespalten) {
      merke(p("monat"), `Blatt ${n} · Monat und Jahr`,
        "Der Zeitraum liegt in zwei Kalendermonaten; der Vordruck hat nur ein Monatsfeld. Die Zeilen tragen das volle Datum.");
    }
  });

  if (material != null) tabellen.material_geplant = materialEncart(material);

  return {
    gabarit: g.gabarit,
    blockiert,
    zeilen,
    blaetter: blaetter.length,
    zumKunden: lnwDarfZumKunden(zeilen),
    entwurf: {
      vorlage: g.gabarit.id,
      vorlageVersion: g.gabarit.version,
      akte: akte || null,
      baustelle: baustelleKey || null,
      sids: [...new Set(zeilen.map((z) => z.sid).filter(Boolean))],
      zeitraum: { von: periode.von, bis: periode.bis, art: periode.art, label: periode.label },
      felder, tabellen, zuErgaenzen,
    },
  };
}

const strekeBekannt = (kopf) => !!(txt(kopf && kopf.strecke) || txt(kopf && kopf.km));
const ortStrecke = (kopf) => {
  const teile = [txt(kopf && kopf.ort), txt(kopf && kopf.strecke), txt(kopf && kopf.km)].filter(Boolean);
  return teile.length ? teile.join(" / ") : null;
};
const monatJahrKompakt = (datum) => {
  const d = alsDatum(datum);
  return d ? `${String(d.getMonth() + 1).padStart(2, "0")}${d.getFullYear()}` : null;
};

/** Une ligne de la matrice traduite dans les colonnes de SON imprimé, et de
 *  lui seul. Les colonnes sans source restent `null` : le PDF y imprime
 *  « zu ergänzen », ce qui est la vérité — pas un zéro, pas un tiret. */
function zeileFuerTabelle(typ, z, nr) {
  if (txt(typ) === LNW_FWD) {
    return {
      tagFwd: z.tagFwd, name: z.name, personalnr: z.personalnr, taetigkeit: z.taetigkeit,
      von: z.von, bis: z.bis, pause: z.pause,
      // Six colonnes techniques : aucune source dans le Haus (relevé §6.2).
      mfw: null, einschaltstellen: null, handeinschalter: null,
      baustellenlaenge: null, sh2: null, warngeber: null,
      bemerkungen: z.bemerkungen, unterschrift: z.unterschrift,
    };
  }
  return {
    nr: String(nr), name: z.name, datumLang: z.datumLang, tag: z.tag,
    von: z.von, bis: z.bis, pause: z.pause, taetigkeit: z.taetigkeit,
    // Six colonnes matériel : pas de consommation confirmée dans le Haus.
    gsmr: null, wgh: null, eg: null, eb: null, sh2: null, pkwKm: null,
    // Zone bureau : ce n'est PAS au Sakra de la remplir — la maison a regardé,
    // il n'y a rien à mettre, et elle le dit avec sa marque, pas avec un vide
    // qui ressemblerait à un oubli.
    svs: NICHTS_ZU_MELDEN, nk: NICHTS_ZU_MELDEN, uez: NICHTS_ZU_MELDEN,
    nz: NICHTS_ZU_MELDEN, sz: NICHTS_ZU_MELDEN, fz: NICHTS_ZU_MELDEN,
    bemerkungen: z.bemerkungen,
  };
}

// ------------------------------------------------------------
//  ⑤ LA PORTE UNIQUE : d'une mission à ses brouillons.
// ------------------------------------------------------------
/**
 *  `lnwVorbereiten` — l'API que l'écran appelle, et que C5 câblera.
 *
 *  Rend `{ vorbereitungen, perioden, refus }`. Aucune écriture : chaque
 *  `vorbereitungen[i].entwurf` se passe tel quel à
 *  `dokumentAblage.entwurfAnlegen`, qui est la seule porte d'écriture.
 */
export function lnwVorbereiten({
  kunde, einsaetze, ist = null, personalnummern = null, material = null,
  akte = null, baustelleKey = null, kopf = {}, von = null, bis = null,
} = {}) {
  const typ = txt(kunde && kunde.lnwTyp);
  if (!istMusterTyp(typ)) return { vorbereitungen: [], perioden: [], refus: refusKunde("kein_muster", { lnwTyp: typ || null }) };
  const alle = Array.isArray(einsaetze) ? einsaetze : [];
  const tage = [...new Set(alle.map((e) => txt(e && e.datum)).filter(Boolean))].sort();
  const a = txt(von) || tage[0];
  const b = txt(bis) || tage[tage.length - 1];
  if (!a || !b) return { vorbereitungen: [], perioden: [], refus: refusLnw("keine_tage") };

  const per = periodizitaetFuer(kunde);
  const perioden = lnwPerioden({ von: a, bis: b, periodizitaet: per.wert });
  const vorbereitungen = [];
  for (const p of perioden) {
    const drin = alle.filter((e) => {
      const d = txt(e && e.datum);
      return d && d >= p.von && d <= p.bis;
    });
    if (!drin.length) continue;
    const r = lnwEntwurf({ kunde, periode: p, einsaetze: drin, ist, personalnummern, material, akte, baustelleKey, kopf });
    if (r.refus) return { vorbereitungen: [], perioden, refus: r.refus };
    vorbereitungen.push({ periode: p, ...r });
  }
  return { vorbereitungen, perioden, periodizitaet: per, refus: null };
}

/**
 *  À QUI LA PRÉPARATION PART — et le refus quand personne n'est désigné.
 *
 *  Le concept : « absence du Sakra = aucune transmission silencieuse ». La
 *  doctrine du LN-Management (§114 du Wortlaut) fait, elle, tomber un LN
 *  manquant sur TOUTE l'équipe quand la Schicht n'a pas de Sakra — c'est bon
 *  pour une relance, c'est faux pour un justificatif à faire signer : la
 *  feuille partirait à cinq personnes dont aucune n'a mandat de la signer.
 *  Ici, donc, un seul destinataire nommé, ou un refus qui demande à choisir.
 *
 *  Rend `{ ziele, quelle, refus }`. `quelle` vaut `"sakra"` ou `"benannt"` —
 *  l'écran montre laquelle, pour que personne ne croie que l'application a
 *  choisi à sa place.
 */
export function lnwEmpfaenger({ sakra = "", verantwortlich = "" } = {}) {
  const benannt = txt(verantwortlich);
  if (benannt) return { ziele: [benannt], quelle: "benannt", refus: null };
  const s = txt(sakra);
  if (s) return { ziele: [s], quelle: "sakra", refus: null };
  return { ziele: [], quelle: null, refus: refusLnw("kein_empfaenger") };
}

export { ZU_ERGAENZEN_TEXT };
