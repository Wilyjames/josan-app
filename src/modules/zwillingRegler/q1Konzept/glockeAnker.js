// ============================================================
//  HF2 · Q1 chantier ③ #9 (13.12.2026) — DES CLOCHES DE PLUS ROUTÉES PAR LEUR LIGNE DU CATALOGUE
//  (clé zwilling:q1_konzept_1213 ; AUS : glockeZeile d'hier, rien de ce tableau n'est lu).
//  Les types de cloche réellement envoyés (sende / sendeAlle et leurs enveloppes) qui n'avaient pas de ligne : rattachés à la
//  ligne de la Glocke du même module qui nomme le même événement (inventaire : appel par appel, « sicher » seulement).
//  Écartés : paie, absences, santé, Kraftstoff (comme GLOCKE_GESCHUETZT), les cloches adressées à la personne seule
//  (ligne sans profil du bureau) et les lignes qui vont au profil Lohn. Le serveur ne route qu'une ligne rattachée « glocke »
//  et « sicher » : la migration 20261213740100 pose ces rattachements (additive ; sans la clé, aucun client ne les demande).
// ============================================================
import { glockeZeile, GLOCKE_GESCHUETZT, GLOCKE_ZIEL_VOM_AKT } from "../anker.js";
import { q1KonzeptAn } from "./q1Konzept.js";

export const Q1_GLOCKE_ANKER = Object.freeze({
  bericht_anlage_nachgereicht: "9f1ae31118",   // src/modules/koordination/logic.js:1589
  bericht_gelesen: "9f1ae31118",   // src/modules/koordination/logic.js:1624
  dokument_unterschrieben_zurueck: "feb880dfda",   // src/lib/dokument/teilen.js:240
  einsatz_freigabe_abgelehnt: "8823095b87",   // src/modules/verwaltung/repository.js:2361
  einsatz_freigabe_angefordert: "afdc63859b",   // src/modules/verwaltung/repository.js:2287
  einsatz_freigabe_freigegeben: "8823095b87",   // src/modules/verwaltung/repository.js:2361
  fahrgemeinschaft_bestaetigt: "1553f994dc",   // src/modules/fahrgemeinschaft/repository.js:838
  fahrgemeinschaft_bestaetigung_aufgehoben: "1553f994dc",   // src/modules/fahrgemeinschaft/repository.js:949
  fahrgemeinschaft_empfang: "03d6b53c90",   // src/modules/fahrgemeinschaft/repository.js:1269
  fahrgemeinschaft_fahrer_ausgefallen: "1553f994dc",   // src/modules/fahrgemeinschaft/repository.js:1479
  fahrgemeinschaft_geaendert: "1553f994dc",   // src/modules/fahrgemeinschaft/handfahrtGlocken1121.js:32
  fahrgemeinschaft_passagier_offen: "d336bd5be5",   // src/modules/fahrgemeinschaft/repository.js:1602
  fahrgemeinschaft_sonstiges: "d336bd5be5",   // src/modules/fahrgemeinschaft/repository.js:1602
  fahrgemeinschaft_vorschlag: "2a32f01f13",   // src/modules/fahrgemeinschaft/repository.js:733
  fz_ohne_uebergabe: "5f7ca88583",   // src/modules/fuhrpark/akteLot2.js:227
  fz_protokoll: "53ab44e270",   // src/modules/fuhrpark/repository.js:1393
  ln_erwartung_bestaetigt: "fe89b54d25",   // src/modules/ln/postfachRepository.js:316
  ln_erwartung_zurueckgenommen: "fe89b54d25",   // src/modules/ln/postfachRepository.js:360
  ln_kw_geoeffnet: "fe89b54d25",   // src/modules/ln/postfachRepository.js:274
  ln_kw_geschlossen: "fe89b54d25",   // src/modules/ln/postfachRepository.js:225
  material_geplant: "2f5c51e962",   // src/modules/notifications/ereignisse.js:750
  material_mitgenommen: "0938aa84b5",   // src/modules/notifications/ereignisse.js:842
  material_offen_nach_austritt: "b0f6d8ff12",   // src/modules/material/repository.js:2867
  material_uebergabe_abgelehnt: "bca6fe319f",   // src/modules/notifications/ereignisse.js:1128
  material_uebergabe_teilweise: "bca6fe319f",   // src/modules/notifications/ereignisse.js:1129
  material_verbrauch_zurueckgenommen: "ab221db4da",   // src/modules/material/repository.js:506
  material_verlust_verschuldet: "8fb1808b71",   // src/modules/material/verlustVerschuldet.js:39
  qm_nachfass: "c1fc0e2d44",   // src/modules/audit/nachfassen.js:95
  recht_geaendert: "d1d567d97b",   // src/modules/stammdaten/StammdatenSchirm.jsx:250
  statistik_daten_unvollstaendig: "fc53a8071f",   // src/modules/statistik/components/WirtschaftCockpit.jsx:245
  statistik_erloes_offen: "fc53a8071f",   // src/modules/statistik/components/WirtschaftCockpit.jsx:245
  statistik_prognose_rot: "fc53a8071f",   // src/modules/statistik/components/WirtschaftCockpit.jsx:245
  statistik_rot_ohne_entscheidung: "fc53a8071f",   // src/modules/statistik/components/WirtschaftCockpit.jsx:245
  statistik_stunden_ohne_ln: "fc53a8071f",   // src/modules/statistik/components/WirtschaftCockpit.jsx:245
  stellungnahme_beantwortet: "a5663f17fc",   // src/modules/notation/repository.js:783
  unterkunft_belegung_beendet: "06a74c1bf0",   // src/modules/unterkunft/repository.js:949
  unterkunft_pruefung_kandidat: "27fdf05202",   // src/modules/unterkunft/components/UnterkunftWaechter.jsx:199
});

/** La ligne d'une cloche : celle d'hier ; clé AN, sinon celle de ce tableau (jamais une cloche protégée). */
export function glockeZeileQ1(typ) {
  const alt = glockeZeile(typ);
  if (alt || !q1KonzeptAn()) return alt;
  const t = String(typ || "");
  if (GLOCKE_GESCHUETZT.includes(t) || GLOCKE_ZIEL_VOM_AKT.includes(t)) return null;
  return Object.prototype.hasOwnProperty.call(Q1_GLOCKE_ANKER, t) ? Q1_GLOCKE_ANKER[t] : null;
}
