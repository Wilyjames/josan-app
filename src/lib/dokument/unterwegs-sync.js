// ============================================================
//  L6 · 01.10.2026 : LA SYNCHRONISATION DES GESTES PRIS SANS RÉSEAU.
//  Concept LN digital v1 §8 (« la synchronisation contrôle les droits et la
//  version ; un conflit va au manager, sans application automatique à un
//  autre contenu ») ; entreprise vivante v1 §13 (« les conflits passent par
//  un réexamen explicite ») ; conception docs/AUTOPILOT/PHASE-L/
//  L6-STOCKAGE-LOCAL-HORS-LIGNE.md, §8.
//
//  CE QUE CE FICHIER NE FAIT PAS. Il ne décide d'aucun droit : la porte du
//  magasin (`dokumentAblage.unterschreiben`, `.anManagerZurueck`) rejuge le
//  droit, la zone et l'état, comme pour un geste fait en ligne. Il n'écrit
//  jamais la fiche lui-même, et il n'applique jamais un geste à un contenu
//  qui a changé : il le met en RÉEXAMEN, le nomme, et sonne chez le manager.
//
//  CE QUI LANCE CHAQUE RÈGLE, ET QUI REÇOIT SON RÉSULTAT.
//   · `synchronisieren` : lancée par UnterwegsLeiste à trois moments (son
//     montage, l'événement `online`, le bouton « Jetzt übertragen »), tous
//     derrière le même verrou ; reçue par la Leiste (l'état de chaque geste),
//     par les profils qui tiennent la vue « ln » (la cloche du réexamen) et
//     par le Verlauf (`ln_unterwegs_geste_reexamen`).
//   · `gesteUrteil` : pure ; lancée par `synchronisieren` pour chaque geste ;
//     reçue par elle.
//   · `inhaltSchluessel` : pure ; lancée par MaDokument au geste (ce que la
//     personne a vu) et par `gesteUrteil` au retour du réseau (ce qui est là).
//   · `gesteVerwerfenMitSpur`, `gesteWiederherstellenMitSpur` : lancées par la
//     Leiste au geste humain ; reçues par la Leiste et le Verlauf.
// ============================================================
import { frischGelesen, gelesenVersion, ausstehendeSchreibungen, kontoAktuell } from "../storage.js";
import { kettenDerIdsLesen } from "./dokumentKetten.js";   // r363.8 Datenschutz : die Ketten der Gesten, nicht die ganze Liste
import { dokumenteServerGelesen } from "./dokumenteFrisch.js";
import { logEreignis as verlaufSchreiben } from "../verlauf.js";
import { profileMitAnsicht } from "../roles.js";
import { notificationsRepository } from "../../modules/notifications/repository.js";
import { dokumentAblage, DOKUMENTE_KEY, LN_ANSICHT, praesentierteEmpreinte } from "./ablage.js";
import { normDokument, aktuelleVersion, Z_UNTERSCHRIEBEN, Z_ARCHIVIERT, Z_ABGELEHNT } from "./objekt.js";
import { gabaritFuerDokument } from "./gabarite.js";
import { dokumentBetreff } from "./teilen.js";
import { wartetAufNetz } from "./kundenmodus.js";
import {
  GESTE_ART, GESTE_STATUS, GESTE_ART_LABEL, gestenLesen, gesteSetzen, gesteVerwerfen,
  gesteWiederherstellen, zeitText,
} from "../unterwegs-mappe.js";

const txt = (v) => String(v == null ? "" : v).trim();

/** Les motifs du réexamen, chacun avec sa phrase allemande (conception §8.3). */
export const REEXAMEN_GRUND = Object.freeze({
  dokument_nicht_mehr_da: "Das Dokument ist auf dem Server nicht mehr vorhanden.",
  neue_version: "Inzwischen gibt es eine neuere Version des Dokuments.",
  zone_inzwischen_unterschrieben: "Diese Zone wurde inzwischen von jemand anderem unterschrieben.",
  nicht_mehr_unterschreibbar: "Das Dokument ist inzwischen abgeschlossen, abgelehnt oder archiviert.",
  inhalt_geaendert: "Felder oder Tabellen des Dokuments wurden inzwischen geändert.",
  freigabe_geaendert: "Das freigegebene PDF ist inzwischen ein anderes.",
});

