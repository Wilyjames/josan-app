# Interrupteur `ln:ordre_profil` (LN-ORDRE, wagon W4a, 12.11.2026)

Ordre du propriétaire (12.11) : « réorganiser efficacement le module LN ». Concept : docs/ln-ordre/KONZEPT.md §3 (« on ne montre pas un bouton refusé »).

- Où : `app_config.read_from["ln:ordre_profil"]`. `"an"` = allumé ; absent ou autre valeur : AUS.
- Code : `src/modules/ln/lnOrdre.js` (`lnOrdreProfilAn`), `LnManagementView.jsx` (`zeigLn`, `zeigDateien`).

## AUS (défaut) : comme aujourd'hui
Sur les cartes « Nach Tag » et « Ohne LN (Zeitraum) », tout profil qui ouvre l'écran voit tous les boutons ; la porte refuse au clic (toast rouge).

## AN
Un bouton n'est offert que si la porte de son geste dit oui au profil (matrice `role_permissions`, surcharges comprises) :
- porte `ln` (managementRepository.js `wache`, hooks.js `sakraAnschreiben`) : Akzeptieren, Ablehnen, Neu zuordnen, Team/Sakra anschreiben, per WhatsApp erhalten, Vorschlag akzeptieren, Zeitraum auf alle Baustellen, Nach A-Nummer, Anderer Baustelle zuordnen ;
- porte `dateien` : Datei löschen, LN selbst hochladen, Manuell zuordnen.
- Restent offerts : « LN anfordern / Erneut erinnern » (`ln_anforderung` : le Teamleiter les garde), « Aus Datencenter zuordnen », et les contrôles du hotfix LN-PAPIER (déjà gardés par `lnPapierDarf`).
- La carte reste lisible pour tous ; aucun droit ne change.

Pas encore : l'encart du Baustellen-Postfach (BaustellenPostfach.jsx) pour Büro/Dispo — en attente de M2 (zone).

## Banc
`src/__tests__/ln-ordre-1112/w4-profil.test.js` (rendu serveur, profils pris dans la matrice, AUS et AN).

## Retour arrière
Retirer la valeur. Allumage par M2 seul, staging d'abord.
