// ============================================================
//  V2 · ANSCHLUSS · personEindeutig1222.js (C2-SIM-KERN, 22.12.2026) — « UNE PERSONNE = UN SEUL ID », avant tout calcul.
//  Défaut (trouvé par C2-KONZEPT dans l'app montée) : une case du Wochenplan sans maId devient la personne « name:arvid … »
//  (personal/lesen/planLesen.js), alors que la même personne des Stammdaten porte son id. Retirée sous un nom, elle restait libre
//  sous l'autre : « Arvid fällt aus → Ersatz möglich: Arvid » ; et qui travaille déjà ailleurs paraissait libre.
//  Ici : une COPIE de l'état où l'id manquant est complété quand le nom n'existe qu'UNE fois dans les Stammdaten. Un nom porté par
//  deux personnes n'est jamais deviné : `mehrdeutig` le dit, l'appelant ne propose alors aucune des deux à ce moment-là.
//  Un nom inconnu des Stammdaten (ou en double) reste tel quel : il TIENT sa place, mais rien de lui n'est vérifiable (`nurImPlan`). PUR ; l'état reçu n'est jamais modifié ; rien à compléter → le même objet.
//  Les semaines complétées sont gardées par référence : le même état lu donne le même objet, les caches des moteurs tiennent.
// ============================================================
import { personSchluessel } from "../personal/lesen/planLesen.js";

const liste = (x) => (Array.isArray(x) ? x : []);
const txt = (v) => (v == null ? "" : String(v)).trim();
export const NICHT_EINDEUTIG = "Diese Person ist nicht eindeutig: Der Name steht mehrmals in den Stammdaten. Bitte zuerst im Wochenplan die richtige Person auswählen.";

/** « name:<nom> » → [ids des Stammdaten]. */
function namenJe(mitarbeiter) {
  const m = new Map();
  for (const x of mitarbeiter) if (x && txt(x.id) && txt(x.name)) { const k = personSchluessel(null, x.name); if (!m.has(k)) m.set(k, new Set()); m.get(k).add(String(x.id)); }
  return m;
}
/** Une case, compactée ([funktion, gemeldet, abgerechnet, auto, maId, abMaId, …]) ou non ; la règle de la personne effective est celle de zellePerson. */
function zelle(z, je, doppelt) {
  if (!z || typeof z !== "object") return z;
  const gepackt = Array.isArray(z), ab = txt(gepackt ? z[2] : z.abgerechnet), name = ab || txt(gepackt ? z[1] : z.gemeldet);
  const feld = gepackt ? (ab ? 5 : 4) : ab ? "abMaId" : "maId";
  if (!name || txt(z[feld])) return z;
  const k = personSchluessel(null, name), ids = je.get(k);
  if (!ids) return z;
  if (ids.size > 1) { doppelt.set(k, [...ids].sort()); return z; }
  const neu = gepackt ? [...z] : { ...z };
  if (gepackt) while (neu.length <= feld) neu.push("");
  neu[feld] = [...ids][0];
  return neu;
}
const wenn = (alt, f) => { let anders = false; const neu = alt.map((x) => { const y = f(x); if (y !== x) anders = true; return y; }); return anders ? neu : alt; };
function woche(w, je, doppelt) {
  if (!w || !Array.isArray(w.blocks)) return w;
  const blocks = wenn(w.blocks, (b) => {
    if (!b) return b;
    if (Array.isArray(b.p)) { const p = wenn(b.p, (r) => (Array.isArray(r) ? wenn(r, (z) => zelle(z, je, doppelt)) : r)); return p === b.p ? b : { ...b, p }; }
    if (Array.isArray(b.pers)) { const pers = wenn(b.pers, (r) => { if (!r || !Array.isArray(r.perDay)) return r; const d = wenn(r.perDay, (z) => zelle(z, je, doppelt)); return d === r.perDay ? r : { ...r, perDay: d }; }); return pers === b.pers ? b : { ...b, pers }; }
    return b;
  });
  return blocks === w.blocks ? w : { ...w, blocks };
}

