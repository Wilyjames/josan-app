# concept:v2_lage_gesten_1218 — V2 · Lage: „Ursache prüfen“ und „Optionen vergleichen“ im Kopf (concept 10.2 ; audit QUELLEN, lot L2)

**Clé** : `read_from["concept:v2_lage_gesten_1218"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Lue par `src/modules/v2/ansicht/lagegesten/schalter.js`. Aucune migration, aucune écriture, aucun réseau, aucun signal.
Effet seulement avec la Lage complète (`concept:v2_ecran_lage_voll_1218`).

**Profil** : wer die Lage sieht (Rechte der Lage, unverändert); „Optionen vergleichen“ nur, wenn das Dossier (`concept:v2_ecran_dossier_1217`) an ist.

**Ce que ça fait (AN)** — la maquette 10.2 « [Voir les vacations] [Vérifier la cause] [Comparer les options] » (audit n° 4) :
après « Schichten prüfen / Offene Schichten / Überfällige » de l'en-tête :
- « **Ursache prüfen** » : choisit le premier Einsatz non prêt (la liste est déjà rangée blockiert → fragil → bereit) et
  ouvre son « Warum? » dans le volet de décision ;
- « **Optionen vergleichen** » : choisit ce même Einsatz et ouvre les variantes (geste existant « Varianten öffnen »).
Aucun Einsatz non prêt → les deux gestes sont inactifs et disent pourquoi (« Alle Einsätze in diesem Umfang sind bereit. »).

**Valeurs par défaut posées** : aucune. Lohn/Projekte : manuell, auf Wunsch des Chefs.

**Rückweg** : clé absente ou ≠ "an" → rien rendu, la Lage est identique à l'octet.

**Banc** : `src/modules/v2/ansicht/lagegesten/__tests__/lage-gesten-1218.test.jsx`.
