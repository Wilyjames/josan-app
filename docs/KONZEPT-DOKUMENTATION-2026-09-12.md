# La documentation de la vie de l'app : concept révisé (12.09.2026)

> Statut : DÉCIDÉ. le propriétaire, le 12.09.2026 : « avant de programmer ça, améliore
> d'abord le concept. Dis-moi comment on peut améliorer ce concept-là ». Ce
> document est la réponse. Puis, le même jour, sur les quinze décisions du
> chapitre 8 : « pour ce qui est a trancher on suit tes recommendations »
> (Wortlaut 197). Chaque décision vaut donc dans le sens de sa recommandation,
> et la réalisation suit le chapitre 9.
>
> Il a été écrit dans deux fenêtres de travail ouvertes en même temps et
> fusionné le 12.09 vers 0 h 30 en un seul texte. Son annexe technique, qui
> nomme les calculateurs et les magasins que chaque livre doit relire et la
> date métier de chaque fait, est
> `docs/KONZEPT-DOKUMENTATION-2026-09-12-ANHANG-QUELLEN.md`.

## 0. Ses mots, et ce que j'en comprends

Verbatim (12.09.2026, le propriétaire, CEO) :

« on ne s est pascompris enceque concerne la documentation.. je ne veux psla
documentation de ce qui a ete changer..je veuxla documentation de la vie de
l app..pour le einsatzleitung je veux la documentation de tout se qui s est fait
au chantier avec tout ce qui a ete planifier... pour le kraftstoß c est la
documentation des carburants qui ont ete traiter... Material c est la
documentation de tout les materiaux sorties et entrer etc...pour le fuhrpark etc
etc..avant de programmer ca..ameliore dabord le concept..dit moi comment on peut
ameliorer ce concept la »

Ce que j'en comprends. La documentation n'est pas le registre des changements de
l'application. C'est le récit de l'activité de chaque service pendant la période :
ce qui était prévu, ce qui s'est réellement passé, ce qui a dévié et pourquoi, ce
qui reste ouvert à la fin, et les pièces qui le prouvent. Pour l'Einsatzleitung,
le récit se raconte chantier par chantier et jour par jour, le planifié face au
réalisé. Pour le Kraftstoff, carburant par carburant : demandé, accordé, versé,
justifié, vérifié, écart. Pour le Material, article par article : ce qui est
sorti, ce qui est rentré, ce qui est encore dehors et chez qui. Pour le Fuhrpark,
véhicule par véhicule. Le « etc. » vaut pour les quatorze Abteilungen : chacune
raconte sa matière, pas ses écritures.

## 1. Pourquoi ce qui existe se lit comme un journal des changements

Ce qui a été livré du 11 au 12.09 (Wortlaut 189 à 194, commits 5f206781 à
43772679) fonctionne, mais il répond à une autre question. Pour une Abteilung
et une période, il sort des tables d'enregistrements bruts (Anfragen,
Transaktionen, Belege, Bewegungen…) filtrées par date, puis le journal
universel du domaine (qui a fait quoi, avant et après), et une colonne
« Weitere Angaben » qui déverse le reste des champs. Ses trois premiers
indicateurs sont des comptes de journal (« Vorgänge im Verlauf », « Erfasste
Datensätze », « Beteiligte Personen »). Ce document répond à « qu'est-ce qui a
été changé dans l'app ? » ; il ne répond pas à « qu'est-ce qui s'est passé dans
l'entreprise ? ». Cinq causes font que cela se lit comme un changelog :

1. Le corps du document est le Verlauf. Or le Verlauf est, par construction, la
   liste des changements : il dit qu'un statut est passé de A à B, il ne dit pas
   ce qui s'est passé sur le chantier.
2. Les tables sont classées par type d'enregistrement, pas par l'objet dont on
   raconte la vie. Une Anfrage de carburant, sa Transaktion, son Beleg, sa
   Prüfung et sa Differenz sont cinq tables différentes ; le lecteur doit les
   recoller lui-même. Le chantier, le véhicule, l'article n'apparaissent jamais
   comme sujet.
3. Il n'y a pas de face planifiée. Bestätigung et Durchführung sont des
   « Abteilungen » séparées dans le catalogue : la documentation de
   l'Einsatzleitung montre le plan sans le réalisé, et celle de la Durchführung
   le réalisé sans le plan. Le Soll et l'Ist ne se rencontrent nulle part.
4. Il n'y a ni état d'ouverture, ni état de clôture, ni « reste ouvert ». Un
   mois de Material dit les mouvements, jamais le stock au premier et au
   dernier jour, ni ce qui est encore sur les chantiers ou chez les gens.
