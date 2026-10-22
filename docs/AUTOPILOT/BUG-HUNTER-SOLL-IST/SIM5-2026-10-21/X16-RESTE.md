# X16 — clefs tt() encore manquantes dans une des cinq langues traduites

Mesure statique du 2026-10-22T14:54:12.901Z, script `scripts/sim5/_x16-couverture-i18n.mjs` (lecture seule, aucun compte, aucune correction).

**Portee** : les sept proprietaires effectivement cites par un ecart X16 dans `ROUTAGE.jsonl` (32 lignes `ABW-X16-LANG-*`) — O1, O3, O4, O5, O6, O7, O8. **O2 n'y figure jamais** (fichiers de logique pure, sans JSX ni `tt()`) et n'est donc pas releve ici.

**Ce que le banc officiel `src/__tests__/i18n.coverage.test.js` couvre deja** : tous les `tt()` des fichiers `.jsx` de `src/` — VERT au 22.10 (10/10 tests rejoues avant cette passe, avec les quatre autres bancs i18n : `i18n.doublons`, `i18n.logik`, `i18n.material-antraege`, `i18n-tardif-les-841-ko-ne-partent-plus-au-demarrage` — 38/38 tests verts au total). **Ce que ce script ajoute** : les `tt()` ecrits dans des fichiers `.js` (logic.js, repository.js, etc.), que le banc officiel ne parcourt pas (son `fichiersJsx()` ne lit que `.jsx`).

Fichiers source scannes au total : 836 (dont 342 hors des huit perimetres O1-O8, voir plus bas). Clefs `tt()` distinctes verifiees dans les sept perimetres X16 : 8207. **Clefs manquantes dans au moins une langue (O1-O8) : 0.**

**Suite du 22.10 15h11 (coordinateur cloud)** : meme verification etendue aux 342 fichiers HORS des huit perimetres (10 `.jsx` + 332 `.js`, repartis sur 163 regroupements de module — les deux premiers segments du chemin sous `src/`). Clefs `tt()` distinctes verifiees hors perimetre : 380. **Clefs manquantes dans au moins une langue (hors perimetre) : 0.**

**TOTAL GENERAL (O1-O8 + hors perimetre) : 8587 clefs tt() verifiees sur 836 fichiers, 0 manquante(s).**

## O1

Fichiers lus : 8 `.jsx` + 6 `.js` ; 1699 clef(s) `tt()` distincte(s) trouvee(s).

**Aucune clef manquante relevee.**

## O3

Fichiers lus : 30 `.jsx` + 47 `.js` ; 939 clef(s) `tt()` distincte(s) trouvee(s).

**Aucune clef manquante relevee.**

## O4

Fichiers lus : 25 `.jsx` + 77 `.js` ; 1406 clef(s) `tt()` distincte(s) trouvee(s).

**Aucune clef manquante relevee.**

## O5

Fichiers lus : 28 `.jsx` + 49 `.js` ; 1479 clef(s) `tt()` distincte(s) trouvee(s).

**Aucune clef manquante relevee.**

## O6

Fichiers lus : 45 `.jsx` + 46 `.js` ; 1693 clef(s) `tt()` distincte(s) trouvee(s).

**Aucune clef manquante relevee.**

## O7

Fichiers lus : 47 `.jsx` + 54 `.js` ; 798 clef(s) `tt()` distincte(s) trouvee(s).

**Aucune clef manquante relevee.**

## O8

Fichiers lus : 24 `.jsx` + 8 `.js` ; 193 clef(s) `tt()` distincte(s) trouvee(s).

**Aucune clef manquante relevee.**

## Hors des huit périmètres O1-O8

