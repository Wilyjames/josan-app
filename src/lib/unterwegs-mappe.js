// ============================================================
//  L6 · 01.10.2026 : LE LN DIGITAL HORS LIGNE, CE QUE L'APPAREIL GARDE.
//  Concept LN digital v1, §8 (extension « préparer avant le départ un dossier
//  disponible hors connexion, puis recueillir localement le geste ») ;
//  concept entreprise vivante v1, §13 ; conception validée avant le code :
//  docs/AUTOPILOT/PHASE-L/L6-STOCKAGE-LOCAL-HORS-LIGNE.md (le code suit ce
//  document ; un écart entre les deux est un défaut du code).
//
//  CE FICHIER EST LÉGER, ET C'EST VOULU. L'hôte (`App`) et la porte de
//  déconnexion (`AuthGate`) le chargent d'avance : il n'importe ni les portes
//  du document, ni le PDF, ni le pad. Il ne tient que trois clés de
//  l'appareil et les règles de lecture qui vont avec :
//    · `unterwegs:mappe`      la COPIE de lecture du jour (la Mappe de la
//                             personne connectée), effacée à minuit, à la
//                             déconnexion et au changement de compte ;
//    · `unterwegs:gesten`     la FILE des gestes pris sans réseau, qui ne
//                             s'efface JAMAIS seule (doctrine B : une écriture
//                             faite hors ligne est une file qui réessaie) ;
//    · `unterwegs:papierkorb` les gestes écartés par un humain, avec qui,
//                             quand et pourquoi, d'où ils reviennent.
//  La synchronisation (lecture du magasin, porte, cloches, Verlauf) vit dans
//  lib/dokument/unterwegs-sync.js et se charge à la demande.
//
//  TROIS ÉTATS PARTOUT. `null` dit « pas lu » ou « illisible », `[]` dit « lu
//  et vide », une liste dit « lu ». Aucune fonction d'ici ne rend `[]` pour
//  une lecture qui n'a pas eu lieu, et aucune ne remplace un manque par un
//  objet vide.
//
//  CE QUI LANCE CHAQUE RÈGLE, ET QUI REÇOIT SON RÉSULTAT.
//   · `mappeVorbereiten` : lancée par UnterwegsLeiste (monté par SakraMappe)
//     quand la lecture du magasin est fraîche ; reçue par la Leiste, qui dit
//     « für unterwegs gespeichert » ou pourquoi pas.
//   · `mappeLesen` : lancée par `anzeigeDokumente` ; reçue par elle.
//   · `mappeVerwerfen` : lancée par AuthGate au geste « Abmelden ».
//   · `anzeigeDokumente` : lancée par l'hôte du Mitarbeiter à chaque rendu
//     (ligne d'hôte au rapport L6) ; reçue par SakraMappe et MaDokument.
//   · `gesteErfassen` : lancée par MaDokument (signer, rendre au manager, le
//     mode client) quand `gesteGehtInDieFile` dit vrai ; reçue par
//     DokumentAnsicht et KundenModus, qui disent « lokal erfasst, nicht
//     bestätigt » ou le refus nommé.
//   · `gestenLesen`, `gesteSetzen`, `gesteVerwerfen`, `gesteWiederherstellen` :
//     lancées par la synchronisation et par UnterwegsLeiste ; reçues par la
//     Leiste, qui montre chaque geste avec son état.
// ============================================================
import {
  UNTERWEGS_MAPPE_KEY, UNTERWEGS_GESTEN_KEY, UNTERWEGS_PAPIERKORB_KEY,
} from "./geraete-schluessel.js";
import { isoDay } from "./dates.js";

export { UNTERWEGS_MAPPE_KEY, UNTERWEGS_GESTEN_KEY, UNTERWEGS_PAPIERKORB_KEY };

const txt = (v) => String(v == null ? "" : v).trim();

/** Les deux gestes que l'appareil sait prendre sans réseau (conception §7). */
export const GESTE_ART = Object.freeze({ UNTERSCHREIBEN: "unterschreiben", ZURUECK: "zurueck" });

