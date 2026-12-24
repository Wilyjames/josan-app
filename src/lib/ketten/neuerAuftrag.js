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
  fahrzeug_bereitgestellt: "fahrzeug_bereitgestellt",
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
    // 24.12.2026 : chaque chantier neuf a besoin d'un véhicule, et le Fuhrpark ne l'apprenait par aucune étape. En dernier : les numéros des dossiers ouverts ne bougent pas (kette.js#SPAETERE_SCHRITTE)
    aufgabe(7, "fahrzeug_bereitstellen", "fuhrpark", "Fuhrpark · Fahrzeug zuordnen",
      BEDINGUNG_AUFTRAG.fahrzeug_bereitgestellt),
  ],
});

export const NEUER_AUFTRAG_AUFGABE = Object.freeze({
  baustelle_anlegen: "Baustelle aus dem Auftrag im Wochenplan anlegen",
  machbarkeit_entscheiden: "Machbarkeit des Auftrags prüfen und entscheiden",
  posten_eroeffnen: "Offene Posten je Funktion im Plan eröffnen",
  material_planen: "Material für die neue Baustelle planen",
  unterkunft_pruefen: "Unterkunft für die neue Baustelle prüfen",
  einweisung_vorbereiten: "Einweisung für die neue Baustelle vorbereiten",
  fahrzeug_bereitstellen: "Fahrzeug für die neue Baustelle bereitstellen",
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
export function neuerAuftragLage({ machbarkeit = null, entfernung = null, tage = 0, regeln = null, regelnGelesen = true } = {}) {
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
  // Les paramètres non lus ne sont pas les paramètres par défaut : juger avec
  // ceux-ci dirait « nicht nötig » sur une règle que l'entreprise a changée.
  const unterkunft = !regelnGelesen ? { noetig: null, gruende: ["Regeln der Unterkunft nicht gelesen"] }
    : !e || (e.routeKm == null && e.routeMinuten == null)
    ? { noetig: null, gruende: ["Entfernung und Dauer unbekannt"] }
    : (() => {
      const k = kandidatPruefen({ entfernung: entfernungLesen({ routeKm: e.routeKm, routeMinuten: e.routeMinuten }),
        tageInFolge: tage, regeln });
      return { noetig: !!k.kandidat, gruende: k.gruende };
    })();
  return { machbarkeit: mb, unterkunft };
}

// ------------------------------------------------------------
//  LA LECTURE DANS L'AKTE — LA VARIANTE RANGÉE, JAMAIS UNE SECONDE SIMULATION.
//
//  `machbarkeit()` est une simulation qui demande le plan, les fiches, les
//  documents, le matériel, les logements et les prix ; la rejouer dans l'Akte
//  donnerait un second verdict sur la même question (même raison que le volet
//  Verbunden, lib/smart/verbunden.js). L'Akte lit donc la variante que le
//  projet a RANGÉE (`varianteSchnappschuss`) : ses lignes ont la forme que
//  `neuerAuftragLage` lit (`zeilen[].status`), sa distance est celle du calcul.
//
//  LE PROJET de l'Akte est celui qui porte l'un de ses A-Nummern (`anrs`).
//  Parmi ses variantes : l'acceptée la plus récente, sinon la saisie la plus
//  récente ; une variante écartée ne compte pas.
//   projekte `null` (non lu)     → « nicht gelesen », pas « aucun projet »
//   aucun projet ou aucune variante → Machbarkeit « nicht gelesen », `quelle`
//                                   le dit (« keine Variante »)
// ------------------------------------------------------------
const norm = (v) => String(v == null ? "" : v).trim().toLowerCase();

export const VARIANTE_QUELLE = Object.freeze({
  NICHT_GELESEN: "nicht_gelesen", OHNE_PROJEKT: "ohne_projekt", OHNE_VARIANTE: "ohne_variante", VARIANTE: "variante",
});

/** La plus longue suite de jours ISO consécutifs : la règle de l'Unterkunft
 *  compte des jours QUI SE SUIVENT, pas des nuits dispersées. */
export function laengsteFolge(tage) {
  const ms = [...new Set((tage || []).map((t) => String(t).slice(0, 10)))]
    .map((t) => Date.parse(t + "T12:00:00Z")).filter((x) => Number.isFinite(x)).sort((x, y) => x - y);
  let best = 0, lauf = 0;
  for (let i = 0; i < ms.length; i++) {
    lauf = i && Math.round((ms[i] - ms[i - 1]) / 86400000) === 1 ? lauf + 1 : 1;
    if (lauf > best) best = lauf;
  }
  return best;
}

export function neuerAuftragAusVarianten({ projekte = null, anrs = [], regeln, regelnGelesen = true } = {}) {
  const leer = (quelle, projekt = null) => ({ quelle, projekt, variante: null,
    lage: neuerAuftragLage({ regeln, regelnGelesen }) });
  if (!Array.isArray(projekte)) return leer(VARIANTE_QUELLE.NICHT_GELESEN);
  const meine = new Set((Array.isArray(anrs) ? anrs : []).map(norm).filter(Boolean));
  const projekt = meine.size
    ? projekte.find((p) => p && Array.isArray(p.anrs) && p.anrs.some((a) => meine.has(norm(a)))) || null
    : null;
  if (!projekt) return leer(VARIANTE_QUELLE.OHNE_PROJEKT);
  const varianten = (Array.isArray(projekt.varianten) ? projekt.varianten : [])
    .filter((v) => v && v.status !== "verworfen" && v.schnappschuss && Array.isArray(v.schnappschuss.zeilen));
  const juengste = (liste, feld) => liste.slice().sort((a, b) => String(b[feld] || "").localeCompare(String(a[feld] || "")))[0] || null;
  const variante = juengste(varianten.filter((v) => v.status === "angenommen"), "angenommenAm")
    || juengste(varianten, "erfasstAm");
  if (!variante) return leer(VARIANTE_QUELLE.OHNE_VARIANTE, projekt);
  const s = variante.schnappschuss;
  const a = variante.anfrage && typeof variante.anfrage === "object" ? variante.anfrage : null;
  const km = s.wirtschaft && s.wirtschaft.entfernungKm != null ? s.wirtschaft.entfernungKm
    : a && a.wirtschaft && a.wirtschaft.entfernungKm != null ? a.wirtschaft.entfernungKm : null;
  const tage = laengsteFolge(a && Array.isArray(a.naechte) ? a.naechte : []);
  return {
    quelle: VARIANTE_QUELLE.VARIANTE, projekt, variante,
    lage: neuerAuftragLage({ machbarkeit: { zeilen: s.zeilen }, entfernung: km == null ? null : { routeKm: km },
      tage, regeln, regelnGelesen }),
  };
}
