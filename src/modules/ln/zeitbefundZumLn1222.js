// ============================================================
//  V2 · §4.2 [T10] (clé concept:v2_parcours_1222, avec concept:zeitbefund_ln_1214) — DU LN AU ZEITBEFUND, ET RETOUR.
//  Concept : « Ouvrir la vacation et le constat en attente, puis revenir à la pièce concernée une fois la validation reçue. »
//  Les cas sont ceux de la règle ln_zeitbefund_offen (lnZeitbefundOffenQuelle) ; ici on y ajoute la première Schicht en
//  attente, pour ouvrir la bonne semaine et revenir sur le bon LN. PUR. Aucune heure n'est lue : le statut seul.
// ============================================================
import { weekEinsaetze, geplanteSchicht } from "../../lib/woche.js";
import { istKeinName } from "../../lib/dispo/wocheErsetzenPlan.js";
import { lnZeitbefundOffenQuelle, zeitbefundStatusAus } from "./zeitbefundLn1214.js";

const txt = (v) => (v == null ? "" : String(v)).trim();

/** undefined : pas lu ; null : lecture refusée ; sinon [{ id, baustelle, montag, weekTag, wi, lnKey, n }]. */
export function zeitbefundFaelle({ weeks, ist, ln, heute }) {
  const status = ist === undefined ? undefined : zeitbefundStatusAus(ist);
  const liste = lnZeitbefundOffenQuelle({ weeks, status, ln, heute });
  if (!Array.isArray(liste)) return liste;
  return liste.map((x) => {
    const weekTag = x.id.slice("zb-ln:".length, x.id.length - x.baustelle.length - 1);
    const wi = weeks.findIndex((w) => w && w.tag === weekTag);
    const offen = weekEinsaetze(weeks[wi]).filter((e) => e && geplanteSchicht(e) && !e.unbestaetigt && !istKeinName(e.name)
      && (txt(e.baustelle) || "—") === x.baustelle && status[e.id] && !status[e.id].ok);
    const e = offen.sort((a, b) => a.tag - b.tag)[0];
    return { id: x.id, baustelle: x.baustelle, montag: x.tag, weekTag, wi, lnKey: e ? `${weekTag}|${e.block}|${e.tag}` : "", n: offen.length };
  });
}

/** Le cas ouvert est-il réglé ? "offen" | "frei" | "nicht_gelesen". */
export function fallStand(fall, faelle) {
  if (!fall) return "nicht_gelesen";
  if (!Array.isArray(faelle)) return "nicht_gelesen";
  return faelle.some((x) => x.id === fall.id) ? "offen" : "frei";
}
