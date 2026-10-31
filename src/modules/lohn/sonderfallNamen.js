// ============================================================
//  Repository « Sonderfälle umhängen » — la cascade d'un renommage sur
//  `state:lohnsonderfall` (et les Freigaben anciennes de `state:lohnfreigabe`),
//  repli de la démo : en équipe, le renommage passe par la fonction serveur
//  `mitarbeiter_umbenennen`. Droit du magasin (`lohn`).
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
import { LOHN_FREIGABE_KEY } from "./repository.js";
import { d7BlobGeste } from "../../lib/umzug/d7Zeilen.js";   // K1-UMZUG-D7 (R17) : das Umhängen bleibt BLOB-Geste (CAS des ganzen Schlüssels), auch bei schreib_zeile.<d> = ein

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

/** Pure : les Freigaben ANCIENNES, posées sans identifiant (`lohnFreigabeId`
 *  retombe sur `namensSchluessel(name)` : clef `<monat>|<nom>`), sont recopiées
 *  sous le nom neuf ; `mitarbeiterId` et `name` de la copie suivent. Une
 *  Freigabe posée sous l'id ne bouge pas : la clef ne porte pas le nom. */
export function freigabenUmhaengen(karte, alt, neu) {
  if (!karte || typeof karte !== "object" || Array.isArray(karte)) return { karte, zahl: 0 };
  const a = namensSchluessel(alt), b = namensSchluessel(neu);
  if (!a || !b || a === b) return { karte, zahl: 0 };
  const dazu = {};
  let zahl = 0;
  for (const k of Object.keys(karte)) {
    const i = k.lastIndexOf("|");
    if (i < 0 || k.slice(i + 1) !== a) continue;
    const ziel = k.slice(0, i + 1) + b;
    if (karte[ziel] !== undefined) continue;   // déjà là : on n'écrase pas
    const w = karte[k];
    dazu[ziel] = w && typeof w === "object" && !Array.isArray(w)
      ? { ...w, ...(namensSchluessel(w.mitarbeiterId) === a ? { mitarbeiterId: b } : {}),
          ...(namensSchluessel(w.name) === a ? { name: clean(neu) } : {}) }
      : w;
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
    if (r.zahl) {
      await d7BlobGeste(LOHN_SONDERFALL_KEY, () => sSet(LOHN_SONDERFALL_KEY, r.karte));
      setLohnSonderfaelle(r.karte);
      await spure({ aktion: "lohn_sonderfaelle_umbenannt", ref: clean(neu), grund: "Umbenennung in den Stammdaten",
        vorher: clean(alt), nachher: clean(neu), details: { alt: clean(alt), neu: clean(neu), eintraege: r.zahl } });
    }
    const f = freigabenUmhaengen(await sGet(LOHN_FREIGABE_KEY, {}), alt, neu);
    if (f.zahl) {
      await d7BlobGeste(LOHN_FREIGABE_KEY, () => sSet(LOHN_FREIGABE_KEY, f.karte));
      await spure({ aktion: "lohn_freigaben_umbenannt", ref: clean(neu), grund: "Umbenennung in den Stammdaten",
        vorher: clean(alt), nachher: clean(neu), details: { alt: clean(alt), neu: clean(neu), eintraege: f.zahl } });
    }
    return { zahl: r.zahl, freigaben: f.zahl, geteilt: false };
  },
};

// Le droit est celui du magasin (`lohn`), comme sa porte ordinaire : au
// serveur, la Verwaltung n'écrit pas les magasins du Lohn (décision de la
// coordination, 27.10) — elle renomme par `mitarbeiter_umbenennen`
// (lib/bugs947/umbenennenServer.js). Cette porte est le repli de la démo.
export const sonderfallNamenRepository = seriellesRepository(LOHN_SONDERFALL_KEY, _roh, { wache: torWache("lohn") });
