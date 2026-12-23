// K4 · 23.12.2026 — Teil « glocke » : un message de plus à la cloche ne refait que les compteurs de signaux, pas les maisons.
// GLOCKE = { <lieu de BAU>: { art, ms, m, alt } } : seulement les lieux que les messages d'aujourd'hui changent, chacun refait sur les sources dont IL a été
// fait (rien d'autre n'est relu, donc rien n'y est plus neuf que BAU). Vide : BAU montre déjà ces messages. Qui montre des signaux prend `bauMit(K)`.
// Lecture tombée : ces lieux disent « Signale: nicht gelesen », jamais les messages d'avant.
import { quellenVon } from "../hilfe/innenLauf.js";
import { GLOCKE } from "../hilfe/orte.js";
import { gleicherWert } from "../vergleich.js";
import { leserVon, orteLesen } from "./bau.js";

/** BAU avec les messages les plus récents. Sans « glocke » (non lu, ou pas encore), BAU tel quel. */
export const bauMit = (K) => { const g = K.werte.has("GLOCKE") ? K.werte.get("GLOCKE") : null; return g && Object.keys(g).length ? { ...K.BAU, ...g } : K.BAU; };
const selbe = (a, b) => gleicherWert({ o: a }, { o: b }, ["w.o.ms", "w.o.alt.stand.gelesenAm"], "w");

export const teil = {
  name: "glocke", braucht: ["BAU", "IQ"], liefert: ["GLOCKE"], tabellen: [...GLOCKE],
  async rechne(K) {
    const q = await quellenVon(K), neu = Array.isArray(q && q.meldungen) ? q.meldungen : null, je = new Map(), aus = {};
    // BAU garde des maisons de plusieurs passages : chacune avec ses propres sources
    for (const [n, o] of Object.entries(K.BAU)) { const lesen = leserVon(o); if (lesen && !o.fehler && !gleicherWert(lesen.meldungen, neu)) je.set(lesen, [...(je.get(lesen) || []), n]); }
    for (const [lesen, orte] of je) for (const [n, o] of Object.entries(await orteLesen(lesen.mitMeldungen(neu), orte))) {
      if (o.fehler) throw new Error(o.fehler);   // le Teil est alors « nicht gelesen », avec l'heure du dernier état
      if (!selbe(o, K.BAU[n])) aus[n] = { ...o, ms: 0 };
    }
    return { GLOCKE: aus };
  },
};
