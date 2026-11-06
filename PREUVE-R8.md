# PREUVE R8 — relecture adverse de l'outil d'archivage des comptes test

- Cible : `coord/r8-testkonten`, tête `391aa84de4815308f3dc08b343dea30f14b829b1`, base `a0420205c`.
- patch-id --stable (base..tête) : `e8b2d0f9749ccb54c31c6b0b8f69d9961b37fc31`.
- Aucune connexion prod ou staging. Données fictives seulement (PGlite, toutes migrations).

## VERDICT : ACCEPTÉ (tête 391aa84de)

Aucun bloquant, aucun majeur. Six mineurs (des trous dans le banc et une phrase inexacte dans la doc). Aucun ne change ce que l'outil écrit.

## Codes

| Contrôle | Résultat |
|---|---|
| Banc `reparatur-r8-testkonten-pglite` sur la tête | 0, 7/7 |
| Même banc sur la base (a0420205c) | ROUGE (`Cannot find module r8-testkonten.mjs`) |
| Banc du relecteur (annexes/zz-relecteur-r8.test.js.txt) sur la tête | 4/4 (+1 skip, voir E1) |
| ESLint sur les 3 fichiers | 0 |
| `liens.mjs --plan --controle` | 0 |
| `refus-motif-leer.mjs` | 0 |

## Comptage

`zaehlen` en prod : test_aktiv 16 − test_gemeinsam_aktiv 2 − test_mit_fiche_aktiv 0 = **14**. Les deux soustractions ne se chevauchent pas : la seconde vaut 0. `r8Plan` applique le même ordre (commun, puis fiche) et les mêmes prédicats SQL que `bindungen`, donc `--erwartet=14` est cohérent. Au banc de la tête, le même calcul donne 6 − 2 − 1 = 3, le lot attendu (test ①/②).

## Points jugés

- **Seuls les profils `@josan-test.invalid` sont touchés.** La lecture `konten` filtre déjà le domaine, et l'UPDATE le répète (`TEST` dans le WHERE) puis relit l'email retourné. Avec un profil réel injecté dans la lecture (`--lesen-aus`), tout l'outil refuse (E3, rc 2).
- **Aucun DELETE.** Le seul énoncé d'écriture est un `update ... set aktiv`, et le mutant M9 (DELETE) est tué. La trace `zugang_deaktiviert` passe par `verlauf_anhaengen` et est relue dans `event_log` (`_rahmen.mjs:217`). `--zurueck` ne lit que `photo.lot`, filtré sur les comptes encore inactifs et encore en test. Le WHERE répète TEST, non commun et `aktiv = false` (E5 : un compte rouvert à la main n'est ni retracé ni compté).
- **Gardes répétées dans le WHERE** (`r8-testkonten.mjs:211-212`) : test, non commun, état attendu. E4 change `droles` en `{chefin}` entre le plan et l'écriture : ARRÊT, le compte reste actif.
- **Comptes communs et comptes liés à une fiche exclus**, du plan comme du comptage.
- **Cadre `_rahmen`.** `REPARATUR_FREIGEGEBEN = false` est commité. `--erwartet` est obligatoire. `--akteur` doit être un profil réel (refus d'un compte test, refus de `--testkonto-erlaubt`). La photo est écrite et relue avant toute écriture, et `--pruefen` relit la base.
- **Effets réels sur l'accès** (code de l'app) :
  - `rollen_von` → `'{}'`, et `aktuelle_rollen`/`authorize` en dépendent ;
  - `glocke_empfaenger` filtre `where p.aktiv` ;
  - l'écran rend `kein_zugang` ;
  - admin-accounts répond 403 (`index.ts:274`).
  
  L'outil fait exactement le même geste que `setActive` d'admin-accounts (`index.ts:722`), qui ne bannit pas non plus.
- **Risques.**
  - Jeton auth : le hook `custom_access_token` (a03) ne lit pas `aktiv`, donc un refresh continue de fournir des `user_roles`. Mais `authorize` passe par `rollen_von` et non par le JWT, donc ces claims n'ont pas d'effet côté serveur. C'est le comportement de l'app, pas un défaut de R8.
  - `aktiv` et `droles` sont NOT NULL (baseline l.115, p8 l.11). Les risques NULL sont donc sans objet, et le code reste défensif quand même. E1, qui inserait aktiv NULL, est rejeté par le schéma : il est noté skip.
- **Rejouable.** Un 2e passage `--erwartet=0 --anwenden` affiche « à archiver : 0 » puis « Rien à archiver », et n'écrit ni profil ni trace (E2).

## Mutants du relecteur (annexes/mutants.txt)

15 mutants. Le banc de la tête en tue 8. Avec le banc du relecteur, 11 sont tués.

Survivants du banc de la tête :
- M2, garde « non commun » ôtée du WHERE : tuée par E4.
- M3, garde d'état ôtée du WHERE : survit (une course seulement).
- M4, refus `fremd` ôté : tué par E3.
- M5, filtre « encore inactif » ôté du retour arrière : tué par E5.
- M11, `--pruefen` ne compare plus `echte_aktiv` : survit.
- M12, `--pruefen` ne vérifie plus les comptes communs : survit.
- M14, verrou de l'outil ôté : survit, mutant équivalent, car `sichtBeweisen` (`_rahmen.mjs:91`) re-verrouille.

## Mineurs

1. `src/__tests__/reparatur-r8-testkonten-pglite.test.js` : la garde « non commun » du WHERE (`r8-testkonten.mjs:211`) n'est pas couverte (M2 survit). Scénario : un compte passe en `droles={chefin}` entre le plan et l'écriture, et seul le WHERE l'empêche d'être archivé.
2. Même banc : le refus total sur un profil réel (`r8-testkonten.mjs:183`) n'est pas couvert (M4 survit). La lecture SQL rend ce refus inatteignable en prod ; il ne joue que par `--lesen-aus`.
3. Même banc : le filtre du retour arrière (`r8-testkonten.mjs:165`) n'est pas couvert (M5 survit). Le WHERE `p.aktiv = false` rattrape l'écriture, mais la trace serait sondée en trop.
4. `src/lib/reparatur/r8Testkonten.js:64-68` : les contrôles « communs restés actifs » et « echte_aktiv inchangé » de `--pruefen` ne sont pas couverts (M11, M12). Le second ne voit pas non plus un compte réel désactivé pendant qu'un autre est réactivé (les nombres s'annulent).
5. `r8-testkonten.mjs:211-212` : le WHERE ne répète pas « non lié à une fiche ». Un compte test lié à une fiche entre le plan et l'écriture serait archivé. La fenêtre est de quelques secondes ; le commentaire `:206` ne promet pas cette garde.
6. `docs/.../r8-testkonten.md` (Limite déclarée) affirme que `eigene_mitarbeiter_id()` rend NULL pour le lot. C'est inexact si `mitarbeiter_uuid` pointe vers une fiche SUPPRIMÉE (`bindungen` filtre `deleted_at is null`, et `eigene_mitarbeiter_id` ne filtre ni `aktiv` ni `deleted_at`). L'effet reste négligeable : la fiche est morte et le jeton expire. Le commentaire `r8Testkonten.js:24` (« colonne nullable ») ne correspond pas non plus au schéma (NOT NULL).
