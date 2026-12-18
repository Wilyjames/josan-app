# concept:v2_inverse_1219

**Profil** : Geschäftsführung (drole `chefin`) und Administrator (`master`) — sonst niemand. Sichtbar unter Zwilling-Steuerung › Vergleich.

**Clé** : `read_from["concept:v2_inverse_1219"]` = "an" (AUS par défaut), client seulement. **Empfehlung: an** (après la pose, par la COORDINATION 1).
**Rückweg** : clé absente ou ≠ "an" → `mitStrategie` rend l'élément de l'hôte V2Vergleich tel quel (même objet), rien n'est calculé ;
l'app est identique à l'octet (banc `src/modules/v2/ansicht/inverse/__tests__/strategie-gf-1219.test.jsx`). Aucune donnée, aucun stockage, aucune migration.

**Ce que fait la clé** (lot C2-INVERSE, concept V2 ch. 08) :
- **8.5 · Strategie · 30 oder 90 Tage** : sous le Vergleich, pour la Geschäftsführung seulement, le moteur `ziel/strategie.js`
  compare Einstellung, Schulung mehrerer Freiwilliger, Langzeitmiete und Umorganisation sur une Übungswelt fictive
  (`ansicht/inverse/strategieWelt.js`). Chaque option : date de disponibilité, Std. de service en plus, coût « nicht gemessen »
  tant qu'aucune source n'est donnée, hypothèses affichées et modifiables (boutons « 7 Tage früher/später », « eine mehr/weniger »).
  Une Einstellung envisagée ne rejoint jamais le personnel confirmé ; la Schulung mesure un besoin collectif, sans nom ni note individuelle.
- **8.2 · Abwägung** (moteur seulement, `ziel/abwaegung.js`) : le décideur peut mettre « Kosten vor Reserve » ; obligations,
  engagements fermes et volume restent toujours devant ; la règle de chaque comparaison est gardée. Aucun écran ne l'appelle encore.

**Valeurs par défaut posées (sources)** :
| Valeur | Défaut | Source |
|---|---|---|
| Horizont | 30 Tage (Knopf 90 Tage) | concept 8.5 « à 30 ou 90 jours » |
| Übungsauftrag N | 4 Wochen, ab Tag 21, Nacht 22–6 Uhr | concept 8.1 (Beispiel « chantier supplémentaire sur quatre semaines ») ; Schichtzeit = ch. 09 (22–6 Uhr) |
| Einstellung | ab Tag 42, 1 SI | Übungsannahme, angezeigt und änderbar |
| Schulung | ab Tag 14, 2 Freiwillige | Übungsannahme, angezeigt und änderbar |
| Langzeitmiete | ab Tag 7, 1 Fahrzeug | Übungsannahme, angezeigt und änderbar |
| Umorganisation | ab Tag 28, 1 SI von Standort D (Übung) | Übungsannahme, angezeigt und änderbar |
| Kosten | « nicht gemessen » | aucune source de prix (concept : rien d'inventé) |
| Vorrang 8.2 | Reserve vor Kosten | concept 8.2 (ordre recommandé) |
| Sichtbar für | chefin, master | concept 8.5 + ordre « vue Geschäftsführung seulement » |

**Signale** : aucun signal créé.
**Lohn/Projekte : manuell, auf Wunsch des Chefs** — ce lot ne touche ni la paie ni les projets ; aucun montant de paie, aucun nom.
