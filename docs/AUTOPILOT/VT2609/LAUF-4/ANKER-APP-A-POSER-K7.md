# LAUF 4 · K7 · LES ANCRES D’APP À POSER, GROUPÉES PAR FICHIER SOURCE

**Ce fichier est une EXTRACTION, pas une source.** Il est engendré depuis
`ANKER-LECTEUR-K7-TABLE.json` par `node scripts/v10/lauf4/leser-anker-poser.mjs`.
La table complète, avec les noms qui se résolvent et le motif de chaque ligne, est dans
`ANKER-LECTEUR-K7.json` (les décisions, écrites à la main) et `ANKER-LECTEUR-K7-TABLE.json`
(décisions + preuves rejouées sur l’arbre).

**Tête : `aae91088a`** — v2-socle, train 61, redate le 14.10.2026 apres la fusion du socle. La table a d'abord ete ecrite sur 93e776a0f (train 60) ; le train 61 touche douze fichiers de src/ et aucun du Drehbuch, et le verdict rejoue a la nouvelle tete rend les MEMES 159 noms, 642 citations, 68 resolus / 91 a poser, 0 faute et 0 derive, sur un releve inchange a 2 286 ancres.

Verdict :
`node scripts/v10/lauf4/leser-anker.mjs --pruefen`, au code de sortie nu.

**C’est une LISTE DE PROPOSITIONS À SIGNER.** Rien n’est posé : ni dans `src/`, ni dans le
Drehbuch, ni dans `kontrollen.mjs`.

## Le compte

| | noms | citations |
|---|---|---|
| résolus vers une ancre réelle | 14 | 64 |
| **ancres d’app à poser** | **91** | **426** |
| total du tas | 105 | 490 |

Les 91 poses se répartissent sur **30 fichiers**.

## D’abord : les 10 dont **l’app a déjà fixé le nom**

Pour celles-ci il n’y a rien à choisir. Deux registres de navigation de l’app portent le nom
en clair — `ENTSCHEIDUNG_ANKER` (`src/lib/entscheidungen.js:876-888`), la cible où une escalade
envoie, et `REF_TABELLEN` (`src/modules/todo/aufgabe.js:102-120`), la pièce que cite une tâche —
et **aucun composant ne le rend**. L’escalade ouvre donc la vue et ne trouve pas son ancre.
C’est un défaut d’app à part entière, qui dépasse ce lot.

| nom (fixé par l’app) | cit. | où l’app le nomme | écran cible | fichier de pose |
|---|---|---|---|---|
| `einsatzleiter-unbest-board-lecture` | 17 | `src/lib/entscheidungen.js:877`<br>`src/modules/todo/aufgabe.js:117` | `unbest` | `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx` |
| `lnb-rechnung-abgleich` | 11 | `src/modules/todo/aufgabe.js:114` | `ln` | `src/modules/ln/components/RechnungAbgleich.jsx` |
| `verwaltung-abwesenheit-telefonisch` | 4 | `src/lib/entscheidungen.js:886` | `antr` | `src/legacy/App.jsx` |
| `verwaltung-unterkunft-vertrag` | 4 | `src/lib/entscheidungen.js:887`<br>`src/modules/todo/aufgabe.js:109` | `unterkunft` | `src/modules/unterkunft/components/UnterkunftBereich.jsx` |
| `mitarbeiter-kraftstoff-beleg` | 3 | `src/lib/entscheidungen.js:881`<br>`src/modules/todo/aufgabe.js:116` | `fuel` | `src/modules/kraftstoff/components/MeineAnfragen.jsx` |
| `teamleiter-aufgabe-statut` | 3 | `src/lib/entscheidungen.js:884` | `todos` | `src/modules/koordination/components/TeamleiterBereich.jsx` |
| `chefin-bericht-lesen` | 2 | `src/lib/entscheidungen.js:883`<br>`src/modules/koordination/sichten.js:86`<br>`src/modules/todo/aufgabe.js:104` | `berichte` | `src/modules/koordination/components/GfCockpit.jsx` |
| `lohn-abzuege-kraftstoff-decide` | 1 | `src/lib/entscheidungen.js:880` | `lohn` | `src/modules/lohn/components/LohnabzuegeTab.jsx` |
| `material-engpass-avant-einsatz` | 1 | `src/lib/entscheidungen.js:882`<br>`src/modules/todo/aufgabe.js:110` | `material` | `src/legacy/App.jsx` |
| `verwaltung-dokument-pruefen` | 1 | `src/modules/todo/aufgabe.js:105`<br>`src/modules/todo/aufgabe.js:115` | `dokumente` | `src/modules/verwaltung/components/VerwaltungBereich.jsx` |