/** Les états d'un geste, chacun avec SA phrase allemande. `ausstehend` est la
 *  règle de L5 étendue : rien ne se dit « gespeichert » avant la confirmation
 *  du serveur, et l'heure montrée est celle du geste. */
export const GESTE_STATUS = Object.freeze({
  AUSSTEHEND: "ausstehend", BESTAETIGT: "bestaetigt", REEXAMEN: "reexamen", ABGELEHNT: "abgelehnt",
});
export const GESTE_STATUS_TEXT = Object.freeze({
  ausstehend: "Lokal erfasst, nicht bestätigt. Synchronisierung ausstehend.",
  bestaetigt: "Vom Server bestätigt.",
  reexamen: "Erneut prüfen: das Dokument hat sich inzwischen geändert. Nichts wurde übertragen.",
  abgelehnt: "Vom Server abgelehnt.",
});
/** Le mot court de la pastille, un par état. */
export const GESTE_STATUS_CHIP = Object.freeze({
  ausstehend: "lokal erfasst, nicht bestätigt",
  bestaetigt: "bestätigt",
  reexamen: "erneut prüfen",
  abgelehnt: "abgelehnt",
});
export const GESTE_ART_LABEL = Object.freeze({
  unterschreiben: "Unterschrift",
  zurueck: "Rückmeldung an den Leistungsnachweis-Manager",
});
/** La phrase que l'écran du document montre quand le geste part en file. */
export const LOKAL_ERFASST_SATZ = Object.freeze({
  unterschreiben: "Lokal erfasst, nicht bestätigt: die Unterschrift liegt auf diesem Gerät und wird übertragen, sobald Netz da ist.",
  zurueck: "Lokal erfasst, nicht bestätigt: die Rückmeldung an den Leistungsnachweis-Manager wird übertragen, sobald Netz da ist.",
});

/** Ce qu'un hôte dit quand il a remis le geste à la porte sans savoir si le
 *  serveur l'a (la file n'a pas pu être lue). */
export const UEBERGEBEN_NICHT_GEMESSEN = "An die Ablage übergeben. Ob der Server es hat, wurde nicht gemessen.";

/**
 *  LA PHRASE DE L'ÉCRAN APRÈS UN GESTE : la règle de L5, étendue au document.
 *  Un hôte qui MESURE la file rend `ausstehend` : `false` seul vaut
 *  « gespeichert », `true` attend le réseau, `null` n'a pas été mesuré. Un
 *  hôte qui ne mesure rien (la clé absente) garde sa phrase d'hier : ce sont
 *  les hôtes de la Disposition, au bureau (rapport L6, offen).
 *  Rend `{ text, art }` ; `art` est le ton du toast (`warn` ou `null`).
 */
export function gesteMeldung(r, art, gespeichertText) {
  if (r && r.ausstehend === true) return { text: LOKAL_ERFASST_SATZ[art] || LOKAL_ERFASST_SATZ.unterschreiben, art: "warn" };
  if (r && r.ausstehend === null) return { text: UEBERGEBEN_NICHT_GEMESSEN, art: "warn" };
  return { text: gespeichertText, art: null };
}

/** Les refus de l'appareil, chacun avec sa phrase et, quand il y en a une,
 *  sa sortie. Ce ne sont pas des refus du document (`DOKUMENT_REFUS`) : ils
 *  disent pourquoi l'appareil n'a pas pris le geste. */