/** La sortie d'un réexamen, nommée sur l'appareil (une porte nomme sa sortie). */
export const REEXAMEN_AUSWEG =
  "Neu lesen und erneut unterschreiben lassen, nachdem diese Erfassung mit Grund verworfen wurde, oder auf Papier unterschreiben.";

/** Pourquoi un passage n'a rien tenté. Une phrase par cause. */
export const SYNC_GRUND = Object.freeze({
  nicht_frisch_gelesen: "Der Server war nicht erreichbar: nichts wurde übertragen. Die Erfassungen bleiben auf dem Gerät.",
  warteschlange_haelt_dokumente: "Eine frühere Änderung an den Dokumenten wartet noch auf das Netz: erst danach wird übertragen.",
  gesten_unlesbar: "Die Erfassungen auf diesem Gerät sind nicht lesbar. Es wird nichts überschrieben.",
});

/** Un geste qui attend le précédent du même document (conception §8.4). */
export const WARTET_TEXT = Object.freeze({
  wartet_auf_vorherige_geste: "Wartet auf die vorherige Erfassung desselben Dokuments.",
  revision_kollision: "Jemand hat gleichzeitig geschrieben: beim nächsten Durchgang wird neu gelesen.",
  netz_unterwegs: "Abgeschickt, aber noch nicht vom Server bestätigt.",
});

/** Le refus de l'appareil quand le modèle manque à la synchronisation. */
export const SYNC_OHNE_VORLAGE = "Für dieses Dokument ist keine Vorlage hinterlegt: die Erfassung kann nicht übertragen werden.";

// JSON À CLÉS TRIÉES, la même forme que `kanonisch` de nachweisPaket.js. Elle
// n'est pas importée de là : ce fichier tirerait alors tout le Datencenter
// dans le morceau du téléphone, pour six lignes. Ce qu'elle produit ne sert
// qu'à COMPARER deux états d'un même document sur le même appareil.
function sortiert(wert) {
  if (Array.isArray(wert)) return "[" + wert.map(sortiert).join(",") + "]";
  if (wert && typeof wert === "object") {
    return "{" + Object.keys(wert).filter((k) => wert[k] !== undefined).sort()
      .map((k) => JSON.stringify(k) + ":" + sortiert(wert[k])).join(",") + "}";
  }
  return JSON.stringify(wert === undefined ? null : wert);
}

// FNV-1a sur 32 bits : une empreinte de COMPARAISON, rien de plus. Elle ne se
// présente nulle part comme une preuve (le §6.2 garde le SHA-256 du PDF pour
// cela) ; elle dit seulement si le contenu a bougé entre le geste et le retour.
function fnv1a(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(16).padStart(8, "0");
}

/** L'empreinte de ce qui fait le CONTENU attesté : champs, tables, points à
 *  compléter. `null` sans document. Une signature ajoutée n'y entre pas
 *  (§6.1 : les preuves s'ajoutent sur un contenu figé). */
export function inhaltSchluessel(dokument) {
  const d = normDokument(dokument);
  if (!d) return null;
  return fnv1a(sortiert({ felder: d.felder, tabellen: d.tabellen, zuErgaenzen: d.zuErgaenzen }));
}

/**
 *  LE JUGEMENT D'UN GESTE AU RETOUR DU RÉSEAU (pure). Rend
 *  `{ art: "bestaetigt", empfangAm }`, `{ art: "senden" }` ou
 *  `{ art: "reexamen", grund }`.
 *
 *  L'ORDRE COMPTE :
 *   ① la fiche porte déjà ce geste (son `ereignisId`, ou le retour qui le
 *     couvre) : un passage précédent a abouti, on le confirme ;
 *   ② la révision n°428 n'a pas bougé depuis la copie : rien n'a changé ;
 *   ③ elle a bougé, ou on ne la connaissait pas : on regarde LE document. Le
 *     magasin est UN tableau pour toute la maison, et sa révision monte à
 *     chaque écriture de n'importe qui ; juger sur elle seule enverrait en
 *     réexamen tout geste d'une journée active.
 */
