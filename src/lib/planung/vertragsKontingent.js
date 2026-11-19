// ============================================================
//  HOTFIX 19.11.2026 · PLANUNG NACH VERTRAG (décision du propriétaire).
//
//  « Planifier chaque Mitarbeiter selon son CONTRAT. »
//   ① Le contrat donne un quota d'heures par SEMAINE (lundi → dimanche).
//   ② Au-dessus du quota jusqu'à +15 % : la planification passe, avec un
//      message (« 11,0 h / 10,0 h Vertrag (+10 %), im Toleranzbereich 15 % »).
//   ③ Au-delà de +15 % : un avertissement net.
//   ④ Réglage d'entreprise (AUS) : au-delà de +15 %, l'affectation est
//      refusée ; l'Einsatzleitung (droit `sonder.vertrag_kontingent_freigabe`)
//      peut débloquer CE Mitarbeiter pour CETTE semaine — tracé au Verlauf.
//   ⑤ Sans contrat : une alerte ; le quota saisi dans les Stammdaten
//      (`ma.planKontingentH`, h/semaine) sert alors de contrat.
//
//  D'OÙ VIENT LE QUOTA (lecture seule — rien ici n'écrit la paie) :
//   a. `vertragsWochenstunden` (modules/lohn/vertragsWochen.js) : la saisie
//      de la Lohnbuchhaltung (`sd.vertragsWochenstunden`), sinon la
//      Vertragsart (heures MENSUELLES × 12 / 52). Son défaut de 40 h
//      (`fehlt: true`) n'est PAS un contrat ;
//   b. sinon `ma.planKontingentH` (champ du plan, distinct de la paie) ;
//   c. sinon : `ohne_vertrag`.
//  On n'écrit jamais `ma.vertrag`, `sd.vertragStunden` ni
//  `sd.vertragsWochenstunden` : ils alimentent la paie.
//
//  INTERRUPTEURS (app_config.read_from, AUS par défaut, seul « an » allume) :
//   - `planung:vertrag_kontingent_1119` : messages, avertissement, alerte ;
//   - `planung:vertrag_kontingent_sperre_1119` : le blocage au-delà de +15 %
//     (ne vaut que si la première est aussi allumée).
//  AUS : `kontingentZelle` rend `FREI` sans rien lire — l'écran et
//  l'écriture restent ceux d'hier.
//
//  LIMITE ASSUMÉE (hotfix) : le blocage est jugé à l'ÉCRAN (essai à blanc et
//  `setP`). La porte d'écriture de la semaine (data/repositories/planung.js)
//  et le serveur ne le jugent pas. Le déblocage vit dans la page (comme
//  `arbzgAusnahmeVormerken`) et laisse sa trace au Verlauf.
// ============================================================
import { vertragsWochenstunden } from "../../modules/lohn/vertragsWochen.js";
import { weekAuslastung, effektiveZelle } from "../woche.js";
import { namensSchluessel, clean } from "../format.js";
import { maByName } from "../lohn.js";
import { schalterAn } from "../schalterKarte.js";
import { hatRecht } from "../rechte.js";

export const KONTINGENT_SCHALTER = "planung:vertrag_kontingent_1119";
export const KONTINGENT_SPERRE_SCHALTER = "planung:vertrag_kontingent_sperre_1119";
export const KONTINGENT_FREIGABE_RECHT = "sonder.vertrag_kontingent_freigabe";
/** La tolérance au-dessus du quota, en pour cent (pile 15 % passe encore). */
export const KONTINGENT_TOLERANZ_PROZENT = 15;
export const KONTINGENT_MAX_H = 168;

export const STUFE = Object.freeze({ FREI: "frei", TOLERANZ: "toleranz", UEBER: "ueber", OHNE_VERTRAG: "ohne_vertrag" });

