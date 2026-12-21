// ============================================================
//  L'ARCHIVE DES PIÈCES (12.09.2026, décision ⑮). Pur : aucune I/O.
//
//  « Une documentation produite est une pièce figée, numérotée et versionnée,
//  la version suivante nommant ce qui a changé. » Le registre
//  `state:dokumentationen` porte une entrée par version : le numéro
//  (DOK-<Jahr>-<Kürzel>-<nnnn>), la version, l'empreinte du contenu, la
//  gliederung (titres et comptes de lignes, pour nommer la différence), la
//  pièce déposée (le PDF au magasin des fichiers), qui l'a produite et quand.
//  Deux productions du MÊME contenu ne font pas deux versions : l'empreinte
//  les reconnaît. Rien ici ne lit un magasin ; la porte (repository.js) le
//  fait, ce fichier calcule.
// ============================================================
import { clean } from "../../lib/format.js";

export const DOKUMENTATIONEN_KEY = "state:dokumentationen";

/** Le Kürzel de chaque Abteilung dans le numéro de la pièce. */
export const ABK = {
  einsatzleitung: "EL", bestaetigung: "BE", durchfuehrung: "DU", kraftstoff: "KS", material: "MA", fuhrpark: "FP",
  lohn: "LO", verwaltung: "VW", ln: "LN", statistik: "ST", projekte: "PJ", koordination: "KO",
  unterkunft: "UK", fahrgemeinschaft: "FG", unternehmen: "UN", mitarbeiter: "MI",
};

/** Le registre normalisé — jamais `{}` nu. */
export const normArchiv = (r) => ({
  eintraege: r && Array.isArray(r.eintraege) ? r.eintraege.filter(Boolean) : [],
  zaehler: r && r.zaehler && typeof r.zaehler === "object" ? { ...r.zaehler } : {},
});

/** La clé d'une lignée de versions : même Abteilung, même période, même Fokus, même variante. */
export const archivSchluessel = ({ abteilungId, art, schluessel, fokus = "", variante = "" } = {}) =>
  `${clean(abteilungId)}|${clean(art)}|${clean(schluessel)}|${clean(fokus).toLowerCase()}|${clean(variante)}`;

/** Le prochain numéro d'une Abteilung dans l'année : DOK-2026-EL-0007. */
export function naechsteNummer(archiv, abteilungId, jahr) {
  const A = normArchiv(archiv);
  const k = `${jahr}|${ABK[abteilungId] || String(abteilungId || "XX").slice(0, 2).toUpperCase()}`;
  const n = (Number(A.zaehler[k]) || 0) + 1;
  return { nummer: `DOK-${jahr}-${k.split("|")[1]}-${String(n).padStart(4, "0")}`, zaehlerKey: k, n };
}

/** L'empreinte d'un document SANS son numéro, sa version ni son instant de
 *  création : deux générations du même contenu ont la même empreinte. */
export function inhaltsEmpreinte(dok) {
  const kopie = dok && typeof dok === "object"
    ? { ...dok, erstelltAm: undefined, meta: (dok.meta || []).filter(([k]) => !["Nummer", "Version"].includes(k)) }
    : dok;
  const s = JSON.stringify(kopie);
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h.toString(16).padStart(8, "0");
}

/** La gliederung d'un document : titre de section (ebene 1) → lignes de tables. */
export function gliederungVon(dok) {
  const out = {};
  let abschnitt = "Kopf";
  for (const b of (dok && dok.bloecke) || []) {
    if (!b) continue;
    if (b.typ === "abschnitt" && b.ebene === 1) { abschnitt = b.titel; if (out[abschnitt] == null) out[abschnitt] = 0; }
    if (b.typ === "tabelle") out[abschnitt] = (out[abschnitt] || 0) + (b.zeilen || []).length;
  }
  return out;
}

/** Ce qui a changé entre deux gliederungen — en phrases, pour la version suivante. */
export function gliederungUnterschied(alt = {}, neu = {}) {
  const saetze = [];
  for (const [k, v] of Object.entries(neu || {})) {
    if (!(k in (alt || {}))) saetze.push(`Neu: ${k} (${v} Zeilen)`);
    else if (alt[k] !== v) saetze.push(`${k}: ${alt[k]} → ${v} Zeilen`);
  }
  for (const k of Object.keys(alt || {})) if (!(k in (neu || {}))) saetze.push(`Entfallen: ${k}`);
  return saetze;
}

