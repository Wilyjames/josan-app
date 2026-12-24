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
//  20.11 · sous read_from["planung:vertrag_kontingent_durchgehend_1120"] = "an"
//  (AUS par défaut), ces limites tombent : tolérance réglable, porte d'écriture
//  de la semaine et déblocage durable — src/lib/planung/kontingentDurchgehend.js,
//  écran src/modules/stammdaten/PlanungNachVertrag.jsx.
// ============================================================
import { vertragsWochenstunden } from "../../modules/lohn/vertragsWochen.js";
import { weekAuslastung, effektiveZelle, weekEinsaetze, geplanteSchicht } from "../woche.js";
import { namensSchluessel, clean } from "../format.js";
import { maByName } from "../lohn.js";
import { schalterAn, readFromKarte } from "../schalterKarte.js";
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
  freigabeOk: "Für diese Woche freigeben", automatisch: "im Rahmen — keine Freigabe nötig, die Einplanung läuft automatisch",   /* HF2b 20.11 (ordre du propriétaire) : la Freigabe ne se propose qu'AU-DELÀ de la tolérance */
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

/** 20.11 (écran « Planung nach Vertrag ») : le Soll ET sa source en clair —
 *  `{ sollMin, quelle, ab, vertrag }` ou `null` (kein Vertrag). Même ordre que `wochenSoll`. */