export function gesteUrteil(geste, { dokumente = null, revision = null } = {}) {
  const g = geste && typeof geste === "object" ? geste : null;
  if (!g || !Array.isArray(dokumente)) return { art: "reexamen", grund: "dokument_nicht_mehr_da" };
  const dok = dokumente.map(normDokument).find((d) => d && d.id === txt(g.dokumentId)) || null;
  if (!dok) return { art: "reexamen", grund: "dokument_nicht_mehr_da" };
  if (g.art === GESTE_ART.UNTERSCHREIBEN) {
    const eigene = dok.unterschriften.find((u) => txt(u.ereignisId) && u.ereignisId === g.ereignisId);
    if (eigene) return { art: "bestaetigt", empfangAm: eigene.empfangAm || null };
  } else {
    const rm = dok.rueckmeldung && typeof dok.rueckmeldung === "object" ? dok.rueckmeldung : null;
    if (rm && txt(rm.dateiId) && Number(rm.version) === dok.version
      && g.unterschriftenZahl != null && Number(rm.unterschriften) >= Number(g.unterschriftenZahl)) {
      return { art: "bestaetigt", empfangAm: rm.am || null };
    }
  }
  const jetzt = revision && typeof revision === "object" ? revision.v : revision;
  if (g.revision != null && jetzt != null && Number(g.revision) === Number(jetzt)) return { art: "senden" };
  const aktuell = aktuelleVersion(dokumente, g.wurzel || g.dokumentId);
  if (aktuell && aktuell.id !== dok.id) return { art: "reexamen", grund: "neue_version" };
  if (g.art === GESTE_ART.UNTERSCHREIBEN
    && dok.unterschriften.some((u) => u.zone === g.zone && u.ereignisId !== g.ereignisId)) {
    return { art: "reexamen", grund: "zone_inzwischen_unterschrieben" };
  }
  // l-revue-b (11.11.2026) : une zone de LIGNE (« zeile:<table>:<i> ») se signe
  // encore sur un document « unterschrieben » — la porte l'accepte
  // (`darfZoneUnterschreiben`, BUGS-947/S057-5 : fermé pour les zones du TOTAL
  // seulement). Sans cela, la signature de ligne prise hors ligne n'était
  // jamais transmise dès que le total avait été signé entre-temps.
  const nurZeile = /^zeile:[^:]+:\d+$/.test(txt(g.zone));
  const zu = g.art === GESTE_ART.UNTERSCHREIBEN && !nurZeile ? [Z_UNTERSCHRIEBEN, Z_ARCHIVIERT, Z_ABGELEHNT] : [Z_ARCHIVIERT, Z_ABGELEHNT];
  if (zu.includes(dok.zustand)) return { art: "reexamen", grund: "nicht_mehr_unterschreibbar" };
  if (txt(g.inhaltSchluessel) && inhaltSchluessel(dok) !== txt(g.inhaltSchluessel)) {
    return { art: "reexamen", grund: "inhalt_geaendert" };
  }
  if ((praesentierteEmpreinte(dok) || null) !== (txt(g.pdfEmpreinte) || null)) {
    return { art: "reexamen", grund: "freigabe_geaendert" };
  }
  return { art: "senden" };
}

/** La phrase allemande de la cloche du réexamen : le document, la zone, le
 *  signataire, l'heure du geste et le motif. Aucun code que l'écran composerait. */
export function reexamenSatz(geste, grund) {
  const g = geste && typeof geste === "object" ? geste : null;
  if (!g) return "";
  const wer = g.kundenModus && txt(g.kundenName) ? txt(g.kundenName) : txt(g.person && g.person.name);
  const wann = zeitText(g.gesteAm);
  return [
    `${GESTE_ART_LABEL[g.art] || g.art}${g.zone ? ` (Zone ${txt(g.zoneLabel) || txt(g.zone)})` : ""}`
      + `${wer ? ` von ${wer}` : ""}${wann ? `, ohne Netz erfasst am ${wann}` : ", ohne Netz erfasst"}, wurde nicht übertragen.`,
    `Grund: ${REEXAMEN_GRUND[grund] || grund}`,
    "Bitte neu lesen und erneut unterschreiben lassen.",
  ].join(" ");
}

