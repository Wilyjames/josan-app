// ============================================================
//  PLANSPIEL · PLAN 1222 · SIMKERN — LIRE LA COPIE : l'état de l'app → le monde de calcul de la V2 (PUR ; contrat : _vertrag.js).
//  AUCUNE lecture neuve : anschluss/echt.js `laufVorbereiten` (la même que la Lage, les Szenarien, le Wochenplan V2), semaine par
//  semaine, puis les semaines sont jointes. L'état reçu n'est jamais modifié : une semaine complétée est une copie.
// ============================================================
import { laufVorbereiten, montagVon } from "../../../../v2/anschluss/echt.js";
import { personenEindeutig, nurImPlan } from "../../../../v2/anschluss/personEindeutig1222.js";
import { ohneFunktionMarken } from "./ohneFunktion1225.js";
import { v2Werkzeuge } from "../../../../v2/anschluss/werkzeugTor.js";
import { tagVon, plusTage, istIsoTag, berlinMinuten } from "../../../../v2/kern/zeit.js";

export const liste = (x) => (Array.isArray(x) ? x : []);
export const txt = (v) => (v == null ? "" : String(v)).trim();
export const gleich = (a, b) => txt(a).toLowerCase() === txt(b).toLowerCase();
/** Combien de semaines au plus dans un calcul (la fenêtre suit les événements). */
export const MAX_WOCHEN = 6;