export function wochenSollDetail(sd, ma, montag = null) {
  if (!ma) return null;
  const v = vertragsWochenstunden(sd, ma, montag || null);
  if (v && !v.fehlt && Number(v.stunden) > 0) return { sollMin: Math.round(Number(v.stunden) * 60), quelle: v.quelle, ab: v.ab || null, vertrag: v.vertrag || null };
  const p = planKontingentH(ma);
  return p != null ? { sollMin: Math.round(p * 60), quelle: "plan", ab: null, vertrag: null } : null;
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
export function kontingentUrteil(sd, ma, wochenMin, montag = null, toleranz = null, opt = null) {   // 20.11 : `toleranz` = le réglage d'entreprise (kontingentToleranz) ; null → 15, et le jugement garde sa forme d'hier
  const istMin = Math.max(0, Math.round(Number(wochenMin) || 0));
  const s = wochenSoll(sd, ma, montag);
  if (!s) return { stufe: STUFE.OHNE_VERTRAG, sollMin: null, istMin, prozent: null, quelle: null };
  const { sollMin, quelle } = s;
  const prozent = ((istMin - sollMin) / sollMin) * 100;
  // comparaison entière : pile +15 % reste dans la tolérance, sans erreur de flottant
  const stufe = istMin <= sollMin ? STUFE.FREI
    : istMin * 100 <= sollMin * (100 + (toleranz == null ? KONTINGENT_TOLERANZ_PROZENT : toleranz)) ? STUFE.TOLERANZ : STUFE.UEBER;
  const r = toleranz == null ? { stufe, sollMin, istMin, prozent, quelle } : { stufe, sollMin, istMin, prozent, quelle, toleranz }; return (opt && opt.week ? zweiUrteile(sd, ma, montag, toleranz, opt, r) : null) || r;   // HF 22.11 (clé planung:vertrag_kontingent_monat_1122, AUS = r tel quel) : un contrat au MOIS se juge au mois
}

/** Le message d'un jugement, prêt pour l'écran. `tt` traduit les morceaux fixes. */
export function kontingentText(u, tt = (x) => x) { return kontingentTextKern(u, tt) + monatAnhang(u, tt); } function kontingentTextKern(u, tt) {
  if (!u || !u.stufe) return "";
  if (u.stufe === STUFE.OHNE_VERTRAG) return tt(KONTINGENT_TEXT.ohneVertrag);
  const wort = tt(u.quelle === "plan" ? KONTINGENT_TEXT.kontingent : KONTINGENT_TEXT.vertrag);
  const kopf = u.monat ? monatKopf(u, wort, tt) : `${stundenText(u.istMin)} Std. / ${stundenText(u.sollMin)} Std. ${wort}`;
  if (u.stufe === STUFE.FREI) return kopf;
  const p = `(+${prozentText(u.monat ? u.monat.prozent : u.prozent)} %)`; const tol = u.toleranz == null ? KONTINGENT_TOLERANZ_PROZENT : u.toleranz;   // 20.11 : le réglage d'entreprise (sous AN de planung:vertrag_kontingent_durchgehend_1120)
  if (u.stufe === STUFE.TOLERANZ) return `${kopf} ${p}, ${tt(KONTINGENT_TEXT.toleranz)} ${tol} %`;
  return `${kopf} ${p} — ${tt(KONTINGENT_TEXT.ueber)} ${tol} %`;
}

// ---------- Les interrupteurs (lus à chaque appel ; un banc peut les forcer) ----------
export const kontingentAn = (schalter = null) => { try { return (schalter || schalterAn)(KONTINGENT_SCHALTER) === true; } catch { return false; } };
export const kontingentSperreAn = (schalter = null) => { try { const l = regelungLokal("sperre", schalter); return l !== undefined ? l : (schalter || schalterAn)(KONTINGENT_SPERRE_SCHALTER) === true; } catch { return false; } };   // 20.11 : sous AN de la clé durchgehend, la bascule faite dans CET onglet vaut tout de suite (la carte se relit toutes les 5 min)

// ---------- 20.11 · LES RÉGLAGES D'ENTREPRISE (clé planung:vertrag_kontingent_durchgehend_1120, AUS) ----------
//  La tolérance (entier 0–100, défaut 15) vit dans app_config.read_from[KONTINGENT_TOLERANZ_SCHLUESSEL],
//  écrite par la RPC `vertrag_kontingent_toleranz_setzen` (migration 20261120080000). AUS : 15 en dur.
export const KONTINGENT_DURCHGEHEND_SCHALTER = "planung:vertrag_kontingent_durchgehend_1120";
export const KONTINGENT_TOLERANZ_SCHLUESSEL = "planung:vertrag_kontingent_toleranz_1120";
export const KONTINGENT_TOLERANZ_MAX = 100;
/** Où débloquer (le message de blocage, clé durchgehend AN). */
export const KONTINGENT_FREIGABE_WO = "Freigabe im Bereich „Planung nach Vertrag“ (Stammdaten)";
export const durchgehendSchalterAn = (schalter = null) => { try { return (schalter || schalterAn)(KONTINGENT_DURCHGEHEND_SCHALTER) === true; } catch { return false; } };
/** Une valeur lue → un entier 0–100 ; absente ou invalide → 15. Ne lève jamais. */
export function toleranzLesen(wert) {
  const s = typeof wert === "number" ? String(wert) : (typeof wert === "string" ? wert.trim() : "");
  if (!/^\d{1,3}$/.test(s)) return KONTINGENT_TOLERANZ_PROZENT;
  const n = Number(s);
  return n >= 0 && n <= KONTINGENT_TOLERANZ_MAX ? n : KONTINGENT_TOLERANZ_PROZENT;
}
// Ce que CET onglet vient d'enregistrer (la carte read_from se relit toutes les 5 min) : vaut 6 min.
let lokal = { bis: 0 };
const LOKAL_MS = 6 * 60000;
function regelungLokal(feld, schalter) {
  if (!(feld in lokal) || Date.now() >= lokal.bis || !durchgehendSchalterAn(schalter)) return undefined;
  return lokal[feld];
}
/** Après une écriture réussie (écran des réglages) : `{ sperre?: bool, toleranz?: n }`. */
export function kontingentRegelungGesetzt(neu = {}) { lokal = { ...(Date.now() < lokal.bis ? lokal : {}), ...neu, bis: Date.now() + LOKAL_MS }; }
/** Bancs seulement. */
export function _kontingentRegelungLokalLeeren() { lokal = { bis: 0 }; }
/** La tolérance en vigueur : `null` sous AUS (le jugement d'hier, 15 en dur), sinon le réglage (15 si absent ou invalide). */
export function kontingentToleranz(schalter = null) {
  if (!durchgehendSchalterAn(schalter)) return null;
  const l = regelungLokal("toleranz", schalter);
  if (l !== undefined) return toleranzLesen(l);
  try { return toleranzLesen(readFromKarte()[KONTINGENT_TOLERANZ_SCHLUESSEL]); } catch { return KONTINGENT_TOLERANZ_PROZENT; }
}

// ---------- Le déblocage : par Mitarbeiter et par semaine (modèle arbzgAusnahmeVormerken) ----------
let freigaben = [];
// 20.11 · le hörer d'un déblocage posé à l'écran (kontingentDurchgehend.js) ; `null` le retire.
let freigabeHoerer = null;
export function _kontingentFreigabeHoererSetzen(fn) { freigabeHoerer = typeof fn === "function" ? fn : null; }
const freigabeSchluessel = (maRef, woche) => `${clean(woche)}|${clean(maRef)}`;
/** Pose un déblocage `{ maRef, woche, von, am, name }` (la page le garde ; la trace va au Verlauf). */
export function kontingentFreigabeVormerken(f) {
  if (!f || !clean(f.maRef) || !clean(f.woche)) return null;
  const e = { maRef: clean(f.maRef), woche: clean(f.woche), name: clean(f.name), von: clean(f.von), am: f.am || new Date().toISOString(), ...(f.dauerhaft === true ? { dauerhaft: true } : {}) };   // 20.11 : `dauerhaft` = relue du serveur (clé durchgehend AN seulement)
  freigaben = [...freigaben.filter((x) => freigabeSchluessel(x.maRef, x.woche) !== freigabeSchluessel(e.maRef, e.woche)), e];
  if (freigabeHoerer && f.dauerhaft !== true) { try { freigabeHoerer(e, f); } catch { /* l'enregistrement durable ne retient jamais le geste */ } }   // 20.11 · planung:vertrag_kontingent_durchgehend_1120 (AUS) : kontingentDurchgehend.js l'enregistre au serveur ; AUS → le hörer ne fait rien
  return e;
}
export function kontingentFreigabe(maRef, woche) {
  const k = freigabeSchluessel(maRef, woche);
  return (clean(maRef) && clean(woche) && freigaben.find((x) => freigabeSchluessel(x.maRef, x.woche) === k)) || null;
}
/** Bancs seulement. */
export function _kontingentFreigabenLeeren() { freigaben = []; }
/** 20.11 (clé durchgehend) : retire le déblocage de la page pour (personne, semaine). Rend vrai s'il existait. */
export function kontingentFreigabeEntfernen(maRef, woche) {
  const k = freigabeSchluessel(maRef, woche), n = freigaben.length;
  freigaben = freigaben.filter((x) => freigabeSchluessel(x.maRef, x.woche) !== k);
  return freigaben.length !== n;
}
/** 20.11 (clé durchgehend) : les déblocages de la page pour une semaine (l'écran « Planung nach Vertrag »). */
export function kontingentFreigabenDerWoche(woche) { const w = clean(woche); return freigaben.filter((x) => x.woche === w); }
/** 20.11 (clé durchgehend) : la relecture du serveur remplace les déblocages DURABLES de ces semaines
 *  (un retrait fait ailleurs disparaît) ; un déblocage de cette seule session reste. */
export function kontingentFreigabenErsetzen(wochen, zeilen) {
  const ws = new Set((wochen || []).map(clean).filter(Boolean));
  freigaben = freigaben.filter((x) => !(x.dauerhaft && ws.has(x.woche)));
  for (const z of zeilen || []) kontingentFreigabeVormerken({ ...z, dauerhaft: true });
}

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
  return kontingentUrteil(sd, ma, min, montagVon(week), kontingentToleranz(schalter), { week, name, schalter });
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
  const u = kontingentUrteil(sd, ma, nachher, montagVon(week), kontingentToleranz(schalter), { week: neu, name: eff.name, nurTag: d, schalter });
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
  const wo = durchgehendSchalterAn(schalter) ? ` — ${tt(KONTINGENT_FREIGABE_WO)}` : "";   // 20.11 (clé durchgehend AN) : le message dit où débloquer ; AUS : le texte d'hier
  return { ...basis, erlaubt: false, text: `${text} — ${tt(KONTINGENT_TEXT.gesperrt)}${wo}`, art: "err", freigabeMoeglich: darf };
}