5. La période est filtrée sur la date de saisie (ts), pas sur la date métier ;
   le jour, le mois et l'année sortent les mêmes tables à trois tailles ; les
   noms de champs techniques (maName, grundId, belegBetrag) passent dans la
   colonne « Weitere Angaben ».

Ce qui tient et reste : le module pur plus la porte, les quatorze collecteurs
(ils savent déjà lire chaque magasin), le moteur PDF de la maison, la lecture à
l'écran avant la sortie (191), les trois destinataires et le dépôt de la pièce
avant la cloche (189), la règle « Abgerechnet als » et son masquage (189 bis),
la phrase qui nomme une colonne vide, le téléchargement des deux Postfächer. Le
concept révisé change ce que l'on assemble et comment on le raconte, pas la
tuyauterie.

## 2. Le principe : chaque Abteilung tient son livre de bord

Définition. La documentation d'une Abteilung pour une période est son livre de
bord (Betriebsbuch) : le Soll-Ist-Abgleich de son activité, raconté dans
l'ordre du processus métier, avec l'état au début et à la fin de la période,
les écarts et leur motif, les chiffres du métier, ce qui reste ouvert, et les
pièces qui le prouvent. Elle est organisée autour de l'objet du métier de
l'Abteilung (le chantier, le Tankvorgang, l'article, le véhicule, l'homme et
le mois, la maison), jamais autour des clés de stockage.

Chaque section répond aux cinq mêmes questions, toujours dans cet ordre :

1. Was war geplant oder erwartet ? (le Soll)
2. Was ist tatsächlich geschehen ? (l'Ist)
3. Was weicht ab, und aus welchem Grund ? (l'écart et son motif)
4. Was ist am Ende des Zeitraums noch offen ? (les Offene Posten)
5. Wer hat es entschieden, und womit ist es belegt ? (la responsabilité et la
   pièce)

Le Verlauf change de rôle. Il n'est plus le corps du document mais sa preuve :
chaque ligne du livre peut citer « entschieden von X am … ». Les actes qui
réécrivent le passé (Storno, Widerruf, Wiederherstellung, Korrektur,
Wiedereröffnung) reçoivent une courte section propre, « Korrekturen im
Zeitraum » : c'est le seul endroit où « ce qui a changé » est légitime, et il
est petit. Le journal complet devient une annexe optionnelle,
« Vorgangsprotokoll », fermée par défaut.

L'honnêteté du chiffre vient avec : quand une face n'a pas été saisie (les
heures Ist d'une Schicht, la date d'une Tankung), le livre écrit « nicht
erfasst » ; il ne fait jamais passer le Soll pour l'Ist.

Les trois niveaux ne sont pas trois tailles du même tableau :

| Niveau | Nom | Ce qu'il montre |
|---|---|---|
| Tag | Tagesprotokoll | Tout le détail, dans l'ordre chronologique : chaque Schicht, chaque Vorgang, chaque remarque, les Umplanungen du jour heure par heure. |
| Monat | Monatsbericht | Par jour une ligne par objet (chantier, véhicule, article, Mitarbeiter), les totaux par objet et pour le mois, les Auffälligkeiten, les Offene Posten au dernier jour. |
| Jahr | Jahresbericht | Par mois les totaux par objet, les événements exceptionnels nommés (Unfälle, Verluste, grosses Differenzen, Austritte), les tendances. Jamais chaque ligne. |

Je propose d'ajouter la Woche (KW) entre le jour et le mois : le Wochenplan est
l'unité de l'Einsatzleitung, la Wochenbilanz existe déjà, et un Einsatzleiter
documente naturellement sa semaine (décision 7).

## 3. Le squelette commun à toutes les Abteilungen

1. Kopf : Abteilung, Zeitraum, erstellt von et am, Datenstand (l'instant du
   dernier acte dans la période), numéro de la pièce, version.
2. Auf einen Blick : les indicateurs Soll, Ist, Abweichung, et l'état
   d'ouverture face à l'état de clôture (Eröffnung / Schluss).
3. Auffälligkeiten : ce qui demande une action, produit par des règles
   nommées (chapitre 4), avec des seuils réglables par la Geschäftsführung.
4. Die Chronik : le corps, objet par objet, dans l'ordre du processus.
5. Offene Posten am Ende des Zeitraums, chacun avec la date depuis laquelle il
   attend.
6. Korrekturen und Rücknahmen im Zeitraum.
7. Anlagen : les pièces nommées (Leistungsnachweise, Rechnungen, Tankbelege,
   Fotos, Protokolle), numérotées comme dans le Postfach, et, sur demande,
   l'archive ZIP « Dokumentation mit Belegen », sur le modèle du
   téléchargement des Postfächer.
8. Anhang (optionnel) : le Vorgangsprotokoll, c'est-à-dire le Verlauf tel
   qu'il sort aujourd'hui.

Une section vide le dit en une phrase ; une colonne vide sur toute la liste
reste nommée. Rien ne se calcule deux fois : la chronique relit les
calculateurs que l'écran utilise déjà (l'annexe les nomme un par un), elle se
construit une fois, l'écran la lit, le PDF la dessine, exactement comme la
clause 191 l'exige. Une deuxième formule ferait une deuxième vérité, et le
document contredirait l'écran.

## 4. Abteilung par Abteilung

Chaque livre suit le même plan : l'objet, ce qui était prévu, ce qui s'est
fait, les écarts, les chiffres, les points ouverts et les Auffälligkeiten, les
pièces. Les calculateurs et magasins à relire sont dans l'annexe.

### 4.1 Einsatzleitung : la Baustellen-Chronik, le Bautagebuch

L'objet est la Baustelle (Name, Kunde, A-Nummer, PNR et SAP s'ils existent,
Einsatzzeitraum, Projekt et Nachträge rattachés, Teamleiter de la période,
équipe dédupliquée avec fonction), puis le jour. Pour chaque jour de chaque
chantier, une ligne par Schicht, et la ligne raconte la chaîne entière :

