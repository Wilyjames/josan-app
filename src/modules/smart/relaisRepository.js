// ============================================================
//  SMART CH4 · 12.11.2026 — LE RELAIS VISIBLE DANS LA LAGE DU PROFIL COMPÉTENT
//  (PLAN-SMART-1112 §2 CH4 ; V5 §7.3).
//
//  Le relais (`lib/assistent/staffelstab.js`) part comme une notification et
//  revient comme une notification : c'est inchangé. En plus, quand
//  l'interrupteur est EIN, la question est rangée côté serveur
//  (`smart_relais_stellen`, migration 20261112420300) ; la Lage du profil
//  cible la montre « wartet auf dich » jusqu'à la réponse
//  (`smart_relais_beantworten`, posée par la cloche), et la Lage du
//  demandeur montre la réponse revenue.
//
//  INTERRUPTEUR `read_from["smart.staffelstab_lage"]` (AUS par défaut) :
//  AUS → aucun appel, aucune carte, au bit près comme hier.
//  Trois états : `undefined` = rien à montrer ; `null` = pas lu ; objet = lu.
// ============================================================
import { aufTabellen } from "../../data/tabellenKlingel1226.js"; import { useEffect, useState } from "react";
import { readFromKarte } from "../../data/backendFlag.js";

export const RELAIS_SCHALTER = "smart.staffelstab_lage";

export function relaisLageAn(karte = null) {
  try { const k = karte || readFromKarte(); return !!k && k[RELAIS_SCHALTER] === "ein"; } catch { return false; }
}

async function echtesRpc(name, args) {
  const { supabase } = await import("../../supabase.js");
  const { data, error, status } = await supabase.rpc(name, args);
  if (error) throw Object.assign(new Error(error.message), { code: error.code || undefined, status });
  return data;
}
const txt = (v) => (v == null ? "" : String(v)).trim();

/** La question relayée vient de partir (la notification est passée) : on la
 *  range pour la Lage. AUS : rien (`undefined`). Un refus du serveur ne
 *  défait rien : la notification est partie, la cloche reste la porte. */
export async function relaisStellen(meldung, { rpc = echtesRpc, karte = null } = {}) {
  if (!relaisLageAn(karte) || josanRelaisAn(karte)) return undefined;   // JOSAN HANDELN 2 : sous la clé, la question est déjà rangée avec sa cloche (josanRelaisStellen)
  const m = meldung && typeof meldung === "object" ? meldung : {};
  const an = txt(m.an).startsWith("dispo:") ? txt(m.an).slice("dispo:".length) : "";
  if (!txt(m.id) || !an || !txt(m.text)) return null;
  try { return await rpc("smart_relais_stellen", { p_id: txt(m.id), p_an_profil: an, p_frage: txt(m.text) }); } catch { return null; }
}

/** La réponse est partie depuis la cloche : la question se ferme dans la Lage. */
export async function relaisBeantworten(meldung, antwort, { rpc = echtesRpc, karte = null } = {}) {
  if (!relaisLageAn(karte)) return undefined;
  const id = txt(meldung && meldung.id);
  if (!id || !txt(antwort)) return null;
  try { return await rpc("smart_relais_beantworten", { p_id: id, p_antwort: txt(antwort) }); } catch { return null; }
}

export async function relaisLageLesen({ rpc = echtesRpc } = {}) {
  try {
    const r = await rpc(josanRelaisAn() ? "josan_relais_lage" : "smart_relais_lage", {});
    return r && Array.isArray(r.wartet) && Array.isArray(r.meine) ? r : null;
  } catch { return null; }
}

/** La Lage : `undefined` si AUS ; `null` tant que rien n'est lu ; sinon
 *  `{ wartet, meine }`. */
export function useRelaisLage({ laden = relaisLageLesen, karte = null } = {}) {
  const zeigen = relaisLageAn(karte);
  const [stand, setStand] = useState(undefined);
  const [lesen] = useState(() => laden);
  useEffect(() => {
    if (!zeigen) return undefined;
    let lebt = true;
    Promise.resolve(lesen()).then((r) => { if (lebt) setStand(r && typeof r === "object" ? r : null); }, () => { if (lebt) setStand(null); });
    if (!josanRelaisAn() || typeof window === "undefined") return () => { lebt = false; };
    const neu = () => { if (document.visibilityState === "hidden") return; Promise.resolve(lesen()).then((r) => { if (lebt && r) setStand(r); }, () => {}); };   // une relecture tombée garde la dernière lecture
    window.addEventListener(RELAIS_EREIGNIS, neu); document.addEventListener("visibilitychange", neu); const abTab = aufTabellen(/^smart_relais$/, neu);   // 26.12 : la réponse d'une autre Abteilung, tout de suite (echtzeit:tabellen_1226)
    return () => { lebt = false; abTab(); window.removeEventListener(RELAIS_EREIGNIS, neu); document.removeEventListener("visibilitychange", neu); };
  }, [zeigen, lesen]);
  return zeigen ? (stand === undefined ? null : stand) : undefined;
}

