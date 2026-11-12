# Wortlaut 451 : Checkliste et Baustellenkontrolle, audit par la source

Ordre de le propriétaire, 08.10.2026, 0 h 30 : « Ca ne doit pas etre parmis les document des leistungsnachweis..pareil pour lrs checkliste et le baustelle kontrol..pour ces 3 cathegories de document c est le template que je t ai donné qui fait foi..pas celui erzeugt par l app ».

Lot de cette branche (w451-checkliste-kontrolle) : la Checkliste et la Baustellenkontrolle. Le Leistungsnachweis est tenu par un autre lot (clauses 449 et 450) et n'est pas touché ici.

Les numéros de ligne sont ceux de la branche après le travail, sauf mention « avant ».

## 1. Où l'original de le propriétaire est rempli

1. La table des originaux : `src/lib/dokument/original/tabelle.js` lignes 16 à 18 (« Baustellen-Checkliste » donne `baustellen-checkliste`, « JOS-QM-FB-IBK-001 » donne `interne-baustellenkontrolle`).
2. Les fichiers vierges : `src/lib/dokument/original/laden.js` lignes 18 et 19 (`src/assets/vorlagen/baustellen-checkliste.pdf`, `interne-baustellenkontrolle.pdf`). Un original qui ne se charge pas lève, il ne retombe pas sur la feuille de la maison.
3. Le remplissage : `src/lib/dokument/original/checkliste.js` (`checklisteFuellen`, ligne 208) et `src/lib/dokument/original/kontrolle.js` (`kontrolleFuellen`), appelés par `fuelleOriginal` (`original/index.js` ligne 44).
4. La sortie unique : `dokumentPdfAusgabe`, `src/lib/dokument/pdf.js` ligne 754. Toutes les portes passent par elle : `pdfAblegen` (`ablage.js` ligne 224, utilisée par `exportieren` 1557, `versenden` 1606, `freigeben` 803, `anManagerZurueck` 1118) et les gestes d'écran de `src/modules/phasec/PhaseCSchirme.jsx` (`pdfErzeugen` 533, `druckenGeste` 568, `teilenGeste` 575, `appSendenGeste` 599, `exportGeste` 669).

## 2. Où l'app engendrait un document à elle (avant)

1. La feuille annexe jointe après l'original : `pdf.js`, avant ligne 774, `if (abschnitte.length || offeneErgaenzungen(D).length)` traçait par `baueDokumentPdf` (ligne 559) une page « Beiblatt zur Vorbereitung · nicht Teil der Vorlage » (`BEIBLATT_UNTERTITEL`, ligne 739) avec le pied de la maison « automatisch erzeugt aus dem Josan-Cockpit » (`src/lib/export/brand.js` ligne 58) et la liste « Noch zu ergänzen ».
2. Ce que portait cette feuille pour la Checkliste : l'avertissement des cases (`CHECKLISTE_KASTEN_HINWEIS`), le « Geplantes Material ohne eigene Zeile im Formular » et « EINSATZDETAILS (Fortsetzung) » (`original/checkliste.js` lignes 236 à 251).
3. Pour la Kontrolle : l'avertissement du conflit de version et les annexes A à D « (nicht Teil der Vorlage) » (`src/lib/kontrolle.js` lignes 350, 363, 376, 388, reprises par `original/kontrolle.js` ligne 96), et l'en-tête de la préparation (« Entwurf zur Vorbereitung », `kontrolle.js` ligne 300).
4. Pour les deux : la feuille « Im Formular gekürzt · voller Wortlaut » (`pdf.js`, `GEKUERZT_TITEL`).
5. La feuille entièrement redessinée sans original (`baueDokumentPdf`) n'était plus prise par ces deux catégories depuis le 02.10 (clauses 336 et 337), mais rien n'empêchait d'y retomber si l'original manquait à la table.
6. Les pièces déjà rangées : la fiche `ausgabe` d'un document (`state:dokumente`) ne notait pas sur quel papier la pièce était sortie. Une pièce tirée avant le 02.10 (feuille de la maison) ou entre le 02.10 et ce jour (original suivi de la Beiblatt) ne se distinguait pas d'une pièce conforme.

