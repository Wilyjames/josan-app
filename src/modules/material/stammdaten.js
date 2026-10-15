// ============================================================
//  15.10.2026 · LOT D3 — LE SEMIS DU CATALOGUE A SA PROPRE PORTE.
//
//  CE QUI ÉTAIT MESURÉ (banc `d3-10`, section ⑥, cinq mesures).
//  `materialRepository.uebersicht` — une LECTRICE, déclarée `nurLesen` par la
//  garde du module et `schreibend: false` par le registre signé — écrivait
//  `state:material` à son premier appel. Et ce n'était pas un cache :
//   ① `mitStammdaten` n'a QU'UN appelant dans tout le dépôt (cette lectrice)
//     et n'est pas exportée : PERSONNE ne recalcule ce qu'elle écrit ;
//   ② ce qu'elle écrit porte un `createdAt` et respecte un registre de
//     pierres tombales (`geloeschteStammdaten`) — un cache n'a ni l'un ni
//     l'autre ;
//   ③ son `sSet` portait `{ ...S, inventar: … }`, donc TOUT le magasin
//     (bewegungen, rueckgaben, verbrauch, audit), depuis une photo prise
//     HORS de la file d'écritures de la clef (`nurLesen` saute la file ET la
//     Wache, storage.js:1566) ;
//   ④ JOUÉ : `verbrauchsartSetzen("std-box", …)` sur un magasin frais rend
//     « Artikel nicht gefunden » ; APRÈS un appel de la lectrice, le MÊME
//     geste passe. L'absence d'un cache ne change rien pour personne ;
//     celle-ci faisait REFUSER UN FAIT VRAI à une porte d'écriture ;
//   ⑤ JOUÉ : la fiche ainsi semée se supprime (`inventarLoeschen` pose la
//     tombe) et un appel suivant NE LA RESSUSCITE PAS.
//  Les TRENTE autres portes du module lisent `S.inventar` BRUT : la lectrice
//  d'écran était donc le SEMOIR du catalogue — une lecture sans droit, hors
//  file et hors Wache, qui créait les fiches dont dépendent les portes
//  d'écriture.
//
//  CE QUE LE REMÈDE NE POUVAIT PAS ÊTRE, et c'est pourquoi la décision est
//  remontée : ni retirer `nurLesen` (l'OUVERTURE D'ÉCRAN passerait sous le
//  droit d'écriture du domaine — un profil en lecture seule ne pourrait plus
//  ouvrir le magasin), ni « qu'elle n'écrive plus » tout court (le catalogue
//  standard deviendrait invisible aux trente portes, et la mesure ④
//  redeviendrait vraie).
//
//  CE QUI EST TRANCHÉ, et que ce fichier pose : LE SEMIS REÇOIT SA PORTE —
//  déclarée écrivante, DANS la file d'écritures de sa clef, appelée UNE FOIS
//  à la migration et non à chaque ouverture d'écran. Elle écrit ce qu'elle
//  sème et le DIT (n°158), elle respecte les tombes, et rejouée elle ne
//  sème rien.
//
//  POURQUOI ELLE EST HORS WACHE, et ce n'est pas la lettre de la commande —
//  c'est la mesure. La maison a déjà exactement cette porte : la migration
//  unique des Anschläge (`anschlaege/repository.js#migriereVomLegacy`), et
//  elle est nommément `ohneWache`, avec son motif écrit :
//  « LA MIGRATION DU LEGACY tourne au démarrage, POUR LE PROFIL QUI SE TROUVE
//  LÀ : aucun domaine ne dit qui a le droit de faire passer l'ancien Brett
//  dans le nouveau. » Le semis du catalogue est le même cas, mot pour mot :
//  personne ne clique, et le profil présent au démarrage peut être en lecture
//  seule. Sous la Wache, le semis serait REFUSÉ au premier venu et un magasin
//  neuf resterait sans catalogue jusqu'à ce qu'un profil écrivain ouvre
//  l'app — c'est-à-dire le défaut qu'on répare, déplacé d'un cran. La maison
//  dit pourquoi et la sœur fait pareil : c'est une décision, pas un oubli.
//
//  POURQUOI CE FICHIER ET PAS `repository.js` : la porte est NEUVE, donc elle
//  est des LIGNES neuves, et `repository.js` est cité par le registre en
//  cinquante-sept endroits. Le corps vit donc ici — comme `buero.js` tient
//  le corps des heures de bureau pour `lohn`, et `verbrauchsart.js` celui des
//  deux états pour `material` — et la façade du module n'y gagne qu'une
//  ligne. Aucune citation ne bouge.
// ============================================================
import { sGet, sSet } from "../../lib/storage.js";
import { logEreignis } from "../../lib/verlauf.js";
import { clean } from "../../lib/format.js";
import { MATERIAL_STAMMDATEN, normName } from "./logic.js";

