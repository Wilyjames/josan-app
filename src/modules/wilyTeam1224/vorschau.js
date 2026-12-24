// « Frag Wily » · L'APERÇU ET L'ORDRE QUI ATTEND — lus dans la mémoire que Wily tient déjà (gedaechtnis.js, auftraege.js) : rien n'est gardé ici.
//  Une mémoire illisible ne dit rien : la ligne garde sa phrase, « Für dich » n'invente aucun point.
import { verlaufLesen } from "../../lib/assistent/gedaechtnis.js";
import { auftraegeLesen } from "../../lib/assistent/auftraege.js";
import { geraeteSpeicher } from "../smart/speicher.js";

const txt = (v) => (v == null ? "" : String(v)).replace(/\s+/g, " ").trim();
const speicherVon = (sp) => { if (sp !== undefined) return sp; try { return geraeteSpeicher(); } catch { return null; } };

/** { text, zeit } de la dernière réponse de Wily, ou null. */
export function letzteAntwort(sp) {
  const l = verlaufLesen(speicherVon(sp)), e = Array.isArray(l) ? l.find((x) => x && Array.isArray(x.saetze) && txt(x.saetze[0])) : null;
  return e ? { text: txt(e.saetze[0]), zeit: e.zeit || null } : null;
}

const ENTWURF = /^\s*Entwurf\s*[:·–-]\s*/i;
/**
 *  Les ordres préparés qui attendent le « Ja » de CETTE personne : [{ id, titel, frage, zeit }], le plus récent d'abord. Même règle que la liste de Wily
 *  (istEntwurfZeile, handelnKonto.js). Une phrase redite ne compte qu'une fois : sa dernière préparation dit où elle en est, répondue ou non.
 */
export function wartetAufJa(sp, person = null) {
  const l = auftraegeLesen(speicherVon(sp)), wer = txt(person), gesagt = new Set();
  return (Array.isArray(l) ? l : []).filter((a) => {
    const f = txt(a.frage).toLowerCase(); if (!f || a.geste || (wer && txt(a.person) !== wer) || gesagt.has(f)) return false;
    gesagt.add(f); return txt(a.stand) === "offen";
  }).map((a) => ({ id: String(a.id), titel: txt(a.titel).replace(ENTWURF, ""), frage: txt(a.frage), zeit: a.zeit || null }));
}
