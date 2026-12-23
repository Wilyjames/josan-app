# S2-HANDELN · FAIT / MANQUE (V5 §7.1 à 7.3), prouvé dans le code du 23.12.2026

Clé du lot : `josan:zwilling_eins_1223` (AUS = hier). Base lue : `c8df5beecde`.

## Déjà là avant ce lot
| Quoi | Preuve |
|---|---|
| Livre des ordres et « Später » sur le compte | migration 20261112420100, `smart/auftragRepository.js` |
| Question à un autre profil visible dans sa Lage | migration 20261112420300, `smart/relaisRepository.js` |
| Ordres permanents préparés au serveur toutes les 15 min | migration 20261112420400 (pg_cron) |
| Brouillon, contrôles, oui, compte rendu, retour en arrière | `assistent/handeln.js`, `lib/assistent/auftragLauf.js` |

## Ce qui manquait
| Nr | Manque | État |
|---|---|---|
| 1 | « Jeden Freitag um 15 Uhr: … » partait une fois au lieu de créer un ordre permanent | FAIT |
| 2 | Pause et fin d'un ordre permanent restaient sur l'appareil ; pas de cloche, pas de résultat | FAIT |
| 3 | Relais : question reposée avalée, faits perdus, deux réponses possibles, réponse visible seulement dans la cloche | FAIT |
| 4 | Le même brouillon pouvait partir de deux appareils ; un brouillon de la liste n'avait aucun bouton | FAIT |
| 5 | Seconde nouvelle après un retour en arrière : annoncée, sans bouton | FAIT |
| 6 | « Mach das rückgängig » pas compris | FAIT |
| 7 | La nouvelle envoyée portait toute la phrase de l'ordre, et la carte ne montrait pas le texte | FAIT |
| 8 | « Erinnere alle, die … » : aucun destinataire réel, donc bloqué | FAIT pour les non-confirmés, les Nachweise, le team d'une Baustelle un jour dit, et plusieurs noms |
| 9 | « Tausche A et B » : compris, toujours refusé | FAIT, le même jour seulement, avec retour |
| 9b | Dupliquer un jour, un Kasten, une semaine | Josan ouvre le plan et dit où le faire ; il ne copie pas lui-même |
| 10 | Une cinquantaine de phrases-ordres du catalogue ne font qu'ouvrir un écran | MANQUE : la personne fait le geste elle-même |
| 11 | « Erinnere mich … » et « Sag mir, wenn … » : notés, sans moteur ni cloche | FAIT pour un moment et pour l'arrivée d'un LN ; les autres conditions sont refusées avec leur motif |
| 12 | Poste partagé : liste d'une autre personne visible avant que le compte soit connu | FAIT |
| 13 | Ordres permanents, rappels et nouvelles : les nouvelles phrases de l'écran hors allemand | MANQUE |