const FERTIG = new WeakMap();   // Stammdaten → (semaine → { neu, doppelt })
/** → { stand, mehrdeutig: Map(« name:… » → [ids]), idVon(« name:… » ou id) → l'id quand il est sûr, sinon ce qui a été reçu } */
export function personenEindeutig(stand) {
  const ma = stand && stand.sd && Array.isArray(stand.sd.mitarbeiter) ? stand.sd.mitarbeiter : null;
  if (!ma || !Array.isArray(stand.weeks)) return { stand, mehrdeutig: new Map(), idVon: String };
  if (!FERTIG.has(ma)) FERTIG.set(ma, { je: namenJe(ma), wochen: new WeakMap(), listen: new WeakMap() });
  const F = FERTIG.get(ma), mehrdeutig = new Map();
  const eine = (w) => {
    if (!w || typeof w !== "object") return w;
    if (!F.wochen.has(w)) { const doppelt = new Map(); F.wochen.set(w, { neu: woche(w, F.je, doppelt), doppelt }); }
    const x = F.wochen.get(w); for (const [k, v] of x.doppelt) mehrdeutig.set(k, v);
    return x.neu;
  };
  let weeks = wenn(stand.weeks, eine);
  if (weeks !== stand.weeks) { if (F.listen.has(stand.weeks)) weeks = F.listen.get(stand.weeks); else F.listen.set(stand.weeks, weeks); }
  const week = eine(stand.week);
  return { stand: weeks === stand.weeks && week === stand.week ? stand : { ...stand, weeks, week }, mehrdeutig, idVon: (k) => { const ids = F.je.get(String(k)); return ids && ids.size === 1 ? [...ids][0] : String(k); } };
}
/** Les moments où un nom en double travaille, pour CHACUNE des personnes qui le portent : elles n'y sont pas proposées.
 *  Celle qui a au même moment une Schicht à elle (avec son id) n'est pas concernée : on sait où elle est. */
export function vielleichtDa(zuteilungen, mehrdeutig) {
  if (!mehrdeutig || !mehrdeutig.size) return [];
  const l = liste(zuteilungen).filter((z) => z && z.segment), sicher = (id, s) => l.some((z) => z.ressourceId === id && z.segment.von < s.bis && s.von < z.segment.bis);
  return l.filter((z) => mehrdeutig.has(z.ressourceId)).flatMap((z) => mehrdeutig.get(z.ressourceId).filter((id) => !sicher(id, z.segment)).map((ressourceId) => ({ ressourceId, engagementId: `vielleicht:${z.engagementId}`, segment: { ...z.segment }, rolle: z.rolle })));   // un engagement à part : elle occupe la personne, elle ne tient pas la place
}
/** Ceux que le plan inscrit sans que les Stammdaten les connaissent : une ressource à la forme de la lecture réelle, dont chaque titre est
 *  « zu bestätigen ». Sans elle, leur place passait pour vide. `immer` : aussi hors de leurs heures (Schicht déplacée) ; à l'appelant de ne pas les proposer. */
export function nurImPlan(zuteilungen, ressourcen, { immer = false } = {}) {
  const da = new Set(liste(ressourcen).map((r) => r && r.id)), je = new Map();
  for (const z of liste(zuteilungen)) if (z && z.segment && String(z.ressourceId).startsWith("name:") && !da.has(z.ressourceId)) {
    if (!je.has(z.ressourceId)) je.set(z.ressourceId, {});
    const f = je.get(z.ressourceId), k = String(z.rolle || "");
    f[k] = f[k] || { gueltig: [], offen: [], abgelaufen: [], gesperrt: [] };
    if (!immer) f[k].offen.push({ ...z.segment }); else if (!f[k].offen.length) f[k].offen.push({ von: 0, bis: 9e12 });
  }
  return [...je].map(([id, funktionen]) => ({ typ: "person", id, verfuegbar: [], eigenschaften: { funktionen, sperren: [], nein: [], unsicher: [], anzeige: id, nurImPlan: true } }));
}
