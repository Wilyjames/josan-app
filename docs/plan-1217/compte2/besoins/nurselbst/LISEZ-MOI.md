# C2-PATCH-NURSELBST (lot interne I34, compte 2) — correctif « un compte Mitarbeiter ne voit que lui-même »

> **Proposition pour PLANSPIEL-3, le compte 1 décide.** COORDINATION 2 (19.12, 00:28 Berlin) : le compte 1 a confié les correctifs F52 (M1–M9, P1, L1a, L1b, B1) à PLANSPIEL-3, branche `reprise/planspiel3-sicht-ma-1218`, qui n'est pas encore poussée au 19.12, 00:50. Ce dossier est une proposition prouvée, pas un lot à fusionner tel quel.
>
> `git apply --check`, refait au 19.12, 00:50 :
> - patchs 1 et 2 : ok sur `pose-1218-m` @ `d25b2dccd9` et sur `planspiel3-f43-1218` @ `e862459bef` ;
> - patchs 1, 2 et 3 : ok sur l'ancienne `pose-1218-n-essai` @ `fb80c7f245` ;
> - sur la **nouvelle** `pose-1218-n-essai` @ `de296ca9b4`, qui a reçu planspiel3-f43 et planspiel3-abdeckung, ils ne s'appliquent plus tels quels. Avec `--3way`, il reste des conflits d'en-tête (imports `quellenStand`, `standKw`…) dans antraege, fahrgemeinschaft, fuhrpark, kraftstoff, material, berichte, kern et liste. La logique, elle, ne change pas.
>
> PLANSPIEL-3 peut reprendre la règle (`nurSelbst` par id, appel avant chaque objet et chaque lien) et les bancs de `bancs/`.

Écrit le 19.12.2026. Ce sont des **patchs pour le compte 1**. `src/modules/planspiel1215/**` est une zone interdite au compte 2 : aucun de ces fichiers n'est modifié sur la branche `reprise/c2-patch-nurselbst-1219`, qui ne contient que des docs.

Déjà là (non refait) :
- les preuves des fuites : `SICHT-MA.md` (M1–M9, `reprise/c2-sicht-ma-1219`) et `SICHT-MA-PLANSPIEL.md` (P1, L1a, L1b, B1, `reprise/c2-sicht-ma-planspiel-1219` @ `a6fad1bff8`) ;
- F43 B1–B5 (mitarbeiter.js, baustelle.js, `_schichten.js`, finanzen.js) : c'est le travail de PLANSPIEL-2 et PLANSPIEL-3. Je n'y touche pas.

Ajouté : 3 patchs de code, 1 patch de bancs, la preuve que la sortie bureau reste identique à l'octet, et les journaux des bancs.

Aucun fichier de paie n'a été ouvert. Aucune clé n'est touchée : `planspiel:innen_mitarbeiter_1218` reste **AUS**, et aucun patch ne touche `host/innen.js`.

## Les fichiers

