// ============================================================
//  S6 · 01.10.2026 — L'ERFAHRUNGSGEDÄCHTNIS : CE QU'UN ÉCRAN DE PRÉPARATION
//  LIT, ET CE QU'IL EN TIRE.
//  (Concept concret v1, §4 ; concept « entreprise vivante » v1, §11 ;
//   Wortlaut 268 et Wortlaut 274.)
//
//  DEUX MOITIÉS, ET LA SECONDE EST PURE.
//   · `erfahrungsQuellenLesen` va chercher, par leurs portes de LECTURE, les
//     leçons, le Verlauf (vive ET archive) et, pour le LN, les documents et
//     la map `state:ln`. Chaque source qui lève reste `null` : « je n'ai pas
//     pu lire » n'est pas « il n'y a rien ».
//   · `erfahrungFuer` assemble, pour UN écran et UNE situation : les leçons
//     qui réapparaissent (et celles dont la portée n'est pas vérifiable ici),
//     la statistique du LN avec son périmètre, et les expériences qu'on peut
//     citer comme source d'une leçon neuve.
//
//  QUI APPELLE (le déclencheur) : le crochet `useErfahrungsQuellen`
//  (modules/erfahrung/hooks.js), monté par la carte « Erfahrung » des trois
//  écrans de préparation — LNW-Vorbereitung, Unterkunft-Entscheidung,
//  propositions du matériel. Rien d'autre ne lit ces fonctions, et en
//  particulier AUCUNE porte de planification, de paie ou de droits : un banc
//  le vérifie dans la source (`la leçon propose, la porte décide`).
// ============================================================
import { clean, slug } from "../format.js";
import { sGet, frischGelesen } from "../storage.js";
import { verlaufListeGezielt, verlaufArchivGezielt } from "../verlauf.js";   // AUD-D08-421 (04.11.2026) : la fenêtre vive, ciblée comme l'archive
import { kundeEntscheidung } from "../kunden.js";
import { LNW_VORLAGE_ID } from "../lnwVordruck.js";
import { lnWarteschlange } from "../../modules/ln/dossier.js";
import { postfachBaustellen } from "../../modules/dateien/logic.js";
import { parseAnsprechpartner } from "../../modules/ln/management.js";
import { zusatzNormalisieren } from "../woche.js";
import { lehrenFuer, LEHRE_BEREICHE } from "./lehren.js";
import { lehrenRepository } from "./repository.js";
import { faelleAusKlassisch, faelleAusDokumenten, faelleVereinen, statistik } from "./statistik.js";

const txt = (v) => clean(v);
const nurListe = (v) => (Array.isArray(v) ? v.filter(Boolean) : []);
const gleich = (a, b) => { const x = slug(a), y = slug(b); return !!x && x === y; };

/** Combien d'expériences une carte propose au plus comme source. */
export const QUELLEN_MAX = 12;

/** Les codes d'action du Verlauf qu'une préparation d'Unterkunft ou de
 *  matériel peut citer comme expérience. Une liste FERMÉE et lisible : un
 *  filtre « tout ce qui porte la Baustelle » proposerait aussi des écritures
 *  techniques (un index réparé, une cloche retirée) comme leçon de terrain. */
export const QUELLEN_AKTIONEN = Object.freeze({
  unterkunft: Object.freeze([
    "unterkunft_rueckblick_gesetzt", "unterkunft_entscheidung_festgehalten",
    "unterkunft_entscheidung_zurueckgenommen",
  ]),
  material: Object.freeze([
    "material_nicht_erhalten_gemeldet", "ausgabe_fehlgeschlagen", "vorschlag_entschieden",
    "material_verbrauch_erfasst", "ausgabe_storniert",
  ]),
  // A1 SMART (24.12.2026) : ce qui a changé dans le plan de cette Baustelle, jamais une écriture technique.
  plan: Object.freeze([
    "schicht_status_geaendert", "schicht_geaendert", "schicht_entfernt", "aus_schicht_entfernt",
    "tag_deaktiviert", "schicht_geloescht", "personenzeile_geloescht",
  ]),
});

