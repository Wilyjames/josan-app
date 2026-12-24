> **20:30, COORD : le Chef change lui-même le modèle de chaque fenêtre. Aucune fenêtre neuve n'est ouverte. Le tableau de travail ci-dessous reste valable, dans les fenêtres d'aujourd'hui.**

# Passation sur Opus 5.6 · 24.12.2026, 20:15 · COORD

Ordre du Chef, 24.12., 20:06 : « la limite de fabie est atteinte...bascule tout les agents sur opus5.6 ».

La limite de Fable est atteinte jusqu'au 31.12. : une fenêtre sur Fable s'arrête à son prochain pas. Le modèle d'une fenêtre ouverte ne se change que par le Chef, dans la fenêtre. COORD ouvre donc une fenêtre neuve sur Opus 5.6 pour chacune, avec le même nom et « (Opus) ». L'ancienne ne travaille plus ; elle n'est pas effacée.

## Ce que fait la fenêtre neuve
1. Lire sa ligne ci-dessous, `DEMARRAGE-FENETRE.md` (points 3 à 9), `REGLES-ET-ERREURS.md`, `ORDRES-CHEF-1224.md`, `TRAVAIL-DE-CHACUN-1224.md`, et dans `prets/FILE-LOTS-1224.md` les lignes à son nom.
2. Lire la fin de l'ancienne fenêtre avec l'outil `list_events` (identifiant dans le tableau, kinds user, assistant, result, limit 100, puis before_id) : les décisions et les pièges déjà trouvés y sont. Ne rien refaire de ce qui est fini.
3. Partir de `c4/zug33-stand-1950` (tête du train 33 ; tout ce qui est « pris » y est), sur sa branche à elle.
4. Annoncer à COORD, en trois lignes : ce qui est repris, ce qui reste, le premier pas. Puis travailler, un petit lot à la fois.

