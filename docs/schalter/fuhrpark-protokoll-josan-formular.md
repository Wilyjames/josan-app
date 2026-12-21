# `fuhrpark:protokoll_josan_formular` — l'Übergabeprotokoll au formulaire papier Josan

**Lot** HF-FUHRPARK-ÜBERGABE (18.11.2026) · branche `m6/hf-fuhrpark-uebergabe-1118-v2` · base `f89a34820a`
**État livré** ÉTEINT. Séparée de `fuhrpark:fahrzeug_akte` : l'une s'allume sans l'autre.

## Le besoin (propriétaire, 18.11)

« Le Übergabeprotokoll doit être EXACTEMENT comme ça ; les mentions en bas du
document doivent être exactes. » L'employé reconnaît avoir son Führerschein
d'origine sur lui, sans Fahrverbot, et répond de la propreté et des Schäden.

## Ce que fait la clé

| | AUS | AN |
|---|---|---|
| Feuille de saisie (Fuhrpark, QR, Profil MA) | `FahrzeugProtokollSheet` d'aujourd'hui, mot pour mot | `josanSheet.jsx` : en-tête (logo Josan-Bahnbetrieb, adresse), titre, 6 rubriques du papier, deux signatures, pied |
| Cases obligatoires | — | Übernahme : Führerschein / Sauberkeit / Haftung ; Rückgabe : Sauberkeit / Haftung. Non pré-cochées. Sans elles : la zone de signature reste fermée, le bouton est refusé, **et la porte refuse** (`repository.js#protokollAnlegen`, `formularFehler`) |
| Pièce enregistrée | inchangée | + champ NEUF `formular` : `version` (`josan-uep-2026-11`), `bestaetigt`, `bestaetigtUm`, rubriques 1–5, ids de la 2e signature et de la Schadensskizze. Rien n'est réécrit ; `zustand`, `maengel`, `bedingungen*` restent remplis pour les lecteurs d'aujourd'hui |
| Protocoles anciens (sans `formular`) | valides | valides, lisibles, ancien PDF |
| PDF | — | A4, une page, à l'identique du papier (`josanPdf.js`), nom `KENNZEICHEN_AAAA-MM-JJ_Uebergabe.pdf` ; lien « ⬇ PDF » sur la liste des protocoles, et dans le protocole en lecture si `fuhrpark:fahrzeug_akte` est AN |

Rückgabe : même formulaire, titre « Fahrzeug-Rückgabeprotokoll », « bei Rückgabe »
dans les intitulés 2 et 3 ; la personne qui rend signe à gauche (übergebende).

## Le texte

La référence est `docs/fuhrpark/uebergabeprotokoll-referenz-1118.txt` (transcription
de M6, sans nom ni Kennzeichen). Le banc compare chaque texte de l'app à ce fichier,
caractère par caractère ; le texte attendu ne vient jamais des constantes du code.
Changer un mot = changer la référence ET la version (`FORMULAR_VERSION`).

## Lecteurs de la clé

- client : `josanFormular.js#josanFormularAn`, lu par `components/FahrzeugProtokollSheet.jsx`
  (aiguillage DANS la feuille, après tous ses hooks : les 4 points d'appel — Übergabe,
  Postfach, Profil MA, QR de l'app MA — et le chargement paresseux d'App.jsx restent intacts), `repository.js#protokollAnlegen` (garde + champ), `components/FuhrparkBereich.jsx`
  (lien PDF de la liste).
- serveur : aucun. Aucune migration (le champ s'ajoute à l'objet du KV `state:fuhrpark`).

## Droits

Aucune lecture nouvelle. Le PDF se construit côté client depuis la pièce et ses
fichiers déjà lisibles par le compte (`getFile`) ; aucune URL publique, aucun stockage neuf.

## Bancs

`src/modules/fuhrpark/__tests__/hf-1118-josan-formular.test.js` — rouge sur la base
(5/13 : porte AN ×3, aiguillage, feuille AN), vert sur la branche (13/13).

## Retour

Retirer la clé de `read_from`. Les pièces déjà signées gardent leur champ `formular`
(lisible, sans effet sur l'AUS).
