// ============================================================
//  M9 L5 (30.11.2026) · C40 étape 2 — LE NACHWEIS DÉPOSÉ PAR LE MITARBEITER NE SONNAIT NULLE PART.
//
//  Le Mitarbeiter dépose un Nachweis dans son profil (« Meine Nachweise », `addQuali`, ProfilMaquette.jsx) : la
//  ligne entre dans `state:qualis`, et la Verwaltung la reprend d'un geste dans sa fiche (« Eingereichte Nachweise »,
//  verwaltung/BefaehigungFelder.jsx, `nachweisUebernehmen`). Entre les deux, RIEN : aucune cloche, aucune porte
//  serveur qui écrive une notification (`dokument_ma_setzen`, 20261105060000, n'en écrit pas). La Verwaltung ne
//  l'apprenait qu'en ouvrant la bonne fiche par hasard — souvent après une réclamation (`dokument_angefordert`).
//
//  Sous l'interrupteur, le dépôt réussi sonne `dispo:verwaltung` (« Nachweis eingereicht », info), vers la vue
//  `dokumente`, sous l'id `nachweis-eingereicht:<id du Nachweis>` (une cloche par pièce ; le fichier nachgereicht
//  la remplace, il ne la double pas). Le texte nomme la personne, JAMAIS la désignation de la pièce : un Nachweis
//  libre peut être médical (« Sehtest », « Tauglichkeit »), et la cloche se lit dans un panneau commun.
//
//  INTERRUPTEUR `verwaltung:nachweis_eingang_glocke_1130`, AUS (une cloche nouvelle est un comportement visible).
//   · AUS (défaut, clé absente, toute autre valeur que "an", erreur de lecture) : rien, octet pour octet ;
//   · "an" : la cloche part, en tâche de fond, après l'écriture réussie ; un échec ne touche pas le dépôt.
//  Interrupteur CLIENT (aucune migration ne le lit) : fiche docs/schalter/verwaltung-nachweis-eingang-glocke-1130.md.
//  Banc : src/__tests__/l5/nachweis-eingang-glocke.test.js
// ============================================================
import { schalterAn } from "../../data/backendFlag.js";
import { clean } from "../../lib/format.js";

export const NACHWEIS_EINGANG_GLOCKE = "verwaltung:nachweis_eingang_glocke_1130";

/** Le seul lecteur de la clé ; toute erreur de lecture = AUS. */
export function nachweisEingangGlockeAn() {
  try { return schalterAn(NACHWEIS_EINGANG_GLOCKE) === true; } catch { return false; }
}

/** La cloche d'un Nachweis déposé, ou null (sans id de pièce ou sans personne). Pure. */
export function nachweisEingangMeldung({ nachweisId, ma, nachgereicht = false } = {}) {
  const id = clean(nachweisId), wer = clean(ma && ma.name);
  if (!id || !wer) return null;
  return { an: "dispo:verwaltung", typ: "nachweis_eingereicht", prioritaet: "info", id: "nachweis-eingereicht:" + id,
    titel: nachgereicht ? "Nachweis: Datei nachgereicht" : "Nachweis eingereicht",
    text: `${wer} — bitte in der Personalakte übernehmen und kontrollieren`,
    ziel: { view: "dokumente" } };
}

/** Sonne la Verwaltung si la clé est allumée. Ne lève jamais, n'attend pas : rend la cloche envoyée, ou null. */
export function nachweisEingangMelden({ nachweisId, ma, nachgereicht = false, senden, an = nachweisEingangGlockeAn() } = {}) {
  if (!an || typeof senden !== "function") return null;
  const m = nachweisEingangMeldung({ nachweisId, ma, nachgereicht });
  if (!m) return null;
  try { Promise.resolve(senden(m)).catch((e) => console.warn("[nachweis] Glocke", e)); }
  catch (e) { console.warn("[nachweis] Glocke", e); }
  return m;
}
