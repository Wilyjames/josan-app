# Wily : tout comprendre, tout répondre, tout faire (ordre du Chef, 24.12., 21:39)

Mot du Chef : « wily doit etre capable de tout repondre et de faire tout les aufträge il doit etre capable de comprendre tout les vocabulaire..il doit meme etre trainiert poour pouvoir repondre efficassement a tout dans l app »

Dernier compte connu (S1, après-midi) : 413 réponses sur 507 phrases libres, 37 pas comprises ; 41 comparées à la base : 31 justes, 4 fausses, 1 à côté, 5 pas tranchées. MA-1 (21:37) : 93 justes sur 120 phrases jamais vues.

## Le but, mesuré
- 95 phrases neuves sur 100 comprises au premier passage, dans chaque profil ; zéro réponse fausse. Pas sûr : Wily demande « Meinst du … oder …? » avec deux boutons, jamais « nicht verstanden » tout seul.
- Toute donnée visible à l'écran peut être demandée ; tout bouton de l'app peut être dit (une carte, un « Ja », Rückgängig).

## Qui fait quoi
| Part | Fenêtre | Travail |
|---|---|---|
| 1. Tout répondre | S1 | La carte complète : chaque écran, chaque champ, chaque nombre de l'app, par profil → la question existe ? Liste des trous, puis combler. Compte neuf des 507 + 41 d'abord. |
| 2. Tout faire | S2 | La même carte pour les gestes : chaque bouton qui écrit → l'ordre existe ? Liste des trous, puis combler, avec A1 (plan), Z3 (QM), A6 (Verwaltung), A4 (Material, Fuhrpark), Z4 (Lohn) pour leur domaine. |
| 3. Tous les mots | MA-1 | Le dictionnaire : mots du Bahnbau et du bureau, abréviations, synonymes, dialecte, fautes de frappe, langage parlé, six langues ; règles générales, pas phrase par phrase. Une seule table, lue par le micro, le clavier et l'IA. |
| 4. L'IA qui comprend | S5 | `assistent-ki` est installée en test et en production (Cloudflare Workers AI, noms remplacés avant l'envoi), mais ne reçoit que quelques exemples fixes (KI_BEISPIELE). La nourrir : les 30 à 40 phrases du catalogue les plus proches de la question, pour ce profil ; mesurer plusieurs modèles sur le test avec des phrases inventées ; enlever le plafond de 40 appels ; réponse sous 3 s ; elle traduit la phrase, elle ne calcule et n'écrit rien. |
| 5. Apprendre tout seul | A5 | Ce que Wily n'a pas compris se garde (noms remplacés, rien de la santé), compté. Écran dans l'Administration : « Das hat Wily nicht verstanden », un clic « das heißt … », et toute la firme profite. Si la personne reformule et que ça marche, Wily propose lui-même le lien. Migration 20261224013300. |
| 6. La voix | FONCTIONS-2 | Les mêmes mots au micro : noms, chantiers, heures ; compte des ordres bien compris sur 60. |
| 7. Le bouton qui résout | SMART-1 | Chaque réponse qui montre un problème a sa solution. |
| 8. L'examen | Z0 | Des phrases neuves écrites par des agents qui n'ont pas lu le code : 16 profils × 60, notées juste / faux / demandé / pas compris contre la base du banc. Un tableau par passage dans WILY-EXAMEN-1224.md ; les échecs vont à la part 1, 2, 3 ou 4. On recommence avec des phrases neuves jusqu'au but. |

Règles déjà données : droits de la liste acceptée (ni paie ni santé hors profil), « Ja » avant d'écrire, un niveau du Zwilling ne change pas par une phrase, Lexoffice jamais automatique.
Base : c4/zug36-stand-2125. Chaque part livre un sha dès qu'un morceau est bon, sans attendre la fin.
