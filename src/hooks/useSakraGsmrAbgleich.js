// ============================================================
//  M9 · LOT (9) 03.12.2026 — LE PLAN SUIT SES SAKRA : « 1 Sakra a toujours 1 GSMR ».
//
//  Clé `plan:sakra_gsmr_auto_1203`, AUS. Toute la règle vit dans
//  `lib/sakraGsmr.js` (pure) ; ce crochet ne fait que REGARDER la semaine du
//  Wochenplan (PlanEdit) et, quand les Sakra d'un jour d'un Kasten ont changé
//  depuis le rendu précédent, écrire le rapprochement de CE jour par la porte
//  d'écriture du plan (`mut`, qui refuse la lecture seule).
//
//  · AUS (ou sans droit Material) : il ne lit rien d'autre que la clé et
//    n'écrit jamais — l'écran est celui d'hier.
//  · La première vue d'une semaine n'écrit rien : seuls les CHANGEMENTS de
//    Sakra vus pendant la session déclenchent (une ligne GSM-R retirée à la
//    main reste retirée tant que les Sakra du jour ne bougent pas).
//  · Un jour d'un mois clos (`gesperrt`) n'est pas écrit.
//  · Idempotent : si un autre poste a déjà posé la ligne, rien ne s'écrit.
//  · SEUL le poste qui a fait le changement écrit (revue M3 train2, 04.12) : un
//    changement de Sakra REÇU en temps réel n'écrit rien ici. Le signe du geste
//    local : la semaine attend ou vole dans la file d'écriture du plan
//    (`plan:schreiben:<tag>`, inscrit par `schreibFile` au registre des saisies).
//    Sinon N PlanEdit ouverts écriraient N fois la même semaine.
//
//  Pourquoi un crochet et pas une enveloppe de `mut` : la ligne `mut` de
//  PlanEdit est épinglée telle quelle par cinq bancs (sim5-o1, sim5-x04,
//  zero-preuve) ; on ne la touche pas.
// ============================================================
import { useEffect, useRef } from "react";
import { sakraGsmrAutoAn, sakraBild, gsmrAutoAbgleich } from "../lib/sakraGsmr.js";
import { eingabeLaeuftFuer } from "../modules/pwa/neue-version.js";

/** Vrai si la semaine `tag` a une écriture LOCALE en attente ou en vol (le geste vient de ce poste). */
export function lokalGeschrieben(tag, laeuft = eingabeLaeuftFuer) {
  return tag != null && tag !== "" && !!laeuft("plan:schreiben:" + tag);
}

/** Les jours (Kasten, jour) dont les Sakra diffèrent entre deux images. */
export function geaenderteTage(alt, neu) {
  const aus = [];
  for (const k of new Set([...Object.keys(alt || {}), ...Object.keys(neu || {})])) {
    if (((alt || {})[k] || "") === ((neu || {})[k] || "")) continue;
    const [bi, d] = k.split(":").map(Number);
    aus.push([bi, d]);
  }
  return aus;
}

/** Ce que le rapprochement écrirait dans `woche` pour ces jours : [[bi, d]] seulement là où la liste change. */
export function zuSchreiben(woche, tage, { artikel = [], gesperrt = null } = {}) {
  const blocks = (woche && Array.isArray(woche.blocks)) ? woche.blocks : [];
  return tage.filter(([bi, d]) => {
    const b = blocks[bi];
    if (!b || !Array.isArray(b.mat)) return false;
    if (typeof gesperrt === "function" && gesperrt(d)) return false;
    return gsmrAutoAbgleich(b, d, { artikel }) !== b.mat;
  });
}

export function useSakraGsmrAbgleich({ week, artikel, darf, schreiben, gesperrt, lokal = lokalGeschrieben }) {
  const vorher = useRef(null);
  useEffect(() => {
    if (!darf || !week || !Array.isArray(week.blocks) || !sakraGsmrAutoAn()) { vorher.current = null; return; }
    const bild = sakraBild(week);
    const alt = vorher.current;
    vorher.current = { tag: week.tag, bild };
    if (!alt || alt.tag !== week.tag) return;
    if (!lokal(week.tag)) return;   // reçu en temps réel : le poste d'origine écrit, pas celui-ci
    const tage = zuSchreiben(week, geaenderteTage(alt.bild, bild), { artikel, gesperrt });
    if (!tage.length || typeof schreiben !== "function") return;
    schreiben((w) => {
      for (const [bi, d] of tage) {
        const b = w && w.blocks && w.blocks[bi];
        if (!b || !Array.isArray(b.mat)) continue;
        const neu = gsmrAutoAbgleich(b, d, { artikel });
        if (neu !== b.mat) b.mat = neu;
      }
    });
  // Seuls la semaine et le droit déclenchent : l'inventaire, la porte d'écriture et le mois clos
  // sont lus tels que CE rendu les voit (les fonctions de PlanEdit sont neuves à chaque rendu).
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [week, darf]);
}
