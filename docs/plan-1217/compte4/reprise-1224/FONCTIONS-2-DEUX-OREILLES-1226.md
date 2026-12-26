# Les deux oreilles ensemble : ce que Wily comprend (FONCTIONS-2, 26.12.2026)

Lot `ec937dc84a1d7877a7fa42b5fbd66e679f7326f8` (c4/fonctions-2-server-1225). On compte la phrase COMPRISE PAR WILY : il répond comme si la phrase avait été tapée. App montée, monde inventé, voix de synthèse. **Rien n'est parti chez Cloudflare** : le texte du serveur vient du même modèle (whisper-large-v3-turbo, copie allégée 8 bits) joué ici, sans l'aide des mots du métier, avec 1,2 s d'attente supposée.

## Les 60 phrases (59 comptent ; elles ont servi à régler le lot)

| | train 57 sans mon hotfix : juste | faux | avec le lot : juste | bonne lecture sur un bouton | question à côté | « pas bien compris » | faux |
|---|---|---|---|---|---|---|---|
| voix claire | 34 | 25 | 57 | 0 | 0 | 0 | 2 |
| bruit de chantier | 33 | 26 | 57 | 0 | 0 | 1 | 1 |
| accent français fabriqué | 9 | 48 (et 2 fois rien) | 49 | 2 | 2 | 4 | 2 |

Fin de la voix → question posée, milieu : 4,9 / 4,9 / 4,4 s avant, 2,5 / 2,3 / 1,9 s avec le lot (plusieurs mesures en même temps sur la machine).
Une partie des fautes « avant » vient de la copie du modèle jouée ici, qui dit parfois une phrase deux fois.

## Phrases neuves pour ce réglage de l'accent et de la décision (58 comptent, écrites par S5)

| | juste | bouton | à côté | « pas bien compris » | faux |
|---|---|---|---|---|---|
| voix claire | 56 | 0 | 0 | 0 | 2 |
| bruit | 54 | 0 | 0 | 1 | 3 |
| accent français fabriqué | 42 | 2 | 6 | 6 | 2 |
| accent turc fabriqué | 48 | 0 | 2 | 1 | 7 |
| accent polonais fabriqué | 48 | 2 | 1 | 3 | 4 |

Pas tout à fait neuves : leurs textes de départ ont été regardés pendant le réglage. À refaire avec des phrases jamais vues. Ratés connus avec accent : « Ich bin krank », « Ich habe getankt », « Ich brauche neue Handschuhe ».

## L'appareil sûr de lui
Quand l'appareil reconnaît une phrase entière de la maison, elle est juste 232 fois sur 243. C'est alors lui qui répond, et la voix ne sort pas.

## Réseau faible (réseau freiné, 0,9 s de calcul supposé, ancien envoi → nouveau)

| réseau, envoi | question 2,4 s | 5 s | 10 s |
|---|---|---|---|
| 5 Mbit/s | 1,2 → 1,0 | 1,4 → 1,0 | 1,7 → 1,1 |
| 750 kbit/s | 2,7 → 1,3 | 3,9 → 1,6 | 6,2 → 2,1 |
| 250 kbit/s | 6,4 → 2,0 | 9,9 → 2,9 | 16,8 → 4,6 |
| 100 kbit/s | 14,8 → 3,7 | 23,5 → 6,0 | 40,7 → 10,2 |

3 s suffisent donc avec le nouvel envoi jusqu'à 250 kbit/s pour une question courte. Au-delà, la réponse de l'appareil est déjà prête.

## Quota
46,6 neurones par minute de son, environ 2,5 par question. 38 personnes × 40 questions envoyées = environ 3 800 sur 10 000 par jour. Restent environ 6 200, moins au plus 1 200 pour le TEST : environ 800 appels d'assistent-ki (6 neurones chacun). Sans le lot (silences compris) : environ 4 700. Calculé, pas lu sur le compte.

## Pas prouvé
L'appel réel à Cloudflare ; une vraie voix d'ici ; un vrai téléphone . Les trois accents sont des voix de synthèse. Pas d'« avant » joué dans l'app pour les phrases neuves.

## Les phrases courantes des Mitarbeiter avec accent fort (26.12.)
Dans l'app du Mitarbeiter à 390, son joué dans le vrai chemin du micro, réponse du serveur rejouée (Whisper turbo local). 24 phrases (krank, getankt, Tankbeleg, Schaden, zu spät, Schicht bestätigen, Urlaub, Material fehlt, Unfall, Handschuhe, Vorschuss…) × 7 voix fabriquées. « Avant » = train 59.

