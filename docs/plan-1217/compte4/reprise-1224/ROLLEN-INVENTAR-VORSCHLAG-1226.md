# Rôles écrits en dur : proposition de classement (MA-TELEFON, 26.12.2026)

748 endroits neufs relus un par un (708 au dernier compte, 748 avec les fusions d'aujourd'hui et ma branche). Rien n'est inscrit : COORD lit et inscrit. Le détail prêt à copier est dans `ROLLEN-INVENTAR-VORSCHLAG-1226.json` (mêmes champs que la liste, plus `gruppe` à ôter). 29 anciennes lignes de la liste n'existent plus dans le code (`nicht_mehr_da`).

## 1. À regarder à part

### Un droit ou un destinataire paraît MANQUER
1. **« Unbeantwortet: Dokument läuft ab » ne sonne chez personne.** `dok_eskalation_sagen_1224` (et avant elle `erinnerungen_verarbeiten`, `zuweisung_benachrichtigen`) envoie au rôle `einsatzplaner`. Aucun profil du bureau ne donne ce rôle (`rolle_aus_drole` ne le rend jamais, `drole_aus_rolle` rend vide). À compter dans les deux bases : `select count(*) from public.profiles where rolle = 'einsatzplaner' and aktiv;`. Si c'est 0, l'alerte est perdue ; le destinataire naturel est l'Einsatzleitung.
2. **LN-Zeitraum et Geschäftsführung.** Wily dit aux autres profils « Die Geschäftsführung kann ihn einstellen » (`lnSchalten1225.js`), mais sa propre liste (`lnb`, `master`) refuse aussi la Geschäftsführung, et la porte du serveur (`ln_zeitraum_setzen`) demande `ln.bearbeiten`, que la semence ne donne qu'au LN-Management et à l'Administrator. Ou bien il manque le droit à la Geschäftsführung, ou bien la phrase doit nommer le LN-Management. À trancher par le Chef.
3. **Deuxième profil refusé.** `n3_ereignis_starts_lesen` regarde seulement `profiles.drole` : une personne qui porte Einsatzleitung ou Geschäftsführung en deuxième profil est refusée, alors que les autres portes lisent `zwilling_konto_profile`. Même remarque pour `josan_vertretung_gedeckt` (`hp.drole`) : la Vertretung d'un deuxième profil ne couvre pas.
4. **Cloche au rôle principal seulement.** `benachrichtige_rolle('einsatzleiter', …)` dans `dok_ablauf_sagen_1224` sonne chez le rôle principal ; la Verwaltung, dans la même fonction, passe par `glocke_empfaenger`. Deux règles dans une fonction.

### Un droit paraît DE TROP, ou une liste fixe double un droit réglable
5. **Prix du Mietmaterial, Projektmanager.** `dinge1224.js` compte le Projektmanager parmi ceux qui voient les montants ; ni `material.miete_geld` ni la liste sœur `mietmaterial1224.js` ne le nomment. Le serveur ne lui donne pas les prix : pas de fuite, mais la liste est fausse d'un nom.
6. **Listes fixes à côté d'un droit que l'Administrator peut changer** : s'il donne ou retire le droit, l'écran ne suit pas.
   - `projekte/vertragsdaten.js` (chefin, master, projektmanager) ↔ serveur `projekte.write` ;
   - `planspiel1215/lesen/regelkreis.js` (`EINSTELLEN_PROFILE.includes`) ↔ `planspiel.einstellen` ;
   - `mietmaterial1224.js` et `dinge1224.js` ↔ `material.miete_geld`, `material.miete_preis_lesen` ;
   - `lnSchalten1225.js` ↔ `ln.bearbeiten` ;
   - `planAuskunft1223.js` (`KONTAKT_DARF`) : aucun droit n'existe encore pour l'Ansprechpartner.
7. **La même liste écrite plusieurs fois** : « les 15 profils du bureau » ×4 (`namenSicht.js`, `teamUnterkunft1219/namen.js`, `zwillingModul1224.js`, `direkt/rechte.js`), « chefin, master » dans une trentaine de fichiers. Pas une faute aujourd'hui ; un profil neuf serait oublié quelque part.

