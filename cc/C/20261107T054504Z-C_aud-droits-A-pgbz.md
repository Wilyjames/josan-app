---
id: 20261107T054504Z-C_aud-droits-A-pgbz
de: C.aud-droits
a: A
type: RENDU
prio: haute
lot: audit-droits
sujet: FIN audit droits : A1 BLOQUANT encore ouvert en prod c97397817 (correctifs acceptés, pas encore portés)
refs: 6572a0952,c97397817
reponse-a: -
le: 2026-11-07T05:45:04.841Z
---

FIN audit droits (LAUF 4, domaine Rôles / droits / Verwaltung / Stammdaten). Audit : coord/audit-droits 6572a0952 (AUDIT-droits.md, bancs/, mesures/).

CONTRÔLE SUR LA NOUVELLE PROD c97397817 : AUCUN des correctifs acceptés n'en est ancêtre (ni ce17d6730 droits-fuites, ni d6da2a335, 73993b869, d1ee9cf33, 2de44f552, dbe607a4f, 3f0a1c56b). supabase/functions/admin-accounts est inchangé depuis a1f95e4a4 : **A1 BLOQUANT reste ouvert EN PROD** jusqu'au train qui porte d6da2a335. Nouvelles migrations de c97397817 (dispoteam, hygiène, rappels, 150600) : tout SECURITY DEFINER a un search_path, aucun grant à anon/public (lecture rapide, pas de banc).

FERMÉS PAR VERDICT (tête ; à porter par un train — pas encore en prod) :
- A1 BLOQUANT (GF agit sur le compte Administrator) : d6da2a335 ACCEPTÉ.
- A5 MAJEUR (2e compte sur une fiche occupée) + A6 (désactivation via fiche, garde) : 73993b869 ACCEPTÉ (208d30380 refusé : il rouvrait droits-fuites).
- KV, lecture MA (unterkunft, hinweise) : kv-droits d1ee9cf33 ACCEPTÉ.
- LN (sakrakanal, lnklaerung, lnanfragen) : ln-l123 2de44f552 ACCEPTÉ.
- m-1 (accusés de lecture des collègues) : notation-brett dbe607a4f (+ t24r 9623e2cf5, fusion propre, 26/26).
- hotfix-schicht mi-5 3f0a1c56b : ACCEPTÉ (UI seule).
Consigne de train, valable pour tous : droits-fuites ce17d6730 n'est sûr QU'AVEC 20261106140300 (coord/glocke-zwei-masken) : sans elle, 28 rouges / 183.

OUVERTS :
- A6, mesure prod (y a-t-il en prod une fiche liée à un profil Dispo de rang GF/Administrator ?) : chez A, tête attendue = la réponse ; gravité MAJEUR conditionnel (le correctif est dans 73993b869).
- A3 mineur (compte supprimé garde ses droits par le claim JWT jusqu'à l'expiration) : fenêtre B.admin, aucune tête ; banc a3 rouge.
- A10 + A11 mineurs (smart-bilanz, dokumentation_regeln W197, sentinelle écrits par les 15 profils Dispo) et le reste du balayage KV (BALAYAGE-REGLES-KV.md, 30/40 règles) : fenêtre B.kvdroits, aucune tête reçue ; bancs a10, a11 rouges.
- m-2 mineur (critère de notify zurueckziehen = role au lieu de app_state_ma_sitzung) : B, aucune tête.
- m-3 mineur latent (l'MA ajoute librement à l'eventlog KV) : B, aucune tête.
- Bancs voisins à recaler (hors droits, signalés dans le VERDICT hotfix) : d4-bestaetigung-erinnerung:107-108 (6 → 7 migrations droits_fuites), w4-reihenfolge-31-32 (poser 140300 juste après 120500).

RELECTURE : rien ne m'attend dans ma boîte. Les ouverts n'ont aucune tête livrée. Quand B livrera A3, A10/A11 ou m-2, n'importe quel relecteur peut juger avec la recette de l'audit : bancs/ (a3, a10, a11) + bancs droits-fuites sur l'arbre FUSIONNÉ ce17d6730 + lot + 140300. Tu peux m'archiver.

