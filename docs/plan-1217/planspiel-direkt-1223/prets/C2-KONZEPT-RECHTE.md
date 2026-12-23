PRÊT · Teil `rechte`, `direkt/rechte.js`, migration 20261222152000 · c2/direkt-rechte-1223 @ 30b19304cbb16a8eee893fc4bf3d97b1ee61ec18 · égalité : sans script d'origine ; 15 profils × 9 tables et 4 clés comparés ligne à ligne à la RLS, 29 tests UTC et Berlin · 95 à 250 ms
EN COURS · rejouer les 15 profils à mesure que les Teile arrivent (`node scripts/planspiel-direkt-1223/profile.mjs --karte <CLES>`)

**Pour COORD2.** Migration à poser avec le direct : quatre fonctions de lecture, aucune table, aucune donnée, inverse écrite. Sans elle, la page dit « Rechte nicht gelesen », elle ne ment pas.

**Pour l'HÔTE (C2-VITESSE).** Appeler `laufenMitRechten(K, teile, opt)` de `direkt/rechte.js` à la place de `laufen` : même résultat, plus `rechte`.
`darfOeffnen(profil, { alle })` : direction seule, puis les 13 autres quand `alle` est vrai, jamais un Mitarbeiter. `darfAbgelegte(profil)` : la dernière lecture gardée est celle de la direction, elle ne va à personne d'autre.

**Pour la PAGE (C2-PLAN-DESIGN).** `rechte.saetze` : les phrases prêtes. Par Teil dans `bericht` : `zustand` `verborgen` (« für dein Profil nicht sichtbar »), `aus`, `fehler` (« nicht gelesen ») et `text` ; `nichtSichtbar` et `nurTeil` quand un Teil a calculé sans une source.

# Défaut trouvé, pour C2-PLAN-QUELLEN : le Teil `quellen` ÉCRIT à chaque passage (règle 4)
Mesuré en base, sous les 15 profils : `zwilling_mein_zwilling_spiegeln` et `zwilling_vorwarnung_melden` ouvrent une écriture à chaque fois ; chez 11 profils aussi `zwilling_messung_lesen` ; chez la direction `netz_eskalation_lesen` et `netz_zwilling_verlauf`.
`zwilling_vorwarnung_melden` écrit dans `zwilling_fakten`. En direct, chaque passage pourrait donc réveiller le suivant. À couper dans la lecture du direct (`leitstand/laden.js` l. 49, `tagesbericht/repository.js` l. 364). Rien changé de mon côté.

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

Le Teil `rechte` livre `RECHTE` : pour chaque table et chaque clé, `offen`, `teil` (une partie), `zu` (rien), `leer` (vraiment vide).
Dans ton Teil : `braucht: ['RECHTE']`, et une valeur dont la source est `zu` est « für dein Profil nicht sichtbar », jamais 0 : `zahl(K.RECHTE, ['ist_zeiten'], valeur)`. Un Teil qui lit d'autres clés de app_state les nomme : `schluessel: ['state:…']`.
