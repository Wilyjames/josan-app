// « FRAG WILY » IM TEAM DES BÜROS · L'ENDROIT (25.12.2026). Deux pièces de l'app se rencontrent ici, sans se connaître :
//  · la porte de Wily (App.jsx, buero/WilyGast.jsx) dit « je suis là » : seul un profil qui a déjà Wily l'a, donc aucun droit n'est jugé une deuxième fois ;
//  · Team (KommTeam.jsx) montre alors sa ligne, et prête la place de la conversation (`knoten`) quand elle est ouverte. Rien n'est gardé.
let stand = Object.freeze({ da: false, knoten: null, zurueck: null });
const hoerer = new Set(), setzen = (neu) => { stand = Object.freeze({ ...stand, ...neu }); for (const f of [...hoerer]) f(); };
export const platz = () => stand;
export const wilyDa = () => stand.da;
export const platzAbo = (f) => { hoerer.add(f); return () => { hoerer.delete(f); }; };
export function gastMelden() { setzen({ da: true }); return () => setzen({ da: false }); }
/** `knoten` : l'élément de Team où le chat se dessine ; null : le chat est fermé. */
export function platzGeben(knoten, zurueck = null) { if (stand.knoten !== knoten || stand.zurueck !== zurueck) setzen({ knoten: knoten || null, zurueck: knoten ? zurueck : null }); }