/**
 *  LA LECTURE. Rend `{ lehren, verlauf, dokumente, lnState }` ; chaque champ
 *  vaut `null` quand sa source n'a pas répondu. `mitLn` ajoute les deux
 *  sources du LN-Dossier.
 */
export async function erfahrungsQuellenLesen({ mitLn = false, mitArchiv = true, mitPlan = false } = {}) {   // r363.8 TEMPO-ARCH : `mitArchiv: false` = nur die Fenster-Hälfte, das Archiv erst auf Klick (Ende der Datei)
  let lehren = null, verlauf = null, dokumente = null, lnState = null;
  try { lehren = await lehrenRepository.liste(); }
  catch (e) { console.warn("[erfahrung] Lehren nicht gelesen", e); }
  try {
    const [vive, archiv] = await Promise.all([verlaufListeGezielt(archivBedarf(lehren, mitPlan)), mitArchiv ? verlaufArchivGezielt(archivBedarf(lehren, mitPlan)) : null]);   // AUD-D08-421 (04.11.2026, Lot B) : la fenêtre vive CIBLÉE elle aussi (verlauf_gezielt, une requête) — ses lecteurs n'en prennent que ARCHIV_AKTIONEN et les ids des leçons   // W2 P16 : l'archive CIBLÉE (voir `archivBedarf`)
    verlauf = mitArchiv ? [...nurListe(vive), ...nurListe(archiv)] : nurListe(vive);
  } catch (e) { console.warn("[erfahrung] Verlauf nicht gelesen", e); }
  if (mitLn) {
    try {
      const { koepfeAktiv, dokumenteListeAbfrage } = await import("../dokument/listenLeser.js");   // K4-GPT-PERF-D2 : unter tables die Köpfe (faelleAusDokumenten liest nur Kopf-Felder : vorlage, wurzel, version, entscheidungen, kunde, baustelle, zeitraum)
      dokumente = koepfeAktiv() ? await dokumenteListeAbfrage().queryFn() : await (await import("../dokument/ablage.js")).dokumentAblage.liste();   // kv/dual : wie bisher
    } catch (e) { console.warn("[erfahrung] Dokumente nicht gelesen", e); }
    try {
      const { LN_KEY } = await import("../../modules/ln/repository.js");
      const roh = await sGet(LN_KEY, null);
      // Une clé jamais écrite et LUE se lit « aucun LN » ; une lecture tombée
      // hors ligne (repli) reste un inconnu.
      lnState = roh && typeof roh === "object" ? roh : (roh == null && frischGelesen(LN_KEY) ? {} : null);
    } catch (e) { console.warn("[erfahrung] LN nicht gelesen", e); }
  }
  return mitArchiv ? { lehren, verlauf, dokumente, lnState } : { lehren, verlauf, dokumente, lnState, archiv: ARCHIV_NICHT_GELADEN };   // r363.8 TEMPO-ARCH (R71 B1) : ein AUFZÄHLBARES Feld des Ergebnisses — es überlebt das structural sharing von react-query
}

// 26.10.2026 · W2 P16 — CE QUE LA CARTE LIT DE L'ARCHIVE, et rien d'autre.
// Elle lisait l'archive ENTIÈRE (≈ 33 Mo logiques). Or ses lecteurs n'en
// prennent que des codes d'action FERMÉS (`QUELLEN_AKTIONEN`, `ln_abgelehnt`
// de faelleAusKlassisch, `ausgangsdokument_korrektur_angefordert` de
// faelleAusDokumenten) et les ids que citent les leçons (`quelleAufloesen`).
// La fenêtre vive reste lue entière ; l'archive, ciblée sur ces jetons.
// Un code ajouté à l'un de ces lecteurs DOIT l'être ici — un banc le tient.
export const ARCHIV_AKTIONEN = Object.freeze([
  ...QUELLEN_AKTIONEN.unterkunft, ...QUELLEN_AKTIONEN.material,
  "ln_abgelehnt", "ausgangsdokument_korrektur_angefordert",
]);
/** `mitPlan` (A1 SMART) : les gestes du plan en plus, SEULEMENT pour la carte du Wochenplan ; ils sont nombreux, les autres cartes ne les lisent pas. */
export function archivBedarf(lehren, mitPlan = false) {
  const ids = [];
  for (const l of nurListe(lehren)) for (const id of nurListe(l && l.quelle && l.quelle.verlaufIds)) ids.push(txt(id));
  return { aktionen: [...(mitPlan ? QUELLEN_AKTIONEN.plan : ARCHIV_AKTIONEN)], ids: ids.filter(Boolean) };
}

