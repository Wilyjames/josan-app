// ============================================================
//  M4 · TRAIN 42 · F8 — LA PHOTO D'AVANT CASCADE DIT CE QU'ELLE N'A PAS LU.
//
//  CE QUI EXISTE DÉJÀ (mesuré sur la tête du 42) : baustelleCascade.js prend
//  une photo JUGÉE (`sammleBackupSicher`, R24-01 du 11.11.2026) ; `h3FotoSicher`
//  (backup.js) se sert des notes H3 pour REFUSER le geste avant la première
//  écriture, puis les jette. Le refus était donc MUET : rien au Verlauf, et
//  personne ne pouvait dire QUEL magasin n'avait pas pu être lu.
//
//  CE QUE F8 AJOUTE, et rien d'autre : la ligne de Verlauf de ce refus.
//  Le refus lui-même n'est pas touché — l'erreur de R24-01 repart INTACTE,
//  même message, même type. L'interrupteur est AUS : sans lui, pas une ligne
//  ne change de comportement.
//
//  Le nom de la clé est posé sur une constante qui FINIT par `_SCHALTER`,
//  exprès : le contrôle ⑦ de scripts/porte-rendu.mjs ne reconnaît une clé
//  d'interrupteur qu'à cet endroit-là (diagnostic du 14.11.2026, l.294-300 —
//  un nom en `_DOMAENE` et un argument variable lui sont invisibles).
// ============================================================

/** La clé de l'interrupteur. AUS par défaut ; « an » dans `read_from` l'allume. */
export const KASKADE_FOTO_H3_SCHALTER = "planung:kaskade_foto_h3";

/** Le code d'action du Verlauf. Son label vit dans src/modules/verlauf/aktionen.js.
 *  Le LITTÉRAL est répété au site d'émission ci-dessous, exprès : le balayage
 *  des actions (src/modules/verlauf/__tests__/aktionen-balayage.js, l.42) ne
 *  reconnaît un code que sous la forme `aktion: "…"` dans l'appel. Passé en
 *  variable, le code était compté MORT et k1676 ⑨ partait au rouge. */
export const KASKADE_FOTO_H3_AKTION = "kaskade_foto_unlesbar";

/** AUS tant que la carte ne dit pas « an ». `schalter` : la main des bancs. */
export async function kaskadeFotoH3Aktiv({ schalter = null } = {}) {
  if (typeof schalter === "boolean") return schalter;
  try {
    const { schalterAn } = await import("../data/backendFlag.js");
    return schalterAn(KASKADE_FOTO_H3_SCHALTER) === true;
  } catch { return false; }
}

/** Les clés que la photo n'a pas pu lire, telles que le juge les porte sur son
 *  erreur. Vide tant que (A) n'est pas posé (backup.js l.2266 au jeton) : le
 *  nom des clés est alors seulement dans le texte du refus, qui part en `grund`. */
export function unsichereSchluessel(fehler) {
  const l = fehler && fehler.h3Unsicher;
  return Array.isArray(l) ? l.slice().map(String) : [];
}

/** (A) · Ce qui est DÉPOSÉ. La photo rendue par le juge porte ses notes
 *  (`h3`, posé par backup.js l.2267 au jeton M4). AUS : on les retire, et le
 *  stand déposé est identique à celui d'avant F8, champ pour champ. ALLUMÉ :
 *  il les garde. C'est ICI que l'interrupteur se lit — backup.js reste bête. */
export async function fotoOhneNotizWennAus(foto, { schalter = null } = {}) {
  if (!foto || typeof foto !== "object" || Array.isArray(foto)) return foto;
  if (await kaskadeFotoH3Aktiv({ schalter })) return foto;
  if (!("h3" in foto)) return foto;
  const { h3, ...ohne } = foto;                     // eslint-disable-line no-unused-vars
  return ohne;
}

/** Prend la photo. Si elle REFUSE, écrit la ligne de Verlauf (interrupteur
 *  ALLUMÉ seulement), puis laisse le refus repartir intact. Rien d'autre :
 *  aucune écriture de magasin, aucune photo creuse, aucun geste poursuivi. */
export async function fotoMitNotiz(nehmen, { wer = null, drole = null, ziel = null, schalter = null } = {}) {
  try {
    return await nehmen();
  } catch (fehler) {
    if (await kaskadeFotoH3Aktiv({ schalter })) {
      try {
        const { logEreignis } = await import("./verlauf.js");
        await logEreignis({
          domaene: "planung", aktion: "kaskade_foto_unlesbar", akteur: wer, rolle: drole || null,
          grund: String((fehler && fehler.message) || "Stand nicht lesbar"),
          vorher: "steht", nachher: "steht",
          details: { ziel: ziel || null, unsicher: unsichereSchluessel(fehler), verweigert: true },
        });
      } catch { /* la ligne ne rend pas le refus moins vrai (kaskadeVerweigern, même parti pris) */ }
    }
    throw fehler;
  }
}
