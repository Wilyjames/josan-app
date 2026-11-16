# Interrupteur `ln:foto_pdf` (train 41, P3 P75 D9, 14.11.2026)

QCM D9 (Inhaber-Entscheid 30.10.2026) : « Photo au lieu de PDF pour l'envoi d'un LN » → « Ja. Im Gerät zu PDF wandeln ; die PDF-Prüfung bleibt danach gleich. »
Décision M3 (a), 14.11 12:01Z : UN SEUL convertisseur, `lnBildAlsPdf` (src/lib/lnPapier.js). Le fotoPdf.js de la source feat/qcm-los-l1 n'entre pas.

- Où : `app_config.read_from["ln:foto_pdf"]`. `"an"` = allumé ; absent ou autre valeur : AUS.
- Code :
  - `src/lib/lnPapier.js` (`lnFotoPdfAn`, `lnFotosAlsPdf`, `LN_FOTO_ACCEPT`) ;
  - `src/modules/ln/components/SakraLnBereich.jsx` (dépôt du Sakra) ;
  - `src/modules/ln/hooks.js` (`useSakraLn`, l'étage que tout dépôt Sakra traverse) ;
  - `src/modules/ln/components/LnPostfach.jsx` (scan d'un Papier-LN).
  - MaPlan.upLn (src/modules/ma/MaPlan.jsx) : C-MA (ma-b), 3 lignes sur la même fonction.

## AUS (défaut) : comme aujourd'hui
Le sélecteur n'offre que le PDF ; une photo est refusée par nurPdfPruefen (« nur PDF »).

## AN
- Le sélecteur offre PDF, JPG et PNG.
- Une photo est convertie SUR L'APPAREIL en PDF d'une page A4, puis passe la MÊME Prüfung nurPdfPruefen : le magasin ne reçoit que du PDF.
- Une photo illisible est refusée avec « Das Foto lässt sich auf diesem Gerät nicht lesen — bitte als JPG oder PDF senden. »
- Le dépôt du LN-Manager (lnPapierDatei, sous ln:vorbereitet_nur_auf_wunsch) ne change pas. Aucun droit changé, aucune migration.

## Bancs
- `src/__tests__/t41-ln-a-1114/p75-foto-pdf.test.js` (AUS, AN).
- Réécritures déclarées : `wortlaut-tout-ce-qui-est-ln-uniquement-en-pdf` ⓑ et `wortlaut-nur-pdf-der-sakra-lud-ein-umbenanntes-foto-hoch` ①, où l'`accept` est lu `lnFotoPdfAn() ? LN_FOTO_ACCEPT : PDF_ACCEPT`.

## Écran
Profil Sakra › LN hochladen (une photo de téléphone) ; LN-Postfach › Papier-LN erfassen (une photo).

## Retour arrière
Retirer la valeur. Les PDF déjà nés d'une photo restent des PDF. Allumage par M4 seul, staging d'abord.
