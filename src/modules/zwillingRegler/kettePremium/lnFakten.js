// ============================================================
//  Z1 · HF1 · ligne 161 (13.12.2026) — LN-PRÜFSCORE ET POSTFACH-RADAR ALIMENTENT LE MAILLON 5 « NACHGEWIESEN » EN HEURES.
//  Clé `fix:stundenkette_wahrheit_1213` (AUS : rien n'est lu ici, le maillon 5 reste celui d'hier).
//
//  Écart Q3 (A7) : « les deux publient dans la file ; le maillon 5 se calcule depuis le plan et l'état LN, pas depuis leurs
//  faits ». Ici, les faits que les deux assistants ont publiés dans la file du serveur (zwilling_fakten_lesen) sont relus
//  et rattachés aux Schichten du maillon 5 par leur objet :
//   · LN-Prüfscore (`ln_pruefscore`, objet « ln ») : le LN reçu dont la relecture montre des Abweichungen — son objet est le
//     hachage de la clé du LN (« <Woche>|<Kasten>|<Tag> », ou « <Woche>|<Kasten> ») ;
//   · Postfach-Radar (`ln_fehlt`, objet « baustelle », origine ln_postfach_radar) : les prestations confirmées que rien ne
//     couvre — son objet est le hachage du Kasten « <Woche>|<Kasten> ».
//  Chaque Schicht encore en route au maillon 5 (offen) ou perdue (nein) compte UNE fois, sous le premier fait qui la nomme
//  (Prüfscore d'abord : un LN est là, il faut le relire). Le reste du maillon 5 sans fait est dit tel quel.
//  Les faits ne changent ni l'Ist ni la perte du maillon : ils disent POURQUOI les heures ne sont pas encore prouvées et
//  à qui les rendre (LN-Management). Fichier PUR : ni React, ni réseau, aucun nom, aucun montant.
// ============================================================
import { geplanteSchicht } from "../../../lib/woche.js"; import { weekEinsaetzeLage as weekEinsaetze } from "../../../lib/weekEinsaetzeLage.js";   // fix:v2_lage_schnell3_1220 (AUS : weekEinsaetze de woche.js)
import { dayDate, isoDay } from "../../../lib/dates.js";
import { istKeinName } from "../../../lib/dispo/wocheErsetzenPlan.js";
import { kurzHash } from "../../zwillingZustand/kurzHash.js";

const R1 = (x) => Math.round(x * 10) / 10;
const txt = (v) => (v == null ? "" : String(v)).trim();

export const LN_FAKT_ARTEN = Object.freeze([
  { key: "pruefen", regel: "ln_pruefscore", objekt: "ln", herkunft: "ln_pruefscore", label: "LN prüfen — Abweichungen zum Plan (LN-Prüfscore)" },
  { key: "fehlt", regel: "ln_fehlt", objekt: "baustelle", herkunft: "ln_postfach_radar", label: "LN fehlt — bestätigte Schichten ohne LN (Postfach-Radar)" },
]);

/** Les faits LN d'une file (liste brute du serveur) — null : file pas lue. */
function lnFaktenVon(fakten) {
  if (!Array.isArray(fakten)) return null;
  return fakten.filter((f) => f && LN_FAKT_ARTEN.some((a) => f.regel === a.regel && txt(f.objekt_art) === a.objekt
    && (!f.herkunft || txt(f.herkunft) === a.herkunft) && txt(f.objekt_ref)));
}

/**
 * @param weeks   les semaines mesurées
 * @param weg     (e, week) → le chemin de la Schicht (schichtWeg) — la même mesure que la vue
 * @param fakten  la file brute du serveur (zustandStand().fakten) ; non tableau → null (« nicht gelesen »)
 * @param opt     { von, bis } la période mesurée (ISO, inclus)
 * @returns null | { arten: [{ key, label, stunden, schichten, faelle }], ohneFakt, gesamt }
 */
export function lnFaktenMessen(weeks = [], weg, fakten, { von = null, bis = null } = {}) {
  const ln = lnFaktenVon(fakten);
  if (!ln || typeof weg !== "function") return null;
  const jeArt = Object.fromEntries(LN_FAKT_ARTEN.map((a) => [a.key, { stunden: 0, schichten: 0, faelle: new Set() }]));
  const index = new Map();   // hachage → [{ art, id }]
  for (const f of ln) {
    const a = LN_FAKT_ARTEN.find((x) => x.regel === f.regel && x.objekt === txt(f.objekt_art));
    const k = txt(f.objekt_ref);
    const l = index.get(k) || [];
    l.push({ art: a.key, id: txt(f.id) || k });
    index.set(k, l);
  }
  let ohneFakt = 0, gesamt = 0;
  for (const week of weeks || []) {
    if (!week || !Array.isArray(week.blocks)) continue;
    for (const e of weekEinsaetze(week)) {
      const d = dayDate(week.monday, e.tag);
      const iso = d ? isoDay(d) : null;
      if (!iso || (von && iso < von) || (bis && iso > bis)) continue;
      const stunden = (Number(e.net) || 0) / 60;
      if (stunden <= 0 || istKeinName(e.name) || !geplanteSchicht(e)) continue;
      const w = weg(e, week);
      if (!w || (w[5] !== "offen" && w[5] !== "nein")) continue;
      gesamt += stunden;
      const wt = txt(week.tag || e.weekTag);
      const treffer = [kurzHash(`${wt}|${e.block}|${e.tag}`), kurzHash(`${wt}|${e.block}`)].flatMap((h) => index.get(h) || []);
      const art = LN_FAKT_ARTEN.map((a) => a.key).find((k) => treffer.some((t) => t.art === k));
      if (!art) { ohneFakt += stunden; continue; }
      const z = jeArt[art];
      z.stunden += stunden; z.schichten += 1;
      for (const t of treffer) if (t.art === art) z.faelle.add(t.id);
    }
  }
  return {
    arten: LN_FAKT_ARTEN.map((a) => ({ key: a.key, label: a.label, stunden: R1(jeArt[a.key].stunden), schichten: jeArt[a.key].schichten, faelle: jeArt[a.key].faelle.size })),
    ohneFakt: R1(ohneFakt), gesamt: R1(gesamt),
  };
}
