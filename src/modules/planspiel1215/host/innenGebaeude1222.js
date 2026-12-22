// ============================================================
//  C2-PS-INNEN-W2 · 22.12.2026 — UN LIEU QUI PORTE `modell1222` S'OUVRE DANS LE DESSIN du socle (Modell1222Ansicht, clé
//  planspiel:innen_modell_1222). Générique : les accroches W1, W2 et W3 posent toutes ce champ. La vue d'hier reste derrière
//  « Alle bisherigen Angaben zu diesem Ort » (gestern1222). Sans le champ (clé AUS, autre lieu) : null, rien ne change.
// ============================================================
import { INNEN_MODELL_DOMAENE } from "../../../lib/planspielInnenModell1222.js";
import { nachbarn, ortSchluessel } from "../lesen/innen/modell1222/register.js";

const tor = (n) => (n && n.domaene ? { titel: n.name, ziel: n.domaene.startsWith("profil/") ? n.domaene.replace("/", ":") : `innen:${n.domaene}` } : null);

/** `e` = l'élément ouvert, `modell` = la sortie de innenLesen. Le voisinage : le registre du socle, sinon l'entrée et la sortie du modèle. */
export function gebaeude1222(e, modell) {
  const M = modell && modell.modell1222; if (!M || !M.achse) return null;
  const n = nachbarn(e.domaene, e.ziel);
  return { art: "innen", domaene: INNEN_MODELL_DOMAENE, anker: e.anker, filter: e.filter, ziel: e.ziel, hinweis: e.hinweis,
    modell: { ...modell, ort1222: { schluessel: ortSchluessel(e.domaene, e.ziel), titel: modell.titel || M.frage, von: n.von || tor(M.eingang), nach: n.nach || tor(M.ausgang) }, gestern1222: e.domaene } };
}