| Geplant | Zusage | Durchführung | Nachweis | Begleitend |
|---|---|---|---|---|
| Uhrzeit von/bis et minutes nettes, Treffpunkt, Arbeitsplatz, Funktion, Mitarbeiter laut « Abgerechnet als », Fahrzeug, Nacht/Sonntag/Feiertag, kritisch, Status du plan (Storniert, Ausfallschicht bezahlt ou unbezahlt, Entscheidung offen) | bestätigt, abgelehnt ou offen, quand, par quelle voie (App, WhatsApp, stellvertretend durch), Grund d'un refus | durchgeführt ou nicht durchgeführt, Ausfallgrund (nicht erschienen, krank, zu spät, ersetzt, storniert, sonstiges), Präsenz, heures Ist saisies ou « nicht erfasst », ersetzt durch, Vertretung ou Tausch accepté, absence ou Schulung du jour, erfasst von, Notiz | Leistungsnachweis (angefordert, eingereicht, akzeptiert, abgelehnt), Rechnung zugeordnet | Material ausgegeben pour ce chantier ce jour, carburant traité pour ce chantier, véhicules affectés et leur Protokoll, Fahrten der Fahrgemeinschaft, Unterkunft de l'équipe cette semaine, Fotos du Postfach, Fälle der Einsatzsteuerung, Aushänge, Stellungnahmen, nombre de messages du chat de la Schicht |

Les Umplanungen du jour se racontent en phrases sous le tableau du jour :
« 14:10, Einsatzleiter X hat die Schicht 06:00 bis 14:00 an Y vergeben (Grund :
Z) ». C'est la seule lecture du Verlauf qui entre dans le corps, et elle est
narrative.

Les écarts : prévu et non fait (avec motif), fait et non prévu
(Zusatzschicht), heures Soll contre Ist par homme et par jour, Schichten dont
l'homme abgerechnet diffère du gemeldet (comptées, jamais nommées), LN
manquant, RE manquante, Bestätigung jamais donnée, Durchführung jamais
renseignée.

Le résumé par chantier pour la période : Schichten geplant, durchgeführt,
ausgefallen par motif, Ersatz, Stornos, Zusatzschichten, Stunden geplant face
aux Stunden geleistet, Mitarbeiter eingesetzt, Nachtschichten, LN-Quote,
RE-Quote, jours travaillés, Baustellenfotos. Puis le total de la période sur
tous les chantiers. Pas d'euros dans ce livre : la Wochenbilanz n'ouvre pas le
bloc 04 à l'Einsatzleitung, la documentation suit (décision 11).

La règle « Abgerechnet als » ne change pas d'une lettre, ni son masquage (189
bis) : celui qui n'est jamais « abgerechnet als » sur la période reste couvert
dans les colonnes qui parlent du sujet, jamais dans celle de l'acteur.

Bestätigung et Durchführung cessent d'être des documentations séparées : ce
sont deux colonnes de la même ligne. Les profils qui les documentaient
(Teamleiter, Lohn) reçoivent la même chronique, filtrée sur leur colonne
(décision 1).

Auffälligkeiten proposées : Schicht ohne Zusage am Vortag ; Ausfall ohne Grund ;
Leistungsnachweis fehlt plus de 7 jours après l'Einsatz ; Schicht durchgeführt
ohne « Abgerechnet als » ; Durchführung offen ; AU attendue ; kritische
Baustelle unterbesetzt ; Ersatz ohne Prüfungsschein für die Funktion (clause
190) ; photo de chantier absente pour un jour travaillé si la règle existe.

