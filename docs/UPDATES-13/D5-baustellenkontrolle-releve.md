# D5. Interne Baustellenkontrolle : ce que le gabarit porte réellement

Relevé du 28.09.2026, en lecture seule, fait directement après l'arrêt de l'agent qui en avait la charge. Pièce lue : `C:\Users\wilfr\Downloads\JOSAN_Claude_13_Updates\JOS-QM-FB-IBK-001_V3.1_Interne-Baustellenkontrolle_aktuel.pdf` (231 139 octets, empreinte SHA-256 commençant par `b875fec6feb29324`). Lecture par `pdfjs-dist` depuis `node_modules` du dépôt, avec la position de chaque fragment de texte.

## 1. L'anomalie documentaire est confirmée

Le nom du fichier dit `V3.1`. L'en-tête imprimé dit autre chose, et il le dit sur les deux pages, à l'identique.

| Page | En-tête, mot pour mot | Pied de page, mot pour mot |
|---|---|---|
| 1 | `INTERNE BAUSTELLENKONTROLLE` · `Dokument-Nr.: JOS-QM-FB-IBK-001` · `Version: 2.0` · `Stand: 01.06.2026` · `Josan GmbH` · `Werner-von-Siemens-Straße 2` · `64319 Pfungstadt` | `JOS-QM-FB-IBK-001` · `Version 2.0` · `Stand 01.06.2026` · `Seite 1 von 2` |
| 2 | identique | `Seite 2 von 2` |

L'affirmation de l'esquisse (« nom de fichier V3.1, en-tête PDF Version 2.0/Stand 01.06.2026 ») est donc exacte. Aucune des deux versions ne peut être déclarée officielle depuis le dépôt : c'est au responsable du modèle de dire laquelle fait foi, et l'écran de l'update 4 doit afficher la version qu'il suit et bloquer l'export officiel tant que ce n'est pas tranché.

## 2. Les neuf sections, titres exacts

Le document fait deux pages et ne porte aucune case à cocher : ce sont des lignes soulignées, à remplir à la main.

| Section | Titre exact tel qu'imprimé | Page | Champs imprimés |
|---|---|---|---|
| 1 | `1. IDENTIFIKATION DER BAUSTELLE UND DER KONTROLLE` | 1 | `Baustelle:`, `Datum:`, `Strecke von:`, `nach:`, `Ausführende Firma:`, `Bauüberwacher:`, `Sicherungsaufsicht (SA):`, `Kontrolleur:` |
| 2 | `2. KONTROLLIERTE ANLAGE` | 1 | `Art der Arbeiten:`, `Besonderheiten der Baustelle:`, `Bemerkung:` |
| 3 | `3. UMSETZUNG DER SICHERUNGSPLANUNG VOR ORT` | 1 | `Bemerkung:` |
| 4 | `4. KONTROLLIERTE SICHERUNGSKRÄFTE UND QUALIFIKATIONEN` | 1 | `Bemerkung:` |
| 5 | `5. PERSOENLICHE SCHUTZAUSRÜSTUNG (PSA) UND ERFORDERLICHE AUSRÜTUNG` (la faute `AUSRÜTUNG` est celle du gabarit) | 2 | `Bemerkung:` |
| 6 | `6. SICHERUNGSMAßNAHMEN DURCHGEFÜHRT` | 2 | `Bemerkung:` |
| 7 | `7. BELEHRUNG / UNTERWEISUNG IM RAHMEN DER KONTROLLE` | 2 | `Bemerkung:` |
| 8 | `8. ALLGEMEIN BEMERKUNGEN` | 2 | `Bemerkung:` |
| 9 | `9. ABSCHLUSS UND UNTERSCHRIFTEN` | 2 | `Ort / Datum:`, `Unterschrift Kontrolleur:`, `Unterschrift Sicherungsaufsicht:` |