/** Les cloches du réexamen : une par profil qui tient la vue « ln », d'id
 *  DÉTERMINISTE par geste et par profil (un second passage remplace, il
 *  n'empile pas). `[]` quand aucun profil ne tient la vue. */
export function reexamenMeldungen(geste, grund, { drolen = [], betreff = "" } = {}) {
  const g = geste && typeof geste === "object" ? geste : null;
  if (!g) return [];
  const text = reexamenSatz(g, grund);
  return (Array.isArray(drolen) ? drolen : []).map(txt).filter(Boolean).map((drole) => ({
    id: `ln-unterwegs-reexamen-${g.ereignisId}-${drole}`,
    an: `dispo:${drole}`,
    typ: "ln_unterwegs_reexamen",
    prioritaet: "wichtig",
    titel: txt(betreff) || txt(g.betreff) || "Leistungsnachweis",
    text,
    dokumentId: g.dokumentId,
    ziel: { view: LN_ANSICHT },
  }));
}

/** Les morceaux réels, remplaçables par un banc qui veut compter ses appels. */
const STANDARD = () => ({
  ablage: dokumentAblage,
  frisch: () => frischGelesen(DOKUMENTE_KEY),
  kettenLesen: (ids) => kettenDerIdsLesen(ids),   // r363.8 : null = kein Server-Weg (Demo, Poste seul, Tür fehlt, Panne) → Weg von heute
  revisionLesen: () => gelesenVersion(DOKUMENTE_KEY),
  warteschlange: () => ausstehendeSchreibungen(),
  konto: kontoAktuell(),
  gabaritFuer: gabaritFuerDokument,
  einsaetzeFuer: null,
  drolen: () => profileMitAnsicht(LN_ANSICHT),
  melden: (liste) => notificationsRepository.sendeAlle(liste),
  logEreignis: (ev) => verlaufSchreiben(ev),
  jetzt: () => new Date().toISOString(),
});

let laeuft = null;

/**
 *  UN PASSAGE DE SYNCHRONISATION. Un seul à la fois : celui qui arrive pendant
 *  qu'un autre travaille reçoit le résultat de celui-là, avec
 *  `schonUnterwegs: true`, et n'envoie rien.
 *
 *  Rend `{ gelaufen: false, grund }` quand rien n'a été tenté (et `grund`
 *  nomme pourquoi, ou `null` quand rien n'attendait), sinon
 *  `{ gelaufen: true, ergebnisse, bestaetigt, reexamen, abgelehnt, offen }`.
 */
export async function synchronisieren(optionen = {}) {
  if (laeuft) {
    const r = await laeuft.catch(() => null);
    return { ...(r && typeof r === "object" ? r : { gelaufen: false, grund: null }), schonUnterwegs: true };
  }
  laeuft = intern({ ...STANDARD(), ...(optionen && typeof optionen === "object" ? optionen : null) });
  try { return await laeuft; } finally { laeuft = null; }
}

