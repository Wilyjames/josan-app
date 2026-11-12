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
import { CONF2_KEY, RUECK_KEY } from "./repository.js";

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
// ------------------------------------------------------------
// fix31 · DÉCISION A 11.11.2026 — LE REPLI CLIENT N'ÉCRIT PLUS planungsfaelle NI erinner.
// Le serveur est la vérité : `mitarbeiter_umbenennen` (20261111310000, en prod) renomme les
// retours ouverts (warueck), les cas ouverts (planungsfaelle) et les relances (erinner). Sous
// cette porte (verwaltung), le serveur REFUSE ces magasins à la Verwaltung (mesure PGlite
// fix31) : un repli qui les écrit ne sert à rien, et la matrice des droits demanderait de les
// ouvrir à la Verwaltung — un élargissement, décision de le propriétaire, PAS ici.
// Le retour ouvert (warueck, revue A1) reste : sa paire (state:warueck, verwaltung) est posée
// en prod (20261111400000) et la garde des parts le refuse quand même à la Verwaltung.
// conf2 (la paie) passe D'ABORD, et un refus sur warueck ne l'empêche plus.
// ------------------------------------------------------------
function offeneUmbenannt(liste, feld, alt, n) {
  if (!Array.isArray(liste)) return { z: 0, liste };
  let z = 0;
  const neuListe = liste.map((x) => { if (!x || x[feld] !== "offen" || !gleicherName(x.name, alt)) return x; z++; return { ...x, name: n, name_vorher: x.name }; });
  return { z, liste: neuListe };
}
async function offeneRueckUmhaengen(alt, neu) {
  const n = clean(neu); if (!n || !clean(alt) || gleicherName(alt, neu)) return 0;
  const rueck = offeneUmbenannt(await sGet(RUECK_KEY, []), "st", alt, n);   // appel explicite : la matrice (bugs947/l15) lit `sSet(CLE,`
  if (rueck.z) await sSet(RUECK_KEY, rueck.liste);
  return rueck.z;
}
const _bestaetigungNamenRoh = {
  async umhaengen(alt, neu) {
    const conf2 = await sGet(CONF2_KEY, {});
    const r = karteUmhaengen(conf2, alt, neu);
    if (r.zahl) {
      await sSet(CONF2_KEY, r.karte);
      await spure({ aktion: "bestaetigungen_umbenannt", ref: clean(neu), grund: "Umbenennung in den Stammdaten",
        vorher: clean(alt), nachher: clean(neu), details: { alt: clean(alt), neu: clean(neu), eintraege: r.zahl } });
    }
    // revue 11.11 (A1) : un retour WhatsApp/téléphone encore « offen » suit le nom — APRÈS conf2, et son refus ne la défait pas
    try { await offeneRueckUmhaengen(alt, neu); } catch (e) { console.warn("[bestaetigung] Rückmeldungen umhängen", e); }
    return r.zahl;   // rejouée : rien à recopier, rien n'est écrit ni tracé
  },
};
// Le droit est celui de qui RENOMME — la Personalakte (master, chefin,
// verwaltung) — et non celui de qui confirme à la place d'un homme : une
// Verwaltung qui corrige un nom ne doit pas laisser les confirmations derrière.
export const bestaetigungNamenRepository = seriellesRepository(CONF2_KEY, _bestaetigungNamenRoh, { wache: torWache("verwaltung") });
