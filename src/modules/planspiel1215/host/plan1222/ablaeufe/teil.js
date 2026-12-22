// PLANSPIEL 1222 · ablaeufe/ — l'inscription au registre (contrat : ../register.js). Ce fichier n'est chargé que clé AN.
import { ablaeufeAus, szenenModell } from "./daten.js";
import { stadtAnbinden } from "./stadt.jsx";

export default {
  id: "ablaeufe",
  modell: (k) => szenenModell(ablaeufeAus(k)),
  stadt: stadtAnbinden,   // « Läuft », la fiche d'un Ablauf, les pastilles en route
};