/** La dernière version d'une lignée, ou null. */
export function letzteVersion(archiv, schluessel) {
  const A = normArchiv(archiv);
  const l = A.eintraege.filter((e) => e && e.schluesselLinie === schluessel).sort((a, b) => (a.version || 0) - (b.version || 0));
  return l.length ? l[l.length - 1] : null;
}

/**
 *  Prépare l'entrée d'archive pour un document : rend `{ neu, eintrag, archiv }`.
 *  `neu === false` quand la dernière version porte déjà cette empreinte — la
 *  pièce existe, on la rend telle quelle. Sinon la version suivante, avec ce
 *  qui a changé depuis la précédente (ou « Version 1 »).
 */
export function archivEintragBauen(archiv, { abteilungId, art, schluessel, fokus = "", variante = "", dok, erstelltVon = null, stand = "vorlaeufig", jetzt = new Date(), betraege = false } = {}) {
  const A = normArchiv(archiv);
  const linie = archivSchluessel({ abteilungId, art, schluessel, fokus, variante });
  const fp = inhaltsEmpreinte(dok);
  const alt = letzteVersion(A, linie);
  if (alt && alt.fingerprint === fp) return { neu: false, eintrag: alt, archiv: A };
  const jahr = String(schluessel || "").slice(0, 4) || String(jetzt.getFullYear());
  const nummer = alt ? { nummer: alt.nummer, zaehlerKey: null, n: null } : naechsteNummer(A, abteilungId, jahr);
  const gliederung = gliederungVon(dok);
  const eintrag = {
    id: `${nummer.nummer}-v${alt ? (alt.version || 1) + 1 : 1}`,
    nummer: nummer.nummer, version: alt ? (alt.version || 1) + 1 : 1,
    schluesselLinie: linie, abteilungId: clean(abteilungId), art: clean(art), schluessel: clean(schluessel),
    fokus: clean(fokus), variante: clean(variante), fingerprint: fp, gliederung,
    unterschied: alt ? ((u) => (u.length ? u : ["Inhalt geändert, gleiche Gliederung"]))(gliederungUnterschied(alt.gliederung || {}, gliederung)) : ["Version 1"],   // rev-dokumentation 7 : une version nouvelle dit TOUJOURS pourquoi (comme versionsUnterschied, buch.js)
    erstelltAm: jetzt.toISOString(), von: erstelltVon ? clean(erstelltVon.name) : "", rolle: erstelltVon ? clean(erstelltVon.rolle) : "",
    stand: stand || "vorlaeufig", titel: dok && dok.titel ? String(dok.titel) : "", dateiName: dok && dok.dateiname ? String(dok.dateiname) : "",
    dateiId: null,
    // R33 : la pièce porte-t-elle des montants de paie par personne ? (elle a
    // une fassung sans montants à côté) — l'archive la tait à qui ne les lit pas.
    betraege: !!betraege,
  };
  const zaehler = { ...A.zaehler };
  if (nummer.zaehlerKey) zaehler[nummer.zaehlerKey] = nummer.n;
  return { neu: true, eintrag, archiv: { eintraege: [...A.eintraege, eintrag], zaehler } };
}

