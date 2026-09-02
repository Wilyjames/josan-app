// ============================================================
//  Repository DATENCENTER — préférences d'affichage seulement.
//
//  Le centre n'est PAS un magasin de documents : il agrège en lecture les
//  sidecars existants (state:ln, state:fuelreq, state:fuhrpark,
//  state:verwaltung). Rien n'est recopié — un document supprimé chez son
//  domaine disparaît d'ici, et aucune divergence n'est possible.
//
//  Seule chose persistée : le TRI choisi par l'utilisateur (Wortlaut 24.07 :
//  « on peut nous meme modifier le sortierung de ces documents ») + l'ordre
//  des catégories. Clé à part, sans effet sur les données métier.
// ============================================================
import { sGet, sSet, seriellesRepository } from "../../lib/storage.js";
import { STAMMDATEN_KEY } from "../../lib/lohnsaetze.js";
import { herkunftFelder } from "../../lib/herkunft.js";
import { queryClient } from "../../data/queryClient.js";
import { FUELREQ_KEY } from "../kraftstoff/repository.js";
import { FUHRPARK_KEY } from "../fuhrpark/repository.js";
import { verwaltungRepository } from "../verwaltung/repository.js";
import { LN_KEY } from "../ln/repository.js";
import { dateienRepository } from "../dateien/repository.js";

export const DATENCENTER_KEY = "state:datencenter";
export const DATENCENTER_QK = ["datencenter"];

// `dokumente` : couche DOCUMENT propre au centre (Wortlaut 24.07, point 22).
// Renommer, re-classer ou retirer un document n'écrit QUE là — jamais dans
// state:ln / state:fuhrpark / state:verwaltung. Les données métier (haken
// LN/RE du plan, statuts, montants) restent donc strictement intactes, et
// l'action est réversible (corbeille).
const LEER = { sortFeld: "datum", sortRichtung: "desc", kategorien: null, dokumente: {} };

