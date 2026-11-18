# RAPPORT m3/lenteur-1118 — « toute l'application est devenue lente » (M3.lent, 18.11)

Ordre du propriétaire : savoir pourquoi tout est lent, vérifier TOUTE l'application (chaque Abteilung, chaque module,
côté Mitarbeiter et côté Dispo, et les interrupteurs), corriger. Base : asm/hf-1129c-cand3 @f42bf423ec (prod actuelle),
comparée à origin/hf/1125 @272d4f03fd. Local seulement (vite, Playwright, faux Supabase du boot-bank). Droits : aucun.

## Verdict en une phrase
En local, la prod actuelle n'est PAS plus lente que hf/1125 : même paquet, même CPU, mêmes requêtes, rien qui tourne
au repos. La lenteur vue par le propriétaire ne vient donc pas d'une régression du code client entre les deux ; elle
n'a pas pu être reproduite ici. Aucun correctif de code applicatif n'est livré (corriger sans cause mesurée aurait été
un pari). Ce rapport livre les mesures, les bancs, et les contrôles à faire là où je n'ai pas accès (prod).

## Mesures (cause cherchée → preuve → chiffre)
| question | banc | hf/1125 | f42bf423ec |
|---|---|---|---|
| paquet JS (vite build) | taille dist/assets | 115 fichiers, 24,31 Mo, 5,75 Mo gz | 121 fichiers, 24,70 Mo, 5,90 Mo gz (+2,6 %) |
| CSS | idem | 376 Ko / 52,7 Ko gz | 387 Ko / 54,5 Ko gz |
| Dispo, 18 Abteilungen, CPU par changement (démo, à chaud, interrupteurs éteints) | banc-dispo.cjs | 5 589 ms au total | 5 454 ms |
| idem avec la carte prod (483 clés « an/ein » de prod-karte-hf1124d.json injectées) | banc-dispo.cjs | 5 743 ms | 5 717 ms |
| Mitarbeiter, 6 onglets, CPU par changement (démo, carte prod) | banc-ma.cjs | 399 ms au total | 447 ms (30–160 ms par onglet) |
| CPU au repos, 10 s sans geste (Dispo) | repos.cjs | 25 ms | 27–30 ms |
| démarrage Mitarbeiter, faux Supabase, 120 MA | boot-bank | 17 requêtes au menu, 28 au calme, 203 Ko | 17 / 28 / 203 Ko |
| Mitarbeiter, requêtes par onglet (2e passage) | boot-bank + tour | Heute 8, Plan 2, Stunden 3, Team 10, Tank 9, Material 2 | identique |
| Mitarbeiter, build de prod, CPU ×4, RTT 150 ms : clic → premier changement d'écran | boot-bank | — | 21–143 ms ; l'écran n'attend pas le réseau (pareil à RTT 400 ms) |
| Dispo, build de prod, CPU ×4, RTT 150 ms, somme « clic → gros changement » des 18 Abteilungen | boot-bank | 6 163 ms | 7 294 ms (écart = bruit de Verwaltung & System, 2 994 contre 4 458 ms sur un passage) |
| démarrage Dispo (master) | boot-bank | 17 req au menu, 57 au calme | 18 / 57 |

## Les interrupteurs (app_config)
- La carte est lue UNE fois au démarrage puis toutes les 5 minutes (une requête, 4 lignes) ; `schalterAn()` est une
  lecture en mémoire. Pas de lecture par rendu ni par écran (src/data/backendFlag.js, ladeKonfig).
- Coût mesuré des clés allumées : +2 à +5 % de CPU par changement d'Abteilung (5 454 → 5 717 ms). Pas la cause.
- À savoir : chaque CHANGEMENT de la carte vide le cache de lectures de tous les postes dans les 5 minutes
  (queryClient.js, cacheQuelle). Les jours où l'on bascule beaucoup de clés, chaque poste relit tout à chaque bascule.

## Points lourds en valeur absolue (présents AUSSI dans hf/1125 — pas une régression)
Monde du banc : 120 MA, build de prod, CPU ×4.
1. Verwaltung & System : 20 700 nœuds, 3,4–4,1 s de tâches longues. Avec la carte prod en démo l'écran tombe à
   2 240 nœuds / 0,4 s : à confirmer en prod.
2. Disposition : `rpc dokumente_koepfe_stand_seit` rend la liste ENTIÈRE (8 Mo dans le monde du banc ; 2,2 Mo relevés
   en prod le 15.11) dès que le serveur répond « ganz, zug null » (état des têtes pas « frais ») ; 1,0–1,2 s de tâches
   longues. À VÉRIFIER EN PROD (lecture seule) : la réponse porte-t-elle un `zug` non nul ? Sinon chaque poste Dispo
   retélécharge tout à chaque rechargement.
3. Lohn & Gehalt : 0,9–1,2 s de tâches longues à l'ouverture (calcul de paie : pas touché, signalé à M3).
4. Personal : 5 677 nœuds, 0,65–0,7 s. Controlling : 0,63 s. Unterkunft : le contenu arrive après le réseau (0,8–0,9 s).
5. Kraftstoff : 7 s d'activité = le voyant d'alerte qui pulse 3 fois (voulu, ~70 ms/s).

## Ce que je n'ai pas pu mesurer (hors de ma portée : prod)
- Le temps de réponse réel du serveur (Supabase) : si chaque requête passe de 150 ms à 1 s, tout devient lent sans une
  ligne de code changée. À regarder : p95 de `app_state_eigen_viele_lesen`, `kv_tabellen_lesen`, `plan_woche_lesen`,
  `team_*`, `dokumente_koepfe_stand_seit` ; CPU de la base ; déclencheurs de miroir (34 miroirs allumés).
- Le nombre de déploiements : chaque hotfix change les noms de fichiers ; chaque appareil retélécharge alors le paquet
  (5,9 Mo gz) et se recharge. Plusieurs hotfix par jour = démarrages lents répétés sur téléphone.
- Les clés allumées APRÈS le relevé hf1124d (la carte compte ~930 clés, le relevé 851) : je n'ai pas leur liste.

## Outils livrés (scripts/lenteur/1118/, aucun code applicatif touché)
- banc-dispo.cjs, banc-ma.cjs : CPU par changement d'Abteilung / d'onglet, avec injection facultative d'une carte.
- repos.cjs : CPU au repos + profil. prof-vue.cjs, prof-top.cjs : profil CPU d'une vue.
- Défaut du boot-bank relevé (non corrigé ici) : son sélecteur de menu ne connaît plus la barre du Mitarbeiter
  (`nav.mx-tabbar button, aside.mx-side nav button`) → le tour MA visite 0 vue.
