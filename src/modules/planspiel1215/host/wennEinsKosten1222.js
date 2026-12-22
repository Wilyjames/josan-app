// ============================================================
//  PLANSPIEL · WENN-EINS P11 (compte 2, 22.12.2026 ; recette R07, R12, R13, R19, R60 ; audit AU-6.7 ; clé planspiel:plan_konzept_1222) — CE QUE COÛTE
//  CHAQUE VARIANTE. Les prix viennent seulement de la personne (« deine Annahme »), les quantités du calcul : nuits sans lit, heures de l'extérieur.
//  Règles et phrases : simkern/kosten.js. Un prix absent n'est jamais 0. Rien n'est enregistré : tout vit dans `merk.preise`. PUR.
//    PREISE = { bett, std, grenze, ausstieg, weitere: [{ id, text, anzahl, betrag, fuer: "ersatz"|…|null (toutes) }], plan: { id, K }|null, zurueck: id|null }
// ============================================================
import { centAus, euro, kostenVon, mehrkosten, neuEntscheiden } from "./plan1222/simkern/kosten.js";
import { FIKTIV } from "./wennEinsModell1222.js";

const liste = (x) => (Array.isArray(x) ? x : []);
export const OHNE_PREISE = Object.freeze({ bett: "", std: "", grenze: "", ausstieg: "", weitere: Object.freeze([]), plan: null, zurueck: null });
/** Un montant tapé qui n'en est pas un : dit à côté du champ, jamais lu comme 0. */
export const unlesbar = (t) => String(t || "").trim() !== "" && centAus(t) == null;

/** Les quantités d'une variante : { naechte, stunden, luecken }. Un lit libre dans une maison à nous n'est pas à payer. */
export function mengenVon(b, r) {
  const naechte = new Set(), luecken = []; let min = 0;
  const je = new Map(liste(r.roh.g.betten && r.roh.g.betten.verdikte).map((v) => [v.engagementId, v]));
  for (const [eid, x] of r.roh.je) for (const id of new Set(x.ersatz)) {
    if (String(id).startsWith(FIKTIV) && x.segment) min += x.segment.bis - x.segment.von;
    for (const n of liste(je.get(eid) && je.get(eid).naechte)) { const p = liste(n.personen).find((y) => y.person === String(id)); if (p && !["nachgewiesen", "kapazitaet"].includes(p.art)) naechte.add(`${id}|${n.iso}`); }
  }
  const neu = [...r.roh.je.values()].some((x) => x.ersatz.length);
  if (neu && !b.leser.darf.unterkunft) luecken.push("Betten: keine Berechtigung"); else if (neu && !Array.isArray(b.stand.unterkuenfte)) luecken.push("Betten: nicht gelesen");
  return { naechte: naechte.size, stunden: Math.round(min / 6) / 10, luecken };
}
/** Le coût d'une variante. L'annulation n'a que ce que la personne ajoute. */
export function kostenFuer(b, o, preise) {
  const P = { ...OHNE_PREISE, ...(preise || {}) }, m = mengenVon(b, o.r);
  return kostenVon([
    ...(m.naechte ? [{ text: "Betten, die zu suchen sind", menge: m.naechte, einheit: m.naechte === 1 ? "Nacht" : "Nächte", preis: P.bett }] : []),
    ...(m.stunden ? [{ text: "Hilfe von außen", menge: m.stunden, einheit: "Std.", preis: P.std }] : []),
    ...liste(P.weitere).filter((w) => !w.fuer || w.fuer === o.id).map((w) => { const t = String(w.anzahl ?? "").trim(), n = t === "" ? 1 : Number(t.replace(",", ".")); return { text: w.text || "Weitere Kosten", menge: Number.isFinite(n) && n >= 0 ? n : NaN, preis: w.betrag }; }),
  ], { grenze: P.grenze, luecken: m.luecken });
}
export const postenText = (p) => `${p.text}: ${p.menge === 1 && !p.einheit ? "" : `${Number.isFinite(p.menge) ? p.menge.toLocaleString("de-DE") : "?"}${p.einheit ? ` ${p.einheit}` : ""} × `}${p.preisCt == null ? "Preis fehlt" : euro(p.preisCt)}${p.betragCt != null && p.menge !== 1 ? ` = ${euro(p.betragCt)}` : ""}`;

/** Toutes les variantes : coût, et ce que chacune coûte de plus que la recommandée. `L` : les variantes avec leur lettre. */
export function kostenAlle(b, L, preise) {
  const K = new Map(L.map((o) => [o.id, kostenFuer(b, o, preise)])), rat = L.find((o) => o.empfohlen) || null, plan = preise && preise.plan;
  const gegen = rat ? L.filter((o) => o !== rat && o.id !== "absagen").map((o) => ({ id: o.id, text: `${o.buchstabe} gegen ${rat.buchstabe}: ${mehrkosten(K.get(rat.id), K.get(o.id)).satz}` })) : [];
  const alt = plan && L.find((o) => o.id === plan.id), zurueck = alt && preise.zurueck ? K.get(preise.zurueck) || null : null;
  return { K, gegen, neu: alt ? { name: `${alt.buchstabe} · ${alt.name}`, ...neuEntscheiden({ geplant: plan.K, jetzt: K.get(alt.id), rueckfall: zurueck, ausstieg: preise.ausstieg, grenze: preise.grenze }) } : null };
}
