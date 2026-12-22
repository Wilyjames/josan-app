// ============================================================
//  PLANSPIEL · PLAN 1222 · DINGE — UN OBJET DE LA CARTE → CE QUE LA MAIN CONNAÎT (hand/_vertrag.js, hand/gesten.js). PUR.
//  Rien n'est exécuté ici : hand/ montre la liste, relit l'état, demande le Ja et passe par les gestes existants de l'app.
//  Sans la case du plan, sans nom lisible pour ce profil, ou sans vrai identifiant : pas de geste (null), jamais un geste deviné.
// ============================================================
import { rohId, txt, liste } from "./_form.js";
import { EINE_PERSON } from "./graph.js";

const nameOk = (n) => txt(n) && txt(n) !== EINE_PERSON && txt(n) !== "Du";
const echt = (id) => txt(id) && !txt(id).startsWith("name:");
const zelleOk = (z) => !!z && !!z.weekTag && [z.block, z.tag, z.pi].every((x) => x !== undefined && x !== null && x !== "");

/** La personne d'un poste (ou celle qui y est encore inscrite et qui manque), à SA case du plan → objet « schicht » de la main. */
export function handPosten(graph, schichtId, posten) {
  const d = graph.dinge.get(schichtId); const wer = posten && (posten.person || posten.fehlt); if (!d || !posten) return null;
  if (!wer) return zelleOk(posten.zelle) ? { typ: "schicht", id: [posten.zelle.weekTag, posten.zelle.block, posten.zelle.tag, posten.zelle.pi].join("_"), ...posten.zelle, status: "offen" } : null;   // la case vide du plan
  const e = liste(d.roh.einsaetze).find((x) => x.person === wer && zelleOk(x.zelle)), p = graph.dinge.get(`person:${wer}`);
  if (!e || !p || !nameOk(p.name)) return null;
  return { typ: "schicht", id: e.id, ...e.zelle, person: p.name, ...(e.antwort && e.antwort.art === "abwesend" ? { abwesend: true } : {}), status: e.stufen && e.stufen[3] === "ja" ? "bestaetigt" : "offen" };
}

export function handObjekt(graph, id) {
  const d = graph.dinge.get(id); if (!d) return null;
  const roh = rohId(id), w = liste(d.roh.einsaetze)[0];
  if (d.art === "schicht") return w && w.zelle && w.zelle.weekTag ? { typ: "baustelle", id: txt(d.roh.baustelle), name: txt(d.roh.baustelle), weekTag: w.zelle.weekTag, block: w.zelle.block } : null;   // la Schicht entière : LN, plan, matériel ; les personnes, poste par poste
  if (d.art === "ln") return handObjekt(graph, `schicht:${d.roh.schicht}`);
  if (d.art === "person") return echt(roh) && nameOk(d.name) ? { typ: "person", id: roh, name: d.name } : null;
  if (d.art === "projekt") return d.roh.ohneProjekt || roh.startsWith("baustelle:") ? null : { typ: "projekt", id: roh, name: d.name };
  if (["fahrzeug", "unterkunft", "material"].includes(d.art)) return echt(roh) ? { typ: d.art, id: roh, name: d.name } : null;
  return null;
}

/** « Diese Person springt ein » : l'action complète, prête pour la liste de la main. */
export function ersatzAktion(objekt, kandidat) {
  if (!objekt || !kandidat || !nameOk(kandidat.name) || !echt(kandidat.person)) return null;
  const { weekTag, block, tag, pi, person } = objekt;
  // « Ersatz » demande une absence déclarée ; sinon la main échange la personne, ou remplit la case vide
  if (!objekt.abwesend) return { id: "besetzen", art: "plan.besetzen", objekt: { typ: "schicht", id: objekt.id }, werte: { weekTag, block, tag, pi, name: kandidat.name, maId: kandidat.person, ...(person ? { statt: person } : {}) } };
  return { id: "ersatz", art: "plan.ersatz", objekt: { typ: "schicht", id: objekt.id }, werte: { weekTag, block, tag, pi, abwesender: person, ersatz: kandidat.name, ersatzMaId: kandidat.person } };
}