342 fichiers (10 `.jsx` + 332 `.js`), 163 regroupements de module (`src/lib/*` en grande majorite — dont beaucoup de « voisins » d'O2 jamais nommes un par un dans PERIMETRES-SIM5.md, plus `src/modules/gemeinsam`, `src/modules/diagnose`, `src/modules/tutorial`, `src/data/*` hors des deux fichiers cites, `src/i18n.js`/`src/i18n.auto.js` eux-memes).

**Aucune clef manquante relevee, dans aucun des modules hors perimetre.**

Consequence directe : rien a router vers une ligne de mesure pour CETTE sous-question precise de X16 (clef tt() sans traduction) — il n'existe aucune instance a l'ecran a demander a qui que ce soit. Le tableau de reference ci-dessous reste utile pour la PROCHAINE fois qu'un ecart de ce type apparaitrait ici (ou pour les autres sous-questions de X16 — depassement 375 px, troncature — qui, elles, restent ouvertes et deja routees au fil de `ROUTAGE.jsonl`).

## Reference — quelle ligne SIM5 peut relever un module à l'écran

X16 ne se ferme qu'à l'écran (mesure réelle sous un compte), jamais par ce script seul. Pour un module HORS des huit périmètres O1-O8, aucun correcteur n'est nommé — mais une mesure peut encore s'y faire si une des cinq lignes S1-S5 ouvre un compte dont un écran charge ce module. Table de référence (PERIMETRES-SIM5.md) :

| Ligne | Branche | Ses comptes | Ce qu'elle mesure |
|---|---|---|---|
| S1 | `sim5/kampagne` | p-rolle-master, chefin, teamleiter, einsatzleiter, verwaltung, p-sim5-m01..m05 | les 144 etapes des 29 chapitres ; SEULE ligne a ouvrir un compte salarie (X16 volet salarie lui revient explicitement) |
| S2 | `sim5/mesure-s2` | p-rolle-lohn, lnb, qm | contre-epreuve independante des ecarts des autres lignes |
| S3 | `sim5/mesure-s3` | p-rolle-projektmanager, statistiker, kraftstoff | les 80 controles profil x salarie ; X01/X02/X03 |
| S4 | `sim5/mesure-s4` | p-rolle-fuhrpark, material | les 56 oracles numeriques ; X17/X19/X04 |
| S5 | `sim5/mesure-s5` | p-rolle-unterkunft, fahrgemeinschaft | X16 langues et 375 px (sur SES DEUX comptes), X12/X14/X18/X15, chapitre 29 |

**Un module de `src/lib/*` (la grande majorité du hors-périmètre) n'appartient à AUCUNE ligne de mesure en particulier** : ce sont des utilitaires partagés, importés par des écrans de plusieurs comptes à la fois (ex. `lib/dokument` est lu par la Verwaltung — S1 — ET par chaque salarié — aussi S1 — mais potentiellement par d'autres écrans selon le fichier). Router un module partagé vers UNE seule ligne forcerait une fausse précision. **Avec zéro manque relevé cette passe, la question ne se pose pas concrètement** : si un manque apparaissait un jour dans un de ces fichiers, la bonne marche serait de lire QUEL écran l'importe réellement (`grep -rl` sur le nom du module depuis les composants d'écran) avant de router, plutôt que de router par dossier seul.

## Note de methode

Memes exclusions que le banc officiel (`TERMES_INTERNATIONAUX` — noms de maison, sigles, unites deja juges non traduisibles). Un fichier hors des huit perimetres nommes (ex. `src/data/repositories/*` autres que les deux cites, `src/i18n*.js` lui-meme, `src/App.jsx` racine s'il existe) n'est rattache a AUCUN proprietaire nomme par PERIMETRES-SIM5.md — regroupe par MODULE (section « Hors des huit perimetres » ci-dessus) plutot que par ligne de correction, puisqu'aucune n'est designee pour lui.

**⚠ Ce que ce script NE mesure PAS** : il ne verifie que les clefs DEJA passees a `tt("...")`. Les textes ecrits en dur, JAMAIS passes par `tt()`, sont une famille de defaut DIFFERENTE et DEJA TRACEE ailleurs — ex. `ROUTAGE.jsonl` (`ABW-X16-LANG-01/04/07/10/13` etc.), ou `src/modules/datencenter/logic.js` porte `AUTO_NAME.anfrage` (« Anhang Anfrage ») en constante brute, jamais passee a `tt()`. Verifie sur cette passe (grep cible) : **aucun `tt()` n'existe dans `logic.js`** (0 occurrence), donc ce fichier precis ne pouvait de toute facon pas apparaitre dans les tableaux ci-dessus — sa dette reste entierement dans `ROUTAGE.jsonl`, pas ici. Un recensement des textes hors `tt()` demanderait un script distinct (et un risque de faux positifs plus eleve : texte technique, log, nom de variable).