export const UNTERWEGS_REFUS = Object.freeze({
  geste_nicht_gespeichert: "Auf diesem Gerät ließ sich nichts speichern (Speicher voll oder gesperrt). Der Strich bleibt stehen: erneut versuchen oder auf Papier unterschreiben.",
  geste_unvollstaendig: "Dokument, Zone oder Uhrzeit fehlen: so wird nichts erfasst.",
  geste_ohne_strich: "Ohne Strich wird keine Unterschrift erfasst.",
  zone_schon_lokal_erfasst: "Diese Zone ist auf diesem Gerät schon erfasst und wartet auf die Übertragung.",
  gesten_unlesbar: "Die Erfassungen auf diesem Gerät sind nicht lesbar. Es wird nichts überschrieben.",
  verwerfen_ohne_grund: "Ohne Grund wird keine Erfassung verworfen.",
  geste_unbekannt: "Diese Erfassung gibt es auf diesem Gerät nicht mehr.",
  geste_anderes_konto: "Diese Erfassung gehört zu einem anderen Konto. Sie wird hier weder gezeigt noch gesendet.",
});
export const unterwegsRefus = (code, extra) => ({
  code,
  text: UNTERWEGS_REFUS[code] || String(code),
  ...(extra && typeof extra === "object" ? extra : {}),
});

/** Pourquoi la copie de lecture manque. Une phrase par cause : « pas de copie »
 *  et « copie d'hier effacée » ne disent pas la même chose (cause de l'inconnu). */
export const MAPPE_GRUND_TEXT = Object.freeze({
  keine: "Kein Netz, und auf diesem Gerät liegt keine Mappe von heute.",
  keine_trotz_netz: "Die Dokumente lassen sich gerade nicht lesen, und auf diesem Gerät liegt keine Mappe von heute.",   // le réseau est là, la lecture non
  anderer_tag: "Die Mappe auf diesem Gerät war von einem anderen Tag und wurde gelöscht.",
  anderes_konto: "Die Mappe auf diesem Gerät gehörte zu einem anderen Konto und wurde gelöscht.",
  unlesbar: "Die Mappe auf diesem Gerät war nicht lesbar.",
  mappe_nicht_gemessen: "Der Plan wurde nicht gelesen: für unterwegs wurde nichts gespeichert.",
  dokumente_nicht_gelesen: "Die Dokumente wurden nicht gelesen: für unterwegs wurde nichts gespeichert.",
  speicher_voll: "Der Speicher dieses Geräts ist voll: für unterwegs wurde nichts gespeichert.",
});

// ------------------------------------------------------------
//  L'ACCÈS AU DISQUE. Trois réponses possibles, jamais deux confondues :
//  rien n'est posé (`da: false`), c'est posé et lisible, c'est posé et
//  illisible (`kaputt`). Un contenu illisible ne se remplace JAMAIS : on
//  écraserait la file d'un homme parce qu'on ne sait pas la lire.
// ------------------------------------------------------------
function platteLesen(key) {
  // Sans disque du tout (rendu serveur, banc sans DOM), rien n'a pu y être
  // posé : c'est « rien n'est là », pas « illisible ».
  if (typeof localStorage === "undefined") return { da: false, kaputt: false, wert: null };
  let roh;
  try { roh = localStorage.getItem(key); } catch { return { da: true, kaputt: true, wert: null }; }
  if (roh == null) return { da: false, kaputt: false, wert: null };
  try { return { da: true, kaputt: false, wert: JSON.parse(roh) }; } catch { return { da: true, kaputt: true, wert: null }; }
}
function platteSchreiben(key, wert) {
  try { localStorage.setItem(key, JSON.stringify(wert)); return true; } catch { return false; }
}
function platteLoeschen(key) {
  try { localStorage.removeItem(key); return true; } catch { return false; }
}
/** Un écran qui montre la file l'apprend sans relire à l'aveugle. */
function gemeldet() {
  try {
    if (typeof window !== "undefined" && typeof window.dispatchEvent === "function" && typeof CustomEvent === "function") {
      window.dispatchEvent(new CustomEvent("josan:unterwegs"));
    }
  } catch { /* un écouteur qui jette ne défait pas une écriture faite */ }
}
export const UNTERWEGS_EREIGNIS = "josan:unterwegs";

const isoVon = (jetzt) => {
  const d = jetzt instanceof Date ? jetzt : new Date(jetzt);
  return isNaN(d) ? "" : d.toISOString();
};
const tagVon = (jetzt) => {
  const d = jetzt instanceof Date ? jetzt : new Date(jetzt);
  return isoDay(d);
};

