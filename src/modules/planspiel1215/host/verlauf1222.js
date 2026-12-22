// ============================================================
//  PLANSPIEL · VERLAUF 1222 (clé planspiel:tempo_1222) — la relecture : une horloge à elle, à l'heure des faits (audit du Chef §3 bis).
//   · lit le journal de la semaine choisie, à la demande, par la porte de l'écran Verlauf (host/betrieb1221.js, BETRIEB_PORTEN) ;
//   · lecture, pause, pas suivant, vitesse, jour ou semaine, retour au direct ; début et fin connus ;
//   · jamais de boucle : arrivée à la fin, elle s'arrête ; relancée, elle s'annonce « Wiederholung 2 » ;
//   · s'inscrit au contrat des modes (plan1222/leben/modus.js) : un seul mode à la fois, l'heure montrée, « Zurück zu Jetzt » la termine ;
//   · ne touche ni PL_APP, ni les compteurs du direct, et n'écrit rien. Elle dit à la ville quel fait dessiner (hoeren).
// ============================================================
import { BETRIEB_PORTEN } from "./betrieb1221.js";
import { modusStarten } from "./plan1222/leben/modus.js";
import { berlinTagPlus } from "../../../lib/dates.js";
import { verlaufDerWoche, abschnitt, bisWann, mitternacht, uhrText, TEMPI } from "../lesen/verlauf1222.js";

export const TAKT_MS = 250, JE_TAKT = 3, VERLAUF_MAX = 1500, NEU_MS = 180000;
const WT = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];

