# Einsatzleitung / Dispo — axe L (lenteur mesurée)

<!-- TABLEAUX:début (écrit par scripts/profils-1111/dispo-l-tableau.mjs — ne pas éditer à la main) -->

## Relevé « avant-train30 »

Tête mesurée : `2a8b95bc09` · 5 passages · médiane / pire · ms sauf mention · requêtes étrangères : 0.

### Démarrage et connexion

| mesure | 1440x900 |
|---|---:|
| FROID : navigation → formulaire de connexion | 330 / 425 |
| FROID : first-contentful-paint | 128 / 192 |
| JS + CSS avant le formulaire, brut / gzip (Ko) | 7656 / 2096 (12 fichiers) |
| connexion → menu debout | 996 / 1088 |
| connexion → calme (dernière requête finie) | 1785 / 2034 |
| JS + CSS de plus à la connexion, brut / gzip (Ko) | 1381 / 406 |
| requêtes à la connexion (nombre) | 31 / 33 |
| poids des réponses (Ko) | 8400.8 / 8400.8 |
| requêtes en double | 2 / 2 |
| vagues (requêtes en cascade) | 19 / 21 |
| commits React | 17 / 19 |
| tâches longues : la plus longue | 89 / 135 |
| tâches longues : somme | 447 / 612 |
| CHAUD : rechargement → menu (cache HTTP plein) | 766 / 910 |
| CHAUD : rechargement → calme | 1237 / 1382 |
| CHAUD : requêtes / Ko / doubles | 28 / 30 · 376.3 / 376.3 · 1 / 1 |

### Écrans (clic dans le menu → écran utilisable)

froid = 1re ouverture de la session (le chunk vient du réseau) · chaud = 2e ouverture. Colonnes ms : médiane / pire.

| écran | 1440x900 froid | 1440x900 chaud | req froid (n · Ko · doubles · vagues) | commits froid | tâche longue max froid (1440) | chunk brut / gzip Ko |
|---|---:|---:|---|---:|---|---:|
| Assistenz | 67 / 125 | 18 / 38 | 0 · 0 · 0 · 0 | 2 | 0 | 0 / 0 |
| Josan-Assistent | 337 / 342 | 43 / 51 | 0 · 0 · 0 · 0 | 5 | 0 | 304 / 70 |
| Koordination | 317 / 336 | 24 / 28 | 1 · 0 · 0 · 1 | 7 | 0 | 51 / 13 |
| Cockpit | 109 / 142 | 142 / 318 | 3 · 1.3 · 0 · 2 | 5 | 0 | 0 / 0 |
| Controlling | 130 / 135 | 9 / 13 | 2 · 0 · 0 · 2 | 3 | 0 | 350 / 108 |
| Disposition | 412 / 453 | 53 / 62 | 4 · 1.4 · 0 · 2 | 10 | 0 | 52 / 15 |
| Wochen-Übersicht | 31 / 34 | 20 / 30 | 0 · 0 · 0 · 0 | 3 | 0 | 0 / 0 |
| Wochenbilanz | 22 / 28 | 16 / 19 | 2 · 0 · 0 · 2 | 5 | 0 | 0 / 0 |
| Baustellen-Postfach | 46 / 51 | 36 / 57 | 1 · 0 · 0 · 1 | 4 | 52 | 0 / 0 |
| Datencenter | 352 / 378 | 23 / 28 | 3 · 3 · 0 · 2 | 7 | 0 | 100 / 28 |
| Notation & Stellungnahme | 304 / 304 | 17 / 22 | 0 · 0 · 0 · 0 | 4 | 0 | 29 / 7 |
| Material | 53 / 76 | 21 / 29 | 2 · 0 · 0 · 2 | 6 | 0 | 31 / 9 |
| Material-QR | 305 / 306 | 23 / 27 | 0 · 0 · 0 · 0 | 7 | 0 | 112 / 30 |
| Kommunikation | 39 / 41 | 24 / 28 | 0 · 0 · 0 · 0 | 3 | 0 | 0 / 0 |
| WhatsApp | 169 / 187 | 170 / 190 | 0 · 0 · 0 · 0 | 3 | 56 | 0 / 0 |
| Bestätigungen | 19 / 25 | 22 / 25 | 0 · 0 · 0 · 0 | 4 | 0 | 0 / 0 |
| Durchführung | 484 / 486 | 25 / 31 | 2 · 0.1 · 0 · 2 | 8 | 139 | 0 / 0 |
| Anträge | 595 / 765 | 250 / 270 | 5 · 1.2 · 0 · 4 | 10 | 229 | 20 / 6 |
| Abwesenheiten | 304 / 306 | 19 / 21 | 0 · 0 · 0 · 0 | 5 | 0 | 17 / 6 |
| Meine Aufgaben | 322 / 344 | 29 / 32 | 2 · 0 · 1 · 2 | 6 | 0 | 17 / 5 |
| Unterkunft | 354 / 361 | 43 / 48 | 2 · 0 · 0 · 2 | 9 | 0 | 154 / 39 |
| Fahrgemeinschaften | 333 / 335 | 25 / 29 | 2 · 0.1 · 0 · 2 | 6 | 0 | 65 / 17 |
| Fuhrpark | 305 / 306 | 15 / 20 | 0 · 0 · 0 · 0 | 5 | 0 | 102 / 25 |
| Auto ↔ Mitarbeiter | 16 / 20 | 14 / 16 | 0 · 0 · 0 · 0 | 3 | 0 | 0 / 0 |
| Übergabe-Protokolle | 12 / 17 | 12 / 12 | 0 · 0 · 0 · 0 | 4 | 0 | 0 / 0 |
| Fahrzeugpostfach | 11 / 16 | 11 / 12 | 0 · 0 · 0 · 0 | 3 | 0 | 0 / 0 |
| Führerscheine | 12 / 19 | 13 / 23 | 0 · 0 · 0 · 0 | 6 | 0 | 0 / 0 |
| ADAC | 15 / 19 | 11 / 12 | 0 · 0 · 0 · 0 | 3 | 0 | 0 / 0 |
| TÜV & Wartung | 15 / 18 | 11 / 16 | 0 · 0 · 0 · 0 | 3 | 0 | 0 / 0 |
| Ereignisse | 16 / 24 | 15 / 17 | 0 · 0 · 0 · 0 | 4 | 0 | 0 / 0 |
| Fahrten je Fahrzeug | 21 / 26 | 23 / 26 | 1 · 0.1 · 0 · 1 | 3 | 0 | 0 / 0 |
| Verwaltung & System | 136 / 256 | 21 / 71 | 2 · 0.1 · 0 · 2 | 5 | 72 | 22 / 7 |
| Qualitätsmanagement | 306 / 314 | 10 / 10 | 2 · 0 · 0 · 2 | 4 | 0 | 25 / 6 |
| Protokoll & Archiv | 305 / 307 | 5 / 12 | 2 · 0 · 0 · 2 | 4 | 0 | 0 / 0 |
| Mein Konto | 27 / 54 | 22 / 25 | 1 · 0 · 0 · 1 | 2 | 0 | 0 / 0 |