const _datencenterRepositoryRoh = {
  /** Préférences de tri (jamais d'exception : le centre doit toujours s'ouvrir). */
  async einstellungen() {
    const s = await sGet(DATENCENTER_KEY, null);
    return { ...LEER, ...(s || {}) };
  },

  async einstellungenSpeichern(patch) {
    const alt = await this.einstellungen();
    const neu = { ...alt, ...(patch || {}) };
    await sSet(DATENCENTER_KEY, neu);
    try { queryClient.invalidateQueries({ queryKey: DATENCENTER_QK }); } catch { /* hors React */ }
    return neu;
  },

  /** Modifier / retirer / restaurer un document — COUCHE DOCUMENT UNIQUEMENT.
   *  `patch` : { name?, kategorie?, geloescht? }. Aucune écriture métier :
   *  la pièce d'origine et son dossier ne bougent pas (Wortlaut 22). */
  async dokumentSetzen(id, patch, akteur) {
    if (!id) return null;
    const alt = await this.einstellungen();
    const vorher = (alt.dokumente || {})[id] || {};
    // Wortlaut 24.07 : « dans tout les zuordnung il doit avoir le nom et la
    // date » — reclasser ou renommer une pièce EST une Zuordnung.
    const neu = { ...vorher, ...(patch || {}), ...herkunftFelder(akteur) };
    // Un patch qui ne dit plus rien ne doit pas laisser d'entrée fantôme.
    const leer = !neu.name && !neu.kategorie && !neu.geloescht; // herkunft seule ≠ entrée
    const dokumente = { ...(alt.dokumente || {}) };
    if (leer) delete dokumente[id]; else dokumente[id] = neu;
    return this.einstellungenSpeichern({ dokumente });
  },

  /** Les sidecars bruts dont le centre a besoin. Chaque lecture est isolée :
   *  un domaine indisponible (droits, clé absente) ne doit pas vider tout le
   *  centre — il fournit simplement zéro document. */
  async quellen() {
    // Fusion de l'Eingang (Wortlaut 24.07) : le centre reprend AUSSI les
    // sources que seul l'Eingang lisait — sinon des pièces disparaîtraient
    // de l'app en supprimant cet écran.
    const [ln, fuelreq, fuhrpark, verwaltung, antraege, qualis, lohn, fotos, rechnungZuordnung, stamm] =
      await Promise.all([
        sGet(LN_KEY, {}).catch(() => ({})),
        sGet(FUELREQ_KEY, null).catch(() => null),
        sGet(FUHRPARK_KEY, null).catch(() => null),
        // n°403 : la Personalakte est à part — la vue réunie porte le fichier
        // d'un document quand on a le droit de le voir, la clef nue jamais plus.
        verwaltungRepository.uebersicht().catch(() => null),
        sGet("state:antraege", []).catch(() => []),
        sGet("state:qualis", []).catch(() => []),
        sGet("state:lohn", []).catch(() => []),
        sGet("state:baustellenfotos", {}).catch(() => ({})),
        sGet("state:rechnungzuordnung", {}).catch(() => ({})),
        // « La Zuordnung d'une pièce du personnel est une clé brute »
        // (02.09.2026, agents) : `verwaltung.maDokumente` ne porte que
        // `mitarbeiterId`, le NOM vit dans app:stammdaten. On lit ce blob pour
        // en tirer un annuaire {id, name} — et RIEN d'autre : ni salaires, ni
        // coordonnées n'entrent dans le cache du centre (n°370, la paie reste
        // derrière sa serrure, et elle n'est de toute façon pas dans ce blob).
        sGet(STAMMDATEN_KEY, null).catch(() => null),
      ]);
    const mitarbeiter = ((stamm && Array.isArray(stamm.mitarbeiter) ? stamm.mitarbeiter : []))
      .filter(Boolean).map((m) => ({ id: m.id, name: m.name || "" }));
    return { lnState: ln || {}, fuelreq, fuhrpark, verwaltung,
      antraege: antraege || [], qualis: qualis || [], lohn: lohn || [],
      fotos: fotos || {}, rechnungZuordnung: rechnungZuordnung || {}, mitarbeiter };
  },

  /** Cycle de vie d'une pièce (neu → in_bearbeitung → bearbeitet → archiviert).
   *  Écrit dans le MÊME sidecar que l'ancien Eingang : les statuts déjà saisis
   *  par les profils restent valables après la fusion.
   *
   *  n°250 — UNE SEULE AUTORITÉ. Ce statut avait DEUX écrivains
   *  (`dateienRepository.statusSetzen` et celui-ci), chacun recopiant le même
   *  read-modify-write sur `state:dateien_status`. Or `seriellesRepository`
   *  sérialise PAR CLÉ : `state:datencenter` ici, `state:dateien_status`
   *  là-bas — deux files différentes, donc AUCUNE protection entre les deux
   *  portes. C'est exactement la perte que la sérialisation avait été écrite
   *  pour empêcher (« cinq enregistrements lancés ensemble n'en laissaient
   *  qu'un »). On délègue : une seule écriture, une seule file, un seul
   *  invalidate. */
  async bearbStatusSetzen(dokId, status, akteur = "") {
    if (!dokId || !status) return null;
    return (await dateienRepository.statusSetzen(dokId, status, akteur)) || null;
  },

  async bearbStatusList() { return dateienRepository.statusList(); },
};
// Écritures SÉRIALISÉES (25.07) : deux actions simultanées sur ce magasin
// ne se chevauchent plus — la seconde relit ce que la première a écrit.
// Sans cette file, cinq enregistrements lancés ensemble n'en laissaient
// qu'un. Les lectures pures restent hors file (elles ne perdent rien).
export const datencenterRepository = seriellesRepository(DATENCENTER_KEY, _datencenterRepositoryRoh, { nurLesen: ["einstellungen", "quellen", "bearbStatusList"] });
