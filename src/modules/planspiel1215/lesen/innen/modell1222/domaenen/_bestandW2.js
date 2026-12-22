// ============================================================
//  C2-PS-INNEN-W2 · 22.12.2026 — RIEN DE L'INTÉRIEUR D'HIER NE SE PERD (clé planspiel:innen_modell_1222). Module PUR.
//  Règle du Chef (22.12) : compléter, ne pas changer. Le lecteur d'aujourd'hui (lesen/innen/<domaene>.js) reste la base : chaque objet
//  qu'il montre se retrouve dans une pièce du chemin —
//   1. il EST un objet du modèle (même chose, mieux dite) ;  2. il est posé chez l'objet auquel il est lié (`teile` : les papiers d'un
//   véhicule, les mouvements d'un article) ;  3. sinon il rejoint, dans la pièce de son étape, un groupe avec son nombre.
//  Chaque objet dit ce qu'il contient : `enthaelt` = les ids d'hier (la fiche d'hier s'ouvre par eux), `teile` = ce qui est posé chez lui.
//  Les droits et la règle des noms sont ceux du lecteur d'hier : ce qu'il tait reste tu.
// ============================================================
import { txt, liste, datumDe, mehr, objekt } from "./_hilfeW2.js";

/** Les codes que le lecteur d'hier laisse passer, en mots (fuhrpark/logic.js). */
const WORT = Object.freeze({ verfuegbar: "verfügbar", werkstatt: "in der Werkstatt", stillgelegt: "stillgelegt" });
/** Un état qui n'attend plus rien. */
const ZU = /^(erledigt|beantwortet|abgelegt|geliefert|angenommen|vorrätig|bestätigt|unterschrieben|zurückgezogen|abgeschlossen|abgelehnt|geklärt|laufend|storniert|akzeptiert|verfügbar|belegt)/i;
const lesbar = (v) => { const s = (WORT[txt(v)] || txt(v)).replace(/\d{4}-\d{2}-\d{2}(T\S*)?/g, (d) => datumDe(d) || ""); return !s || s === "nicht gelesen" ? null : s; };

/**
 * @param {object[]} objekte   les objets du modèle, déjà ordonnés
 * @param {object} alt         le modèle du lecteur d'hier
 * @param {{ raeume: Record<string, [string, string, string, string]>, gleich?: (id: string) => string | null }} o
 *   raeume : art d'hier → [stufe, art du contrat, nom au singulier, nom au pluriel] ; gleich : id d'hier → id du modèle
 */
export function mitBestand(objekte, alt, { raeume, gleich = () => null }) {
  const alte = liste(alt && alt.objekte), links = new Map();
  for (const l of liste(alt && alt.links)) links.set(l.von, [...(links.get(l.von) || []), l.nach]);
  const aus = objekte.map((o) => ({ ...o, enthaelt: [...(o.enthaelt || [])], teile: [...(o.teile || [])] }));
  const nach = new Map(aus.map((o) => [o.id, o]));
  const traeger = new Map(aus.flatMap((o) => o.enthaelt.map((id) => [id, o])));
  const direkt = (id) => nach.get(id) || nach.get(gleich(id)) || traeger.get(id) || null;
  const gruppen = new Map();
  for (const a of alte) {
    const selbst = direkt(a.id);
    if (selbst) { if (!selbst.enthaelt.includes(a.id)) selbst.enthaelt.push(a.id); continue; }
    const teil = { id: a.id, name: lesbar(a.titel) || "Eintrag", grund: lesbar(a.zustandText), stand: datumDe(a.stand), links: links.get(a.id) || [] };
    const bei = teil.links.map(direkt).find(Boolean) || aus.find((o) => o.links.includes(a.id));
    if (bei) { bei.enthaelt.push(a.id); bei.teile.push(teil); continue; }
    gruppen.set(a.art, [...(gruppen.get(a.art) || []), teil]);
  }
  for (const [art, teile] of gruppen) {
    const [stufe, form, eins, viele] = raeume[art] || raeume.sonst;
    const je = new Map(); for (const t of teile) { const k = t.grund || "ohne Angabe"; je.set(k, (je.get(k) || 0) + 1); }
    const grund = `${[...je].map(([k, n]) => `${n} × ${k}`).join(", ")}.`;
    aus.push({ ...objekt({ id: `bestand:${art}`, art: form, name: mehr(teile.length, eins, viele), stufe, zustand: teile.every((t) => ZU.test(t.grund || "")) ? "ok" : "ohne", grund, links: [...new Set(teile.flatMap((t) => t.links))],
      getan: grund, fehlt: "Hier ist nichts als offen eingetragen." }), enthaelt: teile.map((t) => t.id), teile });
  }
  return aus;
}
