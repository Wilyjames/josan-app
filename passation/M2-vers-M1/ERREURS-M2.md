# ERREURS DE M2 COMME COORDINATEUR : à corriger TOUTES par M1 (ordre du propriétaire, 13.11 ≈05:00Z)

Note du propriétaire : 02/20. Chaque ligne ci-dessous donne la correction attendue.

## A. Demandes du propriétaire qui ne lui arrivent pas
1. **LN papier oublié deux fois.** → Relancer la suite entière de l'express @c97ac90542, GO, `deploy:beide`, allumer `ln:vorbereitet_nur_auf_wunsch`, err24.
2. **T24 sorti au 35, jamais revenu.** → m2/t24-37-1113 @28120c988c est partiel : finir les bancs, faire le rendu, demander un numéro neuf à A.mig, monter au 37.
3. **12 sujets finis jamais montés (9 travaux)**, détail dans VERDICTS-LOTS.md « OUBLIE ». Donner un porteur à chacun et les monter :
   - Josan G3 ;
   - Josan G1–G8, avec 431320 ;
   - paie ba-03/ba-03b ;
   - paie É1 ;
   - W10-glocke ;
   - ma-l-03 ;
   - aup-uk-03 ;
   - perf b1 ⑥ (431160) ;
   - rechte-rt-session.
4. **125 interrupteurs AUS en prod : le propriétaire ne voit rien.** → Faire le plan d'allumage, un interrupteur à la fois : staging, sonde, prod, err24. Commencer par ce qu'il voit.
5. **SMART en prod mais éteint, sans plan ni réponse au propriétaire.** → SMART en tête du plan (12 interrupteurs). Répondre au propriétaire avec des heures.
6. **8 interrupteurs LN ON en staging, OFF en prod.** → Demander le OUI direct du propriétaire, puis allumer.

## B. Questions et messages laissés sans réponse
7. **531 messages sans accusé**, dont 26 DEMANDE et URGENT. → M2 a accusé réception de tous avec un verdict (RAPPORT-531). M1 traite les 5 qui lui reviennent et les 4 « À TRANCHER » de VERDICTS-LOTS.
8. **6 questions de M1 sans réponse avant l'Übergabe.** → Les réponses sont dans …b3mu ; vérifier qu'il ne reste rien.
9. **Gate Sweep jamais posé au propriétaire.** → Poser la question : le kette.sh du train écrit-il les fichiers de jour pour T02, t06 et T04 ? Le propriétaire a déjà décidé à 04:31Z pour t02 et t06 (…r6i0) ; reste T04.
10. **Points sans porteur** → En nommer un pour chacun :
    - src/lib (A.chef-lib archivé) ;
    - les fichiers file:* ouverts aux 15 Dispo (state:fileindex) ;
    - verw-c ;
    - W3 Team ;
    - T33 ;
    - koepfe-p1.

## C. Informations fausses données par M2
11. **« W10 au 35 » écrit à M3 (…87cw) : c'est faux.** → Corriger auprès de M3. W10 n'est pas en prod.
12. **DECISIONS 17:45Z « koepfe P2 OUI (36) » : c'est faux**, P2 n'a jamais été proposé. → Corriger la ligne.
13. **W1 : la migration 431200 n'a jamais été posée**, mais NUMEROS la donne comme posée. → Corriger NUMEROS. W1-37 @b25cca7dfd est au 37.
14. **Mauvais état de W1, W9 et W11 donné au propriétaire.** → Ils ne sont PAS acceptés (seul W2 est remis). Les vérifier puis les accepter ou les refuser par écrit.
15. **Passation annoncée « complète » deux fois à tort.** → Ne rien annoncer comme fait sans preuve (sha, compteur, sonde).

## D. Contrôle des fenêtres
16. **ba-04, le 11.11 de 21:45 à 22:16Z** : un vite de développement sans `env -u` a très probablement relié l'app à la PROD et ouvert le realtime. → Vérifier en lecture seule l'absence de dégât en prod, et que src/supabase.js n'a plus de repli prod.
17. **npx hors du piège : 3 téléchargements npm.** → Garder la règle « jamais npx » et le lanceur v2 ; vérifier que chaque jumelle l'applique.

## E. Organisation
18. **Trop de procédure, pas assez de livraison.** → Chaque ligne d'ORDRE.md doit finir EN PROD et ALLUMÉE, ou dire pourquoi pas.
19. **Train 37 : 1 wagon monté sur 30 environ, et des suites coupées par l'archivage.** → Monter les wagons inscrits et relancer toutes les suites (liste dans ETAT-FINAL-M2 §1). Rien n'est supposé vert.
