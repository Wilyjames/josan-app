# LE PAQUET II / III / I — ce que le rendu de K4 a débloqué, et ce qui reste

Écrit par CET le 14.10.2026. **REDATÉ SUR `271759dd9` (train 62) : LE RENDU DE K4 EST POSÉ.**
La première version de ce fichier a été écrite le matin sur `93e776a0f`, quand le rendu n'était
encore que DÉCLARÉ sur `lauf4-k4-reprise` ; il est au socle depuis le train 62, et tout ce qui suit
est mesuré sur cette tête, pas sur la déclaration.

**170 portes, 860 fautes** : II 102, III 30, I 38. C'est le deuxième bloc du reste après le groupe IV,
et le moins cher à lever : il ne demande rien à l'app, seulement que le GESTE porte ce que l'écran
montre déjà.

## CE QUE LA POSE DE K4 A RÉELLEMENT DÉBLOQUÉ : DEUX PORTES, ET ELLES SONT ÉCRITES

Mesuré geste par geste entre `aae91088a` (avant) et `271759dd9` (après), jamais supposé.

**① `lnPostfachRepository.erwartungZuruecknehmen` — ÉCRITE AUJOURD'HUI (+6 gestes jouables).**
C'était LA SEULE PORTE DE LA FENÊTRE QUI N'ÉTAIT DANS AUCUN LOT, relevée le 13.10, bloquée parce que
son eingabe ne portait ni `datum` ni `baustelleKey` — rien qu'un `sid` de remplacement en prose
(« {sid de la Schicht du 26.11. à VT2609-B01 Frankfurt} »), où la date et le chantier sont lisibles
par un humain mais fondus dans la chaîne, et le DSL n'extrait pas de sous-chaîne. **K4 a posé les
deux clefs**, et le gabarit est la variante à un pas près de sa sœur `erwartungBestaetigen`, déjà au
catalogue. Posé, mesuré : **+6, 0 devenu fautif.**

**② `durchfuehrungRepository.setzen` — SA FAMILLE PAR VARIANTE EST ARRIVÉE, et son gabarit l'attendait.**
K4 a rendu les trois familles que j'avais nommées le 13.10 (`durchfuehrung-setzen-nicht-durchgefuehrt`
6 gestes, `-durchgefuehrt` 2, `-zuruecknehmen` 4), assignées par `eingabe.status`. Mon gabarit était
**PRÉ-POSÉ ET INERTE** depuis ce matin ; la pose du train 62 l'a allumé exactement comme mesuré :
**+4 gestes, 0 devenu fautif**, et les 3 gestes qu'il aurait cliqués de travers s'il avait été posé
sur la PORTE sont partis aux deux autres familles. La prédiction du matin s'est vérifiée au chiffre près.

**Thermomètre : 3 828 → 3 847 sur `271759dd9`**, dont +10 par ces deux portes et +9 par les gabarits
des étapes ③ à ⑤ qui n'étaient pas encore au socle.

## CE QUE LA POSE DE K4 N'A PAS DÉBLOQUÉ : LES 170 AUTRES, ET LE CHIFFRE EST SEC

Le Drehbuch porte **1 070 valeurs de remplacement** avant la pose. Après : **1 070 aussi. Aucune ne
tombe.** Sur les 170 portes restantes, **zéro** en voit une seule remplacée. Le rendu de K4 a
régénéré la sortie du générateur, re-tagué les destructrices, complété la prose des fiches et posé
les deux clefs d'`erwartungZuruecknehmen` — **il n'a pas commencé le gros du travail du groupe II**,
qui est de remplacer les ids de remplacement par la valeur que l'écran montre.

## UNE LEÇON D'INSTRUMENT, PARCE QU'ELLE A FAILLI ME COÛTER UNE PORTE

Ma première version de `_outils/fakten-manque.mjs` cherchait deux choses : les VALEURS DE REMPLACEMENT
et les CLEFS ABSENTES D'UNE VARIANTE « ok » par rapport à ses sœurs. Elle a donc rendu « 0 porte
débloquée » — et elle avait tort : `erwartungZuruecknehmen` attendait `datum` et `baustelleKey`, qui
n'étaient sur **AUCUNE** variante. **Un obstacle qui n'est sur aucune variante ne se voit pas en
comparant les variantes entre elles.** Je l'ai trouvé par un relevé plus large (le diff de l'eingabe
de chaque geste entre les deux arbres), puis j'ai appris à l'outil à le voir : il rend désormais
« CLEF(S) AJOUTÉE(S) PAR LE RENDU COMPARÉ », et sur cette mesure il retrouve la porte tout seul.

## CE QUI MANQUE, PORTE PAR PORTE

Trois formes d'obstacle, et elles ne se demandent pas à la même personne :

| Forme | Ce que K4 doit faire |
|---|---|
| **valeur de remplacement** | remplacer la chaîne « `<…>` » ou « `{…}` » par la valeur RÉELLE que l'écran rend (un nom, un libellé, une date) |
| **clef absente d'une variante « ok »** | poser sur CETTE variante la clef que ses sœurs portent — sinon le gabarit la refuse en « exige des valeurs » et on PERD un geste jouable |
| **clef absente de TOUTES les variantes** | la porte attend une clef que personne ne porte : c'est le cas d'`erwartungZuruecknehmen`, et il ne se voit qu'en comparant deux arbres |
| **rien de lisible dans l'eingabe** (40 portes) | l'obstacle n'est PAS côté FAKTEN : il est à l'écran (ancre, appelant). Ces 40 ne sont pas à demander à K4 — leur ligne au registre dit leur vrai obstacle |

## COMMENT SAVOIR QUE LE PROCHAIN PAQUET EST MÛR

