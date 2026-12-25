// ============================================================
//  Z1 · CORRECTIONS APRÈS L'AUDIT (13.12.2026) — LES LECTURES DU LEITSTAND COMPLET ET DES OBJECTIFS DU CH. 11
//  (clés zwilling:leitstand_voll_1213 et zwilling:fristen_wirken_1213). AUS : rien n'est lu.
//   · le Wochenplan : semaine passée, en cours, suivante (le curseur de temps) ;
//   · state:ln (LN), state:ist (le STATUT de Freigabe seul — aucune heure de l'Ist, aucun montant n'est gardé) ;
//   · les projets et le LV (lvCockpitLesen : Lose, Abrufe — les quantités ; les cloches lvAlarmeTracker) ;
//   · le Soll (zwilling_soll_lesen), l'historique hebdomadaire (zwilling_kette_woche_lesen), les Fristen réglées ;
//   · pour les objectifs : Ziele de la Koordination, Befunde (statut), Vorschuss-Anträge (statut et date ; le montant
//     est retiré dès la lecture).
//  Une lecture tombée : null (« nicht gemessen »), jamais un zéro. Les portes rendent { … } ou { fehler, code }.
// ============================================================
import { useEffect, useState } from "react"; import { flushSync } from "react-dom"; import { nichtAllesGeladen } from "../../../lib/planUngelesen.js"; import { leseFehlerFuer } from "../../../lib/leseFehler.js"; import { periodeJetonAn, jetonKasse, periodeStand, periodeWert } from "../../../lib/hotfixPeriode1215.js";   /* HOTFIX 15.12 hotfix:periode_jeton_1215 (R28) : AUS, rien */
import { leitstandAn, fristenWirkenAn } from "./schalter.js"; import { kontoOhneAkteAn, kontoOhneAkteLesen, KONTO_OHNE_AKTE_PROFILE } from "../../verwaltung/kontoOhneAkte1214.js";
import { ketteLnSchirmAn, wochenMitLnSchirm } from "../../ln/ketteLnSchirm1223.js"; import { lesungFertig } from "../../../lib/lesungVollstaendig1222.js"; import { useLesungVollstaendig } from "../../../lib/useLesungVollstaendig1222.js";   // C2-PLAN-QUELLEN 1222 (fix:lesung_vollstaendig_1222, AUS : le même objet)
import { q1KonzeptAn } from "../q1Konzept/q1Konzept.js";   // Q1 #42
import { messungAn } from "../messung/schalter.js"; import { messungProfil } from "./reglerMessung.js";   // MESURE (13.12) : clé zwilling:messung_alles_1213
import { montagVon, montageZwischen, tagFuerMontag, sollLesen } from "../stundenKetteLaden.js";
import { wochenZeile, ketteVoll } from "./kette.js";
import { wahrheitAn, nurAbschlussStatus } from "../kettePremium/wahrheit.js"; import { bedingungVorlauf } from "./fristenWirken.js"; import { ketteHistorieAn, historieNachtragen } from "../../../lib/hotfixKetteHistorie1216.js"; import { nurAnsehen } from "../../../lib/planspielRecht1223.js";   // ligne 12 · FIX-CHIFFRES 16.12 B1 (AUS : rien)

