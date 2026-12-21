// ============================================================
//  int15 #2 (M3, accord 04.12 13:42Z) : le titre de la barre du haut et le fil d'Ariane suivent le
//  Bereich de Projekte. Sur le premier Bereich (la liste) rien ne change : « Projekte & Nachträge ».
//  Sur un autre Bereich : titre = son nom, fil « Projekte › Baustellen-Register » (2 pièces, pas 3).
//  Vue « projekte » SEULEMENT, et seulement quand l'écran annonce sa bande (clés d'en-tête AN,
//  `useModulBand`) : toute autre vue, ou clés AUS, rend la valeur d'aujourd'hui à l'octet.
// ============================================================
import { eintragWort } from "../../lib/navOrdnungPremium1214.js";

/** Le nom du Bereich ouvert quand ce n'est pas le premier ; sinon null (= le titre d'aujourd'hui). */
export function pjBereichKopf(view, mb) {
  if (view === "cockpit") return eintragWort(view, null);   // hotfix 14.12 (nav:ordnung_premium_1214) : la barre du haut de la Disposition › « Tagesübersicht » ; AUS : null, le titre d'aujourd'hui
  if (view !== "projekte" || !mb || !Array.isArray(mb.bereiche) || !mb.bereiche.length || !mb.bereiche[0]) return null;
  if (!mb.aktiv || mb.aktiv === mb.bereiche[0].id) return null;
  const b = mb.bereiche.find((x) => x && x.id === mb.aktiv);
  return b && b.titel ? String(b.titel) : null;
}

/** Pour `teile.map(...)` : la pièce « schirm » du fil prend le nom du Bereich ; sans titre, la pièce est rendue telle quelle. */
export const pjSchirmTeil = (titel) => (t) => (titel && t && t.art === "schirm" ? { ...t, text: titel } : t);