// ============================================================
//  HOTFIX 22.11.2026 · LE CONTRAT AU MOIS SE JUGE AU MOIS.
//  Ordre du propriétaire : « À chaque fois il faut "Für diese Woche freigeben".
//  La Freigabe ne doit entrer en compte que quand les heures de la semaine ou
//  du mois sont déjà dépassées. Ça doit tester sur la Woche et sur le mois. »
//
//  Une Vertragsart est un volume PAR MOIS (40, 80, 100, 168 h). Ramené à la
//  semaine (× 12 / 52) et jugé à la semaine seule, il rendait « über » toute
//  semaine un peu chargée d'un mois pourtant dans le contrat.
//  Sous read_from["planung:vertrag_kontingent_monat_1122"] === "an" (AUS par
//  défaut ; ne vaut qu'avec la clé principale du 19.11 ; fiche
//  docs/schalter/planung-vertrag-kontingent-monat-1122.md) :
//   · contrat au MOIS (quelle « vertragsart ») : le juge est le MOIS civil —
//     heures planifiées du mois (les semaines que l'app a chargées, la semaine
//     jugée remplaçant sa copie) contre les heures du contrat ; ≤ contrat =
//     frei, ≤ + tolérance = toleranz, au-delà = über (Freigabe).
//   · contrat à la SEMAINE (Lohnbuchhaltung, Wochenkontingent du plan) :
//     inchangé.
//   · semaine à cheval : chaque mois avec SES jours ; pour une cellule, le mois
//     du jour posé ; pour un lot, les mois dont les heures montent.
//  Une semaine que l'app n'a pas chargée ne compte pas : le mois peut être
//  sous-compté, jamais sur-compté — aucun blocage inventé.
//  Rien ici n'écrit ni ne lit la paie au-delà de la Vertragsart (lecture seule).
//  Posé en FIN de fichier : les registres de liens comptent les lignes.
// ============================================================
export const KONTINGENT_MONAT_SCHALTER = "planung:vertrag_kontingent_monat_1122";
export const kontingentMonatAn = (schalter = null) => { try { return kontingentAn(schalter) && (schalter || schalterAn)(KONTINGENT_MONAT_SCHALTER) === true; } catch { return false; } };
let wochenBekannt = [];
/** Les semaines que l'app a chargées (posées par `kontingentDurchgehendMerken`, à chaque changement de `data`). */
export function kontingentWochenMerken(weeks) { wochenBekannt = (Array.isArray(weeks) ? weeks : []).filter((w) => w && Array.isArray(w.blocks)); }
const z2 = (n) => String(n).padStart(2, "0");
/** Les minutes planifiées de `k` (clé de nom) dans `week`, par mois civil : Map « AAAA-MM » → minutes. */
function minutenJeMonat(week, k) {
  const m = new Map(); const mo = montagVon(week); if (!mo) return m;
  const [j, mm, t] = mo.split("-").map(Number);
  for (const e of weekEinsaetze(week)) {
    if (!e || !e.name || !geplanteSchicht(e) || namensSchluessel(e.name) !== k) continue;
    const d = new Date(j, mm - 1, t + (Number(e.tag) || 0));
    const key = `${d.getFullYear()}-${z2(d.getMonth() + 1)}`;
    m.set(key, (m.get(key) || 0) + (Number(e.net) || 0));
  }
  return m;
}
const monatDesTags = (week, tag) => { const mo = montagVon(week); if (!mo) return null; const [j, mm, t] = mo.split("-").map(Number); const d = new Date(j, mm - 1, t + tag); return `${d.getFullYear()}-${z2(d.getMonth() + 1)}`; };
const gleicheWoche = (a, b) => (clean(a.tag) && clean(a.tag) === clean(b.tag)) || (montagVon(a) && montagVon(a) === montagVon(b));
/** Les heures du MOIS le plus chargé parmi ceux que la semaine touche, ou `null` (personne sans heure dans la semaine). */
function monatsSumme(k, sollMin, tol, opt) {
  const eigen = minutenJeMonat(opt.week, k);
  let monate = [...eigen.keys()];
  if (Number.isInteger(opt.nurTag)) { const mt = monatDesTags(opt.week, opt.nurTag); monate = monate.filter((x) => x === mt); }
  if (opt.alt) { const vor = minutenJeMonat(opt.alt, k); monate = monate.filter((x) => (eigen.get(x) || 0) > (vor.get(x) || 0)); }
  let m = null;
  for (const mk of monate) {
    let ist = eigen.get(mk) || 0;
    for (const w of [...wochenBekannt, ...wochenExtra.filter((x) => !wochenBekannt.some((y) => gleicheWoche(x, y)))]) if (!gleicheWoche(w, opt.week)) ist += minutenJeMonat(w, k).get(mk) || 0;   // 22.11 (8) : + les semaines du mois relues par la porte
    ist = Math.max(0, Math.round(ist));
    if (!m || ist > m.istMin) m = { schluessel: mk, istMin: ist, sollMin, prozent: ((ist - sollMin) / sollMin) * 100 };
  }
  return m ? { ...m, stufe: stufeVon(m.istMin, sollMin, tol) } : null;
}
const stufeVon = (ist, soll, tol) => (ist <= soll ? STUFE.FREI : ist * 100 <= soll * (100 + tol) ? STUFE.TOLERANZ : STUFE.UEBER);
const RANG = { [STUFE.FREI]: 0, [STUFE.TOLERANZ]: 1, [STUFE.UEBER]: 2 };

