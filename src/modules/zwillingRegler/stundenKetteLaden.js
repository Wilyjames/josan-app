// ============================================================
//  Z1 · ÉTAPE 3 — LES LECTURES DE LA CHAÎNE DE L'HEURE (clé zwilling:stundenkette_1213). Aucune écriture hors du Soll.
//   · le Wochenplan de la semaine en cours et de la précédente (les deux lectures de l'app : plan:index + wochenLesen) ;
//   · le magasin des LN (state:ln) ;
//   · le Soll de la Leitung (zwilling_soll_lesen) ; un geste (zwilling_soll_setzen).
//  Lecture tombée : `null` (« nicht gemessen ») — jamais un zéro inventé. AUS : rien n'est lu.
// ============================================================
import { wochenWieLnSchirm } from "../ln/ketteLnSchirmLesen1224.js";
import { useEffect, useState } from "react"; import { periodeJetonAn, jetonKasse, periodeStand, periodeWert } from "../../lib/hotfixPeriode1215.js";   /* HOTFIX 15.12 hotfix:periode_jeton_1215 (R28) : AUS, rien */
import { lesungVollstaendigAn, lesungFertig, ohneHalbeNachweise } from "../../lib/lesungVollstaendig1222.js"; import { useLesungVollstaendig } from "../../lib/useLesungVollstaendig1222.js";   // C2-PLAN-QUELLEN 1222 (fix:lesung_vollstaendig_1222, AUS : le même objet)
import { stundenKetteAn } from "./stundenKette.js"; import { messungAn } from "./messung/schalter.js"; import { wahrheitAn, nurAbschlussStatus, zeitraum } from "./kettePremium/wahrheit.js"; import { bedingungVorlauf } from "./leitstand/fristenWirken.js";   // ligne 12
import { isoDay, weekTagFor } from "../../lib/dates.js"; import { nurAnsehen } from "../../lib/planspielRecht1223.js";

export const REFUS = Object.freeze({
  "55000": "Die Stundenkette ist gerade ausgeschaltet.",
  "42501": "Nur die Geschäftsführung oder der Administrator kann das Soll festlegen.",
  "22023": "Dieser Wert ist nicht gültig — bitte prüfen.",
});
export const REFUS_SONST = "Nicht gespeichert — bitte erneut versuchen.";
export const refusText = (r) => { const c = String((r && r.code) || ""), t = REFUS[c] || REFUS_SONST; return c === "42501" ? nurAnsehen(t) : t; };

async function echtesRpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error } = await supabase.rpc(name, args);
  if (error) throw error;
  return data;
}
async function tor(name, args, rpc = echtesRpc) {
  try { return await rpc(name, args); } catch (e) { return { fehler: true, code: String((e && e.code) || "") }; }
}

export async function sollLesen({ rpc } = {}) {
  const r = await tor("zwilling_soll_lesen", {}, rpc);
  return !r || r.fehler || !Array.isArray(r.soll) ? { fehler: true, code: (r && r.code) || "" } : r;
}
export async function sollSetzen({ ziel, geste, wert = null, einheit = null, abgeleitet = null }, { rpc } = {}) {
  const r = await tor("zwilling_soll_setzen", { p_ziel: ziel, p_geste: geste, p_wert: wert, p_einheit: einheit, p_abgeleitet: abgeleitet }, rpc);
  if (!r || r.fehler) return { fehler: true, code: (r && r.code) || "" };
  try {
    const { logEreignis, verlaufAkteur } = await import("../../lib/verlauf.js");
    const a = (() => { try { return verlaufAkteur(); } catch { return null; } })();
    await logEreignis({ domaene: "system", aktion: "zwilling_soll", akteur: (a && a.name) || "", rolle: (a && a.drole) || "", ref: ziel, vorher: null, nachher: { geste, wert, einheit } });
  } catch { /* le journal du serveur (zwilling_soll_verlauf) garde la trace */ }
  return r;
}

/** Le lundi (ISO) de la semaine d'un jour. */
export function montagVon(tag) {
  const d = new Date(`${String(tag).slice(0, 10)}T12:00:00Z`);
  const wt = (d.getUTCDay() + 6) % 7;
  d.setUTCDate(d.getUTCDate() - wt);
  return d.toISOString().slice(0, 10);
}

