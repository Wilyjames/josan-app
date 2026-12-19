# concept:v2_pilot_1219 — V2 · Pilot : Plan und Stand der Einführung (concept 17.3, 17.4 ; compte 2, fenêtre C2-PILOT)

**Clé** : `read_from["concept:v2_pilot_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an.**
Lue par `src/modules/v2/pilot/schalter.js` (`v2PilotAn`) ; montée par `src/modules/v2/ansicht/pilot/pilotHost.jsx`
(`V2PilotTor`), rendu dans `src/modules/zwillingRegler/etape7/ReglerSeite.jsx`, onglet « Übersicht » (ligne existante complétée).

**Profil** : Geschäftsführung und Administrator — nur lesend (Zwilling-Steuerung, `REGLER_SICHT` in `src/lib/fixProfileSicht1216.js`); jedes andere Profil sieht nichts.

**Rückweg** : clé absente ou ≠ "an" → `V2PilotTor` rend `null` et `V2Pilot.jsx` n'est même pas chargé ; l'onglet
« Übersicht » est identique à l'octet (banc `src/modules/v2/ansicht/pilot/__tests__/pilot-ecran-1219.test.jsx`).
Aucune migration, aucune table, aucune écriture : rien à défaire côté serveur.

## Ce que fait la clé
- **Phasen (concept 17.3)** : Referenz → Vergleich → Pilot auf Lesen → Vorbereitung → Erweiterung, chacune avec son critère
  de poursuite et la LISTE EXACTE de ses clés V2 (`SCHLUESSEL`, `src/modules/v2/pilot/plan.js`). Le stand est LU dans la
  carte read_from déjà chargée : « n von m Schalter an » ; la phase atteinte = la dernière d'une suite complète ; une clé
  d'une phase ultérieure allumée trop tôt est signalée (« Achtung »).
- **Schalter je Profil (17.3)** : pour les 15 profils, phase par phase, les clés qui leur montrent quelque chose (population
  lue dans la ligne « **Profil** » de chaque fiche). Une clé est globale : la population vient du droit de l'écran hôte.
- **Anhalten (17.3 + 17.4)** : cinq motifs — affectation protégée déplacée en silence, deux effets pour une demande,
  dossier confidentiel hors droits, simulation qui modifie le réel, acte créé par le pilote. Sans source : « nicht gemessen ».
- **Ablauf Tag für Tag (17.4)** : 7 jours, à partir du prochain lundi (date de Berlin), qui / quoi / fini quand.
- **Abweichungen (17.4)** : six motifs ; fiche d'une différence (`abweichungAnlegen`) qui refuse ce qui manque.
- **Übergang (17.4)** : Disposition, Ressourcen, Fachverantwortlicher, Geschäftsführung + kritische Fälle, Rezepte, Stopp
  → « Vorbereitung », sinon « Pilot bleibt auf Lesen ».

## Valeurs par défaut posées (sources)
| Valeur | Défaut | Source |
|---|---|---|
| Périmètre | 1 équipe Disposition (einsatzleiter), 1 responsable Ressourcen (fuhrpark), 1 décideur (chefin) | concept 17.4 « Périmètre de départ » ; Fahrzeuge = tranche suivante, concept 17.2 fin |
| Durée examinée | 7 jours (une semaine), 2 sites | concept 17.4 |
| Début | prochain lundi, date Europe/Berlin | plan.js `tagesplan` |
| Motifs d'arrêt | 5, contrôlés chaque jour ; 1 positif → arrêt | concept 17.3 dernier paragraphe, 17.4 « aucune affectation… » |
| Signal d'arrêt | `v2_pilot_anhalten` → chefin, sofort, frist 4 Std. | plan.js `SIGNAL_ANHALTEN` ; à ajouter au plan des signaux (BESOIN COMPTE 1) |
| Critère Vergleich | 0 abweichung importante non expliquée | concept 17.3 tableau |
| Passage | les 7 conditions vraies | concept 17.4 « Décision de passage » |

Lohn/Projekte : manuell, auf Wunsch des Chefs — aucune clé de paie ni de projet dans ce plan, rien n'est allumé ici.
Paie : rien lu, rien écrit.