async function echtesRpc(name, args) {
  const { supabase } = await import("../../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}
const NOCHMAL_MS = 900;
/** Der Server antwortet nicht (kein Fehlercode der Datenbank, also kein Nein) : noch einmal fragen lohnt. N6 24.12 : nur Lesungen, nie ein Schreiben. */
const netzPanne = (e) => !String((e && e.code) || "");
export async function tor(name, args, rpc = echtesRpc) {
  try { const d = await rpc(name, args); return d == null ? { fehler: true, code: "" } : d; }
  catch (e0) { let e = e0; if (/_lesen$/.test(name) && netzPanne(e0)) { await new Promise((r) => setTimeout(r, NOCHMAL_MS)); try { const d = await rpc(name, args); return d == null ? { fehler: true, code: "" } : d; } catch (e1) { e = e1; } }
    return { fehler: true, code: String((e && e.code) || "") }; }
}

export const REFUS = Object.freeze({
  "55000": "Diese Ansicht ist gerade ausgeschaltet.",
  "42501": "Nur die Geschäftsführung oder der Administrator kann das festlegen.",
  "22023": "Dieser Wert ist nicht gültig — bitte prüfen.",
  "23514": "Dieses Glied wird noch nicht gemessen — ein Soll hätte keine Grundlage.",
});
export const refusText = (r) => { const c = String((r && r.code) || ""), t = REFUS[c] || "Nicht gespeichert — bitte erneut versuchen."; return c === "42501" ? nurAnsehen(t) : t; };

/** Les portes serveur de la clé. */
export function leitstandPorten(rpc = echtesRpc) {
  const t = (n, a) => tor(n, a, rpc);
  return {
    historieLesen: () => t("zwilling_kette_woche_lesen", {}),
    historieSpanne: (wochen = HISTORIE_WOCHEN) => t("zwilling_kette_woche_spanne", { p_wochen: wochen }),   // Q6 15.6 (clé zwilling:q6_konzept_1213)
    hebelRejeu: (element, wert, tage = 28) => t("zwilling_hebel_rejeu", { p_element: element, p_wert: wert, p_tage: tage }),   // Q6 15.11 (clé zwilling:q6_konzept_1213)
    ersatzOffen: () => t("zwilling_ersatz_offene", {}),   // Q6 16.3 (clé zwilling:q6_konzept_1213) : les Ausfälle ouverts, trois options chacun
    vorausblickFakten: (wochen = 8) => t("zwilling_vorausblick_fakten", { p_wochen: wochen }),   // Q6 16.6 : la prévision tirée de la file
    vorwarnungMelden: () => t("zwilling_vorwarnung_melden", {}),   // Q6 annexe 6 : un préavis avant l'écart (frist aujourd'hui / demain)
    titulare: () => t("zwilling_q6_titulare", {}),   // Q6 15.14 : qui porte chaque profil (Leitung ; noms, absent sans motif)
    historieSchreiben: (montag, glieder) => t("zwilling_kette_woche_schreiben", { p_montag: montag, p_glieder: glieder }),
    async sollSetzen({ ziel, geste, wert = null, einheit = null, abgeleitet = null }) {
      const r = await t("zwilling_leitstand_soll_setzen", { p_ziel: ziel, p_geste: geste, p_wert: wert, p_einheit: einheit, p_abgeleitet: abgeleitet });
      if (!r.fehler) await verlauf("zwilling_soll", ziel, null, { geste, wert, einheit });
      return r;
    },
    autonomieMelden: (katalogId, ref, ergebnis) => t("zwilling_autonomie_melden", { p_katalog_id: katalogId, p_ref: ref, p_ergebnis: ergebnis }),
    autonomieEinheitlich: () => t("zwilling_autonomie_einheitlich", {}),
    fristenWirksam: () => t("zwilling_fristen_wirksam", {}),
    // lot F2B : la cinquième boucle (prévision d'une semaine à venir, une fois ; lecture prévisions + Ist)
    prognoseSchreiben: (montag, glieder) => t("zwilling_prognose_schreiben", { p_montag: montag, p_glieder: glieder }),
    lernenLesen: () => t("zwilling_lernen_lesen", {}),
  };
}

async function verlauf(aktion, ref, vorher, nachher) {
  try {
    const { logEreignis, verlaufAkteur } = await import("../../../lib/verlauf.js");
    const a = (() => { try { return verlaufAkteur(); } catch { return null; } })();
    await logEreignis({ domaene: "system", aktion, akteur: (a && a.name) || "", rolle: (a && a.drole) || "", ref, vorher, nachher });
  } catch { /* le journal du serveur garde la trace */ }
}

const plus = (iso, n) => { const d = new Date(`${iso}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

async function wochenLesen3(heute, M = null) {
  const mo = montagVon(heute);
  return wochenLesenZwischen(plus(mo, -7), plus(mo, wahrheitAn() ? Math.max(7, bedingungVorlauf()) : 7), M);   // ligne 12 (HF1) : sous la clé, le plan lu couvre le Vorlauf des conditions
}
/** Les semaines du plan dont le lundi est entre `von` et `bis` (inclus). wochenLesen3 = ±1 semaine ; Q6 15.6 : la spanne du curseur. */
async function wochenLesenZwischen(von, bis, M = null) {   // M : les modules déjà prêts (perf:planspiel_schnell_1222) ; sinon import(), comme hier
  const { planungRepository, wochenLesen } = M ? M.planung : await import("../../../data/repositories/planung.js");
  const { dayDate, isoDay } = M ? M.dates : await import("../../../lib/dates.js");
  const idx = await planungRepository.listWeeks();
  if (!Array.isArray(idx)) return null;
  const gesucht = new Set(montageZwischen(von, bis).map(tagFuerMontag).filter(Boolean));
  const treffer = idx.filter((t) => gesucht.has(t));
  const alle = (await wochenLesen(treffer.length ? treffer : idx)).filter(Boolean);
  return alle.filter((w) => { const m = w && w.monday ? dayDate(w.monday, 0) : null; const iso = m ? isoDay(m) : ""; return iso >= von && iso <= bis; });
}

/** K11 23.12 — la même spanne en deux temps : d'abord les semaines dont la Kette a besoin (`nah`), rendues à `erst`, puis les autres. L'index n'est lu qu'une fois, chaque semaine aussi. */
export async function wochenLesenNahZuerst({ von, bis, nahVon, nahBis }, erst, { planung = null, dates = null, pause = weiterMalen } = {}) {
  const [{ planungRepository, wochenLesen }, { dayDate, isoDay }] = await Promise.all([planung || import("../../../data/repositories/planung.js"), dates || import("../../../lib/dates.js")]);
  const lies = async (l) => (l.length ? await wochenLesen(l) : []), gesucht = montageZwischen(nahVon, nahBis).map(tagFuerMontag).filter(Boolean);
  const [idx, vorweg] = await Promise.all([planungRepository.listWeeks(), lies(gesucht)]); if (!Array.isArray(idx)) return null;   // les semaines proches partent avec l'index ; une semaine que l'index ne connaît pas ne compte pas
  const tags = (a, b) => { const g = new Set(montageZwischen(a, b).map(tagFuerMontag).filter(Boolean)); return idx.filter((t) => g.has(t)); };
  const nah = tags(nahVon, nahBis), alle = tags(von, bis), rest = alle.filter((t) => !nah.includes(t)); if (!nah.length) return wochenLesenZwischen(von, bis);
  const w1 = nah.map((t) => vorweg[gesucht.indexOf(t)]); erst(w1.filter(Boolean)); await pause();
  const w2 = await lies(rest), je = new Map([...nah.map((t, i) => [t, w1[i]]), ...rest.map((t, i) => [t, w2[i]])]);
  return alle.map((t) => je.get(t)).filter((w) => { const m = w && w.monday ? dayDate(w.monday, 0) : null; const iso = m ? isoDay(m) : ""; return iso >= von && iso <= bis; });
}
/** Rendre la main au navigateur : la Kette se dessine avant que 30 semaines de plus soient dépliées. Onglet caché : pas d'image, pas d'attente. */
const weiterMalen = () => new Promise((ok) => { const w = typeof window !== "undefined" ? window : null, uhr = setTimeout(ok, 250); if (w && typeof w.requestAnimationFrame === "function") w.requestAnimationFrame(() => setTimeout(() => { clearTimeout(uhr); ok(); }, 0)); });

/** Le statut de Freigabe seul : { [id de case]: { st } } — rien d'autre n'est gardé de state:ist. */
export function nurFreigabeStatus(ist) {
  if (!ist || typeof ist !== "object") return null;
  const out = {};
  for (const [k, v] of Object.entries(ist)) if (v && typeof v === "object") out[k] = { st: v.st != null ? String(v.st) : (v.abgleich != null ? String(v.abgleich) : "") };
  return out;
}
/** L'Ist-Zeit relevée ou non, par case — un simple témoin, aucune heure n'est gardée (fix:stundenkette_wahrheit_1213). */
export function nurIstErfasst(ist) {
  if (!ist || typeof ist !== "object") return null;
  const out = {};
  for (const [k, v] of Object.entries(ist)) if (v && typeof v === "object" && String(v.von || "").trim() && String(v.bis || "").trim()) out[k] = { von: "erfasst", bis: "erfasst" };
  return out;
}
/**
 * Revue d'intégration 13.12 (fix:stundenkette_wahrheit_1213) : les magasins du constat, lus EXPLICITEMENT (sGetStand) —
 * une lecture tombée = null (« nicht gemessen »), jamais un zéro. Le Leitstand mesurait Durchgeführt depuis le marqueur
 * global du plan, posé à {} au démarrage même quand la lecture tombe : 0 h affichées pour une semaine non saisie.
 */
export async function wahrLesenLeitstand({ stand = null, mitIst = true } = {}) {
  const lies = stand || (await import("../../../lib/storage.js")).sGetStand;
  const eins = async (k) => { try { let r = await lies(k, null); if (r && r.gefallen) { await new Promise((w) => setTimeout(w, NOCHMAL_MS)); r = await lies(k, null); } return r && !r.gefallen && r.wert && typeof r.wert === "object" ? r.wert : null; } catch { return null; } };
  const [durch, ist, anwesen, abschluss] = await Promise.all([eins("state:durchfuehrung"), mitIst ? eins("state:ist") : Promise.resolve(null), eins("state:anwesen"),
    mitIst ? eins("state:monatsabschluss") : Promise.resolve(null)]);   // ligne 31 : la clôture du mois, statut seul (comme la Kette der Stunde)
  return { durch, ist: nurIstErfasst(ist), anwesen, abschluss: nurAbschlussStatus(abschluss) };
}

/** Les Vorschuss-Anträge sans montant. */
export const ohneBetrag = (antraege) => (Array.isArray(antraege) ? antraege.map((a) => (a ? { id: a.id, typ: a.typ, status: a.status, createdAt: a.createdAt, deletedAt: a.deletedAt } : a)) : null);

/**
 * Lot F2B — les sources des objectifs restés sans mesure, lues pour le SEUL profil qui les porte (ou la Leitung pour la
 * Diagnose et les fiches). Chaque lecture tombée : null (« nicht gemessen »). Les montants (Unterkunft : contrats) ne
 * sortent jamais de la mesure ; les Ereignisse du Fuhrpark sont réduits à typ, statut et date ; rien de la santé.
 */
export async function f2bQuellenLesen(profil, { weeks = null, lv = null, sGet, rpc = echtesRpc, kontenListe } = {}) {
  const sicher = (p) => Promise.resolve().then(() => p()).catch(() => null);
  const leitung = profil == null || profil === "chefin" || profil === "master";
  const q = {};
  if (leitung) {
    q.diagnose = await sicher(async () => { const r = await rpc("client_fehler_uebersicht", { p_tage: 14 }); return Array.isArray(r) ? r : null; });
    q.schalter_fiche = await sicher(async () => {
      const { readFromKarte } = await import("../../../data/backendFlag.js");
      const index = (await import("./fichenIndex.json")).default;
      return { readFrom: readFromKarte(), index };
    });
  }
  if (KONTO_OHNE_AKTE_PROFILE.includes(profil) && kontoOhneAkteAn()) q.konto_akte = await sicher(() => kontoOhneAkteLesen({ sGet, liste: kontenListe })); if (profil === "projektmanager" && lv && Array.isArray(lv.projekte)) q.ausser_lv = { projekte: lv.projekte, nachtraege: lv.nachtraege || [] };   /* concept #253 (début de ligne) : clé AN seulement ; AUS : rien lu, la forme d'hier */
  if (profil === "statistiker") q.wirtschaft = lv && Array.isArray(lv.projekte) ? { projekte: lv.projekte } : null;
  if (profil === "fuhrpark") {
    q.schaden = await sicher(async () => {
      const s = await sGet("state:fuhrpark", null);
      if (!s || typeof s !== "object" || !Array.isArray(s.ereignisse)) return null;
      return { ereignisse: s.ereignisse.map((e) => (e ? { id: e.id, typ: e.typ, panneStatus: e.panneStatus, schadenArt: e.schadenArt, meldungAm: e.meldungAm, datum: e.datum, createdAt: e.createdAt, geloescht: e.geloescht } : e)) };
    });
  }
  if (profil === "unterkunft") {
    const uk = await sicher(async () => {
      const { unterkunftRepository, unterkunftZuordnungRepository, unterkunftVertragRepository } = await import("../../unterkunft/repository.js");
      const [u, z, v] = await Promise.all([unterkunftRepository.liste(), unterkunftZuordnungRepository.liste().catch(() => null), unterkunftVertragRepository.liste().catch(() => null)]);
      return Array.isArray(u) ? { unterkuenfte: u, zuordnungen: z, vertraege: v } : null;
    });
    q.uk_leer = uk;
    q.uk_anpassung = uk && Array.isArray(weeks) ? { weeks, unterkuenfte: uk.unterkuenfte } : null;
  }
  if (profil === "material") q.miete = await sicher(async () => { const s = await sGet("state:material", null); return s && Array.isArray(s.miete) ? { miete: s.miete, weeks } : null; });
  if (profil === "fahrgemeinschaft") q.fahrt_person = await sicher(async () => { const s = await sGet("state:fahrgemeinschaften", null); return s && Array.isArray(s.fahrgemeinschaften) ? { fahrgemeinschaften: s.fahrgemeinschaften } : null; });
  for (const k of Object.keys(q)) if (q[k] == null) q[k] = undefined;
  return q;
}

/** Le Versandtermin des LN (ln_mail_einstellungen), lu seulement si le versand automatique existe. */
async function lnVersandLesen() {
  const { lnMailAn } = await import("../../projekte/lnVersand/lnVersandDaten.js");
  if (!lnMailAn()) return null;
  const { supabase } = await import("../../../supabase.js");
  const { data, error } = await supabase.from("ln_mail_einstellungen").select("projekt_key,aktiv,plan");
  return error || !Array.isArray(data) ? null : data.map((x) => ({ projekt_key: String(x.projekt_key), aktiv: x.aktiv === true, plan: x.plan && typeof x.plan === "object" ? x.plan : {} }));
}

/** K2 23.12 : la croix LN de chaque jour d'après l'écran LN (ses trois lectures : LN, Stammdaten, Dokumente). Une des deux dernières tombée : sans elle. */
const lnSchirmQuellen = (sGet) => { const still = (p) => p.catch(() => null); return Promise.all([still(sGet("app:stammdaten", null)), still((async () => {
    const [{ queryClient }, { dokumenteListeAbfrage }] = await Promise.all([import("../../../data/queryClient.js"), import("../../../lib/dokument/listenLeser.js")]);
    return queryClient.fetchQuery(dokumenteListeAbfrage());
  })())]); };
async function wochenNachLnSchirm(weeks, lnState, sGet, quellen = lnSchirmQuellen(sGet)) {
  const [stamm, dokumente] = await quellen;
  return wochenMitLnSchirm(weeks, lnState, stamm, Array.isArray(dokumente) ? dokumente : null);
}

/** 24.12 : krank ou en congé accordé = pas « bestätigt ». `abw` : la lecture lancée avec les autres (ketteAbwesend1224.js) ; tombée : les semaines telles quelles. */
const abwesendVorab = (sGet) => import("../../abwesenheit/ketteAbwesend1224.js").then(async (m) => { const g = await m.abwesendeLesen(sGet); return (weeks) => m.wochenMitAbwesenden(weeks, g); }).catch(() => (weeks) => weeks);

/**
 * Tout ce que lit le Leitstand complet. `porten`, `lesen` : bancs et scène.
 * → { weeks, lnState, istState, projekte, lvMeldungen, soll, historie, fristen, quellen, stand }
 */
export async function leitstandLesen(heute, { porten = leitstandPorten(), profil = null, standLeser = null, messungLeser = null, vorziehen = null, zuerst = null, kette = null, bild = null } = {}) {   // vorziehen : perf:planspiel_schnell_1222 (host/schnell1222.js) ; absent : l'ordre d'hier
  const M = (typeof vorziehen === "function" && vorziehen.module && vorziehen.module()) || null; const { sGet: sGetRoh } = M ? M.storage : await import("../../../lib/storage.js"); const sGet = async (k, d) => { const v = await sGetRoh(k, d); const f = v === d ? leseFehlerFuer(k) : null; if (!f || f.abgelehnt === true) return v; await new Promise((w) => setTimeout(w, NOCHMAL_MS)); return sGetRoh(k, d); };   // N6 24.12 : eine gefallene Quelle einmal nachholen
  const sicher = (p) => p.catch(() => null); const merke = zuerst || ((_, p) => p);   // S5-LAGE 23.12 : ce qui est lu se montre d'abord (zuerst1223.js ; AUS : rien)
  const leitung = profil == null || profil === "chefin" || profil === "master";
  if (q6An() && porten.vorwarnungMelden) vorwarnungNachMeldung(porten.vorwarnungMelden); const schnell = leitstandSchnellAn(); if (schnell) leitstandVorladen(); const vorab = schnell ? { wahr: wahrheitAn() ? wahrLesenLeitstand({ stand: standLeser, mitIst: leitung }) : null, f2b: leitung ? f2bQuellenLesen(profil, { weeks: null, lv: null, sGet }).catch(() => ({})) : null, e: leitung && q1KonzeptAn() ? sicher((async () => { const { erreichbarkeitLesen } = await import("../../notifications/erreichbarkeit.js"); return erreichbarkeitLesen(); })()) : null } : null;   // Q6 annexe 6 : sans attendre — la porte ne lève jamais (tor), la lecture n'en dépend pas
  const vorn = typeof vorziehen === "function" ? vorziehen({ lnVersand: q1KonzeptAn() ? () => lnVersandLesen() : null, messung: messungAn() && !messungLeser ? () => import("../messung/laden.js").then((m) => m.messungPorten().lesen(messungProfil(profil) || null)) : null }) : null;
  // K11 23.12 — `kette(daten)` : la Kette der Stunde et ses tuiles n'attendent que LEURS sources (six semaines, LN, Ist, Projekte, Soll, Verlauf, Versandtermin) ; la mesure, les constats et les 30 autres semaines suivent. Absent : l'ordre d'hier.
  const fruehe = typeof kette === "function" && leitung && vorab && vorab.wahr && q6An() ? { lnVersand: q1KonzeptAn() && !vorn ? sicher(lnVersandLesen()) : null } : null; let nahDa = () => {}; if (fruehe) fruehe.weeks = new Promise((ok) => { nahDa = ok; });
  const welle = [
    sicher(q6An() ? (() => { const x = spanne(heute), mo = montagVon(heute); return fruehe ? wochenLesenNahZuerst({ ...x, nahVon: plus(mo, -7), nahBis: plus(mo, Math.max(7, bedingungVorlauf())) }, nahDa) : wochenLesenZwischen(x.von, x.bis, M); })() : wochenLesen3(heute, M)),   // Q6 15.6 : le curseur libre (AUS : ±1 semaine)
    sicher(sGet("state:ln", null)),
    leitung ? sicher(sGet("state:ist", null)) : Promise.resolve(null),
    merke("lv", leitung || profil === "projektmanager" || profil === "statistiker" ? sicher((async () => { const { lvCockpitLesen } = M ? M.lvCockpit : await import("../../projekte/lvCockpit.js"); return lvCockpitLesen(); })()) : Promise.resolve(null)),
    sicher(sollLesen()),
    q6An() ? porten.historieSpanne() : porten.historieLesen(),   // Q6 15.6 : 26 semaines (AUS : 12, la porte d'hier)
    fristenWirkenAn() ? porten.fristenWirksam() : Promise.resolve(null),
    profil === "teamleiter" || profil === "chefin" ? sicher(sGet("state:koordination", null)) : Promise.resolve(null),
    profil === "statistiker" ? sicher(sGet("state:statistik_befunde", null)) : Promise.resolve(null),
    profil === "lohn" || profil === "chefin" ? sicher((async () => { const { sonstigeAntraegeRepository } = await import("../../antraege/repository.js"); return sonstigeAntraegeRepository.uebersicht(); })()) : Promise.resolve(null),
    q6An() && porten.ersatzOffen ? sicher(porten.ersatzOffen()) : Promise.resolve(null),   // Q6 16.3 (AUS : rien n'est lu)
    q6An() && porten.vorausblickFakten ? sicher(porten.vorausblickFakten()) : Promise.resolve(null),   // Q6 16.6 (AUS : rien n'est lu)
  ];
  merke("weeks", fruehe ? Promise.race([fruehe.weeks, welle[0]]) : welle[0]);   // les étapes 1 à 3 : les semaines proches suffisent, dès qu'elles sont là
  const lnTermin = () => (fruehe && fruehe.lnVersand) || (vorn ? (fruehe ? (fruehe.lnVersand = sicher(vorn.nehmen("lnVersand", lnVersandLesen))) : vorn.nehmen("lnVersand", lnVersandLesen)) : lnVersandLesen());
  if (fruehe) ketteZuerst({ welle, vorab, nah: Promise.race([fruehe.weeks, welle[0]]), lnVersand: q1KonzeptAn() ? lnTermin() : null, heute, sGet }).then((d) => { if (d) kette(d); }).catch(() => { /* la lecture entière suit */ });
  const abw = abwesendVorab(sGet), schirm = ketteLnSchirmAn() && (leitung || typeof bild === "function") ? lnSchirmQuellen(sGet) : null;   // Z1 24.12 : parties avec les autres, pas après elles
  if (typeof bild === "function") bildZuerst({ welle, wahr: vorab ? vorab.wahr : null, f2b: vorab ? vorab.f2b : null, schirm, abw, leitung, heute, sGet }).then(bild, () => bild(null));
  const [weeks, lnState, ist, lv, soll, hist, fr, koord, bef, antr, ersatz, vorausblick] = await Promise.all(welle);
  const wahr = vorab ? await vorab.wahr : wahrheitAn() ? await wahrLesenLeitstand({ stand: standLeser, mitIst: leitung }) : null;
  // Q1 #42 (zwilling:q1_konzept_1213) : qui est actif sans compte dans l'app (push_erreichbarkeit, plan.select) — les CLÉS seules
  let kontoFehltMa;
  if (leitung && q1KonzeptAn()) {
    const e = vorab ? await vorab.e : await sicher((async () => { const { erreichbarkeitLesen } = await import("../../notifications/erreichbarkeit.js"); return erreichbarkeitLesen(); })());
    kontoFehltMa = ohneKontoVon(e);
  }
  // Q1 #56 (zwilling:q1_konzept_1213) : le Versandtermin des LN (ln_mail_einstellungen : projet, actif, Zeitplan) — rang 2 du
  // Soll du maillon 5. Lu seulement si le versand automatique existe (ln:mail_ms_1203) ; refusé ou absent : null.
  let lnVersand;
  if (q1KonzeptAn()) {
    lnVersand = await sicher(lnTermin());
    if (lnVersand === undefined) lnVersand = null;
  }
  // MESURE (13.12, clé zwilling:messung_alles_1213) : AUS → rien lu, et l'objet rendu reste celui d'hier (pas de champ).
  const mitMessung = messungAn();
  const messung = mitMessung
    ? await (messungLeser ? messungLeser({ profil: messungProfil(profil), heute, lv }) : import("../messung/laden.js").then((m) => m.messungLesen(messungProfil(profil), { heute, lv, ...(vorn ? { porten: { lesen: (p) => vorn.nehmen("messung", () => m.messungPorten().lesen(p), (r) => !(r && r.nichtFreigegeben)) } } : {}) }))).catch(() => null)
    : null;
  let lvMeldungen = null;
  if (lv && Array.isArray(lv.projekte)) {
    try {
      const { lvAlarmeTracker } = await import("../../projekte/alarmZentrale.js");
      lvMeldungen = lvAlarmeTracker(lv.projekte, { reg: lv.reg, zuordnung: lv.zuordnung, nachtraege: lv.nachtraege, trackerAn: true, heute }).meldungen;
    } catch { lvMeldungen = null; }
  }
  const f2b = vorab && vorab.f2b ? await vorab.f2b : await f2bQuellenLesen(profil, { weeks: Array.isArray(weeks) ? weeks : null, lv, sGet }).catch(() => ({}));   // lot F2B
  const wochenLn = (await abw)(Array.isArray(weeks) && lnState && typeof lnState === "object" && ketteLnSchirmAn() ? await wochenNachLnSchirm(weeks, lnState, sGet, schirm || undefined) : weeks);   // K2 23.12 (fix:kette_ln_schirm_1223, AUS : les semaines lues)
  return lesungFertig({
    weeks: Array.isArray(wochenLn) ? wochenLn : null,
    lnState: lnState && typeof lnState === "object" ? lnState : null,
    istState: nurFreigabeStatus(ist),
    wahr,
    projekte: lv && Array.isArray(lv.projekte) ? lv.projekte : [],
    lvMeldungen,
    soll: soll && !soll.fehler ? soll : null,
    historie: hist && !hist.fehler ? hist : null,
    fristen: fr && !fr.fehler && Array.isArray(fr.fristen) ? fr.fristen : null,
    ...(kontoFehltMa !== undefined ? { kontoFehltMa } : {}),   // Q1 #42 : clé AN seulement (AUS : la forme d'hier)
    ...(lnVersand !== undefined ? { lnVersand } : {}),         // Q1 #56 : clé AN seulement
    quellen: {
      ziele: koord && Array.isArray(koord.ziele) ? koord.ziele : undefined,
      // JUMEAU-2 (24.12.2026) : le magasin des Befunde naît au premier Befund ; absent et lu sans erreur = aucun Befund (lu et vide), plus « Die Quelle ist gerade nicht gelesen. »
      befunde: bef && Array.isArray(bef.befunde) ? bef.befunde : profil === "statistiker" && bef == null && !leseFehlerFuer("state:statistik_befunde") ? [] : undefined,
      vorschuss: antr && Array.isArray(antr.antraege) ? ohneBetrag(antr.antraege) : undefined,
      lv_erschoepft: lvMeldungen || undefined,
      ...f2b,   // lot F2B : diagnose, schalter_fiche, ausser_lv, schaden, uk_anpassung, uk_leer, wirtschaft, miete, fahrt_person
    },
    stand: new Date().toISOString(),
    ...(q6An() ? { ersatz: Array.isArray(ersatz) ? ersatz : null,   // Q6 16.3 : AUS, ces clés n'existent pas (à l'octet)
      vorausblick: vorausblick && !vorausblick.fehler && Array.isArray(vorausblick.regeln) ? vorausblick : null } : {}),   // Q6 16.6
    ...(mitMessung ? { messung } : {}),
  }, { mitIst: leitung, heute });
}

/** Les clés de `e.ohne_konto` seules (Q1 #42). */
const ohneKontoVon = (e) => (e && Array.isArray(e.ohne_konto) ? e.ohne_konto.map((x) => String((x && x.ma) || "")).filter(Boolean) : null);
/**
 * K11 23.12 — ce que la Kette et ses tuiles montrent, dès que LEURS sources sont lues. Mêmes sources, mêmes valeurs qu'à la fin : jamais un chiffre provisoire.
 * Une source tombée, une semaine tombée, l'état de l'app pas encore là : null, et la lecture entière le dira avec sa raison.
 */
async function ketteZuerst({ welle, vorab, nah, lnVersand, heute, sGet }) {
  const abw = abwesendVorab(sGet), schirm = ketteLnSchirmAn() ? lnSchirmQuellen(sGet) : null;   // parties avec les autres, pas après elles
  const [weeks, lnState, ist, lv, soll, hist, wahr, e, termin] = await Promise.all([nah, welle[1], welle[2], welle[3], welle[4], welle[5], vorab.wahr, vorab.e, lnVersand]);
  if (!Array.isArray(weeks) || !weeks.length || !lnState || typeof lnState !== "object" || !ist || !lv || !Array.isArray(lv.projekte) || !soll || soll.fehler || !hist || hist.fehler || !wahr) return null;
  const wochenLn = (await abw)(schirm ? await wochenNachLnSchirm(weeks, lnState, sGet, schirm) : weeks);
  const d = await lesungFertig({ weeks: wochenLn, lnState, istState: nurFreigabeStatus(ist), wahr, projekte: lv.projekte, lvMeldungen: null, soll, historie: hist, fristen: null,
    ...(q1KonzeptAn() ? { kontoFehltMa: ohneKontoVon(e), lnVersand: termin === undefined ? null : termin } : {}), quellen: {}, stand: new Date().toISOString() }, { mitIst: true, heute });
  return d.weltFehlt || d.gefallen || d.wochenGefallen || !Array.isArray(d.weeks) ? null : d;
}

/**
 * Z1 24.12 — ce que la PREMIÈRE image de la ville prend au Leitstand (planspielFassung/direkt/teile/quellen.js) : le plan, les LN, la Durchführung, et pour la Leitung les erreurs
 * de l'app. Relevé au banc : sans tout le reste, les maisons de cette image sont les mêmes, valeur par valeur. Une de ces sources tombée : null, et l'image attend la lecture entière.
 */
async function bildZuerst({ welle, wahr, f2b, schirm, abw, leitung, heute, sGet }) {
  const [weeks, lnState, w, f] = await Promise.all([welle[0], welle[1], wahr, f2b]);
  if (!Array.isArray(weeks) || !weeks.length || !lnState || typeof lnState !== "object" || !w || !w.durch || (leitung && !(f && f.diagnose))) return null;
  const wochenLn = (await abw)(schirm ? await wochenNachLnSchirm(weeks, lnState, sGet, schirm) : weeks);
  const d = await lesungFertig({ weeks: wochenLn, lnState, istState: null, wahr: w, projekte: [], lvMeldungen: null, soll: null, historie: null, fristen: null, quellen: f || {}, stand: new Date().toISOString() }, { mitIst: false, heute });
  return d.weltFehlt || d.gefallen || d.wochenGefallen || !Array.isArray(d.weeks) ? null : d;
}

/** La semaine close d'avant, écrite une fois dans l'historique si elle n'y est pas encore (le premier compte qui ouvre). */
export async function vorwocheSichern(daten, heute, { porten = leitstandPorten() } = {}) {
  if (!daten || !Array.isArray(daten.weeks) || nichtAllesGeladen() || !daten.historie || (daten.gefallen && daten.gefallen.length)) return null; if (ketteHistorieAn()) { const { dayDate: dd, isoDay: id } = await import("../../../lib/dates.js"); return historieNachtragen(daten, heute, { rechnen: (mo) => { const w = daten.weeks.filter((x) => { const m = x && x.monday ? dd(x.monday, 0) : null; return m && id(m) === mo; }); if (!w.length) return null; const v = ketteVoll(w, { lnState: daten.lnState, istState: daten.istState, projekte: daten.projekte, bis: plus(mo, 6), ganzeWoche: true, stand: daten.stand, wahr: daten.wahr || null }); return v.gemessen.has(1) ? wochenZeile(mo, v.kette) : null; }, porten: { historieSchreiben: porten.historieSchreiben, historieKorrigieren: porten.historieKorrigieren || ((m, g, gr) => tor("zwilling_kette_woche_korrigieren", { p_montag: m, p_glieder: g, p_grund: gr })) } }); }   /* FIX-CHIFFRES 16.12 B1 (hotfix:kette_historie_1216) : les semaines closes < 21 jours recalculées, écrites ou réécrites avec trace ; AUS : la suite, l'écriture d'hier */
  const vor = plus(montagVon(heute), -7);
  if ((daten.historie.zeilen || []).some((z) => z && z.montag === vor)) return null;
  const { dayDate, isoDay } = await import("../../../lib/dates.js");
  const w = daten.weeks.filter((x) => { const m = x && x.monday ? dayDate(x.monday, 0) : null; return m && isoDay(m) === vor; });
  if (!w.length) return null;
  const v = ketteVoll(w, { lnState: daten.lnState, istState: daten.istState, projekte: daten.projekte, bis: plus(vor, 6), ganzeWoche: true, stand: daten.stand, wahr: daten.wahr || null });
  if (!v.gemessen.has(1)) return null;
  return porten.historieSchreiben(vor, wochenZeile(vor, v.kette).glieder);
}

/** Q11 (13.12.2026) — UNE lecture en vol par (jour, profil). La Lage monte le Leitstand ET ProfilZieleVoll : chacun
 *  appelait leitstandLesen (Wochenplan ×3 semaines, Soll, historique…) et vorwocheSichern, soit tout en double et
 *  l'écriture de l'historique deux fois (mesuré, scène q11 : 4 lectures doublées à chaque ouverture de la Lage).
 *  Le second appelant reçoit la MÊME promesse tant que la première n'est pas revenue — même résultat, une seule
 *  lecture. Revenue, elle est oubliée : l'ouverture suivante relit. Un geste `neu()`, des portes ou un lecteur
 *  donnés relisent toujours eux-mêmes. Banc : src/__tests__/q11-perf-1213/leitstand-eine-lesung.test.jsx */
const LAUFEND = new Map();
export function geteilteLesung(schluessel, f) {
  const p = LAUFEND.get(schluessel);
  if (p) return p;
  const q = Promise.resolve().then(f).finally(() => { if (LAUFEND.get(schluessel) === q) LAUFEND.delete(schluessel); });
  LAUFEND.set(schluessel, q);
  return q;
}

/** Lot F2B — la prévision de la semaine SUIVANTE (maillons 1-3, plan en prévision), écrite une fois avant la semaine. */
export async function prognoseSichern(daten, heute, { porten = leitstandPorten() } = {}) {
  if (!daten || !Array.isArray(daten.weeks) || nichtAllesGeladen()) return null;   // A4 24.12 : écrite une fois ; une lecture tombée → elle attend
  const naechste = plus(montagVon(heute), 7);
  const { dayDate, isoDay } = await import("../../../lib/dates.js");
  const w = daten.weeks.filter((x) => { const m = x && x.monday ? dayDate(x.monday, 0) : null; return m && isoDay(m) === naechste; });
  if (!w.length) return null;
  const v = ketteVoll(w, { projekte: daten.projekte, vorschau: true });
  const g = {};
  for (const nr of [1, 2, 3]) { const x = v.kette.glieder[nr - 1]; if (x && x.gemessen && x.wirksam != null) g[nr] = Math.round(x.wirksam * 10) / 10; }
  if (g[1] == null) return null;
  return porten.prognoseSchreiben(naechste, g);
}

/** La porte de lecture des scènes et des bancs (null : la vraie lecture). */
let LESER = null;
export const leitstandLeserSetzen = (f) => { LESER = typeof f === "function" ? f : null; };

/** K11 23.12 : ce qui est là en premier, dit à qui le montre — quel que soit l'écran qui a lancé la lecture partagée. */
const FRUEH = new Map();   // jour|profil → { wert, ohren }
const fruehFuer = (k) => { let f = FRUEH.get(k); if (!f) { f = { wert: null, ohren: new Set() }; FRUEH.set(k, f); } return f; };

/** La lecture partagée et ses deux écritures d'historique : lancée par l'écran, ou un peu avant lui (leitstandVorab). */
const GELAUFEN = new Set();   // FONCTIONS-1 25.12 : dieser Tag ist in dieser App schon gelesen und gesichert (tagesLauf1225.js fragt)
export const leitstandGelaufen = (heute, profil) => GELAUFEN.has(`${heute}|${profil}`);
async function leitstandLauf(heute, profil, P, fr) {
  const r = await leitstandLesen(heute, { porten: P, profil, zuerst: zuerstFuer(heute, profil), ...(fr ? { kette: (x) => { fr.wert = x; for (const o of [...fr.ohren]) o(x); } } : {}), ...(appTempoAn() || zwillingEinsAn() ? { vorziehen: leitstandVorziehen } : {}) }); if (r && !r.weltFehlt && !(r.gefallen && r.gefallen.length)) GELAUFEN.add(`${heute}|${profil}`);   /* perf:app_tempo_1223 : Versandtermin et Messung partent avec la première vague, plus l'un après l'autre (AUS : l'ordre d'hier) */
  if ((profil === "chefin" || profil === "master") && leitstandSchnellAn()) { Promise.resolve().then(() => vorwocheSichern(r, heute, { porten: P })).catch(() => {}).then(() => prognoseSichern(r, heute, { porten: P })).catch(() => {}); return r; } if (profil === "chefin" || profil === "master") { try { await vorwocheSichern(r, heute, { porten: P }); } catch { /* l'historique attend la prochaine ouverture */ } }
  if (profil === "chefin" || profil === "master") { try { await prognoseSichern(r, heute, { porten: P }); } catch { /* la prévision attend la prochaine ouverture */ } }   // lot F2B
  return r;
}
/**
 *  S5 24.12 (clé josan:zwilling_eins_1223) — LA LECTURE PART AVANT L'ÉCRAN. La Lage s'ouvrait, puis la Kette commençait à lire : une à deux secondes de vide au téléphone.
 *  La même lecture, la même porte (`geteilteLesung` / `zeitGarde`) : l'écran qui se monte trouve celle-ci en route, ou finie, et n'en lance pas une seconde. Rien de plus n'est lu.
 *  Un autre profil ou un autre jour à l'écran : elle ne lui est pas donnée. Elle ne lève jamais.
 */
export function leitstandVorab(heute, profil, { porten = null, lauf = leitstandLauf } = {}) {
  try {
    if (!heute || (profil !== "chefin" && profil !== "master") || !leitstandAn() || !zwillingEinsAn() || LESER) return null;
    const schl = `${heute}|${profil}`, f = () => geteilteLesung(schl, () => lauf(heute, profil, porten || leitstandPorten(), fruehFuer(schl)));
    return Promise.resolve(zwillingSchnell1216An() ? zeitGarde(schl, f) : f()).catch(() => null).finally(() => { fruehFuer(schl).wert = null; });
  } catch { return null; }
}

/** Le crochet : { daten, neu }. AUS : jamais rien lu. */
export function useLeitstandDaten(heute, { lesen: eigen = null, profil = null, porten = null, zuerst = false } = {}) {
  const an = leitstandAn();
  const lesen = eigen || LESER;
  const [d, setD] = useState(null); const pj = periodeJetonAn(); const [kasse] = useState(jetonKasse);   /* HOTFIX 15.12 (R28) : le jeton de requête, par jour lu */
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!an) return undefined;
    let lebt = true; const j = pj ? kasse.ziehen(heute) : null;
    // `zuerst` (la Kette en haut de la Lage) : ses chiffres dès qu'ils sont là ; la lecture entière les remplace. Une relecture garde ce qui est à l'écran.
    const mitFrueh = !lesen && !porten && n === 0 && zwillingEinsAn(), fr = mitFrueh ? fruehFuer(`${heute}|${profil}`) : null; let ganz = false;
    const frueh = (x, gleich = flushSync) => { if (lebt && !ganz && x && (!j || kasse.gilt(j, heute))) { gleich(() => setD((alt) => alt || (j ? periodeStand(j, x) : x))); zahlenDa(); } }; if (fr && zuerst) { fr.ohren.add(frueh); if (fr.wert) frueh(fr.wert, (f) => f()); }   // flushSync : les mêmes lectures réveillent aussi les compteurs du menu (≈ 2 s de calcul au téléphone) ; la Kette se dessine avant eux
    (async () => {
      const P = porten || leitstandPorten();
      const lauf = () => leitstandLauf(heute, profil, P, fr);
      const schl = `${heute}|${profil}`; const garde = !lesen && !porten && zwillingSchnell1216An(); const r = garde ? await zeitGarde(schl, () => (n > 0 ? lauf() : geteilteLesung(schl, lauf)), { frisch: n > 0 }) : lesen ? await lesen() : (porten || n > 0 ? await lauf() : await geteilteLesung(`${heute}|${profil}`, lauf));   /* FIX-VITESSE 1216 (perf:zwilling_schnell_1216) : ≈ 12 lectures gardées 90 s par jour et profil ; neu() relit et remplace ; AUS : la ligne d'hier */
      if (lebt && (!j || kasse.gilt(j, heute))) { ganz = true; setD(j ? periodeStand(j, r) : r); zahlenDa(); }   /* R28 : une réponse d'un autre jour (ou dépassée) est ignorée ; AUS : la ligne d'hier */
    })().finally(() => { if (fr) fr.wert = null; });
    return () => { lebt = false; if (fr) fr.ohren.delete(frueh); };
  }, [an, heute, lesen, profil, porten, n, pj]);
  const neu = () => setN((x) => x + 1);
  return { daten: useLesungVollstaendig(periodeWert(d, heute), neu), neu };   /* R28 : la valeur d'un autre jour n'est jamais montrée sous celui-ci (AUS : d tel quel) */
}
import { appTempoAn, zahlenDa } from "../../../lib/appTempo1223.js"; import { zuerstFuer } from "./zuerst1223.js"; import { zwillingEinsAn } from "../../planspielFassung/josan/schalter.js"; import { leitstandVorziehen } from "../../planspiel1215/host/schnell1222.js"; import { q6An } from "../q6/schalter.js"; import { vorwarnungNachMeldung } from "../../zwillingZustand/zustand.js"; import { spanne, HISTORIE_WOCHEN } from "../q6/zeitraum.js"; import { leitstandSchnellAn, leitstandVorladen } from "./schnell.js"; import { zwillingSchnell1216An, zeitGarde } from "../perfVitesse1216.js"; /* FIX-VITESSE 1216 (AUS : rien) */ /* HOTFIX 14.12 hotfix:leitstand_schnell_1214 (AUS : rien) */   // Z1 · Q6 15.6 (13.12) : le curseur libre
