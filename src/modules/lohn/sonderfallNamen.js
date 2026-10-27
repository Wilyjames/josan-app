// ============================================================
//  Repository « Sonderfälle umhängen » — la cascade d'un renommage sur
//  `state:lohnsonderfall`. Droit de la Personalakte (`verwaltung`), comme
//  bestaetigung/namenUmhaengen.js ; la porte de sonderfall.js garde le sien.
//
//  27.10.2026 · R3.3 — la clef porte le nom (`lohnSonderfallKey` :
//  `<namensSchluessel>|<tag>`) : après un renommage, la journée Sonderfall
//  retombait sous le plancher de 8 h. Recopie sous la clef neuve, l'ancienne
//  reste, rien n'est écrasé ; un homonyme ne se touche pas.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { clean, namensSchluessel } from "../../lib/format.js";
import { logEreignis, ohneWarten } from "../../lib/verlauf.js";
import { nameGeteilt } from "../../lib/bugs947/umbenennen.js";
import { LOHN_SONDERFALL_KEY } from "./sonderfall.js";
import { setLohnSonderfaelle } from "./logic.js";

/** Pure : recopie les Sonderfälle de `alt` sous `neu`. */
export function sonderfaelleUmhaengen(karte, alt, neu) {
  if (!karte || typeof karte !== "object" || Array.isArray(karte)) return { karte, zahl: 0 };
  const a = namensSchluessel(alt), b = namensSchluessel(neu);
  if (!a || !b || a === b) return { karte, zahl: 0 };
  const dazu = {};
  let zahl = 0;
  for (const k of Object.keys(karte)) {
    const i = k.lastIndexOf("|");
    if (i < 0 || k.slice(0, i) !== a) continue;
    const ziel = b + k.slice(i);
    if (karte[ziel] !== undefined) continue;   // déjà là : on n'écrase pas
    dazu[ziel] = karte[k];
    zahl++;
  }
  return zahl ? { karte: { ...karte, ...dazu }, zahl } : { karte, zahl: 0 };
}

async function spure(e) {
  try { const lauf = logEreignis({ domaene: "lohn", ...e }); await ohneWarten(lauf); }
  catch (err) { console.warn("[lohn] Verlauf", err); }
}

const _roh = {
  async umhaengen(alt, neu, { mitarbeiter = null, id = null } = {}) {
    if (mitarbeiter && (nameGeteilt(mitarbeiter, alt, id) || nameGeteilt(mitarbeiter, neu, id)))
      return { zahl: 0, geteilt: true };
    const k = await sGet(LOHN_SONDERFALL_KEY, {});
    const r = sonderfaelleUmhaengen(k, alt, neu);
    if (!r.zahl) return { zahl: 0, geteilt: false };
    await sSet(LOHN_SONDERFALL_KEY, r.karte);
    setLohnSonderfaelle(r.karte);
    await spure({ aktion: "lohn_sonderfaelle_umbenannt", ref: clean(neu), grund: "Umbenennung in den Stammdaten",
      vorher: clean(alt), nachher: clean(neu), details: { alt: clean(alt), neu: clean(neu), eintraege: r.zahl } });
    return { zahl: r.zahl, geteilt: false };
  },
};

export const sonderfallNamenRepository = seriellesRepository(LOHN_SONDERFALL_KEY, _roh, { wache: torWache("verwaltung") });