## Ensuite : toutes les poses, par fichier source

### `src/legacy/App.jsx` — 23 ancre(s), 100 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `mitarbeiter-fahrgemeinschaft` | 19 | MaFahrgemeinschaftPanel (20088+) | la ligne d'etat du covoiturage du jour (Fahrer / Mitfahrer / aucune Fahrt) et l'heure de rendez-vous |
| `einsatzleiter-antr-urlaub-voir` | 13 | Antraege (13049-13534) | la carte d'un Urlaub en lecture (sans bouton de decision) et la ligne d'absence |
| `mitarbeiter-stunden` | 10 | MaStunden (21098-21261) | la cellule d'heures d'un jour, le total du mois, et la ligne Urlaubskonto avec son solde |
| `teamleiter-antrag-urlaub` | 9 | Antraege (13049-13534) | la carte d'un Urlaub / Krankmeldung, avec son etat et ses dates |
| `mitarbeiter-fahrzeug` | 7 | MaProfil (21439+) | la carte « Mein Fahrzeug » : immatriculation, periode d'attribution, etat (uebernommen / Panne / kein Fahrzeug) |
| `pm-aushang-suivi` | 6 | MsgsView | la carte d'un Aushang avec son compteur « n gelesen » et ses gestes |
| `mitarbeiter-lohnabrechnung` | 5 | MaProfil (21439+) | la ligne d'un bulletin depose (mois, montant, lien de telechargement) |
| `mitarbeiter-unterkunft` | 4 | MaProfil / bloc Meine Unterkunft | la carte du logement : nom, adresse, periode, etat (beendet) |
| `statistiker-finanzen-rechnung` | 4 | FinanzenView | la ligne d'un Kasten avec sa Rechnungs-Nr. et son montant |
| `verwaltung-abwesenheit-telefonisch` **(nom fixé)** | 4 | Antraege (13049-13534) | le bouton « Abwesenheit erfassen », la ligne creee et le compte par type |
| `einsatzleiter-msgs-envoyer` | 3 | MsgsView | le fil d'un destinataire et la ligne d'un message envoye |
| `teamleiter-schwarzes-brett` | 3 | MsgsView | la carte d'un Aushang publie et son compteur de lectures |
| `einsatzleiter-antr-krank-decider` | 2 | Antraege (13049-13534) | la carte d'une Krankmeldung et son compte de Schichten touchees |
| `einsatzleiter-cockpit-accueil` | 2 | Cockpit | le bloc « Heute im Einsatz » avec son compte, et le bloc Warnungen avec son etat vide |
| `antr` | 1 | Antraege (13049-13534) | le bloc des absences de la semaine |
| `einsatzleiter-brett-publier` | 1 | MsgsView | le formulaire de publication d'un Anschlag et la ligne publiee |
| `einsatzleiter-wa-rueckmeldung` | 1 | WhatsAppExport | la ligne d'une personne dans la liste WhatsApp, son etat et les gestes relancer / bestaetigt / retirer |
| `lohn-suche-globale` | 1 | MsgsView / recherche globale | le champ de recherche globale et la ligne de resultat |
| `lohn-verlauf-exports` | 1 | LohnView (13733-13827) | le bloc Mitarbeiter-Verlauf et ses trois boutons d'export |
| `material-engpass-avant-einsatz` **(nom fixé)** | 1 | MaterialView / bloc Woche | l'alerte « Materialpruefung vor Einsatz erforderlich » et son etat vide |
| `mitarbeiter-nachweise` | 1 | MaProfil (21439+) | la liste des Nachweise du salarie et leur etat |
| `statistiker-mitteilungen` | 1 | MsgsView | l'onglet d'un sujet de Mitteilungen et sa ligne de refus |
| `unterkunft-msgs` | 1 | MsgsView | le fil d'un sujet Unterkunft et sa ligne de message |

### `src/modules/statistik/components/StatistikBereich.jsx` — 8 ancre(s), 78 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `statistiker-rentab-analysieren` | 29 | RentabilitaetTab (905-1280) | une ancre par LIGNE de chantier (porteuse du Kuerzel et de l'Erloes) et une sur le bouton Analysieren/Details |
| `statistiker-vorschlag-entscheiden` | 12 | vue statzuord (1872-1896) | la carte d'un Vorschlag de Kosten-Zuordnung, avec son etat |
| `statistiker-remontees` | 11 | KostenTab (1281-1871) | la ligne d'une remontee d'abteilung, avec sa source et son montant |
| `pm-rentabilitaet` | 9 | RentabilitaetTab (905-1280) | la ligne de chantier de la table de rentabilite |
| `chefin-rentab-defizit` | 8 | RentabilitaetTab (905-1280) | la ligne de chantier et ses cellules Erloes / Stunden / Satz |
| `statistiker-leistungszeitraum` | 5 | RentabilitaetTab (905-1280) | le champ Leistungszeitraum d'une Rechnung et la ligne de refus |
| `chefin-kosten-zuordnung` | 3 | vue statzuord (1872-1896) | la ligne de repartition d'un poste de cout |
| `statistiker-periode` | 1 | KostenTab (1281-1871) | le selecteur de periode de l'onglet Kosten |