Variante pour le client (décision 4) : le même Bautagebuch sans les colonnes
internes (Gemeldet als, Lohn, notes internes, Material, Fahrten, chat), à
envoyer à la Deutsche Bahn ou à tout Kunde comme preuve des prestations. Dans
le contexte de la Vergabesperre, une chronique de chantier datée, numérotée et
archivée vaut plus qu'un tableau.

### 4.2 Kraftstoff : le Tankbuch

L'objet est le Tankvorgang, groupé par Mitarbeiter, puis lisible par Fahrzeug
et par Baustelle (trois lectures du même livre ; par défaut chronologique,
avec les totaux des trois regroupements). Un Vorgang se raconte sur une seule
ligne, de bout en bout : Anfrage (Mitarbeiter, Fahrzeug, Baustelle ou Kasten
rattaché, Betrag, Grund), Entscheidung (angenommen ou abgelehnt, Betrag
freigegeben, Bearbeiter, Notiz, wieder geöffnet, korrigiert), Auszahlung
(Transaktion, Art, Betrag, Datum), Beleg (Tankstelle, Datum, Betrag, OCR,
litres si lus, km-Stand, Trajekt, fichier), Prüfung (geprüft von, Betrag
final), Differenz (verbucht, Belegverlust, Rückzahlung, Lohnabzug
vorgeschlagen, bestätigt, abgelehnt, storniert), statut final, délai entre la
demande et le Beleg.

