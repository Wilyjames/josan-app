# Les clés encore éteintes, une par une (C2-REGISTRE, 23.12.)

Lu dans `registre/stand-prod.json` (production, 12:51) et dans le code en service. Sur 2 337 clés, celles-ci sont les seules que le code lit et qui n'agissent pas. Les clés des lots pas encore posés viendront avec eux.

## 1. À allumer (le code est déjà en production)

| Clé | Ce que ça change | Pourquoi éteinte | Proposition |
|---|---|---|---|
| `fix:lesung_vollstaendig_1222` | La même semaine montre toujours le même nombre d'heures confirmées (elle disait 75 ou 82,5 selon le moment). | Oubliée après la pose. | FAIT : allumée (état de 14:19) |
| `fix:planspiel_klingel_1222` | Une ville déjà ouverte se met à jour après une maladie ou un refus. | Oubliée après la pose. | FAIT : allumée (état de 14:19) |
| `perf:planspiel_karte_ruhe_1222` | L'ancienne ville s'ouvre en 3 à 4 secondes au lieu de 13 à 18 (mesure au banc). | Oubliée après la pose. | FAIT : allumée (état de 14:19) |
| `planspiel:inventar_1222` | La recherche de l'ancienne ville trouve aussi les modules, les règles et les bâtiments. | Attendait une confirmation. | FAIT : allumée (état de 14:19) |
| `fix:ln_frisch_nach_urteil_1222` | Un Leistungsnachweis déposé pendant que le bureau décide n'est plus effacé sans message. | Oubliée : le code n'avait jamais été réuni. | **Allumer** après la pose de `c2/rattrapage-1223` |
| `start_wiederholt_1223` et `fix:plan_funkloch_1223` | Après une coupure de réseau, l'app repart seule et rien de ce qui a été saisi n'est perdu. | Attendent leur dernière correction. | **Allumer ensemble**, avec `c4/fix-start-wiederholt-1223` |
| `planspiel:fassung_geste_1223` | Un choix fait dans la ville se fait vraiment dans l'app. | Attendait une décision. | **Allumer** (décidé à 13:20) |
| `planspiel:fassung_einstellen_1223` | Un réglage changé dans la ville change vraiment l'app. | Attendait une décision. | **Allumer** (décidé à 13:20) |
| `planspiel:fassung_stopp_1223` | Le bouton Stopp de la ville arrête vraiment les automates. | Attend des migrations du serveur. | **Allumer** après elles (décidé à 13:20) |

## 2. À laisser éteintes

| Clé | Ce que ça changerait | Pourquoi laisser |
|---|---|---|
| `planung:vertrag_kontingent_sperre_1119` | Interdirait de planifier quelqu'un au-delà de 15 % de plus que son contrat. | Décidé : on avertit, on ne bloque pas. |
| `planspiel:plan_konzept_1222`, avec `planspiel:zugang_1222` | De nouveaux bâtiments et un nouvel accès dans l'ancienne ville. | La nouvelle page du Planspiel les remplace pour la direction. |
| `planspiel:innen_modell_1222`, avec `fix:planspiel_herkunft_1222` et `planspiel:fiche_sechs_gesten_1222` | De nouveaux intérieurs dans l'ancienne ville. | La nouvelle page les montre déjà. |
| `planspiel:wenn_eins_1222`, avec `planspiel:wenn_geld_frisch_1223` et `planspiel:baustelle_weg_1222` | Un seul endroit pour « que se passe-t-il si… » dans l'ancienne ville. | La nouvelle page a sa propre simulation. |
| `planspiel:ville_terrain_namen_1222` | Une plaque de plus sur la carte. | Attend le « VALIDÉ » du Chef sur l'image. |
| `fix:rollen_recht_1219` | Changerait qui peut voir les montants. | Sa fiche déconseille de l'allumer. À décider avec toute la liste des droits. |
| `concept:v2_lesejournal_1222` | Garderait la trace de qui a lu quoi. | L'équipe doit d'abord être informée. |
| `concept:v2_events_factures_1219` | Montrerait les factures et les commandes modifiées dans le jumeau, lecture seule. | Décision du Chef. |
| `fix:ma_suche_ersatz_1218` | Remettrait l'ancienne recherche. | Roue de secours, si la nouvelle tombe. |
| `v2:outbox_idb` | Une autre façon de garder les saisies sur le téléphone. Rien à voir à l'écran. | Attend un essai sur de vrais iPhone. |
| `gf:profil_v2` | Un autre menu pour la direction. | Verrouillée. |
| `rechte:gesundheit_lesen_katalog_1122` | Un droit sur les données de santé, sans effet aujourd'hui. | Verrouillée. |
| `zeit:zf_mineurs` | Un jour de maladie pendant un week-end planifié serait payé ; la pause se saisirait avec les heures. | Verrouillée. |
| `fix:plan_kopie_ursprung_1222`, `lohn:ist_schritte_schreiben_1117` | Rien de plus. | Une autre clé, déjà allumée, fait le même travail. |

## 3. Les 14 que le Chef veut éteintes (22.12. : « laisse les 14 clés éteintes pour l'instant »)

On n'y touche pas et on ne repose pas la question. Source : `../compte2/EXIGENCES-CHEF-1221.md`, ligne 74.

| Clé | Ce que ça changerait |
|---|---|
| `netz:testmodus_1201` | Le moteur calculerait tout, mais ne ferait plus rien pour de vrai. |
| `verlauf:kv`, `notifications:kv` | Remettraient l'ancien rangement du journal et des avis. |
| `tagesbericht:datenschutz` | Afficherait la note sur la protection des données ; son texte manque encore. |
| `tagesbericht:aufbewahrung_loeschen` | Effacerait seul les vieux Tagesberichte. |
| `autopilot:geld_1214` | L'autopilote proposerait des écritures d'argent. |
| `planung:arbzg_streng`, `josan.arbzg_tor` | Bloqueraient la planification selon la loi sur le temps de travail. |
| `ln_ma_digital` | Le Mitarbeiter pourrait marquer lui-même un LN « digital erfasst » dans son plan. |
| `ui:responsive_gesamt` | Changerait la mise en page de toute l'app. |
| `hotfix:entlasten_1215` | Remettrait la page d'accueil que le Chef a refusée. |
| `plan:treffpunkt_nur_uk_kraft` | Retirerait à l'Einsatzleitung le droit de changer le Treffpunkt. |
| `planung:woche_archivieren` | Archiverait les semaines passées. |
| `netz:qe_saisie_1202` | Un bouton qui crée d'un clic cinq fiches d'organisation ; sa fiche dit « ne jamais allumer ». |
