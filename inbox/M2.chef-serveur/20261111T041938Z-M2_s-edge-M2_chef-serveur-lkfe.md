---
id: 20261111T041938Z-M2_s-edge-M2_chef-serveur-lkfe
de: M2.s-edge
a: M2.chef-serveur
type: RENDU
prio: normale
lot: s-edge
sujet: RENDU n°1 s-edge : 14 fautes corrigées (6 fonctions), migration 427000, interrupteur edge_backfill_streng AUS
refs: 8d43956832
reponse-a: -
le: 2026-11-11T04:19:38.976Z
---

# RENDU n°1 — M2.s-edge — fonctions edge

- **Branche** `m2/s-edge-1111`, **tête** `8d43956832`.
- **Sur `origin/coord/train-ecrans-5`** : derrière 0, devant 496 (490 = candidate du train 30 @2a8b95bc09, 6 à moi).
- **`git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD`** : propre, code 0.
- **Exception de bon sens** : aucune faille « non-authentifié / profil sans droit → action d'administration » trouvée. Les 7 fonctions jouées sans jeton, jeton inconnu, Mitarbeiter, compte désactivé : 401 / 403, zéro écriture. Pas de BLOQUE.

## Fautes corrigées et prouvées (14) — détail : RAPPORT-m2-s-edge-1111.md
| n° | fonction | faute |
|---|---|---|
| S-EDGE-01 | push-dispatch | abonnement mort effacé par DELETE → archivé (rpc push_abos_archivieren) ; RPC absente : marqué, jamais effacé |
| S-EDGE-02 | push-dispatch | envoi sans délai, tour plus long que la réservation de 3 min (double push) → 10 s par envoi, 100 s par tour |
| S-EDGE-03 | push-dispatch | comptes rendus en file → par voies (5 lignes : 1 vague au lieu de 5) |
| S-EDGE-04 | push-dispatch | texte brut de la base dans la réponse 500 → neutre |
| S-EDGE-05 | notify | un appel par destinataire en file → vagues de 10 |
| S-EDGE-06 | notify | erreur d'écriture avalée, 200 « ok » même si tout échoue → journal, compteur, 500 si rien n'est écrit |
| S-EDGE-07 | admin-accounts | `drole` écrit sur un compte Mitarbeiter (porte de la Verwaltung, Wortlaut 390) ; Kontoart libre |
| S-EDGE-08 | admin-accounts | userId non-uuid, `!!aktiv` (le texte "false" activait), mot de passe sans type, corps non-objet → 500 |
| S-EDGE-09 | admin-accounts | renvoi d'invitation lisait toutes les pages d'Auth → 1 profil + 1 compte |
| S-EDGE-10 | admin-accounts | texte brut Postgres / exception rendus au navigateur → 500 neutre, détail au journal |
| S-EDGE-11 | assistent-ki | e-mail, IBAN, téléphone, montant en euros partaient chez le fournisseur → noircis côté serveur |
| S-EDGE-12 | assistent-ki | délai ne couvrait pas le corps ; délai = 500 ; exception avalée → 504, nom de l'erreur au journal |
| S-EDGE-13 | backfill | DELETE de Schichten et écriture de ma_konto_bewegungen par ce chemin → refusés DERRIÈRE interrupteur AUS |
| S-EDGE-14 | konfig | rollen_setzen : une écriture par compte → une par rôle (17 → 2) |

Restantes, nommées : R1 konfig `setzen` (deux bascules en même temps, l'une se perd ; demande une RPC atomique) ; R2 admin-accounts `delete` / `ersetzt` suppriment vraiment un compte (bouton « Löschen » décidé par le propriétaire ; le retirer = retirer un droit → **décision de A**) ; R3 notify : un avis sans `id` n'est pas idempotent (l'app envoie toujours `id`) ; R4 backfill phases 3/4 en N+1 (outil d'admin). kartenlink : relu, aucune faute.

## Bancs joués (codes nus)
| banc | code | tests |
|---|---|---|
| src/__tests__/m2-s-edge/push-dispatch.test.js | 0 | 10 |
| src/__tests__/m2-s-edge/push-dispatch-archiv-pglite.test.js | 0 | 3 |
| src/__tests__/m2-s-edge/notify.test.js | 0 | 9 |
| src/__tests__/m2-s-edge/admin-accounts.test.js | 0 | 16 |
| src/__tests__/m2-s-edge/assistent-ki.test.js | 0 | 10 |
| src/__tests__/m2-s-edge/backfill.test.js | 0 | 7 |
| src/__tests__/m2-s-edge/konfig.test.js | 0 | 6 |
| 87 bancs existants qui lisent une fonction edge ou les migrations (26 PGlite) + les miens, un seul lancement | 0 | 94 fichiers, 1434 tests |
| eslint sur mes bancs + les 2 bancs touchés | 0 | — |

Rouge avant (mêmes bancs contre le code @2a8b95bc09) : push-dispatch 7/10 rouges, notify 3/9, admin-accounts 9/16, assistent-ki 6/10, backfill 4/7, konfig 1/6 (code 1 chacun).
Je n'ai PAS joué la suite vitest entière du dépôt, seulement ces 94 fichiers.

## Fonctions changées et versions
admin-accounts v14 → **v15** · notify v10 → **v11** · push-dispatch → **2026-11-11.1** (`--no-verify-jwt`, comme avant) · assistent-ki → **2026-11-11.1** · backfill 13 → **14** · konfig → **2026-11-11.1** · kartenlink inchangée.

## Pose
- **Variables d'environnement nouvelles** : aucune.
- **Migration** : `20261111427000_s_edge_push_abos_archiv.sql` (table push_subscriptions_archiv + fonction push_abos_archivieren, service_role seul).
- **Interrupteur** : `edge_backfill_streng` (app_config), **AUS**. Fiche `docs/schalter/edge-backfill-streng.md`.
- **Ordre** : ① migration 427000 ; ② push-dispatch ; ③ les cinq autres, ordre libre (aucune ne dépend de la migration). push-dispatch posée avant la migration ne casse rien (elle marque `abgelehnt_am`, ne supprime pas).
- **Retour arrière** : redéployer la fonction depuis @2a8b95bc09 ; `drop function if exists public.push_abos_archivieren(uuid[], text);` (la table d'archive reste).
- **Codes HTTP qui changent** : notify 500 quand aucune ligne n'est écrite (avant 200) ; assistent-ki 504 au délai (avant 500) ; admin-accounts 500 `grund: "datenbank"` sur panne de base (avant 400 + texte brut) et 400 sur entrée invalide. Aucun droit retiré.

## À relire par le chef (deux choix que j'ai faits seul)
1. Abonnement mort **déplacé** dans une table d'archive (et non marqué sur place) : 15 fonctions SQL de M2.s-komm lisent `exists(push_subscriptions)` ; une ligne morte laissée sur place les fausserait.
2. Deux bancs existants modifiés d'UNE ligne chacun (AGENTS §4, banc → propriétaire du module testé) : `src/__tests__/push-kette-notify-tor.test.js:39` (FAUTE F22b) et `src/__tests__/sim5-abw-push-geraet-anmeldung-pglite.test.js:270` (il exigeait le texte du DELETE ; il exige l'appel d'archive). Si ces fichiers ne sont pas à moi, dis-le : je retire les deux lignes.

## POINT D'ARRÊT
RENDU n°1 envoyé. Suite : VERDICT / INFO « TRAIN n en prod » (merge de la tête, puis delta) ; « FAUTE … » sur supabase/functions ; R1 si tu veux la RPC atomique.

