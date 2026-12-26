# FONCTIONS-2 · accent fort : deux pistes mesurées

26.12.2026, hors ligne, même modèle Whisper turbo que Cloudflare (version int8), voix fabriquées, aucun quota. Bureau : 16 phrases écrites avant le réglage, 6 voix à accent. Mitarbeiter : 24 phrases connues d'anciens essais, 4 voix. 96 sons chacun. Sous −1 de confiance, le texte est vidé comme sur le serveur.

## A. Aide à l'écoute selon le profil, sans nom
| | aide d'aujourd'hui | aide du profil | gagnées / perdues | p |
|---|---|---|---|---|
| Bureau, toutes | 22 | 28 | 7 / 1 | 0,07 |
| Bureau, sans les phrases proches de l'aide | 16 sur 66 | 17 sur 66 | 2 / 1 | 1,00 |
| Mitarbeiter, toutes | 22 | 28 | 8 / 2 | 0,11 |
| Mitarbeiter, sans les phrases proches de l'aide | 18 sur 80 | 21 sur 80 | 5 / 2 | 0,45 |

**Lecture** : au bureau, le gain vient presque tout des phrases qui ressemblent à l'aide. Pour une phrase vraiment neuve, aucun progrès prouvé. Les p comptent chaque son comme indépendant, ce qui est trop favorable. Bon seulement pour y mettre les questions les plus fréquentes.

## B. Deuxième lecture avec un dictionnaire, tant que le moteur de l'appareil n'est pas là
Le juge `fernSatz1225.js` sait déjà rapprocher les sons, mais sans dictionnaire il croit que « Werfeldtote » est un mot. Aide d'aujourd'hui, appareil muet, dictionnaire de remplacement (`wordfreq`, 120 000 mots) :
| | juste | bon bouton | deux mauvais boutons | texte faux gardé | pas compris |
|---|---|---|---|---|---|
| Bureau, sans | 24 | 4 | 9 | 35 | 24 |
| Bureau, avec | 28 | 1 | 14 | 20 | 33 |
| Mitarbeiter, sans | 29 | 13 | 6 | 33 | 15 |
| Mitarbeiter, avec | 38 | 6 | 13 | 19 | 20 |

**Lecture** : presque moitié moins de textes faux, mais juste + bon bouton ne bouge presque pas (28 → 29, 42 → 44), et il y a plus de mauvais boutons. Ne compte que pour les premières phrases, avant que le moteur de 47 Mo soit chargé.

## Conclusion
Aucune des deux ne règle l'accent fort. Ces voix fabriquées exagèrent peut-être l'accent : je ne sais pas si 22 sur 96 ressemble à une vraie personne. **Le pas utile est une vraie voix** : dix minutes de vraies phrases, avant tout autre réglage.
Outils et bruts : `outils/FONCTIONS-2/echt-1226/` (`hBN.json`, `hN3.json`, `zaehl.mjs`, `paar.py`).