// ============================================================
//  ① LA COPIE DE LECTURE DU JOUR (conception §2, §3, §5).
// ============================================================

/**
 *  PRÉPARER LA COPIE. Elle se compose de la Mappe que `sakraMappe` a rendue
 *  pour CETTE personne (la règle de sélection n'est pas recopiée : ce sont
 *  les documents que `dokumenteDerSchicht` a retenus, rien de plus) et des
 *  fiches de ces documents, prises dans la lecture FRAÎCHE du magasin.
 *
 *    mappe     la sortie de `sakraMappe(data, name, { dokumente, person, … })`
 *    dokumente la liste du magasin, lue fraîche (sinon on ne prépare rien)
 *    konto     le compte connecté (`kontoAktuell()`), ou `null` hors équipe
 *    revision  la révision n°428 lue avec la liste, ou `null`
 *  Rend `{ gespeichert: true, mappe }` ou `{ gespeichert: false, grund }`.
 */
export function mappeVorbereiten({ mappe = null, dokumente = null, konto = null, name = "", maId = null, jetzt = new Date(), revision = null } = {}) {
  if (!mappe || mappe.gemessen !== true || !Array.isArray(mappe.schichten)) {
    return { gespeichert: false, grund: "mappe_nicht_gemessen" };
  }
  if (!Array.isArray(dokumente)) return { gespeichert: false, grund: "dokumente_nicht_gelesen" };
  const ids = new Set();
  const schichten = mappe.schichten.map((s) => {
    const dok = s && s.dokumente && s.dokumente.gemessen === true && Array.isArray(s.dokumente.liste)
      ? s.dokumente.liste.map((d) => txt(d && d.id)).filter(Boolean) : null;
    if (dok) dok.forEach((id) => ids.add(id));
    return {
      einsatz: s && s.einsatz ? s.einsatz : null,
      kontakte: s && s.kontakte ? s.kontakte : null,
      hinweise: s && s.hinweise ? s.hinweise : null,
      // `null` = la section n'a pas été mesurée ; `[]` = mesurée, aucun document.
      dokumentIds: dok,
    };
  });
  const kopie = {
    v: 1,
    konto: txt(konto) || null,
    name: txt(name),
    maId: txt(maId) || null,
    tag: tagVon(jetzt),
    gelesenAm: isoVon(jetzt) || null,
    revision: revision && typeof revision === "object"
      ? (revision.v == null ? null : Number(revision.v))
      : (revision == null ? null : Number(revision)),
    schichten,
    dokumente: dokumente.filter((d) => d && ids.has(txt(d.id))),
  };
  if (!platteSchreiben(UNTERWEGS_MAPPE_KEY, kopie)) return { gespeichert: false, grund: "speicher_voll" };
  return { gespeichert: true, mappe: kopie };
}

/**
 *  LIRE LA COPIE. Rend `{ mappe, grund }` : la copie du jour et de ce compte,
 *  ou `null` avec la cause. Une copie d'un autre jour ou d'un autre compte est
 *  EFFACÉE ici, à la première lecture (conception §5) : elle ne se montre
 *  jamais, même une fois.
 */
