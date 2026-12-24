// ============================================================
//  07.10.2026 · Wortlaut 374 et 375 — LES MARQUES D'UN JOUR DE KASTEN.
//
//  « lorsqu on veut creer un nouveau baustelle l heure doit venir non
//  remplie » (374). Jusqu'ici un jour n'était « planifié » que s'il portait
//  une heure, un Kunde ou une A-Nummer (`tagHatDaten`, et une vingtaine de
//  copies de la même condition) : l'app posait donc « 07:00-15:00 » à la
//  création, faute de quoi la Baustelle disparaissait de la grille. L'heure
//  inventée partait au Lohn, au Leistungsnachweis et chez le Mitarbeiter.
//
//  Le fait « ce jour est planifié » devient une MARQUE, posée par le geste
//  qui crée ou active le jour. L'heure reste vide jusqu'à ce que quelqu'un
//  la tape, et la Schicht se montre incomplète (rouge foncé, lot B).
//
//  Le même objet porte les autres marques que le concept demande au jour :
//    · `ohneMaterial` et `ohneFahrzeug` (Wortlaut 375, réponse 1 : « toutes
//      les infos ») : cocher l'une EST l'information ; le vide n'en est pas.
//    · `kopiertVon` (concept §5.7) : la case dupliquée qui n'a pas encore été
//      adaptée, le jour source en index 0..6, ou `"<tag de semaine>:<index>"`
//      quand la source est dans une autre semaine.
//    · `ursprung` (V2 §5.4, 22.12) : le `sid` de la Schicht dont celle-ci est la copie. Il RESTE quand la case est adaptée.
//
//  STOCKAGE. Un seul champ `marken`, posé seulement quand il reste quelque
//  chose après normalisation : un jour sans marque garde exactement le volume
//  qu'il avait, et une semaine ancienne se relit sans rien perdre ni rien
//  gagner. Même doctrine que le Zusatz (`z`), le Nachweis (`n`) et l'Eigentum.
// ============================================================

import { schalterAn } from "./schalterKarte.js";   // HOTFIX 1119 : la clé d'affichage (fin de fichier)

const oui = (v) => v === true || v === 1 || v === "1" || v === "x" || v === "X";