### `src/modules/fuhrpark/components/FuhrparkBereich.jsx` — 11 ancre(s), 44 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `fuhrpark-kfzkosten-erfassen` | 15 | onglet Kfz-Kosten | la ligne d'un poste de cout (vehicule, libelle, montant, date) et le bouton d'ajout |
| `fuhrpark-fahrten` | 5 | onglet Fahrten | la ligne d'un trajet et le compteur de la periode choisie |
| `fuhrpark-panne-erledigt` | 5 | onglet Ereignisse | l'etat d'un evenement (gemeldet / geschaetzt / erledigt / an_leitung) sur sa carte |
| `fuhrpark-fuehrerschein-datenbank` | 4 | onglet Fuehrerschein | la ligne d'un permis avec son echeance et son etat |
| `fuhrpark-zuordnen-periode` | 4 | onglet Zuordnung | la ligne d'une periode d'attribution (vehicule, conducteur, du-au, chantier) |
| `fuhrpark-panne-schaetzen` | 3 | onglet Ereignisse | le montant estime d'une panne et son etat geschaetzt |
| `fuhrpark-postfach-oeffnen` | 3 | onglet Fahrzeugpostfach | la ligne d'une piece recue et son bouton d'ouverture |
| `fuhrpark-ereignis-anlegen` | 2 | onglet Ereignisse | la carte d'un evenement (type, vehicule, etat) et le bouton de creation |
| `fuhrpark-kfzkosten-loeschen` | 1 | onglet Kfz-Kosten | le bouton de suppression d'une position de cout |
| `fuhrpark-panne-leitung` | 1 | onglet Ereignisse | le bouton « Rechnung an die Leitung » et l'etat an_leitung |
| `fuhrpark-periode-bearbeiten` | 1 | onglet Zuordnung / Historie | la ligne d'historique d'une periode et le refus de modification |

### `src/modules/bestaetigung/components/UnbestaetigtBoard.jsx` — 3 ancre(s), 30 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `einsatzleiter-unbest-board-lecture` **(nom fixé)** | 17 | UnbestaetigtBoard | la ligne d'une personne non confirmee, son etat, et le compte « n offen » |
| `teamleiter-unbest-board` | 12 | UnbestaetigtBoard | la ligne d'une personne et le compteur « n offen » de la semaine |
| `einsatzleiter-unbest-erinnern` | 1 | UnbestaetigtBoard | le bouton « Alle erinnern » et la confirmation de relance |

### `src/modules/chat/components/MaChatSchichten.jsx` — 2 ancre(s), 26 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `mitarbeiter-chat-dispo` | 18 | MaChatSchichten | la ligne d'un message du fil (auteur, heure, texte) ; la carte de fil, elle, peut se contenter de `.chat-abt-karte` |
| `mitarbeiter-chat-schicht` | 8 | MaChatSchichten | la ligne d'un message de groupe ou prive, avec auteur et heure |

### `src/modules/koordination/components/TeamleiterBereich.jsx` — 4 ancre(s), 15 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `chefin-aufgabe-pruefen` | 6 | AlleAufgaben (880+) | la ligne d'une tache dans la vue « Alle Aufgaben » et ses gestes Abschliessen / Unzureichend |
| `teamleiter-aufgabe-pruefung` | 3 | AlleAufgaben (880+) | les deux gestes de verification d'une tache et l'etat resultant |
| `teamleiter-aufgabe-statut` **(nom fixé)** | 3 | AlleAufgaben (880+) | la ligne d'une tache et sa puce d'etat, dans la vue todosall |
| `teamleiter-ziel-pruefung` | 3 | ZieleTab (1228+) | la ligne d'un Ziel, sa Rueckmeldung et les gestes Abschliessen / Unzureichend |