// revue 11.11 (l-revue-d U1) — « LA FIN DE LA JOURNÉE » D'UNE SCHICHT DE NUIT N'EST PAS MINUIT. La copie préparée à
// 21 h 30 pour une Schicht 22:00-06:00 était effacée à 00 h 00 : sur la voie, sans réseau, l'homme n'avait plus ses
// documents ni son Leistungsnachweis à signer. `sakraMappe` garde déjà « la Schicht de nuit commencée hier qui n'est
// pas encore finie » (sakra-mappe.js, schichtenHeute) : la copie suit la même règle, et rien de plus large — elle ne
// survit que si elle est d'HIER, qu'elle porte une Schicht qui passe minuit (bis ≤ von), que cette Schicht n'était pas
// déjà celle de la veille au moment de la préparation (préparée après son heure de fin), et que sa fin n'est pas passée.
const minutenVon = (hm) => { const x = /^(\d{1,2})[:.](\d{2})$/.exec(txt(hm)); return x && +x[1] <= 24 && +x[2] <= 59 ? (+x[1]) * 60 + (+x[2]) : null; };
function nachtschichtLaeuft(m, jetzt) {
  const nun = jetzt instanceof Date ? jetzt : new Date(jetzt);
  if (isNaN(nun)) return false;
  const gestern = new Date(nun.getFullYear(), nun.getMonth(), nun.getDate() - 1);
  if (txt(m.tag) !== isoDay(gestern)) return false;
  const gelesen = new Date(m.gelesenAm || "");
  if (isNaN(gelesen)) return false;
  const gelesenMin = gelesen.getHours() * 60 + gelesen.getMinutes(), nunMin = nun.getHours() * 60 + nun.getMinutes();
  return (Array.isArray(m.schichten) ? m.schichten : []).some((s) => {
    const e = s && s.einsatz; if (!e) return false;
    const v = minutenVon(e.von), b = minutenVon(e.bis);
    return v != null && b != null && b <= v && b > 0 && gelesenMin >= b && nunMin < b;
  });
}

export function mappeLesen({ konto = null, jetzt = new Date() } = {}) {
  const r = platteLesen(UNTERWEGS_MAPPE_KEY);
  if (!r.da) return { mappe: null, grund: "keine" };
  if (r.kaputt || !r.wert || typeof r.wert !== "object" || !Array.isArray(r.wert.dokumente)) {
    return { mappe: null, grund: "unlesbar" };
  }
  const m = r.wert;
  if ((txt(m.konto) || null) !== (txt(konto) || null)) {
    platteLoeschen(UNTERWEGS_MAPPE_KEY);
    return { mappe: null, grund: "anderes_konto" };
  }
  if (txt(m.tag) !== tagVon(jetzt) && !nachtschichtLaeuft(m, jetzt)) {
    platteLoeschen(UNTERWEGS_MAPPE_KEY);
    return { mappe: null, grund: "anderer_tag" };
  }
  return { mappe: m, grund: null };
}

/** La déconnexion efface la copie de lecture. La FILE, elle, reste. */
export function mappeVerwerfen() {
  return platteLoeschen(UNTERWEGS_MAPPE_KEY);
}

/**
 *  CE QUE L'ÉCRAN MONTRE (conception §6). Quatre réponses, et pas une de plus :
 *   · `laedt`  : la lecture n'est pas encore revenue ; `dokumente: null` ;
 *   · `live`   : lecture fraîche du serveur ; la liste du magasin ;
 *   · `geraet` : lecture tombée, copie du jour présente ; ses documents, avec
 *                `gelesenAm`, que l'écran écrit « gelesen am … » ;
 *   · `keine`  : lecture tombée et aucune copie ; `dokumente: null` et la
 *                cause, jamais « aucun document ».
 *  La lecture tombée ÉCARTE le miroir P8 : il porte le magasin de toute la
 *  maison, sans date, et une liste vide qu'il rendrait se lirait « rien à
 *  signer ».
 *
 *    live    ce que la requête de l'hôte a rendu (`undefined` tant qu'elle court)
 *    frisch  `frischGelesen(DOKUMENTE_KEY)` au moment du rendu
 */
export function anzeigeDokumente({ live = undefined, frisch = false, konto = null, jetzt = new Date() } = {}) {
  if (live === undefined) return { quelle: "laedt", dokumente: null, gelesenAm: null, grund: null, mappe: null };
  if (frisch === true && Array.isArray(live)) {
    return { quelle: "live", dokumente: live, gelesenAm: null, grund: null, mappe: null };
  }
  const { mappe, grund } = mappeLesen({ konto, jetzt });
  if (mappe) return { quelle: "geraet", dokumente: mappe.dokumente, gelesenAm: mappe.gelesenAm || null, grund: null, mappe };
  return { quelle: "keine", dokumente: null, gelesenAm: null, grund, mappe: null };
}