/** La forme normalisée des marques, ou `null` quand il n'en reste aucune. */
export function markenNormalisieren(roh) {
  if (!roh || typeof roh !== "object") return null;
  const m = {};
  if (oui(roh.geplant)) m.geplant = true;
  if (oui(roh.ohneMaterial)) m.ohneMaterial = true;
  if (oui(roh.ohneFahrzeug)) m.ohneFahrzeug = true;
  const kv = roh.kopiertVon;
  if (Number.isInteger(kv) && kv >= 0 && kv <= 6) m.kopiertVon = kv;
  else if (typeof kv === "string" && /^[^:]{1,40}:[0-6]$/.test(kv.trim())) m.kopiertVon = kv.trim(); if (typeof roh.ursprungSid === "string" && /^s[01]-[a-z0-9-]{1,60}$/.test(roh.ursprungSid)) m.ursprungSid = roh.ursprungSid;   // fix:plan_kopie_ursprung_1222 (concept 5.4) : le sid de la Schicht d'origine d'une copie de Kasten ou de semaine
  if (typeof roh.ursprung === "string" && /^s[01]-[0-9a-z-]{1,60}$/.test(roh.ursprung)) m.ursprung = roh.ursprung;
  const ao = roh.ausfallOrt;   // lohn:ausfall_vor_ort_1224 : « War vor Ort » d'un Ausfall payé, par personne, liée au sid de la Schicht
  if (ao && typeof ao === "object" && typeof ao.sid === "string" && ao.sid.length <= 80 && ao.je && typeof ao.je === "object") {
    const je = Object.fromEntries(Object.entries(ao.je).filter(([k, v]) => k.length > 0 && k.length <= 120 && /^(nein|([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d)$/.test(String(v))));
    if (Object.keys(je).length) m.ausfallOrt = { sid: ao.sid, je };
  }
  return Object.keys(m).length ? m : null;
}

/** Les marques d'un jour, toujours un objet (vide s'il n'y en a pas). */
export function markenVon(D) {
  return markenNormalisieren(D && D.marken) || {};
}

/** LE prédicat unique : ce jour du Kasten est-il planifié ?
 *  Une heure, un Kunde, une A-Nummer, ou la marque posée par le geste qui a
 *  créé ou activé le jour. */
export function tagGeplant(D) {
  if (!D) return false;
  return !!(D.uhrzeit || D.kunde || D.anr || markenVon(D).geplant);
}

/** Écrit (ou retire) une marque sur le jour, en place. Le champ `marken`
 *  disparaît quand il ne reste plus rien. */
export function markeSetzen(D, name, wert) {
  if (!D) return D;
  const m = { ...markenVon(D) };
  if (wert === undefined || wert === null || wert === false || wert === "") delete m[name];
  else m[name] = wert;
  const n = markenNormalisieren(m);
  if (n) D.marken = n; else delete D.marken;
  return D;
}

// ============================================================
//  R34 · W1 (Écran-Test, Zwischenbericht 4) — UNE LIGNE VIDE N'EST PAS UN
//  JOUR À PROUVER. Une Restzeile du plan (KW44, « ECRAN-TEST Mannheim ») :
//  un titre, un client ou une ANR, mais PERSONNE et AUCUNE heure. `tagGeplant`
//  la dit planifiée — juste pour le plan (le besoin existe) —, et la chaîne
//  de preuve (LN/RE), le Postfach et l'audit en faisaient un jour « à
//  prouver ». La règle vit ICI, une fois : un jour se prouve s'il est
//  planifié ET qu'il porte une heure ou au moins une personne.
// ============================================================
/** Quelqu'un est-il posé sur ce jour du bloc (gemeldet ou abgerechnet) ? */
export function tagBesetzt(b, d) {
  return ((b && b.pers) || []).some((p) => {
    const x = p && p.perDay && p.perDay[d];
    return !!(x && (String(x.gemeldet || "").trim() || String(x.abgerechnet || "").trim()));
  });
}
/** Le bloc prévoit-il des postes ce jour-là (une fonction posée), occupés ou non ? */
export function tagHatPositionen(b, d) {
  return ((b && b.pers) || []).some((p) => {
    const x = p && p.perDay && p.perDay[d];
    return !!(x && String(x.funktion || "").trim());
  });
}
/** Le jour `d` du bloc `b` exige-t-il un Nachweis (LN, RE, pièce) ? */
export function tagNachweisbar(b, d) {
  const D = (b && b.days && b.days[d]) || null;
  if (!tagGeplant(D)) return false;
  if (tagBesetzt(b, d)) return true;
  // R34 · W1-Rest (Retest 3.4, KW45 « Musterstadt ») : des POSTES prévus
  // (une fonction posée) mais personne dessus — une demande, pas un travail.
  if (tagHatPositionen(b, d)) return false;
  return !!String(D.uhrzeit || "").trim();
}
/** R35 · W1-Rest (Retest Staging S2, KW45 « 32 Baustellen-Tage · 1 Schicht ») —
 *  ce que la Wochenbilanz et la file « ohne LN/RE » COMPTENT : un jour planifié
 *  où une PERSONNE est posée, ou dont le LN / la RE existe déjà. Ni des postes
 *  sans personne, ni une heure sans ligne de personne. Plus étroit que
 *  `tagNachweisbar`, qui garde ses lecteurs (Rechnung, dossiers, Postfach). */
export function tagZaehltAlsBaustellentag(b, d) {
  const D = (b && b.days && b.days[d]) || null;
  if (!tagGeplant(D)) return false;
  return tagBesetzt(b, d) || !!(String(D.ln || "").trim() || String(D.re || "").trim());
}

// ============================================================
//  HOTFIX 19.11.2026 · « planung:tag_mit_personen_sichtbar_1119 » (fiche
//  docs/schalter/planung-tag-mit-personen-sichtbar-1119.md). Règle du
//  propriétaire : aucune Schicht planifiée ne doit disparaître de
//  l'Einsatzplanung / Einsatzleitung.
//
//  Mesuré en prod (KW46 b9:t6, trois personnes ; KW45 b14:t6, deux) : un jour
//  qui porte des PERSONNES mais ni heure, ni Kunde, ni A-Nr., ni marque
//  « geplant » n'avait pas de carte. Le plan leur avait été envoyé.
//
//  AUS (absente, autre valeur, carte illisible) : rien ne change.
//  AN : pour l'AFFICHAGE seulement, un tel jour est une Schicht visible
//  (« ohne Uhrzeit », incomplète). `tagGeplant` ne change pas : la paie,
//  le Zeitbefund, le LN et toutes les écritures gardent leur chemin.
// ============================================================

export const TAG_MIT_PERSONEN_SICHTBAR = "planung:tag_mit_personen_sichtbar_1119";
let sichtbarForciert = null;
/** Vrai seulement si la clé vaut « an » (ou si un banc l'a forcée). */
export function tagMitPersonenSichtbarAn() {
  if (sichtbarForciert !== null) return sichtbarForciert;
  try { return schalterAn(TAG_MIT_PERSONEN_SICHTBAR) === true; } catch { return false; }
}
/** Banc seulement : `true`/`false` force la clé, `null` rend la main à la carte. */
export function tagMitPersonenSichtbarSetzen(an) { sichtbarForciert = an == null ? null : !!an; }
/** AFFICHAGE : le jour `d` du bloc `b` n'est montré QUE par la clé — pas
 *  planifié (`tagGeplant` faux) mais au moins une personne posée. Faux sous AUS. */
export function tagNurMitPersonen(b, d) {
  const D = (b && b.days && b.days[d]) || null;
  if (!D || tagGeplant(D)) return false;
  return tagMitPersonenSichtbarAn() && tagBesetzt(b, d);
}
/** AFFICHAGE : ce jour est-il une Schicht à montrer ? `tagGeplant` sous AUS. */
export function tagSichtbar(b, d) {
  return tagGeplant((b && b.days && b.days[d]) || null) || tagNurMitPersonen(b, d);
}

// V2 · §5.4 (22.12.2026, fiche docs/schalter/concept-v2-identitaet-1222.md) — UNE COPIE CONNAÎT SON ORIGINE.
export const IDENTITAET_SCHALTER = "concept:v2_identitaet_1222";
export function identitaetAn() {
  try { return schalterAn(IDENTITAET_SCHALTER) === true; } catch { return false; }
}
/** Le jour copié `D` est la copie de la Schicht `sid`. AUS : rien n'est posé ; une origine déjà là, qui ne serait plus la
 *  bonne, part. Rend un jour neuf si quelque chose change, sinon le même. */
export function mitUrsprung(D, sid) {
  if (!D) return D;
  const soll = identitaetAn() && sid && tagGeplant(D) ? String(sid) : null;
  if (!soll && !(D.marken && D.marken.ursprung)) return D;
  return markeSetzen({ ...D }, "ursprung", soll);
}