async function intern(o) {
  const gesten = gestenLesen({ konto: o.konto });
  if (gesten === null) return { gelaufen: false, grund: "gesten_unlesbar" };
  const offen = gesten.filter((g) => g.status === GESTE_STATUS.AUSSTEHEND);
  if (!offen.length) return { gelaufen: false, grund: null, offen: 0 };

  // LA LECTURE D'ABORD, ET ELLE DOIT ÊTRE FRAÎCHE. Sur une lecture tombée,
  // `sGet` sert le miroir ou la mémoire : juger dessus, ce serait comparer le
  // geste à ce que l'appareil croit, pas à ce que le serveur porte.
  // r363.8 (Datenschutz) : zuerst die KETTEN der wartenden Gesten über die
  // Server-Tür (dokumente_ketten_der_ids) — frisch per Definition, mit der
  // Version der Zeile ; die ganze Liste (sGet) nur noch ohne diesen Weg.
  const kette = typeof o.kettenLesen === "function"
    ? await o.kettenLesen([...new Set(offen.flatMap((g) => [txt(g.dokumentId), txt(g.wurzel)]).filter(Boolean))])
    : null;
  let dokumente;
  if (kette) { dokumente = kette.liste; dokumenteServerGelesen(true); }
  else {
    dokumente = await o.ablage.liste();
    if (!o.frisch()) return { gelaufen: false, grund: "nicht_frisch_gelesen", offen: offen.length };
  }
  // UNE ÉCRITURE P8 DES DOCUMENTS EN ATTENTE : la lecture rend alors la valeur
  // locale en file, pas celle du serveur. On attend qu'elle soit partie.
  if (wartetAufNetz(o.warteschlange(), DOKUMENTE_KEY) === true) {
    return { gelaufen: false, grund: "warteschlange_haelt_dokumente", offen: offen.length };
  }
  let revision = kette ? { da: true, v: kette.version } : o.revisionLesen();
  const blockiert = new Set();
  const ergebnisse = [];
  const zaehler = { bestaetigt: 0, reexamen: 0, abgelehnt: 0 };

  for (const g of offen) {
    const jetzt = o.jetzt();
    if (blockiert.has(g.dokumentId)) {
      gesteSetzen(g.ereignisId, { wartet: "wartet_auf_vorherige_geste" });
      ergebnisse.push({ ereignisId: g.ereignisId, status: GESTE_STATUS.AUSSTEHEND, wartet: "wartet_auf_vorherige_geste" });
      continue;
    }
    const urteil = gesteUrteil(g, { dokumente, revision });
    if (urteil.art === "bestaetigt") {
      gesteSetzen(g.ereignisId, { status: GESTE_STATUS.BESTAETIGT, statusAm: jetzt, empfangAm: urteil.empfangAm, wartet: null });
      zaehler.bestaetigt += 1;
      ergebnisse.push({ ereignisId: g.ereignisId, status: GESTE_STATUS.BESTAETIGT });
      continue;
    }
    if (urteil.art === "reexamen") {
      blockiert.add(g.dokumentId);
      const gemeldet = await reexamenMelden(o, g, urteil.grund, dokumente);
      gesteSetzen(g.ereignisId, { status: GESTE_STATUS.REEXAMEN, statusAm: jetzt, grund: urteil.grund, gemeldet, wartet: null });
      zaehler.reexamen += 1;
      ergebnisse.push({ ereignisId: g.ereignisId, status: GESTE_STATUS.REEXAMEN, grund: urteil.grund });
      continue;
    }
    const r = await senden(o, g, dokumente, revision);
    if (r.status === GESTE_STATUS.BESTAETIGT) {
      zaehler.bestaetigt += 1;
      if (r.dokument) dokumente = dokumente.map((d) => (d && d.id === r.dokument.id ? r.dokument : d));
      revision = kette ? null : o.revisionLesen();   // r363.8 : nach der Tür ohne bekannte Version → das Dokument selbst urteilt
    } else {
      blockiert.add(g.dokumentId);
      if (r.status === GESTE_STATUS.ABGELEHNT) zaehler.abgelehnt += 1;
    }
    ergebnisse.push({ ereignisId: g.ereignisId, status: r.status, wartet: r.wartet || null, refus: r.refus || null });
  }
  const rest = gestenLesen({ konto: o.konto });
  return {
    gelaufen: true, ergebnisse, ...zaehler,
    offen: rest === null ? null : rest.filter((g) => g.status === GESTE_STATUS.AUSSTEHEND).length,
  };
}

/** Le geste part par la porte EXISTANTE, avec la révision fraîche, son
 *  identifiant et l'heure du geste. La porte rejuge droit, zone et état. */