export const KONTINGENT_TEXT = Object.freeze({
  ohneVertrag: "Kein Vertrag hinterlegt — Wochenkontingent in den Stammdaten festlegen",
  toleranz: "im Toleranzbereich",
  ueber: "über dem Toleranzbereich",
  gesperrt: "Einplanung gesperrt — Freigabe durch die Einsatzleitung nötig",
  freigegeben: "von der Einsatzleitung für diese Woche freigegeben",
  vertrag: "Vertrag",
  kontingent: "Wochenkontingent",
  freigabeTitel: "Wochenkontingent überschreiten?",
  freigabeOk: "Für diese Woche freigeben",
});

const PERSONEN_FELDER = Object.freeze(["gemeldet", "abgerechnet"]);
const FREI = Object.freeze({ erlaubt: true, stufe: null, text: "", art: null, freigabeMoeglich: false, urteil: null });

/** « 11,0 » — une décimale, virgule allemande. */
export const stundenText = (min) => ((Number(min) || 0) / 60).toFixed(1).replace(".", ",");
export const prozentText = (p) => { const r = Math.round(p * 10) / 10; return (Number.isInteger(r) ? String(r) : r.toFixed(1).replace(".", ",")); };

/** Le quota saisi au plan pour une personne sans contrat (h/semaine), ou `null`. */
export function planKontingentH(ma) {
  const v = ma && ma.planKontingentH;
  if (v == null || v === "") return null;
  const n = Number(String(v).trim().replace(",", "."));
  return Number.isFinite(n) && n > 0 && n <= KONTINGENT_MAX_H ? n : null;
}

/** Le Soll de la semaine qui commence le lundi `montag` (AAAA-MM-JJ), en minutes :
 *  `{ sollMin, quelle: "eigen"|"vertragsart"|"plan" }`, ou `null` sans contrat ni quota. */
export function wochenSoll(sd, ma, montag = null) {
  if (!ma) return null;
  const v = vertragsWochenstunden(sd, ma, montag || null);
  if (v && !v.fehlt && Number(v.stunden) > 0) return { sollMin: Math.round(Number(v.stunden) * 60), quelle: v.quelle };
  const p = planKontingentH(ma);
  return p != null ? { sollMin: Math.round(p * 60), quelle: "plan" } : null;
}

/** Les Mitarbeiter actifs sans contrat lisible, triés par nom (la section des Stammdaten, sous AN).
 *  Un quota déjà saisi au plan ne fait pas un contrat : la personne reste dans la liste. */
export function maOhneVertrag(sd) {
  return ((sd && sd.mitarbeiter) || [])
    .filter((m) => m && m.id && m.aktiv !== false && !wochenSoll(sd, { ...m, planKontingentH: null }))
    .sort((a, b) => String(a.name || "").localeCompare(String(b.name || ""), "de"));
}

/** LE JUGEMENT PUR. `wochenMin` = les minutes planifiées de la semaine (lundi → dimanche).
 *  Rend `{ stufe, sollMin, istMin, prozent, quelle }` ; `prozent` = dépassement en % (négatif = sous le quota). */
export function kontingentUrteil(sd, ma, wochenMin, montag = null) {
  const istMin = Math.max(0, Math.round(Number(wochenMin) || 0));
  const s = wochenSoll(sd, ma, montag);
  if (!s) return { stufe: STUFE.OHNE_VERTRAG, sollMin: null, istMin, prozent: null, quelle: null };
  const { sollMin, quelle } = s;
  const prozent = ((istMin - sollMin) / sollMin) * 100;
  // comparaison entière : pile +15 % reste dans la tolérance, sans erreur de flottant
  const stufe = istMin <= sollMin ? STUFE.FREI
    : istMin * 100 <= sollMin * (100 + KONTINGENT_TOLERANZ_PROZENT) ? STUFE.TOLERANZ : STUFE.UEBER;
  return { stufe, sollMin, istMin, prozent, quelle };
}

