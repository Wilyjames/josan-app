# Planspiel 1215 — écarts entre le concept et le code (maquette V1, 15.12.2026)

Listes extraites par `scripts/planspiel-1215/extraire.mjs` (lecture seule). Chiffres de la Kette calculés par `stundenKette.js#ketteSumme` sur un monde inventé fixe (`scripts/planspiel-1215/zahlen.mjs`).

| Élément | Concept | Code | Source |
|---|---|---|---|
| Katalog | 1535 | 1535 ✓ | docs/ZWILLING-1213/KATALOG-1213.json (seed 20261213030000) |
| Abläufe | 53 | 53 ✓ | src/lib/zwilling/katalogModelle-1204.gen.json |
| Fonctions | 17 | 17 ✓ (2 sans profil : projekt_altlasten_steuer, ausschreibung_qm) | idem, `funktionen` |
| Signaux | 46 | 46 ✓ (+ 8 démarreurs) | src/lib/zwilling/netzKern.gen.json |
| Profils | 15 | 15 ✓ | src/lib/roles.js#DROLE_LABEL |
| **Modules** | **73** | **72** | src/modules/zwillingRegler/etape5/modulKarte.js#MODUL_KARTE (vues) ; le catalogue compte 77 valeurs `m` distinctes, le concept 13.12 dit « 82 modules ». À trancher : quelle liste fait foi. |
| Ketten | 10 | 10 ✓ | src/lib/ketten/repository.js#KETTEN_DEFINITIONEN |
| **Schalter** | **1017** | **1019** (958 avec fiche) | src/modules/zwillingRegler/messung/schalterManifest.json |
| Rattachement Ablauf → maillon (§5) | 53 | les 53 du code y sont, aucun en trop ni en moins | — |

Autres points :
- Correction 11 : le commit 64a8574af4 de la base dit « EN COURS — non livré ». La maquette l'affiche « in Arbeit ».
- Les modèles d'Ablauf n'ont pas de titre (ids seulement, sans umlaut : « Wochenplan bestaetigung »). Il faudra un libellé allemand.
- Le lundi matin (ch. 16) : non programmés aujourd'hui → LN incomplet dans l'impact, classement des 3 options par effet, carte unique, mise à jour d'une seule main, retour au vert immédiat. Ces points sont à vérifier encore contre le code avant le branchement.
- Raccordements : 1 (ein_zustand, pas fini), 4 et 5 sont en pointillé ; 2, 3, 6 et 7 ont leur clé. L'état AN en prod n'a pas été lu.
- Les valeurs d'or de l'agent « Zahlen » (`reprise/z-1215`) ne sont pas encore poussées. La colonne « simuliert » et les comptes de Plan C sont donc des exemples marqués « erfunden ».
