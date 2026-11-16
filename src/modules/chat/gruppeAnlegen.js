// ============================================================
//  10.11.2026 · audit2 restes R9 (Team N1) — UN GROUPE NE SE CRÉE QU'UNE FOIS.
//
//  `team_gruppe_anlegen` n'avait pas de clé de demande : le groupe est créé, la
//  réponse se perd (réseau mobile), l'écran reste sur son formulaire, on
//  retape « Anlegen » — DEUX groupes du même nom.
//
//  ICI (client TOLÉRANT, posé AVANT la migration 20261110110500) :
//   · chaque tentative de création porte une clé (uuid) ; la MÊME tentative
//     rejouée — même nom, même type, mêmes membres — renvoie la MÊME clé, et
//     le serveur rend alors le groupe déjà créé (team_gruppe_anlegen_einmal) ;
//   · après un succès la clé est oubliée : créer exprès un second groupe
//     identique reste possible, comme avant ;
//   · une saisie DIFFÉRENTE est une autre tentative : clé neuve (on ne rend
//     jamais le groupe d'hier pour une demande d'aujourd'hui) ;
//   · si le serveur ne connaît pas encore la fonction neuve (PGRST202 / 42883 :
//     la prod reçoit le code avant la migration), l'appel d'ORIGINE part,
//     EXACTEMENT comme avant, et l'on ne réessaie la neuve que dix minutes
//     plus tard (même repli que bilderSchlank.js).
//  La clé vit en mémoire, le temps de la page : rien n'est écrit sur l'appareil.
// ============================================================
import { funktionFehlt, SCHLANK_WIEDER_MS } from "./bilderSchlank.js";

const neueAnfrage = () => ((typeof crypto !== "undefined" && crypto.randomUUID)
  ? crypto.randomUUID()
  : "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => { const r = Math.random() * 16 | 0; return (c === "x" ? r : (r & 0x3 | 0x8)).toString(16); }));

let offen = null;         // la tentative en cours : { sig, anfrage }
let einmalFehltBis = 0;   // « la fonction neuve manque » : pas de nouvel essai avant cet instant

/** La signature d'une tentative : ce que la personne a demandé (l'ordre des membres ne compte pas). */
export const anlegenSignatur = (name, typ, mitglieder) => JSON.stringify([String(name || ""), String(typ || ""), [...(mitglieder || [])].map(String).sort()]);

/** Crée le groupe et rend son id. `rpc(name, args)` jette une erreur portant `code` (PostgREST / Postgres). */
export async function gruppeAnlegenEinmal(rpc, name, typ, mitglieder, jetzt = Date.now()) {
  const sig = anlegenSignatur(name, typ, mitglieder);
  if (!offen || offen.sig !== sig) offen = { sig, anfrage: neueAnfrage() };
  const versuch = offen;
  const fertig = (id) => { if (offen === versuch) offen = null; return id; };   // succès : la prochaine création est une autre demande
  const args = { p_name: name, p_typ: typ, p_mitglieder: mitglieder };
  if (!(einmalFehltBis > jetzt)) {
    try { return fertig(await rpc("team_gruppe_anlegen_einmal", { ...args, p_anfrage: versuch.anfrage })); }
    catch (e) { if (!funktionFehlt(e)) throw e; einmalFehltBis = jetzt + SCHLANK_WIEDER_MS; }   // tout autre échec : la clé RESTE, pour le rejeu
  }
  return fertig(await rpc("team_gruppe_anlegen", args));
}

/** Pour les bancs : tentative oubliée, « manque » oublié. */
export function _anlegenZuruecksetzen() { offen = null; einmalFehltBis = 0; }