// ---------- 22.11 (2) · LE RÉGLAGE « SEMAINE OU MOIS » ET LES DEUX SOMMES ----------
//  Ordre du propriétaire : « S'il faut une Freigabe, on doit savoir pourquoi : la somme du mois ET
//  de la semaine. Il doit y avoir un second réglage : bloquer par rapport au mois ou à la semaine. »
//  read_from["planung:vertrag_kontingent_basis_1122"] (écrit par l'écran « Planung nach Vertrag ») :
//  absent = selon le contrat (au mois → mois, à la semaine → semaine) · "woche" · "monat" ·
//  "beide" (le plus sévère). Ne vaut que sous la clé du mois ; éteinte : rien de tout cela.
//  Un contrat à la semaine jugé au mois : heures de la semaine × 52 / 12 (l'inverse de la règle du 19.11).
export const KONTINGENT_BASIS_SCHLUESSEL = "planung:vertrag_kontingent_basis_1122";
export const KONTINGENT_BASIS = Object.freeze({ VERTRAG: "vertrag", WOCHE: "woche", MONAT: "monat", BEIDE: "beide" });
export const basisLesen = (w) => (w === "woche" || w === "monat" || w === "beide" ? w : "vertrag");
/** Le réglage en vigueur, ou `null` sous AUS. */
export function kontingentBasis(schalter = null) {
  if (!kontingentMonatAn(schalter)) return null;
  const l = regelungLokal("basis", schalter);
  if (l !== undefined) return basisLesen(l);
  try { return basisLesen(readFromKarte()[KONTINGENT_BASIS_SCHLUESSEL]); } catch { return "vertrag"; }
}
/** Le jugement à deux sommes, ou `null` (clé éteinte : le jugement d'hier). `r` = le jugement de la semaine. */
function zweiUrteile(sd, ma, montag, toleranz, opt, r) {
  const schalter = opt.schalter || null;
  if (!kontingentMonatAn(schalter) || !(r.sollMin > 0)) return null;
  const amMonat = r.quelle === "vertragsart";
  const v = amMonat ? vertragsWochenstunden(sd, ma, montag || null) : null;
  const sollMonat = v && Number(v.monat) > 0 ? Math.round(Number(v.monat) * 60) : Math.round((r.sollMin * 52) / 12);
  const tol = toleranz == null ? KONTINGENT_TOLERANZ_PROZENT : toleranz;
  const monat = monatsSumme(namensSchluessel(opt.name || ma.name), sollMonat, tol, opt);
  const woche = { istMin: r.istMin, sollMin: r.sollMin, prozent: r.prozent, stufe: r.stufe };
  const basis = kontingentBasis(schalter) || "vertrag";
  const eff = basis === "vertrag" ? (amMonat ? "monat" : "woche") : basis;
  const grund = !monat || eff === "woche" ? "woche" : eff === "monat" ? "monat"
    : RANG[monat.stufe] > RANG[r.stufe] ? "monat" : RANG[monat.stufe] < RANG[r.stufe] ? "woche" : (amMonat ? "monat" : "woche");
  const beides = { basis, grund, woche, monat };
  if (grund === "woche") return { ...r, beides };
  return { ...r, stufe: monat.stufe, monat: { schluessel: monat.schluessel, istMin: monat.istMin, sollMin: monat.sollMin, prozent: monat.prozent }, beides };
}
const monatName = (schluessel) => { const [j, m] = String(schluessel).split("-"); return `${m}.${j}`; };
/** La semaine juge : le mois est dit à la suite (« · Monat 11.2026: 24,0 h / 40,0 h »). */
function monatAnhang(u, tt) {
  const b = u && u.beides;
  if (!b || b.grund !== "woche" || !b.monat || u.stufe === STUFE.OHNE_VERTRAG) return "";
  return ` · ${tt("Monat")} ${monatName(b.monat.schluessel)}: ${stundenText(b.monat.istMin)} Std. / ${stundenText(b.monat.sollMin)} Std.`;
}
/** POURQUOI une Freigabe : ce qui dépasse, avec les chiffres. Rien ne dépasse (ou clé éteinte) : "". */
export function kontingentGrundText(u, tt = (x) => x) {
  const b = u && u.beides;
  if (!b || u.stufe !== STUFE.UEBER || !b[b.grund]) return "";
  const g = b[b.grund]; const tol = u.toleranz == null ? KONTINGENT_TOLERANZ_PROZENT : u.toleranz;
  const wo = b.grund === "monat" ? `${tt("Im Monat")} ${monatName(g.schluessel)}` : tt("In dieser Woche");
  return `${tt("Freigabe nötig")}: ${wo} ${tt("sind")} ${stundenText(g.istMin)} Std. ${tt("geplant, erlaubt sind")} ${stundenText(g.sollMin)} Std. (+${prozentText(g.prozent)} %, ${tt("Toleranz")} ${tol} %).`;
}
/** L'infobulle d'UNE somme (`was` : "woche" ou "monat"). Somme inconnue : "". */
export function kontingentInfobulle(u, was, tt = (x) => x) {
  const b = u && u.beides; const g = b && b[was];
  if (!g) return "";
  const kopf = was === "monat" ? `${tt("Monat")} ${monatName(g.schluessel)}` : tt("Woche");
  const mehr = g.istMin > g.sollMin ? ` (+${prozentText(g.prozent)} %)` : "";
  return `${kopf}: ${stundenText(g.istMin)} Std. ${tt("geplant")} · ${stundenText(g.sollMin)} Std. ${tt(was === "monat" ? "im Monat" : "Wochenkontingent")}${mehr} — ${tt(b.grund === was ? "maßgeblich" : "nur zur Information")}`;
}
/** « Woche 16,0 h · Monat 11.2026: 32,0 h / 40,0 h Vertrag ». */
function monatKopf(u, wort, tt) {
  const [j, m] = String(u.monat.schluessel).split("-");
  return `${tt("Woche")} ${stundenText(u.istMin)} Std. · ${tt("Monat")} ${m}.${j}: ${stundenText(u.monat.istMin)} Std. / ${stundenText(u.monat.sollMin)} Std. ${wort}`;
}

// 22.11 (8) · les semaines du mois que la page n'a PAS chargées, relues par la porte d'écriture
// (`kontingentMonatSichern`, kontingentDurchgehend.js). Une semaine que la page tient l'emporte toujours.
let wochenExtra = [];
export function kontingentWochenErgaenzen(weeks) { wochenExtra = (Array.isArray(weeks) ? weeks : []).filter((w) => w && Array.isArray(w.blocks)); }