/** Le lundi d'un jour « AAAA-MM-JJ ». */
export function montagDes(iso) { const [y, m, d] = iso.split("-").map(Number); return plusTage(iso, -((new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7)); }
/** Les lundis touchés, du premier au dernier jour (bornés). */
export function wochenZwischen(von, bis) {
  const out = [];
  for (let t = montagDes(von); t <= bis && out.length < MAX_WOCHEN; t = plusTage(t, 7)) out.push(t);
  return out;
}
const leereWoche = (montag) => ({ tag: `neu:${montag}`, monday: new Date(berlinMinuten(montag, "12:00") * 60000).toISOString(), blocks: [] });

/** L'état avec une semaine pour chaque lundi demandé (une semaine jamais planifiée est vide, pas « nicht gelesen »). */
export function mitWochen(stand, montage) {
  if (!stand || !Array.isArray(stand.weeks)) return stand;
  const da = new Set(stand.weeks.map(montagVon));
  const neu = montage.filter((m) => !da.has(m)).map(leereWoche);
  return neu.length ? { ...stand, weeks: [...stand.weeks, ...neu] } : stand;
}

const zusammen = (a, b) => { const g = new Set(liste(a).map((s) => `${s.von}-${s.bis}`)); return [...liste(a), ...liste(b).filter((s) => !g.has(`${s.von}-${s.bis}`))]; };
function personZusammen(a, b) {
  const x = a.eigenschaften || {}, y = b.eigenschaften || {};
  let funktionen = x.funktionen && y.funktionen ? { ...x.funktionen } : null;
  if (funktionen) for (const [f, q] of Object.entries(y.funktionen)) {
    const p = funktionen[f] || {};
    funktionen[f] = Object.fromEntries([...new Set([...Object.keys(p), ...Object.keys(q)])].map((k) => [k, zusammen(p[k], q[k])]));
  }
  return { ...a, eigenschaften: { ...x, funktionen, sperren: zusammen(x.sperren, y.sperren), nein: zusammen(x.nein, y.nein), unsicher: zusammen(x.unsicher, y.unsicher) } };
}

/**
 * Le monde des semaines demandées. → { gelesen:false, grund } |
 *   { gelesen:true, welt, von, bis, inFenster(segment), namen: Map(personId → Name), nichtGelesen: [source] }
 */
export function weltLesen(stand, montage) {
  if (!stand || !Array.isArray(stand.weeks)) return { gelesen: false, grund: "Der Wochenplan ist nicht gelesen." };
  const p = personenEindeutig({ ...mitWochen(stand, montage), week: null }), s = p.stand;   // une case sans maId : la même personne que dans les Stammdaten
  let welt = null;
  for (const m of montage) {
    let v; try { v = laufVorbereiten(s, { heute: m }); } catch { return { gelesen: false, grund: "Der Wochenplan ist nicht lesbar." }; }
    const w = v.hit ? v.hit.wert.welt : v.welt;
    if (!welt) { welt = w; continue; }
    const da = new Set(welt.engagements.map((e) => e.engagementId));
    const zutDa = new Set(liste(welt.personal.zuteilungen).map((z) => `${z.engagementId}|${z.ressourceId}|${z.rolle}`));
    const p2 = new Map(liste(w.personal.ressourcen).map((r) => [r.id, r]));
    welt = { ...welt, engagements: [...welt.engagements, ...w.engagements.filter((e) => !da.has(e.engagementId))],
      personal: { ...welt.personal, ressourcen: liste(welt.personal.ressourcen).map((r) => (p2.has(r.id) ? personZusammen(r, p2.get(r.id)) : r)),
        zuteilungen: [...liste(welt.personal.zuteilungen), ...liste(w.personal.zuteilungen).filter((z) => !zutDa.has(`${z.engagementId}|${z.ressourceId}|${z.rolle}`))] } };
  }
  const fremd = nurImPlan(welt.personal.zuteilungen, welt.personal.ressourcen, { immer: true });
  if (fremd.length) welt = { ...welt, personal: { ...welt.personal, ressourcen: [...welt.personal.ressourcen, ...fremd] } };
  welt = ohneFunktionMarken(welt, stand);
  const von = montage[0], bis = plusTage(montage[montage.length - 1], 6);
  const tag = (seg) => tagVon(seg.von);
  return { gelesen: true, welt: fahrerSetzen(welt, stand), von, bis, mehrdeutig: p.mehrdeutig, idVon: p.idVon, fremd: fremd.map((r) => r.id), inFenster: (seg) => tag(seg) >= von && tag(seg) <= bis,
    namen: new Map(liste(stand.sd && stand.sd.mitarbeiter).filter((m) => m && m.id).map((m) => [String(m.id), txt(m.name)])),   // les « name:… » n'y sont pas : leur nom est lu dans la case
    nichtGelesen: Object.entries(welt.personal.quellen || {}).filter(([, q]) => q !== "gelesen").map(([q]) => q).concat((stand && stand.nachweise && stand.nachweise.ungeprueft) || []) };   // 26.12. (planung:plan_ungeprueft_1226) : « Medizinische Nachweise », wo dieses Profil kein Ja / Nein bekommt
}

/**
 * Une mémoire pour plusieurs calculs sur le même état : la semaine lue y est rangée par l'OBJET `stand` et ses semaines. À n'employer que si cet état n'est pas
 * modifié sur place, et à jeter après (en direct : une par passage). Ce qu'elle rend se LIT, ne se modifie jamais. Sans elle, tout est relu.
 */
export const merkNeu = () => new WeakMap();
export function weltGemerkt(stand, montage, merk) {
  if (!merk || !stand || typeof stand !== "object") return weltLesen(stand, montage);
  const je = merk.get(stand) || merk.set(stand, new Map()).get(stand), k = `welt|${montage.join()}`;
  if (!je.has(k)) je.set(k, weltLesen(stand, montage));
  return je.get(k);
}

/** Le permis à `bis`, dit par l'outil du Fuhrpark. La règle de la maison (fuhrpark/logic.js, n° 332) : périmé est un fait → « ungueltig » ;
 *  pas saisi, ou sans numéro, est une lacune → « unbekannt », à confirmer. Une donnée absente ne coupe jamais une Schicht. */
function scheinStand(akten, id, bis) {
  const f = v2Werkzeuge().fuehrerscheinStatus, akte = akten && akten[id];
  if (!akte || typeof f !== "function") return "unbekannt";
  const s = f(akte, new Date(bis * 60000));
  return s && s.fahrbereit ? "gueltig" : s && s.status === "abgelaufen" ? "ungueltig" : "unbekannt";
}
const teamJe = (welt) => { const m = new Map(); for (const z of liste(welt.personal && welt.personal.zuteilungen)) { if (!m.has(z.engagementId)) m.set(z.engagementId, new Set()); m.get(z.engagementId).add(z.ressourceId); } return m; };
/** Le conducteur est toujours pris dans l'équipe du moment, avec son permis lu à la fin de la Schicht (non lu : « unbekannt »). */
export function fahrerSetzen(welt, stand) {
  if (!welt || !liste(welt.engagements).some((e) => e.fahrzeug)) return welt;
  const team = teamJe(welt);
  const akten = stand && stand.fuehrerscheine && typeof stand.fuehrerscheine === "object" ? stand.fuehrerscheine : null;
  return { ...welt, engagements: welt.engagements.map((e) => (!e.fahrzeug ? e
    : { ...e, fahrzeug: { ...e.fahrzeug, fahrer: [...(team.get(e.engagementId) || [])].map((personId) => ({ personId, fuehrerschein: scheinStand(akten, personId, e.segment.bis) })) } })) };
}
/** Le permis d'une personne pour la recherche : tel qu'il vaut à `bis`. */
export const scheinVon = (stand, bis) => {
  const akten = stand && stand.fuehrerscheine && typeof stand.fuehrerscheine === "object" ? stand.fuehrerscheine : null;
  return (id) => scheinStand(akten, id, bis);
};
export { istIsoTag, plusTage, tagVon };
