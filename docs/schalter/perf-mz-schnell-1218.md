# `perf:mz_schnell_1218` — « Mein digitaler Zwilling » s'ouvre plus vite (VITESSE 4, V2-MZ)

Ordre du Chef (19.12.2026) : « écrans du jumeau ultra rapides au démarrage ». Clé client `read_from["perf:mz_schnell_1218"]`.
Seul « an » allume ; carte absente, illisible ou toute autre valeur = AUS : le code d'hier, octet pour octet.
Lue par `src/modules/tagesbericht/mzGeteilt1218.js` (`mzSchnellAn`).

**Empfehlung: an** — rien n'est écrit, envoyé ni affecté ; mêmes lectures, mêmes droits, même écran.

**Profil** : jedes Profil mit „Mein digitaler Zwilling“ (Büro). **Lohn/Projekte : manuell, auf Wunsch des Chefs** — la paie n'est pas lue.

## Le défaut (mesuré)
À l'ouverture de « Mein digitaler Zwilling », la même lecture serveur `tagesbericht_mein_zwilling_lesen` partait 2 à 3 fois
au même moment : l'écran (`tagesbericht/components/MeinZwilling.jsx`, épinglé), le bloc V2 (`v2/ansicht/mz/host.jsx`) et,
Planspiel allumé, la ville (`planspiel1215/host/quellen.js`) — tous par `tagesberichtRepository.meinZwillingLesen()`.

## Ce que fait la clé
| AUS (défaut) | AN |
|---|---|
| chaque demande = un appel serveur | un appel EN VOL est partagé : ceux qui arrivent pendant qu'il court reçoivent sa réponse, chacun sa copie |

Rien n'est gardé après la réponse (« Erneut prüfen » relit le serveur) ; jamais d'une personne à l'autre (la personne
connectée fait partie de la clé) ; une erreur est partagée puis oubliée.

Allumer : `read_from["perf:mz_schnell_1218"] = "an"`. **Rückweg** : la remettre à « aus » (ou l'ôter).

## Banc
`src/modules/tagesbericht/__tests__/mz-schnell-1218.test.js` (AUS : 3 appels ; AN : 1 ; copies ; rien gardé ; changement de compte ; erreur).
Mesure AVANT/APRÈS : `docs/plan-1217/MESURE-VITESSE4.md`, section MZ.
