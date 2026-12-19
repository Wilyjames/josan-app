# `fix:ziele_soll_1219` — Ziele : le Soll est celui du serveur, jamais un 90 écrit par l'écran

Empfehlung: an (COORD, 19.12, paquet allumage)

**Profil** : Büro mit Zwilling-Regler (Ziele: Liste und Detail): Soll nur vom Server, sonst „Soll nicht gelesen“. Rechte unverändert.

* **Clé CLIENT.** Fiche seule : pas dans `docs/schalter/ETAT-CIBLE.json`.
* **AUS par défaut** = l'écran d'hier à l'octet : la liste des Ziele écrit « Soll 90 % (abgeleitet) » quand
  `zwilling_regler_lesen` ne rend pas de Soll ; la tuile Soll du détail écrit « – ».
* AUDIT-SELBST D5 (plan 1217, 19.12.2026, fenêtre V2-SELBST, arbitrage COORD 05:36Z). Module :
  `src/modules/zwillingRegler/etape7/zieleSoll1219.js` ; hôte `etape7/ReglerSeite.jsx` (4 lignes complétées, 524 lignes).

## Ce qui n'allait pas
La liste écrivait un Soll de 90 % que le serveur n'avait pas rendu, et le nommait « abgeleitet ». Le détail
(`zwilling_regler_ziel`) rend, lui, le Soll réglé, le Soll atteignable du Verlauf ou la valeur de départ, avec son origine :
la liste et le détail pouvaient dire deux chiffres différents.

## Ce que fait la clé AN
* Liste : le Soll réglé rendu par `zwilling_regler_lesen` ; sinon « Soll nicht gelesen » (aucune teinte jugée sur la jauge).
* Détail : le Soll de `zwilling_regler_ziel` avec son origine ; sinon « nicht gelesen ».
* Aucune lecture, aucune écriture, aucun geste ne change.

## Retour (Rückweg)
Mettre la clé sur AUS dans `app_config.read_from` : au prochain rendu, l'écran d'hier. Aucune donnée.

## Bancs
* `src/modules/zwillingRegler/etape7/__tests__/ziele-soll-d5-1219.test.jsx` (AUS d'hier ; AN liste et détail ; source).
