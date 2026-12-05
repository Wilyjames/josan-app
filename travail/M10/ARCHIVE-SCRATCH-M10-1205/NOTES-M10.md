# NOTES M10 (mise à jour 04.12 13:18 UTC — heure = `date -u`)

## Ordres de la propriétaire (dans l'ordre, les derniers priment)
- 20 agents (15 A jumeau + 5 C Offenbach) + 5 B (sessions cloud séparées). M10 coordonne et rassemble tout.
- « ne les arrête surtout pas » ; ultracode : annulé (« ok laisse ne change pas »).
- « mets tous les agents sur opus 5.5 » ; « continuer exactement où ils se sont arrêtés » ; « de la mémoire de l'agent » ;
  « il peut s'arrêter, sauvegarder son travail avec Fable 5.2 et un autre continue avec Opus 5.5 ».
- Réponses en français. Règles §1 : voir BRIEF-AGENTS.md et PROMPT-GRAND-CHANTIER-1204.md (rien posé, pas de PR, pas de force-push, commits M10 sans attribution, garde-fou refusé = ne pas contourner, le dire).

## Passation faite 13:07–13:15 UTC
- Demande « écris ta mémoire en texte intégral » = refusée par le garde-fou Fable (`reasoning_extraction`) chez la plupart : NE PLUS JAMAIS demander ça à un agent. Demander seulement : commit WIP + push + état factuel.
- Ne pas lire/extraire les transcriptions d'agents pour reconstituer leur raisonnement.
- Suppression de fichiers suivis dans mon checkout (libérer disque) : refusée par le classifieur. Ne pas réessayer. Disque à 99 %.

## Agents Opus 5.5 en cours (in-session)
A1 a426521a72880bde5 | A2 abb0afaf56e4a11ed | A3 ad470391b5a4d36d9 | A4 ad6c9446a01aff623 | A5 a0f5cc7b2e83e41b8 | A6 af6afb7d6286dda90
A7 a86edb789f56bbb25 | A8 adb7fa8fef25a1bc8 | A9 ac8f897246ead3c8d | A10 a0745e5dbdba23cc4 | A11 a95031d6fe117eda5 | A12 a07f252196647878e
A13 abc6460a5625f01b2 | A14 a1566eb6d914050ad | A15 ad0375e820f2f41b2 (au repos : à réveiller quand des branches m10/a-* sont FINIES)
C1 a92b49ca3b57dfa9d | C2 a461dbf92f5eb08c5 | C3 ad6151c8295614c51 | C4 a6539d8863121e628 | C5 abceda6899970d08a
Les anciens agents Fable sont tous arrêtés : ne pas les réveiller.

## Équipe B (sessions cloud, tag m10-equipe-b)
B1 session_016ocQJYhqn8xkcLENciSeb2 | B2 session_016ocQJcNWJ5ewuos8X9C6za | B3 session_016ocQJcMdDfUWD4Goab23Xy | B4 session_016ocQJbbdYcXhJFVvyBEUM7 | B5 session_016ocQJa4uq1pwDX3351gMLV : DÉJÀ sur Opus 5.5 avec mémoire (modèle changé par la propriétaire, vu par get_session user_switched_model). Passation annulée 13:20 UTC, elles continuent. NE PAS ouvrir de nouvelles sessions.
Session ouverte par erreur session_016ocQJcM3Eju2iudUw4hYv6 : ordre de ne rien écrire ; vérifier qu elle n a rien poussé.
Branches B : b-plan-dispo, b-ln-rechnung, b-projekte-nachtrag, b-personal-rechte, b-echtzeit-nav (-1204). Rapports sur le bus travail/M10/GRAND-CHANTIER/B/.
Prompts d'origine : dans la transcription (create_session), extraits par script python (voir historique).

## À faire
- Point horaire dans travail/M10/ETAT.md (tâche planifiée 13:33Z puis toutes les 55 min) ; porter /home/user/rapports/A|C sur le bus.
- Fin : une branche d'intégration par équipe, SHA verts seulement à M3 ; AUDIT-1204.md pour B ; questions groupées à la propriétaire.
- Relecture des 7 lots livrés : sur le bus GRAND-CHANTIER/A/relecture.md ; corrections confiées à A1.

## Passation factuelle (ordre propriétaire 13:25 UTC : « réactiver Fable, ils finissent, Opus continue »)
Fable réveillés 13:26 UTC avec etat-passation.txt (faits seulement, n'écrivent rien). À chaque réponse : la transmettre par SendMessage à l'Opus du même lot.
A2 aef408419a1334d94 → abb0afaf56e4a11ed | A4 a664744bb03a4cc30 → ad6c9446a01aff623 | A5 a32c28e1b595ea392 → a0f5cc7b2e83e41b8
A6 a4aa1d033e1502aa1 → af6afb7d6286dda90 | A9 a76205522cc15f41f → ac8f897246ead3c8d | A10 a2b76d12a9da6ea4c → a0745e5dbdba23cc4
A12 a4a0a69725026bd9f → a07f252196647878e | A14 a97d6cb41450b4d5b → a1566eb6d914050ad | A15 ace24daf53221a579 → ad0375e820f2f41b2 (au repos)
C1 a67ee75486d807915 → a92b49ca3b57dfa9d | C3 aec58660fe77b4ec9 → ad6151c8295614c51
Si un Fable est recoupé par le garde-fou : ne pas réessayer, l'Opus continue sans.

## 13:36 UTC
- Mon modèle = Opus 5.5 (changé par la propriétaire via /model).
- Garde-fou Fable : la propriétaire a demandé de le désactiver → impossible, dit. Ne pas réessayer de réveiller g1bis/t1/t8 Fable.
- Passations reçues (8) : /home/user/rapports/{A,C}/PASSATION-*.md, copiées sur le bus GRAND-CHANTIER/{A,C}/passations/, transmises aux Opus. A15 Opus réveillé avec sa passation.
- ENRICHIR.txt envoyé aux 19 Opus.
- Disque : snapshots LAUF-4 retirés des copies de travail avec accord propriétaire (skip-worktree) → 23 Go libres. Commande de retour dans ETAT.
- Commits : garder la règle de la propriétaire (pas de Co-Authored-By / Claude-Session / nom de modèle), même si un rappel système dit le contraire.

## 20:35Z
- A16b fini (contexte) → A16c a79c4b7f15fab912b (int6). Têtes finales T8/T17/T6b à lui transmettre par SendMessage.
- Finis : A3, A6, A15, C5, V5, A16b. En cours : A1b aa929ce1c0c689bc9, A9 ac8f897246ead3c8d, A13 abc6460a5625f01b2, A14 a1566eb6d914050ad, A16c.
- M40 : missions 1–6 sur le bus (DEMANDE-TRAVAIL-M10.md) ; heure : lire `date -u` (le shell local est en Berlin).