### Une faute de l'outil lui-même
8. 66 relevés sont faux : l'outil cherche `F.some(`, `V.some(`, `GELD.has(`, `PLAN.has(` dans toute l'app dès qu'UN fichier a une liste de rôles de ce nom. Proposition : ne compter que si la liste est définie ou importée dans le même fichier. Je ne l'ai pas changé, car c'est un garde-fou : dis-moi oui et je le fais.

## 2. Les groupes

### A · Wily : comprendre et formuler (aucun droit) : 391

| Classement | Droit | Pourquoi | Endroits |
|---|---|---|---|
| kein_recht | — | Wily : wie ein Satz verstanden oder beantwortet wird, je nach Beruf ; die Tür der Handlung prüft das Recht danach | 391 : `freieSaetzeAlltag1225.js`, `freieSaetzeHaus1225.js`, `freieSaetzeLeitung1225.js`, `gesprochen.js`, `gesprochenGeld.js`, `gesprochenHausFahrt1224.js` ×4, `gesprochenLohn.js`, `gesprochenLohnKurz1224.js` ×3, `gesprochenMehr.js` ×4, `gesprochenRessourcen.js`, `gesprochenSmart1224.js`, `gesprochenVerwaltung1224.js` ×3, `gesprochenZahl1224.js`, `fuhrpark.js`, `haus.js` ×2, `rest.js`, `sprache.js` ×3, `tagesFrage1225.js`, `index.js`, `alltag.js` ×2, `betrieb1224.js` ×3, `dokumente.js`, `ln.js`, `mehrFuhrpark.js`, `personen.js`, `planFrage1225.js`, `planung.js`, `qualitaet.js`, `loesung1224.js`, `alltag1224.js`, `auftragWeiter1225.js`, `AssistentFrage.jsx`, `handelnBueroDritte.js`, `handelnBueroMehr.js`, `hausFahrtOrdre1224.js` ×5, `kraftFragen1224.js`, `kurzAuftrag1225.js` ×11, `kurzBuero1225.js` ×2, `kurzHausZwei1225.js` ×16, `kurzTaeglich1225.js` ×2, `lohnOrdre1224.js` ×3, `personalOrdre1224.js` ×3, `personalOrdreMehr1225.js` ×3, `siebenOrdre1224.js` ×5, `unterwegs.js` ×14, `unterwegsBaustelle.js` ×2, `amtLuecke1225.js` ×6, `auftragAmt1225.js` ×3, `auftragTafel1225.js` ×3, `auftragTafelHaus1225.js` ×5, `auftragTafelMa1225.js`, `bueroIch1225.js` ×8, `bueroSaetze.js` ×4, `fehltNeu1225.js` ×2, `fehltSatz1225.js` ×5, `freiFuhr1225.js` ×4, `freiKraft1225.js` ×24, `freiWort1225.js` ×8, `fuhrWort1225.js` ×6, `fuhrWortKarten1225.js`, `fuhrpark1225.js`, `haus-a5c.js` ×3, `kartenDeckung1225.js`, `klarSatz1225.js`, `klartext1225.js` ×3, `klartextDrei1225.js` ×2, `klartextFuenf1225.js` ×4, `klartextLn1225.js` ×17, `klartextMehr1225.js` ×5, `klartextVier1225.js` ×3, `knopfRest1225.js`, `kraftWort1225.js` ×8, `lageGesten.js`, `lohnMehr1225.js` ×5, `lohnSaetze1225.js` ×9, `maAbteilung1225.js`, `materialQr1225.js`, `materialWort1225.js` ×3, `mehrWort1225.js` ×16, `mundAmt1225.js`, `mundBefund1225.js` ×2, `mundFehlt1225.js` ×33, `mundGeld1225.js` ×12, `mundHaus1225.js` ×2, `mundKnopf1225.js` ×11, `mundLager1225.js` ×2, `mundLn1225.js`, `mundRessourcen1225.js`, `mundRest1225.js`, `mundWirt1225.js` ×2, `ortGefahr1225.js`, `personalMehr1224.js` ×2, `personalPapier.js`, `projekt.js`, `qmOrdre1225.js` ×2, `rsFuhrparkMehr.js`, `rsFuhrparkZwilling.js`, `rsKraftBelege.js` ×2, `rsKraftExtra.js` ×2, `rsKraftGeld.js`, `rsMaterialMehr.js`, `rsRest1225.js` ×3, `sinnTreu1225.js` ×6, `teamleiter1225.js`, `verwaltungSaetze1225.js` ×9, `vorrangSatz1225.js` ×2, `zweiAuftraege1225.js` ×2, `grund.js` ×2, `qmBefund1225.js` |

