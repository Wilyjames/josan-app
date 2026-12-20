// ============================================================
//  V2 · concept §11 (l. 831, l. 859, l. 868) — LE BILAN DE L'ORGANISATION, PUR. Clé de l'écran : concept:v2_profile15_ecran_1220
//  (AUS, lue par ansicht/zwilling/schalter.js). Ce module ne lit rien tout seul : tout lui est PASSÉ (bancs : données injectées).
//
//  · l. 831 : le tableau des quinze profils (profile15.js) rapproché des droits RÉELLEMENT configurés (la table des droits
//    lue par l'app, lib/rechteSpeicher.js rechteTabelle). Aucune permission n'est créée ; seul le NOMBRE de vues sort.
//  · l. 859 : fonction, profil, compte et personne sont quatre choses. Une personne peut tenir plusieurs fonctions ;
//    l'absence d'un titulaire ne retire pas la fonction tant qu'un autre compte la porte. Aucune source de comptes / personnes
//    n'est lue par l'app aujourd'hui : sans elle, « nicht gelesen » (jamais 0).
//  · l. 868 : la capacité se déduit des plages de travail (plafond 10 Std. par jour), jamais du nombre de règles.
//    Sans plages lues : « nicht gemessen ».
//  Aucun id technique ne sort (les comptes et personnes ne sont que comptés), aucun montant, aucun motif d'absence, aucune ville.
// ============================================================
import { PROFILE_15, alleProfile } from "./profile15.js";
import { rechteAbgleich, abwesendeKonten, kapazitaetAusPlagen } from "../szenario/arbeit11.js";

export const NICHT_GELESEN = "nicht gelesen";
export const NICHT_GEMESSEN = "nicht gemessen";
const liste = (v) => (Array.isArray(v) ? v : []);
const txt = (v) => (v == null ? "" : String(v).trim());

/**
 * tabelle = Map<permission, Set<profil>> (lib/rechteSpeicher.js rechteTabelle) ou null (pas lue).
 * → { istProfil, ansichtenVon } pour rechteAbgleich, ou null. Seules les permissions « ansicht.* » comptent.
 */
export function rechteQuelle(tabelle) {
  if (!tabelle || typeof tabelle.get !== "function" || typeof tabelle.entries !== "function") return null;
  const bekannt = new Set();
  const ansichten = new Map();
  for (const [recht, profile] of tabelle.entries()) {
    if (!profile || typeof profile[Symbol.iterator] !== "function") continue;
    for (const p of profile) {
      bekannt.add(p);
      if (typeof recht === "string" && recht.startsWith("ansicht.")) {
        if (!ansichten.has(p)) ansichten.set(p, []);
        ansichten.get(p).push(recht);
      }
    }
  }
  if (!bekannt.size) return null;
  return { istProfil: (d) => bekannt.has(d), ansichtenVon: (d) => ansichten.get(d) || [] };
}

/**
 * konten = [{ konto, profil, person }] (ids opaques, jamais montrés) ou null (pas lu) ; abwesend = [person] (« Abwesend », jamais
 * de motif) ou null ; → par profil { stand, konten, personen, mehrfach, besetzt }.
 *   konten  : nombre de comptes portant le profil ; personen : personnes distinctes ;
 *   mehrfach: personnes du profil qui tiennent AUSSI une autre fonction (l. 859 : une personne, plusieurs fonctions) ;
 *   besetzt : « ja » si, abstraction faite des personnes absentes, au moins un compte porte encore la fonction ; null si
 *             l'absence n'est pas lue (ou aucun compte lu) — jamais « nein » par défaut.
 */
export function kontenJeProfil(konten, abwesend = null, profile = PROFILE_15.map((p) => p.profil)) {
  const out = {};
  if (!Array.isArray(konten)) { for (const p of profile) out[p] = { stand: NICHT_GELESEN, konten: null, personen: null, mehrfach: null, besetzt: null }; return out; }
  const zeilen = konten.filter((k) => k && txt(k.profil) && txt(k.konto) && txt(k.person));
  const fehlt = Array.isArray(abwesend) ? new Set(abwesendeKonten(
    [...new Set(zeilen.map((k) => txt(k.person)))].map((person) => ({ person, konten: zeilen.filter((k) => txt(k.person) === person).map((k) => txt(k.konto)) })),
    abwesend) || []) : null;
  const funktionenJe = new Map();
  for (const k of zeilen) { const s = funktionenJe.get(txt(k.person)) || new Set(); s.add(txt(k.profil)); funktionenJe.set(txt(k.person), s); }
  for (const p of profile) {
    const z = zeilen.filter((k) => txt(k.profil) === p);
    const personen = [...new Set(z.map((k) => txt(k.person)))];
    out[p] = { stand: "gelesen", konten: new Set(z.map((k) => txt(k.konto))).size, personen: personen.length,
      mehrfach: personen.filter((x) => funktionenJe.get(x).size > 1).length,
      besetzt: fehlt && z.length ? z.some((k) => !fehlt.has(txt(k.konto))) : null };
  }
  return out;
}

/**
 * Le bilan des 15 profils. eingabe = { tabelle, konten, abwesend, plagen, zeitraum }, tout peut être null.
 * → { text, rechteZusaetzlich: [], zeilen:[{ profil, name, frage, ersteAktion, ergebnisse, hinweis, manuell, rechte:{ stand, ansichten },
 *     konten:{ stand, … }, kapazitaetMin }] } ; kapazitaetMin null = « nicht gemessen ».
 */
export function organisationBild({ tabelle = null, konten = null, abwesend = null, plagen = null, zeitraum = null } = {}) {
  const ids = PROFILE_15.map((p) => p.profil);
  const arbeit = alleProfile({});
  const abgleich = rechteAbgleich(rechteQuelle(tabelle), ids);
  const kj = kontenJeProfil(konten, abwesend, ids);
  const kap = kapazitaetAusPlagen(Array.isArray(plagen) ? plagen : null, { zeitraum, profile: ids });
  const zeilen = arbeit.map((a, i) => ({
    profil: a.profil, name: a.name, frage: a.frage, ersteAktion: a.ersteAktion, ergebnisse: a.ergebnisse, hinweis: a.hinweis, manuell: a.manuell,
    rechte: { stand: abgleich.zeilen[i].stand, ansichten: abgleich.zeilen[i].ansichten },
    konten: kj[a.profil], kapazitaetMin: kap[a.profil] ?? null,
  }));
  return { text: abgleich.text, rechteZusaetzlich: [], zeilen };
}

/** Minutes → « 12,5 Std. » (allemand) ; null → « nicht gemessen ». */
export const kapazitaetText = (min) => (typeof min === "number" && Number.isFinite(min)
  ? `${(Math.round((min / 60) * 10) / 10).toString().replace(".", ",")} Std.` : NICHT_GEMESSEN);
