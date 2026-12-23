# Compte 4 · les bancs toujours rouges (A5-MITTEILUNGEN, 23.12.2026)

Branche `c4/bancs-rouges-1223`, sur la tête 0c26a5d4d41 de `c4/h98-konto-1223`. Aucune clé, aucune migration, rien de posé.
« Après » : la version d'après (`c4/next-tout-1223` @ da11e8cd4cf, bancs lus, pas rejoués).

| Banc | Cause | Qui avait raison | Réparé | Après |
|---|---|---|---|---|
| `n91-euro-in-den-texten` | la phrase du Standardwert écrivait « € » à la main (359d3961dff) | **défaut de l'app** | 2c9b9f23614 | encore rouge |
| `n447-ein-supabase-konstrukteur` | `.catch` accroché à `rpc(…)` dans l'Autopilot ; ici c'est une fonction du fichier, l'app marchait | fausse alerte ; ligne de l'app réécrite, même effet, banc intact ; même ligne que 118b4612b7c | 2c9b9f23614 | déjà réparé |
| `pont-projekte` (et `stufe-v1`) | la fin de « Projekt aufsetzen » a changé (935d8598485) et personne ne l'annonçait | **défaut de l'app** ; même code que 948ef09d7a3 | ad063908098, 4b2e41177bd | déjà réparé |
| `francais-sichtbar` | trois textes de diagnostic encore en français (263a294be91, 7005cc8231c) ; « zieht heute aus » avait été corrigé dans le fichier généré, pas à la source | **défaut de l'app** ; allemand à la source et dans le registre | c968213a02f | encore rouge |
| `chiffres-lage-1215` (4), `k713-1215` (1) | tailles px écrites en rem (f991cd1fe5b) | banc dépassé | 6a933ac5b0f | déjà réparé |
| `hotfix-zahlen-1215` (6), `koharenz-1215` (1), `keine-quelle-1221` (1) | LAGE KLAR (d898b1f2907) ; paires fermées, l'empreinte d'origine reste | banc dépassé | 6a933ac5b0f, 4b2e41177bd | déjà réparé |
| `t34-app-branchement`, `schirme-nach-abbildung` | la Lage en deux morceaux (80909030e0e) : l'ancre se choisit entre deux mots | banc dépassé | 6a933ac5b0f, 4b2e41177bd | encore rouge |
| `ma-karten-1222`, `titel-normal-ma-1222` | retour de « Mein digitaler Zwilling » dans MaKopfTor (f22dbf46ff9, fc6e877d2fd, 624f0cf1932) ; liste fermée | banc dépassé | 5ac2f1e8584 | encore rouge |
| `ma-telefon-netz-zurueck-1223` | WartetAufNetz compare avec ce qui est à l'écran (19a84b5f7ca) | banc dépassé | 5ac2f1e8584 | déjà réparé, autre écriture : garder la leur |
| `agenten-fix-a9-ronde8` | noms pour le lecteur d'écran ; les deux boutons sont vérifiés | banc dépassé | 2c5701af743 | déjà réparé |
| `agenten-konf2-s37`, `agenten-szenario-doppelrolle` | `droleListEigen` (7ce792859cb, clé éteinte) | banc dépassé | 2c5701af743 | s37 encore rouge, doppelrolle réparé |
| `agenten-zeit-monatsgrenze` | budget au Standardwert (359d3961dff, clé éteinte) | banc dépassé | 2c5701af743 | encore rouge |
| `rueckkehr-1219` | un autre fichier porte le même nom ; MeinZwillingNeu n'importe PAS le moteur ; le banc lit maintenant le chemin | banc dépassé, plus strict | 2c5701af743 | encore rouge |
| `audit-schirm-rendu` | UrlaubVoraus et HauptZahl sont déclarés sur cette tête ; « Plan senden » se peint sans données (74ba056fd8e) | banc dépassé | 4b2e41177bd | déjà déclarés |
| `sim5-t5` | le banc se bloquait lui-même | banc ; e7f7a626380 gardé, le mien retiré | e7f7a626380 | à réunir |
| `ablaeufe-v2-1216`, `referenzen20`, `rundgang-recette-1221`, `luecken-v8` | numéros de ligne déplacés ; refaits par leurs générateurs | fichiers générés | 3ab48fe6bd9 | à refaire après la réunion |
| `kern-seite` (42 clés) | vert sur cette tête | rien à faire | | rouge là-bas seulement, si encore |
| `test-25-stellen` D1 à 390 | 18 sur 18 à 390 et à 1440 sur la page de l'app (a2f8e94d), données inventées | rien à réparer | | rouge vu sur une page plus ancienne |

À savoir : dans « Projekt aufsetzen », chaque bouton (Art, Vertragspriorität) s'enregistre seul. Avec la clé du pont allumée, la fin est donc annoncée à chaque appui. C'est le choix de 948ef09d7a3, repris tel quel.

Preuve : 374 fichiers de bancs voisins ensemble, 3 829 verts, 2 rouges (ceux d'en bas), 1 sauté. Le dépôt entier n'a pas été rejoué.

## `hint-err-warn-paie` (2) : cause et preuve, laissé rouge, à relire par A6
- La garde veut une seule ligne changée dans `AbwesenheitenView.jsx` depuis c7234f4d4a. Il y en a six, par trois commits : 22b513686c1 et d152033adde (« nicht gelesen » au lieu d'un faux 0 : l'import et trois affichages), eb1ef0a47ab (relire aussi la Vertretung après une décision : deux lignes).
- Le second rouge vient des mêmes trois commits : la garde compte tous leurs fichiers comme « le lot paie ».
- Preuve : ces trois commits touchent soixante fichiers de `src` hors bancs, aucun fichier de calcul. Dans la paie : BueroPersonal, LohnBereich, PruefassistentPanel, LohnkostenAblage, seulement ce qui s'affiche quand une lecture est tombée (« — », « nicht gelesen »). Les quatre autres écrans gardés : trois sans changement ; ZuschlagSaetze, une ligne de typographie déjà nommée (455be54904d).
- La version d'après nomme déjà quatre commits (118b4612b7c). Il y manque **d152033adde** : à ajouter quand cette tête y arrive, sinon la garde redevient rouge.
