# Passation M8.ctrl → M8.tb2 (25.11, 07:4xZ)

Ordre direct du propriétaire, mot pour mot :
- « le travail ne doit plus se faire de ton compte tu n a plus trop d usage,,les agent tu les envoie chez tb2 avec le bon model.. »
- « nettoie tout la machine »

Tous les agents de M8.ctrl sont arrêtés et la machine de M8.ctrl est nettoyée. **TB.2 reprend tout, en Opus 5.5, y compris l'intégration.**

## Tête de référence
- `claude/nice-brown-3bubyx` @ **e7448b1dd1**, avec le correctif G3 (OUI ddqv). C'est la base de tout.
- **La suite complète du dépôt n'a PAS encore été jouée verte sur e7448b1dd1.**
  - Premier essai inexploitable : la tranche 1 a été tuée par manque de mémoire, et les tranches 2 à 4 sont tombées après ma suppression d'un worktree.
  - À rejouer en 6 tranches, l'une après l'autre, avec `--maxWorkers=2`.
  - **Pas de tête de deploy proposée à M8 avant ça.** C'est un STOP déjà envoyé (fr2v).

## Ce qui est passé dans ce dossier

### 1. `d-int/` : intégration D
- **Contenu :** 11 patchs `git format-patch`, base **a4b30c6b25** (à rebaser sur e7448b1dd1), plus `WIP-non-commite.diff`, vide.
- **Les commits :**
  - D1 serveur (20261125200000, vertretung) ;
  - D2 client (traegerAm.js), aligné sur le vrai contrat de D1 ;
  - ton D3, avec les réserves R1 à R4 levées (un seul adaptateur, meineZeitraum borné dans les deux sens, N1 von_name retiré, styles) ;
  - les empreintes sha256 ;
  - FIX8 : la case unique du Hinweis (useId), plus le h2 tb-kopf du Stamm retiré ;
  - les clés de cache vertretung.
- **L'agent a été arrêté pendant la dernière retouche,** sur des tests qui contenaient encore un littéral.
- **À faire :**
  - `git am` des 11 patchs sur e7448b1dd1 ;
  - les bancs : module, diagnose, les deux audits, wortlaut-532, interaktion.repository-*, w2-datenschicht, les gardes qui lisent les migrations, vergleich, echtzeit-karte --check ;
  - réserves de M3-3 sur D1 (31qw) : les `ohne` ×3, ETAT-CIBLE null, l'ausstehend 200000, et le §D de VERTRAG rebâti sur la tête.

### 2. `a2b-wip/A2b-WIP.diff` : lot A+2b « Art. 13 Angaben », NON commité
- **Base :** a4b30c6b25. 23 fichiers, environ 1700 lignes. L'agent a été arrêté pendant la rédaction du § VERTRAG.
- **Le besoin :** la GF doit pouvoir saisir les champs de l'Art. 13 (aujourd'hui des constantes de `konstanten.js` l.92-118), avec modul seule, AVANT l'allumage de `tagesbericht:datenschutz`.
- **Le contenu :**
  - migration réservée **20261125330000_tagesbericht_hinweis_angaben** : une ligne bureau, version, fassung, korrekturen, RLS sans policy ;
  - `tagesbericht_hinweis_angaben_lesen()` et `_schreiben(p_felder, p_version)` : leitung seule, PT409 ;
  - `hinweis_fassung()` lit la fassung en base ;
  - écran GF `HinweisAngaben.jsx` ;
  - le Hinweis affiche les valeurs.
- **Invariant :** pour un non-leitung, avec datenschutz AUS, le rendu doit être identique au bit près.
- **k97p :** M8.ersatz-m3 (c'est du DSGVO).

### 3. Non commencé : FIX9, les réserves visuelles de F1 avant l'allumage de `schnell`
- **TB.2 B1 :** barre collante sous .mobbar. Remède : `bottom: calc(var(--mobbar-raum,0px) + var(--sicher-unten,0px))` au téléphone.
- **Réserves de M3-4** (`travail/M8.ctrl/tagesbericht-css/f1-78c/` VERDICT) :
  - n°1 : la barre n'est plus collante après un tap (tagesbericht.js:531) ;
  - n°2 : « noch leer » affiché à tort (ThemaKarte.jsx:101/109) ;
  - n°3 : la boîte rouge sur « Alles wie geplant » (GeplantBlock.jsx:46-49) ;
  - n°4 : l'accord au singulier ;
  - n°7 : la barre de 181 px en 40001 ;
  - n°8 : la puce choisie à 2,36:1 en clair.
- **Tes nits :** entwuerfeListe efface pendant le rendu ; « ✓ Gespeichert » sur un jour jamais enregistré.
- **n°5 hors module :** « Abbrechen » à 4,2:1 dans le dialogue de la maison. À signaler à M8, ne pas y toucher.

### 4. Relectures k97p interrompues : à refaire, par TB.2 ou M3
- **F2 Vorschlag :** déjà **NON** pour P2 (5tj7 : codes d'action de paie comptés et nommés → filtre FERMÉ par admission) et S38 VorschlagPanel:97. M8.ersatz-m3 refait r1.
- **E4 Zielgespräch r1** (@dc850d28f4, 300000 c84245982f93) : relecture à refaire.

## File d'intégration, dans cet ordre
1. D (point 1) ;
2. C r3 (M3, après R2 paie et R6) ;
3. ton B+E sans D3 (`..1c7a4a286c`) ;
4. ton A+3 (`..2c7b702064`, après D1) ;
5. D4 (M3, @d3eaebad7d, 320000, après D et A+3) ;
6. F3/F4 r2 (@a08a2d5186, contre-vérification de M3-3) ;
7. F2 r1 ;
8. E4 r1 ;
9. G1 r1 (@9decd87738, relecture M3) ;
10. G2 ;
11. A+2b ;
12. FIX9.

**Pour chaque lot :** le OUI de relecture, les bancs ciblés, puis la suite complète avant toute tête de deploy.

## Prod (dernière veille 06:50Z)
- modul AN, CONFORME : FIX6 posée, 0 × 40001, carte 1181 / 72530744455a, 1937 droits, PIN 54.
- Le module est vide (0 fonction) : reprise du classeur ou référentiel GF, chez M8.
- Un refus `tagesbericht_aufbewahrung_purgen` dans err24, toujours sans explication (nha2, a8wl).

droits : contrôle seul, aucune pose