export function verlaufBauen(app, { porten = BETRIEB_PORTEN, uhr = () => Date.now(), modus = modusStarten, takt = (f) => setInterval(f, TAKT_MS), taktAus = clearInterval } = {}) {
  const WOCHEN = new Map(), HOERER = new Set();
  let montag = null, tag, t = null, i = 0, min = 60, timer = null, runde = 1, m = null, letzter = null;   // tag : undefined = pas encore choisi, null = toute la semaine
  const melden = (art, daten) => { for (const f of [...HOERER]) { try { f(art, daten); } catch (e) { console.error(e); } } };
  const netz = () => { const q = app._q || app._flussQ || null; return q ? q.netzVerlauf : null; };

  async function lesen(mo) {
    const W = { liest: true, wann: uhr(), V: (WOCHEN.get(mo) || {}).V || null }; WOCHEN.set(mo, W);
    let r = null;
    try { if ((await porten.lesbar()) === true) r = await porten.lesen({ von: new Date(mitternacht(mo)).toISOString(), bis: new Date(mitternacht(berlinTagPlus(mo, 7)) - 1).toISOString(), max: VERLAUF_MAX }); } catch { r = null; }
    W.liest = false; const E = r && Array.isArray(r.eintraege) ? r.eintraege : null;
    if (E || !W.V) W.V = verlaufDerWoche({ eintraege: E, abgeschnitten: !!(r && r.abgeschnitten), netz: netz(), montag: mo, jetzt: W.wann });   // tombée : la dernière image reste
    if (mo === montag) melden("neu");
  }
  const V = () => { const W = montag ? WOCHEN.get(montag) : null; return W ? W.V : null; };
  const teil = () => abschnitt(V(), tag === undefined ? null : tag);
  const titel = () => { const x = tag ? WT[(V() ? V().tage : []).findIndex((d) => d.iso === tag)] : "Ganze Woche"; return `${x || "Verlauf"}${runde > 1 ? ` · Wiederholung ${runde}` : ""}`; };
  const stopp = () => { if (timer != null) { taktAus(timer); timer = null; } };
  const lage = () => ({ titel: titel(), uhr: t == null ? null : uhrText(t) });

  function ruhen() { stopp(); t = null; i = 0; runde = 1; letzter = null; }
  /** Quitter : retour au direct. Appelé aussi par la ligne commune des modes. */
  function ende() { if (m) { const x = m; m = null; x.beenden(); } const lief = t != null; ruhen(); if (lief) melden("ende"); }
  function starten(A) {
    if (t != null && t >= A.bis) { runde += 1; t = null; }   // relancer après la fin : annoncé comme une répétition
    if (t == null) { t = A.von; i = 0; letzter = null; }
    if (!m) { const W = WOCHEN.get(montag); m = modus("verlauf", { ...lage(), stand: W ? uhrText(W.wann) : null, beenden: () => { m = null; const lief = t != null; ruhen(); if (lief) melden("ende"); } }); } else m.aendern(lage());
  }
  function bis(A, zeit) {   // l'horloge avance jusqu'à `zeit` : chaque fait franchi est dit une fois ; au-delà de JE_TAKT, comptés, pas dessinés
    t = Math.min(zeit, A.bis); const n = bisWann(A.fakten, t), neu = A.fakten.slice(i, n); i = n; if (neu.length) letzter = neu[neu.length - 1];
    if (m) m.aendern(lage());
    melden("schritt", { fakten: neu.slice(-JE_TAKT), mehr: Math.max(0, neu.length - JE_TAKT) });
    if (t >= A.bis && timer != null) { stopp(); melden("fertig"); }
  }

  return {
    /** La semaine regardée ; autre semaine : la relecture en cours se termine. Lit une fois ; la semaine en cours est relue au plus toutes les 3 min, jamais pendant la relecture. */
    woche(mo) {
      if (mo !== montag) { ende(); montag = mo; tag = undefined; min = 60; }
      const W = mo ? WOCHEN.get(mo) : null;
      if (mo && mitternacht(mo) <= uhr() && (!W || (!W.liest && t == null && uhr() - W.wann >= NEU_MS && (!W.V || !W.V.gelesen || W.V.bis < mitternacht(berlinTagPlus(mo, 7)) - 1)))) lesen(mo);
      return this.stand();
    },
    /** Tout ce que le panneau montre. */
    stand() {
      const W = montag ? WOCHEN.get(montag) : null, v = V(), A = teil(), n = A ? i : 0;
      return { montag, liest: !!(W && W.liest && !W.V), kommt: !!montag && mitternacht(montag) > uhr(), gelesen: !!(v && v.gelesen), netzGelesen: !!(v && v.netzGelesen), abgeschnitten: !!(v && v.abgeschnitten), tage: v ? v.tage : [], tag: tag === undefined ? null : tag,
        von: A ? A.von : null, bis: A ? A.bis : null, gesamt: A ? A.fakten.length : 0, n, t, laeuft: timer != null, an: t != null, fertig: !!A && t != null && t >= A.bis, runde, min, tempi: TEMPI,
        titel: titel(), uhr: t == null ? null : uhrText(t), anteil: A && t != null ? (t - A.von) / (A.bis - A.von) : 0, zuletzt: A ? A.fakten.slice(Math.max(0, n - 5), n).reverse() : [], letzter };
    },
    tag(iso) { const v = V(); ende(); tag = v && v.tage.some((d) => d.iso === iso) ? iso : null; min = tag ? 15 : 60; melden("neu"); },
    tempo(x) { if (TEMPI.some((y) => y.min === Number(x))) { min = Number(x); melden("neu"); } },
    los() { const A = teil(); if (!A || timer != null) return; starten(A); timer = takt(() => { const B = teil(); if (!B) { ende(); return; } bis(B, t + (TAKT_MS / 1000) * min * 60000); }); melden("neu"); },
    halt() { if (timer == null) return; stopp(); melden("neu"); },
    /** Le pas suivant : l'horloge saute au prochain fait et s'y arrête. */
    schritt() { const A = teil(); if (!A) return; stopp(); starten(A); bis(A, i < A.fakten.length ? A.fakten[i].t : A.bis); },
    ende, hoeren(f) { HOERER.add(f); return () => HOERER.delete(f); },
  };
}