/** Le modèle de LN réglé chez un Kunde, par la règle de la maison
 *  (`kundeEntscheidung`, lib/kunden.js) — `null` s'il ne l'est pas. */
export function modellFuerKunde(stammdaten, kunde) {
  if (!txt(kunde)) return null;
  try {
    const e = kundeEntscheidung(stammdaten, kunde);
    return e && e.geregelt && !e.refus && e.kunde && e.kunde.lnwTyp ? txt(e.kunde.lnwTyp) : null;
  } catch { return null; }
}

/** Le Kunde du plan pour une clé de Kasten (`KW|bloc`), ou `null`. */
function kundeAusPlan(weeks) {
  const karte = new Map(postfachBaustellen(weeks || []).map((b) => [b.key, txt(b.kunde)]));
  return (key) => karte.get(txt(key)) || null;
}

/** Le Kunde d'une Baustelle NOMMÉE dans le plan — `null` s'il n'y en a pas,
 *  ou s'il y en a deux différents (un nom partagé par deux clients ne se
 *  tranche pas ici). */
export function kundeFuerBaustelle(weeks, baustelle) {
  const kunden = new Set(postfachBaustellen(weeks || [])
    .filter((b) => gleich(b.title, baustelle) && txt(b.kunde))
    .map((b) => slug(b.kunde)));
  if (kunden.size !== 1) return null;
  const b = postfachBaustellen(weeks || []).find((x) => gleich(x.title, baustelle) && txt(x.kunde));
  return b ? txt(b.kunde) : null;
}

/** La clé de Kasten la plus récente pour une Baustelle nommée, ou `null`. */
export function kastenFuerBaustelle(weeks, baustelle) {
  const liste = postfachBaustellen(weeks || []).filter((b) => gleich(b.title, baustelle));
  return liste.length ? liste[liste.length - 1].key : null;
}

/**
 *  LES CONTACTS D'UN CHANTIER — ce que l'action « Kontakt für die Unterschrift
 *  bestätigen » OUVRE (§4). Deux sources de la maison, lues telles quelles :
 *   · le Zusatz des jours des Kästen (`z.kontakte`, update 2) : contact de
 *     nuit, Einweisung, Ansprechpartner ;
 *   · l'Ansprechpartner du jour (`ap`, texte libre « Nom · Tel »), lu par
 *     `parseAnsprechpartner` (ln/management.js) et non par une règle d'ici.
 *  Rend une liste (vide = lu, et aucun contact) ; `null` quand les semaines
 *  ne sont pas lues.
 */
export function kontakteFuer({ weeks = null, kaesten = [], ansprech = [] } = {}) {
  if (!Array.isArray(weeks)) return null;
  const raus = [], gesehen = new Set();
  const nimm = (name, tel) => {
    const n = txt(name), t = txt(tel);
    if (!n && !t) return;
    const k = slug(n) + "|" + t.replace(/[^0-9+]/g, "");
    if (gesehen.has(k)) return;
    gesehen.add(k);
    raus.push({ name: n || null, tel: t || null });
  };
  const keys = new Set(nurListe(kaesten).map(txt));
  for (const w of weeks) {
    if (!w || !Array.isArray(w.blocks)) continue;
    w.blocks.forEach((b, bi) => {
      if (!b || !keys.has(`${txt(w.tag)}|${bi}`)) return;
      for (const D of nurListe(b.days)) {
        const z = D && D.z ? zusatzNormalisieren(D.z) : null;
        for (const k of nurListe(z && z.kontakte)) nimm(k.name, k.tel);
      }
    });
  }
  for (const roh of nurListe(ansprech)) {
    const p = parseAnsprechpartner(roh);
    if (p) nimm(p.name || p.roh, p.tel);
  }
  return raus;
}

