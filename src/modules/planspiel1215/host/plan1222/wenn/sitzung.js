// ============================================================
//  PLANSPIEL 1222 · wenn/sitzung.js — UNE SEULE SESSION « Was wäre, wenn? » (audit du Chef AU-6.10, 6.11 ; clé planspiel:plan_konzept_1222).
//  « Wenn? », « Störungen », « Der Zwilling », « Probe » et chaque objet ouvrent LA MÊME simulation, au bon endroit, avec le même départ.
//  Le départ est GELÉ dès le premier événement : la vraie semaine peut changer dessous, la simulation continue sur sa copie et le DIT ;
//  elle ne recalcule que si la personne le demande. Une source lue en retard (null → valeur) complète le départ : ce n'est pas un changement.
//  PUR : ni horloge, ni DOM, ni écriture.
// ============================================================
const liste = (x) => (Array.isArray(x) ? x : []), txt = (x) => (x == null ? "" : String(x));

/** Ce qu'un objet de la ville prépare : { frage, ereignis: { art, ref }, schicht } — rien n'est rejoué avant le choix de la personne, sauf l'objet lui-même. null : pas d'entrée ici. */
const FRAGE_JE_ORT = Object.freeze({
  "rk.stoerung": "person", "org.sinne": "person", "org.sim": null, "zw.tuerme": null,
  "prof.teamleiter": "person", "prof.einsatzleiter": "person", "prof.fuhrpark": "fahrzeug", "prof.unterkunft": "bett", "prof.verwaltung": "nachweis", "prof.projektmanager": "auftrag",
});
const ART_JE_DING = Object.freeze({ person: "person", fahrzeug: "fahrzeug", unterkunft: "bett", baustelle: "baustelle" });
export function startFuer(id) {
  const t = txt(id).trim(); if (!t) return null;
  if (Object.prototype.hasOwnProperty.call(FRAGE_JE_ORT, t)) return { frage: FRAGE_JE_ORT[t] };
  const i = t.indexOf(":"), art = t.slice(0, i), ref = t.slice(i + 1); if (i < 1 || !ref) return null;
  if (art === "schicht") return { frage: null, schicht: ref };
  return ART_JE_DING[art] ? { frage: ART_JE_DING[art], ereignis: { art: ART_JE_DING[art], ref } } : null;
}

const gleich = (a, b) => a === b || JSON.stringify(a) === JSON.stringify(b);
/** Le départ gardé dans `merk.start` : { st, live, uhr, am, nr }. Sans événement : null, l'écran suit la vraie semaine. */
export function halten(merk, ereignisse, live, uhr, am) {
  if (!liste(ereignisse).length) { merk.start = null; return null; }
  const S = merk.start;
  if (!S) { merk.start = { st: live, live, uhr, am, nr: 1 }; return merk.start; }
  if (S.live === live) return S;
  //  ce qui n'était pas encore lu au départ s'ajoute sans bruit ; ce qui était lu reste celui du départ
  const spaet = live ? Object.keys(live).filter((k) => live[k] != null && (!S.st || S.st[k] == null)) : [];
  merk.start = { ...S, live, st: !S.st ? live : spaet.length ? Object.freeze({ ...S.st, ...Object.fromEntries(spaet.map((k) => [k, live[k]])) }) : S.st };
  return merk.start;
}

const QUELLEN = Object.freeze([["antraege", "Abwesenheiten"], ["verf", "Verfügbarkeit"], ["qualis", "Qualifikationen"], ["maDokumente", "Dokumente"], ["schulungen", "Schulungen"], ["fuehrerscheine", "Führerscheine"], ["fuhrpark", "Fuhrpark"], ["unterkuenfte", "Unterkünfte"], ["material", "Material"], ["sd", "Stammdaten"]]);
/** Les Schichten d'une base : id → ce qui compte pour la simulation (horaire, besoin, équipe), dans un ordre stable. */
function schichtBild(b) {
  const m = new Map(), team = new Map();
  for (const z of liste(b.l && b.l.a && b.l.a.eingabe.zuteilungen)) team.set(z.engagementId, [...(team.get(z.engagementId) || []), `${z.ressourceId}/${z.rolle}`]);
  for (const x of liste(b.gezeigt)) m.set(x.engagementId, JSON.stringify([x.baustelle, x.segment.von, x.segment.bis, liste(x.posten).map((p) => [p.funktion, p.anzahl]), (team.get(x.engagementId) || []).sort()]));
  return m;
}
/**
 * Ce qui a changé dans le vrai plan depuis le départ. `alt`, `neu` : bases lues à la MÊME minute (sinon l'heure qui passe se lirait comme un changement).
 * → null (rien) | { schichten, quellen: [noms], text }
 */
export function wasAnders(alt, neu, stAlt, stNeu) {
  if (!alt || !neu || !alt.gelesen || !stAlt || !stNeu) return null;
  if (!neu.gelesen) return null;   // une lecture qui manque un instant n'est pas un changement du plan
  const A = schichtBild(alt), N = schichtBild(neu); let schichten = 0;
  for (const id of new Set([...A.keys(), ...N.keys()])) if (A.get(id) !== N.get(id)) schichten += 1;
  const quellen = QUELLEN.filter(([k]) => stAlt[k] != null && stNeu[k] != null && !gleich(stAlt[k], stNeu[k])).map(([, n]) => n);
  if (!schichten && !quellen.length) return null;
  return { schichten, quellen, text: [schichten ? `${schichten} ${schichten === 1 ? "Schicht" : "Schichten"}` : "", ...quellen].filter(Boolean).join(", ") };
}

/** Un événement de plus dans la session en cours ; le même deux fois = une fois. */
export function dazu(ereignisse, e) { return !e || liste(ereignisse).some((x) => x.id === e.id) ? liste(ereignisse) : [...liste(ereignisse), e]; }

const T = new Intl.DateTimeFormat("de-DE", { timeZone: "Europe/Berlin", day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit" });
export const wannText = (iso) => { const d = new Date(iso); return Number.isFinite(d.getTime()) ? `${T.format(d)} Uhr` : "nicht gelesen"; };
export const uhrKurz = (iso) => { const d = new Date(iso); return Number.isFinite(d.getTime()) ? T.format(d).slice(-5) : ""; };
