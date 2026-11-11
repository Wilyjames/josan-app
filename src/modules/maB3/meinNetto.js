// ============================================================
//  09.11.2026 · MA-DESIGN-2c (A 00:42Z, décision : « la pastille Material compte le matériel DU MA, comme l'écran »).
//  Le matériel ENCORE chez le MA, tel que « Noch bei mir » (MaterialMa.jsx) le compte : meinMaterial, moins ce qui est en
//  cours de remise (Übergabe unterwegs, à lui), sans les lignes tombées à zéro. La pastille de la barre (App.jsx,
//  maMatOffen) comptait meinMaterial brut : 5 pour MA-13 quand l'écran disait 4.
// ============================================================
import { meinMaterial, uebergabeNochUnterwegs, uebergabeUnterwegsMenge } from "../material/logic.js";
import { clean } from "../../lib/format.js";

export function meinMaterialNetto(inventar, bewegungen, maName, maId = null) {
  const bw = Array.isArray(bewegungen) ? bewegungen : [];
  const id = clean(maId); const name = clean(maName).toLowerCase();
  const mir = (zId, zName) => (!!id && clean(zId) === id) || (!!name && clean(zName).toLowerCase() === name);
  return meinMaterial(inventar, bw, maName).map((m) => {
    const offen = bw.filter((b) => b.artikelId === m.artikelId && (clean(b.baustelle) || "—") === m.baustelle && uebergabeNochUnterwegs(b, bw) && mir(b.empfaengerId, b.empfaenger))
      .reduce((s, b) => s + uebergabeUnterwegsMenge(b, bw), 0);
    return offen > 0 ? { ...m, menge: Math.max(0, m.menge - offen) } : m;
  }).filter((m) => m.menge > 0);
}
