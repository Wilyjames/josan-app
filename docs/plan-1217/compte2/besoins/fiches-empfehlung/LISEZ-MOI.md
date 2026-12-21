# FICHES-EMPFEHLUNG : la règle §2bis complète sur toutes les fiches du compte 2 (C2-FICHES-EMPFEHLUNG, lot I89), 19.12.2026

Branche : `reprise/c2-rueckweg-fiches-1219` (à la suite de I85), sur la pose n @ c66236039a.
Seules des fiches et un contrôle (script + banc) changent, aucun code : l'app est identique à l'octet.
- `zwilling-fichen-index.mjs` relancé : index inchangé.
- Paie : aucun fichier de paie ouvert. Les fiches de paie ou de projets du compte 1 sont écartées **sur leur nom, avant lecture**.

## Le contrôle

Nouveau script `scripts/c2-fichen/empfehlung.mjs` : `pruefen.mjs` sans changement, plus quatre règles.
- E1 : « Empfehlung: an » **avec sa raison** (au moins une phrase après le mot, à l'une de ses occurrences) ;
- E2 : clé **livrée AUS** ;
- E3 : une fiche qui crée un signal le relie à **signalPlan.js**, ou note « BESOIN COMPTE 1 » ;
- E4 : valeurs par défaut **avec leur source**. Une source qui manque doit être écrite « Quelle fehlt », jamais inventée.

Les règles de `pruefen.mjs` restent : Profil en allemand, Rückweg (app identique, ce qui reste en base), « Lohn/Projekte : manuell ».

Fiche du compte 2 = l'auteur de son **premier** commit (`git log --all --diff-filter=A`) est COMPTE2. Les fiches `-1216` créées par C2-RUECKWEG (autonomie, gedaechtnis, l0, zeit) sont donc comptées. Les fiches `fix-*-1219` écrites par le compte 1 ne le sont pas.

## Décompte : fiches conformes, avant → après

Périmètre : 62 fiches du compte 2. Ce sont les 47 de la pose n, plus les 15 qui ne sont pas encore dans n, prises sur la tête c2 la plus récente de chacune (liste de I85).

| | conformes | en défaut |
|---|---|---|
| **Avant** (pose n c66236039a + 15 têtes c2) | **54 / 62** | 8 : alarm-vorrang, audit-12, auftrag-ein-fakt, autonomie-1216, gedaechtnis-1216, l0-1216, neuberechnen, zeit-1216 |
| **Après** (cette branche + patch 02 de I85 pour alarm-vorrang) | **62 / 62** | 0 |

Corrections, contenu vrai uniquement :
- I85 : audit-12, auftrag-ein-fakt, neuberechnen ; alarm-vorrang (patch 02).
- I89 :
  - `autonomie-1216`, `l0-1216`, `zeit-1216` : le Rückweg était là (« app identique », « aucune donnée »), mais pas au format exigé `**Rückweg** :`. Mot mis en gras, rien d'autre.
  - `gedaechtnis-1216` : le Rückweg ne disait pas ce qui reste en base. Ajouté « moteur pur : rien n'est écrit en base, aucune migration ». Vérifié : aucun `insert`, `update`, `rpc` ni `localStorage` dans `src/modules/v2/gedaechtnis` ; les 2 occurrences sont des commentaires.
- « Quelle fehlt » : **0** fiche. Toutes les valeurs par défaut ont une source dans leur fiche.
- liste-karte : la règle E3 l'avait signalée à tort (« la bascule ne crée pas de signal »). Le contrôle est corrigé, la fiche ne l'est pas.

## Bancs : chaque fichier seul, `--maxWorkers=1`, UTC et Europe/Berlin

| Banc | Pose n (avant) | Branche (après) |
|---|---|---|
| `scripts/c2-fichen/__tests__/empfehlung.test.js` (neuf : 0 défaut sur les fiches c2 de docs/schalter ; propriété ; 9 contre-épreuves, une par règle) | **rouge** (2/3, sur c66236039a) | **3/3 · 3/3**, grep vide |
| `src/modules/v2/__tests__/rueckweg-16-6-1219.test.js` | 15/16 | 16/16 · 16/16 |
| `scripts/c2-fichen/__tests__/pruefen.test.js` | 6/7 | 6/7. Le rouge restant, ce sont les 3 fiches `fix-*` du **compte 1** : patch 01 de I85, 7/7 avec lui |

Build factice : 192 assets, 0 hôte réel (`bank.supabase.co` est le nom factice de la liste de blocage).

## Compte 1 (patch et liste, rien posé)

- `01-audit-terrain-empfehlung.patch` : la fiche `concept:v2_audit_terrain_1218` (V2-TERRAIN), que la COORDINATION 1 a refusé d'allumer faute d'Empfehlung (REPONSES 00:53).
  - Le patch ajoute « Empfehlung: an », marqué **PROPOSITION à valider par V2-TERRAIN**, avec une raison tirée de la fiche elle-même : corrections simples §10.5/§12, client seulement, sans écriture ; `fakten` n'est fourni par aucun appelant.
  - Il ajoute aussi « app identique » au Rückweg, « aucune valeur à poser » (source : catalogue §12.1, `propagation/ereignisse.js`) et « Lohn/Projekte : manuell ».
  - Fiche patchée : 0 défaut ; `git apply --check` OK.
- `KONTO1-LISTE.md` (généré, ne pas éditer) : 304 fiches du compte 1, dont 297 hors règle §2bis telle que le compte 2 la vérifie. Les 10 fiches de paie ou de projets ne sont pas ouvertes.
  - Listées seulement : recommander l'allumage d'une clé revient à son propriétaire.

## BESOIN COMPTE 1

1. Fusionner `reprise/c2-rueckweg-fiches-1219` (fiches c2, contrôle et banc).
2. Patch 02 de I85 (alarm-vorrang) quand `reprise/c2-corrige-delta-n-1219` entre dans une pose.
3. audit_terrain : appliquer `01-audit-terrain-empfehlung.patch` si V2-TERRAIN confirme « an » ; sinon remplacer le mot.
4. Patch 01 de I85 (fiches `fix-*` A16, A20, A39).
