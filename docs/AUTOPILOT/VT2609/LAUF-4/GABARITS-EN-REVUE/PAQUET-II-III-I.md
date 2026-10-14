# LE PAQUET II / III / I — écrit d'avance, prêt à partir EN UNE FOIS

Écrit par CET le 14.10.2026, tête `93e776a0f` (train 60). Ce fichier est la commande exacte que les
groupes II, III et I passent à K4, **porte par porte**, pour que le jour où son rendu est au socle le
paquet parte d'un coup — comme R1 est parti d'un coup le jour de l'interpolation de K9 (19 gabarits),
et comme `rechte.schreibrechtSetzen` est tombée le jour où l'app a posé son ancre (82 fautes).

**171 portes, 870 fautes** : II 103, III 30, I 38. C'est le deuxième bloc du reste après le groupe IV,
et c'est le moins cher à lever — il ne demande rien à l'app, seulement que le GESTE porte ce que
l'écran montre déjà.

## L'ÉTAT DU RENDU DE K4, MESURÉ ET NON SUPPOSÉ

K4 a DÉCLARÉ son rendu : branche `lauf4-k4-reprise`, tête **`0f234a4bf`** (14.10 06:41, « les six
pièces, ligne d'état et rapport §24 »). Je ne me fie pas à la déclaration : j'ai monté sa branche à
côté de la mienne et rejoué le relevé dessus. Le verdict est net, et il est en deux moitiés.

**CE QUE SON RENDU APPORTE — une porte sur 171, et c'est une vraie.** `durchfuehrungRepository.setzen`
reçoit sa FAMILLE PAR VARIANTE, exactement les trois noms que j'avais rendus le 13.10 :
`durchfuehrung-setzen-nicht-durchgefuehrt` (6 gestes), `durchfuehrung-setzen-durchgefuehrt` (2) et
`durchfuehrung-setzen-zuruecknehmen` (4), assignées par `eingabe.status`. C'est le seul ajout de
familles de tout son rendu (316 familles au socle, 319 chez lui).

**CE QUE SON RENDU N'APPORTE PAS — les clefs.** Le Drehbuch porte **1 070 valeurs de remplacement**
(« `<id du dossier …>` », « `{belegId}` ») au socle. Sur sa branche : **1 070 aussi. Aucune ne tombe.**
Mesuré par `_outils/fakten-manque.mjs`, qui lit les deux arbres et ne garde que la différence :
**0 des 171 portes voit une seule de ses valeurs de remplacement remplacée.** Son rendu régénère la
sortie du générateur, re-tague les destructrices et complète la prose des fiches — il ne fait pas
encore porter au geste la clef que l'écran montre.

**CONSÉQUENCE, ET C'EST LA RAISON D'ÊTRE DE CE FICHIER : LE PAQUET NE PEUT PAS PARTIR AUJOURD'HUI, ET
CE N'EST PAS UN RETARD DE MA PART.** 170 des 171 portes attendent une levée qui n'est pas dans le
rendu déclaré. La 171e est servie, et je ne l'ai pas laissée attendre : son gabarit est PRÉ-POSÉ
(ci-dessous).

## CE QUI EST DÉJÀ POSÉ POUR LE JOUR J

`scripts/v10/lauf4/ecran/rezepte/durchfuehrung-setzen-nicht-durchgefuehrt.json` est **au catalogue
depuis aujourd'hui, et il est INERTE**. Il ne déclare AUCUNE porte (`toren` retiré) et porte le nom
d'une famille qu'aucun geste du socle ne nomme : mesuré, **0 geste changé au socle**. Le jour où le
rendu de K4 arrive, les 6 gestes de sa famille le prennent et EUX SEULS : mesuré sur sa branche,
**+4 gestes jouables, 0 devenu fautif**. Les 3 gestes que ce gabarit aurait cliqués de travers s'il
avait été posé sur la PORTE (ce pour quoi je l'avais renvoyé à S2) partent aux deux autres familles.

C'est la forme que doit prendre tout le paquet : **écrire les gabarits d'avance et les poser INERTES**,
nommés par la famille que K4 rendra, plutôt que de les poser sur la porte et d'espérer.

## CE QUI MANQUE, PORTE PAR PORTE

Trois formes d'obstacle, et elles ne se demandent pas à la même personne :

| Forme | Portes | Ce que K4 doit faire |
|---|---|---|
| **valeur de remplacement** | 93 | remplacer la chaîne « `<…>` » ou « `{…}` » par la valeur RÉELLE que l'écran rend (un nom, un libellé, une date) |
| **clef absente d'une variante « ok »** | 39 | poser sur CETTE variante la clef que ses sœurs portent — sinon le gabarit la refuse en « exige des valeurs » et on perd un geste jouable |
| **rien de lisible dans l'eingabe** | 40 | l'obstacle n'est PAS côté FAKTEN : il est à l'écran (ancre, appelant). La ligne de la porte au registre le dit ; ces 40 ne sont pas à demander à K4 |

Une porte peut porter deux formes. Les 40 « rien de lisible » restent dans ce tableau pour qu'on voie
le paquet entier d'un coup, mais **c'est au registre qu'on lit leur vrai obstacle** — les ranger ici
sans le dire ferait croire à K4 qu'elles sont à lui.

## COMMENT SAVOIR QUE LE JOUR J EST ARRIVÉ (et ne pas le demander)

```
git fetch origin lauf4-k4-reprise
node docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/fakten-manque.mjs <liste.json> --contre <arbre de K4>
```

La ligne de compte rendu dit combien de portes voient une valeur de remplacement tomber. Tant qu'elle
dit 0, il n'y a rien à poser et le dire autrement serait une promesse. Dès qu'elle dit autre chose,
les portes nommées « ✅ réglé par K4 » sont celles dont le gabarit s'écrit le jour même.

## LE TABLEAU

| Porte | Groupe | Fautes | Ce qui manque exactement côté FAKTEN | Le rendu de K4 |
|---|---|---|---|---|
| `koordinationRepository.berichtWiederherstellen` | II | 9 | *rien de lisible dans l'eingabe* : l'obstacle est ailleurs (ancre, appelant) — voir sa ligne au registre | — rien |
| `kraftstoffRepository.belegverlustZuruecknehmen` | II | 9 | **valeur(s) de remplacement** : `verlustId` = « {verlustId} » | — rien |
| `kraftstoffRepository.lohnabzugAblehnen` | II | 8 | **valeur(s) de remplacement** : `id` = « {lohnabzugId} » | — rien |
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
| `lnPostfachRepository.erwartungZuruecknehmen` | II | 6 | **valeur(s) de remplacement** : `sid` = « {sid de la Schicht du 03.12. à VT2609-B01 Frankfurt} » | — rien |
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
| `durchfuehrungRepository.setzen` | III | 8 | **clef absente d'une variante ok** : `grundId` manque à 2026-11-29|einsatzleiter|rueckweg|durchfuehrungRepository.<br>**FAMILLES NEUVES RENDUES PAR K4** : durchfuehrung-setzen-nicht-durchgefuehrt, durchfuehrung-setzen-durchgefuehrt, durchfuehrung-setzen-zuruecknehmen — la porte est PRÊTE le jour où son rendu est au socle | — rien |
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