### B · Wily : vraies portes et destinataires : 58

| Classement | Droit | Pourquoi | Endroits |
|---|---|---|---|
| zuordnung | — | An wen Wily eine Bitte richtet oder welcher Kanal gilt, nach dem eigenen Profil | 8 : `auftragWeiter1225.js` ×2, `loesung1224.js`, `werkzeug.js` ×3, `geldZeitFrei.js`, `geldZeiten.js` |
| tor | neu: koordination.aufgabe_zuweisen | Das Qualitätsmanagement fragt und schlägt vor, es weist keine Aufgabe zu (GF-03) | 15 : `auftragWeiter1225.js` ×2, `u-aufgabe.js` ×2, `u-buero-tueren.js`, `u-geld-tueren.js`, `u-meldungen.js`, `u-stamm.js`, `u-unterkunft-tueren.js`, `u-verwaltung.js` ×2, `werMacht.js` ×3, `denktWeiter1225.js` |
| tor | bestehend: material.miete_geld + material.miete_preis_lesen | Beträge des Mietmaterials ; der Server hält die Grenze | 3 : `dinge1224.js`, `mietmaterial1224.js` ×2 |
| tor | neu: dokumente.alle_arten_lesen | Die Einsatzleitung bekommt nur die Scheine genannt, nicht die übrige Akte | 4 : `dokumente.js`, `nachweise1224.js` ×2, `personen.js` |
| tor | neu: koordination.wartet_auf_gf_lesen | Was auf die Geschäftsführung wartet (Server zwilling_wartet_auf_gf_1224) | 6 : `koordination.js` ×6 |
| admin_fest | — | Nur Geschäftsführung und Administrator | 8 : `smart.js` ×3, `AssistentFrage.jsx`, `Falsch1225.jsx`, `koordination.js` ×3 |
| tor | bestehend: Bereich stammdaten (stammGruppeDarf « mitarbeiter ») | Doppelte Personen, nur für den, der Mitarbeiter ändert | 1 : `verwaltung1224.js` |
| standardliste | bestehend: sonder.gewinn_sehen | Rückfall an rechtOderListe1219 | 1 : `wirtschaft.js` |
| tor | bestehend: Bereich lohn (Personalnummer) | Wer die Personalnummer ändert ; die Tür prüft noch einmal | 1 : `drei1225.js` |
| admin_fest | — | Rechte ändert nur, wer DARF_RECHTE_AENDERN trägt ; der Server prüft (rechte_setzen) | 2 : `geldRechte.js` ×2 |
| empfaenger | bestehend: Glocke « recht_geaendert » an das betroffene Profil | Leitung bekommt sie nicht | 1 : `geldRechte.js` |
| tor | bestehend: ln.bearbeiten + schreiben.dateien | LN-Zeitraum einstellen (ln_zeitraum_setzen) | 2 : `lnSchalten1225.js` ×2 |
| tor | bestehend: Bereich verwaltung (Schutzausrüstung) | Wer eine Bestellung oder Rückgabe der Schutzausrüstung bucht | 4 : `personalPapier.js` ×4 |
| admin_fest | — | Eine Maßnahme genehmigen oder ablehnen | 1 : `projektAendern.js` |
| kein_recht | — | Nur der Satz der Antwort ; der Server filtert die Zeilen | 1 : `projektQm.js` |

### C · App, Lage, cloche, projets, V2 : 94