/** Le message d'un jugement, prêt pour l'écran. `tt` traduit les morceaux fixes. */
export function kontingentText(u, tt = (x) => x) {
  if (!u || !u.stufe) return "";
  if (u.stufe === STUFE.OHNE_VERTRAG) return tt(KONTINGENT_TEXT.ohneVertrag);
  const wort = tt(u.quelle === "plan" ? KONTINGENT_TEXT.kontingent : KONTINGENT_TEXT.vertrag);
  const kopf = `${stundenText(u.istMin)} h / ${stundenText(u.sollMin)} h ${wort}`;
  if (u.stufe === STUFE.FREI) return kopf;
  const p = `(+${prozentText(u.prozent)} %)`;
  if (u.stufe === STUFE.TOLERANZ) return `${kopf} ${p}, ${tt(KONTINGENT_TEXT.toleranz)} ${KONTINGENT_TOLERANZ_PROZENT} %`;
  return `${kopf} ${p} — ${tt(KONTINGENT_TEXT.ueber)} ${KONTINGENT_TOLERANZ_PROZENT} %`;
}

// ---------- Les interrupteurs (lus à chaque appel ; un banc peut les forcer) ----------
export const kontingentAn = (schalter = null) => { try { return (schalter || schalterAn)(KONTINGENT_SCHALTER) === true; } catch { return false; } };
export const kontingentSperreAn = (schalter = null) => { try { return (schalter || schalterAn)(KONTINGENT_SPERRE_SCHALTER) === true; } catch { return false; } };

// ---------- Le déblocage : par Mitarbeiter et par semaine (modèle arbzgAusnahmeVormerken) ----------
let freigaben = [];
const freigabeSchluessel = (maRef, woche) => `${clean(woche)}|${clean(maRef)}`;
/** Pose un déblocage `{ maRef, woche, von, am, name }` (la page le garde ; la trace va au Verlauf). */
export function kontingentFreigabeVormerken(f) {
  if (!f || !clean(f.maRef) || !clean(f.woche)) return null;
  const e = { maRef: clean(f.maRef), woche: clean(f.woche), name: clean(f.name), von: clean(f.von), am: f.am || new Date().toISOString() };
  freigaben = [...freigaben.filter((x) => freigabeSchluessel(x.maRef, x.woche) !== freigabeSchluessel(e.maRef, e.woche)), e];
  return e;
}
export function kontingentFreigabe(maRef, woche) {
  const k = freigabeSchluessel(maRef, woche);
  return (clean(maRef) && clean(woche) && freigaben.find((x) => freigabeSchluessel(x.maRef, x.woche) === k)) || null;
}
/** Bancs seulement. */
export function _kontingentFreigabenLeeren() { freigaben = []; }

/** La ligne du Verlauf d'un déblocage (domaine « plan ») : qui, quand, semaine, Mitarbeiter. */
export function kontingentFreigabeEreignis(f, u = null) {
  return { domaene: "plan", aktion: "vertrag_kontingent_freigabe", ref: f.woche, vorher: null, nachher: f.name || f.maRef,
    details: { woche: f.woche, maId: f.maRef, name: f.name || null, von: f.von || null, am: f.am,
      istMin: u ? u.istMin : null, sollMin: u ? u.sollMin : null } };
}

/** La semaine telle qu'elle serait après l'écriture d'une cellule : une copie. */
export function wocheMitZelle(week, bi, pi, d, feld, wert) {
  if (!week || !Array.isArray(week.blocks)) return week;
  const blocks = week.blocks.map((b, i) => {
    if (i !== bi || !b) return b;
    const pers = (b.pers || []).map((r, j) => {
      if (j !== pi || !r) return r;
      const perDay = (r.perDay || []).slice();
      perDay[d] = { ...(perDay[d] || {}), [feld]: wert };
      return { ...r, perDay };
    });
    return { ...b, pers };
  });
  return { ...week, blocks };
}

