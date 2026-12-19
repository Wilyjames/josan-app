// ============================================================
//  V2 · C2-AUDIT-11 — LES ÉCARTS CORRIGEABLES DU CHAPITRE 11 (audit docs/plan-1217/audit/AUDIT-11.md).
//  Fichier VOISIN de profile.js : il l'importe et ne le modifie pas (profile.js garde sa sortie à l'octet).
//  Clé `concept:v2_audit11_1219` (AUS, porte dans arbeit11Tor.js). Module PUR : aucun import de l'app, ni horloge, ni paie.
//
//  §11 (intro)  rechteAbgleich     — le tableau des 15 profils rapproché des droits RÉELLEMENT configurés (matrice
//                                    injectée : istProfil / ansichtenVon de src/lib/roles.js). Aucun droit créé.
//  §11.1        pilotSicht         — le pilote VOIT les dépendances (engagements) et les délais (Frist du catalogue).
//  §11.2        abwesendeKonten    — une personne peut tenir plusieurs fonctions/comptes : son absence retire TOUS ses
//                                    comptes, et seulement eux (la fonction ne disparaît pas avec un titulaire).
//  §11.2        kapazitaetAusPlagen — la capacité se DÉDUIT des plages de travail disponibles, dans la limite autorisée
//                                    (10 Std. par jour, ArbZG §3) ; plages non lues → « nicht gemessen », jamais 0.
//  §11.2        ersteRisikoFrist   — la première échéance À RISQUE = sans destinataire OU capacité insuffisante/inconnue
//                                    (même règle que resilienz/buero.js:70 ; bueroZwilling ne regardait que la liste ④).
// ============================================================
import { schrittFinden, ERGEBNIS_SCHRITT } from "./profile.js";

const liste = (v) => (Array.isArray(v) ? v : []);
const txt = (v) => (v == null ? "" : String(v).trim());

/** Les 15 profils du tableau §11, ids de src/lib/roles.js (DROLE_LABEL), dans l'ordre du concept. */
export const PROFILE_11 = Object.freeze(["chefin", "teamleiter", "master", "einsatzleiter", "statistiker", "kraftstoff", "fuhrpark",
  "verwaltung", "lohn", "material", "lnb", "projektmanager", "unterkunft", "fahrgemeinschaft", "qm"]);

/** Limite autorisée par jour (ArbZG §3 : au plus 10 Std. de travail par jour ouvré), en minutes. */
export const GRENZE_MIN_TAG = 600;

// ---------------------------------------------------------------- §11 intro
/**
 * rechte = { istProfil(drole) → bool, ansichtenVon(drole) → [vue] } (la matrice réelle) ou null (non lue).
 * → { zeilen:[{ profil, stand, ansichten }], rechteZusaetzlich:[], text }. Seul le NOMBRE de vues sort.
 */
export function rechteAbgleich(rechte = null, profile = PROFILE_11) {
  const lesbar = rechte && typeof rechte.istProfil === "function" && typeof rechte.ansichtenVon === "function";
  const zeilen = liste(profile).map((p) => {
    if (!lesbar) return { profil: p, stand: "nicht gelesen", ansichten: null };
    if (!rechte.istProfil(p)) return { profil: p, stand: "kein Profil in der Rechtematrix", ansichten: null };
    const n = liste(rechte.ansichtenVon(p)).length;
    return { profil: p, stand: n > 0 ? "konfiguriert" : "ohne Ansicht", ansichten: n };
  });
  const ok = zeilen.filter((z) => z.stand === "konfiguriert").length;
  return { zeilen, rechteZusaetzlich: [],
    text: lesbar ? `${ok} von ${zeilen.length} Profilen mit konfigurierten Rechten; die Tabelle schafft kein Recht.` : "Rechte nicht gelesen." };
}

// ---------------------------------------------------------------- §11.1
/**
 * verantwortung = sortie de ergebnisVerantwortung (profile.js:117). → la vue du pilote : pour chaque résultat, le profil
 * qui atteste, l'engagement dont il dépend, le délai du catalogue (Werktage / Std.) et l'état. Aucun droit ajouté.
 */