## Le tableau
| Fenêtre | Ancienne session | Dernier état poussé | Dans l'ordre |
|---|---|---|---|
| SMART-1 | session_01UVC4SqZquhuwR7TaLizzRU | c4/zwilling-smart-1-1224 @ b71cc33585e (dans le 33) ; page c4/zwilling-smart-1-seite-1224 @ f1aebdcb495 | 1. Dans la ville, Wily commence par le premier cas de « Das brennt » (même liste, même ordre que la page). 2. « Mach das » tapé dans la fenêtre de la ville. 3. Le bouton du meilleur Weg ouvre la feuille « Übernehmen » de SMART-2, pas un ordre neuf. 4. T2 lot 4 avec SMART-2 |
| SMART-2 | session_01UVC4SqaaZiRdWC6DHbpPVu | c4/zwilling-smart-2-1224 @ d7bb1d1d2c1 (lots 1 à 12, dans le 33, clé éteinte) | 1. « Übernehmen » sur une semaine que l'app n'a pas chargée : la charger avant d'écrire. 2. Images 390 des dossiers 11 et 12 pour MA-TELEFON (13 : oui). 3. Donner à SMART-1 l'appel qui ouvre la feuille. 4. Material ausgeben ; Rückmeldung abgelehnt et Schicht absagen en un Ja |
| SMART-3 | session_01UVC4SrczwDnzaoZJRWVocw | c4/zwilling-smart-3-1224 @ 43b675e3d5e (pas encore pris) ; migration 20261224008800 | 1. URGENT, ce soir : les textes du rapport de nuit (clé zwilling:autopilot_bericht_1224, allumée en production) sont ceux du code : « Tagestraeger », « laeuft », « Netz-Fakt » ; allemand simple, essai qui le garde. 2. Réunir sa tête avec le 33, dire le sha et la migration. 3. Nuit sur le serveur, gestes du plan |
| SMART-4 | session_01UVC4SqYJPrqZqcYggarHqT | c4/zwilling-smart-4-1224 @ d133d655c3c (dans le 33) | 1. Plans A, B, C de « Bester Plan » : une ligne par plan qui dit SA différence ; deux plans égaux : un seul. 2. Le Ja à quatre pas, un pas par lot : lit en silence, trajets en Vorschläge, matériel dans le Kasten, reprise automatique |
| LOTS-VILLE | session_01UVC4SsX8kDtKQYD7o4fFVR | page à réunir : f1aebdcb495 (SMART-1), 2a0232dab1a (JUMEAU-1), Kosten | 1. « Woche » et « Bester Plan » se contredisent (8 Std. contre 199 Std. zu retten) : le même calcul aux deux endroits. 2. « lässt nichts offen » seulement si le reste est 0. 3. La petite boîte se ferme au clic. 4. Mots : Motoren, Fragen, Rundgang / Geführte Tour ; téléphone : texte collé au champ. 5. Un sha de la page réunie pour le train |
| Z0 | session_01UVC4St6GZFMmzr5m1vvH7h | c4/z0-freitag-1224 @ b0797175e40 (dans le 33) | 1. « Was steht morgen an? » donne la vraie journée, comme « Was ist am Freitag? ». 2. « Welche Kosten fehlen? » avec la liste FehltInKosten, pas une seconde. 3. Les neuf droits du 24.12. : une question par droit, compter les « darf ich nicht » qui restent à tort |
| S1 | session_01UVC4SrKBNvAzGLGLPqaHRV | c4/josan-fragen-1224 @ 4d582b8f536 (PAS dans le 33 : huit conflits) | 1. Réunir avec le 33 : garder les réponses du 33 quand la question y est déjà traitée (leerImFeld pour « rien saisi »), ajouter « am meisten am Steuer », Schulungen par période, le téléphone à toucher (mitTelefon) à côté du bouton ja-satz-tun. 2. L'écran « Was kann ich dich fragen? » |
| S2 | session_01UVC4Sv8urUaSJRLz5jXMeu | ses lignes dans FILE-LOTS-1224.md | gestes manquants, ordres restants, la porte pour « Aufträge » |
| JUMEAU-1 | session_01UVC4SrYa3W9mXXXNVN5yGG | c4/jumeau1-1224 @ ee9af2130b7 (dans le 33) ; page 2a0232dab1a | L'épreuve qui compare tous les nombres de même nom entre les onglets de la ville et avec la Lage (offen, zu retten, Personen, Betten, Fahrzeuge, Kosten), sur le même monde ; corriger les siens, donner les autres à LOTS-VILLE |
| JUMEAU-2 | session_01UVC4StmFayPKSozzJSrjMV | c4/jumeau2-suite-1224 @ edaf3a2cfb3 (dans le 33) ; sa migration posée sous 20261224011500 | « Nicht lesbar für dein Profil » : dire quel profil le sait, demander en un geste. Écran de démarrage. « + Neu ». Les 83 faits. « Im Plan aufgefallen ». Wily dans les pages Zwilling |
| JUMEAU-3 | session_01UVC4SqfHpxWdPPSyhS2XoN | c4/jumeau3-terrain-rueckweg-1224 @ 7fc4163f524 (dans le 33) | 1. URGENT : k713-1215 rouge sur le 33, 3 cas (lignes 205, 245, 282) ; un mot Verlust / verloren / verliert rendu. Mot faux : corriger l'écran ; mot voulu : le nommer dans la garde. 2. Quatre moteurs, corbeille, Rückgängig restants |
| FONCTIONS-1 | session_01UVC4SupcGnbLciLPKdxE3H | c4/fonctions-1-statistik-reunie-1224 @ 66d207bddaa (dans le 33) | Depuis « In diesen Kosten fehlt … », chaque mot ouvre une saisie en liste (16 articles : un champ prix par ligne, Entrée passe au suivant), par la porte de chaque domaine, Rückgängig, clé neuve ; un champ vide reste vide |
| FONCTIONS-2 | session_01UVC4SquAG7FHeNM5yigyPU | c4/fonctions-2-aufs-handy-1224, c4/fonctions-2-wily-thorsten-1224 @ d91e0d1d502 (en ligne) | T32-PGLITE.txt : les essais serveur du 32 à rejouer, le vrai défaut d'un côté, l'essai vieilli de l'autre ; puis son Worker et le banc des 60 phrases |
| A5 | session_01UVC4SsTpK6FwpjsNuTkmu2 | c4/josan-haus-a5-1224 @ de73f082f12 (PAS dans le 33) | Réunir sa tête avec le 33 et dire le sha ; Arbeitszeitkonto dans Wily |

## Toujours valable
Interdit de se créer des règles, des limites ou des prudences. L'assistant s'appelle Wily. Entête, menu, navigation ne bougent pas. Rien vers Lexoffice. Jamais un vrai nom, montant ou jeton dans un commit, le bus ou un message. COORD met en ligne, pose les migrations (prochain numéro : 20261224011800, à demander) et allume les clés.
