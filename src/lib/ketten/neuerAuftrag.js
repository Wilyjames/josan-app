// ============================================================
//  07.10.2026 · SMART v2, LOT J PARTIE 2 (clause 385 ; concept V2 §3 ligne
//  Kette : « cinq chaînes : absence, nouveau chantier, fin de chantier,
//  entrée d'une personne, audit ») — LA CHAÎNE DU NOUVEAU CHANTIER.
//
//  « Lege die Baustelle aus dem Auftrag an » : d'un Auftrag accepté, tout ce
//  qu'il faut pour qu'il tourne. LA MÊME MÉCANIQUE que la fin de chantier :
//  chaque étape pose UNE tâche, avec son contexte, chez qui en répond ; la
//  chaîne ne fait aucun geste à la place de personne. Chacun le fait par SA
//  porte (`zielTor`), avec SON droit, et le dossier ne se ferme que quand
//  chacun a répondu.
//
//  CE QUI SE LIT AVANT LE OUI (`neuerAuftragLage`, pur) : la Machbarkeit du
//  Zwilling (lib/zwilling/machbarkeit.js) — ses lacunes et ce qu'elle n'a pas
//  pu juger —, et si le logement est à examiner (la règle de candidature de
//  l'Unterkunft, `kandidatPruefen`, sur la distance connue). Une donnée non
//  lue se dit « nicht gelesen », jamais « rien à craindre ».
// ============================================================
import { ketteDefinition } from "./kette.js";
import { kandidatPruefen, entfernungLesen } from "../../modules/unterkunft/entscheidung.js";

export const KETTE_NEUER_AUFTRAG = "neuer_auftrag";

export const BEDINGUNG_AUFTRAG = Object.freeze({
  baustelle_angelegt: "baustelle_angelegt",
  machbarkeit_entschieden: "machbarkeit_entschieden",
  posten_eroeffnet: "posten_eroeffnet",
  material_geplant: "material_geplant",
  unterkunft_geprueft: "unterkunft_geprueft",
  einweisung_vorbereitet: "einweisung_vorbereitet",
});

const aufgabe = (nr, code, traeger, zielTor, bedingung, extra = {}) => ({
  nr, code,
  label: "kette.schritt." + code,
  wirkung: "kette.wirkung." + code,
  tor: "todoRepository.todoSpeichern",
  zielTor,
  bereich: "koordination",
  // Une tâche posée se retire (`todoLoeschen` avec son motif).
  umkehrbar: true,
  zugewiesen: true,
  traeger,
  vorbedingungen: [],
  bedingungCode: bedingung,
  ...extra,
});

export const NEUER_AUFTRAG_KETTE = ketteDefinition({
  code: KETTE_NEUER_AUFTRAG,
  label: "kette.neuer_auftrag.titel",
  schritte: [
    // La Baustelle d'abord : c'est ce que le bouton nomme, et rien d'autre ne
    // peut se planifier sans elle. Le geste vit dans le Wochenplan (« Neue
    // Baustelle »), aucune fonction ne le fait depuis l'Auftrag.
    aufgabe(1, "baustelle_anlegen", "einsatzleiter", "Wochenplan · Neue Baustelle",
      BEDINGUNG_AUFTRAG.baustelle_angelegt, { kern: true }),
    aufgabe(2, "machbarkeit_entscheiden", "projektmanager", "lib/zwilling/machbarkeit.js#machbarkeit",
      BEDINGUNG_AUFTRAG.machbarkeit_entschieden),
    aufgabe(3, "posten_eroeffnen", "einsatzleiter", "planungRepository.writeWeekZusammengefuehrt",
      BEDINGUNG_AUFTRAG.posten_eroeffnet),
    aufgabe(4, "material_planen", "material", "Wochenplan · Material des Kastens",
      BEDINGUNG_AUFTRAG.material_geplant),
    aufgabe(5, "unterkunft_pruefen", "unterkunft", "unterkunftRepository.kandidatHinzufuegen",
      BEDINGUNG_AUFTRAG.unterkunft_geprueft),
    aufgabe(6, "einweisung_vorbereiten", "einsatzleiter", "Schicht-Detail · Einweisung",
      BEDINGUNG_AUFTRAG.einweisung_vorbereitet),
  ],
});

export const NEUER_AUFTRAG_AUFGABE = Object.freeze({
  baustelle_anlegen: "Baustelle aus dem Auftrag im Wochenplan anlegen",
  machbarkeit_entscheiden: "Machbarkeit des Auftrags prüfen und entscheiden",
  posten_eroeffnen: "Offene Posten je Funktion im Plan eröffnen",
  material_planen: "Material für die neue Baustelle planen",
  unterkunft_pruefen: "Unterkunft für die neue Baustelle prüfen",
  einweisung_vorbereiten: "Einweisung für die neue Baustelle vorbereiten",
});

/** Les états de la lecture avant le oui. */
export const LAGE_STAND = Object.freeze({ NICHT_GELESEN: "nicht_gelesen", OK: "ok", OFFEN: "offen" });

/**
 *  CE QUE LA CHAÎNE SAIT AVANT LE OUI — pur.
 *  @param machbarkeit la sortie de `machbarkeit()` (ses `zeilen`), ou `null`
 *  @param entfernung  { routeKm, routeMinuten } du chantier, ou `null`
 *  @param tage        le nombre de jours qui se suivent sur le chantier
 *  @param regeln      les paramètres de l'Unterkunft (`parameterSetzen`)
 */
export function neuerAuftragLage({ machbarkeit = null, entfernung = null, tage = 0, regeln = null } = {}) {
  const zeilen = machbarkeit && Array.isArray(machbarkeit.zeilen) ? machbarkeit.zeilen : null;
  const mb = zeilen === null
    ? { stand: LAGE_STAND.NICHT_GELESEN, luecken: 0, nichtBeurteilbar: 0 }
    : (() => {
      const luecken = zeilen.filter((z) => z && z.status === "luecke").length;
      const nichtBeurteilbar = zeilen.filter((z) => z && z.status === "nicht_beurteilbar").length;
      return { stand: luecken || nichtBeurteilbar ? LAGE_STAND.OFFEN : LAGE_STAND.OK, luecken, nichtBeurteilbar };
    })();
  // LE LOGEMENT, PAR LA RÈGLE DE L'UNTERKUNFT ET PAR ELLE SEULE. Sans
  // distance connue, on ne dit ni « nötig » ni « nicht nötig ».
  const e = entfernung && typeof entfernung === "object" ? entfernung : null;
  const unterkunft = !e || (e.routeKm == null && e.routeMinuten == null)
    ? { noetig: null, gruende: ["Entfernung und Dauer unbekannt"] }
    : (() => {
      const k = kandidatPruefen({ entfernung: entfernungLesen({ routeKm: e.routeKm, routeMinuten: e.routeMinuten }),
        tageInFolge: tage, regeln });
      return { noetig: !!k.kandidat, gruende: k.gruende };
    })();
  return { machbarkeit: mb, unterkunft };
}