Soll : le carburant demandé et accordé, et le besoin planifié de la semaine
(le calcul hebdomadaire de l'Einsatzsteuerung, quand il a été lancé). Ist :
versé, justifié, vérifié, Verbrauch par véhicule, selon le mode Kraftstoff
choisi dans la Statistik. Écart : Differenz versé face à justifié,
Belegverluste, Rückzahlungen, Abzüge. Eröffnung et Schluss : par Mitarbeiter,
les Vorschüsse ouverts (versés sans Beleg) avec leur Erinnerungsstufe, le
solde du Kasten, les Rückzahlungen ouvertes. Les Tankbelege directs (sans
Anfrage) et la corbeille des Belege ont leur section.

Chiffres : Vorgänge ; sommes demandées, accordées, justifiées, en écart ;
litres connus ; euros par véhicule, par chantier, par Mitarbeiter ; Belege en
attente ; demandes refusées avec motif ; Lohnabzüge du mois.

Auffälligkeiten : Beleg fehlt plus de 14 jours après la Auszahlung ; Differenz
au-dessus d'un seuil en euros ; Differenz non réglée ; OCR nicht gelesen ;
Anfrage TÜV-abgewiesen ; Anfrage plus de N jours sans Entscheidung ; Lohnabzug
vorgeschlagen sans réponse de la Lohnbuchhaltung ; Beleg direct sans
rattachement à un Kasten. Ce qui manque au magasin aujourd'hui et que la
réalisation devra décider : la date de la Tankung distincte du dépôt du Beleg,
et les litres sur la plupart des Belege.

### 4.3 Material : le Materialbuch

L'objet est l'Artikel, puis la Baustelle, puis le Mitarbeiter. Chaque article
commence par son Bestand am ersten Tag (im Lager, auf Baustelle, bei
Mitarbeiter, in Prüfung ; rejoué depuis les mouvements antérieurs), puis ses
mouvements : Ausgaben (an wen, wohin, Übergabeart, numéro d'unité, Zustand,
Annahme voll ou teilweise, Mängel, Foto, Empfang bestätigt), Rückgaben
(eingereicht, geprüft, angenommen ou abgelehnt), Transfers zwischen
Baustellen, Verluste et Defekte, Stornos, fehlgeschlagene Ausgaben, Ausgaben
geplant (Vorschläge). Il finit par son Bestand am letzten Tag, où il se
trouve, ses jours sous le Mindestbestand et sa valeur au prix de l'article.

Par Baustelle : le matériel planifié dans le bloc du Wochenplan contre ce qui
est effectivement sorti, ce qui en est revenu, ce qui y est encore, chez qui,
depuis quand. Par Mitarbeiter : ce qu'il tient, ce qu'il doit rendre, ses
confirmations d'Übergabe, ses Rückgaben en Prüfung, « offen nach Austritt »,
PSA remis avec quittance.

Chiffres : sorties, retours, retours ouverts, pertes, valeur dehors en euros,
articles sous le seuil, PSA remis.

Auffälligkeiten : Ausgabe in Prüfung plus de 3 jours ; Rückgabe abgelehnt ;
Artikel plus de 30 jours bei Mitarbeiter ; Bestand négatif ou incohérent ;
Baustelle beendet mit Material draußen ; article sous le seuil sans commande ;
sortie sans photo quand la règle l'exige ; unité QR non retrouvée ; offen nach
Austritt.

### 4.4 Fuhrpark : la Fahrzeugakte

L'objet est le Fahrzeug. Sa page commence par ses Stammdaten au premier jour
(Kennzeichen, Name, Typ, Status, TÜV bis, ADAC bis, Versicherung, consommation
réglée), puis raconte la période : Zuordnungen (Soll : von bis ; Ist :
Übergabe et Abgabe protokolliert, km-Stand, Tank, Zustand, Fotos, Widerrufe
avec motif), kilomètres parcourus entre deux Protokolle et cohérence du
compteur, Ereignisse (Panne gemeldet, geschätzt, repariert, wieder frei ;
Unfall ; Wartung ; TÜV) avec coût, Kfz-Kosten par Art, Fahrzeug-Anfragen
(statut, réponse), Dokumente déposées au Fahrzeug-Postfach, Tankungen (lues
chez Kraftstoff : euros, litres, estimé contre réel), Fahrten (lues chez
Fahrgemeinschaft), chantiers servis, Termine à venir.

Chiffres : Fahrzeuge actifs, km, Kosten par Art et carburant, coût au km,
Ereignisse, Pannen et jours d'immobilisation, Protokolle, échéances sous 90
jours.

Auffälligkeiten : Zuordnung ohne Übergabeprotokoll ; Protokoll de retour
absent ; Protokoll widerrufen ; TÜV überfällig ou fällig in 30 Tagen ;
Führerschein du conducteur abgelaufen ou gesperrt ; Panne ohne
Kostenschätzung plus de 3 jours ; Ereignis sans coût ; Fahrzeug-Anfrage sans
réponse ; Fahrzeug ohne Zuordnung mais mit Tankungen.

### 4.5 Unterkunft : le Belegungsbuch

L'objet est le Haus, en capacité globale, jamais la chambre ni le lit nommé
(concept du 07.08). Belegungen (geplant face à belegt, jour par jour, pour
quel chantier), Auslastung et Nächte, Zahlungen (geplant face à bezahlt, par
mois, retards), Verträge (laufend, beginnend, endend, préavis), Probleme
(gemeldet, geklärt), Nachfass, Auszüge, Leerstand et son coût, coût par homme
et par nuit. Auffälligkeiten : Zahlung überfällig ; Belegung ohne Vertrag ;
Kapazität überschritten ; Problem offen plus de 7 jours ; maison vide sous
contrat ; Belegung eines Mitarbeiters ohne Schicht in der Nähe.

### 4.6 Fahrgemeinschaft : le Fahrtenbuch

L'objet est la Fahrt, par jour et par Baustelle. Soll : les propositions et
les Fahrgemeinschaften bestätigt ; Ist : Fahrten durchgeführt, Fahrer,
Fahrzeug, Mitfahrer, Sammelplatz, Uhrzeit ; refus avec motif ; Probleme
(absent au départ, retard) et leur règlement. Par Fahrer : les jours de
conduite sur la période ; pour la maison : les véhicules économisés.
Auffälligkeiten : Fahrt ohne Fahrer ; Mitfahrer ohne Schicht à cette
Baustelle ; Problem offen ; Fahrgemeinschaft abgelehnt ohne Grund.

### 4.7 Lohnbuchhaltung : le Lohnbuch

L'objet est le Mitarbeiter par Monat ; le jour donne l'Ist du jour pour tous,
l'année la matrice homme × mois. Soll : Schichten et Stunden geplant. Ist :
jours d'Einsatz, Stunden geleistet, Zuschläge (UEZ, NZ, SZ, FZ), VMA,
catégories du mois (Urlaub, Krank, Feiertag, UP, Büro : un jour, une
catégorie), AZK Vormonat et Übertrag, retenues (Kraftstoff, Vorschuss),
Freigabe (Status, freigegeben von, zurückgenommen mit Grund), Klärungsfälle
(Frage, Antwort, entschieden von), Monatsabschluss (Lohn et Büro : fermé par
qui, rouvert avec quel motif), corrections faites après clôture avec leur
motif, Konditionen en vigueur à la date, exports DATEV produits. Le Büro
reste une paie séparée (Wortlaut 143) : deux sections, jamais un jour compté
deux fois. Les montants figurent pour la Geschäftsführung et l'Administrator ;
pour le Teamleiter, je propose la même chronique sans montants (décision 3).
Points ouverts : Freigabe manquante, Klärung ouverte, AZK non validé, export
DATEV non fait, mois non clos après la date.

### 4.8 Verwaltung : le Personalbuch

L'objet est le Mitarbeiter. Eintritte et Austritte, Vertragsänderungen,
Dokumente & Scheine (neu, geprüft, ablaufend in 30, 60 et 90 Tagen,
abgelaufen), Prüfungsscheine par Funktion et les Sperren qui en découlent
(clause 190), Anträge (gestellt, entschieden, entfallen, avec motif),
Abwesenheiten (Urlaub pris, restant, échu au 30.03 ; Krank avec AU reçue,
manquante ou en Mahnstufe), Schulungen, PSA-Bestellungen, Kostenpositionen,
entrées de la Personalakte, Zugriffe auf medizinische Unterlagen. Soll contre
Ist : documents obligatoires par fonction contre documents présents, droit à
congé contre congés pris. Les titres de séjour et les données médicales ne
sortent jamais dans une pièce envoyée (règle de masquage des captures,
étendue aux documents). Points ouverts : document expiré et homme encore
planifié, AU manquante, Antrag sans décision, Schulung échue.

### 4.9 LN-Management : le LN-Buch

L'objet est la Baustelle et son Leistungsabschnitt. Soll : les Schichten mit
Nachweispflicht. Ist : angefordert (an wen, Mahnungen, réglé le), eingereicht
(von wem, par quelle voie : upload, WhatsApp, Sakra-Kanal), akzeptiert ou
abgelehnt (Motiv), zugeordnet (Einsatzzeitraum, toutes les Baustellenboxen
touchées), Klärungsfälle, Rechnungen zugeordnet (registre des factures,
Leistungszeitraum, statut), import du Rechnungsausgang. Offen am Ende,
LN-Quote et RE-Quote, Mahnungen, factures émises, ouvertes, payées si le
profil voit les montants. Auffälligkeiten : Nachweis offen plus de 7 jours ;
Mahnung ohne Antwort ; Klärung ouverte ; facture sans Leistungszeitraum ;
Baustelle abgerechnet ohne Nachweis.

### 4.10 Statistik : le Wirtschaftsbuch

L'objet est la Baustelle et son résultat. Erlöse, Kosten par poste (Lohn par
Lohnart, Kraftstoff réel ou estimé selon le mode, Material, Unterkunft, Kfz,
Verpflegung, Schulung, positions affectées), Gewinn, marge, comparaison au
Ziel ; Kostenpositionen et leurs affectations (Vorschlag, bestätigt, manuell,
abgelehnt, entschieden von) ; coûts propres ; Kostenmodell en vigueur ;
Defizit-Analyse et les Entscheidungen prises et suivies (getroffen, verfolgt,
Wirkung gemessen) ; factures et Leistungszeitraum ; verrous de clôture
actifs. La rentabilité par chantier existe déjà dans le module ; le livre la
lit, il ne la recalcule pas. Le monde de la campagne VT2609 sert d'oracle au
banc : le Wirtschaftsbuch d'octobre 2026 sur ce monde doit rendre ses trois
nombres (Erlös, Kosten, Gewinn) au centime.

