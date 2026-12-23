// K4 · 23.12.2026 — Teil « glocke » : un message de plus à la cloche ne refait que les compteurs de signaux, pas les maisons.
// GLOCKE = { <lieu de BAU>: { art, ms, m, alt } } : seulement les lieux que les messages d'aujourd'hui changent, chacun refait sur les sources dont IL a été
// fait (rien d'autre n'est relu, donc rien n'y est plus neuf que BAU). Vide : BAU montre déjà ces messages. Qui montre des signaux prend `bauMit(K)`.
// Lecture tombée : ces lieux sont refaits sans messages et portent `ohne: ['Signale']`, jamais les messages d'avant en silence. Seule la maison « Signale », qui ne vit que
// d'eux, garde sa dernière lecture avec son heure. Le Teil est relu dès que la cloche revient (lauf.js `luecke`).
import { quellenVon } from "../hilfe/innenLauf.js";
import { GLOCKE } from "../hilfe/orte.js";
import { gleicherWert } from "../vergleich.js";
import { gehalten, worteFuer } from "../hilfe/luecke.js";
import { gelesenAm, leserVon, orteLesen } from "./bau.js";

/** BAU avec les messages les plus récents. Sans « glocke » (non lu, ou pas encore), BAU tel quel. */
export const bauMit = (K) => { const g = K.werte.has("GLOCKE") ? K.werte.get("GLOCKE") : null; return g && Object.keys(g).length ? { ...K.BAU, ...g } : K.BAU; };
const selbe = (a, b) => gleicherWert({ o: a }, { o: b }, ["w.o.ms", "w.o.alt.stand.gelesenAm"], "w");

/** La maison « Signale », retenue par `bau` parce que la cloche était tombée : elle se refait dès que la cloche revient. */
const nurGlocke = (n, o) => n === "signale" && !!o.fehlt && o.fehlt.every((w) => w === "Signale");

export const teil = {
  name: "glocke", braucht: ["BAU", "IQ"], liefert: ["GLOCKE"], tabellen: [...GLOCKE],
  async rechne(K, { gefallen = () => [], luecke = () => {} } = {}) {
    const q = await quellenVon(K), neu = Array.isArray(q && q.meldungen) ? q.meldungen : null, je = new Map(), aus = {}, tot = gefallen(), weg = tot.length > 0 && tot[0] !== "*";
    // BAU garde des maisons de plusieurs passages : chacune avec ses propres sources
    for (const [n, o] of Object.entries(K.BAU)) { const lesen = leserVon(o); if (lesen && (nurGlocke(n, o) ? !weg : !o.fehler && !gleicherWert(lesen.meldungen, neu))) je.set(lesen, [...(je.get(lesen) || []), n]); }
    for (const [lesen, orte] of je) for (const [n, o] of Object.entries(await orteLesen(lesen.mitMeldungen(neu), orte))) {
      if (o.fehler) throw new Error(o.fehler);   // le Teil est alors « nicht gelesen », avec l'heure du dernier état
      const b = K.BAU[n], halt = b.fehlt && !nurGlocke(n, b) ? { fehlt: b.fehlt, seit: b.seit } : b.ohne ? { ohne: b.ohne } : {};   // une maison retenue le reste
      if (!selbe({ ...o, ...halt }, b)) aus[n] = { ...o, ...halt, ms: 0 };
    }
    if (weg) {
      for (const [n, o] of Object.entries(K.BAU)) if (o.m && n !== "sakra") aus[n] = { ...(aus[n] || o), ohne: [...(o.ohne || []), "Signale"] };
      const s = K.BAU.signale; let seit = null;
      if (s && s.fehlt) { seit = s.seit ?? null; delete aus.signale; } else if (s && s.m) { const hat = !!(leserVon(s) && leserVon(s).meldungen); aus.signale = gehalten({ keys: tot, davor: hat ? s : null, am: hat ? gelesenAm(K.BAU, "signale") : null }); seit = aus.signale.seit ?? null; }
      luecke(tot, { worte: worteFuer(tot), seit });
    }
    return { GLOCKE: aus };
  },
};