## 3. Où ces pièces se classent et s'envoient

1. Datencenter : `src/modules/datencenter/logic.js` lignes 649 et 660, deux pièces par document : le PDF tiré (`ausgangsdokument:<id>`) et le scan signé revenu (`ausgangsdokument-rueckgabe:<id>`), toutes deux sous la catégorie « Ausgangsdokumente ».
2. Akte : `src/modules/projekte/components/AkteAnsicht.jsx` lignes 251 et 254 listent les FICHES (Kontrollen, Checklisten) ; elles s'ouvrent dans `DokumentAnsicht`, qui montre l'original rempli (clause 339).
3. Baustellen-Postfach : les boutons « Checkliste » et « Kontrolle vorbereiten » (`BaustellenPostfach.jsx` lignes 1114 à 1119) ouvrent les écrans de `PhaseCSchirme.jsx` ; aucune pièce PDF n'y est listée à part.
4. Envoi : `dokumentAblage.versenden` et `teilen` tirent la pièce par `pdfAblegen`, donc par `dokumentPdfAusgabe`.
5. Hors lot, noté : `src/components/MaDokument.jsx` lignes 193 et 264 sortent les documents du personnel par le même moteur (gabarits sans original, ce ne sont ni des Checklisten ni des Kontrollen).

## 4. Ce qui est posé (après)

1. La règle, en un fichier pur : `src/lib/dokument/nurOriginal.js` (les deux catégories, `ausgabeStand`, `vomSystemErzeugt`, `KEIN_ORIGINAL_TEXT`, la rubrique « Vom System erzeugt »).
2. La sortie : `pdf.js` ligne 759, sans original ces deux catégories ne sortent pas (« Für diese Vorlage ist kein Original hinterlegt. Das Cockpit erzeugt keine eigene Vorlage. ») ; ligne 783, plus aucune feuille annexe pour elles ; ligne 795, ce que la feuille aurait porté est rendu à l'appelant (`ausserhalb`) pour l'écran. `baueDokumentPdf` et `BEIBLATT_UNTERTITEL` sont gardés (le Leistungsnachweis de l'autre lot et les documents du personnel les appellent encore) ; aucun écran ne les importe.
3. La porte : `ablage.js` ligne 243, `ausgabe` porte désormais `original` et `beiblattSeiten`.
4. Le classement : `datencenter/logic.js` ligne 101, rubrique à part « Vom System erzeugt » ; ligne 652, la pièce tirée d'une Checkliste ou d'une Kontrolle qui n'est pas l'original seul y passe. Rien n'est effacé ; le scan signé reste dans sa catégorie.
5. L'écran du document : `DokumentAnsicht.jsx` ligne 700, une version dont la pièce rangée est engendrée par le système le dit (« Vom System erzeugt »).
6. Wortlaut 452, suivi du plan en temps réel : `src/lib/dokument/nachfuehrung.js` appelle la fonction commune `dokumentLetzterStand` (`src/lib/lnwStand.js`, lot 410) avec les dates des Schichten de la grappe ; `PhaseCSchirme.jsx` ligne 407 et suivantes (Checkliste) et `KontrolleVorbereiten.jsx` ligne 136 et suivantes (Kontrolle) relient la version neuve par la porte `nachfuehren`, au nom de celui qui a fait le dernier changement du plan, avec trace au Verlauf. Une version signée reste telle quelle ; la suivante se relie après elle.

## 5. Ce qui reste à le propriétaire

1. Les clients : la Checkliste et la Kontrolle n'ont qu'un original chacune, le même pour tous les clients ; aucun client n'en manque. Si un client doit avoir sa propre Checkliste ou sa propre Kontrolle, son vierge est à remettre.
2. La version de l'original de la Kontrolle : le fichier relevé imprime « Version 2.0, Stand 01.06.2026 » ; le conflit avec la V3.1 que l'app nommait ne s'imprime plus, il reste à l'écran.
3. Les textes trop longs pour leur case sont coupés sur l'original en le disant ; leur texte entier vit à l'écran, plus sur une feuille jointe.
