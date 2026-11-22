# R9 · gf:kachel_nicht_gemessen — « Kacheln nicht gemessen + Schichten prévues » — staging seul, 22.11.2026

**Verdict : OUI avec réserve.** Réseau coupé, les Kacheln en euro disent « nicht gemessen » au lieu d'un montant. La Kachel Einsatzleitung compte les Schichten prévues. Réserve : seul le bord d'Einsatzleitung devient gris ; Lohnbuchhaltung garde un bord vert avec « nicht gemessen ».

- Valeur avant : absente (AUS). Après : `"an"`, relue en base (17:57Z). **Laissée « an ».** Pendant l'essai, gf:cockpit_periode était déjà « an » (allumage une à une, dans l'ordre).
- Paquet servi : index-CAgI4k_b.js (build annoncé fd93c08627). Compte r9-m6-1117, profil **Geschäftsführung**, 390 et 1280.
- Essais : AUS 17:40Z, AN 17:42Z, captures des Kacheln 17:47Z.
- « Réseau coupé » joué de deux façons, dès la connexion, par le navigateur seulement (rien en base) :
  - **Geld** : lectures de `state:statistik / fuhrpark / verwaltung / material / fuelreq` coupées (35 à 42 requêtes).
  - **Woche** : toutes les lectures de semaines du plan coupées (96 à 101 requêtes), à 1280.
  - Le mode hors ligne complet ne sert à rien : l'app ne se recharge pas sans réseau (504 sur ses propres fichiers).
- Garde réseau : prod bloquée (0 requête) ; toute écriture coupée avant le serveur.

## AUS vs AN
| | AUS | AN |
|---|---|---|
| Normal, Einsatzleitung (semaine planifiée, 21 non confirmées) | « 9 Schichten », « nicht bestätigt: 21 » | « **77 Schichten** » (prévues), « nicht bestätigt: 21 » |
| Normal, Kacheln en euro | montant affiché | montant affiché (identique à AUS) |
| Coupure Geld : Kraftstoff, Fuhrpark, Verwaltung, Lohnbuchhaltung, Statistiker | **montant affiché** (faux : rien n'a été lu) | **« nicht gemessen »** |
| Coupure Woche : Einsatzleitung | « **0 Schichten** », « nicht bestätigt: 0 » | « **nicht gemessen** », « nicht bestätigt: nicht gemessen », bord gris |
| Défilement en travers | non | non |

## Comparaison Cockpit / Statistik (condition de M3)
Avec cette clé AN (et gf:cockpit_periode AN), à 1280 : Monat **identique**, Quartal **identique**, Jahr **identique** (Erlöse, Kosten gesamt, Gewinn).

## Réserves
- **Le gris.** Le texte « nicht gemessen » est en noir (même style que le montant). Seule la Kachel Einsatzleitung prend un bord neutre gris. Les autres gardent leur bord rouge ou vert : **Lohnbuchhaltung reste verte** avec « nicht gemessen », ce qui peut se lire « tout va bien ». Kraftstoff, Fuhrpark et Verwaltung restent rouges (leurs alertes à elles sont mesurées).
- **Hors du couloir de la fiche**, semaine non lue, même en AN : LN-Management « 0 offen », Materialwirtschaft « 0 Positionen », « Netto-Stunden: 0 » disent encore 0 au lieu de « nicht gemessen ».

## Écritures, erreurs
- Écran normal, AUS et AN : **0 écriture**.
- Sous coupure, l'app essaie d'écrire, **en AUS comme en AN** : `glocke_zurueckziehen`, `glocke_senden`, `kv_zeilen_setzen` (3×), et `PATCH app_state` (en AUS). Toutes coupées par la garde, rien n'est arrivé en base. Ce n'est pas la clé. **Constat à part, à signaler** : après une lecture tombée, l'app écrit quand même (des cloches, des lignes kv).
- Erreurs de page : 0. HTTP ≥ 400 : 0. Console : 0 (hors requêtes coupées exprès).

## Limites
- Aucun bouton qui décide ou écrit n'a été pressé.
- Pas recopié : les montants. Les nombres cités sont des comptes (Schichten, offen…). Captures `scratchpad/r9-1122/gf3/shots/k2-*` (dont `k2-AN-1280-kacheln-woche-cut.png`, `k2-AN-390-kacheln-woche-cut.png`) ; sorties `gf3/out-k2-*.json`, `gf3/out-k1k2-AN-vergleich.json`.
