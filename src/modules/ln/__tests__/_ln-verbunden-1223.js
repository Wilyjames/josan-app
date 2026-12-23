// S4-VERBUNDEN · 23.12.2026 — ce que le volet « Verbunden » ajoute à BoxKarte.jsx, au caractère près : un import et un bouton
// (rendu seulement sous josan:zwilling_eins_1223). Même règle que _ln-gros3-1208.js : la couche la plus récente se défait en
// premier, chaque ajout doit être là EXACTEMENT une fois, sinon cela lève. Absent du texte : ce n'est pas ce fichier.
export const ZUSATZ_VERBUNDEN = Object.freeze([
  ' import VerbundenKnopf from "../../smart/components/VerbundenKnopf.jsx"; import { zwillingEinsAn } from "../../planspielFassung/josan/schalter.js";',
  '{zwillingEinsAn() && <VerbundenKnopf an objekt={{ art: "ln", baustelle: box.title, weekTag: String(box.key).split("|")[0] }} />}',
]);
export function vorVerbunden(s) {
  const n = ZUSATZ_VERBUNDEN.map((z) => s.split(z).length - 1);
  if (n.every((x) => x === 0)) return s;
  if (n.some((x) => x !== 1)) throw new Error(`S4-VERBUNDEN (BoxKarte.jsx) : ajouts trouvés ${n.join("/")} fois`);
  return ZUSATZ_VERBUNDEN.reduce((t, z) => t.replace(z, () => ""), s);
}
