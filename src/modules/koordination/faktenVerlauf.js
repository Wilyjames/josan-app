// ============================================================
//  GF-21 · K23.7 — LE JOURNAL DES FAITS, ET CE QU'IL DÉCIDE AU TROISIÈME JOUR.
//  Fichier PUR, sans magasin ni réseau : le repository lui passe le journal
//  qu'il a lu et reçoit celui qu'il doit écrire. Il vit dans un fichier à lui
//  parce que les numéros de ligne de `koordination/repository.js` sont cités
//  par des milliers de références : rien n'y est inséré.
//
//  L'écran du Morgen-Digest dit CE QU'IL MONTRE (les faits mesurés de la file,
//  avec leur identifiant) et le JOUR où il le montre. Ici :
//   · le jour entre au journal du fait, UNE fois par jour — un second passage
//     le même matin n'est pas une seconde occurrence ;
//   · au deuxième jour DISTINCT (24.12 ; hier au troisième) dans la fenêtre, le fait devient `faellig` ;
//   · et son compteur REPART À ZÉRO. Sans cela la condition resterait vraie
//     des semaines et la tâche renaîtrait le lendemain de sa clôture : la
//     répétition suivante doit se reconstituer par deux jours NEUFS. Les
//     signalements restent datés (`gemeldet`), pour qu'on puisse lire combien
//     de fois ce point est remonté.
//
//  RIEN SANS FAIT MESURÉ : une liste vide ne touche pas le journal.
// ============================================================
import { clean } from "../../lib/format.js";
import { wiederkehrTage, istWiederkehrend } from "./logic.js";

/** Les faits que l'écran dit avoir montrés, nettoyés ; sans identifiant, pas de fait. */
export function gesehneFakten(fakten) {
  return (Array.isArray(fakten) ? fakten : [])
    .map((f) => ({ faktId: clean(f && f.id), text: clean(f && f.text), ziel: clean(f && f.ziel) || null }))
    .filter((f) => f.faktId);
}

/** Le journal d'après, et les faits qui ont franchi le seuil.
 *  `{ verlauf, faellig }` — `verlauf` est une COPIE : l'appelant écrit, on ne mute rien. */
export function faktenVerlaufLauf({ verlauf = [], fakten = [], heute = "", jetzt = () => new Date().toISOString() } = {}) {
  const gesehen = gesehneFakten(fakten);
  const tag = clean(heute);
  if (!gesehen.length || !tag) return { verlauf: [...(Array.isArray(verlauf) ? verlauf : [])], faellig: [] };
  const neu = [...(Array.isArray(verlauf) ? verlauf : [])];
  const faellig = [];
  for (const f of gesehen) {
    const i = neu.findIndex((e) => e && e.faktId === f.faktId);
    const alt = i >= 0 ? neu[i] : { faktId: f.faktId, tage: [], gemeldet: [] };
    // Le texte le plus RÉCENT du fait l'emporte : une règle qui précise son libellé ne doit pas
    // laisser la tâche parler d'hier.
    const tage = wiederkehrTage([...(alt.tage || []), tag]);
    const eintrag = { ...alt, text: f.text || alt.text || "", ziel: f.ziel || alt.ziel || null, tage };
    const platz = i >= 0 ? i : neu.length;
    if (istWiederkehrend(tage)) {
      faellig.push(eintrag);
      neu[platz] = { ...eintrag, tage: [], gemeldet: [...(alt.gemeldet || []), jetzt()] };   // compteur à zéro, signalement daté
    } else {
      neu[platz] = eintrag;
    }
  }
  return { verlauf: neu, faellig };
}
