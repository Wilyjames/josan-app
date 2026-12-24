# La nuit sur le serveur, sans appareil ouvert (SRV2, avec ZWILLING-SMART-3, 24.12.)

## Mesuré au banc (calcul de `zwillingNacht/probe.js`, tête 9cfddd7193a)
Semaine inventée, 110 personnes, 56 Schichten, 40 véhicules, 12 maisons ; un jour joué = 66 pannes.

| | avec mémoire partagée | sans |
|---|---|---|
| Temps d'un jour | 5,0 à 5,8 s | 7,6 à 8,1 s |
| Une panne | 75 à 90 ms, la pire 281 ms | 115 à 125 ms |
| Processeur, tous fils | 7,1 à 9,4 s | 10,7 à 11,8 s |
| Mémoire du processus d'essai | 230 à 340 Mo | 140 à 240 Mo |
| Résultat | 97 Ko | 97 Ko |

Limites écrites par Supabase pour une fonction Edge : 2 s de processeur et 256 Mo par Worker, 400 s de durée (offre payante).

## Ce que ça veut dire
1. **D'un seul trait : non.** Il faut trois à quatre fois le processeur permis.
2. **La base ne fait pas ce calcul.** Elle ne fait que lire l'état et garder 97 Ko : le poids pour elle serait petit.
3. **En tranches : possible, pas encore prouvé.** 5 pannes par appel (environ 0,5 s au banc), une par minute, 14 appels par jour joué. La marge dépend du processeur de Supabase, à mesurer sur le projet de test.

## Comment la lancer
- pg_cron, une fois par minute entre 02:10 et 02:40 heure de Berlin, seulement s'il reste une tranche ; un verrou, jamais deux à la fois.
- La première tranche lit l'état et garde l'entrée ; les suivantes relisent cette entrée, pas les magasins.
- Une table fermée pour l'entrée et le résultat, vidée le lendemain ; une seule porte de lecture, selon les droits du plan.
- Une tranche qui échoue est rejouée une fois, puis le matin dit « nicht gerechnet », jamais « rien à signaler ».
- Au moment de la panne, le plan est rejoué sur l'appareil (déjà fait par SMART-3) : la nuit prépare, elle ne décide pas.

## Ce qui manque
- Le serveur ne sait pas encore lire le Wochenplan quand il est en tables (`serverQuellen.js`, « noch nicht angeschlossen »).
- Le poids du code du moteur dans une fonction (limite 5 Mo ou 20 Mo selon la façon de la déployer) : pas mesuré.

## Avis
D'abord le partage : le premier bureau ouvert le soir calcule, le serveur garde le résultat pour tous. Aucun calcul au serveur, même table et même porte que la vraie nuit. Ensuite les tranches, après une mesure sur le projet de test.