/** LE JUGE PUR du semis : ce qui MANQUE au magasin, tombes comprises.
 *  Même règle que la réconciliation d'avant, à la virgule près — identité par
 *  ID **et** par nom normalisé (un article Stammdaten renommé à la main reste
 *  tel quel, pas de doublon), et un article mis en tombe ne revient jamais.
 *  PUR : ni magasin, ni horloge. Le banc le joue sans monde. */
export function stammdatenFehlend(S, katalog = MATERIAL_STAMMDATEN) {
  const etat = S || {};
  const tombes = new Set(etat.geloeschteStammdaten || []);
  const parId = new Set((etat.inventar || []).map((a) => a && a.id));
  const parNom = new Set((etat.inventar || []).map((a) => normName(a && a.name)));
  return (katalog || []).filter((d) => d && !tombes.has(d.id)
    && !parId.has(d.id) && !parNom.has(normName(d.name)));
}

/** LA PORTE. Appelée UNE FOIS à la migration (comme la migration des
 *  Anschläge, `src/legacy/App.jsx`), jamais à l'ouverture d'un écran.
 *  Rejouée, elle ne sème rien et n'écrit pas : le magasin déjà semé n'a plus
 *  de manque, donc ni `sSet`, ni ligne de journal, ni audit. */
export async function stammdatenSaen({ key, wer = null, katalog } = {}) {
  if (!key) throw new Error("state-Schlüssel fehlt");
  const S = (await sGet(key, null)) || {};
  const fehlend = stammdatenFehlend(S, katalog);
  if (!fehlend.length) return { gesaet: 0, ids: [] };
  const jetzt = new Date().toISOString();
  const neue = fehlend.map((d) => ({ ...d, createdAt: jetzt }));
  const inventar = [...(S.inventar || []), ...neue];
  const akteur = clean(wer) || "System";
  // ELLE N'ÉCRIT QUE CE QU'ELLE SÈME. L'ancienne écriture republiait toute la
  // photo du magasin depuis HORS de la file ; celle-ci est DANS la file (la
  // façade la sérialise sur `state:material`), donc sa photo ne peut pas être
  // périmée, et seul `inventar` change.
  await sSet(key, { ...S, inventar });
  // 17.09.2026 (n°158) — aucune écriture muette. Celle-ci est un ACTE : elle
  // crée les fiches dont dépendent les trente portes d'écriture du module.
  // C'est précisément ce que la dette connue du banc n158 disait de la
  // lectrice (« une normalisation qui se répare elle-même, pas un acte de
  // quelqu'un ») — la mesure a montré le contraire, et la porte le dit.
  const ids = neue.map((a) => a.id);
  await logEreignis({ domaene: "material", aktion: "material_stammdaten_gesaet",
    akteur, ref: null, grund: "Migration — Stammdaten-Katalog",
    vorher: String((S.inventar || []).length), nachher: String(inventar.length),
    details: { gesaet: neue.length, ids: ids.slice(0, 40),
      uebersprungen: (S.geloeschteStammdaten || []).length } });
  return { gesaet: neue.length, ids };
}
