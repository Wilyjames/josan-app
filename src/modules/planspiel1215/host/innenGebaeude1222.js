// ============================================================
//  C2-PS-INNEN-W2 · 22.12.2026 — UN LIEU QUI PORTE `modell1222` S'OUVRE DANS LE DESSIN du socle (Modell1222Ansicht, clé
//  planspiel:innen_modell_1222). Générique : les accroches W1, W2 et W3 posent toutes ce champ. La vue d'hier reste derrière
//  « Alle bisherigen Angaben zu diesem Ort » (gestern1222). Posé par host/innenMotor.jsx à l'ouverture : innenLesen garde sa réponse.
//  Sans le champ (clé AUS, autre lieu) : la réponse reçue elle-même.
// ============================================================
import { INNEN_MODELL_DOMAENE } from "../../../lib/planspielInnenModell1222.js";
import { nachbarn, ortSchluessel } from "../lesen/innen/modell1222/register.js";

const tor = (n) => (n && n.domaene ? { titel: n.name, ziel: n.domaene.startsWith("profil/") ? n.domaene.replace("/", ":") : `innen:${n.domaene}` } : null);

/** `r` = la réponse de innenLesen, telle quelle sans `modell1222`. Le voisinage : le registre du socle, sinon l'entrée et la sortie du modèle. */
export function gebaeude1222(r) {
  const modell = r && r.art === "innen" ? r.modell : null, M = modell && modell.modell1222;
  if (!M || !M.achse || r.domaene === INNEN_MODELL_DOMAENE) return r;
  const n = nachbarn(r.domaene, r.ziel);
  return { ...r, domaene: INNEN_MODELL_DOMAENE,
    modell: { ...modell, ort1222: { schluessel: ortSchluessel(r.domaene, r.ziel), titel: modell.titel || M.frage, von: n.von || tor(M.eingang), nach: n.nach || tor(M.ausgang) }, gestern1222: r.domaene } };
}