| Fichier | sha256 (16) | Contenu |
|---|---|---|
| `1-nurselbst-m1-m9.patch` | `8a8f301f453d01d6` | L'aide `nurSelbst(profil, selbst)`, plus `ABWESENHEIT_ABLAUF`, ajoutées **en fin** de `lesen/innen/_innen.js`. Elle est appliquée aux 9 lecteurs antraege, wochenplan, unterkunft, verwaltung, kraftstoff, fahrgemeinschaft, qm, fuhrpark et material (M1 à M9). |
| `2-nurselbst-p1-b1.patch` | `1aca9aa917de42a3` | `innen/profil/kern.js` (P1 : option `selbst` dans le contrat, dossiers par `kontext.ma`, Abläufe d'absence → « Abwesenheit ») et `innen/berichte.js` (B1 : option `selbst`). |
| `3-nurselbst-l1-liste.patch` | `ca59bf73b914ce15` | `lesen/liste.js` (L1a : aucun compteur de dossiers hors bureau ; L1b : un compte MA ne voit que ses Baustellen, par `quellen.selbstId`). Pour **pose-n-essai** seulement : le fichier n'existe pas sur la pose m. |
| `4-bancs-sicht-ma.patch` | `5aa3dfd3f7c5f4c3` | `src/__tests__/c2-sicht-ma/sicht-ma-innen.test.js` et `sicht-ma-planspiel.test.js` : `.fails` et « constat » retirés, cas « siens » et « bureau » ajoutés. Les deux fichiers finaux sont aussi dans `bancs/`. |
| `preuve/` | | Les journaux des bancs (3 arbres), l'outil de vidage (`buero-dump*.test.js.txt`) et `empreintes-resume.md`. |

## Ordre d'application et bases (contrôlé par `git apply --check`)

| Base | patch 1 | patch 2 | patch 3 | Bancs (dossier `bancs/`) |
|---|---|---|---|---|
| `origin/reprise/pose-1218-m` @ `d25b2dccd9` | ok | ok | sans objet (pas de liste.js) | `sicht-ma-innen` |
| `origin/reprise/pose-1218-n-essai` @ `fb80c7f245` | ok | ok | ok | les deux |
| `origin/reprise/planspiel2-f43-1218` @ `596332e33f` | ok | ok | sans objet | `sicht-ma-innen` |
| `origin/reprise/planspiel3-f43-1218` @ `e862459bef` (contient PLANSPIEL-2) | ok | ok | sans objet | `sicht-ma-innen` |
| pose-n-essai **fusionnée avec** planspiel3-f43 | ok | ok | ok | les deux, plus `relecture-planspiel` (F43) |

Les branches PLANSPIEL-2 et PLANSPIEL-3 du compte 1 (F43) sont poussées. Mes patchs s'appliquent **sans conflit par-dessus leur tête**, et dans n'importe quel ordre avec elles :
- `nurSelbst` est ajoutée en fin de `_innen.js`, alors que PLANSPIEL-2 ajoute `istAbwesenheitsAblauf` avant `nichtGelesenEintrag` ;
- dans `wochenplan.js`, l'import et la déclaration sont posés loin de la ligne `idVonNameEindeutig` de PLANSPIEL-3.

La seule chose qui gêne la fusion pose-n-essai + planspiel3 est un conflit dans `docs/v2-1216/REGISTRE-LIVRAISON.md` (fichier généré, à régénérer par son script). Il n'a rien à voir avec ces patchs.

Ordre : **1, puis 2, puis 3**. 2 et 3 importent `nurSelbst` de `_innen.js`, qui arrive avec le patch 1. Les bancs se posent après.

```
git apply docs/plan-1217/compte2/besoins/nurselbst/1-nurselbst-m1-m9.patch
git apply docs/plan-1217/compte2/besoins/nurselbst/2-nurselbst-p1-b1.patch
git apply docs/plan-1217/compte2/besoins/nurselbst/3-nurselbst-l1-liste.patch   # pose n seulement
cp docs/plan-1217/compte2/besoins/nurselbst/bancs/*.test.js src/__tests__/c2-sicht-ma/
```

**À faire AVANT** de brancher `selbst` dans `host/innen.js` (aujourd'hui `selbst: null`) et AVANT d'allumer `planspiel:innen_mitarbeiter_1218` ou `planspiel:liste_1218` pour un compte Mitarbeiter.

## La règle (une seule fois, `_innen.js`)

`nurSelbst(profil, selbst)` rend un filtre `(maId) => boolean`, **par id** (deux homonymes ont deux ids) :
- profil `mitarbeiter` avec `selbst` : vrai seulement pour son id ;
- profil `mitarbeiter` sans `selbst` : toujours faux ;
- tout autre profil (les 15 du bureau, et les autres) : toujours vrai. La sortie ne change pas.

`.aktiv` vaut vrai pour le compte MA. Dans ce cas, les compteurs d'équipe ne sortent pas (`personen` et `gesperrt` d'une Schicht, `belegtInKw` d'une maison).

Chaque lecteur appelle le filtre **avant** de pousser l'objet et le lien :

| # | Lecteur | Ce que le compte MA garde |
|---|---|---|
| M1 | antraege.js | Ses Anträge, ou un Schichttausch qui le vise. Les liens vers lui seul. |
| M2 | wochenplan.js | Ses Sperren et ses liens `eingeteilt*`. Les Schichten restent, sans les comptes `personen` et `gesperrt`. |
| M3 | unterkunft.js | Sa Belegung. La maison reste, sans `belegtInKw`. |
| M4 | verwaltung.js | Ses Nachweise. Eintritt et Austritt : aucun objet. |
| M5 | kraftstoff.js | Ses Tankanfragen, ses Belege et les Rückzahlungen de ses Anfragen. Rien du Papierkorb (aucune personne lisible). Les signaux pointent sur ses Anfragen seulement. |
| M6 | fahrgemeinschaft.js | Les Fahrgemeinschaften où il est fahrer ou mitfahrer, avec leurs Probleme. Aucun lien vers un autre. |
| M7 | qm.js | Ses Schulungen et ses Einweisungen. |
| M8 | fuhrpark.js | La flotte (les véhicules), sans lien vers un collègue. Ses Zuordnungen, Fahrzeug-Anfragen et Protokolle seulement. |
| M9 | material.js | Ses Ausgaben, Verluste et Rückgaben. Les pièces qui sont chez un collègue ne sortent pas. |
| P1 | profil/kern.js | Ses dossiers seulement (`kette.kontext.ma === selbst`) : laufend, kommend, erledigt, arbeit. Un Ablauf d'absence y devient « Abwesenheit », sans pas et sans id de modèle (règle de zentrale.js). `selbst` entre dans le contrat de `lesenProfilInnen` et `profilInnenRoh`. |
| B1 | berichte.js | Son Tagesbericht seulement (`profil_id === selbst`). `selbst` entre dans le contrat. |
| L1a | liste.js | Hors bureau : aucun compteur de dossiers, la ligne dit « KW n: nicht gelesen ». Le motif (« Krankmeldung ») et le compteur d'équipe ne sortent plus. |
| L1b | liste.js | Compte MA **avec une identité** (`quellen.selbstId`, sinon `quellen.selbst`) : seulement les Baustellen où il est dans `leute`. La comparaison se fait par id. Le nom ne sert que s'il n'a pas d'homonyme dans `quellen.mitarbeiter`. Les lignes « Ohne Baustellenname » et « keine Schicht » ne sortent pas. |

**Limite connue de L1b, voulue.** Un compte MA **sans** identité garde la liste des Baustellen, sans aucun nom : c'est le cas `wer("mitarbeiter")` du banc voisin `lesen/__tests__/liste.test.js:60`, que je n'ai pas modifié.

BESOIN COMPTE 1 : l'hôte de la liste passe `selbst` et `selbstId` avant d'ouvrir la liste à un compte MA. Mieux : il ne la monte pas pour un MA sans identité.

## Sortie bureau identique à l'octet

Outil : `preuve/buero-dump.test.js.txt`. Il vide toutes les sorties pour chaque profil **sauf** mitarbeiter (15 profils du bureau, `null`, `unbekannt`), avec `selbst` ∈ {null, m1, m2}, deux jours, le monde piégé (homonyme, absence, montants, dossiers d'absence portés par chaque profil), tous les lecteurs patchés, les 16 intérieurs de profil et la liste. Il tourne dans l'arbre d'avant et dans l'arbre d'après, et compare le sha256 de chaque sortie.

| Base | TZ | Sorties | Bureau | Bureau avant = après | Autres différences |
|---|---|---|---|---|---|
| pose-1218-n-essai | UTC | 2 822 | 1 650 | `3f6c715c2fe5e442` = `3f6c715c2fe5e442` | 8 : `liste` en profil `null` ou `unbekannt` (L1a, voulu) |
| pose-1218-n-essai | Europe/Berlin | 2 822 | 1 650 | `3f6c715c2fe5e442` = `3f6c715c2fe5e442` | les mêmes 8 |
| pose-1218-m | Europe/Berlin | 2 754 | 1 620 | `bd823e36ad63d2ca` = `bd823e36ad63d2ca` | **aucune** |

Le détail est dans `preuve/empreintes-resume.md`.

## Bancs

Chaque fichier a été lancé seul, avec `--maxWorkers=1`, en `TZ=UTC` puis en `TZ=Europe/Berlin`. Contrôle `grep -E 'failed|skipped|:: *$'`. Les journaux sont dans `preuve/bancs-*-journal.txt`.

Liste lancée :
- les 23 lecteurs innen (`lesen/innen/__tests__/*`) ;
- `host/__tests__/innen-1218` et `innen-motor-1218` ;
- `innen/ansicht/innen-ansicht` ;
- `lesen/__tests__/liste` et `liste/__tests__/liste-1218` (n) ;
- `sicht-ma-innen` et `sicht-ma-planspiel` ;
- `relecture-planspiel` (F43, arbre n+p3) ;
- `design.klassen-existieren`, `stufe-v1`, `v2/zeit` et `keine-paie`.

| Arbre jetable | Fichiers | UTC | Berlin |
|---|---|---|---|
| pose-1218-m + 1 + 2 + bancs | 30 | 564 passed, **0 rouge** | 564 passed, **0 rouge** |
| pose-1218-n-essai + 1 + 2 + 3 + bancs | 33 | 718 passed, 2 rouges **d'avant** | 718 passed, 2 rouges **d'avant** |
| n-essai ⊕ planspiel3-f43 + 1 + 2 + 3 + bancs | 35 | 729 passed, 2 rouges **d'avant** | 729 passed, 2 rouges **d'avant** |

Fuites fermées : **13 sur 13** (M1–M9, P1, L1a, L1b, B1).
- `sicht-ma-innen` : 32 passed. Avant : 19 passed et 9 expected fail.
- `sicht-ma-planspiel` : 13 passed. Avant : 5 passed et 4 expected fail.

Bancs voisins verts : les lecteurs innen, `liste` (26), `liste-1218` (17), `stufe-v1` (24), `relecture-planspiel` (8) et `keine-paie` (224 sur m, 322 sur n).

**Les 2 rouges d'avant (pose-1218-n-essai, sans aucun patch).** Leur message est identique à l'octet avec et sans patch (comparaison `cmp`). Ils ne viennent pas de ce lot :
1. `src/__tests__/design.klassen-existieren.test.js` : 12 classes `.pl-*` et `.ps-liste*` de `planspiel1215/liste/ListeInhalt.jsx` et `PlanspielListe.jsx` (lot P) ne sont définies nulle part ;
2. `src/modules/v2/zeit/__tests__/zeit.test.js:332` (« AUS = l'app identique ») : `src/hooks/useC2Quellen.js` importe `kanal/chatEreignis.js` et `kanal/einmal.js`.

Ces deux rouges sont à corriger dans la pose n (BESOIN COMPTE 1, hors de ce lot). Sur la pose m, les deux sont verts.

## Build factice

Toutes les `VITE_SUPABASE_*` sont mises à `https://faux.supabase.co`, puis `npx vite build` :
- arbre pose m : **156 assets** ;
- arbre pose n : **160 assets**.

Hôtes présents dans dist : `faux.supabase.co`, plus la chaîne `bank.supabase.co`. Celle-ci est la liste blanche des hôtes de banc écrite dans le code (garde réseau `[127.0.0.1, localhost, …, bank.supabase.co]`), déjà présente avant le patch. **0 hôte réel.**

## BESOIN COMPTE 1

1. **Appliquer 1 et 2** (et 3 sur une pose qui a `liste.js`), puis les bancs, **avant** de brancher `selbst` dans `host/innen.js`, et **avant** d'allumer `planspiel:innen_mitarbeiter_1218` (aujourd'hui AUS) ou `planspiel:liste_1218` pour un compte Mitarbeiter.
2. L'hôte passe `selbst` (l'id du MA) aux lecteurs innen, à `lesenProfilInnen` et à `lesenInnenBerichte` (pour ce dernier, c'est le `profil_id`). Il passe aussi `selbstId` à `lesenListe`.
3. Après PLANSPIEL-2 : `ABWESENHEIT_ABLAUF` (patch 1) peut être remplacée par `istAbwesenheitsAblauf` dans `profil/kern.js`. C'est un simple nettoyage, aucun comportement ne change pour le bureau.