/** Les expériences citables d'une préparation d'Unterkunft ou de matériel :
 *  les lignes du Verlauf de CE domaine, pour CETTE Baustelle. Sans Baustelle
 *  dans la situation, aucune — on ne propose pas l'expérience d'un autre
 *  chantier comme celle-ci. Les noms des personnes ne sont PAS repris. */
export function verlaufsQuellen(verlauf, bereich, kontext) {
  if (verlauf == null) return null;
  const codes = QUELLEN_AKTIONEN[bereich] || [];
  const bs = txt(kontext && kontext.baustelle), b = txt(bereich);
  if (!bs || !codes.length) return [];
  return nurListe(verlauf)
    .filter((e) => codes.includes(e.aktion) && ((e.details && gleich(e.details.baustelle, bs)) || (b === "plan" && e.ref && gleich(e.ref.baustelle, bs))))
    .sort((a, b) => txt(b.ts).localeCompare(txt(a.ts)))
    .slice(0, QUELLEN_MAX)
    .map((e) => ({ verlaufId: txt(e.id), am: txt(e.ts) || null, aktion: txt(e.aktion),
      text: txt(e.grund) || txt(e.details.artikel) || txt(e.details.angebot) || null,
      dokumentId: null, version: null }));
}

/**
 *  « CHAQUE SUGGESTION OUVRE SON EXPÉRIENCE SOURCE » (§4). Rend, pour une
 *  leçon, ses sources RETROUVÉES : chaque id du Verlauf avec sa date, son
 *  geste et son motif — ou `fehlt: true` quand la ligne n'est plus lisible
 *  (archivée hors fenêtre, ou Verlauf non lu). `null` si le Verlauf n'a pas
 *  été lu du tout : on ne dit pas « source introuvable » d'une source qu'on
 *  n'a pas cherchée.
 */
export function quelleAufloesen(lehre, verlauf, { archiv = null } = {}) {   // r363.8 TEMPO-ARCH : `archiv` = erfahrung.archiv (« nicht_geladen » oder null)
  if (!lehre) return [];
  const q = lehre.quelle || { verlaufIds: [], dokumente: [] };
  const vl = verlauf == null ? null : nurListe(verlauf);
  const nachId = vl ? new Map(vl.map((e) => [txt(e.id), e])) : null;
  const raus = nurListe(q.verlaufIds).map((id) => {
    if (!nachId) return { verlaufId: id, fehlt: null };
    const e = nachId.get(id) || null;
    return e ? { verlaufId: id, fehlt: false, am: txt(e.ts) || null, aktion: txt(e.aktion),
      text: txt(e.grund) || (e.details && txt(e.details.grund)) || null }
      : archiv === ARCHIV_NICHT_GELADEN ? { verlaufId: id, fehlt: null, archiv: ARCHIV_NICHT_GELADEN } : { verlaufId: id, fehlt: true };   // r363.8 TEMPO-ARCH : Archiv nicht geladen ≠ « nicht mehr im Verlauf »
  });
  for (const d of nurListe(q.dokumente)) raus.push({ dokumentId: d.id, version: d.version, fehlt: false });
  return raus;
}

/**
 *  L'ASSEMBLAGE, POUR UN ÉCRAN ET UNE SITUATION — pur.
 *
 *  @param quellen    ce que `erfahrungsQuellenLesen` a rendu (ou `null` :
 *                    rien lu encore — tout le résultat dit « nicht gelesen »)
 *  @param bereich    "ln" | "unterkunft" | "material"
 *  @param kontext    { kunde, art, funktion, material, unterkunft, baustelle,
 *                      kasten, vor }
 *  @param weeks, stammdaten  pour le LN-Dossier classique et les modèles
 */
