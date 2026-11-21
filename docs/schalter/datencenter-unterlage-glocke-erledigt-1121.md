# datencenter:unterlage_glocke_erledigt_1121

- **Clé** : `app_config.read_from["datencenter:unterlage_glocke_erledigt_1121"]` — allumée : `"an"` (`schalterAn`). Absente ou autre valeur : AUS.
- **Lecteur** : `src/modules/verwaltung/anforderungGlocke.js` (`unterlageGlockeErledigtAn`).
- **État à la livraison** : AUS (clé neuve, nuit du 21.11.2026, lot `m8/nuit-unterlage-angefordert-glocke-1121`). Aucune migration.
- **Indépendante** de `verwaltung:anforderung_erledigt_1121` (même fichier, autre cloche) : aucun ordre d'allumage.
- **Défaut corrigé** : « 📨 Dokument anfordern » du Datencenter pose chez le porteur la cloche `unterlage-angefordert:md:<entrée>`
  (« Dokument läuft ab — bitte neues Dokument hochladen »). Aucune porte ne la retirait une fois la pièce neuve au dossier.

## AUS (défaut)
Aujourd'hui, octet pour octet : `dokumentSpeichern` ne demande aucun retrait pour cette cloche.

## AN
En tâche de fond après l'enregistrement d'une pièce (qui n'attend pas, hors ligne compris) :
- le renouvellement de l'entrée réclamée (autre date d'émission ou d'échéance) retire sa cloche ;
- une pièce neuve du même Mitarbeiter et du même type retire les cloches des entrées plus anciennes de ce type.
Une note, un contrôle, un autre type, un autre Mitarbeiter : rien ne tombe.

## Ce qui ne change pas
L'écriture de la pièce, le Verlauf, les droits, le texte de la cloche, la cloche « Dokument angefordert » de la Verwaltung (son propre interrupteur).

## Preuve
`src/__tests__/nuit-1121/lnw-unterlage-angefordert-erledigt.test.js` (AN, hors ligne, témoin AUS, indépendance des deux clés, règle pure).

## Retour arrière
Retirer la valeur.
