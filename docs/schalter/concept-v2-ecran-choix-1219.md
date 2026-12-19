# concept:v2_ecran_choix_1219

**Profil** : Zwilling-Steuerung (`zwilling_regler`) › Vergleich — dieselben Profile wie der Vergleich (Seite über `zwilling_regler_garde`). Keine eigene Profilregel.

**Clé** : `read_from["concept:v2_ecran_choix_1219"]` = "an" (AUS par défaut), client seulement. **Empfehlung: an** (après la pose, par la COORDINATION 1 ; elle n'a d'effet que si `concept:v2_ecran_vergleich_1217` est aussi « an »).
**Rückweg** : clé absente, illisible ou ≠ "an" → `mitChoix` rend l'élément de l'hôte V2Vergleich tel quel (même objet), rien n'est calculé ;
l'app est identique à l'octet (banc `src/modules/v2/ansicht/choix/__tests__/ecran-choix-1219.test.jsx`). Aucune donnée, aucun stockage, aucune migration.

**Ce que fait la clé** (lot C2-ECRAN-CHOIX, n° 26, concept V2 7.5 et 8.2) : sous le Vergleich (et sous la Strategie de
`concept:v2_inverse_1219` pour la Geschäftsführung — l'enveloppe `mitChoix` est posée PAR-DESSUS `mitStrategie`) :
- **7.5 · Wie sicher ist die Antwort?** — la demande d'exercice « C annehmen, A und B halten » (ch. 09, fictif, `kriseWelt.js`)
  passée au moteur `szenario/anfrage.js` (c2-faisable). Les trois niveaux (Geprüft · Unter Bedingungen · Kein vollständiges
  Verdikt), le niveau atteint marqué, le texte du produit, ce qui manque pour monter, le domaine de validité ; « optimal »
  seulement si prouvé. Deux boutons « Fuhrpark gelesen / nicht gelesen » montrent le cas « Quellen fehlen » sur la copie.
- **8.2 · Kosten oder Reserve zuerst?** — le moteur `ziel/abwaegung.js` (c2-inverse) sur une Übungswelt minimale
  (`choix/choixWelt.js`) : deux boutons « Reserve vor Kosten » (proposition) et « Kosten vor Reserve » (choix du décideur) ;
  l'ordre des variantes, la règle de chaque comparaison, l'ordre des six critères. Obligations, engagements fermes et volume
  restent toujours devant.

**Valeurs par défaut posées (sources)** :
| Valeur | Défaut | Source |
|---|---|---|
| Vorrang | Reserve vor Kosten | concept 8.2 (« ordre recommandé ») ; `VORRANG_STANDARD` de ziel/abwaegung.js |
| Fuhrpark in der Kopie | gelesen | état de référence du ch. 09 (kriseWelt.js) |
| Fenster | ±11 Std. | `STANDARD.fensterMinuten` = RUHE_STANDARD (fiche concept-v2-faisable-1219) |
| Störung für „Robust“ | V-R fällt aus | Übungsannahme (concept 8.2 : « variante résistante à un incident défini ») |
| Kosten der Miete V-L | « nicht gemessen » | aucun prix de location dans l'app (CONTRAT : rien d'inventé) |

**Signale** : aucun signal créé (écran de lecture sur copie).
**Lohn/Projekte : manuell, auf Wunsch des Chefs** — ce lot ne touche ni la paie ni les projets ; aucun montant de paie, aucun nom.

**Dépend de** `concept:v2_faisable_1219` (C2-FAISABLE-ROUGE, I51) : la carte 7.5 rappelle le moteur de la demande par sa
porte `szenario/anfrageTor.js` ; moteur AUS → la carte 7.5 n'est pas montrée, la carte 8.2 reste. Pour voir les deux :
`concept:v2_ecran_vergleich_1217`, `concept:v2_faisable_1219` et `concept:v2_ecran_choix_1219` « an ».
