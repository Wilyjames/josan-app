// ============================================================
//  Repository « Zeitbefunde umhängen » — la cascade d'un renommage sur
//  `state:zeitbefunde`, repli de la démo : en équipe, le renommage passe par
//  la fonction serveur `mitarbeiter_umbenennen`. Même forme que
//  bestaetigung/namenUmhaengen.js (conf2), droit du magasin (`zeitbefund`).
//
//  27.10.2026 · R3.3 — BEFUND DE PRODUCTION : après une correction de nom
//  (´ → ’), les Zeitbefunde ne pendaient plus à la personne. La clef porte le
//  nom (`zeitbefundId` : `s:<sid>|p:<namensSchluessel>` ou `t:<tag>|p:…`) et
//  `mitarbeiterUmbenennen` ne la recopiait pas. Même règle que `karteUmhaengen` :
//  recopie sous la clef neuve (le nom de la valeur suit), l'ancienne reste,
//  rien n'est écrasé ; un nom partagé (homonyme) ne se touche pas.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { clean, namensSchluessel } from "../../lib/format.js";
import { logEreignis, ohneWarten } from "../../lib/verlauf.js";
import { nameGeteilt } from "../../lib/bugs947/umbenennen.js";
import { ZEITBEFUND_KEY, idTeile } from "./logic.js";

/** Pure : recopie les Befunde de `alt` sous `neu`. Rend la carte inchangée
 *  (le MÊME objet) quand il n'y a rien à faire. */
export function zeitbefundeUmhaengen(karte, alt, neu) {
  if (!karte || typeof karte !== "object" || Array.isArray(karte)) return { karte, zahl: 0 };
  const a = namensSchluessel(alt), b = namensSchluessel(neu);
  if (!a || !b || a === b) return { karte, zahl: 0 };
  const dazu = {};
  let zahl = 0;
  for (const k of Object.keys(karte)) {
    const t = idTeile(k);
    if (!t || t.person !== a) continue;
    const ziel = (t.sid ? `s:${t.sid}` : `t:${t.tag}`) + `|p:${b}`;
    if (karte[ziel] !== undefined || dazu[ziel] !== undefined) continue;   // déjà là : on n'écrase pas
    const w = karte[k];
    dazu[ziel] = w && typeof w === "object" && !Array.isArray(w)
      ? { ...w, ...(w.id !== undefined ? { id: ziel } : {}),
          ...(w.person && typeof w.person === "object" ? { person: { ...w.person, name: clean(neu) } } : {}) }
      : w;
    zahl++;
  }
  return zahl ? { karte: { ...karte, ...dazu }, zahl } : { karte, zahl: 0 };
}

async function spure(e) {
  try { const lauf = logEreignis({ domaene: "zeitbefund", ...e }); await ohneWarten(lauf); }
  catch (err) { console.warn("[zeitbefund] Verlauf", err); }
}

const _roh = {
  /** → { zahl, geteilt } ; `geteilt` : un homonyme porte l'ancien ou le nouveau
   *  nom — rien n'est recopié, l'appelant le dit. */
  async umhaengen(alt, neu, { mitarbeiter = null, id = null } = {}) {
    if (mitarbeiter && (nameGeteilt(mitarbeiter, alt, id) || nameGeteilt(mitarbeiter, neu, id)))
      return { zahl: 0, geteilt: true };
    const karte = await sGet(ZEITBEFUND_KEY, {});
    const r = zeitbefundeUmhaengen(karte, alt, neu);
    if (!r.zahl) return { zahl: 0, geteilt: false };   // rejouée : rien n'est écrit ni tracé
    await sSet(ZEITBEFUND_KEY, r.karte);
    await spure({ aktion: "zeitbefunde_umbenannt", ref: clean(neu), grund: "Umbenennung in den Stammdaten",
      vorher: clean(alt), nachher: clean(neu), details: { alt: clean(alt), neu: clean(neu), eintraege: r.zahl } });
    return { zahl: r.zahl, geteilt: false };
  },
};

// Le droit est celui du magasin (`zeitbefund`), comme ses portes ordinaires :
// au serveur, la Verwaltung n'écrit pas state:zeitbefunde (décision de la
// coordination, 27.10) — elle renomme par `mitarbeiter_umbenennen`
// (lib/bugs947/umbenennenServer.js). Cette porte est le repli de la démo.
export const zeitbefundNamenRepository = seriellesRepository(ZEITBEFUND_KEY, _roh, { wache: torWache("zeitbefund") });
