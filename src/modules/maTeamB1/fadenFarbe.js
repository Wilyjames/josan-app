// ============================================================
//  MA-13 · 09.11.2026 — UNE COULEUR PAR FIL, DANS LA LISTE DE TEAM MA.
//  le propriétaire, devant la liste du téléphone : « multicolore j'ai dit ». Au bureau elle l'était déjà — on y
//  voit les Abteilungen, qui ont chacune sa teinte (table partagée src/lib/abteilungIkonen.js). Au
//  téléphone, le haut de la liste n'est QUE des Baustellen : elles partageaient toutes le même or, et la
//  colonne devenait une bande monochrome.
//
//  Ici, chaque fil sans teinte propre en reçoit une, STABLE : la même Baustelle garde sa couleur d'un
//  jour à l'autre et d'un appareil à l'autre (la roue est choisie par une empreinte du nom du fil, pas
//  par sa place dans la liste). Les teintes viennent de la table partagée et des jetons MA : aucune
//  couleur n'est écrite ici, et une Abteilung de plus entre dans la roue sans rien changer.
//  Ce qui a déjà un sens garde son sens : Alle Mitarbeiter, Sakra, Unterweisung, Schwarzes Brett et les
//  Abteilungen gardent leur couleur ; seules les Baustellen et les groupes prennent la roue.
// ============================================================
import { ABTEILUNG_IKONEN } from "../../lib/abteilungIkonen.js";

// La roue : les teintes de la table partagée, dans un ordre qui alterne les familles (chaud, froid,
// vert, violet…) pour que deux voisines de liste tombent rarement sur la même famille.
// LA ROUE EST FROIDE (le propriétaire, 09.11 : « pas de couleur rouge, c'est à côté du vert c'est très brutal…
// il doit y avoir du bleu turquoise, vert usw »). Rouge, orange, brun et rose sortent de la roue : posés
// à côté du vert de la maison, ils criaient. Restent les familles qui s'accordent avec lui — sarcelle,
// turquoise, bleu, indigo, émeraude, violet — rangées pour qu'une voisine de liste change de famille.
// Les Abteilungen, elles, gardent la couleur de la table partagée : leur rouge est un SENS (Kraftstoff),
// pas une décoration, et il ne revient qu'une fois dans la liste.
export const RAD = Object.freeze(["disposition", "ln", "qualitaet", "fuhrpark", "brett", "alle", "fahrgemeinschaft", "lohn"]
  .map((k) => ABTEILUNG_IKONEN[k] && ABTEILUNG_IKONEN[k].farbe).filter(Boolean));

/** Empreinte stable d'une chaîne (djb2 abrégé) : le même nom donne toujours le même rang. */
export function empreinte(s) {
  let h = 5381;
  const t = String(s == null ? "" : s);
  for (let i = 0; i < t.length; i++) h = ((h * 33) ^ t.charCodeAt(i)) >>> 0;
  return h;
}

/**
 * La couleur d'une ligne de la liste.
 * @param {object} r la ligne (chatsZeilen.js) ; `r.farbe` gagne toujours s'il existe (Abteilung, Dispo)
 * @param {object} fest les teintes qui ont un sens : { alle, sakra, unterweisung, brett, gruppe }
 */
export const EIGEN = Object.freeze(["alle", "sakra", "unterweisung", "brett"]);

/** La teinte d'un fil : la table partagée d'abord, le sens ensuite, la roue froide pour le reste. */
export function fadenFarbe(r, fest = {}) {
  if (!r) return fest.gruppe;
  if (r.farbe) return r.farbe;                              // Abteilung, Disposition : la table partagée tranche
  if (EIGEN.includes(r.art) && fest[r.art]) return fest[r.art];   // Alle, Sakra, Unterweisung, Brett : leur sens, donc leur jeton
  if (!RAD.length) return fest[r.art] || fest.gruppe;
  // Baustellen et groupes : la roue. C'est là que la liste du téléphone cessait d'être multicolore.
  return RAD[empreinte(r.schluessel || r.konvId || r.id || r.titel) % RAD.length];
}

/**
 * LES DEUX teintes d'un fil : « crée un dégradé ultra premium et translucide » (le propriétaire). Un dégradé
 * d'une seule couleur vers le transparent reste plat ; ici le voile VOYAGE d'une teinte à sa voisine de
 * roue — sarcelle vers turquoise, bleu vers indigo — comme un verre teinté. La seconde teinte suit la
 * première (rang + 3 sur la roue : assez loin pour se voir, assez proche pour rester de la même famille),
 * donc elle est stable elle aussi.
 * @returns {{c:string, c2:string}}
 */
export function fadenFarben(r, fest = {}) {
  const c = fadenFarbe(r, fest);
  if (!RAD.length) return { c, c2: c };
  const i = RAD.indexOf(c);
  const j = (i >= 0 ? i : empreinte((r && (r.schluessel || r.konvId || r.id || r.titel)) || "")) + 3;
  return { c, c2: RAD[j % RAD.length] };
}
