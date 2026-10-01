// ============================================================
//  K2 · 01.10.2026 — LE MAGASIN DE L'HISTOIRE DU CATALOGUE DES EXIGENCES.
//  (Concept Datencenter v3 §8 et §9 ; mission K2, livrable ② : « une
//  modification du catalogue ne réécrit AUCUNE décision passée ».)
//
//  Le catalogue lui-même se CALCULE (`lib/dokument/katalog.js`) à partir des
//  types de la Verwaltung et des règles écrites dans le code ; il n'a pas
//  besoin d'être stocké pour exister. Ce qui se perdrait sans magasin, c'est
//  son HISTOIRE : quand la version a changé, et ce qu'elle contenait avant.
//  Une décision relue en novembre doit pouvoir dire « j'ai jugé avec la
//  version d'octobre, et voici ce qu'elle exigeait ».
//
//  ============================================================
//  UNE SEULE PORTE D'ÉCRITURE, ET ELLE CONSTATE (`@feststellung`). Elle ne
//  décide rien : elle note qu'une version du catalogue a été VUE par celui
//  qui préparait une décision (un paquet de preuves, une couverture rendue à
//  la file). Elle n'a pas de retour parce qu'un constat ne se reprend pas :
//  effacer la ligne, ce serait réécrire ce qu'une décision a lu. Elle ne
//  touche à aucune obligation : modifier une exigence se fait chez son
//  domaine (les types de la Verwaltung), jamais ici.
//
//  QUI LA LANCE : la préparation d'un Nachweis-Paket depuis le Datencenter
//  (`nachweisPaketVorbereiten`, `deckungLage.js`) et le calcul de la lage de
//  couverture (`deckungsLageLesen`), juste avant de juger. QUI REÇOIT : le
//  résultat lui-même (`regelStand`, porté par le paquet), et quiconque relit
//  plus tard par `am(zeitpunkt)`.
//
//  DOMAINE `dateien`, comme le registre : c'est celui du Datencenter, et
//  aucun droit neuf n'est inventé. Classe `betrieb` : l'histoire sert des
//  décisions saisies, et une maison neuve ne cite aucune décision d'avant
//  (sortie d'usine, clause 209).
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { torWache } from "../../lib/torwache.js";
import { logEreignis } from "../../lib/verlauf.js";
import { queryClient } from "../../data/queryClient.js";
import { katalogFortschreiben, katalogAm } from "../../lib/dokument/katalog.js";

export const KATALOG_KEY = "state:dokumentkatalog";
export const KATALOG_QK = ["dokumentkatalog"];

function invalidateKatalog() {
  try { queryClient.invalidateQueries({ queryKey: ["dokumentkatalog"] }); } catch { /* hors React */ }
}

/** L'histoire telle que le magasin la porte. Jamais écrit : `[]`, et c'est
 *  vrai — aucune version n'a encore été observée. Une valeur d'une autre
 *  forme rend `null` : on ne sait pas, et `stand` le dit. */
const liesHistorie = async () => {
  const roh = await sGet(KATALOG_KEY, []);
  return Array.isArray(roh) ? roh.filter((z) => z && typeof z === "object" && z.version) : null;
};

const jetztIso = () => new Date().toISOString();

const _katalogRoh = {
  /** Toute l'histoire (lecture, hors file). `null` si le magasin porte autre
   *  chose qu'une liste. */
  async historie() { return liesHistorie(); },

  /** La version connue à un instant, ou `null` (avant la première
   *  observation, ou magasin illisible : on ne sait pas). */
  async am(zeitpunkt) {
    const h = await liesHistorie();
    return h == null ? null : katalogAm(h, zeitpunkt);
  },

  /**
   *  NOTER LA VERSION DU CATALOGUE VUE AVANT UNE DÉCISION.
   *  @feststellung
   *  Rend `{ version, geaendert, zeile, grund }`. Une version déjà notée ne
   *  produit ni écriture ni trace (un rejeu ne raconte rien). Un catalogue lu
   *  en partie n'est pas noté, et la raison est rendue.
   */
  async katalogBeobachten(katalog, { von = null, jetzt = null } = {}) {
    const am = jetzt || jetztIso();
    const alt = await _katalogRoh.historie();
    if (alt == null) return { version: katalog ? katalog.version : null, geaendert: false, zeile: null, grund: "magasin_illisible" };
    const erg = katalogFortschreiben(alt, katalog, { am });
    if (!erg.geaendert) return { version: katalog ? katalog.version : null, geaendert: false, zeile: erg.zeile, grund: erg.grund };
    await sSet(KATALOG_KEY, erg.historie);
    invalidateKatalog();
    try {
      await logEreignis({
        aktion: "dokumentkatalog_beobachtet", domaene: "dateien", akteur: von, ref: katalog.version,
        details: { version: katalog.version, anforderungen: katalog.anforderungen.length,
          vorher: alt.length ? alt[alt.length - 1].version : null },
      });
    } catch { /* la trace réessaiera : elle ne défait pas l'écriture */ }
    return { version: katalog.version, geaendert: true, zeile: erg.zeile, grund: null };
  },
};

export const dokumentkatalogRepository = seriellesRepository(KATALOG_KEY, _katalogRoh, {
  nurLesen: ["historie", "am"],
  wache: torWache("dateien", { ohneWache: [] }),
});