/**
 *  LE GESTE PART-IL EN FILE ? Oui dès que l'appareil SAIT qu'il n'est pas en
 *  ligne : la lecture affichée vient de l'appareil ou manque, la dernière
 *  lecture du magasin est tombée, ou le navigateur se dit hors ligne. Sinon
 *  le geste va à la porte, et la file P8 couvre le réseau qui tombe en route
 *  (l'écran dit alors « nicht bestätigt » par `wartetAufNetz`, règle de L5).
 */
export function gesteGehtInDieFile({ quelle = null, frisch = true, online = true } = {}) {
  return quelle === "geraet" || quelle === "keine" || frisch === false || online === false;
}

// ============================================================
//  ② LA FILE DES GESTES (conception §5, §7).
// ============================================================

/** Toute la file, tous comptes : `null` si illisible, `[]` si vide. */
function alleGesten() {
  const r = platteLesen(UNTERWEGS_GESTEN_KEY);
  if (!r.da) return [];
  if (r.kaputt || !r.wert || !Array.isArray(r.wert.gesten)) return null;
  return r.wert.gesten.filter((g) => g && typeof g === "object" && txt(g.ereignisId));
}
function alleGestenSchreiben(liste) {
  const ok = platteSchreiben(UNTERWEGS_GESTEN_KEY, { v: 1, gesten: liste });
  if (ok) gemeldet();
  return ok;
}
const gleichesKonto = (g, konto) => (txt(g && g.konto) || null) === (txt(konto) || null);

/** Les gestes de CE compte, dans l'ordre de leur heure. `null` = illisible. */
export function gestenLesen({ konto = null } = {}) {
  const alle = alleGesten();
  if (alle === null) return null;
  return alle.filter((g) => gleichesKonto(g, konto))
    .sort((a, b) => txt(a.gesteAm).localeCompare(txt(b.gesteAm)));
}

/** Combien de gestes d'AUTRES comptes dorment sur l'appareil : ils ne sont ni
 *  montrés ni envoyés, mais leur existence se dit. `null` = illisible. */
export function fremdeGestenZahl({ konto = null } = {}) {
  const alle = alleGesten();
  if (alle === null) return null;
  return alle.filter((g) => !gleichesKonto(g, konto)).length;
}

/** L'identifiant d'un geste neuf. Le mode client apporte le sien (`kmo-…`),
 *  tiré une fois par trait : il est gardé tel quel. */
export function unterwegsKennungNeu(zufall = null) {
  const roh = typeof zufall === "function" ? txt(zufall())
    : (typeof crypto !== "undefined" && crypto && typeof crypto.randomUUID === "function")
      ? crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;
  return roh ? `unt-${roh}` : "";
}

/**
 *  PRENDRE UN GESTE SANS RÉSEAU. Rend `{ geste }`, `{ geste, wiederholung }`
 *  (même identifiant déjà en file) ou `{ refus }`.
 *
 *  Le geste N'EST PAS appliqué à la fiche locale : la fiche reste celle que
 *  le serveur a donnée, et le geste vit à côté, dans la file. Il ne s'annonce
 *  « erfasst » que s'il est sur le disque : une écriture refusée par le quota
 *  se refuse en le nommant, et le trait reste à l'écran.
 *
 *  Champs attendus (conception §7) : art, dokumentId, wurzel, version,
 *  inhaltSchluessel, pdfEmpreinte, revision, zone, bild, person, kundenName,
 *  angaben, einsaetze, kundenModus, unterschriftenZahl, betreff, zoneLabel,
 *  gesteAm (l'heure de l'appareil AU GESTE, jamais inventée ici), konto.
 */