async function senden(o, g, dokumente, revision) {
  const jetzt = o.jetzt();
  const dok = dokumente.map(normDokument).find((d) => d && d.id === g.dokumentId) || null;
  const gabarit = dok ? o.gabaritFuer(dok) : null;
  const versuch = { versuche: (Number(g.versuche) || 0) + 1, letzterVersuch: jetzt };
  if (!gabarit) {
    const refus = { code: "ohne_vorlage", text: SYNC_OHNE_VORLAGE };
    gesteSetzen(g.ereignisId, { ...versuch, status: GESTE_STATUS.ABGELEHNT, statusAm: jetzt, refus, wartet: null });
    return { status: GESTE_STATUS.ABGELEHNT, refus };
  }
  const frischeEinsaetze = typeof o.einsaetzeFuer === "function" ? o.einsaetzeFuer(dok) : null;
  const einsaetze = Array.isArray(frischeEinsaetze) ? frischeEinsaetze : (Array.isArray(g.einsaetze) ? g.einsaetze : []);
  let r;
  try {
    r = g.art === GESTE_ART.UNTERSCHREIBEN
      ? await o.ablage.unterschreiben(g.dokumentId, gabarit, {
        zone: g.zone, bild: g.bild, person: g.person, kundenName: g.kundenName, einsaetze,
        angaben: g.angaben, ereignisId: g.ereignisId, zeit: g.gesteAm,
        revision: revision && revision.v != null ? revision.v : null,
        kundenModus: g.kundenModus,
      })
      : await o.ablage.anManagerZurueck(g.dokumentId, gabarit, { von: txt(g.person && g.person.name) || null });
  } catch (e) {
    // Une porte qui JETTE (réseau coupé entre la lecture et l'écriture, binaire
    // refusé) : le geste reste en file, avec la panne nommée.
    gesteSetzen(g.ereignisId, { ...versuch, letzterFehler: String((e && e.message) || e), wartet: null });
    return { status: GESTE_STATUS.AUSSTEHEND };
  }
  if (!r || r.refus) {
    const refus = r && r.refus ? { code: r.refus.code, text: r.refus.text } : { code: "ohne_antwort", text: "Die Ablage hat nicht geantwortet." };
    if (refus.code === "revision_kollision") {
      gesteSetzen(g.ereignisId, { ...versuch, wartet: "revision_kollision" });
      return { status: GESTE_STATUS.AUSSTEHEND, wartet: "revision_kollision" };
    }
    gesteSetzen(g.ereignisId, { ...versuch, status: GESTE_STATUS.ABGELEHNT, statusAm: jetzt, refus, wartet: null });
    return { status: GESTE_STATUS.ABGELEHNT, refus };
  }
  // §8.5 de la conception : si l'écriture est retombée dans la file P8 (le
  // réseau a lâché entre la lecture et l'écriture), RIEN n'est confirmé. Le
  // geste reste `ausstehend` ; une lecture fraîche qui porte son identifiant
  // le confirmera au passage suivant.
  if (wartetAufNetz(o.warteschlange(), DOKUMENTE_KEY) !== false) {
    gesteSetzen(g.ereignisId, { ...versuch, wartet: "netz_unterwegs" });
    return { status: GESTE_STATUS.AUSSTEHEND, wartet: "netz_unterwegs" };
  }
  const neu = r.dokument ? normDokument(r.dokument) : null;
  const eigene = neu && g.art === GESTE_ART.UNTERSCHREIBEN
    ? neu.unterschriften.find((u) => u.ereignisId === g.ereignisId) : null;
  const empfangAm = g.art === GESTE_ART.UNTERSCHREIBEN
    ? (eigene ? eigene.empfangAm || null : null)
    : (neu && neu.rueckmeldung ? neu.rueckmeldung.am || null : null);
  gesteSetzen(g.ereignisId, { ...versuch, status: GESTE_STATUS.BESTAETIGT, statusAm: jetzt, empfangAm, wartet: null });
  return { status: GESTE_STATUS.BESTAETIGT, dokument: neu };
}

/** Le réexamen sonne chez le manager et entre au Verlauf. Une cloche ou une
 *  ligne qui échoue ne fait pas tomber le réexamen : il est posé sur
 *  l'appareil, et c'est lui que la personne voit. Rend le nombre de cloches. */