/**
 *  29.09.2026 — L'ENTRÉE SE POSE SUR LE CARNET RELU. `archivieren` bâtit son
 *  entrée sur la lecture du DÉBUT (le numéro doit être connu avant que la
 *  pièce qui le porte ne soit dessinée), dépose le PDF, puis écrit. Entre les
 *  deux, d'autres ont pu écrire ce carnet : la porte des AKTE et ses
 *  compteurs « akte|… », une autre Abteilung, un autre appareil. L'entrée se
 *  pose donc sur le carnet RELU, et ce que les autres y ont mis reste.
 *
 *  Un seul cas refuse : quand le numéro ou la version que l'entrée porte a pu
 *  être donné entre-temps. Soit le compteur de SON service et de SON année a
 *  bougé depuis la lecture du début, soit sa lignée a reçu une autre version.
 *  Poser l'entrée donnerait alors deux fois le même numéro. Rend
 *  `{ archiv, konflikt }` : `konflikt` nomme la cause (« zaehler:<clé> »,
 *  « linie:<clé> », « doppelt:<id> ») et `archiv` est alors `null`.
 *
 *  @param frisch  le carnet relu, dans la file de sa clé ;
 *  @param alt     le carnet de la lecture du début ;
 *  @param archiv  ce que `archivEintragBauen` a rendu sur `alt` ;
 *  @param eintrag l'entrée finie, avec sa pièce.
 */
export function archivEintragEinfuegen(frisch, { alt, archiv, eintrag, serverNr = false } = {}) {
  const F = normArchiv(frisch);
  const A = normArchiv(alt);
  const B = normArchiv(archiv);
  const linie = eintrag && eintrag.schluesselLinie;
  const vorher = letzteVersion(A, linie);
  const jetzt = letzteVersion(F, linie);
  if ((vorher ? vorher.id : null) !== (jetzt ? jetzt.id : null)) return { archiv: null, konflikt: "linie:" + linie };
  const gezogen = Object.keys(B.zaehler).filter((k) => B.zaehler[k] !== A.zaehler[k]);
  for (const k of gezogen) {
    if ((Number(F.zaehler[k]) || 0) !== (Number(A.zaehler[k]) || 0) && !(serverNr && !F.eintraege.some((e) => e && e.nummer === eintrag.nummer))) return { archiv: null, konflikt: "zaehler:" + k };   // LOT G 3, suite (11.11.2026) : numéro donné par le serveur — un compteur qui a bougé n'est un conflit que si ce numéro est DÉJÀ porté au carnet (archivNummer.js)
  }
  if (F.eintraege.some((e) => e.id === eintrag.id)) return { archiv: null, konflikt: "doppelt:" + eintrag.id };
  const zaehler = { ...F.zaehler };
  for (const k of gezogen) zaehler[k] = Math.max(Number(F.zaehler[k]) || 0, Number(B.zaehler[k]) || 0);   // LOT G 3, suite : le compteur ne recule jamais sous un numéro déjà donné (sans numéro du serveur, F = A < B : inchangé)
  return { archiv: { eintraege: [...F.eintraege, eintrag], zaehler }, konflikt: null };
}

/** Le document, avec son numéro et sa version dans le Kopf. */
export function mitNummer(dok, eintrag) {
  if (!dok || !eintrag) return dok;
  const meta = (dok.meta || []).filter(([k]) => !["Nummer", "Version"].includes(k));
  return { ...dok, meta: [...meta, ["Nummer", eintrag.nummer], ["Version", String(eintrag.version)]] };
}

/** Les entrées d'archive d'une ou plusieurs Abteilungen, les plus récentes d'abord.
 *  R33 · 27.10.2026 : `siehtBetraege === false` (le lecteur n'a pas
 *  `sonder.verdienst_je_person`) tait les pièces qui portent des montants de
 *  paie par personne. Une entrée d'avant ce drapeau (`betraege` absent) d'une
 *  Mitarbeiter-Chronik se juge sur le profil qui l'a produite : tirée par un
 *  profil qui lit ces montants, elle les porte. */
export function archivFuer(archiv, abteilungIds = null, { siehtBetraege = true, betraegeRollen = [] } = {}) {
  const A = normArchiv(archiv);
  const ids = abteilungIds ? new Set(abteilungIds) : null;
  const mitBetraegen = (e) => e.betraege === true
    || (e.betraege === undefined && e.abteilungId === "mitarbeiter" && clean(e.variante) !== "ohneBetraege" && betraegeRollen.includes(clean(e.rolle)));
  return A.eintraege.filter((e) => (!ids || ids.has(e.abteilungId)) && (siehtBetraege || !mitBetraegen(e)))
    .slice().sort((a, b) => String(b.erstelltAm).localeCompare(String(a.erstelltAm)));
}
