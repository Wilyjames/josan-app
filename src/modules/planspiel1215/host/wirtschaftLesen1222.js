// ============================================================
//  PLANSPIEL · WIRTSCHAFT JE PROJEKT — LA LECTURE (compte 2, 22.12.2026, M.7). Chargée à la première ouverture, clé AN et droit aux
//  montants seulement (Wirtschaft1222.jsx), ou par les intérieurs du modèle 1222 (innenW3Lesen1222.js). LECTURE SEULE.
//  Coûts et recettes par Baustelle : la Statistik (statistik/baustellenKosten1222.js), qui ne rend jamais le travail à part. Projets,
//  Nachträge, Rechnungsausgang, Entscheidungen : leurs clés, telles que les écrans les lisent. Aucun module de paie n'est importé ici.
//  Une lecture tombée → null (« nicht gelesen »). Le résultat est gardé pour la session (« Neu lesen » le refait).
// ============================================================
import { planungRepository, wochenLesen } from "../../../data/repositories/planung.js";
import { KOSTEN_TUEREN, GRUPPEN_TUEREN, baustellenKostenLesen, oder } from "../../statistik/baustellenKosten1222.js";
import { entscheidungRepository, wirtschaftRegelnRepository } from "../../statistik/entscheidungen.js";
import { PROJEKTE_KEY, NACHTRAG_KEY, KATALOG_KEY } from "../../projekte/logic.js";
import { RECHNUNG_ZUORDNUNG_KEY } from "../../ln/rechnungRepository.js";
import { wirtschaftBild } from "./wirtschaftModell1222.js";

/** Les portes de lecture (bancs : des portes témoins, jamais la vraie base). */
export const TUEREN = Object.freeze({ ...KOSTEN_TUEREN,
  wochenListe: () => planungRepository.listWeeks(),
  wochen: (tags) => wochenLesen(tags, { basis: false }),
  entscheidungen: () => entscheidungRepository.liste(),
  regeln: () => wirtschaftRegelnRepository.lesen(),
});

async function wochenAlle(T) {
  const tags = await oder(T.wochenListe);
  if (!Array.isArray(tags)) return { weeks: null, wochenFehlen: 0 };
  const weeks = []; let wochenFehlen = 0;
  for (let i = 0; i < tags.length; i += 60) { const teil = tags.slice(i, i + 60), r = (await oder(() => T.wochen(teil))) || []; for (let j = 0; j < teil.length; j++) if (r[j]) weeks.push(r[j]); else wochenFehlen += 1; }
  return { weeks: tags.length && !weeks.length ? null : weeks, wochenFehlen };
}

/** `gleich(name, valeur)` : en direct, rend l'objet déjà lu dans ce passage si le contenu est le même (leseMerk1223.js). */
/** `kosten: false` (un profil sans l'écran des coûts) : ni la Statistik, ni les finances, ni les décisions ne sont lues ; Kosten et Erlös
 *  restent « nicht gelesen », seul le contrat du projet est calculé. */
/** `gruppe` : die Personalkosten nur über die Tür « ab drei Personen » (Profile außerhalb der Leitung). */
export async function wirtschaftLesen({ heute, gruppe = false, tueren = gruppe ? { ...TUEREN, ...GRUPPEN_TUEREN } : TUEREN, kosten = true, gleich = (_, x) => x } = {}) {
  const T = tueren, nurK = (f) => (kosten ? oder(f) : null);
  const [{ weeks: weeks0, wochenFehlen }, rechnreg, projekte0, nachtraege, zuordnung, kataloge0, entscheidungen, regeln] = await Promise.all([wochenAlle(T),
    oder(() => T.kv("state:rechnreg", { stand: "", rows: [] })), oder(() => T.kv(PROJEKTE_KEY, [])), oder(() => T.kv(NACHTRAG_KEY, [])), oder(() => T.kv(RECHNUNG_ZUORDNUNG_KEY, {})), oder(() => T.kv(KATALOG_KEY, {})),
    nurK(T.entscheidungen), nurK(T.regeln)]);
  const weeks = gleich("weeks", weeks0), projekte = gleich("projekte", projekte0), kataloge = gleich("kataloge", kataloge0);
  const register = rechnreg && Array.isArray(rechnreg.rows) ? rechnreg : null;
  const K = weeks ? await nurK(() => baustellenKostenLesen({ weeks, rechnreg: register, heute, tueren: T })) : null;
  return { gelesenAm: new Date().toISOString(), regeln, bild: wirtschaftBild({ projekte, kataloge, nachtraege, jahre: K ? K.jahre : null, forderungen: K ? K.forderungen : [], registerGelesen: kosten && !!register, wochenFehlen, weeks, heute, regeln, entscheidungen,
    lvDaten: register && zuordnung ? { reg: register.rows, zuordnung, nachtraege: Array.isArray(nachtraege) ? nachtraege : [] } : null }) };
}

const MERK = new Map();   // kosten → { heute, p } — une lecture par session et par jour ; un échec ne se garde pas
export function wirtschaftGemerkt({ heute, neu = false, kosten = true, gruppe = false, lesen = wirtschaftLesen } = {}) {
  const platz = gruppe ? `gruppe:${kosten}` : kosten, da = MERK.get(platz); if (!neu && da && da.heute === heute) return da.p;
  const p = lesen({ heute, kosten, ...(gruppe ? { gruppe } : {}) }); MERK.set(platz, { heute, p });
  p.catch(() => { const x = MERK.get(platz); if (x && x.p === p) MERK.delete(platz); });
  return p;
}
export function _wirtschaftVergessen() { MERK.clear(); }