async function reexamenMelden(o, g, grund, dokumente) {
  const dok = dokumente.map(normDokument).find((d) => d && d.id === g.dokumentId) || null;
  let betreff = txt(g.betreff);
  if (!betreff && dok) { try { betreff = dokumentBetreff(dok, o.gabaritFuer(dok)); } catch { betreff = ""; } }
  let drolen;
  try { drolen = o.drolen(); } catch { drolen = []; }
  const meldungen = reexamenMeldungen(g, grund, { drolen, betreff });
  let gemeldet = 0;
  try { if (meldungen.length) { await o.melden(meldungen); gemeldet = meldungen.length; } } catch { gemeldet = 0; }
  try {
    await o.logEreignis({
      aktion: "ln_unterwegs_geste_reexamen", domaene: "dateien",
      akteur: txt(g.person && g.person.name) || null,
      ref: { typ: "dokument", id: g.dokumentId, version: g.version },
      vorher: "lokal erfasst", nachher: "erneut prüfen",
      grund: REEXAMEN_GRUND[grund] || grund,
      details: {
        ereignisId: g.ereignisId, art: g.art, zone: g.zone, gesteAm: g.gesteAm, grund, meldungen: gemeldet,
        modus: g.kundenModus ? "kundenmodus" : null,
      },
    });
  } catch { /* le Verlauf indisponible ne défait pas le réexamen posé */ }
  return gemeldet;
}

/** Écarter un geste avec son motif, et l'écrire au Verlauf (conception §8). */
export async function gesteVerwerfenMitSpur(ereignisId, { konto = kontoAktuell(), von = "", grund = "", logEreignis = verlaufSchreiben } = {}) {
  const r = gesteVerwerfen(ereignisId, { konto, von, grund, am: new Date().toISOString() });
  if (r.refus) return r;
  const g = r.eintrag.geste;
  try {
    await logEreignis({
      aktion: "ln_unterwegs_geste_verworfen", domaene: "dateien", akteur: txt(von) || null,
      ref: { typ: "dokument", id: g.dokumentId, version: g.version },
      vorher: g.status === GESTE_STATUS.REEXAMEN ? "erneut prüfen" : "lokal erfasst", nachher: "verworfen",
      grund: txt(grund),
      details: { ereignisId: g.ereignisId, art: g.art, zone: g.zone, gesteAm: g.gesteAm },
    });
  } catch { /* le geste est au panier, d'où il revient ; la trace manquante se voit au Verlauf */ }
  return r;
}

/** Faire revenir un geste du panier, et l'écrire au Verlauf. */
export async function gesteWiederherstellenMitSpur(ereignisId, { konto = kontoAktuell(), von = "", logEreignis = verlaufSchreiben } = {}) {
  const r = gesteWiederherstellen(ereignisId, { konto, am: new Date().toISOString() });
  if (r.refus) return r;
  try {
    await logEreignis({
      aktion: "ln_unterwegs_geste_wiederhergestellt", domaene: "dateien", akteur: txt(von) || null,
      ref: { typ: "dokument", id: r.geste.dokumentId, version: r.geste.version },
      vorher: "verworfen", nachher: "lokal erfasst",
      details: { ereignisId: r.geste.ereignisId, art: r.geste.art, zone: r.geste.zone, gesteAm: r.geste.gesteAm },
    });
  } catch { /* idem */ }
  return r;
}

// ============================================================
//  R3638 · 01.11.2026 (NOTFALL Prod, #20) — LA FILE SE RELANCE À LA LECTURE
//  FRAÎCHE SUIVANTE. `synchronisieren` ne partait qu'au montage de la bande,
//  à l'événement `online` et au bouton : un geste mis en file pendant que le
//  réseau était là (ou juste avant) attendait, réseau présent, jusqu'au
//  prochain montage. Désormais chaque NOUVELLE lecture fraîche que l'hôte
//  passe à la bande relance la file — une fois par file : la même liste de
//  gestes en attente ne repart pas à chaque relecture (sinon un geste qui
//  reste en attente ferait boucler lecture → passage → lecture).
//  Pure. Rend la signature de la file à relancer, ou `null`.
//  Banc : src/__tests__/r3638/dokumente-frisch.test.jsx (c).
// ============================================================
export function nachFrischerLesung({ quelle = null, dokumente = null, frisch = false, gesten = null, zuletzt = "" } = {}) {
  if (quelle !== "live" || !Array.isArray(dokumente) || frisch !== true || !Array.isArray(gesten)) return null;
  const sig = gesten.filter((g) => g && g.status === GESTE_STATUS.AUSSTEHEND).map((g) => txt(g.ereignisId)).sort().join("|");
  return sig && sig !== zuletzt ? sig : null;
}