Dix-neuf champs nommés au total, treize sur la page 1 et six sur la page 2. Les sections 3 à 8 ne portent qu'un champ `Bemerkung:` chacune : les points de contrôle eux-mêmes sont du texte imprimé au-dessus, sans case, et la position exacte de chaque ligne de contrôle devra être mesurée avant tout remplissage automatique, comme l'en-tête du Stundenzettel l'a exigé (n°452).

## 3. La coupure entre préremplissable et réservé à l'inspecteur

| Champ | Colonne | Source JOSAN | Si absent |
|---|---|---|---|
| `Baustelle:` | préremplissable | `baustellenRegister` (`src/modules/projekte/logic.js`), nom dominant de la grappe, ou `block.titles[d]` pour une seule Schicht | demander le nom, ne pas imprimer `—` |
| `Datum:` | préremplissable si la portée est une Schicht ; sinon date de la visite, saisie par l'inspecteur | `dayDate(week.monday, e.tag)` | blanc |
| `Strecke von:` / `nach:` | préremplissable seulement si connu | aucune source structurée ; le classeur de Dispo porte parfois `km 310,600 - 319,200` en texte libre, non importé aujourd'hui | blanc, « à renseigner » |
| `Ausführende Firma:` | préremplissable | `Josan GmbH` si la mesure est de JOSAN ; sinon l'objet `Fremdfirma` de l'update 2, qui n'existe pas encore | blanc, jamais `Josan` par défaut quand la mesure n'est pas de JOSAN |
| `Bauüberwacher:` | préremplissable si connu | `days[].ap`, l'Ansprechpartner du jour, si sa nature est bien celle-là ; sinon aucune | blanc |
| `Sicherungsaufsicht (SA):` | préremplissable, proposé, jamais affirmé | `sakraOf(week, bi, d, sd, eins)` (`src/lib/woche.js`) | blanc |
| `Kontrolleur:` | réservé à l'inspecteur | la personne connectée peut être proposée, la signature jamais | blanc |
| `Art der Arbeiten:` | préremplissable si connu | champ neuf de l'update 2 ; aujourd'hui rien | blanc |
| `Besonderheiten der Baustelle:` | préremplissable | consignes de la Schicht (update 2) et `days[].kritisch` | blanc |
| Sections 3 à 8, chaque `Bemerkung:` | réservé à l'inspecteur | aucune ; ce sont des constats de terrain | blanc, jamais « vorhanden », jamais « in Ordnung » |
| Section 4, qualifications | la liste du personnel planifié et ses qualifications valides sont préremplissables comme rappel ; le constat reste à l'inspecteur | `weekEinsaetze`, `src/lib/psa.js`, registre documentaire de la Verwaltung | blanc |
| Section 7, Unterweisung | les Einweisungen connues de la Schicht (update 2) peuvent être rappelées ; « effectuée dans le cadre du contrôle » reste à l'inspecteur | état d'Einweisung de la Schicht | blanc |
| `Ort / Datum:`, les deux `Unterschrift` | réservés, toujours | aucune | blanc |

Six champs préremplissables avec une source qui existe aujourd'hui (`Baustelle`, `Datum`, `Ausführende Firma` pour le cas JOSAN, `Bauüberwacher`, `Sicherungsaufsicht`, `Besonderheiten` partiel), trois qui attendent l'update 2 (`Art der Arbeiten`, `Strecke`, `Fremdfirma`), dix réservés à l'inspecteur.

## 4. Ce qui reste à trancher par le propriétaire

1. Quelle version fait foi, `V3.1` du nom ou `2.0` de l'en-tête ; c'est la décision 30 du concept.
2. `Bauüberwacher` est-il l'Ansprechpartner du jour de la Dispo, ou une autre personne ; sans réponse, le champ reste blanc.
3. Une visite couvrant plusieurs Schichten porte-t-elle une seule date ou la période ; le gabarit n'a qu'un `Datum:`.
