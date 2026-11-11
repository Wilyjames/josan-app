# DELTA 32n — prod 34e8932e3e (express 32l + 32m + 32n depuis cb69b5f7e8)

Fait par M2.chef-preuves, 12.11, fini 23:20Z.
- 32l : hotfix Team (au bureau, la barre de rubriques s'ouvre REPLIÉE, ordre de Wilfrid ; pastille = somme des non-lus) + F-PLAN-09 (planKopie jsonb).
- 32m : l-refus-5 (P100-10 × 050-F8 côté lib) + l-zero-3.
- 32n : terrain M1 ba-06/08/09/10.

59 fichiers, dont src/lib (globalSuche, planKopie, startTag, demoData).

## Méthode
Rejeu complet : 379 bancs + 23 entrés = 402. Worktree détaché @34e8932e3e ; 2 voies ; BANK_TMP neuf par banc ; comparaison avec les derniers résultats (32h, 32i, 32j, 32k). Les bancs à plusieurs fautes sont lus test par test.

## Résultat : 402 bancs → 332 verts, 70 rouges
- **1 vert → rouge : preuves-1111/p027-team-einsatzleiter-browser.rouge.** Ce n'est **pas une régression**.
  - P027-1 (sa faute PROUVÉE) reste verte.
  - Rouges : P027-2 et P027-5, en TimeoutError, parce que le banc clique « Meldungen » / la recherche sans déplier la barre de rubriques. Depuis le hotfix Team (32l, voulu par Wilfrid), Team s'ouvre au bureau barre REPLIÉE.
  - Contrôle local (copie du banc non commitée, qui clique d'abord le chevron team.kopf.umschalten ; assertions inchangées) : P027-2 et P027-5 **2/2 VERTS**.
  - P027-2 reste PROUVÉE. **Le banc est à adapter** : son porteur (preuves v06) doit ajouter le geste « déplier la barre ».
  - P027-5 (pas dans ce train) est verte ainsi, mais elle reste comptée PDCT jusqu'au banc adapté.
- 5 rouge → vert (bancs .rouge des fautes qui suivent).
- 23 bancs entrés. 21 sont verts. 2 sondes .rouge.mjs neuves de M1.ba-10 sont ROUGES ; ce sont des fautes hors compte, voir plus bas.
- Non-régression des PROUVÉES : 0 régression. 266 vertes par banc entier ; 046-5 et P075-5 inchangées ; P027-1 vue ci-dessus.

## Nouvelles PROUVÉES (+7)
- Depuis « pas dans ce train » (3) :
  - 050-F8 : l-refus-5/p050-papierkorb-nur-mit-recht 4/4.
  - P083-F2 : p083-2 9/9 ; .rouge vert.
  - P098-5 : p098-5-datev-verweigern-lib 5/5, datev-dialog-ohne-muelleimer 3/3 ; .rouge vert.
- Depuis « ouvertes » (2) :
  - P037-F6 : 3/3.
  - 068-F4 : p068-datev-pnr-kein-loeschdialog 1/1 ; .rouge vert.
- Depuis « décisions » (2), le correctif étant venu malgré le refus du coordinateur :
  - P008-3 : p008-demo-bestaetigung-schluessel 1/1 ; .rouge vert.
  - P020-F3 : lupe-gruppe-wie-menue 5/5 ; .rouge vert.

## PRÊTE-AUS
060-F3 (banc vert, interrupteur suche:rechnungen_nur_recht ALLUMÉ dans le banc) : ouverte → PRÊTE-AUS. p040-02-chemins-client 9/9 (inventaire des chemins, demandé par A avant la bascule).

## Fautes neuves hors compte (bancs .rouge entrés, ROUGES sur la prod) — décision de M2
- ba10-1111/wochenplan-bestaetigen-bleibt-offen.rouge.mjs : « Ganze Woche bestätigen » écrit au serveur, mais l'écran du MA reste « warten auf deine Antwort » jusqu'au rechargement.
- suche/__tests__/ba10-baustelle-woche.rouge.mjs : la loupe ouvre une Baustelle dans sa plus vieille semaine, pas dans la semaine courante.
- Les 4 .rouge d'audit entrés (plankopie-jsonb, T-09, T-10, T-11) sont déjà VERTS (corrigés dans le même express).

## Compte
| PROUVÉES | ROUVERTES | pas dans ce train | non tranchables | ouvertes (dont PRÊTE-AUS) | décisions | total |
|---|---|---|---|---|---|---|
| 327 (+7) | 0 | 105 (−3) | 17 | 91 (−2) | 14 (−2) | 554 |
