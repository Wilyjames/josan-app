// ============================================================
//  SIM5 · t9 — LA CASE DE L'EINSATZLEITER : QUI A DROIT A L'UNTERKUNFT.
//
//  le propriétaire, 24.10.2026, correction du concept du 22.10 :
//  « pour le module Unterkunft, tout doit d'abord passer par l'Einsatzleiter
//    et le Wochenplan. C'est l'Einsatzleiter qui indique EN COCHANT
//    "Unterkunft" qui a droit a l'Unterkunft ou pas — une simple case a
//    cocher, comme celle pour "auto". »
//
//  CE FICHIER NE TIENT QUE LE FAIT COCHE, et rien d'autre : un couple
//  (personne, chantier) — decision approuvee ① — avec qui l'a dit et quand.
//  Pas le jour : le droit au logement ne se decoupe pas en lundi-mardi, il
//  vaut pour l'engagement sur ce chantier. C'est pour cela que la case ne
//  vit PAS dans la cellule du plan comme « auto » (`setP(bi,pi,d,"auto")`,
//  App.jsx) : une marque par jour se contredirait d'un jour a l'autre, et
//  l'Unterkunft-Manager lirait cinq reponses pour une seule question.
//
//  CE QU'IL NE FAIT PAS : il ne juge rien et il ne previent personne. La
//  REGLE (« le cocher prime sur la detection automatique ») vit dans
//  `elPrime.js`, le dossier reste celui du train 8 (`planBedarf.js`), et
//  l'avis au manager part de `elPrime.js` — une seule autorite par fait.
//
//  L'IDENTITE DE L'HOMME SE COMPARE COMME PARTOUT DANS LE MODULE :
//  `gleicherMann` (planBedarf.js), l'identifiant d'abord quand les deux en
//  ont un, sinon le nom par la clef de la maison. Un second comparateur ici
//  finirait par ne plus dire pareil — la lecon du n°99.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { clean, gleicherName } from "../../lib/format.js";
import { queryClient } from "../../data/queryClient.js";
import { logEreignis } from "../../lib/verlauf.js";
import { gleicherMann } from "./planBedarf.js";

export const UK_EL_MARKE_KEY = "state:unterkunft:elmarke";
export const UK_EL_MARKE_QK = Object.freeze(["unterkunft", "el-marke"]);

/** Le repere d'une marque dans la trace du Verlauf. Il NE porte ni le jour
 *  ni les nuits : la marque est un fait de chantier, et un repere qui
 *  bougerait avec les dates rendrait l'historique illisible (n°453). */
export const elMarkeSchluessel = ({ maId = "", name = "", baustelle = "" } = {}) =>
  `${clean(maId) || clean(name)}@${clean(baustelle)}`;

/** LA MARQUE DE CE COUPLE (personne, chantier), ou `null`.
 *  @param {Array} marken  la liste du depot
 *  @param {object|string} maRef  `{ maId, name }`, ou un ref nu (« m10 », « Tobias Kern »)
 *  @param {string} baustelle  le chantier — sans lui, aucune marque ne vaut */
export function elMarkeFinden(marken, maRef, baustelle) {
  const bs = clean(baustelle);
  if (!bs) return null;
  return (Array.isArray(marken) ? marken : []).find((m) => m
    && gleicherName(m.baustelle, bs) && gleicherMann(m, maRef)) || null;
}

/** L'EINSATZLEITER A-T-IL COCHE POUR CE COUPLE ? */
export const elMarkeGesetzt = (marken, maRef, baustelle) => !!elMarkeFinden(marken, maRef, baustelle);

const invalidiere = () => {
  try {
    // La racine LITTERALE — le meme contrat lecture/invalidation que le reste
    // du module (`UNTERKUNFT_QK`), pour que la clef de ce depot en herite.
    queryClient.invalidateQueries({ queryKey: ["unterkunft"] });
  } catch { /* hors React : une invalidation qui echoue ne change aucun fait */ }
};

const _marken = {
  async liste() {
    const s = await sGet(UK_EL_MARKE_KEY, { marken: [] });
    return (s && Array.isArray(s.marken) ? s.marken : []).filter(Boolean);
  },

  /** COCHER OU DECOCHER, et seulement cela.
   *  `gesetzt` est un OUI ou un NON explicite : « non dit » n'est pas une
   *  reponse, et un `undefined` qui effacerait un droit en silence est le
   *  genre de panne que personne ne voit passer.
   *  @returns {Promise<{marke:object|null, geaendert:boolean}>} */
  async setzen({ maId = "", name = "", baustelle = "", gesetzt } = {}, akteur = null) {
    const bs = clean(baustelle);
    const wer = clean(name);
    const id = clean(maId);
    if (!bs) throw new Error("Baustelle ist Pflicht.");
    if (!wer && !id) throw new Error("Mitarbeiter ist Pflicht.");
    if (gesetzt !== true && gesetzt !== false)
      throw new Error("Bitte sagen: Unterkunft nötig, ja oder nein.");
    const alle = await _marken.liste();
    const da = elMarkeFinden(alle, { maId: id, name: wer }, bs);
    // LE MEME FAIT, REPOSE, N'EST PAS UNE DECISION (Gate Sweep ⑦) : une case
    // recochee n'ecrit pas une ligne de Verlauf qui raconte un geste qui n'a
    // pas eu lieu.
    if (gesetzt === !!da) return { marke: da, geaendert: false };
    // LA KENNUNG (Gate Sweep I1) : la marque porte son id déterministe —
    // le même couple (personne, chantier) reposé REMPLACE, il ne duplique pas.
    const kennung = elMarkeSchluessel({ maId: id, name: wer, baustelle: bs });
    const marke = gesetzt
      ? { id: kennung, baustelle: bs, mitarbeiterId: id || null, mitarbeiterName: wer,
        gesetztVon: clean(akteur) || null, am: new Date().toISOString() }
      : null;
    const ohneDoppel = alle.filter((m) => m !== da && !(m && m.id === kennung));
    await sSet(UK_EL_MARKE_KEY, { marken: gesetzt ? [...ohneDoppel, marke] : ohneDoppel });
    await logEreignis({ domaene: "unterkunft",
      aktion: gesetzt ? "unterkunft_el_marke_gesetzt" : "unterkunft_el_marke_entfernt",
      akteur, ref: elMarkeSchluessel({ maId: id, name: wer, baustelle: bs }),
      vorher: da ? "gesetzt" : "ohne", nachher: gesetzt ? "gesetzt" : "ohne",
      details: { baustelle: bs, person: wer || id } });
    invalidiere();
    return { marke, geaendert: true };
  },
};

/** La porte. `liste` est une LECTURE : le droit de regarder vit dans les vues
 *  (DISPO_ALLOW), pas dans la matrice d'ecriture — un refus pose ici viderait
 *  le Kasten entier. Le domaine est celui du module : « unterkunft ». */
export const unterkunftElMarkeRepository = seriellesRepository(UK_EL_MARKE_KEY, _marken, {
  nurLesen: ["liste"],
  wache: torWache("unterkunft"),
});
