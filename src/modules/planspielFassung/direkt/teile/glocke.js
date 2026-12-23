// K4 · 23.12.2026 — Teil « glocke » : un message de plus à la cloche ne refait que les compteurs de signaux, pas les maisons.
// GLOCKE = { <lieu de BAU>: { art, ms, m, alt } } : seulement les lieux que les messages d'aujourd'hui changent, refaits sur les sources dont BAU a été
// fait (rien d'autre n'est relu, donc rien n'y est plus neuf que BAU). Vide : BAU montre déjà ces messages. Qui montre des signaux prend `bauMit(K)`.
// Lecture tombée : ces lieux disent « Signale: nicht gelesen », jamais les messages d'avant.
import { quellenVon } from "../hilfe/innenLauf.js";
import { gleicherWert } from "../vergleich.js";
import { quelleVon, orteLesen } from "./bau.js";

/** BAU avec les messages les plus récents. Sans « glocke » (non lu, ou pas encore), BAU tel quel. */
export const bauMit = (K) => { const g = K.werte.has("GLOCKE") ? K.werte.get("GLOCKE") : null; return g && Object.keys(g).length ? { ...K.BAU, ...g } : K.BAU; };
const selbe = (a, b) => gleicherWert({ o: a }, { o: b }, ["w.o.ms", "w.o.alt.stand.gelesenAm"], "w");

export const teil = {
  name: "glocke", braucht: ["BAU", "IQ"], liefert: ["GLOCKE"], tabellen: ["notifications", "notification_quittungen", "app_state#state:notifv2", "app_state#state:notifstatus"],
  async rechne(K) {
    const lesen = quelleVon(K.BAU); if (!lesen) return { GLOCKE: {} };
    const q = await quellenVon(K), neu = Array.isArray(q && q.meldungen) ? q.meldungen : null;
    if (gleicherWert(lesen.meldungen, neu)) return { GLOCKE: {} };
    const orte = await orteLesen(lesen.mitMeldungen(neu));
    return { GLOCKE: Object.fromEntries(Object.entries(orte).filter(([n, o]) => !o.fehler && !selbe(o, K.BAU[n])).map(([n, o]) => [n, { ...o, ms: 0 }])) };
  },
};