/** Les lundis ISO de [von, bis] (de 7 en 7 jours). */
export function montageZwischen(von, bis) {
  const aus = [];
  const d = new Date(`${String(von).slice(0, 10)}T12:00:00Z`);
  for (let i = 0; i < 60 && d.toISOString().slice(0, 10) <= String(bis).slice(0, 10); i += 1) { aus.push(d.toISOString().slice(0, 10)); d.setUTCDate(d.getUTCDate() + 7); }
  return aus;
}
/** Le tag de plan d'un lundi ISO (la même fonction que l'app : weekTagFor sur le lundi à minuit local). */
export function tagFuerMontag(iso) {
  const [y, m, t] = String(iso).slice(0, 10).split("-").map(Number);
  if (!y || !m || !t) return "";
  try { return weekTagFor(new Date(y, m - 1, t)); } catch { return ""; }
}

/** Les semaines du plan dont le lundi est dans [von, bis] (ISO), à partir de l'index. */
export async function wochenImFenster(vonMontag, bisMontag) {   // ligne 150 (13.12) : exportée pour la Bilanz mesurée (même lecture)
  const { planungRepository, wochenLesen } = await import("../../data/repositories/planung.js");
  const { dayDate } = await import("../../lib/dates.js");
  const idx = await planungRepository.listWeeks();
  if (!Array.isArray(idx)) return null;
  // Lire seulement les semaines du fenêtre : leurs tags se calculent depuis le lundi (weekTagFor). Aucun tag trouvé
  // (index d'un autre format) : la lecture complète d'avant, filtrée ensuite — jamais un faux « rien ».
  const gesucht = new Set(montageZwischen(vonMontag, bisMontag).map(tagFuerMontag).filter(Boolean));
  const treffer = idx.filter((t) => gesucht.has(t));
  const alle = (await wochenLesen(treffer.length ? treffer : idx)).filter(Boolean);
  return alle.filter((w) => { const m = w && w.monday ? dayDate(w.monday, 0) : null; const iso = m ? isoDay(m) : ""; return iso >= vonMontag && iso <= bisMontag; });
}

/**
 * HF1 (13.12, clé fix:stundenkette_wahrheit_1213) — les lectures de la vérité : chaque magasin par `sGetStand` (une lecture
 * tombée vaut `null`, « nicht gemessen », jamais un `{}` qui se lirait « rien constaté ») et le plan des 4 semaines à venir.
 * `lnState` est relu de la même façon : un repli muet ne doit pas faire « 0 h nachgewiesen ».
 */
/** MESURE · ligne 30 — public.zwilling_messung_ln_stufen : { sids: { sid: stufe }, dokumente, stand } ou null (refus, panne). */
export async function lnStufenLesen(von, bis, { rpc = null } = {}) {
  try {
    const aufruf = rpc || (async (n, a) => { const { supabase } = await import("../../supabase.js"); return supabase.rpc(n, a); });
    const { data, error } = await aufruf("zwilling_messung_ln_stufen", { p_von: von, p_bis: bis });
    return !error && data && typeof data === "object" && data.sids && typeof data.sids === "object" ? data : null;
  } catch { return null; }
}

export async function wahrLesen(montag, heute, { stand = null, rpc = null } = {}) {
  const lies = stand || (await import("../../lib/storage.js")).sGetStand;
  const eins = async (k) => { try { const r = await lies(k, null); return r && !r.gefallen && r.wert && typeof r.wert === "object" ? r.wert : null; } catch { return null; } };
  const bis = new Date(`${montag}T12:00:00Z`); bis.setUTCDate(bis.getUTCDate() + Math.max(7 * 4, bedingungVorlauf() + 7));   // ligne 12 : le plan lu couvre le Vorlauf réglé
  const [durch, ist, anwesen, lnState, zukunft, projekte, abschluss] = await Promise.all([
    eins("state:durchfuehrung"), eins("state:ist"), eins("state:anwesen"), eins("state:ln"),
    wochenImFenster(montag, bis.toISOString().slice(0, 10)).catch(() => null),
    eins("state:projekte"),   // ligne 26 : le Soll du contrat au maillon 1 (lecture tombée : null → le plan, comme avant)
    eins("state:monatsabschluss"),   // ligne 31 : la clôture du mois, réduite au statut aussitôt (aucun chiffre de la paie gardé)
  ]);
  const r = { durch, ist, anwesen, lnState, zukunft, heute, projekte: Array.isArray(projekte) ? projekte : null, abschluss: nurAbschlussStatus(abschluss) };
  // MESURE · ligne 30 (clé zwilling:messung_alles_1213) : l'étape du LN par Schicht (serveur, étapes seules) ; tombée : pas
  //   de champ (« nicht gemessen »). Les projets (ligne 32, maillon 7) sont déjà lus ci-dessus (ligne 26).
  if (messungAn()) {
    const z = zeitraum(heute);
    if (z) { const s = await lnStufenLesen(z.von, z.bis, { rpc }); if (s) r.lnStufen = s; }
  }
  return r;
}