### `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx` — 3 ancre(s), 14 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `fg-fahrt-anlegen` | 7 | onglet Fahrten (308+) | la ligne d'une Fahrt (date, vehicule, conducteur) et le bouton « + Fahrt anlegen » |
| `fg-einsteigen` | 6 | onglet Fahrten (308+) | la liste des passagers d'une Fahrt et le geste « Einsteigen » |
| `fg-fahrt-wiederherstellen` | 1 | onglet Fahrten / Papierkorb (495+) | le bloc Papierkorb, ses lignes et le bouton « Wiederherstellen » |

### `src/modules/ln/components/RechnungAbgleich.jsx` — 1 ancre(s), 11 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `lnb-rechnung-abgleich` **(nom fixé)** | 11 | RechnungAbgleich (167+) | la ligne de rapprochement d'une Rechnung : numero, montant, etat de la Zuordnung |

### `src/modules/verwaltung/components/VerwaltungBereich.jsx` — 4 ancre(s), 11 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `verwaltung-radare-dokumente` | 6 | onglet Dokumente / les deux radars | le radar « nicht planbar » et le radar « laeuft demnaechst ab », chacun avec sa ligne de personne |
| `verwaltung-schulung-anlegen` | 3 | onglet Schulungen | la ligne d'une Schulung creee : intitule, date, participants |
| `hoch474-schulungen` | 1 | onglet Schulungen | l'etat vide « keine Unterweisung » de la liste |
| `verwaltung-dokument-pruefen` **(nom fixé)** | 1 | onglet dokumente | le bloc de verification d'un document, sous le nom que REF_TABELLEN cite |

### `src/modules/anschlaege/components/MaAnschlaege.jsx` — 1 ancre(s), 10 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `mitarbeiter-schwarzes-brett` | 10 | MaAnschlaege | la carte d'un Anschlag, son etat de lecture, et le bouton « gelesen & verstanden » |

### `src/modules/lohn/components/LohnBereich.jsx` — 6 ancre(s), 10 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `einsatzleiter-lohn-suivi-lecture` | 3 | onglet Lohn automatisch / table Baustelle | la ligne d'un homme en lecture Einsatzleiter (heures, chantier), SANS le taux |
| `lohn-absenzen-lohn` | 2 | onglet Lohn automatisch | la ligne d'une absence avec son traitement (paye / non paye) selon la Vertragsart |
| `lohn-klaerung-geklaert` | 2 | onglet Lohn automatisch / bloc Klaerung | le geste « geklaert » et l'etat resultant |
| `lohn-klaerung-anlegen` | 1 | onglet Lohn automatisch / bloc Klaerung | le bouton « Klaerung erforderlich » et la carte du cas cree |
| `lohn-klaerung-fragen` | 1 | onglet Lohn automatisch / bloc Klaerung | le geste « Frage an die Einsatzleitung » et l'etat « Frage gesendet » |
| `lohn-klaerung-freigeben` | 1 | onglet Lohn automatisch / bloc Klaerung | le geste « fuer Lohn freigegeben » et le compte d'Anfragen restantes |

### `src/modules/diagnose/components/DiagnoseView.jsx` — 3 ancre(s), 9 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `master-warnungen-bereiche` | 6 | Sec « WARNUNGEN ALLER BEREICHE » (1104+) | ajouter la prop `anker` a ce `Sec`, comme ses voisines en portent une |
| `master-lupe-sentinelle` | 2 | SYSTEM-LUPE / Sentinelle | la liste des Konstate de la Sentinelle et son etat vide |
| `master-baustellen-waisen` | 1 | ADMINISTRATOR-WERKZEUGE (1402+) | le bouton « Verwaiste Baustellendaten loeschen » et le compte de donnees orphelines |

### `src/modules/unterkunft/components/UnterkunftBereich.jsx` — 2 ancre(s), 9 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `einsatzleiter-uk-vertraege` | 5 | onglet Vertraege | la ligne d'echeance d'un contrat : logement, mois, montant, etat de paiement |
| `verwaltung-unterkunft-vertrag` **(nom fixé)** | 4 | onglet vertraege | la ligne d'un contrat : logement, mois, montant paye |

### `src/modules/abschluss/components/MonatsAbschluss.jsx` — 2 ancre(s), 6 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `master-mois-reouvrir` | 5 | MonatsAbschluss (220+) | le bouton de reouverture ET la ligne d'etat du mois (offen / geschlossen) qui l'accompagne |
| `lohn-abschluss-oeffnen` | 1 | MonatsAbschluss (220+) | le bouton « Monat wieder oeffnen », son motif obligatoire et le point de restauration |

### `src/modules/ln/components/LnManagementView.jsx` — 2 ancre(s), 6 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `teamleiter-sakra-kanal` | 4 | LnManagementView / Sakra-Kanal | le fil du Sakra-Kanal, la ligne d'un message et son etat lu / non lu |
| `lnb-sakra-kanal` | 2 | LnManagementView / Sakra-Kanal | l'annonce epinglee et la ligne d'un message de groupe |

