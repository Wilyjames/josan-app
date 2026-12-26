# FONCTIONS-2 · la preuve du micro avec le VRAI serveur

26.12.2026, 13:45 à 14:20. Base de TEST seulement, compte d'essai `.invalid`, voix fabriquées. **40 demandes** en tout au vrai Cloudflare (31, puis 9). Rien en production.
Mesuré avec la fonction `wily-hoeren` posée au TEST le 25.12. Elle ne rend pas `guete` : la version « 2026-12-26.1 » n'y est pas encore.

## 1. Vingt phrases, vrai serveur
| Groupe | Phrases exactes | Mots justes |
|---|---|---|
| sans accent (homme, femme), calme et bruit | 8 sur 8 | 35 sur 35 |
| avec accent (français, turc, polonais, arabe), calme et bruit | 4 sur 12 | 37 sur 52 |
| calme | 5 sur 10 | 36 sur 44 |
| bruit de chantier, 5 dB | 7 sur 10 | 36 sur 43 |
| **tout** | **12 sur 20** | **72 sur 87** |

C'est le texte du serveur SEUL. Dans l'app, l'appareil et le serveur jugent ensemble. Une seule faute par phrase et par voix : ce sont des indications, pas des taux.
Fautes : « Werfelt heute? », « am Montauk », « I. Obgetan. », « Ich komme zu Schicht. », « Wegbeu ich den Tankbeleg ab? », « am Samstagarbeiten », « Wie viele Stunden habe ich. », « Mishmahifayirabin. »

**Temps de réponse**
| Où tourne la fonction | Demandes | min | milieu | max | au-dessus de 3 s |
|---|---|---|---|---|---|
| États-Unis (là où est ce conteneur, base à Francfort) | 20 | 1,6 s | 3,3 s | 6,5 s | 11 |
| Francfort (comme pour une personne en Allemagne) | 8 | 1,4 s | 2,4 s | 5,5 s | 3 |

Notre propre code prend environ 0,25 s à Francfort ; le reste est Cloudflare.

**Cause trouvée** : l'app n'attendait que 3 s. Au-delà, le texte du serveur était jeté, et après deux fois de suite le serveur n'était plus demandé pendant une minute. **Réparé** : 7 s (d'abord 5,5 s, voir partie 4) si l'appareil n'est pas sûr de lui, 8,5 s s'il n'a pas encore son moteur. S'il est sûr, il répond tout de suite, comme avant.

## 2. « Was ist heute wichtig? » pendant que la page de la ville se renouvelle
- Fenêtre « Wily fragen » : la réponse n'est pas perdue. Avec le vrai serveur : texte juste en 2,8 s, réponse affichée.
- Panneau Smart, renouvellement forcé juste après la phrase, app lente (2,5 s) : **deux vrais défauts**, vus tels quels sur la page d'avant.
  1. La réponse s'affichait, mais Wily ne parlait plus et ne réécoutait plus.
  2. À la deuxième question, la réponse se perdait : « Ich schaue in die Stadt … » restait pour toujours.
- **Réparé**, rejoué : 6 questions sur 6 arrivent, toutes encore marquées comme parlées. Ces essais-là : serveur simulé.

## 3. Quota vide (429)
Le 429 est **simulé dans le navigateur**, avec la réponse exacte de la fonction : vider le vrai quota aurait coupé Wily pour tout le monde.
- Avant : appareil prêt, il prenait le relais sans le dire. Moteur pas encore chargé : **la phrase était jetée**, avec « Bitte Netz und freien Speicher prüfen ».
- Après : la phrase attend le moteur de l'appareil (30 s au plus), la réponse arrive, et l'écran dit « Wily hört gerade nur auf diesem Gerät zu. Sprich bitte langsam und deutlich. » Image : `FONCTIONS-2-kontingent-leer-1226.jpg`.

## 4. La version « 2026-12-26.1 » (posée au TEST à 13:14 UTC), 9 demandes, mêmes sons
| Phrase | avant | « .1 » | guete | temps |
|---|---|---|---|---|
| Wer fehlt heute? | Werfelt heute? | Werfeldtote? | −0,81 | 5,9 s |
| Wer arbeitet am Montag? | … am Montauk? | **juste** | −0,46 | 2,3 s |
| Ich habe getankt. (bruit) | I. Obgetan. | Ich habe getan. | −0,42 | 6,5 s |
| Ich komme zu spät. (bruit) | … zu Schicht. | **juste** | −0,24 | 1,7 s |
| Wo gebe ich den Tankbeleg ab? | Wegbeu ich … | Ich will den Tankbeleg ab. | −0,40 | 1,7 s |
| Muss ich am Samstag arbeiten? | … Samstagarbeiten? | Ich muss ich haben, dass ich arbeiten. | −0,83 | 2,9 s |
| Wie viele Überstunden habe ich? | Wie viele Stunden … | Wie viele Stunden … | −0,72 | 4,9 s |
| Ich mache Feierabend. (bruit) | Mishmahifayirabin. | Ich mache Feierab. | −0,84 | 2,2 s |
| bruit seul | — | texte vide | — | 1,0 s |

Ces 8 phrases sont celles qui avaient raté : ce tableau ne dit pas si une phrase juste avant est devenue fausse. **Budget : 40 demandes, fini.**

## Ce qui n'est PAS prouvé
- Une vraie voix, un vrai téléphone, un iPhone.
- L'accent fort reste faible : 4 phrases exactes sur 12 par le serveur seul. Avec quota vide et accent fort, l'appareil seul peut écrire un texte absurde (« Ich habe getankt » → « Die appelliert dein »).

## Outils
`outils/FONCTIONS-2/echt-1226/` : `bau20.py` fait les 20 sons, `echt.mjs` les envoie, `teile.mjs` mesure les parts de temps sans toucher au quota, `bank-tausch.mjs` joue la ville (`WANN=bereit VON=tafel SPAET=2500`, `STATUS=429 VOSK=900`, `ECHT=1 REGION=eu-central-1 MAX=2`). Remplacer `/tmp/SCRATCHPAD`. Bruts : `echt20.json`, `echt8eu.json`.