### Serveur derrière l'écran (PGlite du banc)

Tête : `2a8b95bc09` · 102 requêtes HTTP, 101 requêtes SQL captées, 26 formes.

| lecture REST (forme) | fois | octets max | index utilisé (parcours séquentiel interdit) | reste séquentiel |
|---|---:|---:|---|---|
| rechte_katalog · filtres:  · tri: "recht" · limit | 1 | 10259 | rechte_katalog_pkey | non |
| role_permissions · filtres:  · tri: "rolle", "permission" · limit | 2 | 61492 | role_permissions_pkey | non |
| profiles · filtres: id.eq | 1 | 137 | profiles_pkey | non |
| app_state · filtres: key.in | 17 | 94067 | app_state_key_prefix_idx | non |
| plan_wochen · filtres: kopf.not, deleted_at.is · tri: "monday" | 1 | 1526 | plan_wochen_monday_idx | non |
| app_config · filtres: key.in | 1 | 406 | app_config_pkey | non |
| app_state · filtres: key.eq | 22 | 8325758 | app_state_key_prefix_idx | non |
| app_state · filtres: key.eq, value.not | 5 | 56 | app_state_key_prefix_idx | non |
| app_state · filtres: key.eq, version.neq | 1 | 2 | app_state_key_prefix_idx | non |

| RPC | appels | lecture ? | médiane ms | pire ms | octets max |
|---|---:|---|---:|---:|---:|
| plan_wochen_lesen | 1 | oui (rejouée 5×) | 199.8 | 271.5 | 71834 |
| dokument_setzen | 4 | écrit (ms captées) | 208 | 215.4 | – |
| dokumente_offene_pflicht_zaehlen | 2 | oui (rejouée 5×) | 79.1 | 92.8 | 65 |
| dokumente_koepfe_stand_seit | 1 | écrit (ms captées) | 50.3 | 50.3 | – |
| ma_status_lesen | 1 | oui (rejouée 5×) | 1.9 | 16.4 | 10 |
| app_state_eigen_viele_lesen | 12 | oui (rejouée 5×) | 8.2 | 14.2 | 2751 |
| dokumente_kopf_stand_fiche | 4 | écrit (ms captées) | 6 | 9.2 | – |
| dispo_gruppe_seit_lesen | 1 | oui (rejouée 5×) | 4.5 | 6.4 | 1959 |
| verlauf_anhaengen | 7 | écrit (ms captées) | 2.8 | 6.4 | – |
| kv_tabellen_lesen | 2 | oui (rejouée 5×) | 4.4 | 5.3 | 191 |
| app_state_eigen_lesen | 7 | oui (rejouée 5×) | 3.2 | 4.5 | 12 |
| push_abdeckung | 1 | écrit (ms captées) | 4.2 | 4.2 | – |
| app_state_schreibbar | 1 | écrit (ms captées) | 3.9 | 3.9 | – |
| app_state_praefix_lesen | 1 | oui (rejouée 5×) | 1.8 | 2.2 | 2 |
| push_kette_bereit | 1 | oui (rejouée 5×) | 1.7 | 1.9 | 156 |

select * : aucun · même SQL ≥ 3 fois dans un geste : 10× (connexion), 10× (connexion), 7× (connexion), 7× (connexion), 4× (connexion), 4× (connexion), 4× (connexion), 3× (connexion).

<!-- TABLEAUX:fin -->