export function pilotSicht(verantwortung, katalog, zuordnung = ERGEBNIS_SCHRITT) {
  if (!verantwortung || !Array.isArray(verantwortung.beitraege)) return null;
  const zeilen = verantwortung.beitraege.map((b) => {
    const z = zuordnung[b.art];
    const s = z ? schrittFinden(katalog, z.ablauf, z.nr, z.teil) : null;
    const f = s ? s.frist : { werktage: null, std: null };
    const frist = f.std != null ? `${f.std} Std.` : f.werktage != null ? `${f.werktage} Werktage` : "keine Frist im Katalog";
    return { ergebnis: b.ergebnis, profil: b.profil, abhaengigVon: b.engagementId || null, frist, fristStd: f.std ?? null,
      fristWerktage: f.werktage ?? null, status: b.erledigt ? "erledigt" : b.gelesen ? "gelesen" : "offen" };
  });
  const abhaengigkeiten = [...new Set(zeilen.map((z) => z.abhaengigVon).filter(Boolean))].sort()
    .map((e) => ({ engagementId: e, offen: zeilen.filter((z) => z.abhaengigVon === e && z.status !== "erledigt").length }));
  return { pilot: verantwortung.pilot ? verantwortung.pilot.profil : null, rechteZusaetzlich: [], zeilen, abhaengigkeiten,
    text: `${zeilen.filter((z) => z.status !== "erledigt").length} offen · ${abhaengigkeiten.length} abhängige Einsätze.` };
}

// ---------------------------------------------------------------- §11.2
/**
 * personen = [{ person, konten:[kontoId] }] (ids internes, sans nom) ou null. → les comptes à retirer pour les personnes
 * absentes ; null si non lu. Une personne à plusieurs comptes les perd tous ; les autres titulaires restent.
 */
export function abwesendeKonten(personen, abwesendePersonen = []) {
  if (!Array.isArray(personen)) return null;
  const ab = new Set(liste(abwesendePersonen).map(txt));
  return [...new Set(personen.filter((p) => p && ab.has(txt(p.person))).flatMap((p) => liste(p.konten).map(txt)).filter(Boolean))].sort();
}

/**
 * plagen = [{ profil, von, bis }] (minutes, une plage = un jour de travail) ou null ; zeitraum = { von, bis } ;
 * profile = profils à mesurer. → { [profil]: minutes | null } : minutes de plage dans la période, chaque plage plafonnée
 * à `grenzeMinTag`. Plages non lues → null pour chacun (« nicht gemessen »).
 */
export function kapazitaetAusPlagen(plagen, { zeitraum = null, profile = [], grenzeMinTag = GRENZE_MIN_TAG } = {}) {
  const out = {};
  for (const p of liste(profile)) out[txt(p)] = null;
  if (!Array.isArray(plagen)) return out;
  for (const p of liste(profile)) out[txt(p)] = 0;   // plages LUES : un profil sans plage n'a réellement aucune minute
  for (const x of plagen) {
    const p = txt(x && x.profil);
    if (!(p in out) || !Number.isFinite(x.von) || !Number.isFinite(x.bis) || !(x.bis > x.von)) continue;
    const von = zeitraum ? Math.max(x.von, zeitraum.von) : x.von, bis = zeitraum ? Math.min(x.bis, zeitraum.bis) : x.bis;
    if (bis > von) out[p] += Math.min(bis - von, grenzeMinTag);
  }
  return out;
}

/** buero = sortie de bueroZwilling (profile.js:148). → la première échéance à risque (④ sans destinataire ou ③ capacité). */
export function ersteRisikoFrist(buero) {
  if (!buero) return null;
  const kand = [...liste(buero.ohneEmpfaenger).map((x) => ({ ...x, liste: "ohneEmpfaenger" })),
    ...liste(buero.kapazitaet).map((x) => ({ ...x, liste: "kapazitaet" }))].filter((x) => x.frist != null);
  if (!kand.length) return null;
  const r = kand.sort((a, b) => a.frist - b.frist)[0];
  return { frist: r.frist, liste: r.liste, ablauf: r.ablauf, nr: r.nr, profil: r.profil };
}