### `src/modules/notation/components/StellungnahmeBereich.jsx` — 1 ancre(s), 6 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `hoch474-notation` | 6 | StellungnahmeBereich | la ligne de note d'une personne (nom, points, motif) et le bloc Stellungnahme |

### `src/modules/verwaltung/components/BestaetigungenTab.jsx` — 1 ancre(s), 6 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `verwaltung-bestaetigungen` | 6 | BestaetigungenTab | la ligne « wer hat fuer wen bestaetigt » : personne, nombre de Schichten, source, procuration |

### `src/modules/antraege/components/MaSonstigeAntraege.jsx` — 1 ancre(s), 5 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `mitarbeiter-checkin` | 5 | MaSonstigeAntraege | le bouton de check-in et l'heure pointee |

### `src/modules/bestaetigung/components/GanzeWocheLeiste.jsx` — 1 ancre(s), 5 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `mitarbeiter-ganze-woche` | 5 | GanzeWocheLeiste | la barre « ganze Woche », son compte de Schichten restantes et son bouton |

### `src/modules/durchfuehrung/components/DurchfuehrungBoard.jsx` — 2 ancre(s), 5 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `einsatzleiter-durch-klaerung-lohn` | 3 | DurchfuehrungBoard / Klaerungen | la carte d'une Klaerung du Lohnbuero, sa question, sa reponse et son etat |
| `einsatzleiter-durch-klaerung-ln` | 2 | DurchfuehrungBoard / Klaerungen | la carte d'une Klaerung du LN-Management et son etat |

### `src/modules/material/components/MaterialMaBereich.jsx` — 1 ancre(s), 5 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `material-ma-mein-verlauf` | 5 | MaterialMaBereich | la ligne de « Mein Verlauf » : article, quantite encore detenue, etat de la restitution |

### `src/modules/fahrgemeinschaft/components/FgNichtOptimiert.jsx` — 1 ancre(s), 3 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `fg-nicht-optimiert` | 3 | FgNichtOptimiert | la ligne d'un doublon / voiture vide / conflit Kraftstoff |

### `src/modules/kraftstoff/components/MeineAnfragen.jsx` — 1 ancre(s), 3 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `mitarbeiter-kraftstoff-beleg` **(nom fixé)** | 3 | MeineAnfragen (376+) | la ligne du Tankbeleg du salarie : etat (fehlt / eingereicht / geprueft) et montant |

### `src/modules/fahrgemeinschaft/components/FgProbleme.jsx` — 1 ancre(s), 2 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `einsatzleiter-fg-fahrer-fehlt` | 2 | FgProbleme | la ligne d'un probleme « Fahrer fehlt » et l'etat vide |

### `src/modules/koordination/components/GfCockpit.jsx` — 1 ancre(s), 2 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `chefin-bericht-lesen` **(nom fixé)** | 2 | GfCockpit / bloc Berichte | la carte d'un Bericht et sa ligne d'accuse de lecture |

### `src/modules/kraftstoff/components/KraftstoffLeitstand.jsx` — 1 ancre(s), 1 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `kraftstoff-abweichungen` | 1 | Leitstand / Bericht | le bloc des ecarts Vorschlag vs gesendet, la ligne d'un conflit et l'etat « kein Konflikt » |

### `src/modules/lohn/components/LohnabzuegeTab.jsx` — 1 ancre(s), 1 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `lohn-abzuege-kraftstoff-decide` **(nom fixé)** | 1 | LohnabzuegeTab | la ligne d'une retenue carburant proposee, avec son etat bestaetigt / abgelehnt |

### `src/modules/lohn/components/NachweisTab.jsx` — 1 ancre(s), 1 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `lohn-nachweis-pdf` | 1 | NachweisTab | le bouton de generation du Stundenzettel (PDF Vorlage) et l'etat du document remis |

### `src/modules/material/components/MaterialLageVerbrauch.jsx` — 1 ancre(s), 1 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `material-lage-cout-pour-rien` | 1 | MaterialLageVerbrauch | le bloc des pertes et immobilisations, avec son total |

### `src/modules/material/components/MaterialVerfolgung.jsx` — 1 ancre(s), 1 citation(s)

| nom cité | cit. | composant / endroit | ce qu’il faut pouvoir lire |
|---|---|---|---|
| `material-rueckgabe-freigeben` | 1 | MaterialVerfolgung / Pruefung | la ligne d'une restitution en attente, son etat et le bouton « Freigeben » |

