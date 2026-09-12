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
export function archivEintragBauen(archiv, { abteilungId, art, schluessel, fokus = "", variante = "", dok, erstelltVon = null, stand = "vorlaeufig", jetzt = new Date() } = {}) {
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
    unterschied: alt ? gliederungUnterschied(alt.gliederung || {}, gliederung) : ["Version 1"],
    erstelltAm: jetzt.toISOString(), von: erstelltVon ? clean(erstelltVon.name) : "", rolle: erstelltVon ? clean(erstelltVon.rolle) : "",
    stand: stand || "vorlaeufig", titel: dok && dok.titel ? String(dok.titel) : "", dateiName: dok && dok.dateiname ? String(dok.dateiname) : "",
    dateiId: null,
  };
  const zaehler = { ...A.zaehler };
  if (nummer.zaehlerKey) zaehler[nummer.zaehlerKey] = nummer.n;
  return { neu: true, eintrag, archiv: { eintraege: [...A.eintraege, eintrag], zaehler } };
}

/** Le document, avec son numéro et sa version dans le Kopf. */
export function mitNummer(dok, eintrag) {
  if (!dok || !eintrag) return dok;
  const meta = (dok.meta || []).filter(([k]) => !["Nummer", "Version"].includes(k));
  return { ...dok, meta: [...meta, ["Nummer", eintrag.nummer], ["Version", String(eintrag.version)]] };
}

/** Les entrées d'archive d'une ou plusieurs Abteilungen, les plus récentes d'abord. */
export function archivFuer(archiv, abteilungIds = null) {
  const A = normArchiv(archiv);
  const ids = abteilungIds ? new Set(abteilungIds) : null;
  return A.eintraege.filter((e) => !ids || ids.has(e.abteilungId)).slice().sort((a, b) => String(b.erstelltAm).localeCompare(String(a.erstelltAm)));
}
