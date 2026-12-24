// ============================================================
//  Z2 (24.12.2026) — WER ABWESEND IST UND ALS ABWESEND BEZAHLT WIRD, ZÄHLT NICHT ALS EINSATZ. PUR.
//  Finanzen comptait trois Schichten confirmées de personnes absentes comme « Lohn d'Einsatz ». Ici, la question exacte, par les deux règles qui existent :
//   · couverte par une absence accordée (abwesenheit/deckung.js, la règle de « krank zählt nicht als bestätigt ») ;
//   · la paie compte ce jour comme Krank ou Urlaub (kategorienAusDaten), que le contrat le paie ou non : elle n'a pas travaillé. Là où la paie paie la Schicht à la place, elle reste un Einsatz.
//  Une preuve de travail à SON nom (constat « durchgeführt », Ist freigegeben) l'emporte. Aucun montant de paie n'est calculé ni changé ici.
// ============================================================
import { clean, gleicherName, namensSchluessel } from "../../lib/format.js";
import { isoDay } from "../../lib/dates.js";
import { istEinsatz, maByName } from "../../lib/lohn.js";
import { abwesenheitsPruefer } from "../abwesenheit/deckung.js";
import { kategorienAusDaten } from "../lohn/nachweis.js";

const ART = new Set(["Krank", "Urlaub"]);

/** { antraege, freigaben ({ antragId: … } ou null), heute } → ({ einsaetze (avec `date`), sd, ist, befund, lohnZaehlt }) → Set des ids à ne pas compter. */
export function abwesendBezahltVon({ antraege: gelesen = [], freigaben = null, heute = undefined } = {}) {
  if (!Array.isArray(gelesen) || !gelesen.length) return null;
  // Un profil sans la vue Anträge (Statistik) reçoit « abwesend » à la place de « krank » : le serveur tait le motif. La règle est la même, donc le même chiffre pour tous ; le mot ne sort pas d'ici.
  const antraege = gelesen.map((a) => (a && a.typ === "abwesend" ? { ...a, typ: "krank" } : a));
  const abwesend = abwesenheitsPruefer({ antraege, freigaben });
  return ({ einsaetze = [], sd = null, ist = {}, befund = null, lohnZaehlt = null }) => {
    const weg = new Set(), istVon = befund && typeof befund.istFuer === "function" ? (e) => befund.istFuer(e) : (e) => (ist || {})[e.id], gruppen = new Map();
    for (const e of einsaetze) {
      if (!e || !e.date || !e.wirk || !e.wirk.zaehlt || e.durchgefuehrt === true || !abwesend(e) || istEinsatz(e, istVon(e), isoDay(e.date)).ist) continue;
      const monat = isoDay(e.date).slice(0, 7), k = `${clean(e.maId) || namensSchluessel(e.name)}|${monat}`;
      if (!gruppen.has(k)) gruppen.set(k, { monat, l: [] }); gruppen.get(k).l.push(e);
    }
    for (const { monat, l } of gruppen.values()) {
      const { maId, name } = l[0], ma = ((sd && sd.mitarbeiter) || []).find((m) => m && maId && m.id === maId) || maByName(sd, name); if (!ma) continue;
      const seine = einsaetze.filter((e) => e && gleicherName(e.name, ma.name)).map((e) => (lohnZaehlt && !lohnZaehlt(e) ? { ...e, lohnZaehltNicht: true } : e));
      const tage = new Set(kategorienAusDaten({ monat, ma, antraege, einsaetze: seine, sd, ist, befund, ...(heute ? { heute } : {}) })
        .filter((x) => ART.has(x.kuerzel) && !x.krankRest && +x.stunden > 0).map((x) => x.datum));
      for (const e of l) if (tage.has(isoDay(e.date))) weg.add(e.id);
    }
    return weg;
  };
}

/** Les Einsätze de l'argent sans ces Schichten : elles restent dans `all`, sans effet, comme une Schicht storniert. Leur part d'une facture passe à leurs collègues du même Kasten (sinon de la
 *  même Baustelle) : l'Erlös d'un chantier ne bouge pas d'un centime. Sans aucun collègue, l'Einsatz reste compté : une recette ne disparaît jamais. */
export function ohneAbwesendBezahlte({ all, valid, erloes, erloesQuellen, weg }) {
  if (!weg || !weg.size) return { all, valid };
  const raus = new Set(), bleibt = valid.filter((e) => !weg.has(e.id));
  for (const e of valid) {
    if (!weg.has(e.id)) continue;
    if (!erloes[e.id]) { raus.add(e.id); continue; }
    const kasten = bleibt.filter((x) => x.weekTag === e.weekTag && x.block === e.block), ziel = kasten.length ? kasten : bleibt.filter((x) => x.baustelle === e.baustelle), tot = ziel.reduce((s, x) => s + x.net, 0);
    if (!tot) continue;
    for (const x of ziel) { const t = x.net / tot, q = erloesQuellen[x.id] || (erloesQuellen[x.id] = {}); erloes[x.id] = (erloes[x.id] || 0) + erloes[e.id] * t; for (const [nr, b] of Object.entries(erloesQuellen[e.id] || {})) q[nr] = (q[nr] || 0) + b * t; }
    delete erloes[e.id]; delete erloesQuellen[e.id]; raus.add(e.id);
  }
  return { all: all.map((e) => (raus.has(e.id) ? { ...e, abwesendBezahlt: true, wirk: { ...e.wirk, zaehlt: false, lohn: false, fuel: false } } : e)), valid: valid.filter((e) => !raus.has(e.id)) };
}