export function erfahrungFuer({ quellen = null, bereich, kontext = null, weeks = null, stammdaten = null } = {}) {
  const b = txt(bereich);
  if (!LEHRE_BEREICHE.includes(b)) return null;
  const k = kontext && typeof kontext === "object" ? kontext : {};
  if (quellen == null) {
    return { bereich: b, kontext: k, gelesen: false, lehren: null, statistik: null,
      quellenKandidaten: null, verlauf: null };
  }
  const lehren = lehrenFuer({ lehren: quellen.lehren, bereich: b, kontext: k });
  let stat = null, kandidaten;
  if (b === "ln") {
    const modellFuer = (kunde) => modellFuerKunde(stammdaten, kunde);
    const klassisch = quellen.lnState == null || !Array.isArray(weeks) ? null
      : faelleAusKlassisch({ dossiers: lnWarteschlange(weeks, quellen.lnState, {}),
        verlauf: quellen.verlauf, modellFuer });
    const digital = faelleAusDokumenten({ dokumente: quellen.dokumente, verlauf: quellen.verlauf,
      kundeFuer: kundeAusPlan(weeks) });
    const typ = modellFuer(k.kunde);
    stat = statistik({
      faelle: faelleVereinen(klassisch, digital),
      kontext: { kunde: k.kunde, modell: typ ? LNW_VORLAGE_ID(typ) : null,
        ausschliessen: [txt(k.kasten)].filter(Boolean), vor: txt(k.vor) || null },
      quellen: { klassisch: klassisch != null, digital: quellen.dokumente != null, verlauf: quellen.verlauf != null },
    });
    kandidaten = stat ? stat.quellen.filter((x) => x.verlaufId || x.dokumentId) : null;
  } else {
    kandidaten = verlaufsQuellen(quellen.verlauf, b, k);
  }
  return {
    bereich: b, kontext: k, gelesen: true,
    lehren, statistik: stat, quellenKandidaten: kandidaten, verlauf: quellen.verlauf,
    ...(archivNichtGeladen(quellen) ? { archiv: ARCHIV_NICHT_GELADEN } : {}),   // r363.8 TEMPO-ARCH : nur wenn das Archiv nicht gelesen wurde
  };
}

// ============================================================
//  r363.8 · TEMPO-ARCH (Deploy-Messung r363.7.1, 01.11.2026) — DAS ARCHIV
//  ERST, WENN JEMAND ES AUFMACHT.
//
//  GEMESSEN (Prod, CPU×4) : Unterkunft öffnen (Reiter Entscheidung) liest
//  per `app_state_praefix_marken` das Archiv `state:eventlog_archiv`
//  (≈ 900 KB, 1,8 s). Leser ist die Erfahrung-Karte jedes offenen Falls
//  (`useErfahrungsQuellen` → hier → `verlaufArchivGezielt`).
//
//  `mitArchiv: false` liest nur die Fenster-Hälfte (verlaufListe). Das
//  Ergebnis trägt dann das AUFZÄHLBARE Feld `archiv: "nicht_geladen"`
//  (R71 B1 : eine Marke am Array verlor react-query beim Refetch ; ein Feld
//  des Objekts kopiert `replaceEqualDeep` mit), `erfahrungFuer` reicht es
//  weiter. Die Karte sagt
//  « Ältere Einträge (Archiv) nicht geladen » und bietet den Klick an, eine
//  Quelle außerhalb des Fensters heißt « Archiv nicht geladen » (nie
//  « nicht mehr im Verlauf »). Der Klick liest wie bisher (`mitArchiv: true`,
//  dieselbe gezielte Tür, verlauf.js unverändert). Ohne Angabe : wie heute.
// ============================================================
export const ARCHIV_NICHT_GELADEN = "nicht_geladen";
/** Wurde diese Lesung (`erfahrungsQuellenLesen`) bzw. Erfahrung (`erfahrungFuer`) OHNE Archiv gemacht? */
export function archivNichtGeladen(x) {
  return !!(x && typeof x === "object" && x.archiv === ARCHIV_NICHT_GELADEN);
}