// ============================================================
//  JOSAN HANDELN 2 (S2-HANDELN, 23.12.2026) — LE RELAIS JUSQU'AU BOUT (V5 §7.3 ; migration 20261223301000).
//  Sous smart.staffelstab_lage « ein » ET josan:zwilling_eins_1223 « an » : la question, sa cloche et ses faits partent d'UN geste au
//  serveur ; la première réponse gagne ; on répond, on dit « erledigt » ou on refuse avec un motif depuis la Lage comme depuis la cloche.
//  AUS : rien de ceci n'est appelé, les deux écritures d'hier restent.
// ============================================================
import { zwillingEinsAn } from "../planspielFassung/josan/schalter.js"; import { antwortFehlt, ANTWORT_FEHLT, mitZweiterFrage } from "../../lib/assistent/antwortFehlt.js";

export const josanRelaisAn = (karte = null) => zwillingEinsAn() && relaisLageAn(karte);
export const RELAIS_AUSGANG = Object.freeze({ ANTWORT: "antwort", ERLEDIGT: "erledigt", ABGELEHNT: "abgelehnt" });
const RELAIS_FEHLER = Object.freeze({
  P0002: "In dieser Stelle hat niemand ein aktives Konto. Die Frage wurde nicht gesendet.",
  42501: "Dafür fehlt dir das Recht auf diesem Schirm.",
  22023: "Diese Frage kann Wily so nicht weitergeben.",
});
const fehler = (e, sonst) => { if (antwortFehlt(e)) return Object.assign(new Error(ANTWORT_FEHLT.text), { code: ANTWORT_FEHLT.code }); const f = new Error(RELAIS_FEHLER[e && e.code] || sonst); f.code = (e && e.code) || "server_stumm"; return f; };

/** Pose la question. Jette avec un motif lisible : une question qui n'arrive chez personne ne se dit jamais « gesendet ». */
export async function josanRelaisStellen(meldung, { rpc = echtesRpc, ansicht = null } = {}) {
  const m = meldung && typeof meldung === "object" ? meldung : {};
  const an = txt(m.an).startsWith("dispo:") ? txt(m.an).slice("dispo:".length) : "";
  try {
    return await mitZweiterFrage(() => rpc("josan_relais_stellen", { p_id: txt(m.id), p_an_profil: an, p_frage: txt(m.text),
      p_fakten: Array.isArray(m.fakten) ? m.fakten.map(txt).filter(Boolean).slice(0, 30) : [], p_ansicht: txt(ansicht) || null, p_von_label: txt(m.vonLabel) || null }));   // même identifiant : le serveur ne la pose pas deux fois
  } catch (e) { throw fehler(e, "Der Server hat das nicht angenommen. Die Frage wurde nicht gesendet."); }
}
/** Répond. `{ gesendet }` ; `schon` : la réponse qu'une autre personne a déjà donnée (rien n'est envoyé une seconde fois). */
export async function josanRelaisBeantworten(id, antwort, { rpc = echtesRpc, ausgang = RELAIS_AUSGANG.ANTWORT } = {}) {
  try {
    let n = 1; const r = await mitZweiterFrage((k) => { n = k; return rpc("josan_relais_beantworten", { p_id: txt(id), p_antwort: txt(antwort), p_ausgang: ausgang }); });
    relaisMelden();
    return r && (r.beantwortet > 0 || (n > 1 && txt(antwort) && txt(r.schon) === txt(antwort))) ? { gesendet: true, schon: null } : { gesendet: false, schon: (r && r.schon) || null };
  } catch (e) { throw fehler(e, "Der Server hat das nicht angenommen. Die Antwort wurde nicht gesendet."); }
}
export async function josanRelaisZurueckziehen(id, { rpc = echtesRpc } = {}) {
  try { let n = 1; const r = await mitZweiterFrage((k) => { n = k; return rpc("josan_relais_zurueckziehen", { p_id: txt(id) }); }); relaisMelden(); if (n > 1 && r && r.zurueckgezogen === 0) throw ANTWORT_FEHLT;   // la première demande l'a peut-être déjà retirée : la Lage le dira
     return !!(r && r.zurueckgezogen > 0); } catch (e) { throw fehler(e, "Der Server hat das nicht angenommen. Die Frage bleibt offen."); }
}
/** Un geste de relais a eu lieu : la Lage relit. */
export const RELAIS_EREIGNIS = "josan:relais";
function relaisMelden() { try { window.dispatchEvent(new CustomEvent(RELAIS_EREIGNIS)); } catch { /* hors navigateur */ } }
