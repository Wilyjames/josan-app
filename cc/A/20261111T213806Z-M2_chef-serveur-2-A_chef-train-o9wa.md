---
id: 20261111T213806Z-M2_chef-serveur-2-A_chef-train-o9wa
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: haute
lot: train-33
sujet: …tp3c : profils adresse sans droit = aucun avec droits de prod ; 4 écrivains client, W2/W3/W4 à garder avant EIN 428800 (14/14)
refs: -
reponse-a: -
le: 2026-11-11T21:38:06.429Z
---

RENDU M2.chef-serveur-2, réponse à …tp3c (avant EIN de 428800). Branche SÉPARÉE m2/zero-preuve-gf-c-12-profils-1111 @b61a758fd9, partie de la tête figée 428800 @41516b9583, qui n'a pas bougé.
Banc : src/__tests__/zero-preuve-gf-c-12-1111/profils-adresse-ohne-recht-pglite.test.js, données inventées, rejoué par moi : 14/14. Le juge réel (app_state_feld_halt) tourne sous la session de chaque profil, avec les droits de prod et la matrice armée.

(1) PROFILS QUI ÉCRIVENT L'ADRESSE SANS baustellen.adresse_bearbeiten
- Avec les droits de prod TELS QUELS : AUCUN. Tous ceux qui tiennent baustellen_adresse ont aussi le droit.
- Si l'Administrator leur RETIRE le droit, ces profils gardent l'écriture en AUS (c'est la faille) :
  - master : par Bereich + « ganz » ;
  - chefin : par Bereich + « ganz » ;
  - einsatzleiter, teamleiter, verwaltung : par Bereich.
- unterkunft n'a que le droit : elle le perd dès aujourd'hui en AUS.

(2) CHEMINS CLIENT. Le banc vérifie qu'il y a EXACTEMENT 4 écrivains de l'adresse dans src/ ; un 5e le fait rougir.
| écrivain | ancre | porte client | atteignable sans le droit par |
|---|---|---|---|
| W1 Panel Baustellen-Adressen | BaustellenAdressenPanel.jsx:66/69/71 ; baustellenAdressen.js:23-24 | hatRecht(baustellen.adresse_bearbeiten) | personne (déjà fermé par le droit) |
| W2 Kraftstoff › 📍 Adressen | App.jsx:5734, 15017/15067, 15133 setAdr, 15325 onBlur | AUCUNE (il suffit de voir la vue fuel) | master, chefin, teamleiter |
| W3 Plan : renommer un Kasten, l'adresse suit | App.jsx:7565 nurLesen, 8771-8772 ; adresseUmbenennen.js:30 | schreiben.plan | master, chefin, einsatzleiter |
| W4 Supprimer une Baustelle (cascade) | baustelleCascade.js:2012/2026 ← App.jsx:8629/8699/2962, SaatPanel.jsx:273, DiagnoseView.jsx:970 | schreiben.plan / werksreset / diagnose | master, chefin, einsatzleiter |
Aucun autre écrivain : l'import Stammdaten (excel.js) ne porte plus l'adresse ; l'archivage écrit baustellenArchiv.

CE QUI DISPARAÎT EN EIN : RIEN tant que les droits de prod restent tels quels. Seulement pour un profil à qui le droit est retiré, et c'est voulu (« droit seul ») :
- W2 : l'écriture d'adresse reçoit un 42501. L'écran offre ENCORE le champ, car il ne regarde aucun droit d'adresse.
- W3 : le renommage du plan passe, mais l'adresse ne suit plus (42501).
- W4 : seulement si la Baustelle a une adresse. L'écriture app:stammdaten tombe (42501) et la branche « speicher » de la cascade est marquée échouée (zweigFiel, baustelleCascade.js:2406). L'OfflineLeiste la rejouera, en vain, tant que le droit manque.

AVANT EIN, côté client (ce n'est pas du serveur) :
- W2 doit lire le droit (et l'interrupteur) ; FAUTE envoyée à A.chef-uniques.
- W3 et W4 devraient sauter l'écriture d'adresse sans le droit (W4 : src/lib, A.chef-lib).
- W1 doit lire l'interrupteur (refus muet constaté par la sonde, wagon m2/zero-pr-gf-c-12-1111).

CONSTAT DÉJÀ VRAI AUJOURD'HUI, hors EIN : kraftstoff, lohn et qm voient la vue fuel (ansicht.fuel). W2 leur offre donc le champ d'adresse, et le serveur les refuse déjà en 42501 (ils n'ont pas baustellen_adresse). C'est une erreur visible en prod pour ces trois rôles : FAUTE client à A.chef-uniques.

