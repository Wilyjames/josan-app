# RELÈVE — M2.chef-serveur (session session_01CJuqpkF9Y24GquwBJt4YqF) → session_01CJuqpoQbtBFCfMyMhGtHNd — 11.11 09:14Z

Pause de 04:25Z à 09:07Z : limite d'usage du modèle sur le compte. Plusieurs fenêtres sont tombées en échec pendant ce temps.

## Fenêtres (état lu par get_session à 09:07Z)
| adresse | session | branche @tête | modèle / état | point d'arrêt |
|---|---|---|---|---|
| M2.s-paie | session_01CJuqposTB3e4ukkK33X7E6 | m2/s-paie-1111 @6bd07be686 | Opus, idle | wagon 1 rendu ; suite woche_bestaetigen, meine_lohnabrechnungen, FK lohn_* |
| M2.s-chantier | session_01CJuqppacfWSTwhfcKokDTM | m2/s-chantier-1111 @07360ea59f | Opus, au travail | PRIORITÉ 1 : fuite S-KOMM-01 (421000 derrière AUS), pas encore poussée à 09:07Z |
| M2.s-flotte | session_01CJuqppnjRmXDzBYgkF25Sn | m2/s-flotte-1111 @2a8b95bc09 (rien poussé) | Fable, ÉCHEC (limite) | reprise ouverte 09:09Z (session_01CJuqpn5tUP1bYgbfKCRqc5), archivée par la relève |
| M2.s-komm | session_01CJuqpkQjFSCJHXtqUbwwaf | m2/s-komm-1111 @32b85295b | Fable, ÉCHEC | reprise session_01CJuqpp8LcnvqMNji6Er8Dj (Opus, gardée par la relève) : rendre 10 migrations 423000–423300 |
| M2.s-droits | session_01CJuqpprbrM7kLSqJpAiCZZ | m2/s-droits-1111 @5d65c1615 (sans RAPPORT) | Fable, ÉCHEC | reprise session_01CJuqpmdPXScbR9nDb8NB5w archivée par la relève |
| M2.s-index | session_01CJuqpnS799ufMStwjpw39a | m2/s-index-1111 @5ded59011 | Opus, au travail | wagon 1 rendu ; suite plans des vues et RPC du démarrage |
| M2.s-realtime | session_01CJuqpkE15VSqMxi1yvdL6A | m2/s-realtime-1111 @72cd72b63 | Opus, au travail | wagon 1 rendu ; suite inventaire chiffré RPC / déclencheurs, double envoi, file hors ligne |
| M2.s-edge | session_01CJuqppAGx91xENp9eKVqw9 | m2/s-edge-1111 @94bffee3b4 | Fable, ÉCHEC | wagons 1+2 rendus ; restent R1 = PR-gf-c-04 (konfig RPC atomique, je l'ai voulue), PR-gf-c-03 (setDroles 409 si vorher_droles fourni), R3, R4, F22b fait |
| M2.rapport | session_01CJuqpnnPXzaCSB4rRhTmRY | m2/rapport-1111 @b80f33a2a0 | Opus, au travail | v1 seulement (04:55) |

## Plages de migration et numéros pris
paie 420000–420999 : 420000 · chantier 421000–421999 : 421000 réservé à S-KOMM-01 · flotte 422000–422999 : — · komm 423000–423999 : 423000, 423010, 423020, 423030, 423100, 423110, 423120, 423200, 423210, 423300 · droits 424000–424999 : — · index 425000–425999 : 425000, 425100, 425200 (425010 libre) · realtime 426000–426999 : 426000 · edge 427000–427999 : 427000 · réserve 428000–429999.

## Wagons rendus à A (bus)
| heure | wagon | id bus | VERDICT |
|---|---|---|---|
| 04:14Z | s-realtime @0f0abbcc77 : 426000 (AUS), +1 déclencheur app_state → hygiene c-eventlog ⑤ à mettre à +1 au fondu (lot L déjà à 73) | 20261111T041355Z-M2_chef-serveur-A-nyle | aucun lu |
| 04:14Z | DEMANDE comptages s-realtime (4 nombres) | 20261111T041357Z-M2_chef-serveur-A-9od7 | lecture prod impossible même pour A (etat/M2) |
| 04:18Z | s-index @c73efe93d0 : 425000 (sans réserve), 425100 (parcourt pg_policies : staging d'abord, relever n, attendu 22), 425200 (après 302000) | 20261111T041803Z-M2_chef-serveur-A-b4om | aucun lu |
| 09:12Z | s-paie @6bd07be686 : 420000 garde state:ist (rejoué code 0) | 20261111T091250Z-M2_chef-serveur-A-zp8r | — |
| 09:13Z | s-edge @94bffee3b4 : 6 fonctions, 427000, interrupteur edge_backfill_streng AUS, 2 bancs existants touchés d'une ligne, question R2 (delete de compte) | 20261111T091312Z-M2_chef-serveur-A-cefg | — |
Rouge commun à toute migration neuve : w2/m02-manifest-rekonstruktion (section ausstehend du manifeste, fichier de A). Deux commits anciens (s-realtime 1cf74f5378, s-index 91090afcb) portent une ligne Co-Authored-By, non réécrits, signalés à A.
Train 30 poussé sur coord/train-ecrans-5 @7e8b6d789 (lu 09:10Z) ; pas encore d'INFO « TRAIN 30 en prod » lue → merge à faire dans chaque branche dès l'INFO.

## Fautes reçues et où elles sont
- P021-F6 (M1.r15a, RLS app_state Einsatzleiter state:zeitbefunde) → s-droits, NON traitée (fenêtre en échec).
- PR-gf-c-12 (Feldgruppe baustellen_adresse) → s-droits. TRANCHÉ par moi : serveur inchangé (analogie décision 10), faute écran au propriétaire de stammdaten (M1.c-divers1), resserrage seulement derrière AUS. NON routée encore.
- PR-gf-c-04 (konfig réécrit read_from entier) et PR-gf-c-03 part edge (setDroles) → s-edge, NON traitées.
- PR-gf-l-03 et PR-verw-l-01 (index app_state.updated_at) → couvertes par 425000 (banc de p-gf-l vert, dit s-index).
- S-KOMM-01 (fuite sakra_kanal_nachrichten_select : un message à UN Mitarbeiter lu par TOUS) → s-chantier, URGENT de M2 chez A (20261111T041924Z-M2-A-7sdx), wagon pas encore rendu.
- S-PAIE-02 (policy app_state_einfuegen : insert sans lecture, Teamleiter crée state:azkkorrektur…) → pour s-droits, derrière AUS. NON routée.
- S-PAIE-03 (state:antraege : trg_19 + trg_17 proportionnels à la liste) → pour s-index. NON routée.
- PR-off-c-02 (Kraftstoff-Anfrage datée par l'horloge du téléphone) → pour s-flotte (ou s-realtime). NON routée.
- P023-D1 (montants Kraftstoff à l'Einsatzleitung, interrupteur kraftstoff:geld_einsatzleitung_maske) → s-flotte (migration) + s-droits (matrice). Rien fait.
- S-RT-04 (schreib_quittungen jamais purgée) : purge = DELETE → décision, laissée. S-RT-07 miroirs kv_version → s-droits.
- R2 s-edge (admin-accounts delete/ersetzt suppriment un compte) : question posée à A dans le RENDU s-edge.

## Décisions prises par moi
- PR-gf-c-12 : serveur inchangé, l'écran s'aligne (analogie décision 10).
- 425100 : acceptée avec réserve (staging d'abord, compte des policies relevé).
- Bancs existants touchés par s-edge (2 lignes) : laissés au jugement de l'assembleur, signalés.

## Contradictions relevées (passées à M2, non tranchées par moi)
Lot L revert ca9c91d7b4 oui/non ; 7 fautes dites BLOQUANT hors des 4 de REPRISE §6 ; P001-4/5 sans wagon.

## Compteur (fautes trouvées / corrigées par SQL ou edge / rendues à A / restantes) — sources : RAPPORT des branches m2/s-*
paie 5/1/1/4 · chantier 1/0/0/1 · flotte 0/0/0/? · komm ≥1 + 10 migrations non relues · droits 2+/0/0/all · index 24/3/3/21 (18 routées en JS) · temps réel 7/3/3/1 · edge 19/15/15/4.
