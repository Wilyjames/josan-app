// ============================================================
//  FAUTE-A2-plan-14 (audit 2, 13.11) — « KÄSTEN NEU ZUORDNEN ».
//
//  `duplikatAnlegen` (duplikationFrisch.js) rend « anders » quand la copie est
//  écrite mais que la semaine relue n'est pas celle annoncée : un autre poste
//  a écrit entre-temps. L'écran s'arrêtait alors sur « bitte neu laden und
//  prüfen », la copie restait au magasin, et les magasins des Kästen suivants
//  (LN, Durchführung, chat, conf2…) restaient à leur ancien rang : un LN
//  accroché au Kasten voisin jusqu'à reprise à la main.
//
//  La copie a une identité (ses sids neufs). `kopieStelle` dit sa place RÉELLE
//  k. Tout ce qui, dans la semaine sans la copie, est à k ou après avance d'un
//  rang : c'est EXACTEMENT le décalage d'une duplication du Kasten k-1. On
//  rejoue donc les fonctions de `dupB`, sans en écrire d'autres :
//  `bloeckeVerschieben(tag, k)` pour le chat et les Bestätigungen,
//  `nachDuplikationReindexieren(…, k-1)` pour les autres magasins, écrits par
//  `duplikationSchreiben` (Listen-Wache).
//
//  Derrière l'interrupteur `planung:duplikat_neu_zuordnen` (AUS) et une question
//  à l'écran (App.jsx, `dupB`). Les dépendances d'I/O sont PASSÉES par
//  l'appelant : ce module se joue au banc sans monde.
// ============================================================
import { nachDuplikationReindexieren, DUPLIKATION_PIPE_SPEICHER } from "./baustelleCascade.js";
import { DUPLIKATION_SCHICHT_SPEICHER, ZEILE_EINSATZ_SPEICHER } from "./schichtSpeicher.js";

/** Les magasins que `dupB` réindexe lui-même (state:conf2 part par
 *  `bestaetigungRepository.bloeckeVerschieben`) : la MÊME liste qu'App.jsx. */
export const NACHZIEH_SPEICHER = Object.freeze(["state:hinweise", ...DUPLIKATION_PIPE_SPEICHER,
  ...DUPLIKATION_SCHICHT_SPEICHER.filter((k) => k !== "state:conf2"), ...ZEILE_EINSATZ_SPEICHER]);

/**
 *  @param o.weekTag  la semaine
 *  @param o.wi       son index (pour state:hinweise)
 *  @param o.stelle   la place réelle de la copie (>= 1), de `kopieStelle`
 *  @param o.sGet, o.schreiben, o.chat, o.conf2  les portes de l'app
 *  @returns { ok, neu, gefallen } — `neu` : les magasins réécrits (pour l'écran)
 */
export async function duplikatNeuZuordnen({ weekTag, wi = null, stelle, sGet, schreiben, chat, conf2 } = {}) {
  const k = Number(stelle);
  if (!weekTag || !Number.isInteger(k) || k < 1) return { ok: false, neu: null, gefallen: [], grund: "stelle" };
  const verschub = await Promise.allSettled([
    chat && chat.bloeckeVerschieben ? chat.bloeckeVerschieben(weekTag, k) : null,
    conf2 && conf2.bloeckeVerschieben ? conf2.bloeckeVerschieben(weekTag, k) : null,
  ]);
  const gelesen = Object.fromEntries(await Promise.all(NACHZIEH_SPEICHER.map(async (n) => [n, await sGet(n, {})])));
  const neu = nachDuplikationReindexieren({ weekTag, wi, speicher: gelesen }, k - 1);
  const paare = Object.entries(neu);
  const erg = await schreiben(paare, gelesen);
  const gefallen = paare.filter((_, i) => erg && erg[i] && erg[i].status === "rejected").map(([n]) => n);
  if (verschub[0].status === "rejected") gefallen.push("chat");
  if (verschub[1].status === "rejected") gefallen.push("state:conf2");
  return { ok: gefallen.length === 0, neu, gefallen };
}