```
git fetch origin lauf4-k4-reprise
node docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/fakten-manque.mjs \
     docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/paquet-ii-iii-i.json --contre <arbre de K4>
```

La ligne de compte rendu dit combien de portes voient une valeur de remplacement tomber ET combien
voient une clef s'ajouter. Tant qu'elle dit 0 et 0, il n'y a rien à poser, et le dire autrement
serait une promesse.

## LE TABLEAU

| Porte | Groupe | Fautes | Ce qui manque exactement côté FAKTEN | Le rendu de K4 |
|---|---|---|---|---|
| `koordinationRepository.berichtWiederherstellen` | II | 9 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `kraftstoffRepository.belegverlustZuruecknehmen` | II | 9 | **valeur(s) de remplacement** : `verlustId` = « {verlustId} » | — rien |
| `kraftstoffRepository.lohnabzugAblehnen` | II | 8 | **valeur(s) de remplacement** : `id` = « {lohnabzugId} » | — rien |
| `lohnRepository.konfigSetzen` | II | 6 | **clef absente de TOUTES les variantes** : `vorher` — l'état de la case AVANT le clic. `eingabe.patch` ne donne que l'état VOULU APRÈS, et un clic sur une case INVERSE l'état : sans `vorher`, le gabarit écrirait l'inverse de son geste une fois sur deux. **Le précédent est à K4 lui-même** : c'est exactement la clef qu'il a posée pour `rechte.schreibrechtSetzen`, dont le gabarit tient aujourd'hui par `{"lies": "…", "zustand": "$eingabe.vorher"}`. ENTRÉE TARDIVE (14.10) : cette porte était en groupe IV jusqu'au train 65 ; son ancre y a été posée, ce qui a révélé que son vrai obstacle était côté FAKTEN. | — rien |
| `projekteRepository.nachtragStatus` | II | 8 | **valeur(s) de remplacement** : `id` = « <id du Nachtrag N-001 de VT2609-B03> »<br>**clef absente d'une variante ok** : `optionen` manque à 2026-11-26|projektmanager|rueckweg|projekteRepository.nach | — rien |
| `anschlaegeRepository.aendern` | II | 7 | **valeur(s) de remplacement** : `id` = « <id de l'Aushang rendu par erstellen> »<br>**clef absente d'une variante ok** : `titel` manque à 2026-11-26|gf|veraltet|anschlaegeRepository.aendern#kontro ; `gueltigBis` manque à 2026-11-26|projektmanager|ohne-r2|anschlaegeRepository.aen ; `titel` manque à 2026-12-04|projektmanager|ohne-m2|anschlaegeRepository.aen | — rien |
| `anschlaegeRepository.loeschen` | II | 7 | **valeur(s) de remplacement** : `id` = « <id de l'Aushang rendu par erstellen> » | — rien |
| `fahrgemeinschaftenRepository.empfangZurueckziehen` | II | 7 | **valeur(s) de remplacement** : `id` = « {id de la Fahrgemeinschaft Bestätigt VT2609-B06 Nürnberg du 2026-11-27, m07 a dit « Ich ko » | — rien |
| `fgProblemRepository.geklaert` | II | 7 | **valeur(s) de remplacement** : `id` = « {id du cas « sonstiges » ouvert, signalé par m15 sur la Fahrgemeinschaft VT2609-B06 Nürnbe » | — rien |
| `fgProblemRepository.wiederOeffnen` | II | 7 | **valeur(s) de remplacement** : `id` = « {id du cas geklaert sur la Fahrgemeinschaft VT2609-B06 Nürnberg du 2026-11-26} » | — rien |
| `fuhrparkRepository.fahrzeugAnfrageErledigen` | II | 7 | **valeur(s) de remplacement** : `id` = « <id de l'Anfrage de m10 rendue par fahrzeugAnfrageStellen> » | — rien |
| `fuhrparkRepository.panneStatusSetzen` | II | 7 | **valeur(s) de remplacement** : `id` = « <id d'une panne datée de novembre 2026> »<br>**clef absente d'une variante ok** : `kosten` manque à 2026-11-27|mitarbeiter|rueckweg|fuhrparkRepository.panneMe ; `kosten` manque à 2026-11-28|gf|veraltet|fuhrparkRepository.panneStatusSetze | — rien |
| `klaerungRepository.abschliessen` | II | 7 | **valeur(s) de remplacement** : `id` = « {id de la Klärung posée par klaerungRepository.fragen} » | — rien |
| `koordinationRepository.todoOrganisationZurueckziehen` | II | 7 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `kraftstoffRepository.anfrageWiederOeffnen` | II | 7 | **valeur(s) de remplacement** : `anfrageId` = « {anfrageId} » | — rien |
| `kraftstoffRepository.freigabeKorrigieren` | II | 7 | **valeur(s) de remplacement** : `anfrageId` = « {anfrageId} » | — rien |
| `kraftstoffRepository.tankbelegDirektLoeschen` | II | 7 | **valeur(s) de remplacement** : `belegId` = « {belegId} » | — rien |
| `lohnKlaerungRepository.fragen` | II | 7 | **valeur(s) de remplacement** : `id` = « <id du cas ouvert par anlegen (K-2026-11-001)> » | — rien |
| `lohnKlaerungRepository.freigabeZuruecknehmen` | II | 7 | **valeur(s) de remplacement** : `id` = « <id d'un cas de novembre libéré avant la clôture du 03.12> » | — rien |
| `materialRepository.transferBuchen` | II | 7 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `projekteRepository.varianteVerwerfen` | II | 7 | **valeur(s) de remplacement** : `projektId` = « <id du projet VT2609-B03 Karlsruhe> » ; `varianteId` = « <id de la variante enregistrée> » | — rien |
| `statistikRepository.kostenmodellSetzen` | II | 7 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `unterkunftRepository.freigeben` | II | 7 | **valeur(s) de remplacement** : `belegungId` = « <id de la Belegung de m11 dans vt2609-uk-02> »<br>**clef absente d'une variante ok** : `id, belegungId, bis, akteur` manque à 2026-12-02|unterkunft|auszug|U03#v3 | — rien |
| `unterkunftVertragRepository.beenden` | II | 7 | **valeur(s) de remplacement** : `id` = « <id du contrat de vt2609-uk-03> » | — rien |
| `unterkunftVertragRepository.wiederOeffnen` | II | 7 | **valeur(s) de remplacement** : `id` = « <id du contrat de vt2609-uk-03 clos par beenden> » | — rien |
| `unterkunftZahlungRepository.klaerung` | II | 7 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `unterkunftZahlungRepository.korrigieren` | II | 7 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `unterkunftZahlungRepository.loeschen` | II | 7 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `unterkunftZuordnungRepository.beenden` | II | 7 | **valeur(s) de remplacement** : `id` = « <id de la Zuordnung B07 de vt2609-uk-01> » | — rien |
| `unterkunftZuordnungRepository.wiederOeffnen` | II | 7 | **valeur(s) de remplacement** : `id` = « <id de la Zuordnung B07 de vt2609-uk-01 close par beenden> » | — rien |
| `anschlaegeRepository.lesungZuruecknehmen` | II | 6 | **valeur(s) de remplacement** : `id` = « <id de l'Aushang rendu par erstellen> » | — rien |
| `entscheidungRepository.korrigieren` | II | 6 | **valeur(s) de remplacement** : `id` = « {id de la proposition posée par vorschlagen} » | — rien |
| `fahrgemeinschaftRepository.aendern` | II | 6 | **valeur(s) de remplacement** : `id` = « {id de la Fahrt manuelle VT2609-B05 Darmstadt du 2026-11-29 (m01)} » | — rien |
| `fahrgemeinschaftRepository.aussteigen` | II | 6 | **valeur(s) de remplacement** : `id` = « {id de la Fahrt manuelle VT2609-B05 Darmstadt du 2026-11-29, m02 à bord} » | — rien |
| `fahrgemeinschaftRepository.loeschen` | II | 6 | **valeur(s) de remplacement** : `id` = « {id de la Fahrt manuelle VT2609-B05 Darmstadt du 2026-11-29} » | — rien |
| `fahrgemeinschaftRepository.wiederherstellen` | II | 6 | **valeur(s) de remplacement** : `id` = « {id de la Fahrt manuelle VT2609-B05 Darmstadt du 2026-11-29, au Papierkorb} » | — rien |
| `fahrgemeinschaftenRepository.mitfahrtAbsagen` | II | 6 | **valeur(s) de remplacement** : `id` = « {id de la Fahrgemeinschaft Bestätigt VT2609-B04 Saarbrücken du 2026-11-27 (m13 + m12)} » | — rien |
| `kanalRepository.pinnen` | II | 6 | **valeur(s) de remplacement** : `id` = « {id du message posté par kanalRepository.senden} » | — rien |
| `klaerungRepository.antworten` | II | 6 | **valeur(s) de remplacement** : `id` = « {id de la Klärung posée par klaerungRepository.fragen} » | — rien |
| `kraftstoffRepository.aufrechnungFreischalten` | II | 6 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `kraftstoffRepository.chatSenden` | II | 6 | **valeur(s) de remplacement** : `transaktionId` = « {transaktionId} »<br>**clef absente d'une variante ok** : `transaktionId, von, name` manque à 2026-12-05|kraftstoff|chat-senden|nr15-M12#stoerung | — rien |
| `kraftstoffRepository.erinnern` | II | 6 | **valeur(s) de remplacement** : `belegId` = « {belegId} » | — rien |
| `kraftstoffRepository.lohnabzugVorschlagen` | II | 6 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `kraftstoffRepository.rueckzahlungAnfordern` | II | 6 | **valeur(s) de remplacement** : `anfrageId` = « {anfrageId} » | — rien |
| `kraftstoffRepository.rueckzahlungErledigen` | II | 6 | **valeur(s) de remplacement** : `id` = « {rueckzahlungId} » | — rien |
| `kraftstoffRepository.vorschussFehlend` | II | 6 | **valeur(s) de remplacement** : `transaktionId` = « {transaktionId} » | — rien |
| `lohnKlaerungRepository.fallVerwerfen` | II | 6 | **valeur(s) de remplacement** : `id` = « <id d'un cas ouvert de novembre> » | — rien |
| `lohnKlaerungRepository.geklaert` | II | 6 | **valeur(s) de remplacement** : `id` = « <id du cas au statut « Antwort erhalten »> » | — rien |
| `lohnKlaerungRepository.verwerfenZuruecknehmen` | II | 6 | **valeur(s) de remplacement** : `id` = « <id d'un cas de novembre écarté avant la clôture du 03.12> » | — rien |
| `materialRepository.qrEinzelKategorieSetzen` | II | 6 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `materialRepository.verbrauchZuruecknehmen` | II | 6 | **valeur(s) de remplacement** : `id` = « {id d'un Verbrauch confirmé en novembre (Schicht du 27.11)} » | — rien |
| `materialRepository.verlustBuchen` | II | 6 | **clef absente d'une variante ok** : `artikelId, art, menge, wer, empfaenger, empfaengerId, rolle, schreibRechte` manque à 2026-12-02|material|verlust|a14#v3 | — rien |
| `projekteRepository.aendern` | II | 6 | **valeur(s) de remplacement** : `id` = « <id du projet VT2609-B03 Karlsruhe> » ; `patch.budget.gesamt` = « <budget lu avant le geste> » | — rien |
| `projekteRepository.loeschen` | II | 6 | **valeur(s) de remplacement** : `id` = « <id du projet VT2609-B08 LAUF 4 Essai> » | — rien |
| `projekteRepository.nachtragErfassen` | II | 6 | **valeur(s) de remplacement** : `projektId` = « <id du projet VT2609-B03 Karlsruhe> » | — rien |
| `projekteRepository.varianteAnnehmen` | II | 6 | **valeur(s) de remplacement** : `projektId` = « <id du projet VT2609-B03 Karlsruhe> » ; `varianteId` = « <id de la variante enregistrée> » | — rien |
| `unterkunftEntscheidungRepository.kandidatEntfernen` | II | 6 | **valeur(s) de remplacement** : `id` = « <id du candidat posé par kandidatHinzufuegen> » | — rien |
| `unterkunftRepository.belegungWiederOeffnen` | II | 6 | **valeur(s) de remplacement** : `belegungId` = « <id de la Belegung de m11 close par freigeben> »<br>**clef absente d'une variante ok** : `id, belegungId, grund, akteur` manque à 2026-12-02|unterkunft|auszug-zuruecknehmen|U03#v3 | — rien |
| `unterkunftVertragRepository.aendern` | II | 6 | **valeur(s) de remplacement** : `id` = « <id du contrat de vt2609-uk-03> » | — rien |
| `unterkunftZuordnungRepository.aendern` | II | 6 | **valeur(s) de remplacement** : `id` = « <id de la Zuordnung B02 de vt2609-uk-01> » | — rien |
| `verwaltungRepository.dokumentEndgueltigLoeschen` | II | 6 | **valeur(s) de remplacement** : `id` = « {dokument:m15/Aufenthaltstitel und Arbeitserlaubnis, archivé le 2026-11-26} » | — rien |
| `verwaltungRepository.dokumentTypEndgueltigLoeschen` | II | 6 | **valeur(s) de remplacement** : `id` = « {typ:LAUF 4 Essai-Typ A, au Papierkorb} » | — rien |
| `verwaltungRepository.dokumentTypWiederherstellen` | II | 6 | **valeur(s) de remplacement** : `id` = « {typ:LAUF 4 Essai-Typ A, au Papierkorb} » | — rien |
| `verwaltungRepository.dokumentWiederherstellen` | II | 6 | **valeur(s) de remplacement** : `id` = « {dokument:m15/Aufenthaltstitel und Arbeitserlaubnis, archivé le 2026-11-26} » | — rien |
| `verwaltungRepository.kostenWiederherstellen` | II | 6 | **valeur(s) de remplacement** : `id` = « {kosten:Verpflegung VT2609-B01 Frankfurt · LAUF 4 essai, au Papierkorb} » | — rien |
| `anschlaegeRepository.alsGelesen` | II | 5 | **valeur(s) de remplacement** : `id` = « <id de l'Aushang rendu par erstellen> » | — rien |
| `dokumentationRepository.archivMitBelegen` | II | 5 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `dossierRepository.wiederOeffnen` | II | 5 | **valeur(s) de remplacement** : `id` = « <id du dossier du fait beleg_fehlt:VT2609-B04> » | — rien |
| `fahrgemeinschaftRepository.einsteigen` | II | 5 | **valeur(s) de remplacement** : `id` = « {id de la Fahrt manuelle VT2609-B05 Darmstadt du 2026-11-29 (m01)} » | — rien |
| `fahrgemeinschaftenRepository.empfangBestaetigen` | II | 5 | **valeur(s) de remplacement** : `id` = « {id de la Fahrgemeinschaft Bestätigt VT2609-B04 Saarbrücken du 2026-11-27 (m13 + m12)} » | — rien |
| `fgProblemRepository.melden` | II | 5 | **valeur(s) de remplacement** : `fgId` = « {id de la Fahrgemeinschaft Bestätigt VT2609-B06 Nürnberg du 2026-11-26 (m14 + m07 + m15)} »<br>**clef absente d'une variante ok** : `fgId, akteur` manque à 2026-11-26|fahrgemeinschaft|fg-problem-erfassen|B06-M15#v3 | — rien |
| `koordinationRepository.todoSpeichern` | II | 5 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `kraftstoffRepository.belegPruefen` | II | 5 | **valeur(s) de remplacement** : `belegId` = « {belegId} » | — rien |
| `kraftstoffRepository.tankbelegDirektAnlegen` | II | 5 | **valeur(s) de remplacement** : `dateiId` = « {dateiId} » | — rien |
| `lohnKlaerungRepository.antworten` | II | 5 | **valeur(s) de remplacement** : `id` = « <id du cas au statut « Frage gesendet »> » | — rien |
| `lohnKlaerungRepository.freigeben` | II | 5 | **valeur(s) de remplacement** : `id` = « <id du cas au statut « geklärt »> » | — rien |
| `materialRepository.rueckgabeEinreichen` | II | 5 | **valeur(s) de remplacement** : `fotoId` = « {fileId de la photo du retour} »<br>**clef absente d'une variante ok** : `artikel` manque à 2026-11-28|mitarbeiter|passage|materialRepository.rueckgab ; `artikel` manque à 2026-11-28|mitarbeiter|veraltet|materialRepository.rueckga ; `artikelId, baustelle, maId, maName, fotoId, fotoName, notiz, zustand` manque à 2026-11-28|mitarbeiter|rueckgabe-kette|a03#v3 ; `artikelId, baustelle, menge, maId, maName, fotoId, fotoName, notiz` manque à 2026-12-02|mitarbeiter|schaden-rueckgabe|a07#v3 ; `artikel` manque à 2026-12-04|mitarbeiter|ohne-m2|materialRepository.rueckgab | — rien |
| `unterkunftZahlungRepository.erfassen` | II | 5 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `unterkunftZahlungRepository.planErzeugen` | II | 5 | **valeur(s) de remplacement** : `vertragId` = « <id du contrat de vt2609-uk-03> » | — rien |
| `verwaltungRepository.dokumentSpeichern` | II | 5 | **valeur(s) de remplacement** : `typId` = « {typ:Aufenthaltstitel und Arbeitserlaubnis} » | — rien |
| `verwaltungRepository.medizinischOeffnen` | II | 5 | **valeur(s) de remplacement** : `dokumentId` = « {dokument:m12/Bahnarzt-Untersuchung} » | — rien |
| `dokumentAblage.zuordnen` | II | 4 | **valeur(s) de remplacement** : `revision` = « <geaendertAm de la fiche, lu par l'écran avant le geste> » ; `baustelle` = « <baustelle d'avant, vorher.baustelle de la décision zuordnung> » ; `zeitraum` = « <zeitraum d'avant, vorher.zeitraum> » ; `kunde` = « <kunde d'avant> »<br>**clef absente d'une variante ok** : `grund` manque à 2026-11-28|lnb|ohne-g0|dokumentAblage.zuordnen#kontrolle ; `modell` manque à 2026-11-28|lnb|rueckweg|dokumentAblage.zuordnen#kontrolle ; `id, zeitraum, kunde, modell, von, schirm, grund` manque à 2026-11-28|lnb|ln-zuordnen|B01-M04#v3 | — rien |
| `dossierRepository.ketteVermerken` | II | 4 | **valeur(s) de remplacement** : `id` = « <id du dossier du fait beleg_fehlt:VT2609-B04> » ; `ketteId` = « <id de la chaîne du fait beleg_fehlt:VT2609-B04> » | — rien |
| `dossierRepository.weitergeben` | II | 4 | **valeur(s) de remplacement** : `id` = « <id du dossier du fait beleg_fehlt:VT2609-B04> » | — rien |
| `unterkunftRepository.nachfassBestaetigen` | II | 4 | **valeur(s) de remplacement** : `belegungId` = « <id d'une Belegung fällig dans vt2609-uk-01> »<br>**clef absente d'une variante ok** : `id, belegungId, akteur, rolle` manque à 2026-11-27|unterkunft|funktion|uu-r4#v3 | — rien |
| `dossierRepository.loesungBestaetigen` | II | 3 | **valeur(s) de remplacement** : `id` = « <id du dossier du fait beleg_fehlt:VT2609-B04> » | — rien |
| `koordinationRepository.entscheidungAufschubZuruecknehmen` | II | 3 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `lehrenRepository.lehreSchliessen` | II | 3 | **valeur(s) de remplacement** : `id` = « <id lehre:ln:… rendu par lehreSchreiben (lehreId, déterministe pour l'écran, la portée et  » | — rien |
| `lehrenRepository.lehreWiederoeffnen` | II | 3 | **valeur(s) de remplacement** : `id` = « <id lehre:ln:… rendu par lehreSchreiben (lehreId, déterministe pour l'écran, la portée et  » | — rien |
| `nichtkonformitaetenRepository.massnahmeZurueckziehen` | II | 3 | **clef absente d'une variante ok** : `akteur, jetzt` manque à 2026-12-02|einsatzleiter|rueckweg|nichtkonformitaetenRepos | — rien |
| `projekteRepository.varianteSpeichern` | II | 3 | **valeur(s) de remplacement** : `projektId` = « <id du projet VT2609-B03 Karlsruhe> » | — rien |
| `unterkunftEntscheidungRepository.rueckblickSetzen` | II | 3 | **valeur(s) de remplacement** : `id` = « <id de la Entscheidung wahl unterkunft au schritt beendet> » | — rien |
| `unterkunftEntscheidungRepository.schrittSetzen` | II | 3 | **valeur(s) de remplacement** : `id` = « <id de la Entscheidung wahl unterkunft au schritt gewaehlt> » | — rien |
| `zeitbefundRepository.korrekturAlsGelesen` | II | 3 | **valeur(s) de remplacement** : `korrekturId` = « <id du décompte abrechnungSetzen> » | — rien |
| `befundRepository.aufgabeVerknuepfen` | II | 2 | **valeur(s) de remplacement** : `id` = « {id d'un Befund du mois 2026-11} » | — rien |
| `befundRepository.befundAbschliessen` | II | 2 | **valeur(s) de remplacement** : `id` = « {id d'un Befund du mois 2026-11} » | — rien |
| `dossierRepository.aufschieben` | II | 2 | **valeur(s) de remplacement** : `id` = « <id du dossier du fait beleg_fehlt:VT2609-B04> » | — rien |
| `dossierRepository.entscheiden` | II | 2 | **valeur(s) de remplacement** : `id` = « <id du dossier du fait beleg_fehlt:VT2609-B04> » | — rien |
| `koordinationRepository.entscheidungZuruecknehmen` | II | 2 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `materialRepository.verbrauchBuchen` | II | 2 | **valeur(s) de remplacement** : `schicht.sid` = « {sid de la Schicht de M08 sur B03 le 30.11} » | — rien |
| `unterkunftEntscheidungRepository.entscheidungZuruecknehmen` | II | 1 | **valeur(s) de remplacement** : `id` = « <id de la décision tenue par entscheidungFesthalten> » | — rien |
| `zeitbefundRepository.abrechnungZuruecknehmen` | II | 1 | **valeur(s) de remplacement** : `abrechnungId` = « <même décompte> » | — rien |
| `zeitbefundRepository.abwesenheitZuruecknehmen` | II | 1 | **valeur(s) de remplacement** : `antragId` = « <id de l'Antrag posé par abwesenheitEintragen> » | — rien |
| `dokumentationRepository.archivieren` | III | 9 | **clef absente d'une variante ok** : `fokus, variante` manque à 2026-12-06|gf|veraltet|dokumentationRepository.archivieren ; `spanne, dok, fokus, stand` manque à 2026-12-06|einsatzleiter|ohne-s3|dokumentationRepository.e ; `abteilungId, spanne, dok, fokus, variante, stand` manque à 2026-12-06|master|ohne-s3|dokumentationRepository.monatArc ; `dok, fokus, variante, stand` manque à 2026-12-06|kraftstoff|ohne-s3|dokumentationRepository.send<br>**aucune `rezept.familie` sur les gestes, ni au socle ni chez K4** : rien ne distingue les chemins d'écran des variantes — c'est la demande du groupe III, non servie | — rien |
| `planungRepository.writeWeek` | III | 8 | **valeur(s) de remplacement** : `tag` = « {tag de la semaine du 2026-11-29} » ; `week` = « {semaine dépliée avec la Schicht VT2609-B06 du 29.11 en statut Storniert} »<br>**familles déjà posées, aucune neuve chez K4** : zeile-hinzufuegen, planen-vor-unterweisung, zeile-zuruecknehmen, erste-schicht-setzen (+1) | — rien |
| `kontrolleRepository.setzen` | III | 7 | **familles déjà posées, aucune neuve chez K4** : be/teamleiter-2.mjs, praesenz-kontrolle-refus, praesenz-abschluss | — rien |
| `materialRepository.verbrauchsartSetzen` | III | 7 | **aucune `rezept.familie` sur les gestes, ni au socle ni chez K4** : rien ne distingue les chemins d'écran des variantes — c'est la demande du groupe III, non servie | — rien |
| `durchfuehrungRepository.sakraMeldung` | III | 6 | **aucune `rezept.familie` sur les gestes, ni au socle ni chez K4** : rien ne distingue les chemins d'écran des variantes — c'est la demande du groupe III, non servie | — rien |
| `koordinationRepository.todoStatus` | III | 6 | **clef absente d'une variante ok** : `rolle` manque à 2026-11-28|einsatzleiter|ohne-r2|koordinationRepository.to<br>**familles déjà posées, aucune neuve chez K4** : be/gf-2.mjs, be/teamleiter-1.mjs, be/teamleiter-2.mjs, aufgabe-erledigt (+3) | — rien |
| `materialRepository.vorschlagEntscheiden` | III | 6 | **familles déjà posées, aucune neuve chez K4** : be/material-3.mjs | — rien |
| `planungRepository.writeIndex` | III | 6 | **clef absente d'une variante ok** : `tags` manque à 2026-11-28|einsatzleiter|import-kw49|73-zeilen#v3<br>**familles déjà posées, aucune neuve chez K4** : be/einsatzleiter-2.mjs | — rien |
| `rechnungRepository.bestaetigen` | III | 6 | **familles déjà posées, aucune neuve chez K4** : be/lnb-3.mjs, be/statistiker-3.mjs, rz-lnb-rechnung, rechnung-zeitraum-ueber-abschluss | — rien |
| `sonstigeAntraegeRepository.tauschKollegeAntwort` | III | 6 | **familles déjà posées, aucune neuve chez K4** : tausch-kollege-antwort-ja, tausch-kollege-antwort-nein, be/mitarbeiter-3.mjs | — rien |
| `sonstigeAntraegeRepository.tauschZurueckziehen` | III | 6 | **familles déjà posées, aucune neuve chez K4** : tausch-zurueckziehen-buero, tausch-zurueckziehen-ma | — rien |
| `statistikRepository.eigeneKostenSpeichern` | III | 6 | **familles déjà posées, aucune neuve chez K4** : be/statistiker-2.mjs | — rien |
| `chatRepository.senden` | III | 5 | **clef absente d'une variante ok** : `faden, text` manque à 2026-11-26|mitarbeiter|passage|chatRepository.senden#kontr ; `faden, text` manque à 2026-11-26|mitarbeiter|veraltet|chatRepository.senden#kont ; `faden, text` manque à 2026-12-04|mitarbeiter|ohne-m2|chatRepository.senden#kontr ; `msg, optionen` manque à 2026-12-10|lohn|chat-antwort|M06#woche3 ; `konvId, msg, optionen` manque à 2026-12-15|lohn|antwort|M03#woche3<br>**familles déjà posées, aucune neuve chez K4** : be/mitarbeiter-2.mjs, rz-ma-chat-team, chat-lohn, chat (+4) | — rien |
| `lnManagementRepository.boxManuellZuordnen` | III | 5 | **familles déjà posées, aucune neuve chez K4** : be/lnb-1.mjs | — rien |
| `lnManagementRepository.lnHochladen` | III | 5 | **clef absente d'une variante ok** : `key, fileId, fname, akteur, von, bis, tage` manque à 2026-12-05|lnb|ln-neu-hochladen|B05#v3<br>**familles déjà posées, aucune neuve chez K4** : be/lnb-2.mjs, be/lnb-3.mjs | — rien |
| `materialRepository.bewegungBuchen` | III | 5 | **familles déjà posées, aucune neuve chez K4** : be/material-1.mjs, be/material-2.mjs, be/material-4.mjs, be/material-3.mjs (+2) | — rien |
| `unterkunftRepository.anlegen` | III | 5 | **clef absente d'une variante ok** : `daten, akteur` manque à 2026-11-26|unterkunft|funktion|uh-r2#v3<br>**familles déjà posées, aucune neuve chez K4** : be/unterkunft-1.mjs | — rien |
| `verwaltungRepository.psaArtikelSpeichern` | III | 5 | **familles déjà posées, aucune neuve chez K4** : be/verwaltung-3.mjs | — rien |
| `verwaltungRepository.psaBestellungSpeichern` | III | 5 | **familles déjà posées, aucune neuve chez K4** : be/verwaltung-3.mjs | — rien |
| `dokumentAblage.akzeptieren` | III | 4 | **clef absente d'une variante ok** : `grund` manque à 2026-11-28|lnb|ohne-g0|dokumentAblage.akzeptieren#kontroll<br>**aucune `rezept.familie` sur les gestes, ni au socle ni chez K4** : rien ne distingue les chemins d'écran des variantes — c'est la demande du groupe III, non servie | — rien |
| `dokumentAblage.freigeben` | III | 4 | **clef absente d'une variante ok** : `grund` manque à 2026-11-29|lnb|ohne-g0|dokumentAblage.freigeben#kontrolle<br>**familles déjà posées, aucune neuve chez K4** : u-dokument-ansicht.schirm.mjs | — rien |
| `dokumentAblage.korrekturAnfordern` | III | 4 | **valeur(s) de remplacement** : `gabarit` = « <gabarit du modèle LNW-INFRAGO, tel que gabaritFuerDokument le rend pour ce document> »<br>**clef absente d'une variante ok** : `art, gabarit` manque à 2026-11-28|lnb|rueckweg|dokumentAblage.akzeptieren#kontrol<br>**familles déjà posées, aucune neuve chez K4** : u-dokument-ansicht.schirm.mjs | — rien |
| `dokumentAblage.zustand` | III | 4 | **clef absente d'une variante ok** : `grund` manque à 2026-11-29|einsatzleiter|ohne-g0|dokumentAblage.zustand#ko<br>**aucune `rezept.familie` sur les gestes, ni au socle ni chez K4** : rien ne distingue les chemins d'écran des variantes — c'est la demande du groupe III, non servie | — rien |
| `durchfuehrungRepository.setzen` | III | 4 | **clef absente d'une variante ok** : `grundId` manque à 2026-11-29|einsatzleiter|rueckweg|durchfuehrungRepository.<br>**FAMILLES NEUVES RENDUES PAR K4** : durchfuehrung-setzen-nicht-durchgefuehrt, durchfuehrung-setzen-durchgefuehrt, durchfuehrung-setzen-zuruecknehmen — la porte est PRÊTE le jour où son rendu est au socle | — rien |
| `zeitbefundRepository.durchfuehrungSetzen` | III | 4 | **clef absente d'une variante ok** : `grundId, notiz, datumLabel` manque à 2026-12-04|einsatzleiter|ohne-m2|zeitbefundRepository.durc<br>**aucune `rezept.familie` sur les gestes, ni au socle ni chez K4** : rien ne distingue les chemins d'écran des variantes — c'est la demande du groupe III, non servie | — rien |
| `dokumentAblage.versenden` | III | 3 | **valeur(s) de remplacement** : `gabarit` = « <gabarit du modèle LNW-INFRAGO, tel que gabaritFuerDokument le rend pour ce document> »<br>**clef absente d'une variante ok** : `id, gabarit, von, sammelverantwortlicher` manque à 2026-11-28|lnb|ln-geplant-senden|B05#v3<br>**familles déjà posées, aucune neuve chez K4** : u-dokument-ansicht.schirm.mjs, lnw-versenden, kontrollbogen-senden | — rien |
| `notificationsRepository.sende` | III | 3 | **valeur(s) de remplacement** : `mitarbeiter` = « {les quinze Mitarbeiter des Stammdaten, m01 à m15} »<br>**clef absente d'une variante ok** : `akteur, name` manque à 2026-11-26|einsatzleiter|passage|notificationsRepository.s ; `n, akteur, name` manque à 2026-11-26|verwaltung|ohne-s3|verwaltungRepository.dokumen ; `n, name` manque à 2026-11-29|verwaltung|ohne-s3|datencenterRepository.unterl ; `n` manque à 2026-11-30|lohn|ohne-s3|lohnRepository.nachweisErzeugt#kon ; `n, akteur` manque à 2026-12-03|mitarbeiter|ohne-s3|kraftstoffRepository.tuevAb ; `akteur, name` manque à 2026-12-04|einsatzleiter|ohne-m2|notificationsRepository.s<br>**familles déjà posées, aucune neuve chez K4** : be/master-2.mjs | — rien |
| `zeitbefundRepository.istSetzen` | III | 3 | **clef absente d'une variante ok** : `pause, abgleich, planNetto` manque à 2026-11-26|einsatzleiter|ohne-r2|zeitbefundRepository.istS<br>**familles déjà posées, aucune neuve chez K4** : u-zeiterfassung.schirm.mjs, be/einsatzleiter-1.mjs, be/mitarbeiter-1.mjs | — rien |
| `nichtkonformitaetenRepository.erfassen` | III | 2 | **clef absente d'une variante ok** : `herkunft, herkunftRef, ziel, akteur, jetzt` manque à 2026-12-01|master|funktion|nk-r2#v3 ; `herkunft, herkunftRef, ziel, akteur, jetzt` manque à 2026-12-01|master|funktion|nk-r4#v3<br>**familles déjà posées, aucune neuve chez K4** : abweichung-melden | — rien |
| `zeitbefundRepository.qualifizieren` | III | 2 | **familles déjà posées, aucune neuve chez K4** : be/einsatzleiter-3.mjs, u-zeiterfassung.schirm.mjs | — rien |
| `kettenRepository.schrittZurueckziehen` | I | 7 | **clef absente d'une variante ok** : `grund, jetzt` manque à 2026-12-02|einsatzleiter|ohne-r2|kettenRepository.schrittA ; `grund, jetzt` manque à 2026-12-02|einsatzleiter|ohne-r2|kettenRepository.schrittW | — rien |
| `lnAnfrageRepository.erledigen` | I | 7 | **clef absente d'une variante ok** : `grund` manque à 2026-11-29|lnb|ohne-g0|lnAnfrageRepository.erledigen#kontr | — rien |
| `lnRepository.entfernen` | I | 7 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `rechnungRepository.aufheben` | I | 7 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `datencenterRepository.einstellungenSpeichern` | I | 6 | **clef absente d'une variante ok** : `akteur` manque à 2026-11-28|gf|veraltet|datencenterRepository.einstellungen | — rien |
| `lnPostfachRepository.kwSchliessen` | I | 6 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `notationRepository.regelnSpeichern` | I | 6 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `rueckRepository.erfassen` | I | 6 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `befundRepository.befundAnlegen` | I | 5 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `fuhrparkRepository.fahrzeugDokumentAnlegen` | I | 5 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `fuhrparkRepository.speichern` | I | 5 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `funktionenRepository.funktionenBestaetigen` | I | 5 | **clef absente d'une variante ok** : `grund` manque à 2026-11-27|verwaltung|ohne-g0|funktionenRepository.funktio | — rien |
| `kettenRepository.freigeben` | I | 5 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `kettenRepository.schrittAusfuehren` | I | 5 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `ln.sakraAnschreiben` | I | 5 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `lnManagementRepository.zeitraumAlleZuordnen` | I | 5 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `notationRepository.stellungnahmeSpeichern` | I | 5 | **clef absente d'une variante ok** : `id` manque à 2026-11-28|teamleiter|veraltet|notationRepository.stellung ; `id, baustelle, betreff, verursacher, erstelltVon, clientRequestId` manque à 2026-12-06|mitarbeiter|t11-5-stellungnahme|M13#v3 | — rien |
| `dokumentAblage.rueckgabe` | I | 4 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `lohnExportRepository.hinterlegen` | I | 4 | **valeur(s) de remplacement** : `eintrag.pruefsumme` = « {somme FNV du CSV}-{longueur} » | — rien |
| `nichtkonformitaetenRepository.bewerten` | I | 4 | **clef absente d'une variante ok** : `begruendung, jetzt` manque à 2026-12-02|gf|veraltet|nichtkonformitaetenRepository.bewer ; `id, schwere, wesentlich, begruendung, von, drole, akteur, jetzt` manque à 2026-12-02|qm|nk-bewerten|M08#v3 | — rien |
| `nichtkonformitaetenRepository.sofortmassnahme` | I | 4 | **clef absente d'une variante ok** : `jetzt` manque à 2026-12-02|gf|veraltet|nichtkonformitaetenRepository.sofor ; `id, text, von, drole, akteur, jetzt` manque à 2026-12-02|qm|nk-sofortmassnahme|M08#v3 | — rien |
| `nichtkonformitaetenRepository.wirksamkeitPruefen` | I | 4 | **clef absente d'une variante ok** : `id, wirksam, nachweis, akteur, jetzt` manque à 2026-12-01|master|funktion|nk-r5#v3 ; `jetzt` manque à 2026-12-06|gf|veraltet|nichtkonformitaetenRepository.wirks | — rien |
| `dokumentAblage.geteilt` | I | 3 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `dokumentAblage.unterschreiben` | I | 3 | **valeur(s) de remplacement** : `gabarit` = « <gabarit du modèle LNW-INFRAGO, tel que gabaritFuerDokument le rend pour ce document> » ; `einsaetze` = « <Einsätze des Schichten du document : B01 Frankfurt, 27.11, M01 Jonas Weber en 150 SA> »<br>**clef absente d'une variante ok** : `dokument` manque à 2026-11-27|mitarbeiter|passage|dokumentAblage.unterschreib ; `dokument` manque à 2026-11-27|mitarbeiter|veraltet|dokumentAblage.unterschrei ; `id, gabarit, bild, person, kundenName, einsaetze, ereignisId, zeit` manque à 2026-11-27|mitarbeiter|ln-lesen-unterschreiben|B01-M04#v3 ; `id, gabarit, bild, person, kundenName, einsaetze, ereignisId, zeit` manque à 2026-11-27|mitarbeiter|ln-bauueberwacher-unterschrift|B01- ; `dokument` manque à 2026-12-04|mitarbeiter|ohne-m2|dokumentAblage.unterschreib | — rien |
| `dokumentregisterZeigerRepository.vorschlagBestaetigen` | I | 3 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `dokumentregisterZeigerRepository.zeigerSetzen` | I | 3 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `kettenRepository.starten` | I | 3 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `lnDossierRepository.phaseZuruecknehmen` | I | 3 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `nichtkonformitaetenRepository.massnahmeHinzufuegen` | I | 3 | **clef absente d'une variante ok** : `id, art, text, aufgabeId, von, drole, akteur, jetzt` manque à 2026-12-02|qm|nk-massnahme|M08#v3 ; `aufgabeId, jetzt` manque à 2026-12-04|gf|veraltet|nichtkonformitaetenRepository.massn | — rien |
| `dokumentregisterZeigerRepository.vorschlagVerwerfen` | I | 2 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `lnDossierRepository.phaseSetzen` | I | 2 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `lnPostfachRepository.kwOeffnen` | I | 2 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `nichtkonformitaetenRepository.erklaerungAbgeben` | I | 2 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `nichtkonformitaetenRepository.schliessen` | I | 2 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `unterkunftEntscheidungRepository.entscheidungFesthalten` | I | 2 | **clef absente d'une variante ok** : `daten, akteur` manque à 2026-12-11|unterkunft|unterkunft-entscheidung|team-B08#woc | — rien |
| `lohnRepository.freigeben` | I | 1 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `lohnRepository.konditionenZuruecknehmen` | I | 1 | **valeur(s) de remplacement** : `id` = « <id d'une version datée de novembre, posée avant la clôture du 03.12> » | — rien |
| `fgVorschlagRepository.entfernen` | I | 0 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
