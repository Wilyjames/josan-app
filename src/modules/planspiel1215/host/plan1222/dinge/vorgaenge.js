// ============================================================
//  PLANSPIEL · PLAN 1222 · DINGE — LES DOSSIERS EN COURS ET LEURS OBJETS. PUR. Le jugement d'un dossier (vert, orange, rouge) et la
//  Baustelle qu'il nomme viennent de la fenêtre ABLAEUFE (ablaeufe/index.js, ablaeufe/stunden.js) : rien n'est rejugé ici.
//  → [{ id, ablauf, titel, zustand, bezug [id d'objet], einsaetze [id d'Einsatz] }] | null (lecture manquante, jamais [])
//  Un dossier rattaché à un projet touche le PROJET, pas chacune de ses Schichten : anleuchten() remonte au projet tout seul.
// ============================================================
import { bezugVon } from "../ablaeufe/stunden.js";
import { txt, liste, did } from "./_form.js";

const ZUST = { gruen: "ok", orange: "offen", rot: "rot" };
const PERSON_FELDER = ["maId", "personId", "abwesenderMaId", "ersatzMaId"];

export function vorgaengeAus({ punkte = null, dossiers = null, kettenDossiers = null, stand = null } = {}) {
  if (!Array.isArray(punkte)) return null;
  const kontext = new Map();
  for (const e of liste(dossiers && dossiers.ketten)) if (e && e.kette) kontext.set(txt(e.kette.id), e.kette.kontext);
  for (const k of liste(kettenDossiers)) if (k) kontext.set(txt(k.id), k.kontext);
  return punkte.map((p) => {
    const c = kontext.get(txt(p.id)) || {}, b = bezugVon(c, stand), bezug = [];
    if (b.ueber === "Projekt" && b.schichten.length) bezug.push(did("projekt", b.schichten[0].projekt));
    else if (b.ueber === "Baustelle") bezug.push(did("baustelle", b.name));
    for (const f of PERSON_FELDER) if (txt(c[f])) bezug.push(did("person", c[f]));
    return { id: txt(p.id), ablauf: txt((p.modell && p.modell.ablauf) || p.ablauf), titel: txt(p.name), zustand: ZUST[p.zustand] || "unbekannt", bezug: [...new Set(bezug)], einsaetze: b.ueber === "Schicht" ? b.schichten.map((s) => s.id) : [] };
  });
}
