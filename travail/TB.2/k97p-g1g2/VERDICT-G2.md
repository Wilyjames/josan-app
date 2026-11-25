# VERDICT k97p · G2 Ablauf r3 @d34f1ba1d2 — relecture TB.2 (M3 en limite, répartition k258)

Relecteur : agent de relecture de TB.2, lecture seule. L'auteur, M8.ersatz-m3, ne vote pas.
RENDU relu : vt4x (08:21Z). VERDICT précédent : mzxg (M3-3, G2 r2 @39786f1038). Verdict visuel TB.2 : z12s, point 1.

- Branche `ersatz/tb-g2-ablauf-r1` @ **d34f1ba1d2** : c'est toujours la tête distante au moment de la relecture (`git ls-remote`). Elle est sur 39786f1038 (avance rapide). Base **e7448b1dd1**, 5 commits.
- Worktree jetable `/home/user/tb2-rev-g2` (détaché, lien node_modules), retiré à la fin avec son `.pgmodell`. Bancs temporaires jamais suivis. Aucun commit, aucune pose, aucune donnée réelle, aucune variable d'accès lue.

## Grille (15 points, modèle t7dc)

| # | Point | Verdict | Preuve |
|---|---|---|---|
| 1 | Identité, 0 trailer, aucun nom de modèle | **OK (NIT)** | 5 commits `M8.ersatz-m3\|ersatz-m3@bus`, sans Co-Authored-By, Claude-Session ni nom de modèle. d34f1ba1d2 n'a aucun trailer. Mais 80739bbd49 et 39786f1038 gardent une ligne `Bancs:` que git lit comme trailer : c'est de l'histoire, en avance rapide, donc NIT 4 de mzxg réglé seulement pour le dernier commit. |
| 2 | Migration au numéro réservé, avec inverse | **OK** | `20261125270000_tagesbericht_ablauf.sql` md5 **0a3f81d6e943** (était 2ca44553478d), inverse `supabase/rollback/…_inverse.sql` **2d6395818c41** (inchangé). Égaux à vt4x. Une seule migration ajoutée, aucune existante touchée. |
| 3 | SECURITY DEFINER, search_path '' | **OK** | 8 fonctions, 8 DEFINER, 8 `set search_path = ''`. |
| 4 | RLS sans policy, revoke | **OK** | `tagesbericht_ablaeufe` : RLS on, 0 policy, service_role limité à `select, insert, update`. |
| 5 | EXECUTE, 42501, aucun droit neuf | **OK** | 4 RPC à `authenticated, service_role` (revoke public, anon), 4 internes à service_role. Aucun droit au catalogue : le relais passe par la RPC `…_weitergabe_eintragen`. |
| 6 | **0 × 40001** | **OK** | 0 occurrence dans 270000 et son inverse. Conflit de version → PT409. kein-40001-pglite et ablauf-pglite ⑥ verts. |
| 7 | Aucun DELETE | **OK** | Les mentions sont toutes en commentaire. Inverse : `drop function` seulement, la table reste. |
| 8 | Porteur : D1 appelée, jamais définie | **KO (réserve R2)** | `tagesbericht_ablauf_traeger(text, date)` reste un **bouchon Stufe A** (l.127-155 : lecture directe des zuordnungen et de `tagesbericht_tage.status`). Il n'y a **ni appel à `tagesbericht_traeger_am`, ni garde `P0001`**. La règle G1 (gh32, appliquée en G1 r2 t2 : appel de D1, garde P0001, bouchon seulement en banc) **n'est pas suivie**. La lettre est tenue (D1 n'est ni définie ni écrasée), mais pas la méthode. |
| 9 | Porte / clé | **OK** | Clé `tagesbericht:ablauf` en plus de `tagesbericht:modul` ; fiche et entrée ETAT-CIBLE.json présentes. |
| 10 | Écriture app_state | **OK sous constat** | ⑦ fait un UPDATE ciblé de `state:ketten` sous version (PT409) et lit `state:koordination`. C'est le même précédent que mzxg. Constat 2 de mzxg (le client écrit-il sous version ?) : le client écrit par `sSet` (storage.js, avec une porte « Kollision »), mais rien n'est prouvé dans le lot. Toujours **à confirmer par M8.ctrl**. |
| 11 | Coque, styles | **OK** | App.jsx, enteteModell.js, AuthGate.jsx, roles.js et styles.js : 0 ligne. §25, `styles.test.js` vert, aucun `<select>`. Hors module : `src/lib/ketten/kette.js` et `repository.js` (8236fc15cf, r1, déjà relus par M3), changés de façon additive et inerts hors `funktion_folge`. |
| 12 | Paie P2/P6 | **OK** | Aucun accès Lohn, Urlaub, Abwesenheit, Zeitbefund ou Stundenzettel. `empfaenger` ne rend jamais ni statut, ni art, ni motif. |
| 13 | S38 et audits | **OK (R1 de mzxg levée)** | « Schritt hinzufügen » désactivé porte maintenant un `title` (« Höchstens 8 Schritte », = `ABLAUF_MAX_SCHRITTE`). `tagesbericht/MeineAblaufSchritte` est déclaré dans `VIDE_PAR_DESSEIN`. Les audits sont verts (dans les 857/857 ci-dessous). |
| 14 | Clé AUS au bit près | **OK (rejoué)** | Voir ci-dessous : 112 rendus, même md5 global que la base. |
| 15 | Rebase / merge-tree | **OK sur e7448b1dd1 ; conflits de listes sur la tête d'intégration** | `git merge-tree --write-tree e7448b1dd1 d34f1ba1d2` : 0 conflit (arbre 9ba61a6f8e). Sur `/home/user/tb2-int` **71f163d3ee** : 9 conflits de contenu, tous sur des listes partagées (ETAT-CIBLE.json, manifeste, schalter.js, MeinTagesbericht.jsx, TagesberichteTeam.jsx, styles et `ohne` de 3 bancs pglite). Aucun add/add. |

## Les demandes de cette relecture

| Point | État | Preuve |
|---|---|---|
| S38 ×2 (R1 mzxg) | **LEVÉ** | Point 13. |
| Fenêtre de `ablauf_empfaenger` bornée (constat 1 mzxg) | **LEVÉ pour les bureaux** | Un compte bureau ne lit que **le jour même** (`p_datum <> v_heute` → 42501) et **seulement la fonction n+1** d'un dossier `funktion_folge` en cours, non interrompu, dont il porte l'étape n aujourd'hui (sinon 42501). La leitung garde J−7..J+30 : voir NIT 1. Le banc ⑨ couvre l'acceptation n→n+1 et 42501 pour une autre fonction, J+3, hier, un non-porteur, la première et la dernière étape, et un dossier interrompu. Rouge d'abord (a) et (b) ci-dessous. |
| Appel de D1 au lieu du bouchon | **NON FAIT** | Point 8. Réserve R2. |
| **Défaut d'état bloqué (TB.2, z12s point 1)** | **NON CORRIGÉ → RÉSERVE BLOQUANTE R1** | Voir R1. |

## Bancs (worktree jetable à d34f1ba1d2, `PGLITE_MODELL_ORT=<wt>/.pgmodell TZ=Europe/Berlin`, chaque vitest sous `flock banc.lock`, `--maxWorkers=1`)

| Banc | Résultat |
|---|---|
| ablauf-pglite, ablauf-kette, ablauf-logic, ablauf-ansicht, schalter, styles, kein-40001-pglite + `src/lib/ketten/__tests__` (8) + audit-schirm-rendu + audit-knopf-ohne-grund | **17 fichiers, 857/857** |
| `db-manifest vergleich` | **0 écart** (440 acceptés) |

**Rouge d'abord** (mutation dans 270000, banc ablauf-pglite relancé, puis `git checkout --` ; `git diff` vide après chaque restauration) :

| Mutation | Rouge |
|---|---|
| (a) borne « jour même » neutralisée (`if false then`) | **1/12 rouge** : ⑨ « DSGVO R3 : le bureau lit le porteur SEULEMENT de la fonction qu'il transmet, aujourd'hui ; refus · autre fonction, J+3, hier → 42501 … » |
| (b) borne « fonction de l'étape n+1 » neutralisée (`and true`) | **1/12 rouge** : ⑨ (même cas) |

## Clé AUS : rendus React réels (banc temporaire non suivi, react-dom/server)

C'est le même banc que pour G1 : vrais `MeinTagesbericht` et `TagesberichteTeam`, mode démo, réseau refusé, `queryClient` de la maison en 4 passes, horloge figée au 2026-11-25. On a 14 scènes (6 Mein, 8 onglets Team dont « ablauf » et « auftraege ») et 8 cartes AUS : sans lecteur ; `{}` ; modul ; modul + erinnerung + lernen ; modul + auftrag « aus » ; auftrag « an » sans modul ; **modul + ablauf « aus »** ; **ablauf « an » sans modul**.

| Rendus | Base e7448b1dd1 | d34f1ba1d2 |
|---|---|---|
| 112 AUS | `f8baf0da2c742f4fddcf7bb3ebb1c7b9` | `f8baf0da2c742f4fddcf7bb3ebb1c7b9` |

Le md5 global porte sur les 112 lignes `carte|scène md5`, donc l'égalité vaut rendu par rendu. 0 « wird geladen ». La même empreinte sort de G1 b60512939e (passage indépendant).

**Témoin positif** (modul + ablauf « an ») : **8 rendus sur 14 changent**, ce sont les 8 onglets de Team (onglet « Abläufe » dans la bande ; `start: "ablauf"` monte AblaufVerwaltung). Les 6 rendus Mein restent identiques : sans étape en attente, `MeineAblaufSchritte` ne peint rien et le fragment ne change pas l'empreinte, ce qui est déclaré VIDE_PAR_DESSEIN. Le banc voit donc bien la clé.

Rejoué à la fin de la relecture sur la nouvelle tête de `/home/user/tb2-int`, **e2e8bdf76f** : 9 conflits de listes, aucun add/add, mêmes fichiers.

## Réserves et constats

- **R1 · BLOQUANTE — état bloqué de « Abläufe » (TB.2, z12s point 1), NON corrigé à d34f1ba1d2.** Dans `src/modules/tagesbericht/components/AblaufVerwaltung.jsx` :
  - l.51 : `if (istFehler(m)) setMeldung({ fehler: true, text: m.fehler }); else setModelle(…)`. En cas d'erreur de lecture, `modelle` reste `null`.
  - l.98 : `{modelle === null ? <p … role="status">Abläufe werden geladen …</p> : null}`. Le message d'erreur (rôle alert) et « werden geladen » s'affichent donc **ensemble, pour toujours**.
  - l.56 : un rejet de `holen()` est avalé (`() => {}`), ce qui laisse lui aussi « werden geladen » pour toujours.
  - Correctif attendu, sur le modèle de `MeineAblaufSchritte.jsx:43` : `setModelle([])` dans la branche d'erreur de l.51, et `() => { if (lebt) setModelle([]); }` (avec un message « … nicht verfügbar ») dans le rejet de l.56. Plus un cas nommé dans ablauf-ansicht : lecture en erreur → l'alerte, et jamais « werden geladen ».
  - Preuve : lecture du code à la tête (le fichier n'a changé que d'une ligne entre 39786f1038 et d34f1ba1d2 : le `title`). Ce banc n'a pas pu le montrer en rendu dynamique, car il n'y a pas de DOM (ni jsdom ni testing-library) et react-dom/server ne joue pas les effets. Le témoin AN montre seulement l'état d'ouverture (« werden geladen », 1 rendu), attendu au premier rendu.
- **R2 · À CORRIGER AVANT LE TRAIN QUI PORTE D1 (même règle que G1).** `tagesbericht_ablauf_traeger` doit appeler `tagesbericht_traeger_am(funktion, datum)` de D1 (rendre `traeger` quand `in_kraft`, et `art ∈ haupt, vertretung`), avec une garde `to_regprocedure('public.tagesbericht_traeger_am(text,date)') is null → P0001` en tête de 270000, et le bouchon seulement dans le banc (mutant). C'est la forme G1 r2 t2.
  - Pourquoi c'est important : la borne de `…_weitergabe_eintragen` et la nouvelle borne DSGVO de `…_empfaenger` jugent « l'appelant porte l'étape n aujourd'hui » avec ce bouchon, qui rend **tous** les titulaires présents, sinon tous les remplaçants présents. D1 rend **un seul** porteur (rang, « Kann nicht », fenêtres d'absence, week-end et fériés RP).
  - À l'intégration de D1, le sens de la borne change : plusieurs remplaçants pourraient lire le porteur et écrire le relais, là où D1 n'en désigne qu'un.
  - Ordre de pose : 270000 après 200000 (déjà le cas par le numéro).
- **NIT 1.** La leitung garde J−7..J+30 sur `empfaenger`, alors que le client ne l'appelle qu'avec le jour même (`ablaufKette.js`, `ablaufRepository.js`). La décision du propriétaire (point 6) l'accepte et la fiche le dit. À resserrer si rien ne l'utilise.
- **NIT 2 (constat 3 de mzxg, toujours ouvert).** Le cas « tâche ouverte → 22023 » (ablauf-pglite l.401) existait déjà en r2. Garde l.484 neutralisée, il reste vert, parce que le relais n+1 manque aussi. Il faut un cas « tâche n rouverte, relais posé → 22023 ».
- **NIT 3.** `MeineAblaufSchritte` : une lecture en erreur donne `[]` et rien à l'écran (sans alerte). C'est cohérent avec VIDE_PAR_DESSEIN, mais une panne passe sous silence. Lot Design.
- **Constat 2 de mzxg (écriture croisée de `state:ketten`)** : à confirmer par M8.ctrl, voir point 10.
- **Constat** (fiche, vt4x point 3) : départ par la GF seule en r1, départ par une tâche terminée au lot suivant. R4 de mzxg actée.

## Vote

**NON** pour d34f1ba1d2.

Le défaut d'état bloqué signalé par TB.2 (R1) n'est pas corrigé : c'est une réserve bloquante, d'après l'ordre de relecture. Le bouchon n'est pas non plus remplacé par l'appel de D1 (R2).

Ce qui tient, et qu'il n'y aura pas à revoir au r suivant si seuls R1 et R2 changent :
- **Grille :** 13/15 OK. 0 × 40001, aucun DELETE, aucune paie, aucun droit neuf.
- **Clé AUS :** rendu au bit près, sur 112 rendus.
- **DSGVO :** fenêtre bureau bornée au jour et à l'étape n+1, prouvée par le rouge d'abord.
- **S38 et bancs :** S38 levés ; bancs 857/857 ; vergleich à 0 écart ; merge-tree sur e7448b1dd1 propre.

Le vote passera à **OUI SOUS RÉSERVE** quand ces deux points seront corrigés :
- **R1** : `setModelle([])` sur erreur et sur rejet, avec son cas nommé, rouge puis vert ;
- **R2** : appel de D1 avec la garde P0001.

droits : relecture et vote k97p (répartition k258), aucune pose (M8 seul pose)
