// ============================================================
//  Repository « Bestätigungen umhängen » — la cascade d'un renommage sur
//  `state:conf2`. Dans un fichier à part : son droit est celui de la
//  Personalakte (`verwaltung`), et les autres portes de bestaetigung/
//  repository.js gardent le leur (`bestaetigung`).
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { clean, gleicherName } from "../../lib/format.js";
import { logEreignis, ohneWarten } from "../../lib/verlauf.js";
import { karteUmhaengen } from "../../lib/bugs947/umbenennen.js";
import { CONF2_KEY, RUECK_KEY, FAELLE_KEY, ERINNER_KEY } from "./repository.js";

async function spure(e) {
  try { const lauf = logEreignis({ domaene: "bestaetigung", ...e }); await ohneWarten(lauf); }
  catch (err) { console.warn("[bestaetigung] Verlauf", err); }
}
// ============================================================
//  27.10.2026 · BEFUND DU STAGING-SMOKE RELEASE 3 — « Einsätze 0 bei ALLEN
//  MA ». Le renommage d'un Mitarbeiter (BUGS-947 L01, umbenennen.js) recopiait
//  `conf`, `waState` et `durchfuehrung` sous le nom neuf — pas `conf2`, qui est
//  pourtant, depuis S-005, l'autorité de CHAQUE Schicht. Une semaine à moitié
//  confirmée (sans projection v1) perdait toutes ses confirmations, et la paie
//  avec elles. Même règle que les trois autres cartes : recopie sous la clef
//  neuve, l'ancienne reste, rien n'est écrasé. Dans la file de `conf2`.
// ============================================================
// revue 11.11 (A1) : les retours EN ATTENTE (st « offen ») nomment l'homme par `name` ; `validieren` l'apparie aux cellules
// (`gleicherName`) — après un renommage, plus aucune cellule ne porte l'ancien nom et « 0 Schichten übernommen ».
// Seuls les retours ouverts changent de nom (l'ancien reste dans `name_vorher`) ; un retour décidé est un dossier clos.
function offeneUmbenannt(liste, feld, alt, n) {
  if (!Array.isArray(liste)) return { z: 0, liste };
  let z = 0;
  const neuListe = liste.map((x) => { if (!x || x[feld] !== "offen" || !gleicherName(x.name, alt)) return x; z++; return { ...x, name: n, name_vorher: x.name }; });
  return { z, liste: neuListe };
}
async function offeneRueckUmhaengen(alt, neu) {
  const n = clean(neu); if (!n || !clean(alt) || gleicherName(alt, neu)) return 0;
  // fix31 (11.11) : deux appels explicites, pas de boucle — la matrice des droits (bugs947/l15) lit `sSet(CLE,` ;
  // une clé passée en variable de boucle lui échappait, et le semis du SQL dérivait du code.
  const rueck = offeneUmbenannt(await sGet(RUECK_KEY, []), "st", alt, n);
  if (rueck.z) await sSet(RUECK_KEY, rueck.liste);
  const faelle = offeneUmbenannt(await sGet(FAELLE_KEY, []), "status", alt, n);   // F30 : les cas OUVERTS aussi, comme le serveur (20261111310000)
  if (faelle.z) await sSet(FAELLE_KEY, faelle.liste);
  const zahl = rueck.z + faelle.z;
  const erinner = await sGet(ERINNER_KEY, {});   // F30 : les relances <tag>_<nom> recopiées sous le nom neuf (l'ancienne clef reste)
  const e = karteUmhaengen(erinner, alt, neu);
  if (e.zahl) await sSet(ERINNER_KEY, e.karte);
  return zahl + e.zahl;
}
const _bestaetigungNamenRoh = {
  async umhaengen(alt, neu) {
    await offeneRueckUmhaengen(alt, neu);   // revue 11.11 (A1) : un retour WhatsApp/téléphone encore « offen » suit le nom — sinon sa validation n'applique aucune Schicht
    const conf2 = await sGet(CONF2_KEY, {});
    const r = karteUmhaengen(conf2, alt, neu);
    if (!r.zahl) return 0;   // rejouée : rien à recopier, rien n'est écrit ni tracé
    await sSet(CONF2_KEY, r.karte);
    await spure({ aktion: "bestaetigungen_umbenannt", ref: clean(neu), grund: "Umbenennung in den Stammdaten",
      vorher: clean(alt), nachher: clean(neu), details: { alt: clean(alt), neu: clean(neu), eintraege: r.zahl } });
    return r.zahl;
  },
};
// Le droit est celui de qui RENOMME — la Personalakte (master, chefin,
// verwaltung) — et non celui de qui confirme à la place d'un homme : une
// Verwaltung qui corrige un nom ne doit pas laisser les confirmations derrière.
export const bestaetigungNamenRepository = seriellesRepository(CONF2_KEY, _bestaetigungNamenRoh, { wache: torWache("verwaltung") });