### 4.11 Projekte & Nachträge : le Projektbuch

L'objet est le Projekt. Soll commandé (positions, quantités, budget, catalogue
client) contre Ist exécuté (Schichten, heures, quantités), Nachträge
(eingereicht, entschieden, abrechenbar, avec Betrag et Grund), consommation
du budget, factures rattachées, échéances, changements de statut.

### 4.12 Koordination (Teamleiter) : le Führungsbuch

L'objet est l'équipe et ses engagements. Aufgaben (fällig face à erledigt,
überfällig, par personne), Ziele (gesetzt, erreicht, Rückmeldung), Berichte
der Abteilungen (erwartet, eingegangen, gelesen, archiviert), escalades,
Aushänge et leur lecture (Pflichtlektüre lue par n sur m, non lue par qui),
Notation et Stellungnahmen, rappels envoyés, Mitteilungen en nombres. Les
contenus des chats n'entrent pas (décision 2).

### 4.13 Bestätigung et Durchführung : deux vues, pas deux livres

Deux lectures de la chaîne de la Schicht du 4.1. La vue Bestätigung raconte
par Mitarbeiter : délais de réponse, refus et motifs, Schichten restées sans
Zusage. La vue Durchführung raconte par jour : les constats, leurs motifs, qui
les a posés.

### 4.14 Geschäftsführung et Master : l'Unternehmensbuch

Master et Geschäftsführung ont toutes les Abteilungen. Leur livre est celui de
la maison pour la période : une page par Abteilung (Auf einen Blick,
Auffälligkeiten, Offene Posten), puis les livres complets en annexe, puis le
Verlauf s'il est demandé. C'est ce que « envoyer à la Geschäftsführung »
produit, et ce qu'un Monatsabschluss pourrait archiver de lui-même (décisions
5 et 12).

### 4.15 Mitarbeiter : « Mein Buch », à trancher