export function gesteErfassen(g = {}) {
  const art = txt(g.art);
  const dokumentId = txt(g.dokumentId);
  const gesteAm = txt(g.gesteAm);
  if (![GESTE_ART.UNTERSCHREIBEN, GESTE_ART.ZURUECK].includes(art) || !dokumentId || !gesteAm
    || (art === GESTE_ART.UNTERSCHREIBEN && !txt(g.zone))) {
    return { refus: unterwegsRefus("geste_unvollstaendig") };
  }
  if (art === GESTE_ART.UNTERSCHREIBEN && !txt(g.bild)) return { refus: unterwegsRefus("geste_ohne_strich") };
  const alle = alleGesten();
  if (alle === null) return { refus: unterwegsRefus("gesten_unlesbar") };
  const konto = txt(g.konto) || null;
  const ereignisId = txt(g.ereignisId) || unterwegsKennungNeu();
  const schon = alle.find((x) => x.ereignisId === ereignisId);
  if (schon) {
    if (!gleichesKonto(schon, konto)) return { refus: unterwegsRefus("geste_anderes_konto") };
    return { geste: schon, wiederholung: true };
  }
  if (art === GESTE_ART.UNTERSCHREIBEN && alle.some((x) => gleichesKonto(x, konto)
    && x.art === GESTE_ART.UNTERSCHREIBEN && x.dokumentId === dokumentId && txt(x.zone) === txt(g.zone)
    && (x.status === GESTE_STATUS.AUSSTEHEND || x.status === GESTE_STATUS.REEXAMEN))) {
    return { refus: unterwegsRefus("zone_schon_lokal_erfasst", { zone: txt(g.zone) }) };
  }
  const person = g.person && typeof g.person === "object"
    ? { name: txt(g.person.name), maId: txt(g.person.maId || g.person.id) || null, drole: txt(g.person.drole) || null }
    : null;
  const geste = {
    ereignisId, art, konto, dokumentId,
    wurzel: txt(g.wurzel) || dokumentId,
    version: Number(g.version) > 0 ? Number(g.version) : null,
    inhaltSchluessel: txt(g.inhaltSchluessel) || null,
    pdfEmpreinte: txt(g.pdfEmpreinte) || null,
    revision: g.revision == null ? null : Number(g.revision),
    zone: txt(g.zone) || null,
    zoneLabel: txt(g.zoneLabel) || null,
    bild: art === GESTE_ART.UNTERSCHREIBEN ? txt(g.bild) : null,
    person,
    kundenName: txt(g.kundenName),
    angaben: g.angaben && typeof g.angaben === "object" ? g.angaben : null,
    einsaetze: Array.isArray(g.einsaetze) ? g.einsaetze : null,
    kundenModus: g.kundenModus && typeof g.kundenModus === "object" ? g.kundenModus : null,
    unterschriftenZahl: Number.isFinite(Number(g.unterschriftenZahl)) ? Number(g.unterschriftenZahl) : null,
    betreff: txt(g.betreff) || null,
    gesteAm,
    status: GESTE_STATUS.AUSSTEHEND,
    statusAm: gesteAm,
    grund: null, refus: null, empfangAm: null,
    versuche: 0, letzterVersuch: null, wartet: null,
  };
  if (!alleGestenSchreiben([...alle, geste])) return { refus: unterwegsRefus("geste_nicht_gespeichert") };
  return { geste };
}

/** Mettre à jour un geste (la synchronisation). Rend `true` quand c'est écrit. */
export function gesteSetzen(ereignisId, aenderung = {}) {
  const alle = alleGesten();
  if (alle === null) return false;
  const id = txt(ereignisId);
  const i = alle.findIndex((g) => g.ereignisId === id);
  if (i < 0) return false;
  const kopie = alle.slice();
  kopie[i] = { ...alle[i], ...(aenderung && typeof aenderung === "object" ? aenderung : null), ereignisId: id };
  return alleGestenSchreiben(kopie);
}

/** Le panier des gestes écartés. `null` = illisible. */
export function verworfeneGesten({ konto = null } = {}) {
  const r = platteLesen(UNTERWEGS_PAPIERKORB_KEY);
  if (!r.da) return [];
  if (r.kaputt || !r.wert || !Array.isArray(r.wert.eintraege)) return null;
  return r.wert.eintraege.filter((e) => e && e.geste && gleichesKonto(e.geste, konto));
}

