// ============================================================
//  PLANSPIEL 1221 (C3, ordre n°138 : « tout le concept dans le Planspiel ») — LE REGISTRE DES PIEDS des intérieurs.
//  Un pied = une section posée SOUS la vue d'hier, au premier niveau de l'intérieur d'un lieu précis de la ville (host/innenSchicht.jsx,
//  prop `fuss`). Chaque lot pose SON fichier dans host/pied1221/ (lu ici par import.meta.glob) — aucune ligne partagée à modifier :
//   · passt(id)  → les props du pied pour cet élément de la ville, ou null (pas ce lieu) ;
//   · an(an?)    → la clé du lot (lecteur pur de la carte, exactement « an ») ;
//   · laden()    → Promise du composant (import à la demande : clé AUS, jamais chargé) ;
//   · dazu(app)  → (facultatif) des props relues à chaque rendu (une source déjà lue par le Planspiel).
//  Toutes les clés AUS : piedFuer rend null, rien n'est chargé, la couche ne reçoit aucun pied → Planspiel à l'octet.
//  PUR : aucune lecture, aucune écriture.
// ============================================================
const MODULE = import.meta.glob("./pied1221/*.js", { eager: true });
export const PIEDS = Object.freeze(Object.keys(MODULE).sort().map((k) => MODULE[k])
  .filter((m) => m && typeof m.passt === "function" && typeof m.an === "function" && typeof m.laden === "function"));

/** Le pied d'un élément de la ville : { pied, props } si un pied lui va ET que sa clé est AN ; sinon null. */
export function piedFuer(id, { an = null, pieds = PIEDS } = {}) {
  for (const p of pieds) {
    let props = null; try { props = p.passt(id); } catch { props = null; }
    if (!props || typeof props !== "object") continue;
    let ok = false; try { ok = (an ? p.an(an) : p.an()) === true; } catch { ok = false; }
    if (ok) return { pied: p, props };
  }
  return null;
}