Un homme documente sa propre vie dans l'app et rien d'autre : ses Schichten
prévues, confirmées, faites ; ses heures et son Nachweis ; ses Anträge ; ses
carburants et son Kasten ; le matériel qu'il porte ; son véhicule ; son
logement ; ses Fahrgemeinschaften ; ses documents et leurs échéances ; ses
Schulungen ; les Stellungnahmen qui le concernent. La direction peut tirer le
même livre pour un homme (décisions 10 et 13).

## 5. Ce qui change à l'écran

Le choix garde ses trois champs et en reçoit un quatrième, facultatif : le
Fokus (eine Baustelle, ein Fahrzeug, ein Artikel, ein Mitarbeiter), qui
produit le livre partiel (la Fahrzeugakte d'un véhicule, le Bautagebuch d'un
chantier, le Lohnbuch d'un homme) avec les mêmes droits et les mêmes sorties.
Deux cases : « mit Belegen (ZIP) » et « mit Vorgangsprotokoll ». La lecture
reste une feuille, organisée selon le squelette du chapitre 3, avec un
sommaire par objet pour naviguer dans un mois (sauter au chantier, au
véhicule, à l'homme). Les sorties restent fermées tant que la pièce n'a pas
été lue (191).

Nouveau : chaque documentation produite est une pièce, avec un numéro (par
exemple DOK-2026-09-EL-0007), l'empreinte de son contenu, sa période, son
auteur, sa version, archivée dans un Dokumentationsarchiv et visible dans le
Datencenter sous une catégorie « Dokumentationen », avec la trace déjà écrite
(dokumentation_erstellt, dokumentation_gesendet). Regénérer la même période
après coup produit la version suivante, qui nomme ce qui a changé depuis la
précédente (lignes ajoutées, écarts fermés) : c'est le seul endroit où le
« changelog » a sa place, et il se lit en une section. Un document envoyé à la
Geschäftsführung se retrouve tel qu'il a été envoyé (décision 15).

## 6. Règles transversales

1. Geschäftsdatum vor Erfassungsdatum. Chaque fait déclare sa date métier (le
   jour de la Schicht, le jour de la Tankung, le jour de l'Ausgabe) ; un fait à
   intervalle (Zuordnung, Vertrag, Belegung) apparaît dans chaque période qu'il
   touche ; quand le magasin ne connaît pas de date métier, la pièce le dit
   (« nach Erfassungsdatum »). L'annexe relève, magasin par magasin, où cette
   date existe et où elle manque.
2. Datenstand. La pièce porte l'instant du dernier acte de la période et son
   heure de production ; produite avant la clôture du mois elle s'appelle
   « vorläufig », après l'Abschluss « endgültig ».
3. Abgerechnet als et masquage : inchangés (189, 189 bis).
4. Données personnelles : montants de paie, données médicales, titres de séjour
   ne quittent jamais la maison ; les destinataires restent internes, sauf la
   variante client du Bautagebuch, qui ne porte rien d'interne.
5. Une pièce produite ne se modifie pas ; une correction produit une nouvelle
   version qui renvoie à la précédente.
6. Le document est en allemand, stable d'une langue d'écran à l'autre, comme
   le nom de fichier aujourd'hui ; l'écran de choix et de lecture reste dans
   la langue de l'utilisateur ; les libellés viennent d'un Datenblatt par
   Abteilung, jamais d'un nom de champ.
7. Le vide se dit : une section sans fait le dit en une phrase, une colonne
   vide est nommée, une face non saisie s'écrit « nicht erfasst ».
8. Tout doit être documentable : toute porte qui écrit un fait déclare sa
   place dans le livre ; un Vorgang sans ligne de livre n'existe pas. C'est la
   règle qui tient la clause « L'app doit être programmée de telle sorte que
   tout soit documentable » dans la durée.

## 7. Ce que je retire, et pourquoi

La colonne « Weitere Angaben » (elle déverse des noms de champs ; le détail
reste, mais libellé, dans le Datenblatt). Le Verlauf comme corps (il devient
preuve et annexe). Les trois indicateurs de journal en première page (des
chiffres du métier à la place). Les mêmes tables aux trois niveaux (le jour,
le mois et l'année ont chacun leur forme). Bestätigung et Durchführung comme
documentations séparées (sous réserve de la décision 1). Le filtre de période
sur la date de saisie (remplacé par la date métier).

## 8. Les décisions qui reviennent à le propriétaire

1. Bestätigung et Durchführung dans la chronique de l'Einsatzleitung, comme
   colonnes de la même ligne, avec deux vues dérivées pour le Teamleiter et la
   Lohn ? Recommandation : oui.
2. Les chats : nombre de messages et messages épinglés seulement, ou le texte
   intégral ? Recommandation : nombres et épinglés, le texte reste dans l'app.
3. La documentation Lohn envoyée au Teamleiter : avec ou sans montants ?
   Recommandation : sans montants (Stunden, Status, Fälle), les montants pour
   la Geschäftsführung et l'Administrator.
4. Une variante Kunde du Bautagebuch (sans colonnes internes), envoyable comme
   preuve de prestation ? Recommandation : oui, comme quatrième sortie, avec
   une mention « für den Auftraggeber » dans le nom du fichier ; les trois
   destinataires internes de la clause 189 restent.
5. Production automatique : une documentation mensuelle produite et archivée
   d'elle-même au Monatsabschluss, en plus de la production à la demande ?
   Recommandation : oui pour le mois, à la demande pour le jour, la semaine et
   l'année.
6. Les seuils des Auffälligkeiten (7 jours pour un Leistungsnachweis, 14 pour
   un Tankbeleg, 30 pour un article chez un Mitarbeiter, 3 pour une Ausgabe in
   Prüfung, 30 pour l'échéance TÜV) : à confirmer, et réglables dans les
   Einstellungen de la Geschäftsführung ? Recommandation : ces valeurs par
   défaut, réglables.
7. Ajouter la Woche (KW) aux trois périodes ? Recommandation : oui.
8. Le Jahresbericht condensé par mois, ou avec chaque ligne ? Recommandation :
   condensé, le détail restant dans les douze Monatsberichte archivés.
9. Le Vorgangsprotokoll (Verlauf) en annexe : fermé par défaut, ouvert sur
   demande, ou retiré tout à fait de la documentation (il reste lisible dans
   la Diagnose et le Verlauf global) ? Recommandation : annexe fermée par
   défaut.
10. Une Mitarbeiter-Chronik transversale pour la direction (tout ce qu'une
    personne a vécu dans toutes les Abteilungen sur la période, pour la
    Notation, une Stellungnahme ou un litige) ? Recommandation : oui, plus
    tard, une fois les quatorze livres stables.
11. Les euros dans le Bautagebuch de l'Einsatzleitung : aucun (comme la
    Wochenbilanz), ou les coûts du chantier pour le Teamleiter et la
    Geschäftsführung ? Recommandation : aucun ; les coûts restent dans le
    Wirtschaftsbuch et l'Unternehmensbuch.
12. L'Unternehmensbuch de la Geschäftsführung et ses chiffres de tête.
    Proposition : Schichten faites et tombées, heures, carburant en euros,
    matériel dehors en euros, LN manquants, hommes freigegeben, Erlös, Kosten
    et Gewinn du mois, points ouverts par Abteilung. Recommandation : oui,
    avec ces chiffres.
13. Le Mitarbeiter tire-t-il son propre livre depuis son écran (« Mein
    Buch ») ? Recommandation : oui, après les quatorze livres, en même temps
    que la décision 10.
14. Les pièces : ZIP à côté du PDF (comme le Postfach), les petites images
    (Tankbelege, photos de remise) dans le PDF même, ou les deux ?
    Recommandation : ZIP à côté, et les petites images dans le PDF sur option.
15. Pièce ou vue : un document généré est-il figé (numéro, version, empreinte,
    archive) ou une vue régénérable à volonté ? Recommandation : pièce figée,
    la version suivante nommant ce qui a changé.

## 9. Ordre de réalisation proposé, une fois les décisions prises

Phase A : le modèle du livre (en-tête, chiffres, résumé, Auffälligkeiten,
sections d'objet, écarts, points ouverts, Korrekturen, pièces), le paragraphe
narratif et la table Soll/Ist dans le moteur de documents, la date métier
déclarée par collecteur, le Datenblatt des libellés, un fichier de règles
d'Auffälligkeiten avec ses seuils ; puis la chronique de l'Einsatzleitung (le
plus gros changement et son premier exemple), puis Kraftstoff, Material et
Fuhrpark, qui sont les quatre qu'il a nommées. Phase B : les dix autres
livres. Phase C : l'archive des pièces et leur numéro, la catégorie du
Datencenter, la production automatique au Monatsabschluss,
l'Unternehmensbuch, puis « Mein Buch ». Chaque livre relit les calculateurs
existants et tient ses deux bancs : logik pur sur deux mondes (la démo hors
ligne, et le monde de la campagne VT2609 dont l'oracle est fermé au centime :
le Wirtschaftsbuch et le Lohnbuch doivent rendre ses nombres, la
Baustellen-Chronik compter ses Schichten et ses absences) et schirm avec la
preuve d'écran sur le staging, avant la production. Un constructeur de
chronique pur par Abteilung réutilise les collecteurs ; il ne recopie aucune
clé de magasin. Un correctif non déployé n'existe pas.