/**
 *  ÉCARTER UN GESTE. Un geste ne quitte la file que de deux façons : confirmé
 *  par le serveur, ou écarté par un humain AVEC UN MOTIF, vers le panier, d'où
 *  il revient. Rend `{ eintrag }` ou `{ refus }`.
 */
export function gesteVerwerfen(ereignisId, { konto = null, von = "", grund = "", am = "" } = {}) {
  if (!txt(grund)) return { refus: unterwegsRefus("verwerfen_ohne_grund") };
  const alle = alleGesten();
  if (alle === null) return { refus: unterwegsRefus("gesten_unlesbar") };
  const g = alle.find((x) => x.ereignisId === txt(ereignisId));
  if (!g) return { refus: unterwegsRefus("geste_unbekannt") };
  if (!gleichesKonto(g, konto)) return { refus: unterwegsRefus("geste_anderes_konto") };
  const korb = platteLesen(UNTERWEGS_PAPIERKORB_KEY);
  if (korb.da && (korb.kaputt || !korb.wert || !Array.isArray(korb.wert.eintraege))) {
    return { refus: unterwegsRefus("gesten_unlesbar") };
  }
  const eintraege = korb.da ? korb.wert.eintraege : [];
  const eintrag = { geste: g, verworfen: { von: txt(von) || null, am: txt(am) || null, grund: txt(grund) } };
  // LE PANIER D'ABORD : si la file s'écrivait la première et le panier
  // échouait, le geste n'existerait plus nulle part.
  if (!platteSchreiben(UNTERWEGS_PAPIERKORB_KEY, { v: 1, eintraege: [...eintraege, eintrag] })) {
    return { refus: unterwegsRefus("geste_nicht_gespeichert") };
  }
  if (!alleGestenSchreiben(alle.filter((x) => x.ereignisId !== g.ereignisId))) {
    platteSchreiben(UNTERWEGS_PAPIERKORB_KEY, { v: 1, eintraege });
    return { refus: unterwegsRefus("geste_nicht_gespeichert") };
  }
  return { eintrag };
}

/** Faire revenir un geste écarté dans la file, état `ausstehend`. */
export function gesteWiederherstellen(ereignisId, { konto = null, am = "" } = {}) {
  const korb = platteLesen(UNTERWEGS_PAPIERKORB_KEY);
  if (!korb.da) return { refus: unterwegsRefus("geste_unbekannt") };
  if (korb.kaputt || !korb.wert || !Array.isArray(korb.wert.eintraege)) return { refus: unterwegsRefus("gesten_unlesbar") };
  const id = txt(ereignisId);
  const e = korb.wert.eintraege.find((x) => x && x.geste && x.geste.ereignisId === id);
  if (!e) return { refus: unterwegsRefus("geste_unbekannt") };
  if (!gleichesKonto(e.geste, konto)) return { refus: unterwegsRefus("geste_anderes_konto") };
  const alle = alleGesten();
  if (alle === null) return { refus: unterwegsRefus("gesten_unlesbar") };
  const zurueck = {
    ...e.geste, status: GESTE_STATUS.AUSSTEHEND, statusAm: txt(am) || e.geste.statusAm,
    grund: null, refus: null, wartet: null,
  };
  const ohne = alle.filter((x) => x.ereignisId !== id);
  if (!alleGestenSchreiben([...ohne, zurueck])) return { refus: unterwegsRefus("geste_nicht_gespeichert") };
  platteSchreiben(UNTERWEGS_PAPIERKORB_KEY, { v: 1, eintraege: korb.wert.eintraege.filter((x) => x !== e) });
  return { geste: zurueck };
}

/** Une heure de geste lisible, à Berlin ; `null` quand elle ne se lit pas,
 *  jamais l'heure de maintenant à sa place. */
export function zeitText(iso) {
  const d = new Date(txt(iso));
  if (!txt(iso) || isNaN(d)) return null;
  return d.toLocaleString("de-DE", {
    timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit",
  });
}