const montagVon = (week) => {
  const m = week && week.monday; if (!m) return null;
  const s = String(m); if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const d = new Date(m); if (isNaN(d)) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
};
const maVon = (sd, eff) => (eff.maId && ((sd && sd.mitarbeiter) || []).find((m) => m && clean(m.id) === eff.maId)) || maByName(sd, eff.name) || null;

/** Le jugement d'une personne (par son nom) dans une semaine — pour la pastille. `null` sous AUS. */
export function kontingentFuerName({ week, sd, name, schalter = null, auslastung = null } = {}) {
  if (!kontingentAn(schalter) || !clean(name) || !week) return null;
  const ma = maByName(sd, name); if (!ma) return null;
  const min = (auslastung || weekAuslastung(week))[namensSchluessel(name)] || 0;   // `auslastung` : la carte déjà calculée par l'écran (weekH)
  return kontingentUrteil(sd, ma, min, montagVon(week));
}

/**
 *  LA PORTE DE LA CELLULE (synchrone, comme `setP`). Appelée APRÈS les autres gardes.
 *  @returns `{ erlaubt, stufe, text, art: "info"|"warn"|"err"|null, freigabeMoeglich, urteil, maRef, name, woche }`
 *   - `erlaubt:false` seulement si : clé AN, blocage AN, `ueber`, les heures de la personne
 *     MONTENT par ce geste, et aucun déblocage pour (personne, semaine).
 *   - `freigabeMoeglich` : le profil porte le droit de débloquer (l'écran demande alors).
 */
export function kontingentZelle({ week = null, bi = 0, pi = 0, d = 0, feld = "", wert = "", sd = null, drole = null,
  schalter = null, recht = null, tt = (x) => x } = {}) {
  if (!kontingentAn(schalter)) return FREI;
  if (!PERSONEN_FELDER.includes(feld) || !clean(wert) || !week) return FREI;   // retirer un nom ne crée pas de travail
  const neu = wocheMitZelle(week, bi, pi, d, feld, clean(wert));
  const zelle = ((((neu.blocks || [])[bi] || {}).pers || [])[pi] || {}).perDay;
  const eff = effektiveZelle(zelle && zelle[d]);
  if (!eff.name) return FREI;
  const ma = maVon(sd, eff);
  if (!ma) return FREI;   // un nom inconnu : la porte des personnes le juge déjà
  const k = namensSchluessel(eff.name);
  const vorher = weekAuslastung(week)[k] || 0, nachher = weekAuslastung(neu)[k] || 0;
  const woche = clean(week.tag) || montagVon(week) || "";
  const u = kontingentUrteil(sd, ma, nachher, montagVon(week));
  const basis = { stufe: u.stufe, urteil: u, maRef: clean(ma.id) || eff.maId || eff.name, name: eff.name, woche, freigabeMoeglich: false };
  const text = kontingentText(u, tt);
  if (u.stufe === STUFE.FREI) return { ...basis, erlaubt: true, text, art: null };
  if (u.stufe === STUFE.TOLERANZ) return { ...basis, erlaubt: true, text, art: "info" };
  if (u.stufe === STUFE.OHNE_VERTRAG) return { ...basis, erlaubt: true, text, art: "warn" };
  // ueber
  const steigt = nachher > vorher;
  const frei = kontingentFreigabe(basis.maRef, woche);
  if (!kontingentSperreAn(schalter) || !steigt) return { ...basis, erlaubt: true, text, art: "warn" };
  if (frei) return { ...basis, erlaubt: true, text: `${text} · ${tt(KONTINGENT_TEXT.freigegeben)}`, art: "warn", freigabe: frei };
  const darf = !!drole && (recht || hatRecht)(KONTINGENT_FREIGABE_RECHT, drole) === true;
  return { ...basis, erlaubt: false, text: `${text} — ${tt(KONTINGENT_TEXT.gesperrt)}`, art: "err", freigabeMoeglich: darf };
}
