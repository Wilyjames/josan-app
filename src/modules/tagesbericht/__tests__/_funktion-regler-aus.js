// M10-A8 (04.12) lot T7 zwilling-funktion-regler : LES SORTIES « AUS » COMPARÉES À L'OCTET (empreintes md5 prises sur la base
// 0f97a0f99a = prod ecb654f141 + lot T9 @88189d7445, AVANT tout changement du lot : fixtures/zwilling-funktion-regler-1204-aus.json).
// Ce fichier n'importe RIEN de neuf : il tourne tel quel sur la base et sur la branche. Il réutilise le rendu serveur du banc T9
// (_was-waere-komplett-aus.js : l'onglet Abläufe de la Leitung, vrai React, et les calculs purs de wasWaere.js sur les 48 Abläufe
// de la prod). DONNÉES INVENTÉES, aucun nom de personne.
import { FAELLE as T9, md5 } from "./_was-waere-komplett-aus.js";

export { md5 };
export const REGLER_SCHLUESSEL = "zwilling:funktion_regler_1204";
/** Toutes les clés du jumeau allumées (le Cockpit le plus chargé) — sauf celle du lot. */
export const ALLES = Object.freeze({ "zwilling:was_waere_komplett_1204": "an", "zwilling:rejeu_reglage_1203": "an", "zwilling:lernen_1203": "an",
  "zwilling:qv2_entlastung_1203": "an", "zwilling:signal_schwelle_1204": "an", "zwilling:steuerung_tempo_1204": "an", "zwilling:rejeu_global_1204": "an",
  "zwilling:steuerung_1201": "an", "netz:steuerung_1201": "an", "netz:schutz_liste_1202": "an", "netz:leitung_bildschirm_1201": "an" });

/** name → (zusätzliche Karte) → Text. */
export const FAELLE = Object.freeze({
  cockpit: (k) => T9.leitung_cockpit({ ...k }),                                   // Cockpit + « Was wäre » + mesure
  cockpit_steuerung: (k) => T9.leitung_cockpit({ "zwilling:steuerung_1201": "an", "netz:steuerung_1201": "an", ...k }),   // + le droit de la Steuerung (la carte « Was wäre » est montée)
  cockpit_t9: (k) => T9.leitung_cockpit({ "zwilling:steuerung_1201": "an", "netz:steuerung_1201": "an", "zwilling:was_waere_komplett_1204": "an", ...k }),
  cockpit_alles: (k) => T9.leitung_cockpit({ ...ALLES, ...k }),
  tab: (k) => T9.leitung_tab({ ...k }),                                            // sans Cockpit
  rein: () => T9.rein(),                                                           // wasWaere.js + simuliereSignal (calculs d'hier)
});