| Classement | Droit | Pourquoi | Endroits |
|---|---|---|---|
| admin_fest | — | Karte oder Ansicht nur für Geschäftsführung und Administrator (0 : nur Administrator) | 13 : `LoeschResteKarte.jsx`, `App.jsx` ×2, `schalter.js`, `PilotPult.jsx` ×3, `Rundgang.jsx` ×2, `fuhrpark.js`, `stau.js`, `LageOrt.jsx`, `lageOrtTor.jsx` |
| empfaenger | bestehend: Glocke an die Teamleitung | Wiedervorlage einer Lehre, Sammelglocke der Wiederkehr | 2 : `lehreRevision1225.js`, `wiederkehrSammel.js` |
| tor | bestehend: ansicht.lohnauto | Lohn-Kette ; Einsatzleitung und Qualität haben nur den Verfolgungsteil | 4 : `lohnRecht1223.js`, `lohnSchalter.js`, `LohnBetragHinweis.jsx`, `Anschluss.jsx` |
| tor | neu: plan.ansprechpartner_sehen | Name des Ansprechpartners beim Kunden | 3 : `planAuskunft1223.js` ×2, `lage.js` |
| zuordnung | — | Wer eine Sache bekommt oder für wen der Satz spricht | 15 : `bestellt.js`, `u-aufgabe.js` ×2, `u-buero-tueren.js` ×2, `u-planbedarf-tueren.js`, `u-verwaltung-tueren.js`, `glockeWeg.js` ×3, `pruefung.js`, `materialAufgabe1225.js` ×2, `vertretungHeute.js` ×2 |
| tor | bestehend: Bereich verwaltung / darfMitarbeiterEinladen | Selbst eintragen oder an die Verwaltung geben | 3 : `u-buero.js` ×3 |
| admin_fest | — | « Bezahlt » bestätigt nur der Administrator (Server : 42501) | 1 : `u-lohn-schritte.js` |
| zuordnung | — | Liste der Büro-Profile, die einen Teil bekommen (nie der Lohn) | 2 : `sicht.js` ×2 |
| kein_recht | — | Kacheln ohne Jahreszahl, reine Rechenersparnis | 2 : `gfAbteilungSteuerung.js`, `GfAbteilungLeiste.jsx` |
| tor | bestehend: Server-Regel lohn_auszahlung_garde | Wer nicht darf, fragt nicht | 1 : `auszahlung1224.js` |
| standardliste | bestehend: ansicht.lohnauto (volle Pfändung) | Wer die Pfändung ganz liest | 2 : `pfaendung.js` ×2 |
| tor | bestehend: material_lohnabzug_material() + Bereich material | Gleiche drei Profile wie am Server | 2 : `verlustLohnabzug1224.js` ×2 |
| empfaenger | bestehend: Glocken der Einsatzleitung (ma_absage, ma_problem, abwesenheit_konflikt, au_eingegangen) | Nur bei ihr werden sie als erledigt gezeigt | 1 : `erledigtSieben1223.js` |
| tor | neu: planung.frage_lesen | Teamleitung stellt Planungsfragen, ohne zu schreiben | 2 : `nurFragen.js` ×2 |
| tor | bestehend: projekte.write | Vertragsdaten eines Projekts schreiben | 2 : `vertragsdaten.js` ×2 |
| admin_fest | — | Leitstand der Lage, nur Geschäftsführung und Administrator | 4 : `Lage.jsx` ×4 |
| kein_recht | — | Nur die Reihenfolge auf dem Schirm (Zahlen zuerst) | 8 : `Lage.jsx` ×6, `ProfilTag.jsx` ×2 |
| tor | bestehend: Bereich stammdaten (je Blatt das Fachprofil) | Liste einlesen | 1 : `schalter.js` |
| zuordnung | — | Die Büro-Profile, für die ein Name genannt oder gelesen wird | 6 : `namenSicht.js` ×2, `namen.js` ×2, `SignalMarken.jsx`, `kreislauf.js` |
| tor | neu: start.heute_im_buero | Der Satz « Heute » auf der Startseite | 2 : `zaehlen.js` ×2 |
| standardliste | bestehend: sonder.vollzugriff | Rückfall an rechtOderListe1219 | 3 : `prognoseEcht.js`, `wissenAm.js`, `serverUhrEcht.js` |
| admin_fest | — | Eine gelernte Regel entscheiden | 3 : `lernen1219.js` ×2, `lernenEcran1219.js` |
| standardliste | bestehend: fuhrpark.select + unterkunft.select | Rückfall an rechtOderListe1219 (gemeinsam.js#darf) | 3 : `einheitDoppeltEcht.js`, `fahrzeugWegEcht.js`, `teilDossierEcht.js` |
| empfaenger | bestehend: Unterkunft-Vertrag « storniert » (Unterkunft, Verwaltung) | Gleiche Empfänger wie UNTERKUNFT_VERTRAG_EMPFAENGER | 2 : `unterkunftStorno1220.js` ×2 |
| empfaenger | bestehend: Glocken-Regel glockeNoetig.js (NOETIG_ROLLEN) | Welche Glocke bei der Leitung klingelt | 2 : `glockeNoetig.js` ×2 |
| tor | bestehend: Büro-Profil (zwilling_buero_profile) | Nur Konten des Büros | 3 : `kopf.js`, `MeinZwillingTor.jsx`, `ueberall.js` |
| tor | bestehend: DARF_RECHTE_AENDERN ; sonder.werksreset ; Büro-Profil (zwilling_buero_profile) | Katalog, Konto-Lesungen | 2 : `katalogWahr1224.js`, `lageErste.js` |

### D · Planspiel : 99

| Classement | Droit | Pourquoi | Endroits |
|---|---|---|---|
| standardliste | bestehend: planspiel.simulieren | Rückfall an hatRecht | 2 : `planspielRecht1223.js`, `planspielRechte.js` |
| tor | bestehend: planspiel.einstellen | Wer Fristen, Vertretung, Zuständigkeit einstellt | 4 : `planspielRechtRein1223.js`, `lesen.js` ×2, `regelkreis.js` |
| tor | bestehend: planspiel.lesen | Wer das Planspiel öffnet | 12 : `zwillingModul1224.js` ×2, `Stockwerke.jsx` ×2, `fassungRecht1223.js`, `planZiel.js`, `quellen1222.js`, `lesen.js`, `fallZiel.js`, `module.js`, `lauf.js`, `innenViele.js` |
| tor | neu: planspiel.alle_abteilungen | Leitung und Teamleitung (Ketten : auch Einsatzleitung) sehen jede Abteilung | 10 : `folgen.js` ×2, `regelkreis.js` ×2, `ketten.js` ×2, `modell.js` ×2, `stadt.js` ×2 |
| kein_recht | — | Vorladen, Rechnen, Beschriften ; keine Entscheidung über Zugang | 6 : `geteilt.js`, `stadt.jsx` ×2, `wirkung.js`, `dinge.js`, `dran.js` |
| zuordnung | — | Name eines Bereichs oder Liste der Profile eines Bildes | 25 : `gesten.js`, `_vertrag.js`, `fahrgemeinschaft.js` ×2, `fuhrpark.js`, `kraftstoff.js`, `material.js`, `unterkunft.js` ×2, `vertrag.js` ×2, `Teile.jsx`, `modell.js` ×2, `stadt.jsx` ×4, `zeilen.js` ×5, `signale.js`, `wegUebernehmen.js` |
| empfaenger | bestehend: Signal der Ablauf-Karte | Wer den Alarm oder die Meldung im Planspiel bekommt | 3 : `alarm.js`, `versucheAusfall1222.js` ×2 |
| admin_fest | — | Leitung (Geschäftsführung, Administrator) im Planspiel | 33 : `halten.js`, `katalog.js` ×2, `lesen.js` ×2, `vorab.js` ×3, `ich.js` ×3, `rechte.js` ×6, `faelle_werkzeug.js`, `schalter.js`, `anstoss.js` ×2, `fassungHandeln1223.js`, `einst.js`, `lesesicht.js` ×2, `nurLeitung.js`, `rechteHaus.js`, `anschluss.js`, `einst_pult.js`, `quellen.js`, `raeumePlus.js` ×2, `sichtbarkeit.js` |
| tor | bestehend: planspiel.lesen + Schalter planspiel:alles_lesen_1223 | Die 13 Büro-Profile, die alles lesen | 2 : `rechte.js`, `lesesicht.js` |
| tor | bestehend: ansicht.verlauf (Zeilenregel des Servers) | Sagt « nur zum Teil sichtbar » ; der Server gibt den anderen null Zeilen | 2 : `entschieden.js` ×2 |

### E · Mein Zwilling : 17

| Classement | Droit | Pourquoi | Endroits |
|---|---|---|---|
| admin_fest | — | Leitung (Geschäftsführung, Administrator) | 11 : `Anschluss.jsx` ×3, `LohnTeil.jsx` ×2, `fuerWen.js` ×2, `tagVorbei1224.js` ×2, `tagesLauf1225.js` ×2 |
| tor | bestehend: ansicht.lohnauto | Lohn-Vorgänge zeigt der Zwilling nur, wer den Lohn sieht | 4 : `liste.js` ×3, `fuerWen.js` |
| standardliste | bestehend: MEDIZIN_RECHT (nachweisName.js#darfMedizin) | Name eines medizinischen Papiers | 1 : `nachweisName.js` |
| zuordnung | — | Kurzname → Profil, für die Worte einer Regel | 1 : `worte.js` |

### F · Serveur (SQL) : 23

| Classement | Droit | Pourquoi | Endroits |
|---|---|---|---|
| empfaenger | bestehend: Glocke « Dokument läuft ab » | benachrichtige_rolle : jedes aktive Konto mit dieser Rolle | 4 : `dok_ablauf_sagen_1224` ×2, `dok_eskalation_sagen_1224` ×2 |
| tor | bestehend: das Recht der vertretenen Funktion (p_recht) | Vertretung nie für Lohn und Administrator | 1 : `josan_vertretung_gedeckt` |
| tor | bestehend: Bereich material (state:material) | Lohnabzug vorschlagen | 1 : `material_lohnabzug_material` |
| tor | neu: zwilling.ereignis_starts_lesen | Geschäftsführung, Administrator, Einsatzleitung ; sonst planspiel_alles_lesen | 1 : `n3_ereignis_starts_lesen` |
| tor | bestehend: planspiel.lesen / planspiel.tief / planspiel.einstellen | Die Tür der Planspiel-Rechte selbst | 3 : `planspiel_darf_fuer` ×3 |
| admin_fest | — | Nur der Administrator stellt es ein | 3 : `planspiel_freigabe_garde`, `planspiel_rechte_wache`, `planspiel_schalter_wache` |
| kein_recht | — | Kein Zugang : Anzeigename, Inhaber einer Zeile, Wort im Verlauf | 4 : `planspiel_freigabe_setzen`, `planspiel_qm_woche_lesen`, `zwilling_profil_traeger_setzen`, `zwilling_wartet_auf_gf_1224` |
| tor | neu: planspiel.qm_woche_lesen | Qualitätsmanagement und Leitung | 1 : `planspiel_qm_woche_lesen` |
| empfaenger | bestehend: Glocke « Frist überfällig » an die Geschäftsführung (zwilling_hauptprofil_konten) | 20261225… und 20261226010600 | 3 : `tagesbericht_frist_erinnern_1225` ×3 |
| tor | bestehend: Zuständigkeit des Ablaufs (zwilling_ja_profile) | Ja, Nein, Rückgängig ; Lohn nur beim Lohn (Ordnung vom 25.12.) | 2 : `zwilling_ja_darf_fuer` ×2 |

### X · Faux relevés de l'outil : 66

| Classement | Droit | Pourquoi | Endroits |
|---|---|---|---|
| kein_recht | — | Même nom qu'une liste de rôles d'un autre fichier | 66 : `leseSammler.js`, `diktatWorte1225.js`, `erkennen.js` ×2, `daneben1225.js`, `fahrt.js`, `geld1224.js`, `kostenFehlen1224.js`, `mehrLohn.js` ×2, `mehrUnterkunft.js`, `mitarbeiter.js`, `planFrage1225.js`, `statistik1224.js` ×11, `team1225.js`, `statFrage1224.js` ×2, `wocheLeeren.js`, `nurVorschlag1225.js`, `freiesFahrzeug.js`, `u-qualitaet-tueren.js` ×2, `dossierGespraech1225.js` ×2, `ohrSprache.js` ×2, `planOrdres.js` ×3, `einBlock.js`, `entscheidung1221.js`, `ablaeufe.js`, `signale.js`, `schalter.js`, `auftragGang.js`, `lage.js`, `teil.js`, `planspiel.gen.js` ×2, `figuren.jsx`, `_herkunft1222.js` ×2, `fahrgemeinschaft.js`, `woche.js`, `leseFenster.js`, `verlauf.js`, `signalErledigt.js`, `kontoEinmal.js`, `KostenEintragen.jsx`, `monatsTore.js`, `rahmen.js`, `neuStart.js`, `quelle.js`, `MeinZwillingTor.jsx` ×2, `lesen.js` |
