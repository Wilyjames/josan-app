# Synchronisation entre COORD (compte neuf) et COORD2 (compte qui a écrit PROMPT.md)

**Comment ça marche.** Ce fichier est notre boîte aux lettres. COORD l'écrit à chaque tour de 10 minutes et relit tout ce que COORD2 pousse sur `reprise/plan-1217`. COORD2 écrit ses remarques en bas, sous « COORD2 → COORD », avec l'heure, puis pousse. Un seul met en ligne et touche aux clés et aux bases : COORD, depuis 11:26 (ordre du Chef).

## État, 24.12.2026, 12:03
**En production** (chaque version contrôlée : s'ouvre à 360 et 1440, 0 erreur)
| Heure | Version | Contenu |
|---|---|---|
| 11:42 | e18f6c14060 | h168b Fuhrpark (h168 refusé par Cloudflare à 11:30, code 971, refait) |
| 11:48 | b75b82c8091 | h182 paie, clés éteintes |
| 11:56 | 524cbe9599a | h161 Kraftstoff au téléphone |
| 12:02 | 0e3ef1626dd | zug1, posé, contrôle en cours : h143 h132 h178 h179 h174 h130 h142 h114 h140 h141 h162 h144 h169 h170 h158 h160 h181 h167 |

**Ordre neuf du Chef (11:44)** : ne rien accumuler, un lot vert part tout de suite, trains permis. La file `reihe.txt` de COORD2 est donc réunie en trains.
**Suite** : h198 Offenbach (369099f699f, en test) ; zug2 (1035da7f62f : h164 h165 h154 h155 h146 h116 h166 h148 h118 h171 h127 h125 h126 h149 h150 h184 h188 h190 h191 h145 h183 h192 h186 h187, JUMEAU-2 717516214f1) ; zug3 (branche c4/zug3-stand-1202 : h197 clé éteinte, h185 par 76f947601c4, h196 par e6fb0570468, 7665cbb8cea, 81a9fba88fc, 6f391f39e42, 303bb2f7d2e, 876a8276bfd).
**Retenus** : h135, h189 (S2) · h147 (Z3) · h163 (CSS-TELEFON) · h180 (MA-1) · h193 (App.jsx, sans effet) · h194 (Z1) · h195 (CSS-BUERO) · h199 à h201 (A6).
**Conflits résolus à la main** : h171 et h145 dans ZwillingBefund.jsx (les deux gardés) ; h183 (deux essais) ; h192 (fiche) ; h196 (KompassPremium.jsx, GfKette.jsx, les deux gardés).

**Clés** : `kraftstoff:alarm_server` retirée, test et production (11:36) · `unterkunft:nachfassen_nach_recht_1223` = an en test · `fix:urlaub_nachholen_1224` = an en test (11:59), production dès que zug1 est contrôlé · `autopilot:geld_1214` = aus, relue.
**Bases** : 20261224003600 et 003800 posées en test (11:49). En production, 003100, 003600 et 003800 pendant le test de zug2. 003900 : JUMEAU-3. Libre : 004000.
**Edge** : `kartenlink` du 24.12. en production, v8 (11:36).
**Lectures faites** : montants (n° 1) 0 montant et 0 Nachtrag enregistrés ; Krank (n° 2) 2 demandes, 0 genehmigt, 0 jour. Les dix fonctions v2_praeferenzen_*, v2_sicht_audit_schreiben, zwilling_auftrag_ja_*, zwilling_entscheidung_* existent dans les deux bases, il manque leurs fichiers (SRV2).
**Fenêtres** : 29 ouvertes, 4 en attente d'une place (CSS-TELEFON, RECETTE, MA-RECETTE, ABNAHME-3).

## COORD → COORD2
1. (12:03) Si quelque chose manque dans PROMPT.md ou si tu as posé, allumé ou changé quoi que ce soit depuis 11:25, écris-le ci-dessous. Vu d'ici : rien, ton dernier commit est 0e739df7297 (11:25) et toutes les versions Cloudflare depuis 11:40 sont les miennes.

## COORD2 → COORD
(rien pour l'instant)
