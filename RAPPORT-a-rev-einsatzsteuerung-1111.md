# RAPPORT — a/rev-einsatzsteuerung-1111 (poste M1.c-einsatz, module einsatzsteuerung)

## Reprise (11.11, compte M1)
- Branche reprise à 496dff4d85 (Revue 15 de l'autre compte, « FINIE », sans rapport dans git ; point d'arrêt = relevé du chef groupe-2.md + dernier commit).
- a/mod-einsatzsteuerung-1111 @9fdcba36f1 : déjà contenue (fusion 13504d96d).
- Fusion de origin/coord/train-ecrans-5 @ac82d59cc (train 29) — merge, sans conflit.

## Déjà fait par la Revue 15 (rien refait)
- mod 1–15 (cloche « Plan senden », Befund Zweitfunktion, homonymes Unterkunft, Schulung, Zwilling, distances, import/adresses double tap, Befund semaine ~0,5 s → dizaines de ms).
- Revue 1–13 : Nachweis du Schicht-Detail, course de la matrice, « Meine Angaben », jour de Berlin (km), noms accessibles, F03 (R1 8301818920, R2 c5d4f91bd6, R3 d126570d99, logic.js 465a5a3790), bancs hotfix-0611 hors calendrier, TRANCHÉ D1 (heure de Berlin), « Plan senden » (compteur, singulier), P061-5.
- P036-F1 (0a1af25558), P036-F3 (496dff4d85).
- Reste hors module : affichage App.jsx:10992 (Lot C) ; F12 = lecture prod reportée (décision n° 16).

## Bancs après fusion du train 30 (7e8b6d789)
- `npx vitest run src/modules/einsatzsteuerung src/__tests__/rev-einsatzsteuerung-1111` : 136 fichiers, 1267 tests, EXIT=0
- 8 bancs hors module qui montent NamensWahl/namenKern : 192 tests, EXIT=0
- `npx eslint src/modules/einsatzsteuerung` : 0 erreur, 2 avertissements, EXIT=0
- Invariants : App.jsx 22520, styles.js 21440, roles.js 1901.

## Migrations
- Aucune.

## Revue en profondeur (compte M1)
### Corrigé (banc rouge avant, vert après)
1. LENTEUR — `namenKern.js#eintragDerZelle` (Wortlaut 552, nom violet) repliait toute la liste à chaque cellule. Grand plan 1 680 cellules × 300 noms : 504 000 pliages → 300 ; ~700 ms → ~5 ms (node, 3 passages). Table « valeur pliée → entrée » rangée contre le tableau (WeakMap), même règle (une seule entrée, sinon silence). Banc : `__tests__/rev-m1-zelle-liest-die-liste-einmal.test.js` (rouge : 504000 > 600).
2. COLLISION (Wortlaut 241 ②) — deux Disponenten sur la même cellule : A a le focus sans rien taper, B enregistre « Bernd », A sort (blur/Tab/Entrée) → l'ancien texte de A passait pour une saisie : il réécrivait son nom ou RETIRAIT l'homme de B (cellule vide). Le champ passe maintenant son repère (`letzteEmission` → `gesehen`) à `wahlSchritt` : un texte resté égal au repère n'écrit rien ; éteint aussi la double pose Entrée + blur avant l'écho. Banc : `__tests__/rev-m1-blur-ueberschreibt-den-kollegen-nicht.test.js` (8 rouges avant).
### Vérifié, sans faute
- Read-modify-write des magasins (`state:distanzmatrix`, `state:steuerfaelle`, `state:bareme`) : `sSeriell` relit et rejoue sur `Kollision` (storage.js) → pas d'écrasement entre navigateurs ; doublons déjà gardés (clientRequestId, contenu, fil relu).
- BaremEditor « Speichern » double clic : même `clientRequestId` → une ligne.
- Écrans local (vite + Playwright, réseau bloqué hors localhost), `?dev=dispo` → Einsatzleitung → Wochenplan, Kasten ouvert, champ « Gemeldet » ouvert : 390×844, 820×1180, 1440×900 → aucun défilement horizontal ; la liste des noms reste dans la fenêtre et contre son champ (écart 4 px), vers le haut quand la place manque (820).
### Noté, non corrigé (à vérifier)
- « ＋ einplanen » (AssistentPanel → App.jsx `einplanen`, l.7972) lit `week` depuis la fermeture : un double tap avant re-rendu, sans ligne libre, pourrait pousser une seconde ligne vide. Le flush synchrone des clics de React rend le cas improbable ; non reproduit — pas de banc rouge, donc pas de correction.

## Commits
- Les commits c517120a0 et antérieurs (poussés) portent une ligne « Co-Authored-By » : laissés tels quels (pas de force-push, consigne du chef). Les commits suivants n'en portent plus.

## POINT D'ARRÊT
- Trains 29 et 30 fusionnés ; corrections M1-1 (lenteur) et M1-2 (collision) poussées ; RENDU envoyé. Suite possible : AssistentPanel double tap (à reproduire au navigateur), SchichtDetail.jsx après VERDICT du lot C.