| voix | avant : juste / bon bouton / à côté ou faux / pas compris | après |
|---|---|---|
| français a | 10 / 4 / 7 / 3 | 21 / 3 / 0 / 0 |
| français b | 12 / 1 / 6 / 5 | 19 / 5 / 0 / 0 |
| turc | 18 / 1 / 3 / 2 | 24 / 0 / 0 / 0 |
| polonais p | 18 / 1 / 5 / 0 | 24 / 0 / 0 / 0 |
| polonais q | 17 / 1 / 6 / 0 | 23 / 1 / 0 / 0 |
| arabe r | 12 / 2 / 5 / 5 | 17 / 7 / 0 / 0 |
| arabe w | 9 / 3 / 6 / 6 | 19 / 5 / 0 / 0 |
| **ensemble (168)** | **96 / 13 / 38 / 21** | **147 / 21 / 0 / 0** |

Temps entre la fin de la phrase et la réponse (milieu, par voix) : 1,8 à 2,6 s après, 1,9 à 3,6 s avant.

Ces 24 phrases et ces voix ont servi au réglage : ce n'est pas une mesure sur des phrases neuves. Les phrases hors sujet (« Der Hund bellt vor der Tür ») se comportent comme avant : elles peuvent encore ouvrir une carte à confirmer. Pas prouvé : vraie voix, vrai Cloudflare, vrai téléphone.

## Bruit de chantier et voix rapide (26.12., après-lot c1cbbc8670a)
Bruit fabriqué et continu (moteur, marteau, bip de recul), avant et après la phrase. Mêmes 24 phrases courantes, app du Mitarbeiter à 390, réponse du serveur rejouée avec 1,2 s d'attente.

| cas | essais | juste / bon bouton / à côté ou faux / pas compris, train 63 | ce lot |
|---|---|---|---|
| téléphone prêt, bruit 5 dB sous la voix (turc, polonais, français) | 72 | 48 / 18 / 3 / 3 | 50 / 17 / 2 / 3 |
| téléphone prêt, bruit aussi fort que la voix (allemand, turc) | 48 | 26 / 18 / 1 / 3 | 25 / 18 / 2 / 3 |
| téléphone neuf, bruit 5 dB sous la voix (allemand, polonais) | 48 | 34 / 7 / 7 / 0 | 32 / 13 / 3 / 0 |

Téléphone neuf, temps entre la fin de la phrase et la réponse, milieu : 8,9 s → 4,6 s. Le bruit du banc s'arrête 5 s après la phrase ; sur un vrai chantier, l'ancien aurait attendu plus longtemps, jusqu'à 30 s.
Voix rapide, mesurée avec ab05a125fdb : 120 essais, 116 justes, 3 boutons, 1 faux.
Bruit seul, personne ne parle : « Ich habe nichts gehört », aucune carte (8 sons).
Reste : bruit aussi fort que la voix avec accent, surtout des boutons ; accent français dans le bruit, 3 sur 24 pas compris.

## 24 phrases NEUVES des Mitarbeiter, accent fort (26.12., jamais vues pendant le réglage, rien réglé après)
Écrites avant toute écoute, mêmes sept voix fabriquées, app du Mitarbeiter à 390, c1cbbc8670a, réponse du serveur rejouée.

| voix | juste | bon bouton | à côté | faux | pas compris |
|---|---|---|---|---|---|
| français a | 9 | 1 | 1 | 3 | 10 |
| français b | 5 | 1 | 4 | 6 | 8 |
| turc | 13 | 1 | 1 | 6 | 3 |
| polonais p | 16 | 1 | 2 | 4 | 1 |
| polonais q | 14 | 1 | 3 | 6 | 0 |
| arabe r | 7 | 0 | 2 | 2 | 13 |
| arabe w | 3 | 0 | 3 | 4 | 14 |
| **ensemble (168)** | **67** | **5** | **16** | **31** | **49** |

Compté strictement : 4 essais ont en fait la bonne carte ou un bouton de même sens. Beaucoup de « faux » sont une carte « Nachricht an das Büro » avec le texte mal entendu ; rien ne part sans « Ja ».
Sur les 24 phrases connues, mêmes voix : 147 justes, 21 boutons. La différence vient de la liste courte des phrases courantes : ce qui n'y est pas est mal entendu avec un accent fort.
