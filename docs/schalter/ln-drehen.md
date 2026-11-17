# `ln:drehen` — Leistungsnachweis drehen

**HF22 · 17.11.2026 · propriétaire (via M6)** : « les PDF des Leistungsnachweise viennent souvent penchés — on doit
avoir un outil pour tourner le Leistungsnachweis ».

| | |
|---|---|
| Clé | `ln:drehen` dans `app_config.read_from` |
| Défaut | absente = **AUS** |
| Allumée | valeur exacte `"an"` |
| Retour | retirer la clé (ou toute autre valeur) : les boutons disparaissent, la porte refuse. Les Fassungen déjà tournées restent ce qu'elles sont. |

## AUS (la production d'hier)
Aucun bouton. Les aperçus rendent `DateiVorschau` mot pour mot (banc `hf22/ln-drehen-ansicht`). La porte
`lnDrehen` refuse (« Das Drehen von Leistungsnachweisen ist nicht eingeschaltet. »).

## AN
Dans l'aperçu d'un Leistungsnachweis **déposé** (PDF ou photo, circuit `state:ln`) :
- par page : « ↺ 90° », « ↻ 90° », « 180° » ; à plusieurs pages, la même rangée pour « Alle Seiten » ;
- l'aperçu se tourne tout de suite ; « nicht gespeichert » tant que rien n'est écrit ; « Zurücksetzen » ;
- « Drehung speichern » : la porte `modules/ln/lnDrehen.js`.

Où : LN-Management (aperçu d'un Nachweis), LN-Postfach (bouton « ↻ Drehen » sous l'aperçu à côté),
Baustellen-Postfach (ouverture d'un LN), liste des Nachweise (Phase C / dossier). Bureau et téléphone.

## Ce que la porte écrit
- la pièce tournée sous une id **neuve** (`file:lnd-…`) ; PDF : attribut `/Rotate` de la page (pdf-lib) ; photo : canvas ;
- le rec du Nachweis pointe sur la pièce neuve (`fileId`, et sa ligne dans `dateien`) ;
- `rec.fassungen[]` nomme la pièce d'avant (`fileId`, `fname`, `nachfolger`, `gedreht`, `von`, `ts`) : **rien n'est jeté**,
  l'ancienne pièce reste au magasin ;
- statut, Prüfung, Zeitraum, Haken : intouchés ;
- Verlauf : `ln_gedreht` (« LN gedreht »), `details.drehung` = « 90°, Seite 2 », l'auteur.

## Droit
Celui de `lnHochladen` / `dateiLoeschen` : domaine « Dateien & Postfach » (`dateien`, lib/roles.js), lu sur le profil de
session. Un Mitarbeiter, une session sans profil, un profil hors de ce domaine : refus (et aucun bouton).
`komm:alle_sehen` n'entre pas dans ce jugement.

## Limites dites
- Les documents du modèle « Dokument » (LN préparés par l'app, `DokumentAnsicht`) ne portent pas l'outil : ils sont
  générés droits ; leurs retours scannés (`rueckgabe`) n'existent pas en production au 17.11 (0 fiche).
- pdf-lib réécrit le fichier : la Fassung tournée n'est pas l'original octet pour octet (une signature
  cryptographique PDF n'y survivrait pas — l'original, lui, reste rangé intact).
- Tourner une photo demande un canvas (tout navigateur) ; une photo JPEG est ré-encodée (qualité 0,92).