/**
 * Le crochet de l'écran : { weeks, lnState, soll, stand } ou null tant que rien n'est lu. `lesen` : la porte (bancs, scène).
 * `heute` : le jour de Berlin (ISO).
 */
export function useStundenKetteDaten(heute, { lesen = null } = {}) {
  const an = stundenKetteAn();
  const [d, setD] = useState(null); const pj = periodeJetonAn(); const [kasse] = useState(jetonKasse);   /* HOTFIX 15.12 (R28) : le jeton de requête, par jour lu */
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!an) return undefined;
    let lebt = true; const j = pj ? kasse.ziehen(heute) : null;
    (async () => {
      let r;
      if (lesen) r = await lesen();
      else {
        const mo = montagVon(heute);
        const vor = new Date(`${mo}T12:00:00Z`); vor.setUTCDate(vor.getUTCDate() - 7);
        const { sGet } = await import("../../lib/storage.js");
        const [weeks0, lnState, soll, A] = await Promise.all([
          wochenImFenster(vor.toISOString().slice(0, 10), (() => { const n = new Date(`${mo}T12:00:00Z`); n.setUTCDate(n.getUTCDate() + Math.max(28, bedingungVorlauf() + 7)); return n.toISOString().slice(0, 10); })()).catch(() => null),   // correctif 13.12 : + les 4 semaines à venir (conditions)
          sGet("state:ln", null).catch(() => null),
          sollLesen(),
          import("../abwesenheit/ketteAbwesend1224.js").then(async (m) => { const g = await m.abwesendeLesen(sGet); return (w) => m.wochenMitAbwesenden(w, g); }).catch(() => (w) => w),   // 24.12 : krank = pas « bestätigt »
        ]), weeks = A(weeks0);
        r = { weeks, lnState, soll: soll && !soll.fehler ? soll : null, stand: new Date().toISOString() };
        if (wahrheitAn()) { Object.assign(r, await wahrLesen(mo, heute)); r.zukunft = A(r.zukunft); }   // HF1 (fix:stundenkette_wahrheit_1213) : les magasins du constat et le plan à venir, lus explicitement
        r.weeks = await wochenWieLnSchirm(r.weeks, r.lnState);   // JUMEAU-3 24.12 (fix:kette_ln_schirm_1223, AUS : les semaines lues) : le maillon 5 dit ce que dit l'écran LN, comme le Leitstand
        if (lesungVollstaendigAn()) { const v = ohneHalbeNachweise(await lesungFertig(wahrheitAn() ? { ...r, wahr: { durch: r.durch, ist: r.ist, anwesen: r.anwesen } } : r, { heute })); if (v.wochenGefallen && v.wochenGefallen.some((x) => x === mo || x === vor.toISOString().slice(0, 10))) v.weeks = null; if (v.wahr) { Object.assign(v, v.wahr); delete v.wahr; } delete v.gefallen; r = v; }
      }
      if (lebt && (!j || kasse.gilt(j, heute))) setD(j ? periodeStand(j, r) : r);   /* R28 : une réponse d'un autre jour (ou dépassée) est ignorée ; AUS : la ligne d'hier */
    })();
    return () => { lebt = false; };
  }, [an, heute, lesen, n, pj]);
  const neu = () => setN((x) => x + 1);
  return { daten: useLesungVollstaendig(periodeWert(d, heute), neu), neu };   /* R28 : la valeur d'un autre jour n'est jamais montrée sous celui-ci (AUS : d tel quel) */
}
