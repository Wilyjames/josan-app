EN COURS · Droits du direct (Teil `rechte`, migration de lecture des droits, essais des 15 profils) · c2/direkt-rechte-1223

# À lire par toute fenêtre qui remplace un `DB.query` : les portes qui existent (mesuré, 15 profils, banc, clés de CLES-CONTROLE-H94)

**1. `K.alle` échoue pour TOUT LE MONDE, direction comprise**, sur les tables sans droit de lecture pour un compte connecté. Il faut la fonction serveur :

| Table lue par le script | Porte | Qui la lit |
|---|---|---|
| zwilling_auftraege | `zwilling_auftraege_lesen(p text[])` | tout le bureau (chacun les siens) |
| zwilling_kette_woche | `zwilling_kette_woche_lesen()`, `zwilling_kette_woche_spanne(n)` | tout le bureau |
| zwilling_prognose_woche | `zwilling_lernen_lesen()` | tout le bureau |
| zwilling_selbststaendigkeit | `zwilling_selbststaendigkeit_lesen()` | tout le bureau |
| zwilling_regler_verlauf | `zwilling_regler_lesen()` (bureau), `zwilling_dossier_lesen()` (direction) | voir à gauche |
| zwilling_fakten | `zwilling_fakten_lesen()` | tout le bureau (chacun les siens) |
| zwilling_autonomie | `zwilling_autonomie_lesen()`, `zwilling_autonomie_einheitlich()` | tout le bureau |
| netz_steuerung_versionen | `netz_steuerung_versionen()` | direction seule |
| netz_motor_vorgaenge, _aktionen, _uhr, _einstellungen | `netz_motor_lesen()`, `netz_leitung_lesen()`, `netz_automatik_heute()`, `netz_messung(n)` | direction seule |
| zwilling_autopilot_uhr, zwilling_autonomie_messung, netz_motor_stufen | **aucune porte trouvée** : dire « nicht gelesen », ou une migration | personne |

Lisibles directement : event_log, unterkunft_entscheidungen, app_config, plan_wochen.

**2. Une table refusée par la RLS ne donne PAS d'erreur : elle rend zéro ligne.** Sans contrôle, la page dirait « 0 » :

| Table | Rend 0 ligne sans le dire à |
|---|---|
| ist_zeiten | kraftstoff, fuhrpark, material, projektmanager, unterkunft, fahrgemeinschaft |
| event_log | tous sauf direction, teamleiter, qm |
| kraftstoff_wochen | einsatzleiter, fuhrpark, material, projektmanager, unterkunft, fahrgemeinschaft |
| dispo_profile, papierkorb | tous sauf la direction |
| antraege_kv_eintraege | tous sauf la direction ; lohn en voit une partie |

Le Teil `rechte` (en route) livrera `RECHTE` : pour chaque table et chaque clé, `offen`, `teil` (une partie), `zu` (rien), `leer` (vraiment vide).
Dans ton Teil : `braucht: ['RECHTE']`, et une valeur dont la source est `zu` est « für dein Profil nicht sichtbar », jamais 0.
