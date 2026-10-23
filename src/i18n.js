// Le tableau des 7 051 chaînes traduites n'est PLUS importé ici : il est
// demandé à l'exécution par `uebersetzungenLaden()`, plus bas, et seulement
// pour une langue qui n'est pas l'allemand. Le pourquoi est écrit au-dessus
// de `nachtraege()`, avec la mesure qui l'a décidé.

// Traductions 6 langues (DE·FR·EN·TR·PL·RO) + traducteur tt() — extrait tel quel.
// setActiveLang() change la langue globale ; LANG est lisible en direct (live binding ES).

let LANG="de";
const LANGS=[["de","Deutsch"],["fr","Français"],["en","English"],["tr","Türkçe"],["pl","Polski"],["ro","Română"]];
const I18N={};
I18N.fr={"Treffpunkt übernehmen":"Reprendre le point de rendez-vous","Treffpunkt der Baustelle":"Point de rendez-vous du chantier","Mehrere Treffpunkte — bitte wählen":"Plusieurs points de rendez-vous — à choisir","Doppelter Tankbeleg":"Justificatif en double","Möglicher Doppelbeleg":"Doublon possible","Doppel":"Doublon","Zu prüfen":"À vérifier","Unterkunft suchen":"Chercher un logement","Unterkunft freigegeben":"Logement accordé","Nächte":"nuits","Nachfassen: Anfrage wartet auf Antwort":"Relance : la demande attend une réponse","Das Qualitätsmanagement erinnert an diese offene Anfrage.":"Le management de la qualité rappelle cette demande en attente.","Seit 48 Werkstunden ohne Antwort":"Sans réponse depuis 48 heures ouvrées","Seit 96 Werkstunden ohne Antwort":"Sans réponse depuis 96 heures ouvrées",
"ohne Status":"sans statut",
"Eigener Status":"Statut personnalisé",
"Hinzufügen":"Ajouter",
"Dieses Material steht mit seiner Menge, aber ohne Statuswort":"Ce matériel figure avec sa quantité, mais sans mot de statut",
"Adressen":"Adresses","BAUSTELLEN-ADRESSEN":"ADRESSES DES CHANTIERS","Adressen erfasst":"adresses saisies",
"Vollständige Adresse je Baustelle (Straße, PLZ, Ort) → genauere km-Schätzung. Gilt für ALLE Wochen, auch künftige.":"Adresse complète par chantier (rue, CP, ville) → estimation km plus précise. Vaut pour TOUTES les semaines, même futures.",
"Vollständige Adresse (Straße Nr., PLZ Ort)":"Adresse complète (rue n°, CP ville)",
"Genutzt für die km-Berechnung (Wohnort Mitarbeiter → Baustelle, Hin & Rück). Je genauer die Adresse, desto genauer der Kraftstoff. Eine für eine Woche gesetzte Kasten-Adresse hat Vorrang.":"Utilisée pour le calcul des km (domicile du collaborateur → chantier, aller-retour). Plus l'adresse est précise, plus le carburant l'est. Une adresse saisie dans une case de semaine est prioritaire.",
"Noch keine Baustellen — zuerst einen Einsatzplan importieren.":"Aucun chantier pour l'instant — importe d'abord un plan d'affectation.",
"Importierte Dateien":"Fichiers importés","insgesamt":"au total",
"Noch kein Einsatzplan geladen — importiere deine Excel-Datei, um zu starten.":"Aucun plan d'affectation chargé — importe ton fichier Excel pour commencer.",

"Zugang gelöscht":"Accès supprimé",
"Diesen Zugang endgültig löschen? Die Person kann sich danach nicht mehr anmelden.":"Supprimer définitivement cet accès ? La personne ne pourra plus se connecter.",
"Login-Zugang dieser Person löschen? Der Mitarbeiter bleibt in der Liste, kann sich aber nicht mehr anmelden.":"Supprimer l'accès de connexion de cette personne ? Le collaborateur reste dans la liste, mais ne pourra plus se connecter.",

"JOSAN FOLGEN":"SUIVRE JOSAN",
"Bleib mit Josan-Bahnbetrieb in Verbindung — Neuigkeiten, Einblicke und mehr.":"Reste en contact avec Josan-Bahnbetrieb — actualités, coulisses et plus encore.",
"JOSAN — SOZIALE MEDIEN":"JOSAN — RÉSEAUX SOCIAUX",
"Links zu Facebook, Instagram & TikTok. Erscheinen im Profil jedes Mitarbeiters unter „Josan folgen“ — leer lassen = ausgeblendet.":"Liens vers Facebook, Instagram & TikTok. Apparaissent dans le profil de chaque collaborateur sous « Suivre Josan » — laisser vide = masqué.",

"+49 …":"+49 …",
"ab":"à partir de",
"abgelaufen":"expiré",
"Aktivieren":"Activer",
"Alle empfangenen Dateien (Krankmeldungen, Leistungsnachweise, Lohn) auf einmal löschen, oder den lokalen App-Cache leeren. Plan, Namen und Status in der Datenbank bleiben immer erhalten.":"Supprimer d'un coup tous les fichiers reçus (arrêts maladie, attestations de prestation, paie), ou vider le cache local de l'app. Le plan, les noms et les statuts dans la base de données restent toujours conservés.",
"Alle empfangenen Uploads löschen":"Supprimer tous les fichiers reçus",
"Alle nicht angepinnten Beiträge im Team-Feed löschen? Angepinnte Mitteilungen bleiben erhalten.":"Supprimer tous les messages non épinglés du Team-Feed ? Les messages épinglés sont conservés.",
"Alle Upload-Dateien gelöscht":"Tous les fichiers reçus supprimés",
"Alle Wochen, in denen der Mitarbeiter gearbeitet hat.":"Toutes les semaines où le collaborateur a travaillé.",
"Alles beginnt bei der Baustelle — je Baustelle laufen ⬇ Einnahmen und ⬆ Ausgaben (Stundenlohn der Beteiligten inkl. Zuschläge · Kraftstoff der Baustelle · Pauschalen · reale Ausgaben) parallel; Tag für Tag entsteht daraus Gewinn oder Verlust. Erlös zuordnen: AUTOMATISCH — Rechnungs-Nr. am Kasten (aus der Excel gelesen oder hier eingetragen) holt die Beträge aus der stillen Rechnungsausgang-Datenbank. Oder MANUELL — Nr. + Betrag für den Einsatzzeitraum. Verteilung pro-rata der Netto-Stunden je Tag; was eine Baustelle verbraucht, wird für die anderen abgezogen.":"Tout commence au chantier — par Chantier, les ⬇ recettes et ⬆ dépenses (salaire horaire des intervenants majorations incluses · carburant du Chantier · forfaits · dépenses réelles) courent en parallèle ; jour après jour, il en résulte un bénéfice ou une perte. Affecter la recette : AUTOMATIQUE — le n° de facture sur la case (lu depuis l'Excel ou saisi ici) récupère les montants dans la base silencieuse du registre des factures. Ou MANUEL — n° + montant pour la période de mission. Répartition au prorata des heures nettes par jour ; ce qu'un Chantier consomme est déduit pour les autres.",
"An":"À",
"An das Team gesendet":"Envoyé à l'équipe",
"An das Team senden":"Envoyer à l'équipe",
"Angepinnte Mitteilungen":"Messages épinglés",
"Anpinnen":"Épingler",
"Antippen zum Wechseln: frei → ✚ möchte gern arbeiten → ✕ nicht verfügbar. Die Disposition sieht das live bei der Planung.":"Touchez pour changer : libre → ✚ souhaite travailler → ✕ non disponible. Le dispatching le voit en direct lors de la planification.",
"Antwort schreiben …":"Écrire une réponse …",
"Antworten":"Répondre",
"App-Cache leeren & neu laden":"Vider le cache de l'app & recharger",
"App-Cache leeren und neu laden? Deine Daten in der Datenbank bleiben erhalten.":"Vider le cache de l'app et recharger ? Tes données dans la base de données sont conservées.",
"Ausbildung, PSA/Kleidung, Verpflegung, Fahrzeug (Leasing/Versicherung/Steuer), … als Pauschale. Umlage automatisch auf die Einsätze. Reale Ausgaben derselben Kategorie zählen NICHT doppelt — sie laufen in den Deckungs-Vergleich unten.":"Formation, EPI/tenue, restauration, véhicule (leasing/assurance/taxe), … en forfait. Répartition automatique sur les missions. Les dépenses réelles de la même catégorie ne comptent PAS deux fois — elles entrent dans la comparaison de couverture ci-dessous.",
"Automatisch formuliert aus den Zahlen — kopieren, drucken oder an die Chefin senden.":"Formulé automatiquement à partir des chiffres — copier, imprimer ou envoyer à la direction.",
"Automatisch geprüft: Plan gesendet · von allen bestätigt · LN & RE vollständig. Manuell: abgerechnet.":"Vérifié automatiquement : plan envoyé · confirmé par tous · LN & RE complets. Manuel : facturé.",
"Baustellen-Tage ohne LO-Haken: hier prüfen und direkt freigeben — Kernaufgabe der Lohnbuchhaltung.":"Jours de chantier sans coche LO : à vérifier ici et libérer directement — tâche centrale de la comptabilité paie.",
"bearbeitet":"modifié",
"Beitrag wirklich löschen?":"Supprimer vraiment ce message ?",
"Bezeichnung (z. B. Sehtest G25, ärztliches Attest …)":"Intitulé (ex. test visuel G25, attestation médicale …)",
"Datei (optional)":"Fichier (optionnel)",
"Deaktivieren":"Désactiver",
"Deine Infos sehen deine Kolleginnen und Kollegen der Disposition im Showroom und in Nachrichten. Die Rolle wird von Administrator/Geschäftsführung vergeben.":"Tes infos sont visibles par tes collègues du dispatching dans le Showroom et dans les messages. Le rôle est attribué par l'administrateur/la direction générale.",
"DEMO-MODUS":"MODE DÉMO",
"Demo-Modus beenden":"Quitter le mode démo",
"Demo-Modus starten":"Démarrer le mode démo",
"Demo-Modus starten? Die App zeigt Beispiel-Daten. Deine echten Daten bleiben unberührt.":"Démarrer le mode démo ? L'app affiche des données d'exemple. Tes données réelles ne sont pas touchées.",
"Der Browser-Speicher ist begrenzt. „Freigeben“ löscht nur die Dateien — Status, Namen und Nachweise (wer/wann/geprüft) bleiben dauerhaft erhalten.":"Le stockage du navigateur est limité. « Libérer » supprime uniquement les fichiers — les statuts, noms et justificatifs (qui/quand/contrôlé) restent conservés durablement.",
"Die eigene Rolle kann nicht geändert werden":"On ne peut pas modifier son propre rôle",
"Diese Nachricht löschen?":"Supprimer ce message ?",
"DISPOSITION-ZUGÄNGE — TEAM-ROLLEN":"ACCÈS DISPATCHING — RÔLES D'ÉQUIPE",
"du":"toi",
"Du":"Toi",
"Eigene Nachrichten kannst du 30 Minuten lang bearbeiten oder löschen.":"Tu peux modifier ou supprimer tes propres messages pendant 30 minutes.",
"Eine Angabe pro Zeile. Links: Kleidung & Ausrüstung (PSA) · Rechts: Sicherheits-Hinweise. Leer lassen = Standardliste. Erscheint beim Mitarbeiter im Plan, in der Nächste-Schicht-Karte und im Kalender-Wecker — je nach Funktion.":"Une indication par ligne. À gauche : tenue & équipement (EPI) · À droite : consignes de sécurité. Laisser vide = liste par défaut. Apparaît chez le collaborateur dans le plan, dans la carte Prochaine mission et dans le réveil du calendrier — selon la fonction.",
"Einladen":"Inviter",
"Einladung gesendet":"Invitation envoyée",
"Empfänger":"Destinataire",
"Empfänger wählen":"Choisir le destinataire",
"entfernen":"retirer",
"Feed leeren":"Vider le feed",
"Foto":"Photo",
"Ganzes Team":"Toute l'équipe",
"Geleistete Netto-Stunden (ohne Pausen) je geladener Woche — erkennbar, ob Auslastung wächst oder fällt.":"Heures nettes effectuées (hors pauses) par semaine chargée — permet de voir si la charge augmente ou diminue.",
"Gespeichert":"Enregistré",
"Grundlage des Feiertagszuschlags — Datum ergänzen oder entfernen (Format JJJJ-MM-TT).":"Base de la majoration jour férié — ajouter ou retirer une date (format AAAA-MM-JJ).",
"Guten Abend":"Bonsoir",
"Guten Morgen":"Bonjour",
"Guten Tag":"Bonjour",
"Hallo":"Bonjour",
"Im Demo-Modus deaktiviert":"Désactivé en mode démo",
"Je Baustelle: Haken setzen (z. B. per WhatsApp erhalten) oder direkt den Sakra der Schicht anschreiben.":"Par chantier : cocher (ex. reçu par WhatsApp) ou écrire directement au Sakra de la mission.",
"Jede Markierung = eine geladene Woche. Grün = eingegangene Einnahmen (bezahlt), Gold = Gewinn der Woche. Werte an der Achse in €; Punkt antippen zeigt den genauen Betrag.":"Chaque repère = une semaine chargée. Vert = recettes encaissées (payé), Or = bénéfice de la semaine. Valeurs sur l'axe en € ; toucher un point affiche le montant exact.",
"Jede Regel: Prozentsatz aufs Grundgehalt der Funktion, minutengenau. Nacht = Zeitfenster (auch über Mitternacht, Beginn/Ende frei) · Wochentag(e) = z. B. Sonntag, optional mit Zeitfenster · Feiertage = Datumsliste unten · Regeln addieren sich (Nacht + Sonntag möglich). Ausfall (bezahlt) = Grundlohn ohne Zuschläge.":"Chaque règle : pourcentage sur le salaire de base de la fonction, à la minute près. Nuit = plage horaire (aussi après minuit, début/fin libres) · Jour(s) de la semaine = ex. dimanche, optionnellement avec plage horaire · Jours fériés = liste de dates ci-dessous · les règles s'additionnent (nuit + dimanche possible). Annulé (payé) = salaire de base sans majorations.",
"Kalendermonat · Grundlohn = Netto-Stunden × Stundenlohn je Funktion · Zuschläge nach den Regeln (Tab oben). Storniert & Ausfall (unbezahlt/offen) zählen nicht · Ausfall (bezahlt) = Grundlohn ohne Zuschläge. Zeile anklicken = alle Einsätze.":"Mois calendaire · Salaire de base = heures nettes × taux horaire par fonction · majorations selon les règles (onglet en haut). Annulé & service annulé (non payé/en attente) ne comptent pas · service annulé (payé) = salaire de base sans majorations. Cliquer sur une ligne = toutes les missions.",
"Kategorien mit Pauschale zählen nicht doppelt — sie speisen den Deckungs-Vergleich. Monatlich oder einmalig (auch zukünftig = geplant).":"Les catégories avec forfait ne comptent pas deux fois — elles alimentent la comparaison de couverture. Mensuel ou ponctuel (aussi futur = planifié).",
"Kein Konto":"Pas de compte",
"Keine Dateien zum Löschen":"Aucun fichier à supprimer",
"Kopie (CC)":"Copie (CC)",
"Kunde je Einsatztag aus dem Wochenplan. Anteil = Abhängigkeit vom Kunden.":"Client par jour de mission depuis le plan de semaine. Part = dépendance au client.",
"LN-Status gespeichert":"Statut LN enregistré",
"löschen":"supprimer",
"Lösen":"Détacher",
"Material, dessen letzter Stand älter als 7 Tage ist und noch „auf Baustelle“ oder „bei Mitarbeiter“ steht — nie zurückgebucht.":"Matériel dont le dernier état date de plus de 7 jours et est encore « sur chantier » ou « chez le collaborateur » — jamais retourné en stock.",
"Mein Zugang":"Mon accès",
"Mindestens 6 Zeichen. Ändert dein Login-Passwort.":"Au moins 6 caractères. Modifie ton mot de passe de connexion.",
"Mit Ablaufdatum hinterlegen — die Disposition wird 30 Tage vor Ablauf automatisch gewarnt.":"Enregistrer avec une date d'expiration — le dispatching est automatiquement alerté 30 jours avant l'expiration.",
"Mitarbeiter-Ansicht":"Vue collaborateur",
"Nachricht an das ganze Team …":"Message à toute l'équipe …",
"Nachricht eingeben":"Saisir un message",
"Nachrichten, bei denen du Empfänger, in Kopie oder Absender bist.":"Messages où tu es destinataire, en copie ou expéditeur.",
"NACHWEISE & ZERTIFIKATE JE MITARBEITER":"ATTESTATIONS & CERTIFICATS PAR COLLABORATEUR",
"neu":"nouveau",
"NEUE NACHRICHT":"NOUVEAU MESSAGE",
"Neuer Mitarbeiter (Einrichtung)":"Nouveau collaborateur (configuration)",
"Neues Passwort":"Nouveau mot de passe",
"noch":"encore",
"Öffentlicher Austausch der ganzen Disposition — alle Zugänge sehen alles.":"Échange public de tout le dispatching — tous les accès voient tout.",
"ohne Ablauf":"sans expiration",
"Optional …":"Optionnel …",
"Passwort ändern":"Changer le mot de passe",
"Passwort anzeigen":"Afficher le mot de passe",
"Passwort geändert":"Mot de passe modifié",
"Passwort speichern":"Enregistrer le mot de passe",
"Passwort: mindestens 6 Zeichen":"Mot de passe : au moins 6 caractères",
"Passwörter stimmen nicht überein":"Les mots de passe ne correspondent pas",
"Pause":"Pause",
"PAUSENREGEL — FREI WÄHLBAR":"RÈGLE DE PAUSE — LIBREMENT PARAMÉTRABLE",
"PDF oder Foto (max. ~2,5 MB). Der Mitarbeiter sieht sie sofort in seinem Profil.":"PDF ou photo (max. ~2,5 Mo). Le collaborateur la voit aussitôt dans son profil.",
"Personen":"Personnes",
"Privat":"Privé",
"Privat auswählen":"Sélectionner privé",
"Privat senden":"Envoyer en privé",
"Private Nachricht …":"Message privé …",
"Private Nachricht gesendet":"Message privé envoyé",
"PRIVATE NACHRICHTEN":"MESSAGES PRIVÉS",
"Profilfoto entfernt":"Photo de profil supprimée",
"RECHNUNGSAUSGANG — STILLE DATENBANK":"REGISTRE DES FACTURES — BASE SILENCIEUSE",
"Rolle geändert":"Rôle modifié",
"Rolle zuweisen":"Attribuer un rôle",
"Schöne Nacht":"Bonne nuit",
"Schreib dem ganzen Team (öffentlicher Showroom) oder privat an bestimmte Personen und/oder Funktionen — mit optionaler Kopie.":"Écris à toute l'équipe (Showroom public) ou en privé à des personnes et/ou fonctions précises — avec copie optionnelle.",
"Sehtest, Tauglichkeit, ärztliche Atteste / Krankenhaus-Zertifikate, Schulungen … Mit Ablaufdatum pflegen — 30 Tage vor Ablauf warnt das Cockpit automatisch. Der Mitarbeiter sieht seine Nachweise im Profil.":"Test visuel, aptitude, attestations médicales / certificats d'hôpital, formations … Tenir à jour avec une date d'expiration — 30 jours avant l'expiration, le cockpit alerte automatiquement. Le collaborateur voit ses justificatifs dans son profil.",
"Standard":"Standard",
"Startadresse":"Adresse de départ",
"Startpunkt/Adresse und Telefon kannst du selbst pflegen — die Änderung landet sofort in den Stammdaten der Disposition (auch Basis der Kraftstoff-Berechnung).":"Tu peux gérer toi-même ton point de départ/adresse et ton téléphone — la modification arrive aussitôt dans les données de base du dispatching (aussi base du calcul du carburant).",
"Status gesetzt: fehlt":"Statut posé : manquante",
"Std. = Standardsatz. Leere Funktions-Felder nutzen den Standardsatz. Grundlage der Verdienst-Schätzung in Monat/Statistik und beim Mitarbeiter.":"h = taux standard. Les champs de fonction vides utilisent le taux standard. Base de l'estimation du salaire dans Mois/Statistiques et chez le collaborateur.",
"Stufe entfernen":"Retirer le palier",
"Stufe hinzufügen":"Ajouter un palier",
"TEAM & ROLLEN":"ÉQUIPE & RÔLES",
"Team-Feed":"Team-Feed",
"TEAM-FEED":"TEAM-FEED",
"Umgezogen: Team-Rollen einladen, zuweisen und verwalten jetzt gebündelt im Bereich Mein Konto.":"Déplacé : inviter, attribuer et gérer les rôles d'équipe se fait désormais regroupé dans la section Mon compte.",
"Upload durch den Sakra der Schicht (ohne Sakra: das ganze Team). „Geprüft“ setzt automatisch den LN-Haken des Tages. Dateiname beim Download: LN_Baustelle_Datum.":"Téléversement par le Sakra de la mission (sans Sakra : toute l'équipe). « Contrôlé » pose automatiquement la coche LN du jour. Nom du fichier au téléchargement : LN_Baustelle_Datum.",
"verbergen":"masquer",
"Vor- und Nachname":"Prénom et nom",
"WARTUNG · CACHE & UPLOADS":"MAINTENANCE · CACHE & FICHIERS REÇUS",
"Was würde eine Schicht bringen? Datum + Zeiten wählen — Nacht-, Sonntags- & Feiertagsregeln kommen live aus den Firmeneinstellungen.":"Que rapporterait une mission ? Choisir date + horaires — les règles de nuit, dimanche & jours fériés viennent en direct des paramètres de l'entreprise.",
"Was wurde wann, wo, in welchem Zustand bearbeitet — Woche für Woche (neueste zuerst).":"Ce qui a été traité, quand, où, dans quel état — semaine après semaine (le plus récent d'abord).",
"Wiederholen":"Répéter",
"Zeigt Beispiel-Daten zum Vorführen & Testen. Änderungen im Demo-Modus werden NICHT gespeichert und berühren die echten Daten nicht — nur Administrator & Geschäftsführung.":"Affiche des données d'exemple pour la démonstration & les tests. Les modifications en mode démo ne sont PAS enregistrées et ne touchent pas les données réelles — uniquement l'administrateur & la direction générale.",
"Zugänge der Disposition: neue Rolle per E-Mail einladen, die Rolle eines bestehenden Zugangs ändern, Passwort zurücksetzen oder Zugang deaktivieren. Zugang nur auf Einladung — niemand kann sich selbst registrieren.":"Accès du dispatching : inviter un nouveau rôle par e-mail, modifier le rôle d'un accès existant, réinitialiser le mot de passe ou désactiver un accès. Accès uniquement sur invitation — personne ne peut s'inscrire soi-même.",
"Zurück zur Liste":"Retour à la liste",

"+ Ausgabe":"+ Dépense","+ Feiertag":"+ Jour férié","Abw. bez.":"Abs. payées","Bezahlte Abwesenheiten (Urlaub, Krank, UP, Feiertag) zählen im Brutto — nackter Grundlohn, ohne Zuschläge.":"Les absences payées (congés, maladie, UP, jour férié) comptent dans le brut — au taux de base nu, sans majorations.","+ Pauschale":"+ Forfait","+ Rechnung":"+ Facture","+ Woche":"+ Semaine",
"+ Mitarbeiter":"+ Collaborateur","0 = aus":"0 = désactivé","4-stellig":"4 chiffres","A-Nr.":"N° A","A-Nummer":"Numéro A",
"A-Nummer/Baustelle & Betrag angeben":"Indiquer n° A/chantier & montant",
"ABGELEGTE ABRECHNUNGEN":"FICHES DE PAIE ARCHIVÉES","ABWEICHUNGS-RADAR":"RADAR DES ÉCARTS",
"ALLE EINSÄTZE PRO TAG (ABGERECHNET ALS)":"TOUTES LES MISSIONS PAR JOUR (FACTURÉ COMME)",
"ALLE OFFENEN FORDERUNGEN":"TOUTES LES CRÉANCES OUVERTES","AU-Dateien":"Certificats (AU)","AU-Dateien freigegeben":"Fichiers AU libérés",
"AUFSCHLÜSSELUNG NACH FUNKTION":"DÉTAIL PAR FONCTION","AUSGABEN (real)":"DÉPENSES (réelles)","AUTO · KRAFTSTOFF":"VÉHICULE · CARBURANT",
"Abgelehnt":"Refusé","Abgelehnt — Uploader informiert":"Refusé — déposant informé","Abger.: wie gemeldet":"Facturé : comme déclaré",
"Ablaufdatum":"Date d'expiration","Ablehnen":"Refuser","Abmelden":"Déconnexion",
"Absage gemeldet — die Einsatzleitung plant um":"Désistement signalé — la direction des opérations replanifie",
"Administrator":"Administrateur","Aktiv":"Actif","Aktive Mitarbeiter":"Collaborateurs actifs","Alle":"Tous",
"Alles Gute zum Geburtstag":"Joyeux anniversaire","Allgemein":"Général",
"An diesem Tag war niemand auf der Baustelle":"Personne sur le chantier ce jour-là","Angemeldete Rolle":"Rôle connecté","Anmelden":"Se connecter",
"Ans Schwarze Brett gepinnt":"Épinglé au tableau d'affichage","Anträge":"Demandes","Anzahl offen":"Nombre en attente",
"App-Datei mit eingebetteten Daten erzeugt — an die Mitarbeiter weitergeben":"Fichier app avec données intégrées créé — à transmettre aux collaborateurs",
"Art":"Type","Ausg./Pausch.":"Dép./Forf.","Ausgabe erfasst":"Dépense enregistrée","Ausgaben + Pauschalen":"Dépenses + forfaits","Auto-Einsätze":"Missions véhicule",
"BESTAND — LETZTER BEKANNTER ZUSTAND JE MATERIAL":"STOCK — DERNIER ÉTAT CONNU PAR MATÉRIEL",
"Baustelle":"Chantier","Baustelle (optional)":"Chantier (optionnel)","Baustelle zuordnen …":"Affecter à un chantier …",
"Baustellen":"Chantiers","Baustellen in der Periode":"Chantiers de la période",
"Baustellen-Adresse / Ort (für km- & Kraftstoffberechnung) …":"Adresse / lieu du chantier (calcul km & carburant) …",
"Baustellen-Name …":"Nom du chantier …","Baustellen-Tage":"Jours de chantier","Belegt (Dateien gesamt)":"Occupé (total fichiers)",
"Bericht":"Rapport","Bericht kopiert":"Rapport copié","Besondere Anforderungen (z. B. Sehtest · Zufahrt Tor 3) …":"Exigences particulières (ex. test visuel · accès porte 3) …",
"Bestätigen":"Confirmer","Bestätigung kam per WhatsApp / Telefon? Hier manuell setzen.":"Confirmation reçue par WhatsApp / téléphone ? La saisir ici.",
"Betrag angeben":"Indiquer le montant","Betrag €":"Montant €","Betrag € (netto)":"Montant € (net)","Betrag € netto":"Montant € net",
"Bezeichnung (z. B. Sehtest G25)":"Intitulé (ex. test visuel G25)","Bezeichnung angeben":"Indiquer l'intitulé","Bis":"Au",
"Bitte Betrag angeben.":"Veuillez indiquer le montant.","Bitte Datei wählen (PDF oder Foto)":"Choisir un fichier (PDF ou photo)",
"Bitte Datum wählen.":"Veuillez choisir une date.","Bitte Schicht wählen.":"Veuillez choisir un service.",
"Browser-Erinnerung aktiv":"Rappel navigateur actif","Brutto €":"Brut €","CSV exportiert":"CSV exporté","Chat":"Chat","Cockpit":"Cockpit",
"Controlling":"Contrôle de gestion","DOPPELSCHICHTEN (GEMELDET ALS)":"DOUBLES SERVICES (DÉCLARÉ COMME)",
"Damit das Team dir gratulieren kann — und für die Personalakte.":"Pour que l'équipe puisse te souhaiter bon anniversaire — et pour le dossier du personnel.",
"Datei nicht gefunden":"Fichier introuvable","Datei nicht gefunden (evtl. freigegeben)":"Fichier introuvable (peut-être libéré)",
"Datum · Baustelle":"Date · Chantier","Dein Geburtstag":"Ta date d'anniversaire","Deine Sprache":"Ta langue","Demo geladen":"Démo chargée","Demo laden":"Charger la démo",
"Diese Woche keine Einsätze":"Pas de mission cette semaine","Disposition":"Dispatching","Disposition öffnen":"Ouvrir le dispatching",
"Doppel (Gemeldet)":"Double (déclaré)","Duplizieren":"Dupliquer","Daten":"Données",
"ERLÖS JE BAUSTELLE":"RECETTE PAR CHANTIER","ERWARTETE ZAHLUNGSEINGÄNGE JE WOCHE (nach Fälligkeit)":"ENCAISSEMENTS ATTENDUS PAR SEMAINE (par échéance)",
"EXCEL · EXPORT / IMPORT · APP-WEITERGABE":"EXCEL · EXPORT / IMPORT · PARTAGE DE L'APP",
"Eigene PIN wählen (optional, 4–8 Ziffern)":"Choisir son PIN (optionnel, 4–8 chiffres)","Eingegangen":"Encaissé","Einnahmen":"Recettes",
"Einsatzleitung":"Direction des opérations","Einsatzzeitraum bis (optional)":"Période de mission au (optionnel)","Einsatzzeitraum von (optional)":"Période de mission du (optionnel)",
"Einsätze":"Missions","Einsätze heute":"Missions aujourd'hui","Erfolgreich":"Réussi","Erlös der Periode":"Recette de la période",
"Erst Wochen berechnen":"Calculer d'abord les semaines","Erst berechnen — keine Daten":"Calculer d'abord — pas de données",
"Erst unten den Text eingeben":"Saisir d'abord le texte en bas","Erst unten den Text eingeben — er geht an ALLE Mitarbeiter":"Saisir d'abord le texte en bas — il ira à TOUS les collaborateurs",
"Excel bleibt verbunden — Import & Export in beide Richtungen.":"Excel reste connecté — import & export dans les deux sens.",
"Excel exportiert":"Excel exporté","Excel importieren":"Importer Excel","ersetzt":"remplacées","Excel importiert":"Excel importé","FEIERTAGE":"JOURS FÉRIÉS","FUNKTIONEN":"FONCTIONS","Fahrzeug":"Véhicule",
"Foto konnte nicht verarbeitet werden":"Photo impossible à traiter","Foto ändern":"Changer la photo",
"Freie Mitarbeiter an diesem Tag (fair sortiert: wenigste Monats-Stunden zuerst)":"Collaborateurs libres ce jour (tri équitable : moins d'heures mensuelles d'abord)",
"Fuhrpark & Kraftstoff":"Parc auto & carburant","Funktion":"Fonction","Funktionen":"Fonctions",
"GESAMT — ALLE GELADENEN WOCHEN":"TOTAL — TOUTES LES SEMAINES CHARGÉES","GEWINN JE WOCHE (Einnahmen − Lohn − Kraftstoff)":"BÉNÉFICE PAR SEMAINE (recettes − salaires − carburant)",
"Geburtstag":"Anniversaire","Geburtstag gespeichert — wir denken an dich!":"Anniversaire enregistré — on pensera à toi !","Geld":"Paie",
"Genehmigen":"Approuver","Genehmigt":"Approuvé","Gesamt":"Total","Gesamt (brutto, geschätzt)":"Total (brut, estimé)",
"Geschäftsführung":"Direction générale","Geschäftsführung anrufen":"Appeler la direction","Gespräch":"Entretien","Gewinn":"Bénéfice","Gewinn (operativ)":"Bénéfice (opérationnel)",
"Grund":"Base","Grundlohn":"Salaire de base","HEUTE IM EINSATZ":"EN MISSION AUJOURD'HUI","Hell / Dunkel":"Clair / Sombre","Herunterladen":"Télécharger",
"Herzlichen Glückwunsch zum Geburtstag! Das ganze Josan-Team wünscht dir alles Gute, Gesundheit und einen wunderbaren Tag.":"Joyeux anniversaire ! Toute l'équipe Josan te souhaite plein de bonheur, une bonne santé et une merveilleuse journée.",
"IST-ZEITEN BESTÄTIGEN":"CONFIRMER LES HEURES RÉELLES","In der App genehmigt":"Approuvé dans l'app","KOMMUNIKATION":"COMMUNICATION",
"KOSTEN-STRUKTUR JE WOCHE":"STRUCTURE DES COÛTS PAR SEMAINE","KOSTENMODELL — PAUSCHALEN JE FUNKTION":"MODÈLE DE COÛTS — FORFAITS PAR FONCTION",
"Kalender geladen":"Calendrier chargé","Kein GPS verfügbar":"Pas de GPS disponible","Kein Mitarbeiter gefunden":"Aucun collaborateur trouvé",
"Kopieren":"Copier","Kopiert":"Copié","Kosten":"Coûts","Kosten & Erlöse":"Coûts & recettes","Kraftstoff":"Carburant","Krankmeldung":"Arrêt maladie",
"Kritisch":"Critique","Kunde":"Client","LEISTUNGSNACHWEISE":"ATTESTATIONS DE PRESTATION (LN)","LN":"LN",
"LN als per WhatsApp erhalten markiert ✓":"LN marqué comme reçu par WhatsApp ✓","LN geprüft — LN-Haken gesetzt":"LN contrôlé — coche LN posée",
"LN hochgeladen — Danke!":"LN téléversé — merci !","LN setzen ✓":"Poser LN ✓","LN-Dateien":"Fichiers LN","LN-Management":"Gestion des LN",
"LN-VERLAUF — ALLE WOCHEN":"HISTORIQUE LN — TOUTES SEMAINES","LO setzen ✓":"Poser LO ✓","LOHN-FREIGABE (LO) — OFFEN IM":"VALIDATION PAIE (LO) — EN ATTENTE EN",
"LOHN-GRUNDLAGE":"BASE DE PAIE","LOHNABRECHNUNG HOCHLADEN":"TÉLÉVERSER UNE FICHE DE PAIE",
"Leer lassen = aktuelle PIN behalten.":"Laisser vide = garder le PIN actuel.","Leistungsnachweise":"Attestations (LN)","Liter":"Litres",
"Lohn":"Salaire","Lohn inkl. Zuschläge":"Salaire avec majorations","Lohn-CSV exportiert":"CSV paie exporté","Lohn-Dateien":"Fichiers de paie",
"Lohn-Dateien freigegeben":"Fichiers de paie libérés","Lohn-Monat":"Paie du mois","Lohnabrechnungen":"Fiches de paie","Lohnbuchhaltung":"Comptabilité paie",
"Lohnsumme (brutto, geschätzt)":"Masse salariale (brute, estimée)","Los geht's!":"C'est parti !","Löschen":"Supprimer",
"MANUELLE RECHNUNG (Fallback)":"FACTURE MANUELLE (secours)","MATERIAL IM EINSATZ":"MATÉRIEL EN SERVICE","MATERIAL-VERLAUF — ALLE WOCHEN":"HISTORIQUE MATÉRIEL — TOUTES SEMAINES",
"MEINE DATEN":"MES DONNÉES","MEINE LOHNABRECHNUNGEN":"MES FICHES DE PAIE","MEINE NACHWEISE (SEHTEST, TAUGLICHKEIT …)":"MES CERTIFICATS (TEST VISUEL, APTITUDE …)",
"MEINE VERFÜGBARKEIT — NÄCHSTE 3 WOCHEN":"MA DISPONIBILITÉ — 3 PROCHAINES SEMAINES","MITARBEITER":"COLLABORATEURS",
"MITARBEITER DER WOCHE (ABGERECHNET ALS)":"COLLABORATEURS DE LA SEMAINE (FACTURÉ COMME)","MONAT FÜR MONAT":"MOIS PAR MOIS",
"MONATS-BERICHT AN DIE CHEFIN":"RAPPORT MENSUEL À LA DIRECTION","MONATSBERICHT":"RAPPORT MENSUEL","Marge":"Marge","Material":"Matériel",
"Material / Baustelle / Standort suchen …":"Chercher matériel / chantier / lieu …","Materialwirtschaft":"Gestion du matériel","Menge":"Quantité","Mg.":"Qté",
"Mitarbeiter":"Collaborateur","Mitarbeiter suchen …":"Chercher un collaborateur …","Quelle":"Source","Herkunft des Leistungsnachweises":"Origine de l'attestation de prestation","Mitteilungen":"Messages","Monat":"Mois","Monat & Statistik":"Mois & statistiques",
"NETTO-STUNDEN JE WOCHE":"HEURES NETTES PAR SEMAINE","Nachweis gespeichert":"Certificat enregistré","Name":"Nom",
"Name (z. B. Ehepartner, Eltern …)":"Nom (ex. conjoint, parents …)","Name oder PIN falsch.":"Nom ou PIN incorrect.","Netto h":"Heures nettes",
"Netto-Stunden":"Heures nettes","Netto-h":"h nettes","Netto-h Woche":"h nettes/semaine","Neue Mitteilungen":"Nouveaux messages","Nichts anzumahnen":"Rien à relancer",
"Notfall":"Urgence","Notfallkontakt":"Contact d'urgence","Notfallkontakt gespeichert":"Contact d'urgence enregistré","Notiz":"Note",
"OHNE LEISTUNGSNACHWEIS (LN)":"SANS ATTESTATION (LN)","OHNE LN — DIREKT BEARBEITEN":"SANS LN — TRAITER DIRECTEMENT",
"OHNE RE (RECHNUNGSFREIGABE) — DIREKT BEARBEITEN":"SANS RE (VALIDATION FACTURE) — TRAITER DIRECTEMENT","OHNE RECHNUNGSFREIGABE (RE)":"SANS VALIDATION FACTURE (RE)",
"Offen":"En attente","Offen gesamt":"Total ouvert","Offene Anträge":"Demandes en attente","Offene Forderungen":"Créances ouvertes",
"PARAMETER":"PARAMÈTRES","PIN":"PIN","PIN geändert":"PIN modifié","PIN speichern":"Enregistrer le PIN","PIN wiederholen":"Répéter le PIN","PIN ÄNDERN":"CHANGER LE PIN",
"PIN — leer = deaktiviert":"PIN — vide = désactivé","PIN: 4–8 Ziffern":"PIN : 4–8 chiffres",
"PIN: letzte 4 Ziffern der Telefonnummer, sonst 0000 — änderbar im Profil oder durch die Disposition.":"PIN : les 4 derniers chiffres du téléphone, sinon 0000 — modifiable dans le profil ou par le dispatching.",
"PIN: mindestens 4 Zeichen":"PIN : au moins 4 caractères","PINs stimmen nicht überein":"Les PIN ne correspondent pas",
"PLAN DER WOCHE (LESEN)":"PLAN DE LA SEMAINE (LECTURE)","PLANUNG":"PLANIFICATION","PRO BAUSTELLE":"PAR CHANTIER","PRO FUNKTION":"PAR FONCTION",
"PRO KUNDE":"PAR CLIENT","PRO MITARBEITER":"PAR COLLABORATEUR","PRO TAG":"PAR JOUR","PROFILFOTO":"PHOTO DE PROFIL",
"PSA & SICHERHEIT JE FUNKTION":"EPI & SÉCURITÉ PAR FONCTION","PSA vollständig — hiermit bestätigt":"EPI complet — je confirme",
"Pauschale angelegt":"Forfait créé","Plan":"Planning","Plan bestätigt":"Planning confirmé","Planen · Bestätigen · Erinnern · Auswerten.":"Planifier · Confirmer · Relancer · Analyser.",
"Position löschen":"Supprimer la ligne","Problem":"Problème","Problem gemeldet — Einsatzleitung & Cockpit sind informiert":"Problème signalé — direction des opérations & cockpit informés",
"Profil":"Profil","Profilfoto gespeichert":"Photo de profil enregistrée","RE setzen ✓":"Poser RE ✓",
"RECHNUNGSAUSGANG HOCHLADEN (Quelle der Einnahmen)":"TÉLÉVERSER LE REGISTRE DES FACTURES (source des recettes)",
"Rechnungen":"Factures","Rechnungs-Nr.":"N° de facture","Rechnungs-Nr. (optional)":"N° de facture (optionnel)","Rechnungsdatum":"Date de facture",
"Resturlaub":"Congés restants","Rolle":"Rôle","RÜCKGABE-RADAR":"RADAR DES RETOURS","SPEICHER-ÜBERSICHT":"APERÇU DU STOCKAGE",
"SPRACHE, GEBURTSTAG & NOTFALLKONTAKT":"LANGUE, ANNIVERSAIRE & CONTACT D'URGENCE","STATUS":"STATUT","STEUERUNG":"PILOTAGE",
"STUNDEN PRO FUNKTION":"HEURES PAR FONCTION","STUNDENLÖHNE (BRUTTO €/H) — JE MITARBEITER & FUNKTION":"TAUX HORAIRES (BRUT €/H) — PAR COLLABORATEUR & FONCTION",
"Sakra / Team":"Sakra / équipe","Satz":"Taux","Schicht-Tausch":"Échange de service","Schichten":"Services","Schichten Woche":"Services/semaine",
"Schriftgröße":"Taille du texte","Schön, dass du da bist. Zwei Minuten — dann ist deine App startklar.":"Content de te voir ! Deux minutes et ton app est prête.",
"Sehen nur Geschäftsführung, Einsatzleitung und Administrator — für den Ernstfall.":"Visible uniquement par la direction, la direction des opérations et l'administrateur — en cas d'urgence.",
"Speicher":"Stockage","Speichern":"Enregistrer","Sprache / Language":"Langue / Language","Sprache gespeichert":"Langue enregistrée",
"Später einrichten — direkt zur App":"Configurer plus tard — aller à l'app","Stammdaten":"Données de base","Standort":"Lieu",
"Standort an die Einsatzleitung gesendet":"Position envoyée à la direction des opérations","Standort nicht verfügbar":"Position indisponible",
"Start":"Départ","Startpunkt":"Point de départ","Startpunkt aktualisiert — Stammdaten angepasst ✓":"Point de départ mis à jour — données de base ajustées ✓",
"Status":"Statut","Std.":"h","Straße Nr., PLZ Ort":"Rue n°, CP ville","Stundenlöhne":"Taux horaires","TOP BAUSTELLEN":"TOP CHANTIERS","TREND":"TENDANCE",
"Tag":"Jour","Tag · Datum":"Jour · date","Tage":"jours","Telefon":"Téléphone","Telefon aktualisiert — Stammdaten angepasst ✓":"Téléphone mis à jour — données de base ajustées ✓",
"URLAUB & STUNDENKONTO":"CONGÉS & COMPTE D'HEURES","Uhrzeit · Netto":"Horaire · net","Unbestätigt":"Non confirmé","Urlaub":"Congé","Urlaubsanspruch":"Droit à congés",
"VERBRAUCHS-VERLAUF — WOCHE FÜR WOCHE":"CONSOMMATION — SEMAINE PAR SEMAINE","VERWALTUNG":"ADMINISTRATION",
"VORAUSSICHTLICHER VERDIENST · BRUTTO":"SALAIRE PRÉVISIONNEL · BRUT","Verdienst (brutto, geschätzt)":"Salaire (brut, estimé)","Verdienst €":"Salaire €",
"Von":"Du","Vorschuss":"Acompte","WARNUNGEN & KONFLIKTE":"ALERTES & CONFLITS","WAS KOSTEN DIE STATUS?":"QUE COÛTENT LES STATUTS ?",
"WOCHEN-ABSCHLUSS":"CLÔTURE DE SEMAINE","WOCHEN-VERLAUF":"HISTORIQUE HEBDO","WOCHENÜBERSICHT":"APERÇU DE LA SEMAINE","Warnungen":"Alertes",
"Weiter":"Continuer","Wert €":"Valeur €","WhatsApp":"WhatsApp","WhatsApp-Bericht an die Chefin":"Rapport WhatsApp à la direction",
"Willkommen":"Bienvenue","Willkommen an Bord! Profil eingerichtet ✓":"Bienvenue à bord ! Profil configuré ✓","Woche":"Semaine","Woche angelegt":"Semaine créée",
"Woche existiert schon":"Cette semaine existe déjà","Wochen":"Semaines","Wochen-Übersicht":"Aperçu des semaines","Wochenbilanz":"Bilan de semaine",
"Wochenplan":"Plan de semaine","Wochenplan bestätigen":"Confirmer le plan de semaine","ZAHLUNGSVERHALTEN JE KUNDE":"COMPORTEMENT DE PAIEMENT PAR CLIENT",
"ZUGRIFF & ROLLEN — PIN JE ROLLE":"ACCÈS & RÔLES — PIN PAR RÔLE","ZUSCHLAG-RECHNER":"CALCULATEUR DE MAJORATIONS",
"ZUSCHLAG-REGELN — BEGINN, ENDE, PROZENT: ALLES EINSTELLBAR":"RÈGLES DE MAJORATION — DÉBUT, FIN, POURCENTAGE : TOUT EST RÉGLABLE",
"Zeiten erfassen":"Saisir les heures","Zeiten im Format HH:MM":"Heures au format HH:MM","Zeitraum bis":"Période au","Zeitraum von":"Période du","Ziel":"Cible",
"Zielwoche existiert bereits":"La semaine cible existe déjà",
"Zuerst Rolle wählen, dann PIN. Master-Standard: 2026. Rollen-PINs vergibt Master/Chefin unter Stammdaten → ZUGRIFF (leeres Feld = Rolle deaktiviert).":"Choisir d'abord le rôle, puis le PIN. Master par défaut : 2026. Les PIN de rôle sont attribués par le Master/la direction sous Données de base → ACCÈS (champ vide = rôle désactivé).",
"Zurück":"Retour","Zuschläge":"Majorations","abbrechen":"annuler","abgelehnt":"refusé","abgerechnet":"facturé","alle Funktionen":"toutes fonctions",
"alle Status":"tous statuts","ansehen":"voir","bearbeiten":"modifier","bis":"au","davon Zuschläge (Nacht / Sonntag / Feiertag …)":"dont majorations (nuit / dimanche / férié …)",
"digital erfasst ✓":"saisi en numérique ✓","eingereicht":"soumis","erst Daten laden":"charger d'abord les données","frei":"libre",
"gelesen & verstanden ✓":"lu & compris ✓","genehmigt":"approuvé","hochladen":"téléverser","km H+R":"km A+R","max. überfällig (Tage)":"retard max. (jours)",
"mit Erlös":"avec recette","netto":"net","neue PIN":"nouveau PIN","noch nicht fällig":"pas encore échu","noch ohne Erlös":"encore sans recette",
"offen €":"ouvert €","ohne LN":"sans LN","schließen":"fermer","speichern":"enregistrer","von":"du","z. B. 26001":"ex. 26001","z. B. 300":"ex. 300",
"z. B. Arzttermin Montag":"ex. rendez-vous médical lundi","z. B. Ehepartner, Eltern …":"ex. conjoint, parents …","z. B. Familienfeier":"ex. fête de famille",
"z. B. Gespräch über Einsatzgebiet, gern Di/Mi":"ex. échange sur la zone d'affectation, plutôt mar/mer",
"z. B. Sicherungsmaterial defekt · Zufahrt blockiert · Kollege nicht erschienen …":"ex. matériel de sécurité défectueux · accès bloqué · collègue absent …",
"z. B. mit Saad tauschen — Familientermin":"ex. échanger avec Saad — obligation familiale","zuletzt":"dernier",
"überfällig 1–30 Tage":"en retard 1–30 jours","überfällig 31–60":"en retard 31–60","überfällig > 60":"en retard > 60","Σ h":"Σ h","––:––":"––:––",
"— Funktion —":"— fonction —","— Gemeldet als —":"— déclaré comme —","— Schicht wählen —":"— choisir un service —","— wählen —":"— choisir —",
"→ ablehnen":"→ refuser","→ genehmigen":"→ approuver","→ offen":"→ en attente","→ bezahlt":"→ payé",
"⚠ Problem auf dieser Baustelle melden":"⚠ Signaler un problème sur ce chantier","✋ Kann nicht — Einsatzleitung informieren":"✋ Empêché — prévenir la direction des opérations",
"✓ Plan bestätigt · danke":"✓ Plan confirmé · merci","👤 Ansprechpartner (Name · Tel · Mail)":"👤 Interlocuteur (nom · tél · mail)","📍 Treffpunkt":"📍 Point de rendez-vous",
"🔎 Mitarbeiter suchen …":"🔎 Chercher un collaborateur …","🛡 Sicherheit":"🛡 Sécurité","🦺 PSA & Kleidung":"🦺 EPI & tenue",
"Montag":"Lundi","Dienstag":"Mardi","Mittwoch":"Mercredi","Donnerstag":"Jeudi","Freitag":"Vendredi","Samstag":"Samedi","Sonntag":"Dimanche",
"Mo":"Lu","Di":"Ma","Mi":"Me","Do":"Je","Fr":"Ve","Sa":"Sa","So":"Di",
"Überblick":"Vue d'ensemble","Zeit & Trend":"Temps & tendance","Rentabilität":"Rentabilité","Cash & Risiko":"Cash & risque",
"Verlauf":"Historique","Verlauf & Bericht":"Historique & rapport","Woche (bearbeiten)":"Semaine (modifier)","Bestand & Radar":"Stock & radar",
"Alle Mitarbeiter":"Tous les collaborateurs","Mitarbeiter-Verlauf":"Historique collaborateur","Zuschläge & Feiertage":"Majorations & fériés",
"Ausfallschicht":"Service annulé (à décider)","Ausfallschicht bezahlt":"Service annulé payé","Ausfallschicht unbezahlt":"Service annulé non payé",
"Storniert":"Annulé","Entscheidung offen":"Décision en attente","Ausfall · bezahlt":"Annulé · payé","Ausfall · Entscheidung offen":"Annulé · décision en attente",
"Urlaub / Abwesenheit":"Congé / absence","Krankmeldung (AU)":"Arrêt maladie (AU)","Mitarbeitergespräch":"Entretien individuel",
"HEUTE":"AUJOURD'HUI","Freie Tage:":"Jours libres :","per WhatsApp erhalten ✓":"reçu par WhatsApp ✓","Sakra anschreiben":"écrire au Sakra","Team anschreiben":"écrire à l'équipe","an Sakra":"au Sakra","an ganze Team (kein Sakra)":"à toute l'équipe (aucun Sakra)","ganze Team (kein Sakra)":"toute l'équipe (aucun Sakra)","Nachricht":"Message","Abbrechen":"Annuler","Senden":"Envoyer","Wird gesendet …":"Envoi …","Jetzt melden":"Signaler maintenant","Anmerkung (optional)":"Remarque (optionnel)",
"✓ als bestätigt markieren":"✓ marquer comme confirmé","↩ Bestätigung zurücknehmen":"↩ retirer la confirmation",
"An ALLE":"À TOUS","Ans Schwarze Brett":"Au tableau d'affichage","Schwarzes Brett":"Tableau d'affichage","gelesen":"lu",
"Dein Leistungsnachweis wurde geprüft und akzeptiert":"Ton attestation de prestation (LN) a été contrôlée et acceptée",
"Dein Leistungsnachweis wurde abgelehnt":"Ton attestation de prestation (LN) a été refusée",
"bitte neu hochladen.":"merci de la téléverser à nouveau.","danke!":"merci !","Status wählen":"Choisir le statut","hochgeladen":"téléversée","geprüft ✓":"contrôlée ✓","fehlt":"manquante","digital erfasst":"saisie numérique","per WhatsApp erhalten":"reçue par WhatsApp",

// P2 — cloche unifiée & centre de notifications
"Benachrichtigungen":"Notifications","Zu erledigen":"À traiter","Infos":"Infos",
"Keine Benachrichtigungen":"Aucune notification","Alle als gelesen markieren":"Tout marquer comme lu",
"Zur Kenntnis genommen":"Pris en compte","Ungelesen":"Non lue","Zeitraum":"Période",
// REFINEMENT #11 — Handlungen contextuelles des notifications
"Zur Kenntnis":"Pris en compte","Erinnerung":"Rappel","Öffnen":"Ouvrir",
"Tankbeleg hochladen":"Justificatif carburant à téléverser","Erinnerung senden":"Envoyer un rappel",
"Mitarbeiter erinnern":"Relancer le collaborateur",
// P2 — Bestätigung tri-état (vue MA + Wochenboard)
"Ganze Woche bestätigen":"Confirmer toute la semaine",
"Geändert — bitte neu bestätigen":"Modifié — merci de reconfirmer",
"Neu bestätigen":"Reconfirmer","neu zu bestätigen":"à reconfirmer",
"Grund (optional)":"Motif (facultatif)","Noch unsicher":"Pas encore sûr","unsicher":"incertain",
"offen":"en attente","bestätigt":"confirmé",
"bevorstehend":"à venir",
"Schicht bestätigt ✓":"Mission confirmée ✓",
"Schicht abgelehnt — Einsatzleitung ist informiert":"Mission refusée — le dispatching est informé",
"Als unsicher gespeichert":"Enregistré comme incertain",
"Alle offenen Schichten bestätigt ✓":"Toutes les missions en attente confirmées ✓",
"Schichten warten auf deine Antwort":"missions attendent ta réponse",
// P2 — Wer hat nicht bestätigt + retour WhatsApp validé
"Bestätigungen":"Confirmations","WER HAT NICHT BESTÄTIGT":"QUI N'A PAS CONFIRMÉ",
"Alle erinnern":"Relancer tous","Erinnerung gesendet":"Relance envoyée",
"Plan gesendet":"Plan envoyé","Plan noch nicht gesendet":"Plan pas encore envoyé",
"Deadline":"Échéance","Stufe":"Niveau","erinnert":"relancé",
"Eskalation Teamleitung":"Escalade chef d'équipe","Eskalationsstufe der Erinnerungen":"Niveau d'escalade des relances",
"Rückmeldung erfassen":"Saisir le retour","Antwort aus WhatsApp übernehmen":"Reprendre la réponse WhatsApp",
"wartet danach auf Validierung durch die Einsatzleitung":"attendra ensuite la validation de la direction des opérations",
"Ganze Woche bestätigt":"Semaine entière confirmée","Ganze Woche abgelehnt":"Semaine entière refusée",
"Ganze Woche":"Semaine entière","Schicht":"Mission",
"Alle eingeplanten Mitarbeiter haben ihre Woche bestätigt.":"Tous les collaborateurs planifiés ont confirmé leur semaine.",
"WHATSAPP-RÜCKMELDUNGEN — VALIDIERUNG EINSATZLEITUNG":"RETOURS WHATSAPP — VALIDATION DIRECTION DES OPÉRATIONS",
"empfangen":"reçu","erfasst von":"saisi par",
"Konflikt — neuere App-Entscheidung hat Vorrang":"Conflit — la décision app plus récente prime",
"wird als Planungs-Fall dokumentiert":"sera documenté comme cas de planification",
"Validieren & übernehmen":"Valider & appliquer","Verwerfen":"Rejeter",
"Rückmeldung erfasst — wartet auf Validierung durch die Einsatzleitung":"Retour saisi — en attente de validation par la direction des opérations",
"Rückmeldung verworfen — nichts wurde geändert":"Retour rejeté — rien n'a été modifié",
"Schichten übernommen":"missions appliquées","Konflikt → Planungs-Fall":"conflit → cas de planification",
"Keine offenen Rückmeldungen.":"Aucun retour en attente.","Zuletzt entschieden":"Dernières décisions",
"validiert":"validé","verworfen":"rejeté",
"PLANUNGS-FÄLLE":"CAS DE PLANIFICATION","Als entschieden markieren":"Marquer comme tranché",
"Fall als entschieden markiert":"Cas marqué comme tranché","Keine offenen Planungs-Fälle.":"Aucun cas de planification ouvert.",
"entschieden":"tranché",
"Ablauf: Der Einsatzplaner erfasst die WhatsApp-Antwort — die Einsatzleitung prüft und validiert, erst dann wird der Plan aktualisiert. Bei Widerspruch behält die neuere App-Entscheidung Vorrang und der Fall wird dokumentiert.":"Processus : le planificateur saisit la réponse WhatsApp — la direction des opérations vérifie et valide, ce n'est qu'ensuite que le plan est mis à jour. En cas de contradiction, la décision app la plus récente prime et le cas est documenté.",
"Geänderte Schichten bitte neu bestätigen":"Missions modifiées — merci de reconfirmer",
"Einsatzleitung ist informiert":"le dispatching est informé",
"Datum":"Date","Uhrzeit":"Horaire","Ort":"Lieu","Treffpunkt":"Point de rendez-vous",
"Nur grün bestätigte Schichten zählen in die bestätigten Stunden":"Seules les missions confirmées en vert comptent dans les heures confirmées",
"Heute":"Aujourd'hui","Jetzt":"À l'instant","überfällig":"en retard","Baustellen-Hinweis":"Consigne de chantier",
"Kritische Schicht unbesetzt":"Poste critique non pourvu","3 Zuweisungen unbestätigt":"3 affectations non confirmées",
"Neue Krankmeldung":"Nouvel arrêt maladie","LN zum 2. Mal abgelehnt":"LN refusée pour la 2e fois",
"Tankbeleg fehlt":"Reçu de carburant manquant","WhatsApp-Rückmeldung erfasst":"Retour WhatsApp saisi",
"Dokument läuft ab":"Document bientôt expiré","Neue Mitteilung":"Nouveau message",
"Einsatzplan importiert":"Plan d'affectation importé","Rechnung bezahlt":"Facture payée",
"Neue Schicht zugewiesen":"Nouvelle mission attribuée","Schicht geändert — neu bestätigen":"Mission modifiée — à reconfirmer",
"Leistungsnachweis abgelehnt":"Attestation de prestation refusée","Lohnabrechnung verfügbar":"Fiche de paie disponible",

"BENACHRICHTIGUNGEN":"NOTIFICATIONS","aktiv":"actif",
"Push aufs Handy — Schicht-Zuweisungen, Änderungen und Erinnerungen, auch bei geschlossener App.":"Notifications push sur le téléphone — affectations, modifications et rappels, même app fermée.",
"Benachrichtigungen aktivieren":"Activer les notifications","Benachrichtigungen deaktivieren":"Désactiver les notifications",
"Benachrichtigungen aktiviert ✓":"Notifications activées ✓","Benachrichtigungen ausgeschaltet":"Notifications désactivées",
"Push-Benachrichtigungen sind aktiv — du wirst sofort informiert, wenn sich dein Plan ändert.":"Les notifications push sont actives — tu es prévenu immédiatement dès que ton plan change.",
"Erhalte eine Nachricht auf dein Handy, sobald sich dein Plan ändert — auch wenn die App geschlossen ist.":"Reçois un message sur ton téléphone dès que ton plan change — même quand l'app est fermée.",
"Vom Browser blockiert — bitte Benachrichtigungen in den Browser-Einstellungen erlauben.":"Bloqué par le navigateur — autorise les notifications dans les réglages du navigateur.",
"Dieser Browser unterstützt keine Push-Benachrichtigungen. Auf dem iPhone zuerst die App zum Startbildschirm hinzufügen.":"Ce navigateur ne prend pas en charge les notifications push. Sur iPhone, ajoute d'abord l'app à l'écran d'accueil.",
"Push ist auf diesem Server noch nicht eingerichtet — kommt mit dem neuen Server.":"Le push n'est pas encore configuré sur ce serveur — il arrive avec le nouveau serveur.",
"Aktivierung fehlgeschlagen":"Échec de l'activation",

// P3 — Kraftstoff-Anfrage MA (Stepper, saldo, Tankbeleg + OCR) & onglet Stunden
"Stunden":"Heures","NETTO-ARBEITSSTUNDEN":"HEURES NETTES TRAVAILLÉES","VERLAUF":"HISTORIQUE",
"Geleistete Netto-Stunden (ohne Pausen) — dein Arbeits-Verlauf pro Tag, Woche oder Monat. Storniert & unbezahlte Ausfälle zählen nicht.":"Heures nettes effectuées (hors pauses) — ton historique de travail par jour, semaine ou mois. Annulé & services non payés ne comptent pas.",
"Noch keine Einsätze.":"Pas encore de missions.","Noch keine Wochen geplant.":"Pas encore de semaines planifiées.",
"Umwege":"Détours","Umweg":"Détour","Umweg hinzufügen":"Ajouter un détour",
"Wofür brauchst du Kraftstoff?":"Pour quoi as-tu besoin de carburant ?",
"Fahrt zu einem geplanten Einsatz":"Trajet vers une mission planifiée",
"Besonderheit":"Cas particulier","Fahrt ohne Schicht — Grund ist Pflicht":"Trajet sans mission — motif obligatoire",
"Schichten werden geladen …":"Chargement des missions …",
"Keine anstehende Schicht gefunden — wähle Besonderheit und beschreibe die Fahrt.":"Aucune mission à venir trouvée — choisis Cas particulier et décris le trajet.",
"Grund der Besonderheit (Pflicht)":"Motif du cas particulier (obligatoire)",
"z. B. Material vom Lager zur Baustelle bringen …":"ex. apporter du matériel du dépôt au chantier …",
"Ziel-Adresse":"Adresse de destination","Wohin ging die Fahrt?":"Où allait le trajet ?",
"Von wo startest du?":"D'où pars-tu ?","Adresse aus dem Profil übernehmen":"Reprendre l'adresse du profil",
"Vorausgefüllt aus deinem Profil — für diese Fahrt anpassbar.":"Pré-remplie depuis ton profil — modifiable pour ce trajet.",
"Gab es Umwege?":"Y a-t-il eu des détours ?",
"Keine Umwege? Einfach weiter. Jeder Umweg braucht Adresse UND Begründung.":"Pas de détour ? Continue simplement. Chaque détour exige une adresse ET une justification.",
"Adresse des Umwegs":"Adresse du détour","Warum dieser Umweg? (Pflicht)":"Pourquoi ce détour ? (obligatoire)",
"Womit bist du gefahren?":"Avec quoi as-tu roulé ?","Auto":"Voiture",
"Fahrzeug aus dem Fuhrpark":"Véhicule du parc auto","Kein Fahrzeug im Fuhrpark hinterlegt — der Typ genügt.":"Aucun véhicule enregistré dans le parc — le type suffit.",
"Standard-Verbrauch":"Consommation standard","Dir zugeordnet":"Attribué à toi",
"Hin & zurück?":"Aller-retour ?","Hin & zurück":"Aller-retour","Nur Hinfahrt":"Aller simple",
"Alles prüfen & senden":"Tout vérifier & envoyer","… und zurück":"… et retour",
"wird berechnet …":"calcul en cours …","Berechnung folgt (offline eingereicht)":"Calcul à venir (envoyé hors ligne)",
"Geschätzter Betrag":"Montant estimé","Vorschlag — wird von der Disposition geprüft":"Proposition — sera vérifiée par le dispatching",
"Dokument anhängen (optional)":"Joindre un document (optionnel)","Anfrage senden":"Envoyer la demande",
"Anfrage gesendet — die Disposition prüft":"Demande envoyée — le dispatching vérifie",
"Besonderheit: Grund ist Pflicht":"Cas particulier : le motif est obligatoire","Startadresse angeben":"Indiquer l'adresse de départ",
"Jeder Umweg braucht Adresse und Grund":"Chaque détour exige une adresse et un motif","Fahrzeugtyp wählen":"Choisir le type de véhicule",
"bitte Foto + Betrag einreichen":"merci d'envoyer photo + montant","Beleg fotografieren":"Photographier le reçu",
"Beleg wird gelesen …":"Lecture du reçu …","Erkannt:":"Détecté :","Beleg senden":"Envoyer le reçu",
"Beleg gesendet":"Reçu envoyé","Differenz":"Différence","wird deinem Konto belastet":"sera débitée de ton compte",
"Beleg gesendet — danke!":"Reçu envoyé — merci !",
"Deine Eingabe zählt — der erkannte Betrag ist nur ein Vorschlag für die Prüfung.":"Ta saisie fait foi — le montant détecté n'est qu'une proposition pour le contrôle.",
"Mein Kraftstoff-Konto":"Mon compte carburant",
"Offene Differenz — wird mit der nächsten Freigabe verrechnet, sobald freigeschaltet.":"Différence ouverte — sera déduite de la prochaine validation, une fois la compensation activée.",
"Verlauf verbergen":"Masquer l'historique","Verlauf ansehen":"Voir l'historique",
"Tankbeleg-Differenz":"Différence de reçu carburant","Aufrechnung":"Compensation","Korrektur":"Correction","Auszahlung":"Versement",
"Wird geladen …":"Chargement …","Noch keine Kraftstoff-Anfrage — starte oben deine erste.":"Pas encore de demande de carburant — lance ta première ci-dessus.",
"angenommen":"acceptée","ausgezahlt":"versée","Beleg erhalten":"Reçu reçu","abgeschlossen":"clôturée",
"Vorschlag":"Proposition","Freigegeben":"Validé","Gesendet":"Envoyé","Ablehnungsgrund":"Motif du refus","Beleg":"Reçu",
"Der geschätzte Betrag ist ein Vorschlag — die Disposition prüft jede Anfrage und gibt den Betrag frei. Beide Beträge bleiben sichtbar.":"Le montant estimé est une proposition — le dispatching vérifie chaque demande et valide le montant. Les deux montants restent visibles.",
"Zurück zu den Anträgen":"Retour aux demandes","Meine Anfragen":"Mes demandes","Neue Anfrage":"Nouvelle demande",

"Anfragen":"Demandes","Belege & Konten":"Reçus & comptes","Leitstand (Anfragen & Belege)":"Poste de pilotage (demandes & reçus)","Auswertung (Wochen-Tabelle)":"Analyse (tableau hebdo)",
"ANFRAGEN — FREIGABE":"DEMANDES — VALIDATION","Keine Kraftstoff-Anfragen.":"Aucune demande de carburant.",
"Freigegebenen Betrag angeben":"Indiquer le montant validé","Bearbeitungs-Notiz ist Pflicht":"La note de traitement est obligatoire",
"Anfrage abgelehnt — der Mitarbeiter wurde benachrichtigt":"Demande refusée — le collaborateur a été prévenu","Ablehnungsgrund ist Pflicht":"Le motif de refus est obligatoire",
"Bearbeitungs-Notiz (Pflicht — dokumentiert die Annahme)":"Note de traitement (obligatoire — documente l'acceptation)",
"z. B. Materialfahrt bestätigt, Betrag auf Standardroute angepasst …":"ex. trajet matériel confirmé, montant ajusté sur l'itinéraire standard …",
"Annehmen & senden":"Accepter & envoyer","Ablehnungsgrund (Pflicht — der Mitarbeiter sieht ihn)":"Motif de refus (obligatoire — le collaborateur le voit)",
"z. B. Privatfahrten werden nicht erstattet …":"ex. les trajets privés ne sont pas remboursés …","Annehmen":"Accepter",
"Reihenfolge: älteste offene Anfrage zuerst. Beide Beträge bleiben dauerhaft gespeichert — der Vorschlag ist eine Rechenhilfe, freigegeben wird, was du einträgst.":"Ordre : la demande ouverte la plus ancienne d'abord. Les deux montants restent enregistrés — la proposition est une aide au calcul, c'est ce que tu saisis qui est validé.",
"Dokument":"Document","Chat zur Transaktion":"Chat de la transaction","Noch keine Nachrichten zu dieser Transaktion.":"Pas encore de messages pour cette transaction.",
"Nachricht schreiben …":"Écrire un message …","geprüfter Betrag":"montant contrôlé","Konto":"Compte","Prüfung":"Contrôle",
"du entscheidest, welcher Betrag gilt":"c'est toi qui décides quel montant fait foi","Eingabe Mitarbeiter":"Saisie du collaborateur","OCR gelesen":"Lu par OCR","Abweichung":"Écart","Beleg-Foto":"Photo du reçu",
"Eingabe übernommen":"Saisie reprise","Eingabe behalten":"Garder la saisie","OCR übernommen":"OCR repris","OCR übernehmen":"Reprendre l'OCR","Korrigieren":"Corriger","Manuell korrigiert":"Corrigé manuellement",
"Der OCR-Wert ist nur ein Vorschlag — er wird nie automatisch übernommen. Liegt der geprüfte Betrag unter dem gesendeten, wird die Differenz dem Mitarbeiter-Konto belastet (bereits Verbuchtes wird korrigiert).":"La valeur OCR n'est qu'une proposition — elle n'est jamais reprise automatiquement. Si le montant contrôlé est inférieur au montant envoyé, la différence est débitée du compte du collaborateur (l'écriture déjà passée est corrigée).",
"Beleg fehlt seit":"Reçu manquant depuis","Tagen":"jours","Erinnern":"Relancer","Erinnerung ohne Blockade — neue Anfragen bleiben möglich.":"Relance sans blocage — de nouvelles demandes restent possibles.",
"NOCH NICHT FREIGEGEBEN":"PAS ENCORE VALIDÉ","FREIGEGEBEN — BELEG FEHLT":"VALIDÉ — REÇU MANQUANT","BELEG ERHALTEN — PRÜFUNG":"REÇU DÉPOSÉ — CONTRÔLE","ABGESCHLOSSEN":"CLÔTURÉ",
"Anfrage(n) warten auf Freigabe — Reiter „Anfragen“.":"demande(s) en attente de validation — onglet « Demandes ».","Nichts in dieser Stufe.":"Rien à cette étape.",
"MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG":"COMPTES COLLABORATEURS — SOLDES & COMPENSATION","Aufrechnung freigeschaltet":"Compensation activée","Aufrechnung gestoppt":"Compensation arrêtée",
"Keine Bewegungen.":"Aucune écriture.","Noch keine Konten oder Bewegungen.":"Pas encore de comptes ni d'écritures.",
"Negativer Saldo = offene Tankbeleg-Differenzen. Freigeschaltete Aufrechnung zieht den Saldo automatisch von der NÄCHSTEN Freigabe ab — pro Mitarbeiter steuerbar.":"Solde négatif = différences de reçus ouvertes. La compensation activée déduit automatiquement le solde de la PROCHAINE validation — réglable par collaborateur.",
"geprüft":"contrôlé","Eingabe/Korrektur des Prüfers":"Saisie/correction du contrôleur","Jahr":"Année",
"BERICHT — BAUSTELLEN vs BESONDERHEITEN":"RAPPORT — CHANTIERS vs CAS PARTICULIERS","Baustellen (mit Schicht)":"Chantiers (avec mission)","Besonderheiten":"Cas particuliers",
"Freigegeben gesamt":"Total validé","noch ohne Freigabe":"encore sans validation","Summe":"Somme",
"Abgelehnte Anfragen kosten nichts und fließen nicht ein. „Vorschlag“ = Summe der berechneten Schätzungen, „Freigegeben“ = Summe der von dir fixierten Beträge — auf den Cent.":"Les demandes refusées ne coûtent rien et ne sont pas comptées. « Proposition » = somme des estimations calculées, « Validé » = somme des montants que tu as fixés — au centime près.",
"Nur Lesen — der Wochenplan wird von der Einsatzplanung gepflegt. Deine Spalte: „mit Auto“ 🚗 (im Kasten-Detail änderbar).":"Lecture seule — le plan hebdomadaire est géré par la planification. Ta colonne : « avec voiture » 🚗 (modifiable dans le détail de la case).",

"PLAN DER WOCHE (LESEN) — NUR MITARBEITER MIT AUTO":"PLAN DE LA SEMAINE (LECTURE) — UNIQUEMENT LES COLLABORATEURS AVEC VOITURE",
"ohne Anfrage":"sans demande","freigegeben":"validé","Beleg fehlt":"Reçu manquant","Beleg da":"Reçu déposé",
"Anfrage eingereicht":"Demande soumise","Anfrage abgelehnt":"Demande refusée",
"Einsätze mit Auto":"missions avec voiture","mit freigegebener Anfrage":"avec demande validée","Beleg(e) fehlen":"reçu(s) manquant(s)",
"Keine Auto-Einsätze in diesem Zeitraum.":"Aucune mission avec voiture sur cette période.",
"Nur die Mitarbeiter mit Auto — nicht der ganze Plan. Jede freigegebene Anfrage braucht ihren Tankbeleg; fehlende Belege stehen rot markiert.":"Uniquement les collaborateurs avec voiture — pas tout le plan. Chaque demande validée exige son reçu de carburant ; les reçus manquants sont marqués en rouge.",
"Verbrauch Bus l/100 km":"Consommation bus l/100 km","aus Anfrage":"issu de la demande","Umweg(e)":"détour(s)",
"BESONDERE FAHRTEN (OHNE SCHICHT) — FREIGEGEBEN":"TRAJETS PARTICULIERS (SANS MISSION) — VALIDÉS","Route":"Itinéraire","Summe Besondere Fahrten":"Somme trajets particuliers",
"Keine Fahrten in diesem Zeitraum.":"Aucun trajet sur cette période.",
"Klicken: Fahrten mit Start, Umwegen und Ziel anzeigen":"Cliquer : afficher les trajets avec départ, détours et arrivée",
"FAHRTEN IM ZEITRAUM":"TRAJETS DE LA PÉRIODE",
"Die Zahlen sind DYNAMISCH: jede genehmigte Anfrage — mit ihren Umwegen, ihrem Start- und Endpunkt — verändert den jeweiligen Volet (Baustellen oder Besonderheiten). Zeile anklicken zeigt die echten Routen.":"Les chiffres sont DYNAMIQUES : chaque demande validée — avec ses détours, son point de départ et d'arrivée — modifie le volet correspondant (chantiers ou cas particuliers). Cliquer sur une ligne montre les itinéraires réels."
,
"Fuhrpark":"Parc auto","FUHRPARK — FAHRZEUGE":"PARC AUTO — VÉHICULES",
"Fahrzeug hinzufügen":"Ajouter un véhicule","Fahrzeug bearbeiten":"Modifier le véhicule",
"Kennzeichen":"Immatriculation","Bezeichnung (z. B. VW Caddy)":"Désignation (ex. VW Caddy)","Fahrzeugtyp":"Type de véhicule",
"Eigener Verbrauch l/100 km (leer = Einstellung/Standard)":"Consommation propre l/100 km (vide = réglage/standard)",
"TÜV bis":"CT jusqu'au","Notiz (optional)":"Note (optionnel)",
"verfügbar":"disponible","unterwegs":"en route","Werkstatt":"Atelier","stillgelegt":"retiré",
"niemand zugeordnet":"personne d'attribué","Zuordnung ändern":"Changer l'attribution",
"— niemand (Fahrzeug freigeben) —":"— personne (libérer le véhicule) —",
"Historie":"Historique","Keine Zuordnungs-Historie.":"Aucun historique d'attribution.","seit":"depuis",
"EINSTELLUNGEN — VERBRAUCH (AUTO & BUS)":"RÉGLAGES — CONSOMMATION (VOITURE & BUS)",
"Auto l/100 km":"Voiture l/100 km","Bus l/100 km":"Bus l/100 km","Einstellung":"Réglage",
"Leer = Standard (Auto 8 · Bus 12). Ein eigener Wert am Fahrzeug hat immer Vorrang.":"Vide = standard (voiture 8 · bus 12). Une valeur propre au véhicule a toujours priorité.",
"Einstellungen gespeichert":"Réglages enregistrés","Fahrzeug gespeichert":"Véhicule enregistré","Zuordnung gespeichert":"Attribution enregistrée",
"Noch keine Fahrzeuge — lege das erste an.":"Pas encore de véhicules — crée le premier.",
"TÜV-Ampel: grün > 30 Tage · orange ≤ 30 · rot ≤ 7 oder abgelaufen.":"Feu CT : vert > 30 jours · orange ≤ 30 · rouge ≤ 7 ou expiré.",
"Die Zuordnung ist historisiert — jeder Wechsel schließt die alte Periode und öffnet eine neue.":"L'attribution est historisée — chaque changement clôt l'ancienne période et en ouvre une nouvelle.",
"Kennzeichen ist Pflicht":"L'immatriculation est obligatoire","Verbrauch muss größer 0 sein":"La consommation doit être supérieure à 0",
"Kennzeichen bereits vergeben":"Immatriculation déjà attribuée","Unbekannter Status":"Statut inconnu","Fahrzeug nicht gefunden":"Véhicule introuvable",
"Angefordert":"Demandé","Eingereicht":"Envoyé","Akzeptiert":"Accepté",
"Leistungsnachweis(e) abgelehnt — bitte korrigieren":"Attestation(s) refusée(s) — merci de corriger",
"Leistungsnachweis(e) angefordert — bitte hochladen":"Attestation(s) demandée(s) — merci de téléverser",
"Leistungsnachweis hochgeladen — danke!":"Attestation téléversée — merci !",
"Bereits geprüft — kann nicht entfernt werden":"Déjà vérifiée — impossible de supprimer",
"Upload entfernt":"Téléversement supprimé",
"offene Nachweise — bitte hochladen bzw. korrigieren":"attestations en attente — à téléverser ou corriger",
"Alles erledigt — keine offenen Leistungsnachweise.":"Tout est fait — aucune attestation en attente.",
"Für dich als Sakra sind aktuell keine Schichten mit Leistungsnachweis geplant.":"En tant que Sakra, aucune vacation avec attestation n'est planifiée pour l'instant.",
"Nachweis ansehen":"Voir l'attestation","Leistungsnachweis hochladen":"Téléverser l'attestation",
"Korrigieren & neu hochladen":"Corriger & téléverser à nouveau",
"Wird vom LN-Management geprüft":"En cours de vérification par le LN-Management",
"neu hochladen":"téléverser à nouveau","Wird hochgeladen …":"Téléversement en cours …",
"Akzeptiert — LN auf der Baustelle gesetzt":"Accepté — LN coché sur le chantier",
"Zu jeder Schicht, in der du Sakra bist, wird dein Leistungsnachweis angefordert. Lade ein Foto oder PDF hoch; das LN-Management prüft und hakt den LN auf der Baustelle ab.":"Pour chaque vacation où tu es Sakra, ton attestation de prestation est demandée. Téléverse une photo ou un PDF ; le LN-Management vérifie et coche le LN sur le chantier."
};
I18N.en={"Treffpunkt übernehmen":"Use meeting point","Treffpunkt der Baustelle":"Site meeting point","Mehrere Treffpunkte — bitte wählen":"Several meeting points — please choose","Doppelter Tankbeleg":"Duplicate fuel receipt","Möglicher Doppelbeleg":"Possible duplicate","Doppel":"Duplicate","Zu prüfen":"To check","Unterkunft suchen":"Find accommodation","Unterkunft freigegeben":"Accommodation approved","Nächte":"nights","Nachfassen: Anfrage wartet auf Antwort":"Follow-up: request is awaiting an answer","Das Qualitätsmanagement erinnert an diese offene Anfrage.":"Quality management is following up on this open request.","Seit 48 Werkstunden ohne Antwort":"No answer for 48 working hours","Seit 96 Werkstunden ohne Antwort":"No answer for 96 working hours",
"ohne Status":"no status",
"Eigener Status":"Own status",
"Hinzufügen":"Add",
"Dieses Material steht mit seiner Menge, aber ohne Statuswort":"This material appears with its quantity, but without a status word",
"Adressen":"Addresses","BAUSTELLEN-ADRESSEN":"SITE ADDRESSES","Adressen erfasst":"addresses entered",
"Vollständige Adresse je Baustelle (Straße, PLZ, Ort) → genauere km-Schätzung. Gilt für ALLE Wochen, auch künftige.":"Full address per site (street, ZIP, city) → more accurate km estimate. Applies to ALL weeks, including future ones.",
"Vollständige Adresse (Straße Nr., PLZ Ort)":"Full address (street no., ZIP city)",
"Genutzt für die km-Berechnung (Wohnort Mitarbeiter → Baustelle, Hin & Rück). Je genauer die Adresse, desto genauer der Kraftstoff. Eine für eine Woche gesetzte Kasten-Adresse hat Vorrang.":"Used for the km calculation (employee home → site, round trip). The more precise the address, the more accurate the fuel. An address set in a week cell takes priority.",
"Noch keine Baustellen — zuerst einen Einsatzplan importieren.":"No sites yet — import a deployment plan first.",
"Importierte Dateien":"Imported files","insgesamt":"in total",
"Noch kein Einsatzplan geladen — importiere deine Excel-Datei, um zu starten.":"No deployment plan loaded — import your Excel file to get started.",

"Zugang gelöscht":"Access deleted",
"Diesen Zugang endgültig löschen? Die Person kann sich danach nicht mehr anmelden.":"Permanently delete this access? The person will no longer be able to sign in.",
"Login-Zugang dieser Person löschen? Der Mitarbeiter bleibt in der Liste, kann sich aber nicht mehr anmelden.":"Delete this person's login access? The employee stays in the list but can no longer sign in.",

"JOSAN FOLGEN":"FOLLOW JOSAN",
"Bleib mit Josan-Bahnbetrieb in Verbindung — Neuigkeiten, Einblicke und mehr.":"Stay in touch with Josan-Bahnbetrieb — news, insights and more.",
"JOSAN — SOZIALE MEDIEN":"JOSAN — SOCIAL MEDIA",
"Links zu Facebook, Instagram & TikTok. Erscheinen im Profil jedes Mitarbeiters unter „Josan folgen“ — leer lassen = ausgeblendet.":"Links to Facebook, Instagram & TikTok. Shown in every employee's profile under \"Follow Josan\" — leave empty = hidden.",

"+49 …":"+49 …",
"ab":"from",
"abgelaufen":"expired",
"Aktivieren":"Activate",
"Alle empfangenen Dateien (Krankmeldungen, Leistungsnachweise, Lohn) auf einmal löschen, oder den lokalen App-Cache leeren. Plan, Namen und Status in der Datenbank bleiben immer erhalten.":"Delete all received files (sick notes, proof-of-work sheets, pay) at once, or clear the local app cache. Plan, names and status in the database are always kept.",
"Alle empfangenen Uploads löschen":"Delete all received uploads",
"Alle nicht angepinnten Beiträge im Team-Feed löschen? Angepinnte Mitteilungen bleiben erhalten.":"Delete all unpinned posts in the Team-Feed? Pinned messages are kept.",
"Alle Upload-Dateien gelöscht":"All upload files deleted",
"Alle Wochen, in denen der Mitarbeiter gearbeitet hat.":"All weeks in which the employee worked.",
"Alles beginnt bei der Baustelle — je Baustelle laufen ⬇ Einnahmen und ⬆ Ausgaben (Stundenlohn der Beteiligten inkl. Zuschläge · Kraftstoff der Baustelle · Pauschalen · reale Ausgaben) parallel; Tag für Tag entsteht daraus Gewinn oder Verlust. Erlös zuordnen: AUTOMATISCH — Rechnungs-Nr. am Kasten (aus der Excel gelesen oder hier eingetragen) holt die Beträge aus der stillen Rechnungsausgang-Datenbank. Oder MANUELL — Nr. + Betrag für den Einsatzzeitraum. Verteilung pro-rata der Netto-Stunden je Tag; was eine Baustelle verbraucht, wird für die anderen abgezogen.":"Everything starts at the site — per Chantier ⬇ revenue and ⬆ expenses (hourly wages of those involved incl. bonuses · fuel of the Chantier · flat rates · actual expenses) run in parallel; day by day this produces profit or loss. Assign revenue: AUTOMATIC — invoice no. on the box (read from the Excel or entered here) pulls the amounts from the silent invoice-register database. Or MANUAL — no. + amount for the deployment period. Distribution pro-rata to the net hours per day; what one Chantier uses up is deducted from the others.",
"An":"On",
"An das Team gesendet":"Sent to the team",
"An das Team senden":"Send to the team",
"Angepinnte Mitteilungen":"Pinned messages",
"Anpinnen":"Pin",
"Antippen zum Wechseln: frei → ✚ möchte gern arbeiten → ✕ nicht verfügbar. Die Disposition sieht das live bei der Planung.":"Tap to switch: free → ✚ would like to work → ✕ not available. Dispatch sees this live during planning.",
"Antwort schreiben …":"Write a reply …",
"Antworten":"Reply",
"App-Cache leeren & neu laden":"Clear app cache & reload",
"App-Cache leeren und neu laden? Deine Daten in der Datenbank bleiben erhalten.":"Clear app cache and reload? Your data in the database is kept.",
"Ausbildung, PSA/Kleidung, Verpflegung, Fahrzeug (Leasing/Versicherung/Steuer), … als Pauschale. Umlage automatisch auf die Einsätze. Reale Ausgaben derselben Kategorie zählen NICHT doppelt — sie laufen in den Deckungs-Vergleich unten.":"Training, PPE/clothing, meals, vehicle (leasing/insurance/tax), … as a flat rate. Automatically apportioned across the shifts. Actual expenses in the same category are NOT counted twice — they feed into the coverage comparison below.",
"Automatisch formuliert aus den Zahlen — kopieren, drucken oder an die Chefin senden.":"Automatically worded from the figures — copy, print or send to management.",
"Automatisch geprüft: Plan gesendet · von allen bestätigt · LN & RE vollständig. Manuell: abgerechnet.":"Checked automatically: plan sent · confirmed by all · LN & RE complete. Manually: billed.",
"Baustellen-Tage ohne LO-Haken: hier prüfen und direkt freigeben — Kernaufgabe der Lohnbuchhaltung.":"Site days without an LO flag: check here and release directly — core task of payroll accounting.",
"bearbeitet":"edited",
"Beitrag wirklich löschen?":"Really delete this post?",
"Bezeichnung (z. B. Sehtest G25, ärztliches Attest …)":"Title (e.g. eye test G25, medical certificate …)",
"Datei (optional)":"File (optional)",
"Deaktivieren":"Deactivate",
"Deine Infos sehen deine Kolleginnen und Kollegen der Disposition im Showroom und in Nachrichten. Die Rolle wird von Administrator/Geschäftsführung vergeben.":"Your info is visible to your dispatch colleagues in the Showroom and in messages. The role is assigned by the administrator/management.",
"DEMO-MODUS":"DEMO MODE",
"Demo-Modus beenden":"End demo mode",
"Demo-Modus starten":"Start demo mode",
"Demo-Modus starten? Die App zeigt Beispiel-Daten. Deine echten Daten bleiben unberührt.":"Start demo mode? The app shows sample data. Your real data stays untouched.",
"Der Browser-Speicher ist begrenzt. „Freigeben“ löscht nur die Dateien — Status, Namen und Nachweise (wer/wann/geprüft) bleiben dauerhaft erhalten.":"Browser storage is limited. “Release” deletes only the files — status, names and proofs (who/when/checked) are kept permanently.",
"Die eigene Rolle kann nicht geändert werden":"You can't change your own role",
"Diese Nachricht löschen?":"Delete this message?",
"DISPOSITION-ZUGÄNGE — TEAM-ROLLEN":"DISPATCH ACCESS — TEAM ROLES",
"du":"you",
"Du":"You",
"Eigene Nachrichten kannst du 30 Minuten lang bearbeiten oder löschen.":"You can edit or delete your own messages for 30 minutes.",
"Eine Angabe pro Zeile. Links: Kleidung & Ausrüstung (PSA) · Rechts: Sicherheits-Hinweise. Leer lassen = Standardliste. Erscheint beim Mitarbeiter im Plan, in der Nächste-Schicht-Karte und im Kalender-Wecker — je nach Funktion.":"One entry per line. Left: clothing & equipment (PPE) · Right: safety notes. Leave empty = default list. Appears for the employee in the plan, in the next-shift card and in the calendar alarm — depending on role.",
"Einladen":"Invite",
"Einladung gesendet":"Invitation sent",
"Empfänger":"Recipient",
"Empfänger wählen":"Choose recipient",
"entfernen":"remove",
"Feed leeren":"Clear feed",
"Foto":"Photo",
"Ganzes Team":"Whole team",
"Geleistete Netto-Stunden (ohne Pausen) je geladener Woche — erkennbar, ob Auslastung wächst oder fällt.":"Net hours worked (excluding breaks) per loaded week — shows whether utilisation is rising or falling.",
"Gespeichert":"Saved",
"Grundlage des Feiertagszuschlags — Datum ergänzen oder entfernen (Format JJJJ-MM-TT).":"Basis of the holiday bonus — add or remove a date (format YYYY-MM-DD).",
"Guten Abend":"Good evening",
"Guten Morgen":"Good morning",
"Guten Tag":"Good afternoon",
"Hallo":"Hello",
"Im Demo-Modus deaktiviert":"Disabled in demo mode",
"Je Baustelle: Haken setzen (z. B. per WhatsApp erhalten) oder direkt den Sakra der Schicht anschreiben.":"Per site: set a flag (e.g. received via WhatsApp) or message the shift's Sakra directly.",
"Jede Markierung = eine geladene Woche. Grün = eingegangene Einnahmen (bezahlt), Gold = Gewinn der Woche. Werte an der Achse in €; Punkt antippen zeigt den genauen Betrag.":"Each marker = one loaded week. Green = revenue received (paid), gold = profit of the week. Values on the axis in €; tap a point to show the exact amount.",
"Jede Regel: Prozentsatz aufs Grundgehalt der Funktion, minutengenau. Nacht = Zeitfenster (auch über Mitternacht, Beginn/Ende frei) · Wochentag(e) = z. B. Sonntag, optional mit Zeitfenster · Feiertage = Datumsliste unten · Regeln addieren sich (Nacht + Sonntag möglich). Ausfall (bezahlt) = Grundlohn ohne Zuschläge.":"Each rule: percentage of the role's base pay, to the minute. Night = time window (also past midnight, start/end free) · Weekday(s) = e.g. Sunday, optionally with a time window · Holidays = date list below · Rules add up (night + Sunday possible). Cancelled (paid) = base wage without bonuses.",
"Kalendermonat · Grundlohn = Netto-Stunden × Stundenlohn je Funktion · Zuschläge nach den Regeln (Tab oben). Storniert & Ausfall (unbezahlt/offen) zählen nicht · Ausfall (bezahlt) = Grundlohn ohne Zuschläge. Zeile anklicken = alle Einsätze.":"Calendar month · base wage = net hours × hourly wage per role · bonuses per the rules (tab above). Cancelled & cancelled shift (unpaid/open) don't count · Cancelled (paid) = base wage without bonuses. Click a row = all shifts.",
"Kategorien mit Pauschale zählen nicht doppelt — sie speisen den Deckungs-Vergleich. Monatlich oder einmalig (auch zukünftig = geplant).":"Categories with a flat rate don't count twice — they feed the coverage comparison. Monthly or one-off (also future = planned).",
"Kein Konto":"No account",
"Keine Dateien zum Löschen":"No files to delete",
"Kopie (CC)":"Copy (CC)",
"Kunde je Einsatztag aus dem Wochenplan. Anteil = Abhängigkeit vom Kunden.":"Customer per shift day from the week plan. Share = dependency on the customer.",
"LN-Status gespeichert":"LN status saved",
"löschen":"delete",
"Lösen":"Unpin",
"Material, dessen letzter Stand älter als 7 Tage ist und noch „auf Baustelle“ oder „bei Mitarbeiter“ steht — nie zurückgebucht.":"Items whose last status is older than 7 days and still marked “on site” or “with employee” — never booked back.",
"Mein Zugang":"My access",
"Mindestens 6 Zeichen. Ändert dein Login-Passwort.":"At least 6 characters. Changes your login password.",
"Mit Ablaufdatum hinterlegen — die Disposition wird 30 Tage vor Ablauf automatisch gewarnt.":"Store with an expiry date — dispatch is warned automatically 30 days before expiry.",
"Mitarbeiter-Ansicht":"Employee view",
"Nachricht an das ganze Team …":"Message to the whole team …",
"Nachricht eingeben":"Enter a message",
"Nachrichten, bei denen du Empfänger, in Kopie oder Absender bist.":"Messages where you are the recipient, in copy or the sender.",
"NACHWEISE & ZERTIFIKATE JE MITARBEITER":"PROOFS & CERTIFICATES PER EMPLOYEE",
"neu":"new",
"NEUE NACHRICHT":"NEW MESSAGE",
"Neuer Mitarbeiter (Einrichtung)":"New employee (setup)",
"Neues Passwort":"New password",
"noch":"still",
"Öffentlicher Austausch der ganzen Disposition — alle Zugänge sehen alles.":"Public exchange for all of dispatch — all accounts see everything.",
"ohne Ablauf":"no expiry",
"Optional …":"Optional …",
"Passwort ändern":"Change password",
"Passwort anzeigen":"Show password",
"Passwort geändert":"Password changed",
"Passwort speichern":"Save password",
"Passwort: mindestens 6 Zeichen":"Password: at least 6 characters",
"Passwörter stimmen nicht überein":"Passwords don't match",
"Pause":"Break",
"PAUSENREGEL — FREI WÄHLBAR":"BREAK RULE — FREELY SELECTABLE",
"PDF oder Foto (max. ~2,5 MB). Der Mitarbeiter sieht sie sofort in seinem Profil.":"PDF or photo (max. ~2.5 MB). The employee sees it immediately in their profile.",
"Personen":"People",
"Privat":"Private",
"Privat auswählen":"Select private",
"Privat senden":"Send private",
"Private Nachricht …":"Private message …",
"Private Nachricht gesendet":"Private message sent",
"PRIVATE NACHRICHTEN":"PRIVATE MESSAGES",
"Profilfoto entfernt":"Profile photo removed",
"RECHNUNGSAUSGANG — STILLE DATENBANK":"INVOICE REGISTER — SILENT DATABASE",
"Rolle geändert":"Role changed",
"Rolle zuweisen":"Assign role",
"Schöne Nacht":"Good night",
"Schreib dem ganzen Team (öffentlicher Showroom) oder privat an bestimmte Personen und/oder Funktionen — mit optionaler Kopie.":"Write to the whole team (public Showroom) or privately to specific people and/or roles — with an optional copy.",
"Sehtest, Tauglichkeit, ärztliche Atteste / Krankenhaus-Zertifikate, Schulungen … Mit Ablaufdatum pflegen — 30 Tage vor Ablauf warnt das Cockpit automatisch. Der Mitarbeiter sieht seine Nachweise im Profil.":"Eye test, fitness, medical certificates / hospital certificates, training … Maintain with an expiry date — 30 days before expiry the cockpit warns automatically. The employee sees their proofs in the profile.",
"Standard":"Default",
"Startadresse":"Start address",
"Startpunkt/Adresse und Telefon kannst du selbst pflegen — die Änderung landet sofort in den Stammdaten der Disposition (auch Basis der Kraftstoff-Berechnung).":"You can maintain your start point/address and phone yourself — the change goes straight into dispatch's master data (also the basis of the fuel calculation).",
"Status gesetzt: fehlt":"Status set: missing",
"Std. = Standardsatz. Leere Funktions-Felder nutzen den Standardsatz. Grundlage der Verdienst-Schätzung in Monat/Statistik und beim Mitarbeiter.":"Std. = standard rate. Empty role fields use the standard rate. Basis of the earnings estimate in month/statistics and for the employee.",
"Stufe entfernen":"Remove tier",
"Stufe hinzufügen":"Add tier",
"TEAM & ROLLEN":"TEAM & ROLES",
"Team-Feed":"Team-Feed",
"TEAM-FEED":"TEAM-FEED",
"Umgezogen: Team-Rollen einladen, zuweisen und verwalten jetzt gebündelt im Bereich Mein Konto.":"Moved: inviting, assigning and managing team roles is now bundled in the My account area.",
"Upload durch den Sakra der Schicht (ohne Sakra: das ganze Team). „Geprüft“ setzt automatisch den LN-Haken des Tages. Dateiname beim Download: LN_Baustelle_Datum.":"Upload by the shift's Sakra (no Sakra: the whole team). “Checked” automatically sets the day's LN flag. File name on download: LN_Site_Date.",
"verbergen":"hide",
"Vor- und Nachname":"First and last name",
"WARTUNG · CACHE & UPLOADS":"MAINTENANCE · CACHE & UPLOADS",
"Was würde eine Schicht bringen? Datum + Zeiten wählen — Nacht-, Sonntags- & Feiertagsregeln kommen live aus den Firmeneinstellungen.":"What would a shift bring in? Pick date + times — night, Sunday & holiday rules come live from the company settings.",
"Was wurde wann, wo, in welchem Zustand bearbeitet — Woche für Woche (neueste zuerst).":"What was handled when, where, in what condition — week by week (newest first).",
"Wiederholen":"Repeat",
"Zeigt Beispiel-Daten zum Vorführen & Testen. Änderungen im Demo-Modus werden NICHT gespeichert und berühren die echten Daten nicht — nur Administrator & Geschäftsführung.":"Shows sample data for demoing & testing. Changes in demo mode are NOT saved and don't touch the real data — only administrator & management.",
"Zugänge der Disposition: neue Rolle per E-Mail einladen, die Rolle eines bestehenden Zugangs ändern, Passwort zurücksetzen oder Zugang deaktivieren. Zugang nur auf Einladung — niemand kann sich selbst registrieren.":"Dispatch accounts: invite a new role by email, change the role of an existing account, reset a password or deactivate an account. Access by invitation only — nobody can register themselves.",
"Zurück zur Liste":"Back to the list",

"+ Ausgabe":"+ Expense","+ Feiertag":"+ Holiday","Abw. bez.":"Paid abs.","Bezahlte Abwesenheiten (Urlaub, Krank, UP, Feiertag) zählen im Brutto — nackter Grundlohn, ohne Zuschläge.":"Paid absences (vacation, sick, UP, public holiday) count in gross pay — at the bare base rate, without bonuses.","+ Pauschale":"+ Flat rate","+ Rechnung":"+ Invoice","+ Woche":"+ Week","+ Mitarbeiter":"+ Employee",
"0 = aus":"0 = off","4-stellig":"4 digits","A-Nr.":"A-no.","A-Nummer":"A-number","A-Nummer/Baustelle & Betrag angeben":"Enter A-number/site & amount",
"ABGELEGTE ABRECHNUNGEN":"ARCHIVED PAYSLIPS","ABWEICHUNGS-RADAR":"DEVIATION RADAR","ALLE EINSÄTZE PRO TAG (ABGERECHNET ALS)":"ALL SHIFTS PER DAY (BILLED AS)",
"ALLE OFFENEN FORDERUNGEN":"ALL OPEN RECEIVABLES","AU-Dateien":"Sick notes (AU)","AU-Dateien freigegeben":"AU files released",
"AUFSCHLÜSSELUNG NACH FUNKTION":"BREAKDOWN BY ROLE","AUSGABEN (real)":"EXPENSES (actual)","AUTO · KRAFTSTOFF":"VEHICLE · FUEL",
"Abgelehnt":"Rejected","Abgelehnt — Uploader informiert":"Rejected — uploader notified","Abger.: wie gemeldet":"Billed: as reported","Ablaufdatum":"Expiry date",
"Ablehnen":"Reject","Abmelden":"Sign out","Absage gemeldet — die Einsatzleitung plant um":"Cancellation reported — operations is replanning",
"Administrator":"Administrator","Aktiv":"Active","Aktive Mitarbeiter":"Active employees","Alle":"All","Alles Gute zum Geburtstag":"Happy birthday",
"Allgemein":"General","An diesem Tag war niemand auf der Baustelle":"Nobody was on site that day","Angemeldete Rolle":"Signed-in role","Anmelden":"Sign in",
"Ans Schwarze Brett gepinnt":"Pinned to notice board","Anträge":"Requests","Anzahl offen":"Open count",
"App-Datei mit eingebetteten Daten erzeugt — an die Mitarbeiter weitergeben":"App file with embedded data created — share with employees",
"Art":"Type","Ausg./Pausch.":"Exp./Flat","Ausgabe erfasst":"Expense saved","Ausgaben + Pauschalen":"Expenses + flat rates","Auto-Einsätze":"Vehicle shifts",
"BESTAND — LETZTER BEKANNTER ZUSTAND JE MATERIAL":"STOCK — LAST KNOWN STATE PER ITEM","Baustelle":"Site","Baustelle (optional)":"Site (optional)",
"Baustelle zuordnen …":"Assign to site …","Baustellen":"Sites","Baustellen in der Periode":"Sites in period",
"Baustellen-Adresse / Ort (für km- & Kraftstoffberechnung) …":"Site address / place (for km & fuel calc) …","Baustellen-Name …":"Site name …",
"Baustellen-Tage":"Site days","Belegt (Dateien gesamt)":"Used (total files)","Bericht":"Report","Bericht kopiert":"Report copied",
"Besondere Anforderungen (z. B. Sehtest · Zufahrt Tor 3) …":"Special requirements (e.g. eye test · gate 3 access) …","Bestätigen":"Confirm",
"Bestätigung kam per WhatsApp / Telefon? Hier manuell setzen.":"Confirmation via WhatsApp / phone? Set it manually here.",
"Betrag angeben":"Enter amount","Betrag €":"Amount €","Betrag € (netto)":"Amount € (net)","Betrag € netto":"Amount € net",
"Bezeichnung (z. B. Sehtest G25)":"Title (e.g. eye test G25)","Bezeichnung angeben":"Enter a title","Bis":"To","Bitte Betrag angeben.":"Please enter an amount.",
"Bitte Datei wählen (PDF oder Foto)":"Choose a file (PDF or photo)","Bitte Datum wählen.":"Please pick a date.","Bitte Schicht wählen.":"Please pick a shift.",
"Browser-Erinnerung aktiv":"Browser reminder active","Brutto €":"Gross €","CSV exportiert":"CSV exported","Chat":"Chat","Cockpit":"Cockpit","Controlling":"Controlling",
"DOPPELSCHICHTEN (GEMELDET ALS)":"DOUBLE SHIFTS (REPORTED AS)","Damit das Team dir gratulieren kann — und für die Personalakte.":"So the team can congratulate you — and for your personnel file.",
"Datei nicht gefunden":"File not found","Datei nicht gefunden (evtl. freigegeben)":"File not found (maybe released)","Datum · Baustelle":"Date · site",
"Dein Geburtstag":"Your birthday","Deine Sprache":"Your language","Demo geladen":"Demo loaded","Demo laden":"Load demo","Diese Woche keine Einsätze":"No shifts this week",
"Disposition":"Dispatch","Disposition öffnen":"Open dispatch","Doppel (Gemeldet)":"Double (reported)","Duplizieren":"Duplicate","Daten":"Data",
"ERLÖS JE BAUSTELLE":"REVENUE PER SITE","ERWARTETE ZAHLUNGSEINGÄNGE JE WOCHE (nach Fälligkeit)":"EXPECTED PAYMENTS PER WEEK (by due date)",
"EXCEL · EXPORT / IMPORT · APP-WEITERGABE":"EXCEL · EXPORT / IMPORT · APP SHARING","Eigene PIN wählen (optional, 4–8 Ziffern)":"Choose your PIN (optional, 4–8 digits)",
"Eingegangen":"Received","Einnahmen":"Revenue","Einsatzleitung":"Operations management","Einsatzzeitraum bis (optional)":"Deployment period to (optional)",
"Einsatzzeitraum von (optional)":"Deployment period from (optional)","Einsätze":"Shifts","Einsätze heute":"Shifts today","Erfolgreich":"Successful",
"Erlös der Periode":"Period revenue","Erst Wochen berechnen":"Compute weeks first","Erst berechnen — keine Daten":"Compute first — no data",
"Erst unten den Text eingeben":"Type the text below first","Erst unten den Text eingeben — er geht an ALLE Mitarbeiter":"Type the text below first — it goes to ALL employees",
"Excel bleibt verbunden — Import & Export in beide Richtungen.":"Excel stays connected — import & export both ways.","Excel exportiert":"Excel exported",
"Excel importieren":"Import Excel","ersetzt":"replaced","Excel importiert":"Excel imported","FEIERTAGE":"HOLIDAYS","FUNKTIONEN":"ROLES","Fahrzeug":"Vehicle","Foto konnte nicht verarbeitet werden":"Photo could not be processed",
"Foto ändern":"Change photo","Freie Mitarbeiter an diesem Tag (fair sortiert: wenigste Monats-Stunden zuerst)":"Free employees that day (fair sort: fewest monthly hours first)",
"Fuhrpark & Kraftstoff":"Fleet & fuel","Funktion":"Role","Funktionen":"Roles","GESAMT — ALLE GELADENEN WOCHEN":"TOTAL — ALL LOADED WEEKS",
"GEWINN JE WOCHE (Einnahmen − Lohn − Kraftstoff)":"PROFIT PER WEEK (revenue − wages − fuel)","Geburtstag":"Birthday",
"Geburtstag gespeichert — wir denken an dich!":"Birthday saved — we'll remember you!","Geld":"Pay","Genehmigen":"Approve","Genehmigt":"Approved","Gesamt":"Total",
"Gesamt (brutto, geschätzt)":"Total (gross, estimated)","Geschäftsführung":"Management","Geschäftsführung anrufen":"Call management","Gespräch":"Meeting",
"Gewinn":"Profit","Gewinn (operativ)":"Profit (operating)","Grund":"Base","Grundlohn":"Base wage","HEUTE IM EINSATZ":"ON DUTY TODAY","Hell / Dunkel":"Light / Dark",
"Herunterladen":"Download","Herzlichen Glückwunsch zum Geburtstag! Das ganze Josan-Team wünscht dir alles Gute, Gesundheit und einen wunderbaren Tag.":"Happy birthday! The whole Josan team wishes you all the best, good health and a wonderful day.",
"IST-ZEITEN BESTÄTIGEN":"CONFIRM ACTUAL TIMES","In der App genehmigt":"Approved in app","KOMMUNIKATION":"COMMUNICATION","KOSTEN-STRUKTUR JE WOCHE":"COST STRUCTURE PER WEEK",
"KOSTENMODELL — PAUSCHALEN JE FUNKTION":"COST MODEL — FLAT RATES PER ROLE","Kalender geladen":"Calendar loaded","Kein GPS verfügbar":"No GPS available",
"Kein Mitarbeiter gefunden":"No employee found","Kopieren":"Copy","Kopiert":"Copied","Kosten":"Costs","Kosten & Erlöse":"Costs & revenue","Kraftstoff":"Fuel",
"Krankmeldung":"Sick note","Kritisch":"Critical","Kunde":"Customer","LEISTUNGSNACHWEISE":"PROOF-OF-WORK SHEETS (LN)","LN":"LN",
"LN als per WhatsApp erhalten markiert ✓":"LN marked as received via WhatsApp ✓","LN geprüft — LN-Haken gesetzt":"LN checked — LN flag set","LN hochgeladen — Danke!":"LN uploaded — thanks!",
"LN setzen ✓":"Set LN ✓","LN-Dateien":"LN files","LN-Management":"LN management","LN-VERLAUF — ALLE WOCHEN":"LN HISTORY — ALL WEEKS","LO setzen ✓":"Set LO ✓",
"LOHN-FREIGABE (LO) — OFFEN IM":"PAYROLL RELEASE (LO) — OPEN IN","LOHN-GRUNDLAGE":"PAYROLL BASIS","LOHNABRECHNUNG HOCHLADEN":"UPLOAD PAYSLIP",
"Leer lassen = aktuelle PIN behalten.":"Leave empty = keep current PIN.","Leistungsnachweise":"Proof-of-work (LN)","Liter":"Litres","Lohn":"Wages",
"Lohn inkl. Zuschläge":"Wages incl. bonuses","Lohn-CSV exportiert":"Payroll CSV exported","Lohn-Dateien":"Payroll files","Lohn-Dateien freigegeben":"Payroll files released",
"Lohn-Monat":"Payroll month","Lohnabrechnungen":"Payslips","Lohnbuchhaltung":"Payroll accounting","Lohnsumme (brutto, geschätzt)":"Wage total (gross, estimated)",
"Los geht's!":"Let's go!","Löschen":"Delete","MANUELLE RECHNUNG (Fallback)":"MANUAL INVOICE (fallback)","MATERIAL IM EINSATZ":"MATERIAL IN USE",
"MATERIAL-VERLAUF — ALLE WOCHEN":"MATERIAL HISTORY — ALL WEEKS","MEINE DATEN":"MY DATA","MEINE LOHNABRECHNUNGEN":"MY PAYSLIPS",
"MEINE NACHWEISE (SEHTEST, TAUGLICHKEIT …)":"MY CERTIFICATES (EYE TEST, FITNESS …)","MEINE VERFÜGBARKEIT — NÄCHSTE 3 WOCHEN":"MY AVAILABILITY — NEXT 3 WEEKS",
"MITARBEITER":"EMPLOYEES","MITARBEITER DER WOCHE (ABGERECHNET ALS)":"EMPLOYEES OF THE WEEK (BILLED AS)","MONAT FÜR MONAT":"MONTH BY MONTH",
"MONATS-BERICHT AN DIE CHEFIN":"MONTHLY REPORT TO MANAGEMENT","MONATSBERICHT":"MONTHLY REPORT","Marge":"Margin","Material":"Material",
"Material / Baustelle / Standort suchen …":"Search material / site / location …","Materialwirtschaft":"Materials management","Menge":"Qty","Mg.":"Qty",
"Mitarbeiter":"Employees","Mitarbeiter suchen …":"Search employee …","Quelle":"Source","Herkunft des Leistungsnachweises":"Origin of the service record","Mitteilungen":"Messages","Monat":"Month","Monat & Statistik":"Month & statistics",
"NETTO-STUNDEN JE WOCHE":"NET HOURS PER WEEK","Nachweis gespeichert":"Certificate saved","Name":"Name","Name (z. B. Ehepartner, Eltern …)":"Name (e.g. spouse, parents …)",
"Name oder PIN falsch.":"Name or PIN wrong.","Netto h":"Net h","Netto-Stunden":"Net hours","Netto-h":"Net h","Netto-h Woche":"Net h/week","Neue Mitteilungen":"New messages",
"Nichts anzumahnen":"Nothing to chase","Notfall":"Emergency","Notfallkontakt":"Emergency contact","Notfallkontakt gespeichert":"Emergency contact saved","Notiz":"Note",
"OHNE LEISTUNGSNACHWEIS (LN)":"WITHOUT PROOF-OF-WORK (LN)","OHNE LN — DIREKT BEARBEITEN":"WITHOUT LN — EDIT DIRECTLY",
"OHNE RE (RECHNUNGSFREIGABE) — DIREKT BEARBEITEN":"WITHOUT RE (INVOICE RELEASE) — EDIT DIRECTLY","OHNE RECHNUNGSFREIGABE (RE)":"WITHOUT INVOICE RELEASE (RE)",
"Offen":"Open","Offen gesamt":"Total open","Offene Anträge":"Open requests","Offene Forderungen":"Open receivables","PARAMETER":"PARAMETERS","PIN":"PIN",
"PIN geändert":"PIN changed","PIN speichern":"Save PIN","PIN wiederholen":"Repeat PIN","PIN ÄNDERN":"CHANGE PIN","PIN — leer = deaktiviert":"PIN — empty = disabled",
"PIN: 4–8 Ziffern":"PIN: 4–8 digits","PIN: letzte 4 Ziffern der Telefonnummer, sonst 0000 — änderbar im Profil oder durch die Disposition.":"PIN: last 4 digits of the phone number, else 0000 — changeable in the profile or by dispatch.",
"PIN: mindestens 4 Zeichen":"PIN: at least 4 characters","PINs stimmen nicht überein":"PINs don't match","PLAN DER WOCHE (LESEN)":"WEEK PLAN (READ)",
"PLANUNG":"PLANNING","PRO BAUSTELLE":"PER SITE","PRO FUNKTION":"PER ROLE","PRO KUNDE":"PER CUSTOMER","PRO MITARBEITER":"PER EMPLOYEE","PRO TAG":"PER DAY",
"PROFILFOTO":"PROFILE PHOTO","PSA & SICHERHEIT JE FUNKTION":"PPE & SAFETY PER ROLE","PSA vollständig — hiermit bestätigt":"PPE complete — hereby confirmed",
"Pauschale angelegt":"Flat rate created","Plan":"Plan","Plan bestätigt":"Plan confirmed","Planen · Bestätigen · Erinnern · Auswerten.":"Plan · Confirm · Remind · Analyse.",
"Position löschen":"Delete item","Problem":"Issue","Problem gemeldet — Einsatzleitung & Cockpit sind informiert":"Issue reported — operations & cockpit notified",
"Profil":"Profile","Profilfoto gespeichert":"Profile photo saved","RE setzen ✓":"Set RE ✓","RECHNUNGSAUSGANG HOCHLADEN (Quelle der Einnahmen)":"UPLOAD INVOICE REGISTER (revenue source)",
"Rechnungen":"Invoices","Rechnungs-Nr.":"Invoice no.","Rechnungs-Nr. (optional)":"Invoice no. (optional)","Rechnungsdatum":"Invoice date","Resturlaub":"Remaining leave",
"Rolle":"Role","RÜCKGABE-RADAR":"RETURN RADAR","SPEICHER-ÜBERSICHT":"STORAGE OVERVIEW","SPRACHE, GEBURTSTAG & NOTFALLKONTAKT":"LANGUAGE, BIRTHDAY & EMERGENCY CONTACT",
"STATUS":"STATUS","STEUERUNG":"CONTROL","STUNDEN PRO FUNKTION":"HOURS PER ROLE","STUNDENLÖHNE (BRUTTO €/H) — JE MITARBEITER & FUNKTION":"HOURLY WAGES (GROSS €/H) — PER EMPLOYEE & ROLE",
"Sakra / Team":"Sakra / team","Satz":"Rate","Schicht-Tausch":"Shift swap","Schichten":"Shifts","Schichten Woche":"Shifts/week","Schriftgröße":"Font size",
"Schön, dass du da bist. Zwei Minuten — dann ist deine App startklar.":"Great to have you here. Two minutes and your app is ready.",
"Sehen nur Geschäftsführung, Einsatzleitung und Administrator — für den Ernstfall.":"Visible only to management, operations and the administrator — for emergencies.",
"Speicher":"Storage","Speichern":"Save","Sprache / Language":"Language","Sprache gespeichert":"Language saved","Später einrichten — direkt zur App":"Set up later — go to the app",
"Stammdaten":"Master data","Standort":"Location","Standort an die Einsatzleitung gesendet":"Location sent to operations","Standort nicht verfügbar":"Location unavailable",
"Start":"Start","Startpunkt":"Start point","Startpunkt aktualisiert — Stammdaten angepasst ✓":"Start point updated — master data adjusted ✓","Status":"Status","Std.":"h",
"Straße Nr., PLZ Ort":"Street no., ZIP city","Stundenlöhne":"Hourly wages","TOP BAUSTELLEN":"TOP SITES","TREND":"TREND","Tag":"Day","Tag · Datum":"Day · date","Tage":"days",
"Telefon":"Phone","Telefon aktualisiert — Stammdaten angepasst ✓":"Phone updated — master data adjusted ✓","URLAUB & STUNDENKONTO":"LEAVE & HOURS ACCOUNT",
"Uhrzeit · Netto":"Time · net","Unbestätigt":"Unconfirmed","Urlaub":"Leave","Urlaubsanspruch":"Leave entitlement","VERBRAUCHS-VERLAUF — WOCHE FÜR WOCHE":"FUEL USE — WEEK BY WEEK",
"VERWALTUNG":"ADMINISTRATION","VORAUSSICHTLICHER VERDIENST · BRUTTO":"EXPECTED EARNINGS · GROSS","Verdienst (brutto, geschätzt)":"Earnings (gross, estimated)",
"Verdienst €":"Earnings €","Von":"From","Vorschuss":"Advance","WARNUNGEN & KONFLIKTE":"WARNINGS & CONFLICTS","WAS KOSTEN DIE STATUS?":"WHAT DO THE STATUSES COST?",
"WOCHEN-ABSCHLUSS":"WEEK CLOSING","WOCHEN-VERLAUF":"WEEKLY HISTORY","WOCHENÜBERSICHT":"WEEK OVERVIEW","Warnungen":"Warnings","Weiter":"Next","Wert €":"Value €",
"WhatsApp":"WhatsApp","WhatsApp-Bericht an die Chefin":"WhatsApp report to management","Willkommen":"Welcome","Willkommen an Bord! Profil eingerichtet ✓":"Welcome aboard! Profile set up ✓",
"Woche":"Week","Woche angelegt":"Week created","Woche existiert schon":"Week already exists","Wochen":"Weeks","Wochen-Übersicht":"Weeks overview","Wochenbilanz":"Week balance",
"Wochenplan":"Week plan","Wochenplan bestätigen":"Confirm week plan","ZAHLUNGSVERHALTEN JE KUNDE":"PAYMENT BEHAVIOUR PER CUSTOMER","ZUGRIFF & ROLLEN — PIN JE ROLLE":"ACCESS & ROLES — PIN PER ROLE",
"ZUSCHLAG-RECHNER":"BONUS CALCULATOR","ZUSCHLAG-REGELN — BEGINN, ENDE, PROZENT: ALLES EINSTELLBAR":"BONUS RULES — START, END, PERCENT: ALL CONFIGURABLE",
"Zeiten erfassen":"Enter times","Zeiten im Format HH:MM":"Times in HH:MM format","Zeitraum bis":"Period to","Zeitraum von":"Period from","Ziel":"Target",
"Zielwoche existiert bereits":"Target week already exists","Zuerst Rolle wählen, dann PIN. Master-Standard: 2026. Rollen-PINs vergibt Master/Chefin unter Stammdaten → ZUGRIFF (leeres Feld = Rolle deaktiviert).":"Pick the role first, then the PIN. Master default: 2026. Role PINs are set by master/management under Master data → ACCESS (empty field = role disabled).",
"Zurück":"Back","Zuschläge":"Bonuses","abbrechen":"cancel","abgelehnt":"rejected","abgerechnet":"billed","alle Funktionen":"all roles","alle Status":"all statuses",
"ansehen":"view","bearbeiten":"edit","bis":"to","davon Zuschläge (Nacht / Sonntag / Feiertag …)":"of which bonuses (night / Sunday / holiday …)","digital erfasst ✓":"recorded digitally ✓",
"eingereicht":"submitted","erst Daten laden":"load data first","frei":"free","gelesen & verstanden ✓":"read & understood ✓","genehmigt":"approved","hochladen":"upload",
"km H+R":"km out+back","max. überfällig (Tage)":"max overdue (days)","mit Erlös":"with revenue","netto":"net","neue PIN":"new PIN","noch nicht fällig":"not yet due",
"noch ohne Erlös":"still without revenue","offen €":"open €","ohne LN":"without LN","schließen":"close","speichern":"save","von":"from","z. B. 26001":"e.g. 26001",
"z. B. 300":"e.g. 300","z. B. Arzttermin Montag":"e.g. doctor's appointment Monday","z. B. Ehepartner, Eltern …":"e.g. spouse, parents …","z. B. Familienfeier":"e.g. family event",
"z. B. Gespräch über Einsatzgebiet, gern Di/Mi":"e.g. talk about work area, pref. Tue/Wed","z. B. Sicherungsmaterial defekt · Zufahrt blockiert · Kollege nicht erschienen …":"e.g. safety gear broken · access blocked · colleague missing …",
"z. B. mit Saad tauschen — Familientermin":"e.g. swap with Saad — family event","zuletzt":"last","überfällig 1–30 Tage":"overdue 1–30 days","überfällig 31–60":"overdue 31–60",
"überfällig > 60":"overdue > 60","Σ h":"Σ h","––:––":"––:––","— Funktion —":"— role —","— Gemeldet als —":"— reported as —","— Schicht wählen —":"— pick a shift —",
"— wählen —":"— select —","→ ablehnen":"→ reject","→ genehmigen":"→ approve","→ offen":"→ open","→ bezahlt":"→ paid","⚠ Problem auf dieser Baustelle melden":"⚠ Report an issue on this site",
"✋ Kann nicht — Einsatzleitung informieren":"✋ Can't make it — notify operations","✓ Plan bestätigt · danke":"✓ Plan confirmed · thanks",
"👤 Ansprechpartner (Name · Tel · Mail)":"👤 Contact (name · phone · mail)","📍 Treffpunkt":"📍 Meeting point","🔎 Mitarbeiter suchen …":"🔎 Search employee …","🛡 Sicherheit":"🛡 Safety",
"🦺 PSA & Kleidung":"🦺 PPE & clothing","Montag":"Monday","Dienstag":"Tuesday","Mittwoch":"Wednesday","Donnerstag":"Thursday","Freitag":"Friday","Samstag":"Saturday","Sonntag":"Sunday",
"Mo":"Mo","Di":"Tu","Mi":"We","Do":"Th","Fr":"Fr","Sa":"Sa","So":"Su","Überblick":"Overview","Zeit & Trend":"Time & trend","Rentabilität":"Profitability","Cash & Risiko":"Cash & risk",
"Verlauf":"History","Verlauf & Bericht":"History & report","Woche (bearbeiten)":"Week (edit)","Bestand & Radar":"Stock & radar","Alle Mitarbeiter":"All employees",
"Mitarbeiter-Verlauf":"Employee history","Zuschläge & Feiertage":"Bonuses & holidays","Ausfallschicht":"Cancelled shift (decide)","Ausfallschicht bezahlt":"Cancelled shift paid",
"Ausfallschicht unbezahlt":"Cancelled shift unpaid","Storniert":"Cancelled","Entscheidung offen":"Decision pending","Ausfall · bezahlt":"Cancelled · paid",
"Ausfall · Entscheidung offen":"Cancelled · decision pending","Urlaub / Abwesenheit":"Leave / absence","Krankmeldung (AU)":"Sick note (AU)","Mitarbeitergespräch":"Employee meeting",
"HEUTE":"TODAY","Freie Tage:":"Free days:","per WhatsApp erhalten ✓":"received via WhatsApp ✓","Sakra anschreiben":"message the Sakra","Team anschreiben":"message the team","an Sakra":"to Sakra","an ganze Team (kein Sakra)":"to whole team (no Sakra)","ganze Team (kein Sakra)":"whole team (no Sakra)","Nachricht":"Message","Abbrechen":"Cancel","Senden":"Send","Wird gesendet …":"Sending …","Jetzt melden":"Report now","Anmerkung (optional)":"Note (optional)",
"✓ als bestätigt markieren":"✓ mark as confirmed","↩ Bestätigung zurücknehmen":"↩ withdraw confirmation","An ALLE":"To ALL","Ans Schwarze Brett":"To notice board",
"Schwarzes Brett":"Notice board","gelesen":"read",
"Dein Leistungsnachweis wurde geprüft und akzeptiert":"Your proof-of-work sheet (LN) was checked and accepted",
"Dein Leistungsnachweis wurde abgelehnt":"Your proof-of-work sheet (LN) was rejected",
"bitte neu hochladen.":"please upload it again.","danke!":"thank you!","Status wählen":"Choose status","hochgeladen":"uploaded","geprüft ✓":"checked ✓","fehlt":"missing","digital erfasst":"recorded digitally","per WhatsApp erhalten":"received via WhatsApp",

// P2 — unified bell & notification center
"Benachrichtigungen":"Notifications","Zu erledigen":"To do","Infos":"Info",
"Keine Benachrichtigungen":"No notifications","Alle als gelesen markieren":"Mark all as read",
"Zur Kenntnis genommen":"Acknowledged","Ungelesen":"Unread","Zeitraum":"Period",
// P2 — tri-state confirmation (MA view + week board)
"Ganze Woche bestätigen":"Confirm whole week",
"Geändert — bitte neu bestätigen":"Changed — please reconfirm",
"Neu bestätigen":"Reconfirm","neu zu bestätigen":"needs reconfirmation",
"Grund (optional)":"Reason (optional)","Noch unsicher":"Not sure yet","unsicher":"unsure",
"offen":"pending","bestätigt":"confirmed",
"bevorstehend":"upcoming",
"Schicht bestätigt ✓":"Shift confirmed ✓",
"Schicht abgelehnt — Einsatzleitung ist informiert":"Shift declined — operations has been informed",
"Als unsicher gespeichert":"Saved as unsure",
"Alle offenen Schichten bestätigt ✓":"All pending shifts confirmed ✓",
"Schichten warten auf deine Antwort":"shifts are waiting for your answer",
// P2 — who hasn't confirmed + validated WhatsApp replies
"Bestätigungen":"Confirmations","WER HAT NICHT BESTÄTIGT":"WHO HASN'T CONFIRMED",
"Alle erinnern":"Remind all","Erinnerung gesendet":"Reminder sent",
"Plan gesendet":"Plan sent","Plan noch nicht gesendet":"Plan not sent yet",
"Deadline":"Deadline","Stufe":"Level","erinnert":"reminded",
"Eskalation Teamleitung":"Escalation to team lead","Eskalationsstufe der Erinnerungen":"Reminder escalation level",
"Rückmeldung erfassen":"Record reply","Antwort aus WhatsApp übernehmen":"Record the WhatsApp reply",
"wartet danach auf Validierung durch die Einsatzleitung":"then awaits validation by operations management",
"Ganze Woche bestätigt":"Whole week confirmed","Ganze Woche abgelehnt":"Whole week declined",
"Ganze Woche":"Whole week","Schicht":"Shift",
"Alle eingeplanten Mitarbeiter haben ihre Woche bestätigt.":"All scheduled employees have confirmed their week.",
"WHATSAPP-RÜCKMELDUNGEN — VALIDIERUNG EINSATZLEITUNG":"WHATSAPP REPLIES — OPERATIONS VALIDATION",
"empfangen":"received","erfasst von":"recorded by",
"Konflikt — neuere App-Entscheidung hat Vorrang":"Conflict — newer app decision takes precedence",
"wird als Planungs-Fall dokumentiert":"will be documented as a planning case",
"Validieren & übernehmen":"Validate & apply","Verwerfen":"Discard",
"Rückmeldung erfasst — wartet auf Validierung durch die Einsatzleitung":"Reply recorded — awaiting validation by operations management",
"Rückmeldung verworfen — nichts wurde geändert":"Reply discarded — nothing was changed",
"Schichten übernommen":"shifts applied","Konflikt → Planungs-Fall":"conflict → planning case",
"Keine offenen Rückmeldungen.":"No pending replies.","Zuletzt entschieden":"Recently decided",
"validiert":"validated","verworfen":"discarded",
"PLANUNGS-FÄLLE":"PLANNING CASES","Als entschieden markieren":"Mark as decided",
"Fall als entschieden markiert":"Case marked as decided","Keine offenen Planungs-Fälle.":"No open planning cases.",
"entschieden":"decided",
"Ablauf: Der Einsatzplaner erfasst die WhatsApp-Antwort — die Einsatzleitung prüft und validiert, erst dann wird der Plan aktualisiert. Bei Widerspruch behält die neuere App-Entscheidung Vorrang und der Fall wird dokumentiert.":"Process: the planner records the WhatsApp reply — operations management checks and validates; only then is the plan updated. If they contradict, the newer app decision prevails and the case is documented.",
"Geänderte Schichten bitte neu bestätigen":"Changed shifts — please reconfirm",
"Einsatzleitung ist informiert":"operations has been informed",
"Datum":"Date","Uhrzeit":"Time","Ort":"Location","Treffpunkt":"Meeting point",
"Nur grün bestätigte Schichten zählen in die bestätigten Stunden":"Only green-confirmed shifts count towards confirmed hours",
"Heute":"Today","Jetzt":"Just now","überfällig":"overdue","Baustellen-Hinweis":"Site note",
"Kritische Schicht unbesetzt":"Critical shift unstaffed","3 Zuweisungen unbestätigt":"3 assignments unconfirmed",
"Neue Krankmeldung":"New sick note","LN zum 2. Mal abgelehnt":"LN rejected for the 2nd time",
"Tankbeleg fehlt":"Fuel receipt missing","WhatsApp-Rückmeldung erfasst":"WhatsApp reply recorded",
"Dokument läuft ab":"Document expiring","Neue Mitteilung":"New message",
"Einsatzplan importiert":"Schedule imported","Rechnung bezahlt":"Invoice paid",
"Neue Schicht zugewiesen":"New shift assigned","Schicht geändert — neu bestätigen":"Shift changed — confirm again",
"Leistungsnachweis abgelehnt":"Proof of work rejected","Lohnabrechnung verfügbar":"Payslip available",

"BENACHRICHTIGUNGEN":"NOTIFICATIONS","aktiv":"active",
"Push aufs Handy — Schicht-Zuweisungen, Änderungen und Erinnerungen, auch bei geschlossener App.":"Push to your phone — shift assignments, changes and reminders, even with the app closed.",
"Benachrichtigungen aktivieren":"Enable notifications","Benachrichtigungen deaktivieren":"Disable notifications",
"Benachrichtigungen aktiviert ✓":"Notifications enabled ✓","Benachrichtigungen ausgeschaltet":"Notifications turned off",
"Push-Benachrichtigungen sind aktiv — du wirst sofort informiert, wenn sich dein Plan ändert.":"Push notifications are active — you'll be informed immediately when your schedule changes.",
"Erhalte eine Nachricht auf dein Handy, sobald sich dein Plan ändert — auch wenn die App geschlossen ist.":"Get a message on your phone as soon as your schedule changes — even when the app is closed.",
"Vom Browser blockiert — bitte Benachrichtigungen in den Browser-Einstellungen erlauben.":"Blocked by the browser — please allow notifications in your browser settings.",
"Dieser Browser unterstützt keine Push-Benachrichtigungen. Auf dem iPhone zuerst die App zum Startbildschirm hinzufügen.":"This browser does not support push notifications. On iPhone, add the app to your home screen first.",
"Push ist auf diesem Server noch nicht eingerichtet — kommt mit dem neuen Server.":"Push is not set up on this server yet — coming with the new server.",
"Aktivierung fehlgeschlagen":"Activation failed",

// P3 — Kraftstoff-Anfrage MA (stepper, balance, fuel receipt + OCR) & Stunden tab
"Stunden":"Hours","NETTO-ARBEITSSTUNDEN":"NET WORKING HOURS","VERLAUF":"HISTORY",
"Geleistete Netto-Stunden (ohne Pausen) — dein Arbeits-Verlauf pro Tag, Woche oder Monat. Storniert & unbezahlte Ausfälle zählen nicht.":"Net hours worked (excluding breaks) — your work history per day, week or month. Cancelled & unpaid cancellations don't count.",
"Noch keine Einsätze.":"No shifts yet.","Noch keine Wochen geplant.":"No weeks planned yet.",
"Umwege":"Detours","Umweg":"Detour","Umweg hinzufügen":"Add detour",
"Wofür brauchst du Kraftstoff?":"What do you need fuel for?",
"Fahrt zu einem geplanten Einsatz":"Trip to a planned shift",
"Besonderheit":"Special case","Fahrt ohne Schicht — Grund ist Pflicht":"Trip without a shift — reason required",
"Schichten werden geladen …":"Loading shifts …",
"Keine anstehende Schicht gefunden — wähle Besonderheit und beschreibe die Fahrt.":"No upcoming shift found — choose Special case and describe the trip.",
"Grund der Besonderheit (Pflicht)":"Reason for the special case (required)",
"z. B. Material vom Lager zur Baustelle bringen …":"e.g. bring material from the depot to the site …",
"Ziel-Adresse":"Destination address","Wohin ging die Fahrt?":"Where did the trip go?",
"Von wo startest du?":"Where do you start from?","Adresse aus dem Profil übernehmen":"Use address from profile",
"Vorausgefüllt aus deinem Profil — für diese Fahrt anpassbar.":"Pre-filled from your profile — adjustable for this trip.",
"Gab es Umwege?":"Were there any detours?",
"Keine Umwege? Einfach weiter. Jeder Umweg braucht Adresse UND Begründung.":"No detours? Just continue. Every detour needs an address AND a justification.",
"Adresse des Umwegs":"Detour address","Warum dieser Umweg? (Pflicht)":"Why this detour? (required)",
"Womit bist du gefahren?":"What did you drive?","Auto":"Car",
"Fahrzeug aus dem Fuhrpark":"Vehicle from the fleet","Kein Fahrzeug im Fuhrpark hinterlegt — der Typ genügt.":"No vehicle stored in the fleet — the type is enough.",
"Standard-Verbrauch":"Standard consumption","Dir zugeordnet":"Assigned to you",
"Hin & zurück?":"Round trip?","Hin & zurück":"Round trip","Nur Hinfahrt":"One way",
"Alles prüfen & senden":"Check everything & send","… und zurück":"… and back",
"wird berechnet …":"calculating …","Berechnung folgt (offline eingereicht)":"Calculation to follow (submitted offline)",
"Geschätzter Betrag":"Estimated amount","Vorschlag — wird von der Disposition geprüft":"Proposal — will be checked by dispatch",
"Dokument anhängen (optional)":"Attach document (optional)","Anfrage senden":"Send request",
"Anfrage gesendet — die Disposition prüft":"Request sent — dispatch will check it",
"Besonderheit: Grund ist Pflicht":"Special case: reason is required","Startadresse angeben":"Enter start address",
"Jeder Umweg braucht Adresse und Grund":"Every detour needs an address and a reason","Fahrzeugtyp wählen":"Choose vehicle type",
"bitte Foto + Betrag einreichen":"please submit photo + amount","Beleg fotografieren":"Photograph receipt",
"Beleg wird gelesen …":"Reading receipt …","Erkannt:":"Detected:","Beleg senden":"Send receipt",
"Beleg gesendet":"Receipt sent","Differenz":"Difference","wird deinem Konto belastet":"will be charged to your account",
"Beleg gesendet — danke!":"Receipt sent — thank you!",
"Deine Eingabe zählt — der erkannte Betrag ist nur ein Vorschlag für die Prüfung.":"Your entry counts — the detected amount is only a proposal for the review.",
"Mein Kraftstoff-Konto":"My fuel account",
"Offene Differenz — wird mit der nächsten Freigabe verrechnet, sobald freigeschaltet.":"Open difference — will be offset against the next approval once enabled.",
"Verlauf verbergen":"Hide history","Verlauf ansehen":"View history",
"Tankbeleg-Differenz":"Fuel receipt difference","Aufrechnung":"Offsetting","Korrektur":"Correction","Auszahlung":"Payout",
"Wird geladen …":"Loading …","Noch keine Kraftstoff-Anfrage — starte oben deine erste.":"No fuel request yet — start your first one above.",
"angenommen":"accepted","ausgezahlt":"paid out","Beleg erhalten":"Receipt received","abgeschlossen":"completed",
"Vorschlag":"Proposal","Freigegeben":"Approved","Gesendet":"Sent","Ablehnungsgrund":"Rejection reason","Beleg":"Receipt",
"Der geschätzte Betrag ist ein Vorschlag — die Disposition prüft jede Anfrage und gibt den Betrag frei. Beide Beträge bleiben sichtbar.":"The estimated amount is a proposal — dispatch checks every request and approves the amount. Both amounts remain visible.",
"Zurück zu den Anträgen":"Back to requests","Meine Anfragen":"My requests","Neue Anfrage":"New request",

"Anfragen":"Requests","Belege & Konten":"Receipts & accounts","Leitstand (Anfragen & Belege)":"Control desk (requests & receipts)","Auswertung (Wochen-Tabelle)":"Analysis (weekly table)",
"ANFRAGEN — FREIGABE":"REQUESTS — APPROVAL","Keine Kraftstoff-Anfragen.":"No fuel requests.",
"Freigegebenen Betrag angeben":"Enter the approved amount","Bearbeitungs-Notiz ist Pflicht":"The processing note is mandatory",
"Anfrage abgelehnt — der Mitarbeiter wurde benachrichtigt":"Request rejected — the employee has been notified","Ablehnungsgrund ist Pflicht":"The rejection reason is mandatory",
"Bearbeitungs-Notiz (Pflicht — dokumentiert die Annahme)":"Processing note (mandatory — documents the approval)",
"z. B. Materialfahrt bestätigt, Betrag auf Standardroute angepasst …":"e.g. material run confirmed, amount adjusted to standard route …",
"Annehmen & senden":"Approve & send","Ablehnungsgrund (Pflicht — der Mitarbeiter sieht ihn)":"Rejection reason (mandatory — the employee sees it)",
"z. B. Privatfahrten werden nicht erstattet …":"e.g. private trips are not reimbursed …","Annehmen":"Approve",
"Reihenfolge: älteste offene Anfrage zuerst. Beide Beträge bleiben dauerhaft gespeichert — der Vorschlag ist eine Rechenhilfe, freigegeben wird, was du einträgst.":"Order: oldest open request first. Both amounts are stored permanently — the proposal is a calculation aid, what you enter is what gets approved.",
"Dokument":"Document","Chat zur Transaktion":"Transaction chat","Noch keine Nachrichten zu dieser Transaktion.":"No messages for this transaction yet.",
"Nachricht schreiben …":"Write a message …","geprüfter Betrag":"verified amount","Konto":"Account","Prüfung":"Verification",
"du entscheidest, welcher Betrag gilt":"you decide which amount counts","Eingabe Mitarbeiter":"Employee entry","OCR gelesen":"OCR reading","Abweichung":"Deviation","Beleg-Foto":"Receipt photo",
"Eingabe übernommen":"Entry accepted","Eingabe behalten":"Keep entry","OCR übernommen":"OCR accepted","OCR übernehmen":"Accept OCR","Korrigieren":"Correct","Manuell korrigiert":"Corrected manually",
"Der OCR-Wert ist nur ein Vorschlag — er wird nie automatisch übernommen. Liegt der geprüfte Betrag unter dem gesendeten, wird die Differenz dem Mitarbeiter-Konto belastet (bereits Verbuchtes wird korrigiert).":"The OCR value is only a suggestion — it is never applied automatically. If the verified amount is below the amount sent, the difference is charged to the employee's account (previously booked entries are corrected).",
"Beleg fehlt seit":"Receipt missing for","Tagen":"days","Erinnern":"Remind","Erinnerung ohne Blockade — neue Anfragen bleiben möglich.":"Reminder without blocking — new requests remain possible.",
"NOCH NICHT FREIGEGEBEN":"NOT YET APPROVED","FREIGEGEBEN — BELEG FEHLT":"APPROVED — RECEIPT MISSING","BELEG ERHALTEN — PRÜFUNG":"RECEIPT RECEIVED — VERIFICATION","ABGESCHLOSSEN":"COMPLETED",
"Anfrage(n) warten auf Freigabe — Reiter „Anfragen“.":"request(s) awaiting approval — see the “Requests” tab.","Nichts in dieser Stufe.":"Nothing at this stage.",
"MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG":"EMPLOYEE ACCOUNTS — BALANCES & OFFSETTING","Aufrechnung freigeschaltet":"Offsetting enabled","Aufrechnung gestoppt":"Offsetting stopped",
"Keine Bewegungen.":"No entries.","Noch keine Konten oder Bewegungen.":"No accounts or entries yet.",
"Negativer Saldo = offene Tankbeleg-Differenzen. Freigeschaltete Aufrechnung zieht den Saldo automatisch von der NÄCHSTEN Freigabe ab — pro Mitarbeiter steuerbar.":"Negative balance = open fuel receipt differences. Enabled offsetting automatically deducts the balance from the NEXT approval — controlled per employee.",
"geprüft":"verified","Eingabe/Korrektur des Prüfers":"Reviewer's entry/correction","Jahr":"Year",
"BERICHT — BAUSTELLEN vs BESONDERHEITEN":"REPORT — SITES vs SPECIAL CASES","Baustellen (mit Schicht)":"Sites (with shift)","Besonderheiten":"Special cases",
"Freigegeben gesamt":"Total approved","noch ohne Freigabe":"still without approval","Summe":"Total",
"Abgelehnte Anfragen kosten nichts und fließen nicht ein. „Vorschlag“ = Summe der berechneten Schätzungen, „Freigegeben“ = Summe der von dir fixierten Beträge — auf den Cent.":"Rejected requests cost nothing and are not included. “Proposal” = sum of calculated estimates, “Approved” = sum of the amounts you fixed — to the cent.",
"Nur Lesen — der Wochenplan wird von der Einsatzplanung gepflegt. Deine Spalte: „mit Auto“ 🚗 (im Kasten-Detail änderbar).":"Read-only — the weekly plan is maintained by the planning team. Your column: “with car” 🚗 (editable in the site detail).",

"PLAN DER WOCHE (LESEN) — NUR MITARBEITER MIT AUTO":"WEEK PLAN (READ) — ONLY EMPLOYEES WITH CAR",
"ohne Anfrage":"no request","freigegeben":"approved","Beleg fehlt":"Receipt missing","Beleg da":"Receipt received",
"Anfrage eingereicht":"Request submitted","Anfrage abgelehnt":"Request rejected",
"Einsätze mit Auto":"assignments with car","mit freigegebener Anfrage":"with approved request","Beleg(e) fehlen":"receipt(s) missing",
"Keine Auto-Einsätze in diesem Zeitraum.":"No car assignments in this period.",
"Nur die Mitarbeiter mit Auto — nicht der ganze Plan. Jede freigegebene Anfrage braucht ihren Tankbeleg; fehlende Belege stehen rot markiert.":"Only the employees with a car — not the whole plan. Every approved request needs its fuel receipt; missing receipts are marked red.",
"Verbrauch Bus l/100 km":"Bus consumption l/100 km","aus Anfrage":"from request","Umweg(e)":"detour(s)",
"BESONDERE FAHRTEN (OHNE SCHICHT) — FREIGEGEBEN":"SPECIAL TRIPS (WITHOUT SHIFT) — APPROVED","Route":"Route","Summe Besondere Fahrten":"Total special trips",
"Keine Fahrten in diesem Zeitraum.":"No trips in this period.",
"Klicken: Fahrten mit Start, Umwegen und Ziel anzeigen":"Click: show trips with start, detours and destination",
"FAHRTEN IM ZEITRAUM":"TRIPS IN THIS PERIOD",
"Die Zahlen sind DYNAMISCH: jede genehmigte Anfrage — mit ihren Umwegen, ihrem Start- und Endpunkt — verändert den jeweiligen Volet (Baustellen oder Besonderheiten). Zeile anklicken zeigt die echten Routen.":"The numbers are DYNAMIC: every approved request — with its detours, start and end point — changes the respective panel (sites or special cases). Clicking a row shows the real routes."
,
"Fuhrpark":"Fleet","FUHRPARK — FAHRZEUGE":"FLEET — VEHICLES",
"Fahrzeug hinzufügen":"Add vehicle","Fahrzeug bearbeiten":"Edit vehicle",
"Kennzeichen":"License plate","Bezeichnung (z. B. VW Caddy)":"Name (e.g. VW Caddy)","Fahrzeugtyp":"Vehicle type",
"Eigener Verbrauch l/100 km (leer = Einstellung/Standard)":"Own consumption l/100 km (empty = setting/default)",
"TÜV bis":"MOT until","Notiz (optional)":"Note (optional)",
"verfügbar":"available","unterwegs":"on the road","Werkstatt":"Workshop","stillgelegt":"decommissioned",
"niemand zugeordnet":"nobody assigned","Zuordnung ändern":"Change assignment",
"— niemand (Fahrzeug freigeben) —":"— nobody (release vehicle) —",
"Historie":"History","Keine Zuordnungs-Historie.":"No assignment history.","seit":"since",
"EINSTELLUNGEN — VERBRAUCH (AUTO & BUS)":"SETTINGS — CONSUMPTION (CAR & BUS)",
"Auto l/100 km":"Car l/100 km","Bus l/100 km":"Bus l/100 km","Einstellung":"Setting",
"Leer = Standard (Auto 8 · Bus 12). Ein eigener Wert am Fahrzeug hat immer Vorrang.":"Empty = default (car 8 · bus 12). A vehicle's own value always takes priority.",
"Einstellungen gespeichert":"Settings saved","Fahrzeug gespeichert":"Vehicle saved","Zuordnung gespeichert":"Assignment saved",
"Noch keine Fahrzeuge — lege das erste an.":"No vehicles yet — create the first one.",
"TÜV-Ampel: grün > 30 Tage · orange ≤ 30 · rot ≤ 7 oder abgelaufen.":"MOT traffic light: green > 30 days · orange ≤ 30 · red ≤ 7 or expired.",
"Die Zuordnung ist historisiert — jeder Wechsel schließt die alte Periode und öffnet eine neue.":"Assignments are historized — every change closes the old period and opens a new one.",
"Kennzeichen ist Pflicht":"License plate is required","Verbrauch muss größer 0 sein":"Consumption must be greater than 0",
"Kennzeichen bereits vergeben":"License plate already in use","Unbekannter Status":"Unknown status","Fahrzeug nicht gefunden":"Vehicle not found",
"Angefordert":"Requested","Eingereicht":"Submitted","Akzeptiert":"Accepted",
"Leistungsnachweis(e) abgelehnt — bitte korrigieren":"Performance record(s) rejected — please correct",
"Leistungsnachweis(e) angefordert — bitte hochladen":"Performance record(s) requested — please upload",
"Leistungsnachweis hochgeladen — danke!":"Performance record uploaded — thank you!",
"Bereits geprüft — kann nicht entfernt werden":"Already reviewed — cannot be removed",
"Upload entfernt":"Upload removed",
"offene Nachweise — bitte hochladen bzw. korrigieren":"open records — please upload or correct",
"Alles erledigt — keine offenen Leistungsnachweise.":"All done — no open performance records.",
"Für dich als Sakra sind aktuell keine Schichten mit Leistungsnachweis geplant.":"As Sakra, no shifts with a performance record are currently planned for you.",
"Nachweis ansehen":"View record","Leistungsnachweis hochladen":"Upload performance record",
"Korrigieren & neu hochladen":"Correct & re-upload",
"Wird vom LN-Management geprüft":"Being reviewed by LN management",
"neu hochladen":"re-upload","Wird hochgeladen …":"Uploading …",
"Akzeptiert — LN auf der Baustelle gesetzt":"Accepted — LN checked on the site",
"Zu jeder Schicht, in der du Sakra bist, wird dein Leistungsnachweis angefordert. Lade ein Foto oder PDF hoch; das LN-Management prüft und hakt den LN auf der Baustelle ab.":"For every shift where you are Sakra, your performance record is requested. Upload a photo or PDF; LN management reviews it and checks the LN on the site."
};
I18N.tr={"Treffpunkt übernehmen":"Buluşma noktasını al","Treffpunkt der Baustelle":"Şantiye buluşma noktası","Mehrere Treffpunkte — bitte wählen":"Birden fazla buluşma noktası — lütfen seçin","Doppelter Tankbeleg":"Mükerrer yakıt fişi","Möglicher Doppelbeleg":"Olası mükerrer fiş","Doppel":"Mükerrer","Zu prüfen":"Kontrol edilecek","Unterkunft suchen":"Konaklama ara","Unterkunft freigegeben":"Konaklama onaylandı","Nächte":"gece","Nachfassen: Anfrage wartet auf Antwort":"Takip: talep yanıt bekliyor","Das Qualitätsmanagement erinnert an diese offene Anfrage.":"Kalite yönetimi bu açık talebi hatırlatıyor.","Seit 48 Werkstunden ohne Antwort":"48 iş saatinden beri yanıt yok","Seit 96 Werkstunden ohne Antwort":"96 iş saatinden beri yanıt yok",
"ohne Status":"durum yok",
"Eigener Status":"Kendi durum",
"Hinzufügen":"Ekle",
"Dieses Material steht mit seiner Menge, aber ohne Statuswort":"Bu malzeme miktarıyla görünür, ancak durum kelimesi olmadan",
"Adressen":"Adresler","BAUSTELLEN-ADRESSEN":"ŞANTİYE ADRESLERİ","Adressen erfasst":"adres girildi",
"Vollständige Adresse je Baustelle (Straße, PLZ, Ort) → genauere km-Schätzung. Gilt für ALLE Wochen, auch künftige.":"Şantiye başına tam adres (sokak, posta kodu, şehir) → daha doğru km tahmini. TÜM haftalar için geçerlidir, gelecek dahil.",
"Vollständige Adresse (Straße Nr., PLZ Ort)":"Tam adres (sokak no, posta kodu şehir)",
"Genutzt für die km-Berechnung (Wohnort Mitarbeiter → Baustelle, Hin & Rück). Je genauer die Adresse, desto genauer der Kraftstoff. Eine für eine Woche gesetzte Kasten-Adresse hat Vorrang.":"Km hesaplaması için kullanılır (çalışan evi → şantiye, gidiş-dönüş). Adres ne kadar kesinse yakıt o kadar doğru olur. Bir hafta hücresine girilen adres önceliklidir.",
"Noch keine Baustellen — zuerst einen Einsatzplan importieren.":"Henüz şantiye yok — önce bir görev planı içe aktar.",
"Importierte Dateien":"İçe aktarılan dosyalar","insgesamt":"toplam",
"Noch kein Einsatzplan geladen — importiere deine Excel-Datei, um zu starten.":"Henüz görev planı yüklenmedi — başlamak için Excel dosyanı içe aktar.",

"Zugang gelöscht":"Erişim silindi",
"Diesen Zugang endgültig löschen? Die Person kann sich danach nicht mehr anmelden.":"Bu erişim kalıcı olarak silinsin mi? Kişi artık giriş yapamayacak.",
"Login-Zugang dieser Person löschen? Der Mitarbeiter bleibt in der Liste, kann sich aber nicht mehr anmelden.":"Bu kişinin giriş erişimi silinsin mi? Çalışan listede kalır ancak artık giriş yapamaz.",

"JOSAN FOLGEN":"JOSAN'I TAKİP ET",
"Bleib mit Josan-Bahnbetrieb in Verbindung — Neuigkeiten, Einblicke und mehr.":"Josan-Bahnbetrieb ile bağlantıda kal — haberler, kesitler ve daha fazlası.",
"JOSAN — SOZIALE MEDIEN":"JOSAN — SOSYAL MEDYA",
"Links zu Facebook, Instagram & TikTok. Erscheinen im Profil jedes Mitarbeiters unter „Josan folgen“ — leer lassen = ausgeblendet.":"Facebook, Instagram ve TikTok bağlantıları. Her çalışanın profilinde \"Josan'ı takip et\" altında görünür — boş bırak = gizli.",

"+49 …":"+49 …",
"ab":"itibaren",
"abgelaufen":"süresi doldu",
"Aktivieren":"Etkinleştir",
"Alle empfangenen Dateien (Krankmeldungen, Leistungsnachweise, Lohn) auf einmal löschen, oder den lokalen App-Cache leeren. Plan, Namen und Status in der Datenbank bleiben immer erhalten.":"Alınan tüm dosyaları (hastalık bildirimleri, hizmet belgeleri, ücret) tek seferde sil veya yerel uygulama önbelleğini temizle. Plan, adlar ve durum veritabanında her zaman korunur.",
"Alle empfangenen Uploads löschen":"Alınan tüm yüklemeleri sil",
"Alle nicht angepinnten Beiträge im Team-Feed löschen? Angepinnte Mitteilungen bleiben erhalten.":"Team-Feed'deki sabitlenmemiş tüm gönderiler silinsin mi? Sabitlenen mesajlar korunur.",
"Alle Upload-Dateien gelöscht":"Tüm yükleme dosyaları silindi",
"Alle Wochen, in denen der Mitarbeiter gearbeitet hat.":"Çalışanın çalıştığı tüm haftalar.",
"Alles beginnt bei der Baustelle — je Baustelle laufen ⬇ Einnahmen und ⬆ Ausgaben (Stundenlohn der Beteiligten inkl. Zuschläge · Kraftstoff der Baustelle · Pauschalen · reale Ausgaben) parallel; Tag für Tag entsteht daraus Gewinn oder Verlust. Erlös zuordnen: AUTOMATISCH — Rechnungs-Nr. am Kasten (aus der Excel gelesen oder hier eingetragen) holt die Beträge aus der stillen Rechnungsausgang-Datenbank. Oder MANUELL — Nr. + Betrag für den Einsatzzeitraum. Verteilung pro-rata der Netto-Stunden je Tag; was eine Baustelle verbraucht, wird für die anderen abgezogen.":"Her şey şantiyede başlar — her Chantier için ⬇ gelir ve ⬆ giderler (katılanların saat ücreti zamlar dâhil · Chantier'in yakıtı · götürüler · gerçek giderler) paralel ilerler; günden güne bundan kâr veya zarar oluşur. Geliri eşleştir: OTOMATİK — kutudaki fatura no (Excel'den okunan veya buraya girilen) tutarları sessiz fatura çıkışı veritabanından çeker. Ya da MANUEL — vardiya dönemi için no + tutar. Dağıtım, günlük net saatlerin oranına göre; bir Chantier'in tükettiği, diğerlerinden düşülür.",
"An":"Kime",
"An das Team gesendet":"Ekibe gönderildi",
"An das Team senden":"Ekibe gönder",
"Angepinnte Mitteilungen":"Sabitlenen mesajlar",
"Anpinnen":"Sabitle",
"Antippen zum Wechseln: frei → ✚ möchte gern arbeiten → ✕ nicht verfügbar. Die Disposition sieht das live bei der Planung.":"Değiştirmek için dokun: boş → ✚ çalışmak ister → ✕ müsait değil. Sevkiyat bunu planlamada canlı görür.",
"Antwort schreiben …":"Yanıt yaz …",
"Antworten":"Yanıtla",
"App-Cache leeren & neu laden":"Uygulama önbelleğini temizle & yeniden yükle",
"App-Cache leeren und neu laden? Deine Daten in der Datenbank bleiben erhalten.":"Uygulama önbelleği temizlenip yeniden yüklensin mi? Veritabanındaki verilerin korunur.",
"Ausbildung, PSA/Kleidung, Verpflegung, Fahrzeug (Leasing/Versicherung/Steuer), … als Pauschale. Umlage automatisch auf die Einsätze. Reale Ausgaben derselben Kategorie zählen NICHT doppelt — sie laufen in den Deckungs-Vergleich unten.":"Eğitim, KKD/kıyafet, iaşe, araç (leasing/sigorta/vergi), … götürü olarak. Vardiyalara otomatik dağıtım. Aynı kategorideki gerçek giderler ÇİFT sayılmaz — aşağıdaki karşılama karşılaştırmasına girer.",
"Automatisch formuliert aus den Zahlen — kopieren, drucken oder an die Chefin senden.":"Rakamlardan otomatik oluşturuldu — kopyala, yazdır veya yönetime gönder.",
"Automatisch geprüft: Plan gesendet · von allen bestätigt · LN & RE vollständig. Manuell: abgerechnet.":"Otomatik kontrol: plan gönderildi · herkes onayladı · LN & RE tam. Manuel: faturalandı.",
"Baustellen-Tage ohne LO-Haken: hier prüfen und direkt freigeben — Kernaufgabe der Lohnbuchhaltung.":"LO işareti olmayan şantiye günleri: burada kontrol et ve doğrudan serbest bırak — bordro muhasebesinin ana görevi.",
"bearbeitet":"düzenlendi",
"Beitrag wirklich löschen?":"Gönderi gerçekten silinsin mi?",
"Bezeichnung (z. B. Sehtest G25, ärztliches Attest …)":"Tanım (ör. göz testi G25, tıbbi rapor …)",
"Datei (optional)":"Dosya (isteğe bağlı)",
"Deaktivieren":"Devre dışı bırak",
"Deine Infos sehen deine Kolleginnen und Kollegen der Disposition im Showroom und in Nachrichten. Die Rolle wird von Administrator/Geschäftsführung vergeben.":"Bilgilerini, sevkiyattaki çalışma arkadaşların Showroom'da ve mesajlarda görür. Rol, Yönetici/Genel müdürlük tarafından atanır.",
"DEMO-MODUS":"DEMO MODU",
"Demo-Modus beenden":"Demo modunu bitir",
"Demo-Modus starten":"Demo modunu başlat",
"Demo-Modus starten? Die App zeigt Beispiel-Daten. Deine echten Daten bleiben unberührt.":"Demo modu başlatılsın mı? Uygulama örnek veriler gösterir. Gerçek verilerine dokunulmaz.",
"Der Browser-Speicher ist begrenzt. „Freigeben“ löscht nur die Dateien — Status, Namen und Nachweise (wer/wann/geprüft) bleiben dauerhaft erhalten.":"Tarayıcı belleği sınırlıdır. „Serbest bırak“ yalnızca dosyaları siler — durum, adlar ve belgeler (kim/ne zaman/kontrol edildi) kalıcı olarak korunur.",
"Die eigene Rolle kann nicht geändert werden":"Kendi rolün değiştirilemez",
"Diese Nachricht löschen?":"Bu mesaj silinsin mi?",
"DISPOSITION-ZUGÄNGE — TEAM-ROLLEN":"SEVKİYAT ERİŞİMLERİ — EKİP ROLLERİ",
"du":"sen",
"Du":"Sen",
"Eigene Nachrichten kannst du 30 Minuten lang bearbeiten oder löschen.":"Kendi mesajlarını 30 dakika boyunca düzenleyebilir veya silebilirsin.",
"Eine Angabe pro Zeile. Links: Kleidung & Ausrüstung (PSA) · Rechts: Sicherheits-Hinweise. Leer lassen = Standardliste. Erscheint beim Mitarbeiter im Plan, in der Nächste-Schicht-Karte und im Kalender-Wecker — je nach Funktion.":"Satır başına bir bilgi. Sol: kıyafet & ekipman (KKD) · Sağ: güvenlik uyarıları. Boş bırak = standart liste. Çalışanda planda, sonraki vardiya kartında ve takvim alarmında görünür — göreve göre.",
"Einladen":"Davet et",
"Einladung gesendet":"Davet gönderildi",
"Empfänger":"Alıcı",
"Empfänger wählen":"Alıcı seç",
"entfernen":"kaldır",
"Feed leeren":"Feed'i temizle",
"Foto":"Fotoğraf",
"Ganzes Team":"Tüm ekip",
"Geleistete Netto-Stunden (ohne Pausen) je geladener Woche — erkennbar, ob Auslastung wächst oder fällt.":"Yüklenen her hafta için yapılan net saatler (molasız) — doluluğun arttığı mı yoksa düştüğü mü görülür.",
"Gespeichert":"Kaydedildi",
"Grundlage des Feiertagszuschlags — Datum ergänzen oder entfernen (Format JJJJ-MM-TT).":"Tatil zammının temeli — tarih ekle veya kaldır (biçim YYYY-AA-GG).",
"Guten Abend":"İyi akşamlar",
"Guten Morgen":"Günaydın",
"Guten Tag":"İyi günler",
"Hallo":"Merhaba",
"Im Demo-Modus deaktiviert":"Demo modunda devre dışı",
"Je Baustelle: Haken setzen (z. B. per WhatsApp erhalten) oder direkt den Sakra der Schicht anschreiben.":"Her şantiye için: işaret koy (ör. WhatsApp ile alındı) veya doğrudan vardiyanın Sakra'sına yaz.",
"Jede Markierung = eine geladene Woche. Grün = eingegangene Einnahmen (bezahlt), Gold = Gewinn der Woche. Werte an der Achse in €; Punkt antippen zeigt den genauen Betrag.":"Her işaret = yüklenen bir hafta. Yeşil = tahsil edilen gelir (ödendi), Altın = haftanın kârı. Eksendeki değerler € cinsinden; noktaya dokunmak tam tutarı gösterir.",
"Jede Regel: Prozentsatz aufs Grundgehalt der Funktion, minutengenau. Nacht = Zeitfenster (auch über Mitternacht, Beginn/Ende frei) · Wochentag(e) = z. B. Sonntag, optional mit Zeitfenster · Feiertage = Datumsliste unten · Regeln addieren sich (Nacht + Sonntag möglich). Ausfall (bezahlt) = Grundlohn ohne Zuschläge.":"Her kural: görevin temel maaşı üzerine yüzde, dakika hassasiyetinde. Gece = zaman aralığı (gece yarısını da aşabilir, başlangıç/bitiş serbest) · Hafta günü/günleri = ör. pazar, isteğe bağlı zaman aralığıyla · Tatiller = aşağıdaki tarih listesi · Kurallar toplanır (gece + pazar mümkün). İptal (ücretli) = zamsız temel ücret.",
"Kalendermonat · Grundlohn = Netto-Stunden × Stundenlohn je Funktion · Zuschläge nach den Regeln (Tab oben). Storniert & Ausfall (unbezahlt/offen) zählen nicht · Ausfall (bezahlt) = Grundlohn ohne Zuschläge. Zeile anklicken = alle Einsätze.":"Takvim ayı · Temel ücret = net saat × göreve göre saat ücreti · Zamlar kurallara göre (üstteki sekme). İptal edilen & iptal (ücretsiz/açık) sayılmaz · İptal (ücretli) = zamsız temel ücret. Satıra tıkla = tüm vardiyalar.",
"Kategorien mit Pauschale zählen nicht doppelt — sie speisen den Deckungs-Vergleich. Monatlich oder einmalig (auch zukünftig = geplant).":"Götürülü kategoriler çift sayılmaz — karşılama karşılaştırmasını besler. Aylık veya tek seferlik (gelecekteki de = planlanan).",
"Kein Konto":"Hesap yok",
"Keine Dateien zum Löschen":"Silinecek dosya yok",
"Kopie (CC)":"Kopya (CC)",
"Kunde je Einsatztag aus dem Wochenplan. Anteil = Abhängigkeit vom Kunden.":"Haftalık plandan her vardiya günü için müşteri. Pay = müşteriye bağımlılık.",
"LN-Status gespeichert":"LN durumu kaydedildi",
"löschen":"sil",
"Lösen":"Sabitlemeyi kaldır",
"Material, dessen letzter Stand älter als 7 Tage ist und noch „auf Baustelle“ oder „bei Mitarbeiter“ steht — nie zurückgebucht.":"Son durumu 7 günden eski olan ve hâlâ „şantiyede“ veya „çalışanda“ görünen malzeme — hiç geri kaydedilmemiş.",
"Mein Zugang":"Erişimim",
"Mindestens 6 Zeichen. Ändert dein Login-Passwort.":"En az 6 karakter. Giriş şifreni değiştirir.",
"Mit Ablaufdatum hinterlegen — die Disposition wird 30 Tage vor Ablauf automatisch gewarnt.":"Son kullanma tarihiyle kaydet — sevkiyat, süre bitiminden 30 gün önce otomatik uyarılır.",
"Mitarbeiter-Ansicht":"Çalışan görünümü",
"Nachricht an das ganze Team …":"Tüm ekibe mesaj …",
"Nachricht eingeben":"Mesaj gir",
"Nachrichten, bei denen du Empfänger, in Kopie oder Absender bist.":"Alıcı, kopyada veya gönderen olduğun mesajlar.",
"NACHWEISE & ZERTIFIKATE JE MITARBEITER":"ÇALIŞAN BAŞINA BELGELER & SERTİFİKALAR",
"neu":"yeni",
"NEUE NACHRICHT":"YENİ MESAJ",
"Neuer Mitarbeiter (Einrichtung)":"Yeni çalışan (kurulum)",
"Neues Passwort":"Yeni şifre",
"noch":"hâlâ",
"Öffentlicher Austausch der ganzen Disposition — alle Zugänge sehen alles.":"Tüm sevkiyatın herkese açık paylaşımı — tüm erişimler her şeyi görür.",
"ohne Ablauf":"süresiz",
"Optional …":"İsteğe bağlı …",
"Passwort ändern":"Şifre değiştir",
"Passwort anzeigen":"Şifreyi göster",
"Passwort geändert":"Şifre değiştirildi",
"Passwort speichern":"Şifreyi kaydet",
"Passwort: mindestens 6 Zeichen":"Şifre: en az 6 karakter",
"Passwörter stimmen nicht überein":"Şifreler eşleşmiyor",
"Pause":"Mola",
"PAUSENREGEL — FREI WÄHLBAR":"MOLA KURALI — SERBEST SEÇİLEBİLİR",
"PDF oder Foto (max. ~2,5 MB). Der Mitarbeiter sieht sie sofort in seinem Profil.":"PDF veya fotoğraf (maks. ~2,5 MB). Çalışan bunu profilinde hemen görür.",
"Personen":"Kişiler",
"Privat":"Özel",
"Privat auswählen":"Özel seç",
"Privat senden":"Özel gönder",
"Private Nachricht …":"Özel mesaj …",
"Private Nachricht gesendet":"Özel mesaj gönderildi",
"PRIVATE NACHRICHTEN":"ÖZEL MESAJLAR",
"Profilfoto entfernt":"Profil fotoğrafı kaldırıldı",
"RECHNUNGSAUSGANG — STILLE DATENBANK":"FATURA ÇIKIŞI — SESSİZ VERİTABANI",
"Rolle geändert":"Rol değiştirildi",
"Rolle zuweisen":"Rol ata",
"Schöne Nacht":"İyi geceler",
"Schreib dem ganzen Team (öffentlicher Showroom) oder privat an bestimmte Personen und/oder Funktionen — mit optionaler Kopie.":"Tüm ekibe (herkese açık Showroom) ya da belirli kişilere ve/veya görevlere özel yaz — isteğe bağlı kopyayla.",
"Sehtest, Tauglichkeit, ärztliche Atteste / Krankenhaus-Zertifikate, Schulungen … Mit Ablaufdatum pflegen — 30 Tage vor Ablauf warnt das Cockpit automatisch. Der Mitarbeiter sieht seine Nachweise im Profil.":"Göz testi, uygunluk, tıbbi raporlar / hastane sertifikaları, eğitimler … Son kullanma tarihiyle tut — süre bitiminden 30 gün önce kokpit otomatik uyarır. Çalışan belgelerini profilinde görür.",
"Standard":"Standart",
"Startadresse":"Başlangıç adresi",
"Startpunkt/Adresse und Telefon kannst du selbst pflegen — die Änderung landet sofort in den Stammdaten der Disposition (auch Basis der Kraftstoff-Berechnung).":"Başlangıç noktası/adres ve telefonu kendin güncelleyebilirsin — değişiklik anında sevkiyatın ana verilerine geçer (yakıt hesabının da temeli).",
"Status gesetzt: fehlt":"Durum ayarlandı: eksik",
"Std. = Standardsatz. Leere Funktions-Felder nutzen den Standardsatz. Grundlage der Verdienst-Schätzung in Monat/Statistik und beim Mitarbeiter.":"Std. = standart oran. Boş görev alanları standart oranı kullanır. Ay/istatistik ve çalışandaki kazanç tahmininin temeli.",
"Stufe entfernen":"Kademe kaldır",
"Stufe hinzufügen":"Kademe ekle",
"TEAM & ROLLEN":"EKİP & ROLLER",
"Team-Feed":"Team-Feed",
"TEAM-FEED":"TEAM-FEED",
"Umgezogen: Team-Rollen einladen, zuweisen und verwalten jetzt gebündelt im Bereich Mein Konto.":"Taşındı: Ekip rollerini davet etme, atama ve yönetme artık Hesabım bölümünde toplandı.",
"Upload durch den Sakra der Schicht (ohne Sakra: das ganze Team). „Geprüft“ setzt automatisch den LN-Haken des Tages. Dateiname beim Download: LN_Baustelle_Datum.":"Yükleme, vardiyanın Sakra'sı tarafından (Sakra yoksa: tüm ekip). „Kontrol edildi“ o günün LN işaretini otomatik koyar. İndirmede dosya adı: LN_Baustelle_Datum.",
"verbergen":"gizle",
"Vor- und Nachname":"Ad ve soyad",
"WARTUNG · CACHE & UPLOADS":"BAKIM · ÖNBELLEK & YÜKLEMELER",
"Was würde eine Schicht bringen? Datum + Zeiten wählen — Nacht-, Sonntags- & Feiertagsregeln kommen live aus den Firmeneinstellungen.":"Bir vardiya ne kazandırır? Tarih + saatleri seç — gece, pazar & tatil kuralları firma ayarlarından canlı gelir.",
"Was wurde wann, wo, in welchem Zustand bearbeitet — Woche für Woche (neueste zuerst).":"Ne, ne zaman, nerede, hangi durumda işlendi — hafta hafta (en yeni önce).",
"Wiederholen":"Tekrarla",
"Zeigt Beispiel-Daten zum Vorführen & Testen. Änderungen im Demo-Modus werden NICHT gespeichert und berühren die echten Daten nicht — nur Administrator & Geschäftsführung.":"Sunum & test için örnek veriler gösterir. Demo modundaki değişiklikler KAYDEDİLMEZ ve gerçek verilere dokunmaz — yalnızca Yönetici & Genel müdürlük.",
"Zugänge der Disposition: neue Rolle per E-Mail einladen, die Rolle eines bestehenden Zugangs ändern, Passwort zurücksetzen oder Zugang deaktivieren. Zugang nur auf Einladung — niemand kann sich selbst registrieren.":"Sevkiyatın erişimleri: yeni rolü e-posta ile davet et, mevcut bir erişimin rolünü değiştir, şifreyi sıfırla veya erişimi devre dışı bırak. Erişim yalnızca davetle — kimse kendini kaydedemez.",
"Zurück zur Liste":"Listeye dön",

"+ Ausgabe":"+ Gider","+ Feiertag":"+ Tatil günü","Abw. bez.":"Ücretli dev.","Bezahlte Abwesenheiten (Urlaub, Krank, UP, Feiertag) zählen im Brutto — nackter Grundlohn, ohne Zuschläge.":"Ücretli devamsızlıklar (izin, hastalık, UP, resmi tatil) brüte sayılır — çıplak taban ücretle, zamsız.","+ Pauschale":"+ Götürü","+ Rechnung":"+ Fatura","+ Woche":"+ Hafta","+ Mitarbeiter":"+ Çalışan",
"4-stellig":"4 haneli","A-Nr.":"A-No","A-Nummer":"A-Numarası","Abgelehnt":"Reddedildi","Ablehnen":"Reddet","Abmelden":"Çıkış","Administrator":"Yönetici",
"Aktiv":"Aktif","Alle":"Tümü","Alles Gute zum Geburtstag":"Doğum günün kutlu olsun","Allgemein":"Genel","Anmelden":"Giriş yap","Anträge":"Talepler",
"Art":"Tür","Baustelle":"Şantiye","Baustellen":"Şantiyeler","Bericht":"Rapor","Bestätigen":"Onayla","Betrag €":"Tutar €","Bis":"Bitiş","Chat":"Sohbet",
"Cockpit":"Kokpit","Controlling":"Kontrol","Demo laden":"Demoyu yükle","Diese Woche keine Einsätze":"Bu hafta vardiya yok","Disposition":"Sevkiyat",
"Disposition öffnen":"Sevkiyatı aç","Dein Geburtstag":"Doğum günün","Deine Sprache":"Dilin","Einnahmen":"Gelir","Einsatzleitung":"Operasyon yönetimi",
"Einsätze":"Vardiyalar","Erfolgreich":"Başarılı","Excel importieren":"Excel içe aktar","ersetzt":"değiştirildi","Excel importiert":"Excel içe aktarıldı","Foto ändern":"Fotoğrafı değiştir","Funktion":"Görev",
"Geburtstag":"Doğum günü","Geld":"Maaş","Genehmigen":"Onayla","Genehmigt":"Onaylandı","Gesamt":"Toplam","Geschäftsführung":"Genel müdürlük",
"Gespräch":"Görüşme","Gewinn":"Kâr","Grundlohn":"Temel ücret","Hell / Dunkel":"Açık / Koyu","Herunterladen":"İndir",
"Herzlichen Glückwunsch zum Geburtstag! Das ganze Josan-Team wünscht dir alles Gute, Gesundheit und einen wunderbaren Tag.":"Doğum günün kutlu olsun! Tüm Josan ekibi sana mutluluk, sağlık ve harika bir gün diler.",
"Kopieren":"Kopyala","Kosten & Erlöse":"Maliyet & gelir","Kraftstoff":"Yakıt","Krankmeldung":"Hastalık bildirimi","Kunde":"Müşteri",
"Leistungsnachweise":"Hizmet belgeleri (LN)","Lohn":"Ücret","Lohn-Monat":"Maaş ayı","Lohnabrechnungen":"Maaş bordroları","Lohnbuchhaltung":"Bordro muhasebesi",
"Los geht's!":"Hadi başlayalım!","Löschen":"Sil","Material":"Malzeme","Menge":"Miktar","Mg.":"Mik.","Standort":"Konum","Materialwirtschaft":"Malzeme yönetimi","Mitarbeiter":"Çalışanlar","Quelle":"Kaynak","Herkunft des Leistungsnachweises":"Hizmet belgesinin kaynağı",
"Mitteilungen":"Mesajlar","Monat":"Ay","Monat & Statistik":"Ay & istatistik","Name":"Ad","Name oder PIN falsch.":"Ad veya PIN yanlış.",
"Notfall":"Acil durum","Notfallkontakt":"Acil durum kişisi","Offen":"Açık","PIN wiederholen":"PIN'i tekrarla","Plan":"Plan","Profil":"Profil",
"Rechnungen":"Faturalar","Rechnungs-Nr.":"Fatura no","Resturlaub":"Kalan izin","Rolle":"Rol","Schicht-Tausch":"Vardiya değişimi","Schichten":"Vardiyalar",
"Speichern":"Kaydet","Sprache / Language":"Dil","Stammdaten":"Ana veriler","Startpunkt":"Başlangıç noktası","Status":"Durum","Tag":"Gün","Tage":"gün",
"Telefon":"Telefon","Urlaub":"İzin","Urlaubsanspruch":"İzin hakkı","Von":"Başlangıç","Vorschuss":"Avans","Weiter":"Devam","WhatsApp":"WhatsApp",
"Willkommen":"Hoş geldin","Woche":"Hafta","Wochen":"Haftalar","Wochenbilanz":"Hafta bilançosu","Wochenplan":"Haftalık plan",
"Wochenplan bestätigen":"Haftalık planı onayla","Zeiten erfassen":"Saatleri gir","Zurück":"Geri","Zuschläge":"Zamlar","abbrechen":"iptal",
"abgelehnt":"reddedildi","bearbeiten":"düzenle","eingereicht":"gönderildi","frei":"boş","genehmigt":"onaylandı","gelesen & verstanden ✓":"okudum & anladım ✓",
"hochladen":"yükle","netto":"net","schließen":"kapat","speichern":"kaydet","Tausch":"Değişim","HEUTE":"BUGÜN","Freie Tage:":"Boş günler:",
"digital erfasst ✓":"dijital kaydedildi ✓","⚠ Problem auf dieser Baustelle melden":"⚠ Bu şantiyede sorun bildir",
"✋ Kann nicht — Einsatzleitung informieren":"✋ Gelemiyorum — operasyona haber ver","✓ Plan bestätigt · danke":"✓ Plan onaylandı · teşekkürler",
"📍 Treffpunkt":"📍 Buluşma noktası","👤 Ansprechpartner (Name · Tel · Mail)":"👤 İlgili kişi (ad · tel · e-posta)","🦺 PSA & Kleidung":"🦺 KKD & kıyafet","🛡 Sicherheit":"🛡 Güvenlik",
"MEINE DATEN":"VERİLERİM","MEINE LOHNABRECHNUNGEN":"BORDROLARIM","MEINE NACHWEISE (SEHTEST, TAUGLICHKEIT …)":"BELGELERİM (GÖZ TESTİ, UYGUNLUK …)",
"MEINE VERFÜGBARKEIT — NÄCHSTE 3 WOCHEN":"MÜSAİTLİĞİM — GELECEK 3 HAFTA","PROFILFOTO":"PROFİL FOTOĞRAFI","PIN ÄNDERN":"PIN DEĞİŞTİR",
"SPRACHE, GEBURTSTAG & NOTFALLKONTAKT":"DİL, DOĞUM GÜNÜ & ACİL DURUM KİŞİSİ","URLAUB & STUNDENKONTO":"İZİN & SAAT HESABI","ZUSCHLAG-RECHNER":"ZAM HESAPLAYICI",
"AUFSCHLÜSSELUNG NACH FUNKTION":"GÖREVE GÖRE DAĞILIM","GESAMT — ALLE GELADENEN WOCHEN":"TOPLAM — YÜKLÜ TÜM HAFTALAR",
"VORAUSSICHTLICHER VERDIENST · BRUTTO":"TAHMİNİ KAZANÇ · BRÜT","Verdienst (brutto, geschätzt)":"Kazanç (brüt, tahmini)","Netto-Stunden":"Net saat",
"Gesamt (brutto, geschätzt)":"Toplam (brüt, tahmini)","davon Zuschläge (Nacht / Sonntag / Feiertag …)":"bunun zamları (gece / pazar / tatil …)",
"In der App genehmigt":"Uygulamada onaylandı","PSA vollständig — hiermit bestätigt":"KKD tamam — onaylıyorum","Geschäftsführung anrufen":"Müdürlüğü ara",
"Montag":"Pazartesi","Dienstag":"Salı","Mittwoch":"Çarşamba","Donnerstag":"Perşembe","Freitag":"Cuma","Samstag":"Cumartesi","Sonntag":"Pazar",
"Mo":"Pt","Di":"Sa","Mi":"Ça","Do":"Pe","Fr":"Cu","Sa":"Ct","So":"Pz",
"Storniert":"İptal edildi","Entscheidung offen":"Karar bekliyor","Ausfallschicht bezahlt":"İptal vardiya ücretli","Ausfallschicht unbezahlt":"İptal vardiya ücretsiz",
"Urlaub / Abwesenheit":"İzin / devamsızlık","Krankmeldung (AU)":"Hastalık raporu (AU)","Mitarbeitergespräch":"Çalışan görüşmesi","Schwarzes Brett":"Duyuru panosu",
"Dein Leistungsnachweis wurde geprüft und akzeptiert":"Hizmet belgen (LN) kontrol edildi ve kabul edildi",
"Dein Leistungsnachweis wurde abgelehnt":"Hizmet belgen (LN) reddedildi",
"bitte neu hochladen.":"lütfen yeniden yükle.","danke!":"teşekkürler!","Abbrechen":"İptal","Senden":"Gönder","Jetzt melden":"Şimdi bildir","Anmerkung (optional)":"Not (isteğe bağlı)",

// P2 — bildirim zili & bildirim merkezi
"Benachrichtigungen":"Bildirimler","Zu erledigen":"Yapılacaklar","Infos":"Bilgiler",
"Keine Benachrichtigungen":"Bildirim yok","Alle als gelesen markieren":"Tümünü okundu işaretle",
"Zur Kenntnis genommen":"Görüldü","Ungelesen":"Okunmadı","Zeitraum":"Dönem",
// P2 — üç durumlu onay (MA görünümü + hafta panosu)
"Ganze Woche bestätigen":"Tüm haftayı onayla",
"Geändert — bitte neu bestätigen":"Değişti — lütfen yeniden onayla",
"Neu bestätigen":"Yeniden onayla","neu zu bestätigen":"yeniden onaylanmalı",
"Grund (optional)":"Sebep (isteğe bağlı)","Noch unsicher":"Henüz emin değilim","unsicher":"belirsiz",
"offen":"beklemede","bestätigt":"onaylandı",
"bevorstehend":"yaklaşan",
"Schicht bestätigt ✓":"Vardiya onaylandı ✓",
"Schicht abgelehnt — Einsatzleitung ist informiert":"Vardiya reddedildi — operasyon bilgilendirildi",
"Als unsicher gespeichert":"Belirsiz olarak kaydedildi",
"Alle offenen Schichten bestätigt ✓":"Bekleyen tüm vardiyalar onaylandı ✓",
"Schichten warten auf deine Antwort":"vardiya cevabını bekliyor",
// P2 — kim onaylamadı + WhatsApp yanıtları
"Bestätigungen":"Onaylar","WER HAT NICHT BESTÄTIGT":"KİM ONAYLAMADI",
"Alle erinnern":"Hepsine hatırlat","Erinnerung gesendet":"Hatırlatma gönderildi",
"Plan gesendet":"Plan gönderildi","Plan noch nicht gesendet":"Plan henüz gönderilmedi",
"Deadline":"Son tarih","Stufe":"Seviye","erinnert":"hatırlatıldı",
"Eskalation Teamleitung":"Ekip liderine eskalasyon",
"Rückmeldung erfassen":"Yanıtı kaydet","Antwort aus WhatsApp übernehmen":"WhatsApp yanıtını kaydet",
"Ganze Woche bestätigt":"Tüm hafta onaylandı","Ganze Woche abgelehnt":"Tüm hafta reddedildi",
"Ganze Woche":"Tüm hafta","Schicht":"Vardiya",
"empfangen":"alındı","erfasst von":"kaydeden",
"Konflikt — neuere App-Entscheidung hat Vorrang":"Çakışma — daha yeni uygulama kararı önceliklidir",
"Validieren & übernehmen":"Doğrula & uygula","Verwerfen":"Reddet",
"Keine offenen Rückmeldungen.":"Bekleyen yanıt yok.","Zuletzt entschieden":"Son kararlar",
"validiert":"doğrulandı","verworfen":"reddedildi",
"PLANUNGS-FÄLLE":"PLANLAMA VAKALARI","entschieden":"karara bağlandı",
"Geänderte Schichten bitte neu bestätigen":"Değişen vardiyaları lütfen yeniden onayla",
"Einsatzleitung ist informiert":"operasyon bilgilendirildi",
"Datum":"Tarih","Uhrzeit":"Saat","Ort":"Yer","Treffpunkt":"Buluşma noktası",
"Nur grün bestätigte Schichten zählen in die bestätigten Stunden":"Onaylanan saatlere yalnızca yeşil onaylı vardiyalar sayılır",
"Heute":"Bugün","Jetzt":"Şimdi","überfällig":"gecikmiş","Baustellen-Hinweis":"Şantiye notu",
"Neue Schicht zugewiesen":"Yeni vardiya atandı","Schicht geändert — neu bestätigen":"Vardiya değişti — yeniden onayla",
"Leistungsnachweis abgelehnt":"Hizmet belgesi reddedildi","Lohnabrechnung verfügbar":"Maaş bordrosu hazır",

"BENACHRICHTIGUNGEN":"BİLDİRİMLER","aktiv":"açık",
"Push aufs Handy — Schicht-Zuweisungen, Änderungen und Erinnerungen, auch bei geschlossener App.":"Telefona anlık bildirim — vardiya atamaları, değişiklikler ve hatırlatmalar, uygulama kapalıyken bile.",
"Benachrichtigungen aktivieren":"Bildirimleri aç","Benachrichtigungen deaktivieren":"Bildirimleri kapat",
"Benachrichtigungen aktiviert ✓":"Bildirimler açıldı ✓","Benachrichtigungen ausgeschaltet":"Bildirimler kapatıldı",
"Push-Benachrichtigungen sind aktiv — du wirst sofort informiert, wenn sich dein Plan ändert.":"Anlık bildirimler açık — planın değişir değişmez hemen haberdar olursun.",
"Erhalte eine Nachricht auf dein Handy, sobald sich dein Plan ändert — auch wenn die App geschlossen ist.":"Planın değişir değişmez telefonuna mesaj al — uygulama kapalı olsa bile.",
"Vom Browser blockiert — bitte Benachrichtigungen in den Browser-Einstellungen erlauben.":"Tarayıcı tarafından engellendi — lütfen tarayıcı ayarlarından bildirimlere izin ver.",
"Dieser Browser unterstützt keine Push-Benachrichtigungen. Auf dem iPhone zuerst die App zum Startbildschirm hinzufügen.":"Bu tarayıcı anlık bildirimleri desteklemiyor. iPhone'da önce uygulamayı ana ekrana ekle.",
"Push ist auf diesem Server noch nicht eingerichtet — kommt mit dem neuen Server.":"Bu sunucuda push henüz kurulu değil — yeni sunucuyla birlikte geliyor.",
"Aktivierung fehlgeschlagen":"Etkinleştirme başarısız",

// P3 — Kraftstoff-Anfrage MA (adım adım, bakiye, fiş + OCR) & Stunden sekmesi
"Stunden":"Saatler","NETTO-ARBEITSSTUNDEN":"NET ÇALIŞMA SAATLERİ","VERLAUF":"GEÇMİŞ",
"Geleistete Netto-Stunden (ohne Pausen) — dein Arbeits-Verlauf pro Tag, Woche oder Monat. Storniert & unbezahlte Ausfälle zählen nicht.":"Yapılan net saatler (molasız) — gün, hafta veya ay bazında çalışma geçmişin. İptal edilen & ücretsiz iptaller sayılmaz.",
"Noch keine Einsätze.":"Henüz vardiya yok.","Noch keine Wochen geplant.":"Henüz planlanmış hafta yok.",
"Umwege":"Sapmalar","Umweg":"Sapma","Umweg hinzufügen":"Sapma ekle",
"Wofür brauchst du Kraftstoff?":"Yakıtı ne için istiyorsun?",
"Fahrt zu einem geplanten Einsatz":"Planlı bir vardiyaya gidiş",
"Besonderheit":"Özel durum","Fahrt ohne Schicht — Grund ist Pflicht":"Vardiyasız yolculuk — gerekçe zorunlu",
"Schichten werden geladen …":"Vardiyalar yükleniyor …",
"Keine anstehende Schicht gefunden — wähle Besonderheit und beschreibe die Fahrt.":"Yaklaşan vardiya bulunamadı — Özel durum seç ve yolculuğu açıkla.",
"Grund der Besonderheit (Pflicht)":"Özel durumun gerekçesi (zorunlu)",
"z. B. Material vom Lager zur Baustelle bringen …":"örn. depodan şantiyeye malzeme götürmek …",
"Ziel-Adresse":"Varış adresi","Wohin ging die Fahrt?":"Yolculuk nereyeydi?",
"Von wo startest du?":"Nereden yola çıkıyorsun?","Adresse aus dem Profil übernehmen":"Profildeki adresi kullan",
"Vorausgefüllt aus deinem Profil — für diese Fahrt anpassbar.":"Profilinden önceden dolduruldu — bu yolculuk için değiştirilebilir.",
"Gab es Umwege?":"Sapma oldu mu?",
"Keine Umwege? Einfach weiter. Jeder Umweg braucht Adresse UND Begründung.":"Sapma yok mu? Devam et. Her sapma için adres VE gerekçe gerekir.",
"Adresse des Umwegs":"Sapmanın adresi","Warum dieser Umweg? (Pflicht)":"Bu sapma neden? (zorunlu)",
"Womit bist du gefahren?":"Neyle gittin?","Auto":"Araba",
"Fahrzeug aus dem Fuhrpark":"Filodan araç","Kein Fahrzeug im Fuhrpark hinterlegt — der Typ genügt.":"Filoda kayıtlı araç yok — tip yeterli.",
"Standard-Verbrauch":"Standart tüketim","Dir zugeordnet":"Sana atanmış",
"Hin & zurück?":"Gidiş-dönüş mü?","Hin & zurück":"Gidiş-dönüş","Nur Hinfahrt":"Sadece gidiş",
"Alles prüfen & senden":"Hepsini kontrol et & gönder","… und zurück":"… ve geri",
"wird berechnet …":"hesaplanıyor …","Berechnung folgt (offline eingereicht)":"Hesaplama sonra (çevrimdışı gönderildi)",
"Geschätzter Betrag":"Tahmini tutar","Vorschlag — wird von der Disposition geprüft":"Öneri — sevkiyat tarafından kontrol edilecek",
"Dokument anhängen (optional)":"Belge ekle (isteğe bağlı)","Anfrage senden":"Talebi gönder",
"Anfrage gesendet — die Disposition prüft":"Talep gönderildi — sevkiyat kontrol ediyor",
"Besonderheit: Grund ist Pflicht":"Özel durum: gerekçe zorunlu","Startadresse angeben":"Başlangıç adresini gir",
"Jeder Umweg braucht Adresse und Grund":"Her sapma için adres ve gerekçe gerekir","Fahrzeugtyp wählen":"Araç tipini seç",
"bitte Foto + Betrag einreichen":"lütfen foto + tutar gönder","Beleg fotografieren":"Fişi fotoğrafla",
"Beleg wird gelesen …":"Fiş okunuyor …","Erkannt:":"Algılanan:","Beleg senden":"Fişi gönder",
"Beleg gesendet":"Fiş gönderildi","Differenz":"Fark","wird deinem Konto belastet":"hesabına borç yazılacak",
"Beleg gesendet — danke!":"Fiş gönderildi — teşekkürler!",
"Deine Eingabe zählt — der erkannte Betrag ist nur ein Vorschlag für die Prüfung.":"Senin girişin geçerli — algılanan tutar sadece kontrol için bir öneridir.",
"Mein Kraftstoff-Konto":"Yakıt hesabım",
"Offene Differenz — wird mit der nächsten Freigabe verrechnet, sobald freigeschaltet.":"Açık fark — etkinleştirilirse bir sonraki onaydan düşülür.",
"Verlauf verbergen":"Geçmişi gizle","Verlauf ansehen":"Geçmişi gör",
"Tankbeleg-Differenz":"Yakıt fişi farkı","Aufrechnung":"Mahsup","Korrektur":"Düzeltme","Auszahlung":"Ödeme",
"Wird geladen …":"Yükleniyor …","Noch keine Kraftstoff-Anfrage — starte oben deine erste.":"Henüz yakıt talebi yok — ilkini yukarıdan başlat.",
"angenommen":"kabul edildi","ausgezahlt":"ödendi","Beleg erhalten":"Fiş alındı","abgeschlossen":"tamamlandı",
"Vorschlag":"Öneri","Freigegeben":"Onaylandı","Gesendet":"Gönderildi","Ablehnungsgrund":"Ret gerekçesi","Beleg":"Fiş",
"Der geschätzte Betrag ist ein Vorschlag — die Disposition prüft jede Anfrage und gibt den Betrag frei. Beide Beträge bleiben sichtbar.":"Tahmini tutar bir öneridir — sevkiyat her talebi kontrol eder ve tutarı onaylar. İki tutar da görünür kalır.",
"Zurück zu den Anträgen":"Taleplere geri dön","Meine Anfragen":"Taleplerim","Neue Anfrage":"Yeni talep",

"Anfragen":"Talepler","Belege & Konten":"Fişler & hesaplar","Leitstand (Anfragen & Belege)":"Kumanda masası (talepler & fişler)","Auswertung (Wochen-Tabelle)":"Analiz (haftalık tablo)",
"ANFRAGEN — FREIGABE":"TALEPLER — ONAY","Keine Kraftstoff-Anfragen.":"Yakıt talebi yok.",
"Freigegebenen Betrag angeben":"Onaylanan tutarı girin","Bearbeitungs-Notiz ist Pflicht":"İşlem notu zorunludur",
"Anfrage abgelehnt — der Mitarbeiter wurde benachrichtigt":"Talep reddedildi — çalışan bilgilendirildi","Ablehnungsgrund ist Pflicht":"Ret gerekçesi zorunludur",
"Bearbeitungs-Notiz (Pflicht — dokumentiert die Annahme)":"İşlem notu (zorunlu — onayı belgeler)",
"z. B. Materialfahrt bestätigt, Betrag auf Standardroute angepasst …":"örn. malzeme seferi onaylandı, tutar standart rotaya göre düzeltildi …",
"Annehmen & senden":"Onayla & gönder","Ablehnungsgrund (Pflicht — der Mitarbeiter sieht ihn)":"Ret gerekçesi (zorunlu — çalışan bunu görür)",
"z. B. Privatfahrten werden nicht erstattet …":"örn. özel yolculuklar karşılanmaz …","Annehmen":"Onayla","Betrag angeben":"Tutarı girin",
"Reihenfolge: älteste offene Anfrage zuerst. Beide Beträge bleiben dauerhaft gespeichert — der Vorschlag ist eine Rechenhilfe, freigegeben wird, was du einträgst.":"Sıralama: en eski açık talep önce. Her iki tutar da kalıcı olarak saklanır — öneri bir hesap yardımıdır, onaylanan senin girdiğindir.",
"Dokument":"Belge","Chat zur Transaktion":"İşlem sohbeti","Noch keine Nachrichten zu dieser Transaktion.":"Bu işlem için henüz mesaj yok.",
"Nachricht schreiben …":"Mesaj yaz …","geprüfter Betrag":"kontrol edilen tutar","Konto":"Hesap","Prüfung":"Kontrol",
"du entscheidest, welcher Betrag gilt":"hangi tutarın geçerli olduğuna sen karar verirsin","Eingabe Mitarbeiter":"Çalışan girişi","OCR gelesen":"OCR okuması","Abweichung":"Sapma","Beleg-Foto":"Fiş fotoğrafı",
"Eingabe übernommen":"Giriş kabul edildi","Eingabe behalten":"Girişi koru","OCR übernommen":"OCR kabul edildi","OCR übernehmen":"OCR'yi kabul et","Korrigieren":"Düzelt","Manuell korrigiert":"Elle düzeltildi",
"Der OCR-Wert ist nur ein Vorschlag — er wird nie automatisch übernommen. Liegt der geprüfte Betrag unter dem gesendeten, wird die Differenz dem Mitarbeiter-Konto belastet (bereits Verbuchtes wird korrigiert).":"OCR değeri yalnızca bir öneridir — asla otomatik uygulanmaz. Kontrol edilen tutar gönderilenin altındaysa fark çalışanın hesabına borç yazılır (önceden kaydedilenler düzeltilir).",
"Beleg fehlt seit":"Fiş şu süredir eksik:","Tagen":"gün","Erinnern":"Hatırlat","Erinnerung ohne Blockade — neue Anfragen bleiben möglich.":"Engelleme olmadan hatırlatma — yeni talepler mümkün kalır.",
"NOCH NICHT FREIGEGEBEN":"HENÜZ ONAYLANMADI","FREIGEGEBEN — BELEG FEHLT":"ONAYLANDI — FİŞ EKSİK","BELEG ERHALTEN — PRÜFUNG":"FİŞ ALINDI — KONTROL","ABGESCHLOSSEN":"TAMAMLANDI",
"Anfrage(n) warten auf Freigabe — Reiter „Anfragen“.":"talep onay bekliyor — «Talepler» sekmesi.","Nichts in dieser Stufe.":"Bu aşamada bir şey yok.",
"MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG":"ÇALIŞAN HESAPLARI — BAKİYELER & MAHSUP","Aufrechnung freigeschaltet":"Mahsup etkinleştirildi","Aufrechnung gestoppt":"Mahsup durduruldu",
"Keine Bewegungen.":"Hareket yok.","Noch keine Konten oder Bewegungen.":"Henüz hesap veya hareket yok.",
"Negativer Saldo = offene Tankbeleg-Differenzen. Freigeschaltete Aufrechnung zieht den Saldo automatisch von der NÄCHSTEN Freigabe ab — pro Mitarbeiter steuerbar.":"Negatif bakiye = açık fiş farkları. Etkin mahsup, bakiyeyi otomatik olarak SONRAKİ onaydan düşer — çalışan başına ayarlanabilir.",
"geprüft":"kontrol edildi","Eingabe/Korrektur des Prüfers":"Kontrolörün girişi/düzeltmesi","Jahr":"Yıl",
"BERICHT — BAUSTELLEN vs BESONDERHEITEN":"RAPOR — ŞANTİYELER vs ÖZEL DURUMLAR","Baustellen (mit Schicht)":"Şantiyeler (vardiyalı)","Besonderheiten":"Özel durumlar",
"Freigegeben gesamt":"Toplam onaylanan","noch ohne Freigabe":"henüz onaysız","Summe":"Toplam",
"Abgelehnte Anfragen kosten nichts und fließen nicht ein. „Vorschlag“ = Summe der berechneten Schätzungen, „Freigegeben“ = Summe der von dir fixierten Beträge — auf den Cent.":"Reddedilen talepler maliyet oluşturmaz ve hesaba katılmaz. «Öneri» = hesaplanan tahminlerin toplamı, «Onaylanan» = senin belirlediğin tutarların toplamı — kuruşu kuruşuna.",
"Nur Lesen — der Wochenplan wird von der Einsatzplanung gepflegt. Deine Spalte: „mit Auto“ 🚗 (im Kasten-Detail änderbar).":"Salt okunur — haftalık plan sevkiyat planlaması tarafından yönetilir. Senin sütunun: «arabalı» 🚗 (kutu detayında değiştirilebilir).",

"PLAN DER WOCHE (LESEN) — NUR MITARBEITER MIT AUTO":"HAFTA PLANI (OKUMA) — SADECE ARABALI ÇALIŞANLAR",
"ohne Anfrage":"talepsiz","freigegeben":"onaylandı","Beleg fehlt":"Fiş eksik","Beleg da":"Fiş alındı",
"Anfrage eingereicht":"Talep gönderildi","Anfrage abgelehnt":"Talep reddedildi",
"Einsätze mit Auto":"arabalı görev","mit freigegebener Anfrage":"onaylı taleple","Beleg(e) fehlen":"fiş eksik",
"Keine Auto-Einsätze in diesem Zeitraum.":"Bu dönemde arabalı görev yok.",
"Nur die Mitarbeiter mit Auto — nicht der ganze Plan. Jede freigegebene Anfrage braucht ihren Tankbeleg; fehlende Belege stehen rot markiert.":"Sadece arabalı çalışanlar — tüm plan değil. Onaylanan her talebin yakıt fişi olmalı; eksik fişler kırmızı işaretlidir.",
"Verbrauch Bus l/100 km":"Minibüs tüketimi l/100 km","aus Anfrage":"talepten","Umweg(e)":"sapma",
"BESONDERE FAHRTEN (OHNE SCHICHT) — FREIGEGEBEN":"ÖZEL YOLCULUKLAR (VARDİYASIZ) — ONAYLI","Route":"Güzergâh","Summe Besondere Fahrten":"Özel yolculuklar toplamı",
"Keine Fahrten in diesem Zeitraum.":"Bu dönemde yolculuk yok.",
"Klicken: Fahrten mit Start, Umwegen und Ziel anzeigen":"Tıkla: başlangıç, sapmalar ve hedefle yolculukları göster",
"FAHRTEN IM ZEITRAUM":"DÖNEMDEKİ YOLCULUKLAR",
"Die Zahlen sind DYNAMISCH: jede genehmigte Anfrage — mit ihren Umwegen, ihrem Start- und Endpunkt — verändert den jeweiligen Volet (Baustellen oder Besonderheiten). Zeile anklicken zeigt die echten Routen.":"Rakamlar DİNAMİKTİR: onaylanan her talep — sapmaları, başlangıç ve bitiş noktasıyla — ilgili bölümü (şantiyeler veya özel durumlar) değiştirir. Satıra tıklamak gerçek güzergâhları gösterir."
,
"Fuhrpark":"Filo","FUHRPARK — FAHRZEUGE":"FİLO — ARAÇLAR",
"Fahrzeug hinzufügen":"Araç ekle","Fahrzeug bearbeiten":"Aracı düzenle",
"Kennzeichen":"Plaka","Bezeichnung (z. B. VW Caddy)":"Ad (örn. VW Caddy)","Fahrzeugtyp":"Araç tipi",
"Eigener Verbrauch l/100 km (leer = Einstellung/Standard)":"Özel tüketim l/100 km (boş = ayar/standart)",
"TÜV bis":"TÜV bitiş","Notiz (optional)":"Not (isteğe bağlı)",
"verfügbar":"müsait","unterwegs":"yolda","Werkstatt":"Serviste","stillgelegt":"kullanım dışı",
"niemand zugeordnet":"kimseye atanmadı","Zuordnung ändern":"Atamayı değiştir",
"— niemand (Fahrzeug freigeben) —":"— kimse (aracı serbest bırak) —",
"Historie":"Geçmiş","Keine Zuordnungs-Historie.":"Atama geçmişi yok.","seit":"şu tarihten beri:",
"EINSTELLUNGEN — VERBRAUCH (AUTO & BUS)":"AYARLAR — TÜKETİM (ARABA & OTOBÜS)",
"Auto l/100 km":"Araba l/100 km","Bus l/100 km":"Otobüs l/100 km","Einstellung":"Ayar",
"Leer = Standard (Auto 8 · Bus 12). Ein eigener Wert am Fahrzeug hat immer Vorrang.":"Boş = standart (araba 8 · otobüs 12). Araca özel değer her zaman önceliklidir.",
"Einstellungen gespeichert":"Ayarlar kaydedildi","Fahrzeug gespeichert":"Araç kaydedildi","Zuordnung gespeichert":"Atama kaydedildi",
"Noch keine Fahrzeuge — lege das erste an.":"Henüz araç yok — ilkini oluştur.",
"TÜV-Ampel: grün > 30 Tage · orange ≤ 30 · rot ≤ 7 oder abgelaufen.":"TÜV lambası: yeşil > 30 gün · turuncu ≤ 30 · kırmızı ≤ 7 veya süresi geçmiş.",
"Die Zuordnung ist historisiert — jeder Wechsel schließt die alte Periode und öffnet eine neue.":"Atamalar geçmişe kaydedilir — her değişiklik eski dönemi kapatır ve yenisini açar.",
"Kennzeichen ist Pflicht":"Plaka zorunludur","Verbrauch muss größer 0 sein":"Tüketim 0'dan büyük olmalı",
"Kennzeichen bereits vergeben":"Plaka zaten kullanımda","Unbekannter Status":"Bilinmeyen durum","Fahrzeug nicht gefunden":"Araç bulunamadı",
"Angefordert":"İstendi","Eingereicht":"Gönderildi","Akzeptiert":"Kabul edildi",
"Leistungsnachweis(e) abgelehnt — bitte korrigieren":"Hizmet belgesi reddedildi — lütfen düzeltin",
"Leistungsnachweis(e) angefordert — bitte hochladen":"Hizmet belgesi istendi — lütfen yükleyin",
"Leistungsnachweis hochgeladen — danke!":"Hizmet belgesi yüklendi — teşekkürler!",
"Bereits geprüft — kann nicht entfernt werden":"Zaten kontrol edildi — kaldırılamaz",
"Upload entfernt":"Yükleme kaldırıldı",
"offene Nachweise — bitte hochladen bzw. korrigieren":"bekleyen belgeler — lütfen yükleyin veya düzeltin",
"Alles erledigt — keine offenen Leistungsnachweise.":"Her şey tamam — bekleyen hizmet belgesi yok.",
"Für dich als Sakra sind aktuell keine Schichten mit Leistungsnachweis geplant.":"Sakra olarak şu anda hizmet belgesi gereken bir vardiyan planlanmadı.",
"Nachweis ansehen":"Belgeyi görüntüle","Leistungsnachweis hochladen":"Hizmet belgesi yükle",
"Korrigieren & neu hochladen":"Düzelt & yeniden yükle",
"Wird vom LN-Management geprüft":"LN yönetimi tarafından kontrol ediliyor",
"neu hochladen":"yeniden yükle","Wird hochgeladen …":"Yükleniyor …",
"Akzeptiert — LN auf der Baustelle gesetzt":"Kabul edildi — LN şantiyede işaretlendi",
"Zu jeder Schicht, in der du Sakra bist, wird dein Leistungsnachweis angefordert. Lade ein Foto oder PDF hoch; das LN-Management prüft und hakt den LN auf der Baustelle ab.":"Sakra olduğun her vardiya için hizmet belgen istenir. Bir fotoğraf veya PDF yükle; LN yönetimi kontrol eder ve LN'yi şantiyede işaretler.",
"Datei nicht gefunden":"Dosya bulunamadı"
};
I18N.pl={"Treffpunkt übernehmen":"Przejmij miejsce zbiórki","Treffpunkt der Baustelle":"Miejsce zbiórki budowy","Mehrere Treffpunkte — bitte wählen":"Kilka miejsc zbiórki — proszę wybrać","Doppelter Tankbeleg":"Zduplikowany paragon paliwowy","Möglicher Doppelbeleg":"Możliwy duplikat","Doppel":"Duplikat","Zu prüfen":"Do sprawdzenia","Unterkunft suchen":"Znajdź zakwaterowanie","Unterkunft freigegeben":"Zakwaterowanie zatwierdzone","Nächte":"nocy","Nachfassen: Anfrage wartet auf Antwort":"Przypomnienie: wniosek czeka na odpowiedź","Das Qualitätsmanagement erinnert an diese offene Anfrage.":"Dział jakości przypomina o tym otwartym wniosku.","Seit 48 Werkstunden ohne Antwort":"Brak odpowiedzi od 48 godzin roboczych","Seit 96 Werkstunden ohne Antwort":"Brak odpowiedzi od 96 godzin roboczych",
"ohne Status":"bez statusu",
"Eigener Status":"Własny status",
"Hinzufügen":"Dodaj",
"Dieses Material steht mit seiner Menge, aber ohne Statuswort":"Ten materiał występuje z ilością, ale bez słowa statusu",
"Adressen":"Adresy","BAUSTELLEN-ADRESSEN":"ADRESY BUDÓW","Adressen erfasst":"adresów wprowadzono",
"Vollständige Adresse je Baustelle (Straße, PLZ, Ort) → genauere km-Schätzung. Gilt für ALLE Wochen, auch künftige.":"Pełny adres na budowę (ulica, kod, miasto) → dokładniejsze oszacowanie km. Dotyczy WSZYSTKICH tygodni, także przyszłych.",
"Vollständige Adresse (Straße Nr., PLZ Ort)":"Pełny adres (ulica nr, kod miasto)",
"Genutzt für die km-Berechnung (Wohnort Mitarbeiter → Baustelle, Hin & Rück). Je genauer die Adresse, desto genauer der Kraftstoff. Eine für eine Woche gesetzte Kasten-Adresse hat Vorrang.":"Używane do obliczenia km (dom pracownika → budowa, tam i z powrotem). Im dokładniejszy adres, tym dokładniejsze paliwo. Adres wpisany w komórce tygodnia ma pierwszeństwo.",
"Noch keine Baustellen — zuerst einen Einsatzplan importieren.":"Brak budów — najpierw zaimportuj plan.",
"Importierte Dateien":"Zaimportowane pliki","insgesamt":"łącznie",
"Noch kein Einsatzplan geladen — importiere deine Excel-Datei, um zu starten.":"Brak wczytanego planu — zaimportuj plik Excel, aby zacząć.",

"Zugang gelöscht":"Dostęp usunięty",
"Diesen Zugang endgültig löschen? Die Person kann sich danach nicht mehr anmelden.":"Trwale usunąć ten dostęp? Ta osoba nie będzie mogła się już zalogować.",
"Login-Zugang dieser Person löschen? Der Mitarbeiter bleibt in der Liste, kann sich aber nicht mehr anmelden.":"Usunąć dostęp logowania tej osoby? Pracownik pozostaje na liście, ale nie będzie mógł się zalogować.",

"JOSAN FOLGEN":"OBSERWUJ JOSAN",
"Bleib mit Josan-Bahnbetrieb in Verbindung — Neuigkeiten, Einblicke und mehr.":"Bądź w kontakcie z Josan-Bahnbetrieb — nowości, kulisy i więcej.",
"JOSAN — SOZIALE MEDIEN":"JOSAN — MEDIA SPOŁECZNOŚCIOWE",
"Links zu Facebook, Instagram & TikTok. Erscheinen im Profil jedes Mitarbeiters unter „Josan folgen“ — leer lassen = ausgeblendet.":"Linki do Facebooka, Instagrama i TikToka. Widoczne w profilu każdego pracownika w sekcji „Obserwuj Josan” — puste = ukryte.",

"+49 …":"+49 …",
"ab":"od",
"abgelaufen":"wygasło",
"Aktivieren":"Aktywuj",
"Alle empfangenen Dateien (Krankmeldungen, Leistungsnachweise, Lohn) auf einmal löschen, oder den lokalen App-Cache leeren. Plan, Namen und Status in der Datenbank bleiben immer erhalten.":"Usuń naraz wszystkie odebrane pliki (zwolnienia lekarskie, potwierdzenia pracy, płace) lub wyczyść lokalną pamięć podręczną aplikacji. Plan, nazwiska i status w bazie danych zawsze pozostają zachowane.",
"Alle empfangenen Uploads löschen":"Usuń wszystkie odebrane pliki",
"Alle nicht angepinnten Beiträge im Team-Feed löschen? Angepinnte Mitteilungen bleiben erhalten.":"Usunąć wszystkie nieprzypięte wpisy w Team-Feed? Przypięte wiadomości pozostaną.",
"Alle Upload-Dateien gelöscht":"Usunięto wszystkie przesłane pliki",
"Alle Wochen, in denen der Mitarbeiter gearbeitet hat.":"Wszystkie tygodnie, w których pracownik pracował.",
"Alles beginnt bei der Baustelle — je Baustelle laufen ⬇ Einnahmen und ⬆ Ausgaben (Stundenlohn der Beteiligten inkl. Zuschläge · Kraftstoff der Baustelle · Pauschalen · reale Ausgaben) parallel; Tag für Tag entsteht daraus Gewinn oder Verlust. Erlös zuordnen: AUTOMATISCH — Rechnungs-Nr. am Kasten (aus der Excel gelesen oder hier eingetragen) holt die Beträge aus der stillen Rechnungsausgang-Datenbank. Oder MANUELL — Nr. + Betrag für den Einsatzzeitraum. Verteilung pro-rata der Netto-Stunden je Tag; was eine Baustelle verbraucht, wird für die anderen abgezogen.":"Wszystko zaczyna się od budowy — dla każdego Chantier równolegle biegną ⬇ przychody i ⬆ wydatki (stawka godzinowa uczestników wraz z dodatkami · paliwo Chantier · ryczałty · realne wydatki); dzień po dniu powstaje z tego zysk lub strata. Przypisanie przychodu: AUTOMATYCZNIE — nr faktury na kafelku (odczytany z Excela lub wpisany tutaj) pobiera kwoty z cichej bazy danych rejestru faktur. Albo RĘCZNIE — nr + kwota za okres zmiany. Podział pro-rata według godzin netto na dzień; to, co zużywa jeden Chantier, jest odejmowane pozostałym.",
"An":"Do",
"An das Team gesendet":"Wysłano do zespołu",
"An das Team senden":"Wyślij do zespołu",
"Angepinnte Mitteilungen":"Przypięte wiadomości",
"Anpinnen":"Przypnij",
"Antippen zum Wechseln: frei → ✚ möchte gern arbeiten → ✕ nicht verfügbar. Die Disposition sieht das live bei der Planung.":"Dotknij, aby zmienić: wolne → ✚ chętnie do pracy → ✕ niedostępny. Dyspozycja widzi to na żywo podczas planowania.",
"Antwort schreiben …":"Napisz odpowiedź …",
"Antworten":"Odpowiedz",
"App-Cache leeren & neu laden":"Wyczyść pamięć podręczną i przeładuj",
"App-Cache leeren und neu laden? Deine Daten in der Datenbank bleiben erhalten.":"Wyczyścić pamięć podręczną aplikacji i przeładować? Twoje dane w bazie danych pozostaną zachowane.",
"Ausbildung, PSA/Kleidung, Verpflegung, Fahrzeug (Leasing/Versicherung/Steuer), … als Pauschale. Umlage automatisch auf die Einsätze. Reale Ausgaben derselben Kategorie zählen NICHT doppelt — sie laufen in den Deckungs-Vergleich unten.":"Szkolenie, ŚOI/odzież, wyżywienie, pojazd (leasing/ubezpieczenie/podatek), … jako ryczałt. Rozłożenie automatycznie na zmiany. Realne wydatki tej samej kategorii NIE liczą się podwójnie — trafiają do porównania pokrycia poniżej.",
"Automatisch formuliert aus den Zahlen — kopieren, drucken oder an die Chefin senden.":"Automatycznie sformułowane z liczb — skopiuj, wydrukuj lub wyślij do szefowej.",
"Automatisch geprüft: Plan gesendet · von allen bestätigt · LN & RE vollständig. Manuell: abgerechnet.":"Automatycznie sprawdzane: plan wysłany · potwierdzony przez wszystkich · LN i RE kompletne. Ręcznie: rozliczono.",
"Baustellen-Tage ohne LO-Haken: hier prüfen und direkt freigeben — Kernaufgabe der Lohnbuchhaltung.":"Dni budowy bez haczyka LO: sprawdź tutaj i od razu zwolnij — kluczowe zadanie księgowości płac.",
"bearbeitet":"edytowano",
"Beitrag wirklich löschen?":"Na pewno usunąć wpis?",
"Bezeichnung (z. B. Sehtest G25, ärztliches Attest …)":"Nazwa (np. badanie wzroku G25, zaświadczenie lekarskie …)",
"Datei (optional)":"Plik (opcjonalnie)",
"Deaktivieren":"Dezaktywuj",
"Deine Infos sehen deine Kolleginnen und Kollegen der Disposition im Showroom und in Nachrichten. Die Rolle wird von Administrator/Geschäftsführung vergeben.":"Twoje informacje widzą koleżanki i koledzy z dyspozycji w Showroom oraz w wiadomościach. Rola jest przydzielana przez administratora/zarząd.",
"DEMO-MODUS":"TRYB DEMO",
"Demo-Modus beenden":"Zakończ tryb demo",
"Demo-Modus starten":"Uruchom tryb demo",
"Demo-Modus starten? Die App zeigt Beispiel-Daten. Deine echten Daten bleiben unberührt.":"Uruchomić tryb demo? Aplikacja pokaże przykładowe dane. Twoje prawdziwe dane pozostaną nienaruszone.",
"Der Browser-Speicher ist begrenzt. „Freigeben“ löscht nur die Dateien — Status, Namen und Nachweise (wer/wann/geprüft) bleiben dauerhaft erhalten.":"Pamięć przeglądarki jest ograniczona. „Zwolnij” usuwa tylko pliki — status, nazwiska i potwierdzenia (kto/kiedy/sprawdzone) pozostają trwale zachowane.",
"Die eigene Rolle kann nicht geändert werden":"Nie można zmienić własnej roli",
"Diese Nachricht löschen?":"Usunąć tę wiadomość?",
"DISPOSITION-ZUGÄNGE — TEAM-ROLLEN":"DOSTĘPY DYSPOZYCJI — ROLE ZESPOŁU",
"du":"ty",
"Du":"Ty",
"Eigene Nachrichten kannst du 30 Minuten lang bearbeiten oder löschen.":"Własne wiadomości możesz edytować lub usunąć przez 30 minut.",
"Eine Angabe pro Zeile. Links: Kleidung & Ausrüstung (PSA) · Rechts: Sicherheits-Hinweise. Leer lassen = Standardliste. Erscheint beim Mitarbeiter im Plan, in der Nächste-Schicht-Karte und im Kalender-Wecker — je nach Funktion.":"Jeden wpis na wiersz. Po lewej: odzież i wyposażenie (ŚOI) · Po prawej: wskazówki bezpieczeństwa. Pozostaw puste = lista domyślna. Pojawia się u pracownika w planie, na karcie następnej zmiany i w budziku kalendarza — zależnie od funkcji.",
"Einladen":"Zaproś",
"Einladung gesendet":"Zaproszenie wysłane",
"Empfänger":"Odbiorca",
"Empfänger wählen":"Wybierz odbiorcę",
"entfernen":"usuń",
"Feed leeren":"Wyczyść Feed",
"Foto":"Zdjęcie",
"Ganzes Team":"Cały zespół",
"Geleistete Netto-Stunden (ohne Pausen) je geladener Woche — erkennbar, ob Auslastung wächst oder fällt.":"Przepracowane godziny netto (bez przerw) na wczytany tydzień — widać, czy obłożenie rośnie, czy spada.",
"Gespeichert":"Zapisano",
"Grundlage des Feiertagszuschlags — Datum ergänzen oder entfernen (Format JJJJ-MM-TT).":"Podstawa dodatku świątecznego — dodaj lub usuń datę (format RRRR-MM-DD).",
"Guten Abend":"Dobry wieczór",
"Guten Morgen":"Dzień dobry",
"Guten Tag":"Dzień dobry",
"Hallo":"Cześć",
"Im Demo-Modus deaktiviert":"Wyłączone w trybie demo",
"Je Baustelle: Haken setzen (z. B. per WhatsApp erhalten) oder direkt den Sakra der Schicht anschreiben.":"Dla każdej budowy: zaznacz haczyk (np. otrzymano przez WhatsApp) lub napisz bezpośrednio do Sakry zmiany.",
"Jede Markierung = eine geladene Woche. Grün = eingegangene Einnahmen (bezahlt), Gold = Gewinn der Woche. Werte an der Achse in €; Punkt antippen zeigt den genauen Betrag.":"Każdy znacznik = jeden wczytany tydzień. Zielony = wpłacone przychody (opłacone), złoty = zysk tygodnia. Wartości na osi w €; dotknij punktu, aby zobaczyć dokładną kwotę.",
"Jede Regel: Prozentsatz aufs Grundgehalt der Funktion, minutengenau. Nacht = Zeitfenster (auch über Mitternacht, Beginn/Ende frei) · Wochentag(e) = z. B. Sonntag, optional mit Zeitfenster · Feiertage = Datumsliste unten · Regeln addieren sich (Nacht + Sonntag möglich). Ausfall (bezahlt) = Grundlohn ohne Zuschläge.":"Każda reguła: procent od płacy podstawowej funkcji, co do minuty. Noc = przedział czasu (także po północy, początek/koniec dowolne) · Dzień(dni) tygodnia = np. niedziela, opcjonalnie z przedziałem czasu · Święta = lista dat poniżej · Reguły sumują się (noc + niedziela możliwe). Odwołanie (płatne) = płaca podstawowa bez dodatków.",
"Kalendermonat · Grundlohn = Netto-Stunden × Stundenlohn je Funktion · Zuschläge nach den Regeln (Tab oben). Storniert & Ausfall (unbezahlt/offen) zählen nicht · Ausfall (bezahlt) = Grundlohn ohne Zuschläge. Zeile anklicken = alle Einsätze.":"Miesiąc kalendarzowy · Płaca podstawowa = godziny netto × stawka godzinowa dla funkcji · Dodatki według reguł (zakładka powyżej). Anulowane i odwołane (bezpłatne/otwarte) nie liczą się · Odwołanie (płatne) = płaca podstawowa bez dodatków. Kliknij wiersz = wszystkie zmiany.",
"Kategorien mit Pauschale zählen nicht doppelt — sie speisen den Deckungs-Vergleich. Monatlich oder einmalig (auch zukünftig = geplant).":"Kategorie z ryczałtem nie liczą się podwójnie — zasilają porównanie pokrycia. Miesięcznie lub jednorazowo (także przyszłe = zaplanowane).",
"Kein Konto":"Brak konta",
"Keine Dateien zum Löschen":"Brak plików do usunięcia",
"Kopie (CC)":"Kopia (CC)",
"Kunde je Einsatztag aus dem Wochenplan. Anteil = Abhängigkeit vom Kunden.":"Klient na dzień zmiany z planu tygodnia. Udział = zależność od klienta.",
"LN-Status gespeichert":"Status LN zapisany",
"löschen":"usuń",
"Lösen":"Odepnij",
"Material, dessen letzter Stand älter als 7 Tage ist und noch „auf Baustelle“ oder „bei Mitarbeiter“ steht — nie zurückgebucht.":"Materiał, którego ostatni stan jest starszy niż 7 dni i wciąż figuruje jako „na budowie” lub „u pracownika” — nigdy nie zwrócony.",
"Mein Zugang":"Mój dostęp",
"Mindestens 6 Zeichen. Ändert dein Login-Passwort.":"Co najmniej 6 znaków. Zmienia hasło logowania.",
"Mit Ablaufdatum hinterlegen — die Disposition wird 30 Tage vor Ablauf automatisch gewarnt.":"Zapisz z datą wygaśnięcia — dyspozycja zostanie automatycznie ostrzeżona 30 dni przed wygaśnięciem.",
"Mitarbeiter-Ansicht":"Widok pracownika",
"Nachricht an das ganze Team …":"Wiadomość do całego zespołu …",
"Nachricht eingeben":"Wpisz wiadomość",
"Nachrichten, bei denen du Empfänger, in Kopie oder Absender bist.":"Wiadomości, w których jesteś odbiorcą, w kopii lub nadawcą.",
"NACHWEISE & ZERTIFIKATE JE MITARBEITER":"ZAŚWIADCZENIA I CERTYFIKATY WEDŁUG PRACOWNIKA",
"neu":"nowy",
"NEUE NACHRICHT":"NOWA WIADOMOŚĆ",
"Neuer Mitarbeiter (Einrichtung)":"Nowy pracownik (konfiguracja)",
"Neues Passwort":"Nowe hasło",
"noch":"jeszcze",
"Öffentlicher Austausch der ganzen Disposition — alle Zugänge sehen alles.":"Publiczna wymiana całej dyspozycji — wszystkie dostępy widzą wszystko.",
"ohne Ablauf":"bez wygaśnięcia",
"Optional …":"Opcjonalnie …",
"Passwort ändern":"Zmień hasło",
"Passwort anzeigen":"Pokaż hasło",
"Passwort geändert":"Hasło zmienione",
"Passwort speichern":"Zapisz hasło",
"Passwort: mindestens 6 Zeichen":"Hasło: co najmniej 6 znaków",
"Passwörter stimmen nicht überein":"Hasła nie są zgodne",
"Pause":"Przerwa",
"PAUSENREGEL — FREI WÄHLBAR":"REGUŁA PRZERW — DOWOLNIE WYBIERALNA",
"PDF oder Foto (max. ~2,5 MB). Der Mitarbeiter sieht sie sofort in seinem Profil.":"PDF lub zdjęcie (maks. ~2,5 MB). Pracownik zobaczy je od razu w swoim profilu.",
"Personen":"Osoby",
"Privat":"Prywatne",
"Privat auswählen":"Wybierz prywatne",
"Privat senden":"Wyślij prywatnie",
"Private Nachricht …":"Wiadomość prywatna …",
"Private Nachricht gesendet":"Wysłano wiadomość prywatną",
"PRIVATE NACHRICHTEN":"WIADOMOŚCI PRYWATNE",
"Profilfoto entfernt":"Usunięto zdjęcie profilowe",
"RECHNUNGSAUSGANG — STILLE DATENBANK":"REJESTR FAKTUR — CICHA BAZA DANYCH",
"Rolle geändert":"Rola zmieniona",
"Rolle zuweisen":"Przypisz rolę",
"Schöne Nacht":"Dobrej nocy",
"Schreib dem ganzen Team (öffentlicher Showroom) oder privat an bestimmte Personen und/oder Funktionen — mit optionaler Kopie.":"Napisz do całego zespołu (publiczny Showroom) lub prywatnie do wybranych osób i/lub funkcji — z opcjonalną kopią.",
"Sehtest, Tauglichkeit, ärztliche Atteste / Krankenhaus-Zertifikate, Schulungen … Mit Ablaufdatum pflegen — 30 Tage vor Ablauf warnt das Cockpit automatisch. Der Mitarbeiter sieht seine Nachweise im Profil.":"Badanie wzroku, zdolność, zaświadczenia lekarskie / certyfikaty szpitalne, szkolenia … Utrzymuj z datą wygaśnięcia — 30 dni przed wygaśnięciem kokpit ostrzega automatycznie. Pracownik widzi swoje zaświadczenia w profilu.",
"Standard":"Standard",
"Startadresse":"Adres startowy",
"Startpunkt/Adresse und Telefon kannst du selbst pflegen — die Änderung landet sofort in den Stammdaten der Disposition (auch Basis der Kraftstoff-Berechnung).":"Punkt startowy/adres i telefon możesz aktualizować samodzielnie — zmiana trafia od razu do danych podstawowych dyspozycji (także podstawa obliczania paliwa).",
"Status gesetzt: fehlt":"Ustawiono status: brak",
"Std. = Standardsatz. Leere Funktions-Felder nutzen den Standardsatz. Grundlage der Verdienst-Schätzung in Monat/Statistik und beim Mitarbeiter.":"Std. = stawka standardowa. Puste pola funkcji używają stawki standardowej. Podstawa szacowania zarobku w Miesiąc/Statystyki oraz u pracownika.",
"Stufe entfernen":"Usuń poziom",
"Stufe hinzufügen":"Dodaj poziom",
"TEAM & ROLLEN":"ZESPÓŁ I ROLE",
"Team-Feed":"Team-Feed",
"TEAM-FEED":"TEAM-FEED",
"Umgezogen: Team-Rollen einladen, zuweisen und verwalten jetzt gebündelt im Bereich Mein Konto.":"Przeniesiono: zapraszanie, przypisywanie i zarządzanie rolami zespołu teraz w jednym miejscu w sekcji Moje konto.",
"Upload durch den Sakra der Schicht (ohne Sakra: das ganze Team). „Geprüft“ setzt automatisch den LN-Haken des Tages. Dateiname beim Download: LN_Baustelle_Datum.":"Przesłanie przez Sakrę zmiany (bez Sakry: cały zespół). „Sprawdzone” automatycznie ustawia haczyk LN dnia. Nazwa pliku przy pobieraniu: LN_Baustelle_Datum.",
"verbergen":"ukryj",
"Vor- und Nachname":"Imię i nazwisko",
"WARTUNG · CACHE & UPLOADS":"KONSERWACJA · PAMIĘĆ PODRĘCZNA I PRZESŁANE PLIKI",
"Was würde eine Schicht bringen? Datum + Zeiten wählen — Nacht-, Sonntags- & Feiertagsregeln kommen live aus den Firmeneinstellungen.":"Ile przyniosłaby zmiana? Wybierz datę + godziny — reguły nocne, niedzielne i świąteczne pobierane na żywo z ustawień firmy.",
"Was wurde wann, wo, in welchem Zustand bearbeitet — Woche für Woche (neueste zuerst).":"Co, kiedy, gdzie i w jakim stanie zostało przetworzone — tydzień po tygodniu (najnowsze pierwsze).",
"Wiederholen":"Powtórz",
"Zeigt Beispiel-Daten zum Vorführen & Testen. Änderungen im Demo-Modus werden NICHT gespeichert und berühren die echten Daten nicht — nur Administrator & Geschäftsführung.":"Pokazuje przykładowe dane do prezentacji i testów. Zmiany w trybie demo NIE są zapisywane i nie dotykają prawdziwych danych — tylko administrator i zarząd.",
"Zugänge der Disposition: neue Rolle per E-Mail einladen, die Rolle eines bestehenden Zugangs ändern, Passwort zurücksetzen oder Zugang deaktivieren. Zugang nur auf Einladung — niemand kann sich selbst registrieren.":"Dostępy dyspozycji: zaproś nową rolę przez e-mail, zmień rolę istniejącego dostępu, zresetuj hasło lub dezaktywuj dostęp. Dostęp tylko na zaproszenie — nikt nie może zarejestrować się samodzielnie.",
"Zurück zur Liste":"Powrót do listy",

"+ Ausgabe":"+ Wydatek","+ Feiertag":"+ Święto","Abw. bez.":"Nieob. płatne","Bezahlte Abwesenheiten (Urlaub, Krank, UP, Feiertag) zählen im Brutto — nackter Grundlohn, ohne Zuschläge.":"Płatne nieobecności (urlop, choroba, UP, święto) liczą się do brutto — po nagiej stawce podstawowej, bez dodatków.","+ Pauschale":"+ Ryczałt","+ Rechnung":"+ Faktura","+ Woche":"+ Tydzień","+ Mitarbeiter":"+ Pracownik",
"4-stellig":"4 cyfry","A-Nummer":"Numer A","Abgelehnt":"Odrzucono","Ablehnen":"Odrzuć","Abmelden":"Wyloguj","Administrator":"Administrator",
"Aktiv":"Aktywny","Alle":"Wszystkie","Alles Gute zum Geburtstag":"Wszystkiego najlepszego z okazji urodzin","Allgemein":"Ogólne","Anmelden":"Zaloguj",
"Anträge":"Wnioski","Art":"Rodzaj","Baustelle":"Budowa","Baustellen":"Budowy","Bericht":"Raport","Bestätigen":"Potwierdź","Betrag €":"Kwota €","Bis":"Do",
"Chat":"Czat","Cockpit":"Kokpit","Controlling":"Kontroling","Demo laden":"Wczytaj demo","Diese Woche keine Einsätze":"Brak zmian w tym tygodniu",
"Disposition":"Dyspozycja","Disposition öffnen":"Otwórz dyspozycję","Dein Geburtstag":"Twoje urodziny","Deine Sprache":"Twój język","Einnahmen":"Przychody",
"Einsatzleitung":"Kierownictwo operacyjne","Einsätze":"Zmiany","Erfolgreich":"Udane","Excel importieren":"Importuj Excel","ersetzt":"zastąpiono","Excel importiert":"Zaimportowano Excel","Foto ändern":"Zmień zdjęcie",
"Funktion":"Funkcja","Geburtstag":"Urodziny","Geld":"Wypłata","Genehmigen":"Zatwierdź","Genehmigt":"Zatwierdzono","Gesamt":"Razem",
"Geschäftsführung":"Zarząd","Gespräch":"Rozmowa","Gewinn":"Zysk","Grundlohn":"Płaca podstawowa","Hell / Dunkel":"Jasny / Ciemny","Herunterladen":"Pobierz",
"Herzlichen Glückwunsch zum Geburtstag! Das ganze Josan-Team wünscht dir alles Gute, Gesundheit und einen wunderbaren Tag.":"Wszystkiego najlepszego z okazji urodzin! Cały zespół Josan życzy Ci zdrowia, szczęścia i wspaniałego dnia.",
"Kopieren":"Kopiuj","Kosten & Erlöse":"Koszty i przychody","Kraftstoff":"Paliwo","Krankmeldung":"Zwolnienie lekarskie","Kunde":"Klient",
"Leistungsnachweise":"Potwierdzenia pracy (LN)","Lohn":"Płaca","Lohn-Monat":"Miesiąc płacowy","Lohnabrechnungen":"Paski płacowe","Lohnbuchhaltung":"Księgowość płac",
"Los geht's!":"Zaczynamy!","Löschen":"Usuń","Material":"Materiał","Menge":"Ilość","Mg.":"Il.","Standort":"Lokalizacja","Materialwirtschaft":"Gospodarka materiałowa","Mitarbeiter":"Pracownicy","Quelle":"Źródło","Herkunft des Leistungsnachweises":"Pochodzenie potwierdzenia usługi",
"Mitteilungen":"Wiadomości","Monat":"Miesiąc","Monat & Statistik":"Miesiąc i statystyki","Name":"Imię i nazwisko","Name oder PIN falsch.":"Złe imię lub PIN.",
"Notfall":"Nagły wypadek","Notfallkontakt":"Kontakt alarmowy","Offen":"Otwarte","PIN wiederholen":"Powtórz PIN","Plan":"Plan","Profil":"Profil",
"Rechnungen":"Faktury","Rechnungs-Nr.":"Nr faktury","Resturlaub":"Pozostały urlop","Rolle":"Rola","Schicht-Tausch":"Zamiana zmiany","Schichten":"Zmiany",
"Speichern":"Zapisz","Sprache / Language":"Język","Stammdaten":"Dane podstawowe","Startpunkt":"Punkt startowy","Status":"Status","Tag":"Dzień","Tage":"dni",
"Telefon":"Telefon","Urlaub":"Urlop","Urlaubsanspruch":"Wymiar urlopu","Von":"Od","Vorschuss":"Zaliczka","Weiter":"Dalej","WhatsApp":"WhatsApp",
"Willkommen":"Witaj","Woche":"Tydzień","Wochen":"Tygodnie","Wochenbilanz":"Bilans tygodnia","Wochenplan":"Plan tygodnia",
"Wochenplan bestätigen":"Potwierdź plan tygodnia","Zeiten erfassen":"Wpisz godziny","Zurück":"Wstecz","Zuschläge":"Dodatki","abbrechen":"anuluj",
"abgelehnt":"odrzucono","bearbeiten":"edytuj","eingereicht":"złożono","frei":"wolne","genehmigt":"zatwierdzono","gelesen & verstanden ✓":"przeczytane i zrozumiane ✓",
"hochladen":"prześlij","netto":"netto","schließen":"zamknij","speichern":"zapisz","HEUTE":"DZIŚ","Freie Tage:":"Dni wolne:",
"digital erfasst ✓":"zapisano cyfrowo ✓","⚠ Problem auf dieser Baustelle melden":"⚠ Zgłoś problem na tej budowie",
"✋ Kann nicht — Einsatzleitung informieren":"✋ Nie dam rady — powiadom kierownictwo","✓ Plan bestätigt · danke":"✓ Plan potwierdzony · dzięki",
"📍 Treffpunkt":"📍 Miejsce zbiórki","👤 Ansprechpartner (Name · Tel · Mail)":"👤 Osoba kontaktowa (imię · tel · e-mail)","🦺 PSA & Kleidung":"🦺 ŚOI i odzież","🛡 Sicherheit":"🛡 Bezpieczeństwo",
"MEINE DATEN":"MOJE DANE","MEINE LOHNABRECHNUNGEN":"MOJE PASKI PŁACOWE","MEINE NACHWEISE (SEHTEST, TAUGLICHKEIT …)":"MOJE ZAŚWIADCZENIA (BADANIE WZROKU, ZDOLNOŚĆ …)",
"MEINE VERFÜGBARKEIT — NÄCHSTE 3 WOCHEN":"MOJA DOSTĘPNOŚĆ — NAJBLIŻSZE 3 TYGODNIE","PROFILFOTO":"ZDJĘCIE PROFILOWE","PIN ÄNDERN":"ZMIEŃ PIN",
"SPRACHE, GEBURTSTAG & NOTFALLKONTAKT":"JĘZYK, URODZINY I KONTAKT ALARMOWY","URLAUB & STUNDENKONTO":"URLOP I KONTO GODZIN","ZUSCHLAG-RECHNER":"KALKULATOR DODATKÓW",
"AUFSCHLÜSSELUNG NACH FUNKTION":"PODZIAŁ WEDŁUG FUNKCJI","GESAMT — ALLE GELADENEN WOCHEN":"RAZEM — WSZYSTKIE TYGODNIE",
"VORAUSSICHTLICHER VERDIENST · BRUTTO":"PRZEWIDYWANY ZAROBEK · BRUTTO","Verdienst (brutto, geschätzt)":"Zarobek (brutto, szacowany)","Netto-Stunden":"Godziny netto",
"Gesamt (brutto, geschätzt)":"Razem (brutto, szacowane)","davon Zuschläge (Nacht / Sonntag / Feiertag …)":"w tym dodatki (noc / niedziela / święto …)",
"In der App genehmigt":"Zatwierdzone w aplikacji","PSA vollständig — hiermit bestätigt":"ŚOI kompletne — potwierdzam","Geschäftsführung anrufen":"Zadzwoń do zarządu",
"Montag":"Poniedziałek","Dienstag":"Wtorek","Mittwoch":"Środa","Donnerstag":"Czwartek","Freitag":"Piątek","Samstag":"Sobota","Sonntag":"Niedziela",
"Mo":"Pn","Di":"Wt","Mi":"Śr","Do":"Cz","Fr":"Pt","Sa":"So","So":"Nd",
"Storniert":"Anulowano","Entscheidung offen":"Decyzja w toku","Ausfallschicht bezahlt":"Zmiana odwołana płatna","Ausfallschicht unbezahlt":"Zmiana odwołana bezpłatna",
"Urlaub / Abwesenheit":"Urlop / nieobecność","Krankmeldung (AU)":"Zwolnienie (AU)","Mitarbeitergespräch":"Rozmowa pracownicza","Schwarzes Brett":"Tablica ogłoszeń",
"Dein Leistungsnachweis wurde geprüft und akzeptiert":"Twoje potwierdzenie pracy (LN) zostało sprawdzone i zaakceptowane",
"Dein Leistungsnachweis wurde abgelehnt":"Twoje potwierdzenie pracy (LN) zostało odrzucone",
"bitte neu hochladen.":"prześlij je ponownie.","danke!":"dziękujemy!","Abbrechen":"Anuluj","Senden":"Wyślij","Jetzt melden":"Zgłoś teraz","Anmerkung (optional)":"Uwaga (opcjonalnie)",

// P2 — dzwonek & centrum powiadomień
"Benachrichtigungen":"Powiadomienia","Zu erledigen":"Do zrobienia","Infos":"Informacje",
"Keine Benachrichtigungen":"Brak powiadomień","Alle als gelesen markieren":"Oznacz wszystkie jako przeczytane",
"Zur Kenntnis genommen":"Przyjęto do wiadomości","Ungelesen":"Nieprzeczytane","Zeitraum":"Okres",
// P2 — potwierdzenie trójstanowe (widok MA + tablica tygodnia)
"Ganze Woche bestätigen":"Potwierdź cały tydzień",
"Geändert — bitte neu bestätigen":"Zmieniono — potwierdź ponownie",
"Neu bestätigen":"Potwierdź ponownie","neu zu bestätigen":"do ponownego potwierdzenia",
"Grund (optional)":"Powód (opcjonalnie)","Noch unsicher":"Jeszcze nie wiem","unsicher":"niepewne",
"offen":"oczekuje","bestätigt":"potwierdzono",
"bevorstehend":"nadchodzące",
"Schicht bestätigt ✓":"Zmiana potwierdzona ✓",
"Schicht abgelehnt — Einsatzleitung ist informiert":"Zmiana odrzucona — dyspozycja została poinformowana",
"Als unsicher gespeichert":"Zapisano jako niepewne",
"Alle offenen Schichten bestätigt ✓":"Wszystkie oczekujące zmiany potwierdzone ✓",
"Schichten warten auf deine Antwort":"zmian czeka na Twoją odpowiedź",
// P2 — kto nie potwierdził + odpowiedzi WhatsApp
"Bestätigungen":"Potwierdzenia","WER HAT NICHT BESTÄTIGT":"KTO NIE POTWIERDZIŁ",
"Alle erinnern":"Przypomnij wszystkim","Erinnerung gesendet":"Przypomnienie wysłane",
"Plan gesendet":"Plan wysłany","Plan noch nicht gesendet":"Plan jeszcze nie wysłany",
"Deadline":"Termin","Stufe":"Poziom","erinnert":"przypomniano",
"Eskalation Teamleitung":"Eskalacja do lidera zespołu",
"Rückmeldung erfassen":"Zapisz odpowiedź","Antwort aus WhatsApp übernehmen":"Zapisz odpowiedź z WhatsApp",
"Ganze Woche bestätigt":"Cały tydzień potwierdzony","Ganze Woche abgelehnt":"Cały tydzień odrzucony",
"Ganze Woche":"Cały tydzień","Schicht":"Zmiana",
"empfangen":"otrzymano","erfasst von":"zapisał(a)",
"Konflikt — neuere App-Entscheidung hat Vorrang":"Konflikt — nowsza decyzja z aplikacji ma pierwszeństwo",
"Validieren & übernehmen":"Zatwierdź i zastosuj","Verwerfen":"Odrzuć",
"Keine offenen Rückmeldungen.":"Brak oczekujących odpowiedzi.","Zuletzt entschieden":"Ostatnio rozstrzygnięte",
"validiert":"zatwierdzono","verworfen":"odrzucono",
"PLANUNGS-FÄLLE":"PRZYPADKI PLANOWANIA","entschieden":"rozstrzygnięto",
"Geänderte Schichten bitte neu bestätigen":"Zmienione zmiany — potwierdź ponownie",
"Einsatzleitung ist informiert":"dyspozycja została poinformowana",
"Datum":"Data","Uhrzeit":"Godzina","Ort":"Miejsce","Treffpunkt":"Punkt zbiórki",
"Nur grün bestätigte Schichten zählen in die bestätigten Stunden":"Do potwierdzonych godzin liczą się tylko zmiany potwierdzone na zielono",
"Heute":"Dziś","Jetzt":"Teraz","überfällig":"po terminie","Baustellen-Hinweis":"Wskazówka budowy",
"Neue Schicht zugewiesen":"Przydzielono nową zmianę","Schicht geändert — neu bestätigen":"Zmiana zmodyfikowana — potwierdź ponownie",
"Leistungsnachweis abgelehnt":"Potwierdzenie pracy odrzucone","Lohnabrechnung verfügbar":"Rozliczenie płacy dostępne",

"BENACHRICHTIGUNGEN":"POWIADOMIENIA","aktiv":"aktywne",
"Push aufs Handy — Schicht-Zuweisungen, Änderungen und Erinnerungen, auch bei geschlossener App.":"Powiadomienia push na telefon — przydziały zmian, modyfikacje i przypomnienia, nawet przy zamkniętej aplikacji.",
"Benachrichtigungen aktivieren":"Włącz powiadomienia","Benachrichtigungen deaktivieren":"Wyłącz powiadomienia",
"Benachrichtigungen aktiviert ✓":"Powiadomienia włączone ✓","Benachrichtigungen ausgeschaltet":"Powiadomienia wyłączone",
"Push-Benachrichtigungen sind aktiv — du wirst sofort informiert, wenn sich dein Plan ändert.":"Powiadomienia push są aktywne — dowiesz się natychmiast, gdy twój plan się zmieni.",
"Erhalte eine Nachricht auf dein Handy, sobald sich dein Plan ändert — auch wenn die App geschlossen ist.":"Otrzymuj wiadomość na telefon, gdy tylko twój plan się zmieni — nawet gdy aplikacja jest zamknięta.",
"Vom Browser blockiert — bitte Benachrichtigungen in den Browser-Einstellungen erlauben.":"Zablokowane przez przeglądarkę — zezwól na powiadomienia w ustawieniach przeglądarki.",
"Dieser Browser unterstützt keine Push-Benachrichtigungen. Auf dem iPhone zuerst die App zum Startbildschirm hinzufügen.":"Ta przeglądarka nie obsługuje powiadomień push. Na iPhonie najpierw dodaj aplikację do ekranu głównego.",
"Push ist auf diesem Server noch nicht eingerichtet — kommt mit dem neuen Server.":"Push nie jest jeszcze skonfigurowany na tym serwerze — pojawi się z nowym serwerem.",
"Aktivierung fehlgeschlagen":"Aktywacja nie powiodła się",

// P3 — Kraftstoff-Anfrage MA (kreator, saldo, paragon + OCR) & zakładka Stunden
"Stunden":"Godziny","NETTO-ARBEITSSTUNDEN":"PRZEPRACOWANE GODZINY NETTO","VERLAUF":"HISTORIA",
"Geleistete Netto-Stunden (ohne Pausen) — dein Arbeits-Verlauf pro Tag, Woche oder Monat. Storniert & unbezahlte Ausfälle zählen nicht.":"Przepracowane godziny netto (bez przerw) — twoja historia pracy według dnia, tygodnia lub miesiąca. Anulowane i nieopłacone odwołania nie liczą się.",
"Noch keine Einsätze.":"Brak zmian.","Noch keine Wochen geplant.":"Brak zaplanowanych tygodni.",
"Umwege":"Objazdy","Umweg":"Objazd","Umweg hinzufügen":"Dodaj objazd",
"Wofür brauchst du Kraftstoff?":"Na co potrzebujesz paliwa?",
"Fahrt zu einem geplanten Einsatz":"Dojazd na zaplanowaną zmianę",
"Besonderheit":"Przypadek szczególny","Fahrt ohne Schicht — Grund ist Pflicht":"Jazda bez zmiany — powód obowiązkowy",
"Schichten werden geladen …":"Ładowanie zmian …",
"Keine anstehende Schicht gefunden — wähle Besonderheit und beschreibe die Fahrt.":"Nie znaleziono nadchodzącej zmiany — wybierz Przypadek szczególny i opisz jazdę.",
"Grund der Besonderheit (Pflicht)":"Powód przypadku szczególnego (obowiązkowy)",
"z. B. Material vom Lager zur Baustelle bringen …":"np. zawieźć materiał z magazynu na budowę …",
"Ziel-Adresse":"Adres docelowy","Wohin ging die Fahrt?":"Dokąd prowadziła jazda?",
"Von wo startest du?":"Skąd startujesz?","Adresse aus dem Profil übernehmen":"Użyj adresu z profilu",
"Vorausgefüllt aus deinem Profil — für diese Fahrt anpassbar.":"Wstępnie wypełnione z profilu — do zmiany dla tej jazdy.",
"Gab es Umwege?":"Czy były objazdy?",
"Keine Umwege? Einfach weiter. Jeder Umweg braucht Adresse UND Begründung.":"Brak objazdów? Po prostu dalej. Każdy objazd wymaga adresu I uzasadnienia.",
"Adresse des Umwegs":"Adres objazdu","Warum dieser Umweg? (Pflicht)":"Dlaczego ten objazd? (obowiązkowe)",
"Womit bist du gefahren?":"Czym jechałeś?","Auto":"Samochód",
"Fahrzeug aus dem Fuhrpark":"Pojazd z floty","Kein Fahrzeug im Fuhrpark hinterlegt — der Typ genügt.":"Brak pojazdu we flocie — typ wystarczy.",
"Standard-Verbrauch":"Standardowe zużycie","Dir zugeordnet":"Przypisany tobie",
"Hin & zurück?":"Tam i z powrotem?","Hin & zurück":"Tam i z powrotem","Nur Hinfahrt":"Tylko dojazd",
"Alles prüfen & senden":"Sprawdź wszystko i wyślij","… und zurück":"… i z powrotem",
"wird berechnet …":"obliczanie …","Berechnung folgt (offline eingereicht)":"Obliczenie później (wysłano offline)",
"Geschätzter Betrag":"Szacowana kwota","Vorschlag — wird von der Disposition geprüft":"Propozycja — zostanie sprawdzona przez dyspozycję",
"Dokument anhängen (optional)":"Załącz dokument (opcjonalnie)","Anfrage senden":"Wyślij wniosek",
"Anfrage gesendet — die Disposition prüft":"Wniosek wysłany — dyspozycja sprawdza",
"Besonderheit: Grund ist Pflicht":"Przypadek szczególny: powód jest obowiązkowy","Startadresse angeben":"Podaj adres startowy",
"Jeder Umweg braucht Adresse und Grund":"Każdy objazd wymaga adresu i powodu","Fahrzeugtyp wählen":"Wybierz typ pojazdu",
"bitte Foto + Betrag einreichen":"prześlij zdjęcie + kwotę","Beleg fotografieren":"Sfotografuj paragon",
"Beleg wird gelesen …":"Odczytywanie paragonu …","Erkannt:":"Rozpoznano:","Beleg senden":"Wyślij paragon",
"Beleg gesendet":"Paragon wysłany","Differenz":"Różnica","wird deinem Konto belastet":"zostanie pobrana z twojego konta",
"Beleg gesendet — danke!":"Paragon wysłany — dziękujemy!",
"Deine Eingabe zählt — der erkannte Betrag ist nur ein Vorschlag für die Prüfung.":"Twój wpis się liczy — rozpoznana kwota to tylko propozycja do kontroli.",
"Mein Kraftstoff-Konto":"Moje konto paliwowe",
"Offene Differenz — wird mit der nächsten Freigabe verrechnet, sobald freigeschaltet.":"Otwarta różnica — zostanie potrącona z następnej akceptacji po odblokowaniu.",
"Verlauf verbergen":"Ukryj historię","Verlauf ansehen":"Zobacz historię",
"Tankbeleg-Differenz":"Różnica paragonu paliwowego","Aufrechnung":"Potrącenie","Korrektur":"Korekta","Auszahlung":"Wypłata",
"Wird geladen …":"Ładowanie …","Noch keine Kraftstoff-Anfrage — starte oben deine erste.":"Brak wniosków o paliwo — złóż pierwszy powyżej.",
"angenommen":"zaakceptowany","ausgezahlt":"wypłacony","Beleg erhalten":"Paragon otrzymany","abgeschlossen":"zakończony",
"Vorschlag":"Propozycja","Freigegeben":"Zatwierdzono","Gesendet":"Wysłano","Ablehnungsgrund":"Powód odmowy","Beleg":"Paragon",
"Der geschätzte Betrag ist ein Vorschlag — die Disposition prüft jede Anfrage und gibt den Betrag frei. Beide Beträge bleiben sichtbar.":"Szacowana kwota to propozycja — dyspozycja sprawdza każdy wniosek i zatwierdza kwotę. Obie kwoty pozostają widoczne.",
"Zurück zu den Anträgen":"Powrót do wniosków","Meine Anfragen":"Moje wnioski","Neue Anfrage":"Nowy wniosek",

"Anfragen":"Wnioski","Belege & Konten":"Paragony i konta","Leitstand (Anfragen & Belege)":"Pulpit sterowania (wnioski i paragony)","Auswertung (Wochen-Tabelle)":"Analiza (tabela tygodniowa)",
"ANFRAGEN — FREIGABE":"WNIOSKI — ZATWIERDZENIE","Keine Kraftstoff-Anfragen.":"Brak wniosków paliwowych.",
"Freigegebenen Betrag angeben":"Podaj zatwierdzoną kwotę","Bearbeitungs-Notiz ist Pflicht":"Notatka z rozpatrzenia jest obowiązkowa",
"Anfrage abgelehnt — der Mitarbeiter wurde benachrichtigt":"Wniosek odrzucony — pracownik został powiadomiony","Ablehnungsgrund ist Pflicht":"Powód odrzucenia jest obowiązkowy",
"Bearbeitungs-Notiz (Pflicht — dokumentiert die Annahme)":"Notatka z rozpatrzenia (obowiązkowa — dokumentuje zatwierdzenie)",
"z. B. Materialfahrt bestätigt, Betrag auf Standardroute angepasst …":"np. przejazd z materiałem potwierdzony, kwota dopasowana do standardowej trasy …",
"Annehmen & senden":"Zatwierdź i wyślij","Ablehnungsgrund (Pflicht — der Mitarbeiter sieht ihn)":"Powód odrzucenia (obowiązkowy — pracownik go widzi)",
"z. B. Privatfahrten werden nicht erstattet …":"np. przejazdy prywatne nie są zwracane …","Annehmen":"Zatwierdź","Betrag angeben":"Podaj kwotę",
"Reihenfolge: älteste offene Anfrage zuerst. Beide Beträge bleiben dauerhaft gespeichert — der Vorschlag ist eine Rechenhilfe, freigegeben wird, was du einträgst.":"Kolejność: najstarszy otwarty wniosek najpierw. Obie kwoty są trwale zapisywane — propozycja to pomoc obliczeniowa, zatwierdzane jest to, co wpiszesz.",
"Dokument":"Dokument","Chat zur Transaktion":"Czat transakcji","Noch keine Nachrichten zu dieser Transaktion.":"Brak wiadomości dla tej transakcji.",
"Nachricht schreiben …":"Napisz wiadomość …","geprüfter Betrag":"sprawdzona kwota","Konto":"Konto","Prüfung":"Kontrola",
"du entscheidest, welcher Betrag gilt":"to ty decydujesz, która kwota obowiązuje","Eingabe Mitarbeiter":"Wpis pracownika","OCR gelesen":"Odczyt OCR","Abweichung":"Rozbieżność","Beleg-Foto":"Zdjęcie paragonu",
"Eingabe übernommen":"Wpis przyjęty","Eingabe behalten":"Zachowaj wpis","OCR übernommen":"OCR przyjęty","OCR übernehmen":"Przyjmij OCR","Korrigieren":"Popraw","Manuell korrigiert":"Poprawiono ręcznie",
"Der OCR-Wert ist nur ein Vorschlag — er wird nie automatisch übernommen. Liegt der geprüfte Betrag unter dem gesendeten, wird die Differenz dem Mitarbeiter-Konto belastet (bereits Verbuchtes wird korrigiert).":"Wartość OCR to tylko propozycja — nigdy nie jest przyjmowana automatycznie. Jeśli sprawdzona kwota jest niższa od wysłanej, różnica obciąża konto pracownika (wcześniejsze zapisy są korygowane).",
"Beleg fehlt seit":"Paragon brakuje od","Tagen":"dni","Erinnern":"Przypomnij","Erinnerung ohne Blockade — neue Anfragen bleiben möglich.":"Przypomnienie bez blokady — nowe wnioski pozostają możliwe.",
"NOCH NICHT FREIGEGEBEN":"JESZCZE NIE ZATWIERDZONE","FREIGEGEBEN — BELEG FEHLT":"ZATWIERDZONE — BRAK PARAGONU","BELEG ERHALTEN — PRÜFUNG":"PARAGON OTRZYMANY — KONTROLA","ABGESCHLOSSEN":"ZAKOŃCZONE",
"Anfrage(n) warten auf Freigabe — Reiter „Anfragen“.":"wniosek/wnioski czekają na zatwierdzenie — zakładka „Wnioski”.","Nichts in dieser Stufe.":"Nic na tym etapie.",
"MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG":"KONTA PRACOWNIKÓW — SALDA I POTRĄCENIA","Aufrechnung freigeschaltet":"Potrącanie włączone","Aufrechnung gestoppt":"Potrącanie zatrzymane",
"Keine Bewegungen.":"Brak zapisów.","Noch keine Konten oder Bewegungen.":"Brak jeszcze kont lub zapisów.",
"Negativer Saldo = offene Tankbeleg-Differenzen. Freigeschaltete Aufrechnung zieht den Saldo automatisch von der NÄCHSTEN Freigabe ab — pro Mitarbeiter steuerbar.":"Ujemne saldo = otwarte różnice z paragonów. Włączone potrącanie automatycznie odlicza saldo od NASTĘPNEGO zatwierdzenia — ustawiane dla każdego pracownika.",
"geprüft":"sprawdzone","Eingabe/Korrektur des Prüfers":"Wpis/korekta kontrolera","Jahr":"Rok",
"BERICHT — BAUSTELLEN vs BESONDERHEITEN":"RAPORT — BUDOWY vs PRZYPADKI SZCZEGÓLNE","Baustellen (mit Schicht)":"Budowy (ze zmianą)","Besonderheiten":"Przypadki szczególne",
"Freigegeben gesamt":"Łącznie zatwierdzone","noch ohne Freigabe":"jeszcze bez zatwierdzenia","Summe":"Suma",
"Abgelehnte Anfragen kosten nichts und fließen nicht ein. „Vorschlag“ = Summe der berechneten Schätzungen, „Freigegeben“ = Summe der von dir fixierten Beträge — auf den Cent.":"Odrzucone wnioski nic nie kosztują i nie są wliczane. „Propozycja” = suma obliczonych szacunków, „Zatwierdzone” = suma ustalonych przez ciebie kwot — co do centa.",
"Nur Lesen — der Wochenplan wird von der Einsatzplanung gepflegt. Deine Spalte: „mit Auto“ 🚗 (im Kasten-Detail änderbar).":"Tylko do odczytu — plan tygodniowy prowadzi dyspozycja. Twoja kolumna: „z autem” 🚗 (edytowalna w szczegółach kafelka).",

"PLAN DER WOCHE (LESEN) — NUR MITARBEITER MIT AUTO":"PLAN TYGODNIA (ODCZYT) — TYLKO PRACOWNICY Z AUTEM",
"ohne Anfrage":"bez wniosku","freigegeben":"zatwierdzono","Beleg fehlt":"Brak paragonu","Beleg da":"Paragon jest",
"Anfrage eingereicht":"Wniosek złożony","Anfrage abgelehnt":"Wniosek odrzucony",
"Einsätze mit Auto":"zmiany z autem","mit freigegebener Anfrage":"z zatwierdzonym wnioskiem","Beleg(e) fehlen":"brakuje paragonów",
"Keine Auto-Einsätze in diesem Zeitraum.":"Brak zmian z autem w tym okresie.",
"Nur die Mitarbeiter mit Auto — nicht der ganze Plan. Jede freigegebene Anfrage braucht ihren Tankbeleg; fehlende Belege stehen rot markiert.":"Tylko pracownicy z autem — nie cały plan. Każdy zatwierdzony wniosek wymaga paragonu za paliwo; brakujące paragony są oznaczone na czerwono.",
"Verbrauch Bus l/100 km":"Zużycie bus l/100 km","aus Anfrage":"z wniosku","Umweg(e)":"objazd(y)",
"BESONDERE FAHRTEN (OHNE SCHICHT) — FREIGEGEBEN":"PRZEJAZDY SPECJALNE (BEZ ZMIANY) — ZATWIERDZONE","Route":"Trasa","Summe Besondere Fahrten":"Suma przejazdów specjalnych",
"Keine Fahrten in diesem Zeitraum.":"Brak przejazdów w tym okresie.",
"Klicken: Fahrten mit Start, Umwegen und Ziel anzeigen":"Kliknij: pokaż przejazdy ze startem, objazdami i celem",
"FAHRTEN IM ZEITRAUM":"PRZEJAZDY W OKRESIE",
"Die Zahlen sind DYNAMISCH: jede genehmigte Anfrage — mit ihren Umwegen, ihrem Start- und Endpunkt — verändert den jeweiligen Volet (Baustellen oder Besonderheiten). Zeile anklicken zeigt die echten Routen.":"Liczby są DYNAMICZNE: każdy zatwierdzony wniosek — z objazdami, punktem startu i celu — zmienia odpowiedni panel (budowy lub przypadki szczególne). Kliknięcie wiersza pokazuje rzeczywiste trasy."
,
"Fuhrpark":"Flota","FUHRPARK — FAHRZEUGE":"FLOTA — POJAZDY",
"Fahrzeug hinzufügen":"Dodaj pojazd","Fahrzeug bearbeiten":"Edytuj pojazd",
"Kennzeichen":"Rejestracja","Bezeichnung (z. B. VW Caddy)":"Nazwa (np. VW Caddy)","Fahrzeugtyp":"Typ pojazdu",
"Eigener Verbrauch l/100 km (leer = Einstellung/Standard)":"Własne zużycie l/100 km (puste = ustawienie/standard)",
"TÜV bis":"Przegląd do","Notiz (optional)":"Notatka (opcjonalnie)",
"verfügbar":"dostępny","unterwegs":"w trasie","Werkstatt":"Warsztat","stillgelegt":"wycofany",
"niemand zugeordnet":"nikt nie przypisany","Zuordnung ändern":"Zmień przypisanie",
"— niemand (Fahrzeug freigeben) —":"— nikt (zwolnij pojazd) —",
"Historie":"Historia","Keine Zuordnungs-Historie.":"Brak historii przypisań.","seit":"od",
"EINSTELLUNGEN — VERBRAUCH (AUTO & BUS)":"USTAWIENIA — ZUŻYCIE (AUTO I BUS)",
"Auto l/100 km":"Auto l/100 km","Bus l/100 km":"Bus l/100 km","Einstellung":"Ustawienie",
"Leer = Standard (Auto 8 · Bus 12). Ein eigener Wert am Fahrzeug hat immer Vorrang.":"Puste = standard (auto 8 · bus 12). Wartość własna pojazdu ma zawsze pierwszeństwo.",
"Einstellungen gespeichert":"Ustawienia zapisane","Fahrzeug gespeichert":"Pojazd zapisany","Zuordnung gespeichert":"Przypisanie zapisane",
"Noch keine Fahrzeuge — lege das erste an.":"Brak pojazdów — utwórz pierwszy.",
"TÜV-Ampel: grün > 30 Tage · orange ≤ 30 · rot ≤ 7 oder abgelaufen.":"Światła przeglądu: zielone > 30 dni · pomarańczowe ≤ 30 · czerwone ≤ 7 lub po terminie.",
"Die Zuordnung ist historisiert — jeder Wechsel schließt die alte Periode und öffnet eine neue.":"Przypisania są historyzowane — każda zmiana zamyka stary okres i otwiera nowy.",
"Kennzeichen ist Pflicht":"Rejestracja jest obowiązkowa","Verbrauch muss größer 0 sein":"Zużycie musi być większe od 0",
"Kennzeichen bereits vergeben":"Rejestracja już zajęta","Unbekannter Status":"Nieznany status","Fahrzeug nicht gefunden":"Nie znaleziono pojazdu",
"Angefordert":"Zażądano","Eingereicht":"Przesłano","Akzeptiert":"Zaakceptowano",
"Leistungsnachweis(e) abgelehnt — bitte korrigieren":"Poświadczenie odrzucone — proszę poprawić",
"Leistungsnachweis(e) angefordert — bitte hochladen":"Poświadczenie wymagane — proszę przesłać",
"Leistungsnachweis hochgeladen — danke!":"Poświadczenie przesłane — dziękujemy!",
"Bereits geprüft — kann nicht entfernt werden":"Już sprawdzone — nie można usunąć",
"Upload entfernt":"Przesłany plik usunięty",
"offene Nachweise — bitte hochladen bzw. korrigieren":"oczekujące poświadczenia — prześlij lub popraw",
"Alles erledigt — keine offenen Leistungsnachweise.":"Wszystko gotowe — brak oczekujących poświadczeń.",
"Für dich als Sakra sind aktuell keine Schichten mit Leistungsnachweis geplant.":"Jako Sakra nie masz obecnie zaplanowanych zmian z poświadczeniem.",
"Nachweis ansehen":"Zobacz poświadczenie","Leistungsnachweis hochladen":"Prześlij poświadczenie",
"Korrigieren & neu hochladen":"Popraw i prześlij ponownie",
"Wird vom LN-Management geprüft":"Sprawdzane przez LN-Management",
"neu hochladen":"prześlij ponownie","Wird hochgeladen …":"Przesyłanie …",
"Akzeptiert — LN auf der Baustelle gesetzt":"Zaakceptowano — LN zaznaczony na budowie",
"Zu jeder Schicht, in der du Sakra bist, wird dein Leistungsnachweis angefordert. Lade ein Foto oder PDF hoch; das LN-Management prüft und hakt den LN auf der Baustelle ab.":"Dla każdej zmiany, na której jesteś Sakra, wymagane jest Twoje poświadczenie. Prześlij zdjęcie lub PDF; LN-Management sprawdza i zaznacza LN na budowie.",
"Datei nicht gefunden":"Nie znaleziono pliku"
};
I18N.ro={"Treffpunkt übernehmen":"Preia punctul de întâlnire","Treffpunkt der Baustelle":"Punctul de întâlnire al șantierului","Mehrere Treffpunkte — bitte wählen":"Mai multe puncte de întâlnire — alegeți","Doppelter Tankbeleg":"Bon de combustibil duplicat","Möglicher Doppelbeleg":"Posibil duplicat","Doppel":"Duplicat","Zu prüfen":"De verificat","Unterkunft suchen":"Caută cazare","Unterkunft freigegeben":"Cazare aprobată","Nächte":"nopți","Nachfassen: Anfrage wartet auf Antwort":"Revenire: cererea așteaptă un răspuns","Das Qualitätsmanagement erinnert an diese offene Anfrage.":"Managementul calității reamintește această cerere deschisă.","Seit 48 Werkstunden ohne Antwort":"Fără răspuns de 48 de ore lucrătoare","Seit 96 Werkstunden ohne Antwort":"Fără răspuns de 96 de ore lucrătoare",
"ohne Status":"fără status",
"Eigener Status":"Status propriu",
"Hinzufügen":"Adaugă",
"Dieses Material steht mit seiner Menge, aber ohne Statuswort":"Acest material apare cu cantitatea sa, dar fără cuvântul de status",
"Adressen":"Adrese","BAUSTELLEN-ADRESSEN":"ADRESE ȘANTIERE","Adressen erfasst":"adrese introduse",
"Vollständige Adresse je Baustelle (Straße, PLZ, Ort) → genauere km-Schätzung. Gilt für ALLE Wochen, auch künftige.":"Adresă completă pe șantier (stradă, cod poștal, oraș) → estimare km mai precisă. Valabil pentru TOATE săptămânile, inclusiv viitoare.",
"Vollständige Adresse (Straße Nr., PLZ Ort)":"Adresă completă (stradă nr., cod oraș)",
"Genutzt für die km-Berechnung (Wohnort Mitarbeiter → Baustelle, Hin & Rück). Je genauer die Adresse, desto genauer der Kraftstoff. Eine für eine Woche gesetzte Kasten-Adresse hat Vorrang.":"Folosită pentru calculul km (domiciliul angajatului → șantier, dus-întors). Cu cât adresa e mai precisă, cu atât carburantul e mai exact. O adresă setată într-o celulă de săptămână are prioritate.",
"Noch keine Baustellen — zuerst einen Einsatzplan importieren.":"Încă niciun șantier — importă mai întâi un plan.",
"Importierte Dateien":"Fișiere importate","insgesamt":"în total",
"Noch kein Einsatzplan geladen — importiere deine Excel-Datei, um zu starten.":"Niciun plan încărcat — importă fișierul Excel pentru a începe.",

"Zugang gelöscht":"Acces șters",
"Diesen Zugang endgültig löschen? Die Person kann sich danach nicht mehr anmelden.":"Ștergi definitiv acest acces? Persoana nu se va mai putea conecta.",
"Login-Zugang dieser Person löschen? Der Mitarbeiter bleibt in der Liste, kann sich aber nicht mehr anmelden.":"Ștergi accesul de conectare al acestei persoane? Angajatul rămâne în listă, dar nu se va mai putea conecta.",

"JOSAN FOLGEN":"URMĂREȘTE JOSAN",
"Bleib mit Josan-Bahnbetrieb in Verbindung — Neuigkeiten, Einblicke und mehr.":"Rămâi în legătură cu Josan-Bahnbetrieb — noutăți, imagini din culise și altele.",
"JOSAN — SOZIALE MEDIEN":"JOSAN — REȚELE SOCIALE",
"Links zu Facebook, Instagram & TikTok. Erscheinen im Profil jedes Mitarbeiters unter „Josan folgen“ — leer lassen = ausgeblendet.":"Linkuri către Facebook, Instagram & TikTok. Apar în profilul fiecărui angajat la „Urmărește Josan” — gol = ascuns.",

"+49 …":"+49 …",
"ab":"de la",
"abgelaufen":"expirat",
"Aktivieren":"Activează",
"Alle empfangenen Dateien (Krankmeldungen, Leistungsnachweise, Lohn) auf einmal löschen, oder den lokalen App-Cache leeren. Plan, Namen und Status in der Datenbank bleiben immer erhalten.":"Șterge dintr-o dată toate fișierele primite (concedii medicale, dovezi de prestație, salariu) sau golește cache-ul local al aplicației. Planul, numele și starea din baza de date rămân întotdeauna păstrate.",
"Alle empfangenen Uploads löschen":"Șterge toate fișierele încărcate primite",
"Alle nicht angepinnten Beiträge im Team-Feed löschen? Angepinnte Mitteilungen bleiben erhalten.":"Ștergi toate postările nefixate din Team-Feed? Mesajele fixate rămân păstrate.",
"Alle Upload-Dateien gelöscht":"Toate fișierele încărcate au fost șterse",
"Alle Wochen, in denen der Mitarbeiter gearbeitet hat.":"Toate săptămânile în care a lucrat angajatul.",
"Alles beginnt bei der Baustelle — je Baustelle laufen ⬇ Einnahmen und ⬆ Ausgaben (Stundenlohn der Beteiligten inkl. Zuschläge · Kraftstoff der Baustelle · Pauschalen · reale Ausgaben) parallel; Tag für Tag entsteht daraus Gewinn oder Verlust. Erlös zuordnen: AUTOMATISCH — Rechnungs-Nr. am Kasten (aus der Excel gelesen oder hier eingetragen) holt die Beträge aus der stillen Rechnungsausgang-Datenbank. Oder MANUELL — Nr. + Betrag für den Einsatzzeitraum. Verteilung pro-rata der Netto-Stunden je Tag; was eine Baustelle verbraucht, wird für die anderen abgezogen.":"Totul începe de la șantier — pe fiecare Chantier ⬇ veniturile și ⬆ cheltuielile (salariul orar al celor implicați incl. sporuri · combustibilul Chantierului · forfetare · cheltuieli reale) curg în paralel; zi de zi rezultă profit sau pierdere. Alocarea încasării: AUTOMAT — nr. factură pe căsuță (citit din Excel sau introdus aici) aduce sumele din baza de date silențioasă a facturilor emise. Sau MANUAL — nr. + sumă pentru perioada turei. Repartizare pro-rata a orelor nete pe zi; ceea ce consumă un Chantier se scade de la celelalte.",
"An":"Către",
"An das Team gesendet":"Trimis către echipă",
"An das Team senden":"Trimite către echipă",
"Angepinnte Mitteilungen":"Mesaje fixate",
"Anpinnen":"Fixează",
"Antippen zum Wechseln: frei → ✚ möchte gern arbeiten → ✕ nicht verfügbar. Die Disposition sieht das live bei der Planung.":"Atinge pentru a schimba: liber → ✚ dorește să lucreze → ✕ indisponibil. Dispeceratul vede asta live la planificare.",
"Antwort schreiben …":"Scrie un răspuns …",
"Antworten":"Răspunde",
"App-Cache leeren & neu laden":"Golește cache-ul aplicației și reîncarcă",
"App-Cache leeren und neu laden? Deine Daten in der Datenbank bleiben erhalten.":"Golești cache-ul aplicației și reîncarci? Datele tale din baza de date rămân păstrate.",
"Ausbildung, PSA/Kleidung, Verpflegung, Fahrzeug (Leasing/Versicherung/Steuer), … als Pauschale. Umlage automatisch auf die Einsätze. Reale Ausgaben derselben Kategorie zählen NICHT doppelt — sie laufen in den Deckungs-Vergleich unten.":"Instruire, EIP/îmbrăcăminte, masă, vehicul (leasing/asigurare/taxă), … ca forfetar. Repartizare automată pe ture. Cheltuielile reale din aceeași categorie NU se contorizează dublu — ele intră în comparația de acoperire de mai jos.",
"Automatisch formuliert aus den Zahlen — kopieren, drucken oder an die Chefin senden.":"Formulat automat din cifre — copiază, printează sau trimite direcțiunii.",
"Automatisch geprüft: Plan gesendet · von allen bestätigt · LN & RE vollständig. Manuell: abgerechnet.":"Verificat automat: plan trimis · confirmat de toți · LN și RE complete. Manual: facturat.",
"Baustellen-Tage ohne LO-Haken: hier prüfen und direkt freigeben — Kernaufgabe der Lohnbuchhaltung.":"Zile de șantier fără bifă LO: verifică aici și eliberează direct — sarcina principală a contabilității salarii.",
"bearbeitet":"editat",
"Beitrag wirklich löschen?":"Chiar ștergi postarea?",
"Bezeichnung (z. B. Sehtest G25, ärztliches Attest …)":"Denumire (ex. test ocular G25, adeverință medicală …)",
"Datei (optional)":"Fișier (opțional)",
"Deaktivieren":"Dezactivează",
"Deine Infos sehen deine Kolleginnen und Kollegen der Disposition im Showroom und in Nachrichten. Die Rolle wird von Administrator/Geschäftsführung vergeben.":"Informațiile tale sunt văzute de colegele și colegii tăi din dispecerat în Showroom și în mesaje. Rolul este atribuit de administrator/direcțiune.",
"DEMO-MODUS":"MOD DEMO",
"Demo-Modus beenden":"Oprește modul demo",
"Demo-Modus starten":"Pornește modul demo",
"Demo-Modus starten? Die App zeigt Beispiel-Daten. Deine echten Daten bleiben unberührt.":"Pornești modul demo? Aplicația afișează date de exemplu. Datele tale reale rămân neatinse.",
"Der Browser-Speicher ist begrenzt. „Freigeben“ löscht nur die Dateien — Status, Namen und Nachweise (wer/wann/geprüft) bleiben dauerhaft erhalten.":"Memoria browserului este limitată. „Eliberează” șterge doar fișierele — starea, numele și dovezile (cine/când/verificat) rămân păstrate permanent.",
"Die eigene Rolle kann nicht geändert werden":"Propriul rol nu poate fi schimbat",
"Diese Nachricht löschen?":"Ștergi acest mesaj?",
"DISPOSITION-ZUGÄNGE — TEAM-ROLLEN":"ACCESE DISPECERAT — ROLURI DE ECHIPĂ",
"du":"tu",
"Du":"Tu",
"Eigene Nachrichten kannst du 30 Minuten lang bearbeiten oder löschen.":"Îți poți edita sau șterge propriile mesaje timp de 30 de minute.",
"Eine Angabe pro Zeile. Links: Kleidung & Ausrüstung (PSA) · Rechts: Sicherheits-Hinweise. Leer lassen = Standardliste. Erscheint beim Mitarbeiter im Plan, in der Nächste-Schicht-Karte und im Kalender-Wecker — je nach Funktion.":"O informație pe rând. Stânga: îmbrăcăminte și echipament (EIP) · Dreapta: indicații de siguranță. Lasă gol = listă standard. Apare la angajat în plan, în cardul următoarei ture și în alarma calendarului — în funcție de funcție.",
"Einladen":"Invită",
"Einladung gesendet":"Invitație trimisă",
"Empfänger":"Destinatar",
"Empfänger wählen":"Alege destinatarul",
"entfernen":"elimină",
"Feed leeren":"Golește feed-ul",
"Foto":"Fotografie",
"Ganzes Team":"Toată echipa",
"Geleistete Netto-Stunden (ohne Pausen) je geladener Woche — erkennbar, ob Auslastung wächst oder fällt.":"Ore nete prestate (fără pauze) pe fiecare săptămână încărcată — se vede dacă gradul de ocupare crește sau scade.",
"Gespeichert":"Salvat",
"Grundlage des Feiertagszuschlags — Datum ergänzen oder entfernen (Format JJJJ-MM-TT).":"Baza sporului de sărbătoare — adaugă sau elimină data (format AAAA-LL-ZZ).",
"Guten Abend":"Bună seara",
"Guten Morgen":"Bună dimineața",
"Guten Tag":"Bună ziua",
"Hallo":"Salut",
"Im Demo-Modus deaktiviert":"Dezactivat în modul demo",
"Je Baustelle: Haken setzen (z. B. per WhatsApp erhalten) oder direkt den Sakra der Schicht anschreiben.":"Pe fiecare șantier: pune bifa (ex. primit prin WhatsApp) sau scrie direct către Sakra turei.",
"Jede Markierung = eine geladene Woche. Grün = eingegangene Einnahmen (bezahlt), Gold = Gewinn der Woche. Werte an der Achse in €; Punkt antippen zeigt den genauen Betrag.":"Fiecare marcaj = o săptămână încărcată. Verde = venituri încasate (plătite), auriu = profitul săptămânii. Valori pe axă în €; atinge punctul pentru a vedea suma exactă.",
"Jede Regel: Prozentsatz aufs Grundgehalt der Funktion, minutengenau. Nacht = Zeitfenster (auch über Mitternacht, Beginn/Ende frei) · Wochentag(e) = z. B. Sonntag, optional mit Zeitfenster · Feiertage = Datumsliste unten · Regeln addieren sich (Nacht + Sonntag möglich). Ausfall (bezahlt) = Grundlohn ohne Zuschläge.":"Fiecare regulă: procent din salariul de bază al funcției, la minut. Noapte = interval orar (și peste miezul nopții, început/sfârșit liber) · Zi(le) a săptămânii = ex. duminică, opțional cu interval orar · Sărbători = lista de date de mai jos · Regulile se adună (noapte + duminică posibil). Anulare (plătită) = salariu de bază fără sporuri.",
"Kalendermonat · Grundlohn = Netto-Stunden × Stundenlohn je Funktion · Zuschläge nach den Regeln (Tab oben). Storniert & Ausfall (unbezahlt/offen) zählen nicht · Ausfall (bezahlt) = Grundlohn ohne Zuschläge. Zeile anklicken = alle Einsätze.":"Lună calendaristică · Salariu de bază = ore nete × salariu orar pe funcție · Sporuri conform regulilor (fila de sus). Anulat și anulare (neplătită/deschisă) nu se contorizează · Anulare (plătită) = salariu de bază fără sporuri. Clic pe rând = toate turele.",
"Kategorien mit Pauschale zählen nicht doppelt — sie speisen den Deckungs-Vergleich. Monatlich oder einmalig (auch zukünftig = geplant).":"Categoriile cu forfetar nu se contorizează dublu — ele alimentează comparația de acoperire. Lunar sau o singură dată (și în viitor = planificat).",
"Kein Konto":"Fără cont",
"Keine Dateien zum Löschen":"Niciun fișier de șters",
"Kopie (CC)":"Copie (CC)",
"Kunde je Einsatztag aus dem Wochenplan. Anteil = Abhängigkeit vom Kunden.":"Client pe fiecare zi de tură din planul săptămânal. Proporția = dependența de client.",
"LN-Status gespeichert":"Starea LN salvată",
"löschen":"șterge",
"Lösen":"Rezolvă",
"Material, dessen letzter Stand älter als 7 Tage ist und noch „auf Baustelle“ oder „bei Mitarbeiter“ steht — nie zurückgebucht.":"Material al cărui ultim stadiu este mai vechi de 7 zile și încă figurează „pe șantier” sau „la angajat” — niciodată returnat.",
"Mein Zugang":"Accesul meu",
"Mindestens 6 Zeichen. Ändert dein Login-Passwort.":"Minimum 6 caractere. Îți schimbă parola de conectare.",
"Mit Ablaufdatum hinterlegen — die Disposition wird 30 Tage vor Ablauf automatisch gewarnt.":"Înregistrează cu dată de expirare — dispeceratul este avertizat automat cu 30 de zile înainte de expirare.",
"Mitarbeiter-Ansicht":"Vizualizare angajat",
"Nachricht an das ganze Team …":"Mesaj către toată echipa …",
"Nachricht eingeben":"Introdu mesajul",
"Nachrichten, bei denen du Empfänger, in Kopie oder Absender bist.":"Mesaje în care ești destinatar, în copie sau expeditor.",
"NACHWEISE & ZERTIFIKATE JE MITARBEITER":"DOVEZI ȘI CERTIFICATE PE ANGAJAT",
"neu":"nou",
"NEUE NACHRICHT":"MESAJ NOU",
"Neuer Mitarbeiter (Einrichtung)":"Angajat nou (configurare)",
"Neues Passwort":"Parolă nouă",
"noch":"încă",
"Öffentlicher Austausch der ganzen Disposition — alle Zugänge sehen alles.":"Schimb public al întregului dispecerat — toate accesele văd tot.",
"ohne Ablauf":"fără expirare",
"Optional …":"Opțional …",
"Passwort ändern":"Schimbă parola",
"Passwort anzeigen":"Afișează parola",
"Passwort geändert":"Parolă schimbată",
"Passwort speichern":"Salvează parola",
"Passwort: mindestens 6 Zeichen":"Parolă: minimum 6 caractere",
"Passwörter stimmen nicht überein":"Parolele nu coincid",
"Pause":"Pauză",
"PAUSENREGEL — FREI WÄHLBAR":"REGULĂ DE PAUZĂ — LIBER CONFIGURABILĂ",
"PDF oder Foto (max. ~2,5 MB). Der Mitarbeiter sieht sie sofort in seinem Profil.":"PDF sau fotografie (max. ~2,5 MB). Angajatul o vede imediat în profilul său.",
"Personen":"Persoane",
"Privat":"Privat",
"Privat auswählen":"Selectează privat",
"Privat senden":"Trimite privat",
"Private Nachricht …":"Mesaj privat …",
"Private Nachricht gesendet":"Mesaj privat trimis",
"PRIVATE NACHRICHTEN":"MESAJE PRIVATE",
"Profilfoto entfernt":"Fotografie de profil eliminată",
"RECHNUNGSAUSGANG — STILLE DATENBANK":"FACTURI EMISE — BAZĂ DE DATE SILENȚIOASĂ",
"Rolle geändert":"Rol schimbat",
"Rolle zuweisen":"Atribuie rol",
"Schöne Nacht":"Noapte bună",
"Schreib dem ganzen Team (öffentlicher Showroom) oder privat an bestimmte Personen und/oder Funktionen — mit optionaler Kopie.":"Scrie întregii echipe (Showroom public) sau privat anumitor persoane și/sau funcții — cu copie opțională.",
"Sehtest, Tauglichkeit, ärztliche Atteste / Krankenhaus-Zertifikate, Schulungen … Mit Ablaufdatum pflegen — 30 Tage vor Ablauf warnt das Cockpit automatisch. Der Mitarbeiter sieht seine Nachweise im Profil.":"Test ocular, aptitudine, adeverințe medicale / certificate de spital, instruiri … Menține cu dată de expirare — cu 30 de zile înainte de expirare Cockpit-ul avertizează automat. Angajatul își vede dovezile în profil.",
"Standard":"Standard",
"Startadresse":"Adresă de plecare",
"Startpunkt/Adresse und Telefon kannst du selbst pflegen — die Änderung landet sofort in den Stammdaten der Disposition (auch Basis der Kraftstoff-Berechnung).":"Punctul de plecare/adresa și telefonul le poți întreține tu însuți — modificarea ajunge imediat în datele de bază ale dispeceratului (și baza calculului combustibilului).",
"Status gesetzt: fehlt":"Stare setată: lipsă",
"Std. = Standardsatz. Leere Funktions-Felder nutzen den Standardsatz. Grundlage der Verdienst-Schätzung in Monat/Statistik und beim Mitarbeiter.":"Std. = tarif standard. Câmpurile de funcție goale folosesc tariful standard. Baza estimării câștigului în Lună/statistici și la angajat.",
"Stufe entfernen":"Elimină nivelul",
"Stufe hinzufügen":"Adaugă nivel",
"TEAM & ROLLEN":"ECHIPĂ ȘI ROLURI",
"Team-Feed":"Team-Feed",
"TEAM-FEED":"TEAM-FEED",
"Umgezogen: Team-Rollen einladen, zuweisen und verwalten jetzt gebündelt im Bereich Mein Konto.":"Mutat: invitarea, atribuirea și gestionarea rolurilor de echipă sunt acum grupate în secțiunea Contul meu.",
"Upload durch den Sakra der Schicht (ohne Sakra: das ganze Team). „Geprüft“ setzt automatisch den LN-Haken des Tages. Dateiname beim Download: LN_Baustelle_Datum.":"Încărcare de către Sakra turei (fără Sakra: toată echipa). „Verificat” pune automat bifa LN a zilei. Numele fișierului la descărcare: LN_Șantier_Dată.",
"verbergen":"ascunde",
"Vor- und Nachname":"Prenume și nume",
"WARTUNG · CACHE & UPLOADS":"MENTENANȚĂ · CACHE ȘI ÎNCĂRCĂRI",
"Was würde eine Schicht bringen? Datum + Zeiten wählen — Nacht-, Sonntags- & Feiertagsregeln kommen live aus den Firmeneinstellungen.":"Cât ar aduce o tură? Alege data + orele — regulile de noapte, duminică și sărbătoare vin live din setările firmei.",
"Was wurde wann, wo, in welchem Zustand bearbeitet — Woche für Woche (neueste zuerst).":"Ce a fost prelucrat, când, unde și în ce stare — săptămână de săptămână (cele mai noi primele).",
"Wiederholen":"Repetă",
"Zeigt Beispiel-Daten zum Vorführen & Testen. Änderungen im Demo-Modus werden NICHT gespeichert und berühren die echten Daten nicht — nur Administrator & Geschäftsführung.":"Afișează date de exemplu pentru demonstrație și testare. Modificările în modul demo NU se salvează și nu afectează datele reale — doar administrator și direcțiune.",
"Zugänge der Disposition: neue Rolle per E-Mail einladen, die Rolle eines bestehenden Zugangs ändern, Passwort zurücksetzen oder Zugang deaktivieren. Zugang nur auf Einladung — niemand kann sich selbst registrieren.":"Accesele dispeceratului: invită un rol nou prin e-mail, schimbă rolul unui acces existent, resetează parola sau dezactivează accesul. Acces doar pe bază de invitație — nimeni nu se poate înregistra singur.",
"Zurück zur Liste":"Înapoi la listă",

"+ Ausgabe":"+ Cheltuială","+ Feiertag":"+ Sărbătoare","Abw. bez.":"Abs. plătite","Bezahlte Abwesenheiten (Urlaub, Krank, UP, Feiertag) zählen im Brutto — nackter Grundlohn, ohne Zuschläge.":"Absențele plătite (concediu, boală, UP, sărbătoare) intră în brut — la tariful de bază simplu, fără sporuri.","+ Pauschale":"+ Forfetar","+ Rechnung":"+ Factură","+ Woche":"+ Săptămână","+ Mitarbeiter":"+ Angajat",
"4-stellig":"4 cifre","A-Nummer":"Număr A","Abgelehnt":"Respins","Ablehnen":"Respinge","Abmelden":"Deconectare","Administrator":"Administrator",
"Aktiv":"Activ","Alle":"Toate","Alles Gute zum Geburtstag":"La mulți ani","Allgemein":"General","Anmelden":"Conectare","Anträge":"Cereri","Art":"Tip",
"Baustelle":"Șantier","Baustellen":"Șantiere","Bericht":"Raport","Bestätigen":"Confirmă","Betrag €":"Sumă €","Bis":"Până la","Chat":"Chat","Cockpit":"Cockpit",
"Controlling":"Control de gestiune","Demo laden":"Încarcă demo","Diese Woche keine Einsätze":"Nicio tură săptămâna aceasta","Disposition":"Dispecerat",
"Disposition öffnen":"Deschide dispeceratul","Dein Geburtstag":"Ziua ta de naștere","Deine Sprache":"Limba ta","Einnahmen":"Venituri",
"Einsatzleitung":"Conducerea operațiunilor","Einsätze":"Ture","Erfolgreich":"Reușit","Excel importieren":"Importă Excel","ersetzt":"înlocuite","Excel importiert":"Excel importat","Foto ändern":"Schimbă fotografia",
"Funktion":"Funcție","Geburtstag":"Zi de naștere","Geld":"Salariu","Genehmigen":"Aprobă","Genehmigt":"Aprobat","Gesamt":"Total","Geschäftsführung":"Direcțiune",
"Gespräch":"Discuție","Gewinn":"Profit","Grundlohn":"Salariu de bază","Hell / Dunkel":"Luminos / Întunecat","Herunterladen":"Descarcă",
"Herzlichen Glückwunsch zum Geburtstag! Das ganze Josan-Team wünscht dir alles Gute, Gesundheit und einen wunderbaren Tag.":"La mulți ani! Întreaga echipă Josan îți urează numai bine, sănătate și o zi minunată.",
"Kopieren":"Copiază","Kosten & Erlöse":"Costuri și venituri","Kraftstoff":"Combustibil","Krankmeldung":"Concediu medical","Kunde":"Client",
"Leistungsnachweise":"Dovezi de prestație (LN)","Lohn":"Salariu","Lohn-Monat":"Luna de salarizare","Lohnabrechnungen":"Fluturași de salariu","Lohnbuchhaltung":"Contabilitate salarii",
"Los geht's!":"Să începem!","Löschen":"Șterge","Material":"Material","Menge":"Cantitate","Mg.":"Cant.","Standort":"Locație","Materialwirtschaft":"Gestiunea materialelor","Mitarbeiter":"Angajați","Quelle":"Sursă","Herkunft des Leistungsnachweises":"Originea dovezii de prestație",
"Mitteilungen":"Mesaje","Monat":"Lună","Monat & Statistik":"Lună și statistici","Name":"Nume","Name oder PIN falsch.":"Nume sau PIN greșit.",
"Notfall":"Urgență","Notfallkontakt":"Contact de urgență","Offen":"Deschis","PIN wiederholen":"Repetă PIN","Plan":"Plan","Profil":"Profil",
"Rechnungen":"Facturi","Rechnungs-Nr.":"Nr. factură","Resturlaub":"Concediu rămas","Rolle":"Rol","Schicht-Tausch":"Schimb de tură","Schichten":"Ture",
"Speichern":"Salvează","Sprache / Language":"Limbă","Stammdaten":"Date de bază","Startpunkt":"Punct de plecare","Status":"Stare","Tag":"Zi","Tage":"zile",
"Telefon":"Telefon","Urlaub":"Concediu","Urlaubsanspruch":"Drept de concediu","Von":"De la","Vorschuss":"Avans","Weiter":"Continuă","WhatsApp":"WhatsApp",
"Willkommen":"Bine ai venit","Woche":"Săptămână","Wochen":"Săptămâni","Wochenbilanz":"Bilanțul săptămânii","Wochenplan":"Planul săptămânii",
"Wochenplan bestätigen":"Confirmă planul săptămânii","Zeiten erfassen":"Introdu orele","Zurück":"Înapoi","Zuschläge":"Sporuri","abbrechen":"anulează",
"abgelehnt":"respins","bearbeiten":"editează","eingereicht":"trimis","frei":"liber","genehmigt":"aprobat","gelesen & verstanden ✓":"citit și înțeles ✓",
"hochladen":"încarcă","netto":"net","schließen":"închide","speichern":"salvează","HEUTE":"AZI","Freie Tage:":"Zile libere:",
"digital erfasst ✓":"înregistrat digital ✓","⚠ Problem auf dieser Baustelle melden":"⚠ Raportează o problemă pe acest șantier",
"✋ Kann nicht — Einsatzleitung informieren":"✋ Nu pot veni — anunță conducerea","✓ Plan bestätigt · danke":"✓ Plan confirmat · mulțumesc",
"📍 Treffpunkt":"📍 Punct de întâlnire","👤 Ansprechpartner (Name · Tel · Mail)":"👤 Persoană de contact (nume · tel · e-mail)","🦺 PSA & Kleidung":"🦺 EIP și echipament","🛡 Sicherheit":"🛡 Siguranță",
"MEINE DATEN":"DATELE MELE","MEINE LOHNABRECHNUNGEN":"FLUTURAȘII MEI","MEINE NACHWEISE (SEHTEST, TAUGLICHKEIT …)":"CERTIFICATELE MELE (TEST OCULAR, APTITUDINE …)",
"MEINE VERFÜGBARKEIT — NÄCHSTE 3 WOCHEN":"DISPONIBILITATEA MEA — URMĂTOARELE 3 SĂPTĂMÂNI","PROFILFOTO":"FOTOGRAFIE DE PROFIL","PIN ÄNDERN":"SCHIMBĂ PIN",
"SPRACHE, GEBURTSTAG & NOTFALLKONTAKT":"LIMBĂ, ZI DE NAȘTERE ȘI CONTACT DE URGENȚĂ","URLAUB & STUNDENKONTO":"CONCEDIU ȘI CONT DE ORE","ZUSCHLAG-RECHNER":"CALCULATOR DE SPORURI",
"AUFSCHLÜSSELUNG NACH FUNKTION":"DETALIERE PE FUNCȚII","GESAMT — ALLE GELADENEN WOCHEN":"TOTAL — TOATE SĂPTĂMÂNILE ÎNCĂRCATE",
"VORAUSSICHTLICHER VERDIENST · BRUTTO":"CÂȘTIG ESTIMAT · BRUT","Verdienst (brutto, geschätzt)":"Câștig (brut, estimat)","Netto-Stunden":"Ore nete",
"Gesamt (brutto, geschätzt)":"Total (brut, estimat)","davon Zuschläge (Nacht / Sonntag / Feiertag …)":"din care sporuri (noapte / duminică / sărbătoare …)",
"In der App genehmigt":"Aprobat în aplicație","PSA vollständig — hiermit bestätigt":"EIP complet — confirm","Geschäftsführung anrufen":"Sună direcțiunea",
"Montag":"Luni","Dienstag":"Marți","Mittwoch":"Miercuri","Donnerstag":"Joi","Freitag":"Vineri","Samstag":"Sâmbătă","Sonntag":"Duminică",
"Mo":"Lu","Di":"Ma","Mi":"Mi","Do":"Jo","Fr":"Vi","Sa":"Sâ","So":"Du",
"Storniert":"Anulat","Entscheidung offen":"Decizie în așteptare","Ausfallschicht bezahlt":"Tură anulată plătită","Ausfallschicht unbezahlt":"Tură anulată neplătită",
"Urlaub / Abwesenheit":"Concediu / absență","Krankmeldung (AU)":"Concediu medical (AU)","Mitarbeitergespräch":"Discuție cu angajatul","Schwarzes Brett":"Avizier",
"Dein Leistungsnachweis wurde geprüft und akzeptiert":"Dovada ta de prestație (LN) a fost verificată și acceptată",
"Dein Leistungsnachweis wurde abgelehnt":"Dovada ta de prestație (LN) a fost respinsă",
"bitte neu hochladen.":"te rugăm să o încarci din nou.","danke!":"mulțumim!","Abbrechen":"Anulează","Senden":"Trimite","Jetzt melden":"Raportează acum","Anmerkung (optional)":"Notă (opțional)",

// P2 — clopoțel & centru de notificări
"Benachrichtigungen":"Notificări","Zu erledigen":"De rezolvat","Infos":"Informații",
"Keine Benachrichtigungen":"Nicio notificare","Alle als gelesen markieren":"Marchează tot ca citit",
"Zur Kenntnis genommen":"Luat la cunoștință","Ungelesen":"Necitit","Zeitraum":"Perioadă",
// P2 — confirmare în trei stări (vedere MA + panoul săptămânii)
"Ganze Woche bestätigen":"Confirmă toată săptămâna",
"Geändert — bitte neu bestätigen":"Modificat — te rugăm să reconfirmi",
"Neu bestätigen":"Reconfirmă","neu zu bestätigen":"de reconfirmat",
"Grund (optional)":"Motiv (opțional)","Noch unsicher":"Încă nesigur","unsicher":"nesigur",
"offen":"în așteptare","bestätigt":"confirmat",
"bevorstehend":"viitoare",
"Schicht bestätigt ✓":"Tură confirmată ✓",
"Schicht abgelehnt — Einsatzleitung ist informiert":"Tură refuzată — dispeceratul a fost informat",
"Als unsicher gespeichert":"Salvat ca nesigur",
"Alle offenen Schichten bestätigt ✓":"Toate turele în așteptare confirmate ✓",
"Schichten warten auf deine Antwort":"ture așteaptă răspunsul tău",
// P2 — cine nu a confirmat + răspunsuri WhatsApp
"Bestätigungen":"Confirmări","WER HAT NICHT BESTÄTIGT":"CINE NU A CONFIRMAT",
"Alle erinnern":"Reamintește tuturor","Erinnerung gesendet":"Reamintire trimisă",
"Plan gesendet":"Plan trimis","Plan noch nicht gesendet":"Planul nu a fost încă trimis",
"Deadline":"Termen","Stufe":"Nivel","erinnert":"reamintit",
"Eskalation Teamleitung":"Escaladare la șeful de echipă",
"Rückmeldung erfassen":"Înregistrează răspunsul","Antwort aus WhatsApp übernehmen":"Înregistrează răspunsul din WhatsApp",
"Ganze Woche bestätigt":"Toată săptămâna confirmată","Ganze Woche abgelehnt":"Toată săptămâna refuzată",
"Ganze Woche":"Toată săptămâna","Schicht":"Tură",
"empfangen":"primit","erfasst von":"înregistrat de",
"Konflikt — neuere App-Entscheidung hat Vorrang":"Conflict — decizia mai recentă din aplicație are prioritate",
"Validieren & übernehmen":"Validează & aplică","Verwerfen":"Respinge",
"Keine offenen Rückmeldungen.":"Niciun răspuns în așteptare.","Zuletzt entschieden":"Decise recent",
"validiert":"validat","verworfen":"respins",
"PLANUNGS-FÄLLE":"CAZURI DE PLANIFICARE","entschieden":"decis",
"Geänderte Schichten bitte neu bestätigen":"Ture modificate — te rugăm să reconfirmi",
"Einsatzleitung ist informiert":"dispeceratul a fost informat",
"Datum":"Dată","Uhrzeit":"Oră","Ort":"Loc","Treffpunkt":"Punct de întâlnire",
"Nur grün bestätigte Schichten zählen in die bestätigten Stunden":"Doar turele confirmate pe verde contează în orele confirmate",
"Heute":"Azi","Jetzt":"Acum","überfällig":"întârziat","Baustellen-Hinweis":"Indicație de șantier",
"Neue Schicht zugewiesen":"Tură nouă atribuită","Schicht geändert — neu bestätigen":"Tură modificată — confirmă din nou",
"Leistungsnachweis abgelehnt":"Dovadă de prestație respinsă","Lohnabrechnung verfügbar":"Fluturaș de salariu disponibil",

"BENACHRICHTIGUNGEN":"NOTIFICĂRI","aktiv":"activ",
"Push aufs Handy — Schicht-Zuweisungen, Änderungen und Erinnerungen, auch bei geschlossener App.":"Notificări push pe telefon — atribuiri de ture, modificări și memento-uri, chiar și cu aplicația închisă.",
"Benachrichtigungen aktivieren":"Activează notificările","Benachrichtigungen deaktivieren":"Dezactivează notificările",
"Benachrichtigungen aktiviert ✓":"Notificări activate ✓","Benachrichtigungen ausgeschaltet":"Notificări dezactivate",
"Push-Benachrichtigungen sind aktiv — du wirst sofort informiert, wenn sich dein Plan ändert.":"Notificările push sunt active — ești informat imediat ce planul tău se schimbă.",
"Erhalte eine Nachricht auf dein Handy, sobald sich dein Plan ändert — auch wenn die App geschlossen ist.":"Primești un mesaj pe telefon imediat ce planul tău se schimbă — chiar și când aplicația este închisă.",
"Vom Browser blockiert — bitte Benachrichtigungen in den Browser-Einstellungen erlauben.":"Blocat de browser — permite notificările în setările browserului.",
"Dieser Browser unterstützt keine Push-Benachrichtigungen. Auf dem iPhone zuerst die App zum Startbildschirm hinzufügen.":"Acest browser nu acceptă notificări push. Pe iPhone, adaugă mai întâi aplicația pe ecranul principal.",
"Push ist auf diesem Server noch nicht eingerichtet — kommt mit dem neuen Server.":"Push nu este încă configurat pe acest server — vine odată cu noul server.",
"Aktivierung fehlgeschlagen":"Activarea a eșuat",

// P3 — Kraftstoff-Anfrage MA (pas cu pas, sold, bon + OCR) & fila Stunden
"Stunden":"Ore","NETTO-ARBEITSSTUNDEN":"ORE NETE LUCRATE","VERLAUF":"ISTORIC",
"Geleistete Netto-Stunden (ohne Pausen) — dein Arbeits-Verlauf pro Tag, Woche oder Monat. Storniert & unbezahlte Ausfälle zählen nicht.":"Ore nete prestate (fără pauze) — istoricul tău de lucru pe zi, săptămână sau lună. Anulate & anulările neplătite nu contează.",
"Noch keine Einsätze.":"Încă nu există ture.","Noch keine Wochen geplant.":"Încă nu sunt săptămâni planificate.",
"Umwege":"Ocolișuri","Umweg":"Ocoliș","Umweg hinzufügen":"Adaugă ocoliș",
"Wofür brauchst du Kraftstoff?":"Pentru ce ai nevoie de carburant?",
"Fahrt zu einem geplanten Einsatz":"Drum către o tură planificată",
"Besonderheit":"Caz special","Fahrt ohne Schicht — Grund ist Pflicht":"Drum fără tură — motivul este obligatoriu",
"Schichten werden geladen …":"Se încarcă turele …",
"Keine anstehende Schicht gefunden — wähle Besonderheit und beschreibe die Fahrt.":"Nicio tură viitoare găsită — alege Caz special și descrie drumul.",
"Grund der Besonderheit (Pflicht)":"Motivul cazului special (obligatoriu)",
"z. B. Material vom Lager zur Baustelle bringen …":"ex. a duce material din depozit la șantier …",
"Ziel-Adresse":"Adresa de destinație","Wohin ging die Fahrt?":"Unde a mers drumul?",
"Von wo startest du?":"De unde pornești?","Adresse aus dem Profil übernehmen":"Preia adresa din profil",
"Vorausgefüllt aus deinem Profil — für diese Fahrt anpassbar.":"Precompletată din profilul tău — modificabilă pentru acest drum.",
"Gab es Umwege?":"Au existat ocolișuri?",
"Keine Umwege? Einfach weiter. Jeder Umweg braucht Adresse UND Begründung.":"Fără ocolișuri? Continuă simplu. Fiecare ocoliș are nevoie de adresă ȘI justificare.",
"Adresse des Umwegs":"Adresa ocolișului","Warum dieser Umweg? (Pflicht)":"De ce acest ocoliș? (obligatoriu)",
"Womit bist du gefahren?":"Cu ce ai condus?","Auto":"Mașină",
"Fahrzeug aus dem Fuhrpark":"Vehicul din flotă","Kein Fahrzeug im Fuhrpark hinterlegt — der Typ genügt.":"Niciun vehicul înregistrat în flotă — tipul este suficient.",
"Standard-Verbrauch":"Consum standard","Dir zugeordnet":"Alocat ție",
"Hin & zurück?":"Dus-întors?","Hin & zurück":"Dus-întors","Nur Hinfahrt":"Doar dus",
"Alles prüfen & senden":"Verifică tot & trimite","… und zurück":"… și înapoi",
"wird berechnet …":"se calculează …","Berechnung folgt (offline eingereicht)":"Calculul urmează (trimis offline)",
"Geschätzter Betrag":"Sumă estimată","Vorschlag — wird von der Disposition geprüft":"Propunere — va fi verificată de dispecerat",
"Dokument anhängen (optional)":"Atașează document (opțional)","Anfrage senden":"Trimite cererea",
"Anfrage gesendet — die Disposition prüft":"Cerere trimisă — dispeceratul verifică",
"Besonderheit: Grund ist Pflicht":"Caz special: motivul este obligatoriu","Startadresse angeben":"Introdu adresa de pornire",
"Jeder Umweg braucht Adresse und Grund":"Fiecare ocoliș are nevoie de adresă și motiv","Fahrzeugtyp wählen":"Alege tipul vehiculului",
"bitte Foto + Betrag einreichen":"te rugăm trimite foto + sumă","Beleg fotografieren":"Fotografiază bonul",
"Beleg wird gelesen …":"Se citește bonul …","Erkannt:":"Detectat:","Beleg senden":"Trimite bonul",
"Beleg gesendet":"Bon trimis","Differenz":"Diferență","wird deinem Konto belastet":"va fi debitată din contul tău",
"Beleg gesendet — danke!":"Bon trimis — mulțumim!",
"Deine Eingabe zählt — der erkannte Betrag ist nur ein Vorschlag für die Prüfung.":"Introducerea ta contează — suma detectată este doar o propunere pentru verificare.",
"Mein Kraftstoff-Konto":"Contul meu de carburant",
"Offene Differenz — wird mit der nächsten Freigabe verrechnet, sobald freigeschaltet.":"Diferență deschisă — va fi compensată cu următoarea aprobare, odată activată.",
"Verlauf verbergen":"Ascunde istoricul","Verlauf ansehen":"Vezi istoricul",
"Tankbeleg-Differenz":"Diferență bon carburant","Aufrechnung":"Compensare","Korrektur":"Corecție","Auszahlung":"Plată",
"Wird geladen …":"Se încarcă …","Noch keine Kraftstoff-Anfrage — starte oben deine erste.":"Încă nicio cerere de carburant — începe prima mai sus.",
"angenommen":"acceptată","ausgezahlt":"plătită","Beleg erhalten":"Bon primit","abgeschlossen":"finalizată",
"Vorschlag":"Propunere","Freigegeben":"Aprobat","Gesendet":"Trimis","Ablehnungsgrund":"Motivul respingerii","Beleg":"Bon",
"Der geschätzte Betrag ist ein Vorschlag — die Disposition prüft jede Anfrage und gibt den Betrag frei. Beide Beträge bleiben sichtbar.":"Suma estimată este o propunere — dispeceratul verifică fiecare cerere și aprobă suma. Ambele sume rămân vizibile.",
"Zurück zu den Anträgen":"Înapoi la cereri","Meine Anfragen":"Cererile mele","Neue Anfrage":"Cerere nouă",

"Anfragen":"Cereri","Belege & Konten":"Bonuri & conturi","Leitstand (Anfragen & Belege)":"Pupitru de comandă (cereri & bonuri)","Auswertung (Wochen-Tabelle)":"Analiză (tabel săptămânal)",
"ANFRAGEN — FREIGABE":"CERERI — APROBARE","Keine Kraftstoff-Anfragen.":"Nicio cerere de carburant.",
"Freigegebenen Betrag angeben":"Introdu suma aprobată","Bearbeitungs-Notiz ist Pflicht":"Nota de procesare este obligatorie",
"Anfrage abgelehnt — der Mitarbeiter wurde benachrichtigt":"Cerere respinsă — angajatul a fost anunțat","Ablehnungsgrund ist Pflicht":"Motivul respingerii este obligatoriu",
"Bearbeitungs-Notiz (Pflicht — dokumentiert die Annahme)":"Notă de procesare (obligatorie — documentează aprobarea)",
"z. B. Materialfahrt bestätigt, Betrag auf Standardroute angepasst …":"ex. cursă de materiale confirmată, sumă ajustată la ruta standard …",
"Annehmen & senden":"Aprobă & trimite","Ablehnungsgrund (Pflicht — der Mitarbeiter sieht ihn)":"Motivul respingerii (obligatoriu — angajatul îl vede)",
"z. B. Privatfahrten werden nicht erstattet …":"ex. cursele private nu se rambursează …","Annehmen":"Aprobă","Betrag angeben":"Introdu suma",
"Reihenfolge: älteste offene Anfrage zuerst. Beide Beträge bleiben dauerhaft gespeichert — der Vorschlag ist eine Rechenhilfe, freigegeben wird, was du einträgst.":"Ordine: cea mai veche cerere deschisă mai întâi. Ambele sume rămân salvate permanent — propunerea e un ajutor de calcul, se aprobă ce introduci tu.",
"Dokument":"Document","Chat zur Transaktion":"Chatul tranzacției","Noch keine Nachrichten zu dieser Transaktion.":"Încă niciun mesaj pentru această tranzacție.",
"Nachricht schreiben …":"Scrie un mesaj …","geprüfter Betrag":"suma verificată","Konto":"Cont","Prüfung":"Verificare",
"du entscheidest, welcher Betrag gilt":"tu decizi ce sumă este valabilă","Eingabe Mitarbeiter":"Introducerea angajatului","OCR gelesen":"Citit de OCR","Abweichung":"Diferență","Beleg-Foto":"Fotografia bonului",
"Eingabe übernommen":"Introducere acceptată","Eingabe behalten":"Păstrează introducerea","OCR übernommen":"OCR acceptat","OCR übernehmen":"Acceptă OCR","Korrigieren":"Corectează","Manuell korrigiert":"Corectat manual",
"Der OCR-Wert ist nur ein Vorschlag — er wird nie automatisch übernommen. Liegt der geprüfte Betrag unter dem gesendeten, wird die Differenz dem Mitarbeiter-Konto belastet (bereits Verbuchtes wird korrigiert).":"Valoarea OCR e doar o propunere — nu se aplică niciodată automat. Dacă suma verificată e sub cea trimisă, diferența se scade din contul angajatului (înregistrările deja făcute se corectează).",
"Beleg fehlt seit":"Bon lipsă de","Tagen":"zile","Erinnern":"Reamintește","Erinnerung ohne Blockade — neue Anfragen bleiben möglich.":"Reamintire fără blocare — cererile noi rămân posibile.",
"NOCH NICHT FREIGEGEBEN":"ÎNCĂ NEAPROBAT","FREIGEGEBEN — BELEG FEHLT":"APROBAT — BON LIPSĂ","BELEG ERHALTEN — PRÜFUNG":"BON PRIMIT — VERIFICARE","ABGESCHLOSSEN":"ÎNCHEIAT",
"Anfrage(n) warten auf Freigabe — Reiter „Anfragen“.":"cerere(i) așteaptă aprobarea — fila „Cereri”.","Nichts in dieser Stufe.":"Nimic în această etapă.",
"MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG":"CONTURILE ANGAJAȚILOR — SOLDURI & COMPENSARE","Aufrechnung freigeschaltet":"Compensare activată","Aufrechnung gestoppt":"Compensare oprită",
"Keine Bewegungen.":"Nicio înregistrare.","Noch keine Konten oder Bewegungen.":"Încă niciun cont sau înregistrare.",
"Negativer Saldo = offene Tankbeleg-Differenzen. Freigeschaltete Aufrechnung zieht den Saldo automatisch von der NÄCHSTEN Freigabe ab — pro Mitarbeiter steuerbar.":"Sold negativ = diferențe deschise din bonuri. Compensarea activată scade automat soldul din URMĂTOAREA aprobare — reglabil per angajat.",
"geprüft":"verificat","Eingabe/Korrektur des Prüfers":"Introducerea/corectura verificatorului","Jahr":"An",
"BERICHT — BAUSTELLEN vs BESONDERHEITEN":"RAPORT — ȘANTIERE vs CAZURI SPECIALE","Baustellen (mit Schicht)":"Șantiere (cu tură)","Besonderheiten":"Cazuri speciale",
"Freigegeben gesamt":"Total aprobat","noch ohne Freigabe":"încă fără aprobare","Summe":"Sumă",
"Abgelehnte Anfragen kosten nichts und fließen nicht ein. „Vorschlag“ = Summe der berechneten Schätzungen, „Freigegeben“ = Summe der von dir fixierten Beträge — auf den Cent.":"Cererile respinse nu costă nimic și nu se includ. „Propunere” = suma estimărilor calculate, „Aprobat” = suma valorilor fixate de tine — la cent.",
"Nur Lesen — der Wochenplan wird von der Einsatzplanung gepflegt. Deine Spalte: „mit Auto“ 🚗 (im Kasten-Detail änderbar).":"Doar citire — planul săptămânal e întreținut de dispecerat. Coloana ta: „cu mașină” 🚗 (editabilă în detaliul casetei).",

"PLAN DER WOCHE (LESEN) — NUR MITARBEITER MIT AUTO":"PLANUL SĂPTĂMÂNII (CITIRE) — DOAR ANGAJAȚII CU MAȘINĂ",
"ohne Anfrage":"fără cerere","freigegeben":"aprobat","Beleg fehlt":"Bon lipsă","Beleg da":"Bon primit",
"Anfrage eingereicht":"Cerere depusă","Anfrage abgelehnt":"Cerere respinsă",
"Einsätze mit Auto":"misiuni cu mașină","mit freigegebener Anfrage":"cu cerere aprobată","Beleg(e) fehlen":"bon(uri) lipsă",
"Keine Auto-Einsätze in diesem Zeitraum.":"Nicio misiune cu mașină în această perioadă.",
"Nur die Mitarbeiter mit Auto — nicht der ganze Plan. Jede freigegebene Anfrage braucht ihren Tankbeleg; fehlende Belege stehen rot markiert.":"Doar angajații cu mașină — nu tot planul. Fiecare cerere aprobată are nevoie de bonul său de carburant; bonurile lipsă sunt marcate cu roșu.",
"Verbrauch Bus l/100 km":"Consum bus l/100 km","aus Anfrage":"din cerere","Umweg(e)":"ocol(uri)",
"BESONDERE FAHRTEN (OHNE SCHICHT) — FREIGEGEBEN":"CURSE SPECIALE (FĂRĂ TURĂ) — APROBATE","Route":"Traseu","Summe Besondere Fahrten":"Total curse speciale",
"Keine Fahrten in diesem Zeitraum.":"Nicio cursă în această perioadă.",
"Klicken: Fahrten mit Start, Umwegen und Ziel anzeigen":"Clic: afișează cursele cu plecare, ocoluri și destinație",
"FAHRTEN IM ZEITRAUM":"CURSE ÎN ACEASTĂ PERIOADĂ",
"Die Zahlen sind DYNAMISCH: jede genehmigte Anfrage — mit ihren Umwegen, ihrem Start- und Endpunkt — verändert den jeweiligen Volet (Baustellen oder Besonderheiten). Zeile anklicken zeigt die echten Routen.":"Cifrele sunt DINAMICE: fiecare cerere aprobată — cu ocolurile, punctul de plecare și de sosire — modifică panoul corespunzător (șantiere sau cazuri speciale). Clic pe un rând arată traseele reale."
,
"Fuhrpark":"Flotă","FUHRPARK — FAHRZEUGE":"FLOTĂ — VEHICULE",
"Fahrzeug hinzufügen":"Adaugă vehicul","Fahrzeug bearbeiten":"Editează vehiculul",
"Kennzeichen":"Număr de înmatriculare","Bezeichnung (z. B. VW Caddy)":"Denumire (ex. VW Caddy)","Fahrzeugtyp":"Tip vehicul",
"Eigener Verbrauch l/100 km (leer = Einstellung/Standard)":"Consum propriu l/100 km (gol = setare/standard)",
"TÜV bis":"ITP până la","Notiz (optional)":"Notiță (opțional)",
"verfügbar":"disponibil","unterwegs":"pe drum","Werkstatt":"Service auto","stillgelegt":"scos din uz",
"niemand zugeordnet":"nimeni atribuit","Zuordnung ändern":"Schimbă atribuirea",
"— niemand (Fahrzeug freigeben) —":"— nimeni (eliberează vehiculul) —",
"Historie":"Istoric","Keine Zuordnungs-Historie.":"Fără istoric de atribuire.","seit":"din",
"EINSTELLUNGEN — VERBRAUCH (AUTO & BUS)":"SETĂRI — CONSUM (MAȘINĂ & BUS)",
"Auto l/100 km":"Mașină l/100 km","Bus l/100 km":"Bus l/100 km","Einstellung":"Setare",
"Leer = Standard (Auto 8 · Bus 12). Ein eigener Wert am Fahrzeug hat immer Vorrang.":"Gol = standard (mașină 8 · bus 12). Valoarea proprie a vehiculului are întotdeauna prioritate.",
"Einstellungen gespeichert":"Setări salvate","Fahrzeug gespeichert":"Vehicul salvat","Zuordnung gespeichert":"Atribuire salvată",
"Noch keine Fahrzeuge — lege das erste an.":"Încă niciun vehicul — creează-l pe primul.",
"TÜV-Ampel: grün > 30 Tage · orange ≤ 30 · rot ≤ 7 oder abgelaufen.":"Semafor ITP: verde > 30 zile · portocaliu ≤ 30 · roșu ≤ 7 sau expirat.",
"Die Zuordnung ist historisiert — jeder Wechsel schließt die alte Periode und öffnet eine neue.":"Atribuirile sunt istorizate — fiecare schimbare închide perioada veche și deschide una nouă.",
"Kennzeichen ist Pflicht":"Numărul de înmatriculare este obligatoriu","Verbrauch muss größer 0 sein":"Consumul trebuie să fie mai mare de 0",
"Kennzeichen bereits vergeben":"Număr deja atribuit","Unbekannter Status":"Stare necunoscută","Fahrzeug nicht gefunden":"Vehiculul nu a fost găsit",
"Angefordert":"Solicitat","Eingereicht":"Trimis","Akzeptiert":"Acceptat",
"Leistungsnachweis(e) abgelehnt — bitte korrigieren":"Dovadă respinsă — te rugăm corectează",
"Leistungsnachweis(e) angefordert — bitte hochladen":"Dovadă solicitată — te rugăm încarcă",
"Leistungsnachweis hochgeladen — danke!":"Dovadă încărcată — mulțumim!",
"Bereits geprüft — kann nicht entfernt werden":"Deja verificată — nu poate fi ștearsă",
"Upload entfernt":"Încărcare ștearsă",
"offene Nachweise — bitte hochladen bzw. korrigieren":"dovezi în așteptare — încarcă sau corectează",
"Alles erledigt — keine offenen Leistungsnachweise.":"Totul e gata — nicio dovadă în așteptare.",
"Für dich als Sakra sind aktuell keine Schichten mit Leistungsnachweis geplant.":"Ca Sakra, momentan nu ai ture planificate cu dovadă de prestație.",
"Nachweis ansehen":"Vezi dovada","Leistungsnachweis hochladen":"Încarcă dovada",
"Korrigieren & neu hochladen":"Corectează și reîncarcă",
"Wird vom LN-Management geprüft":"Se verifică de către LN-Management",
"neu hochladen":"reîncarcă","Wird hochgeladen …":"Se încarcă …",
"Akzeptiert — LN auf der Baustelle gesetzt":"Acceptat — LN bifat pe șantier",
"Zu jeder Schicht, in der du Sakra bist, wird dein Leistungsnachweis angefordert. Lade ein Foto oder PDF hoch; das LN-Management prüft und hakt den LN auf der Baustelle ab.":"Pentru fiecare tură în care ești Sakra, ți se solicită dovada de prestație. Încarcă o poză sau un PDF; LN-Management verifică și bifează LN pe șantier.",
"Datei nicht gefunden":"Fișier negăsit"
};

// V2 · Glossaire opérationnel approfondi (Material/QR + Anträge).
// Ces parcours sont utilisés sur mobile sur le terrain : aucune instruction
// critique ne doit retomber silencieusement en allemand dans les 5 langues.
Object.assign(I18N.fr, {
  "Mein Material":"Mon matériel","Alles im Blick. Alles sauber zurück.":"Tout sous contrôle. Tout rendu correctement.",
  "Scanne den QR-Code beim Mitnehmen und beim Zurückbringen. So weißt du jederzeit, was noch bei dir ist.":"Scanne le QR code lors de la prise et du retour. Tu sais ainsi à tout moment ce qui est encore chez toi.",
  "QR-Code scannen":"Scanner le QR code","Mitnehmen oder zurückbringen":"Prendre ou rapporter","offene Positionen":"positions ouvertes","Teile bei dir":"articles chez toi","Baustellen":"chantiers",
  "NOCH BEI MIR":"ENCORE CHEZ MOI","Diese Positionen wurden dir zugeordnet. Wähle eine Karte, wenn du Material ins Lager zurückbringst.":"Ces articles te sont attribués. Choisis une carte lorsque tu rapportes du matériel au dépôt.",
  "Alles zurückgegeben":"Tout a été rendu","Du hast aktuell kein Lager-Material bei dir.":"Tu n'as actuellement aucun matériel du dépôt avec toi.","seit":"depuis","Ins Lager zurückbringen":"Rapporter au dépôt",
  "MEIN VERLAUF":"MON HISTORIQUE","zurückgebracht":"rapporté","mitgenommen":"pris","Diese Menge ist nicht im Lager verfügbar.":"Cette quantité n'est pas disponible au dépôt.","Du kannst nicht mehr zurückgeben, als dir zugeordnet ist.":"Tu ne peux pas rendre plus que la quantité qui t'est attribuée.",
  "SCHICHT-TAUSCH BEANTRAGEN":"DEMANDER UN ÉCHANGE DE SERVICE","VORSCHUSS BEANTRAGEN":"DEMANDER UNE AVANCE","Nur Schicht-Tausch: Diese Anfrage geht direkt an die Einsatzleitung.":"Uniquement échange de service : cette demande va directement à l'exploitation.","Nur Vorschuss: Diese Anfrage geht an Lohnbuchhaltung und Geschäftsführung.":"Uniquement avance : cette demande va à la paie et à la direction.",
  "MEINE TAUSCHANTRÄGE":"MES DEMANDES D'ÉCHANGE","MEINE VORSCHÜSSE":"MES AVANCES","Eigener Bereich":"Espace séparé","Check-in":"Pointage","Ich bin vor Ort":"Je suis sur place",
  "SCHICHT-TAUSCH":"ÉCHANGES DE SERVICE","VORSCHÜSSE":"AVANCES","Eigener Tausch-Bereich — zuständig ist die Einsatzleitung.":"Espace dédié aux échanges — traité par l'exploitation.","Eigener Vorschuss-Bereich — zuständig sind Lohnbuchhaltung und Geschäftsführung.":"Espace dédié aux avances — traité par la paie et la direction.",
  "Keine offenen Tauschanträge.":"Aucune demande d'échange ouverte.","Keine offenen Vorschüsse.":"Aucune avance ouverte.","Bearbeitet":"Traité",
  "BERICHT JE BAUSTELLE (für Teamleitung & Geschäftsführung)":"RAPPORT PAR CHANTIER (pour les responsables et la direction)","Material je Baustelle: ausgegeben, zurückgegeben und noch offen. So ist klar, was wo ist und was ins Lager zurück muss.":"Matériel par chantier : sorti, rendu et encore ouvert. On voit clairement ce qui se trouve où et ce qui doit revenir au dépôt.","Noch keine Materialbewegungen erfasst.":"Aucun mouvement de matériel enregistré.","alles zurück":"tout est rendu"
});
Object.assign(I18N.en, {
  "Mein Material":"My equipment","Alles im Blick. Alles sauber zurück.":"Everything in view. Everything returned properly.",
  "Scanne den QR-Code beim Mitnehmen und beim Zurückbringen. So weißt du jederzeit, was noch bei dir ist.":"Scan the QR code when taking and returning equipment. You will always know what is still assigned to you.",
  "QR-Code scannen":"Scan QR code","Mitnehmen oder zurückbringen":"Take or return","offene Positionen":"open items","Teile bei dir":"items with you","Baustellen":"sites",
  "NOCH BEI MIR":"STILL WITH ME","Diese Positionen wurden dir zugeordnet. Wähle eine Karte, wenn du Material ins Lager zurückbringst.":"These items are assigned to you. Select a card when returning equipment to the warehouse.",
  "Alles zurückgegeben":"Everything returned","Du hast aktuell kein Lager-Material bei dir.":"You currently have no warehouse equipment with you.","seit":"since","Ins Lager zurückbringen":"Return to warehouse",
  "MEIN VERLAUF":"MY HISTORY","zurückgebracht":"returned","mitgenommen":"taken","Diese Menge ist nicht im Lager verfügbar.":"This quantity is not available in the warehouse.","Du kannst nicht mehr zurückgeben, als dir zugeordnet ist.":"You cannot return more than the quantity assigned to you.",
  "SCHICHT-TAUSCH BEANTRAGEN":"REQUEST SHIFT SWAP","VORSCHUSS BEANTRAGEN":"REQUEST ADVANCE","Nur Schicht-Tausch: Diese Anfrage geht direkt an die Einsatzleitung.":"Shift swaps only: this request goes directly to operations.","Nur Vorschuss: Diese Anfrage geht an Lohnbuchhaltung und Geschäftsführung.":"Advances only: this request goes to payroll and management.",
  "MEINE TAUSCHANTRÄGE":"MY SWAP REQUESTS","MEINE VORSCHÜSSE":"MY ADVANCES","Eigener Bereich":"Separate area","Check-in":"Check-in","Ich bin vor Ort":"I am on site",
  "SCHICHT-TAUSCH":"SHIFT SWAPS","VORSCHÜSSE":"ADVANCES","Eigener Tausch-Bereich — zuständig ist die Einsatzleitung.":"Dedicated swap area — handled by operations.","Eigener Vorschuss-Bereich — zuständig sind Lohnbuchhaltung und Geschäftsführung.":"Dedicated advance area — handled by payroll and management.",
  "Keine offenen Tauschanträge.":"No open swap requests.","Keine offenen Vorschüsse.":"No open advances.","Bearbeitet":"Processed",
  "BERICHT JE BAUSTELLE (für Teamleitung & Geschäftsführung)":"REPORT BY SITE (for team leads and management)","Material je Baustelle: ausgegeben, zurückgegeben und noch offen. So ist klar, was wo ist und was ins Lager zurück muss.":"Equipment by site: issued, returned and still open. This shows what is where and what must return to the warehouse.","Noch keine Materialbewegungen erfasst.":"No equipment movements recorded yet.","alles zurück":"everything returned"
});
Object.assign(I18N.tr, {
  "Mein Material":"Malzemelerim","Alles im Blick. Alles sauber zurück.":"Her şey göz önünde. Her şey düzenli iade.",
  "Scanne den QR-Code beim Mitnehmen und beim Zurückbringen. So weißt du jederzeit, was noch bei dir ist.":"Malzemeyi alırken ve iade ederken QR kodunu tara. Böylece sende ne kaldığını her zaman bilirsin.",
  "QR-Code scannen":"QR kodunu tara","Mitnehmen oder zurückbringen":"Al veya iade et","offene Positionen":"açık kalem","Teile bei dir":"sendeki parça","Baustellen":"şantiyeler",
  "NOCH BEI MIR":"HÂLÂ BENDE","Diese Positionen wurden dir zugeordnet. Wähle eine Karte, wenn du Material ins Lager zurückbringst.":"Bu malzemeler sana atandı. Depoya iade ederken ilgili kartı seç.",
  "Alles zurückgegeben":"Her şey iade edildi","Du hast aktuell kein Lager-Material bei dir.":"Şu anda sende depo malzemesi yok.","seit":"başlangıç","Ins Lager zurückbringen":"Depoya iade et",
  "MEIN VERLAUF":"GEÇMİŞİM","zurückgebracht":"iade edildi","mitgenommen":"alındı","Diese Menge ist nicht im Lager verfügbar.":"Bu miktar depoda mevcut değil.","Du kannst nicht mehr zurückgeben, als dir zugeordnet ist.":"Sana atanandan daha fazla miktar iade edemezsin.",
  "SCHICHT-TAUSCH BEANTRAGEN":"VARDİYA DEĞİŞİMİ TALEP ET","VORSCHUSS BEANTRAGEN":"AVANS TALEP ET","Nur Schicht-Tausch: Diese Anfrage geht direkt an die Einsatzleitung.":"Yalnızca vardiya değişimi: talep doğrudan operasyon yönetimine gider.","Nur Vorschuss: Diese Anfrage geht an Lohnbuchhaltung und Geschäftsführung.":"Yalnızca avans: talep bordro ve yönetime gider.",
  "MEINE TAUSCHANTRÄGE":"VARDİYA DEĞİŞİM TALEPLERİM","MEINE VORSCHÜSSE":"AVANSLARIM","Eigener Bereich":"Ayrı bölüm","Check-in":"Giriş bildirimi","Ich bin vor Ort":"Sahadayım",
  "SCHICHT-TAUSCH":"VARDİYA DEĞİŞİMLERİ","VORSCHÜSSE":"AVANSLAR","Eigener Tausch-Bereich — zuständig ist die Einsatzleitung.":"Ayrı vardiya değişim bölümü — operasyon yönetimi sorumludur.","Eigener Vorschuss-Bereich — zuständig sind Lohnbuchhaltung und Geschäftsführung.":"Ayrı avans bölümü — bordro ve yönetim sorumludur.",
  "Keine offenen Tauschanträge.":"Açık vardiya değişim talebi yok.","Keine offenen Vorschüsse.":"Açık avans yok.","Bearbeitet":"İşlendi",
  "BERICHT JE BAUSTELLE (für Teamleitung & Geschäftsführung)":"ŞANTİYE BAZINDA RAPOR (ekip liderleri ve yönetim için)","Material je Baustelle: ausgegeben, zurückgegeben und noch offen. So ist klar, was wo ist und was ins Lager zurück muss.":"Şantiye bazında malzeme: verilen, iade edilen ve açık kalan. Neyin nerede olduğu ve depoya neyin dönmesi gerektiği açıktır.","Noch keine Materialbewegungen erfasst.":"Henüz malzeme hareketi kaydedilmedi.","alles zurück":"her şey iade edildi"
});
Object.assign(I18N.pl, {
  "Mein Material":"Mój sprzęt","Alles im Blick. Alles sauber zurück.":"Wszystko pod kontrolą. Wszystko prawidłowo zwrócone.",
  "Scanne den QR-Code beim Mitnehmen und beim Zurückbringen. So weißt du jederzeit, was noch bei dir ist.":"Skanuj kod QR przy pobraniu i zwrocie. Zawsze będziesz wiedzieć, co nadal jest u Ciebie.",
  "QR-Code scannen":"Skanuj kod QR","Mitnehmen oder zurückbringen":"Pobierz lub zwróć","offene Positionen":"otwarte pozycje","Teile bei dir":"sztuki u Ciebie","Baustellen":"budowy",
  "NOCH BEI MIR":"NADAL U MNIE","Diese Positionen wurden dir zugeordnet. Wähle eine Karte, wenn du Material ins Lager zurückbringst.":"Te pozycje są przypisane do Ciebie. Wybierz kartę podczas zwrotu sprzętu do magazynu.",
  "Alles zurückgegeben":"Wszystko zwrócone","Du hast aktuell kein Lager-Material bei dir.":"Obecnie nie masz przy sobie sprzętu magazynowego.","seit":"od","Ins Lager zurückbringen":"Zwróć do magazynu",
  "MEIN VERLAUF":"MOJA HISTORIA","zurückgebracht":"zwrócono","mitgenommen":"pobrano","Diese Menge ist nicht im Lager verfügbar.":"Ta ilość nie jest dostępna w magazynie.","Du kannst nicht mehr zurückgeben, als dir zugeordnet ist.":"Nie możesz zwrócić więcej niż przypisana ilość.",
  "SCHICHT-TAUSCH BEANTRAGEN":"ZŁÓŻ WNIOSEK O ZAMIANĘ ZMIANY","VORSCHUSS BEANTRAGEN":"ZŁÓŻ WNIOSEK O ZALICZKĘ","Nur Schicht-Tausch: Diese Anfrage geht direkt an die Einsatzleitung.":"Tylko zamiana zmiany: wniosek trafia bezpośrednio do kierownictwa operacyjnego.","Nur Vorschuss: Diese Anfrage geht an Lohnbuchhaltung und Geschäftsführung.":"Tylko zaliczka: wniosek trafia do kadr płacowych i zarządu.",
  "MEINE TAUSCHANTRÄGE":"MOJE WNIOSKI O ZAMIANĘ","MEINE VORSCHÜSSE":"MOJE ZALICZKI","Eigener Bereich":"Oddzielna sekcja","Check-in":"Zgłoszenie obecności","Ich bin vor Ort":"Jestem na miejscu",
  "SCHICHT-TAUSCH":"ZAMIANY ZMIAN","VORSCHÜSSE":"ZALICZKI","Eigener Tausch-Bereich — zuständig ist die Einsatzleitung.":"Oddzielna sekcja zamian — odpowiada kierownictwo operacyjne.","Eigener Vorschuss-Bereich — zuständig sind Lohnbuchhaltung und Geschäftsführung.":"Oddzielna sekcja zaliczek — odpowiadają kadry płacowe i zarząd.",
  "Keine offenen Tauschanträge.":"Brak otwartych wniosków o zamianę.","Keine offenen Vorschüsse.":"Brak otwartych zaliczek.","Bearbeitet":"Rozpatrzone",
  "BERICHT JE BAUSTELLE (für Teamleitung & Geschäftsführung)":"RAPORT WEDŁUG BUDOWY (dla liderów i zarządu)","Material je Baustelle: ausgegeben, zurückgegeben und noch offen. So ist klar, was wo ist und was ins Lager zurück muss.":"Sprzęt według budowy: wydany, zwrócony i nadal otwarty. Widać, co jest gdzie i co musi wrócić do magazynu.","Noch keine Materialbewegungen erfasst.":"Nie zarejestrowano jeszcze ruchów sprzętu.","alles zurück":"wszystko zwrócone"
});
Object.assign(I18N.ro, {
  "Mein Material":"Materialele mele","Alles im Blick. Alles sauber zurück.":"Totul sub control. Totul returnat corect.",
  "Scanne den QR-Code beim Mitnehmen und beim Zurückbringen. So weißt du jederzeit, was noch bei dir ist.":"Scanează codul QR la preluare și la returnare. Vei ști mereu ce materiale mai sunt la tine.",
  "QR-Code scannen":"Scanează codul QR","Mitnehmen oder zurückbringen":"Preia sau returnează","offene Positionen":"poziții deschise","Teile bei dir":"articole la tine","Baustellen":"șantiere",
  "NOCH BEI MIR":"ÎNCĂ LA MINE","Diese Positionen wurden dir zugeordnet. Wähle eine Karte, wenn du Material ins Lager zurückbringst.":"Aceste articole îți sunt atribuite. Alege cardul când returnezi materialul la depozit.",
  "Alles zurückgegeben":"Totul a fost returnat","Du hast aktuell kein Lager-Material bei dir.":"Momentan nu ai materiale din depozit la tine.","seit":"din","Ins Lager zurückbringen":"Returnează la depozit",
  "MEIN VERLAUF":"ISTORICUL MEU","zurückgebracht":"returnat","mitgenommen":"preluat","Diese Menge ist nicht im Lager verfügbar.":"Această cantitate nu este disponibilă în depozit.","Du kannst nicht mehr zurückgeben, als dir zugeordnet ist.":"Nu poți returna mai mult decât cantitatea care ți-a fost atribuită.",
  "SCHICHT-TAUSCH BEANTRAGEN":"SOLICITĂ SCHIMB DE TURĂ","VORSCHUSS BEANTRAGEN":"SOLICITĂ AVANS","Nur Schicht-Tausch: Diese Anfrage geht direkt an die Einsatzleitung.":"Doar schimb de tură: cererea ajunge direct la coordonarea operațională.","Nur Vorschuss: Diese Anfrage geht an Lohnbuchhaltung und Geschäftsführung.":"Doar avans: cererea ajunge la salarizare și conducere.",
  "MEINE TAUSCHANTRÄGE":"CERERILE MELE DE SCHIMB","MEINE VORSCHÜSSE":"AVANSURILE MELE","Eigener Bereich":"Secțiune separată","Check-in":"Confirmare prezență","Ich bin vor Ort":"Sunt la fața locului",
  "SCHICHT-TAUSCH":"SCHIMBURI DE TURĂ","VORSCHÜSSE":"AVANSURI","Eigener Tausch-Bereich — zuständig ist die Einsatzleitung.":"Secțiune separată pentru schimburi — gestionată de coordonarea operațională.","Eigener Vorschuss-Bereich — zuständig sind Lohnbuchhaltung und Geschäftsführung.":"Secțiune separată pentru avansuri — gestionată de salarizare și conducere.",
  "Keine offenen Tauschanträge.":"Nu există cereri deschise de schimb.","Keine offenen Vorschüsse.":"Nu există avansuri deschise.","Bearbeitet":"Procesat",
  "BERICHT JE BAUSTELLE (für Teamleitung & Geschäftsführung)":"RAPORT PE ȘANTIER (pentru lideri și conducere)","Material je Baustelle: ausgegeben, zurückgegeben und noch offen. So ist klar, was wo ist und was ins Lager zurück muss.":"Materiale pe șantier: predate, returnate și încă deschise. Este clar ce se află unde și ce trebuie returnat la depozit.","Noch keine Materialbewegungen erfasst.":"Nu au fost încă înregistrate mișcări de materiale.","alles zurück":"totul returnat"
});

// QR directement visible sur les cartes « Mein Material ».
Object.assign(I18N.fr, { "QR-Code":"Code QR", "Material-QR-Code":"Code QR du matériel", "Antippen zum Öffnen oder Zurückbringen":"Appuyer pour ouvrir ou rapporter" });
Object.assign(I18N.en, { "QR-Code":"QR code", "Material-QR-Code":"Equipment QR code", "Antippen zum Öffnen oder Zurückbringen":"Tap to open or return" });
Object.assign(I18N.tr, { "QR-Code":"QR kodu", "Material-QR-Code":"Malzeme QR kodu", "Antippen zum Öffnen oder Zurückbringen":"Açmak veya iade etmek için dokun" });
Object.assign(I18N.pl, { "QR-Code":"Kod QR", "Material-QR-Code":"Kod QR sprzętu", "Antippen zum Öffnen oder Zurückbringen":"Dotknij, aby otworzyć lub zwrócić" });
Object.assign(I18N.ro, { "QR-Code":"Cod QR", "Material-QR-Code":"Cod QR material", "Antippen zum Öffnen oder Zurückbringen":"Atinge pentru deschidere sau returnare" });

// Navigation complète : groupes, entrées et en-têtes de page Disposition.
// Les libellés courts évitent les débordements dans la barre latérale desktop.
Object.assign(I18N.fr, {
  "GESCHÄFTSFÜHRUNG":"DIRECTION","KOORDINATION":"COORDINATION","STEUERUNG":"PILOTAGE","STATISTIK":"STATISTIQUES","PLANUNG":"PLANIFICATION","KOMMUNIKATION":"COMMUNICATION","DATEIEN":"FICHIERS","MEINE AUFGABEN":"MES TÂCHES","FUHRPARK":"PARC AUTO","PERSONAL & KOSTEN":"PERSONNEL & COÛTS","VERWALTUNG":"ADMINISTRATION","SYSTEM":"SYSTÈME","TEAM":"ÉQUIPE",
  "Zahlen-Cockpit":"Tableau chiffré","Berichte":"Rapports","Koordination":"Coordination","Alle Aufgaben":"Toutes les tâches","Ziele":"Objectifs","Überwachung":"Suivi","Cockpit":"Tableau de bord","Monat & Statistik":"Mois & statistiques","Kosten & Erlöse":"Coûts & recettes","Rentabilität je Baustelle":"Rentabilité chantier","Kosten-Zuordnung":"Affectation des coûts","Kostenmodell":"Modèle de coûts","Defizit-Analyse":"Analyse des déficits","Wochenplan":"Planning semaine","Wochen-Übersicht":"Vue des semaines","Wochenbilanz":"Bilan semaine","Baustellen-Postfach":"Boîte chantiers","Kraftstoff":"Carburant","Material":"Matériel","Material-QR":"Matériel QR","Leistungsnachweise":"Justificatifs","Notation & Stellungnahme":"Note & réponse","Bestätigungen":"Confirmations","Mitteilungen":"Messages","Anträge":"Demandes","Eingang":"Réception","Meine Aufgaben":"Mes tâches","Fahrzeugliste":"Véhicules","Auto ↔ Mitarbeiter":"Véhicule ↔ employé","TÜV & Wartung":"Contrôle & entretien","Ereignisse":"Événements","Fahrten je Fahrzeug":"Trajets par véhicule","Kfz-Kosten":"Coûts véhicules","Dokumente & Scheine":"Documents & permis","Schulungen":"Formations","Urlaub":"Congés","Kosten":"Coûts","PSA & Kleidung":"EPI & vêtements","Medizin. Unterlagen":"Documents médicaux","Lohn (automatisch)":"Paie automatique","Lohnabrechnungen":"Bulletins de paie","Lohn-Monat":"Paie mensuelle","Stundenlöhne":"Salaires horaires","Speicher":"Stockage","Stammdaten":"Données de base","System-Health":"État du système","Mein Konto":"Mon compte","Showroom":"Vitrine","Mitarbeiter-Ansicht":"Vue employé","Abmelden":"Déconnexion","Team-Modus":"Mode équipe","Lokal":"Local","Disposition":"Exploitation","Mitarbeiter":"Employés"
});
Object.assign(I18N.en, {
  "GESCHÄFTSFÜHRUNG":"MANAGEMENT","KOORDINATION":"COORDINATION","STEUERUNG":"CONTROL","STATISTIK":"STATISTICS","PLANUNG":"PLANNING","KOMMUNIKATION":"COMMUNICATION","DATEIEN":"FILES","MEINE AUFGABEN":"MY TASKS","FUHRPARK":"FLEET","PERSONAL & KOSTEN":"STAFF & COSTS","VERWALTUNG":"ADMINISTRATION","SYSTEM":"SYSTEM","TEAM":"TEAM",
  "Zahlen-Cockpit":"Numbers dashboard","Berichte":"Reports","Koordination":"Coordination","Alle Aufgaben":"All tasks","Ziele":"Goals","Überwachung":"Monitoring","Cockpit":"Dashboard","Monat & Statistik":"Month & statistics","Kosten & Erlöse":"Costs & revenue","Rentabilität je Baustelle":"Site profitability","Kosten-Zuordnung":"Cost allocation","Kostenmodell":"Cost model","Defizit-Analyse":"Deficit analysis","Wochenplan":"Weekly plan","Wochen-Übersicht":"Week overview","Wochenbilanz":"Weekly balance","Baustellen-Postfach":"Site mailbox","Kraftstoff":"Fuel","Material":"Equipment","Material-QR":"Equipment QR","Leistungsnachweise":"Work records","Notation & Stellungnahme":"Note & statement","Bestätigungen":"Confirmations","Mitteilungen":"Messages","Anträge":"Requests","Eingang":"Inbox","Meine Aufgaben":"My tasks","Fahrzeugliste":"Vehicles","Auto ↔ Mitarbeiter":"Vehicle ↔ employee","TÜV & Wartung":"Inspection & service","Ereignisse":"Events","Fahrten je Fahrzeug":"Trips by vehicle","Kfz-Kosten":"Vehicle costs","Dokumente & Scheine":"Documents & permits","Schulungen":"Training","Urlaub":"Leave","Kosten":"Costs","PSA & Kleidung":"PPE & clothing","Medizin. Unterlagen":"Medical documents","Lohn (automatisch)":"Automated payroll","Lohnabrechnungen":"Payslips","Lohn-Monat":"Monthly payroll","Stundenlöhne":"Hourly wages","Speicher":"Storage","Stammdaten":"Master data","System-Health":"System health","Mein Konto":"My account","Showroom":"Showroom","Mitarbeiter-Ansicht":"Employee view","Abmelden":"Log out","Team-Modus":"Team mode","Lokal":"Local","Disposition":"Dispatch","Mitarbeiter":"Employees"
});
Object.assign(I18N.tr, {
  "GESCHÄFTSFÜHRUNG":"YÖNETİM","KOORDINATION":"KOORDİNASYON","STEUERUNG":"KONTROL","STATISTIK":"İSTATİSTİK","PLANUNG":"PLANLAMA","KOMMUNIKATION":"İLETİŞİM","DATEIEN":"DOSYALAR","MEINE AUFGABEN":"GÖREVLERİM","FUHRPARK":"ARAÇ FİLOSU","PERSONAL & KOSTEN":"PERSONEL & MALİYET","VERWALTUNG":"İDARE","SYSTEM":"SİSTEM","TEAM":"EKİP",
  "Zahlen-Cockpit":"Sayısal panel","Berichte":"Raporlar","Koordination":"Koordinasyon","Alle Aufgaben":"Tüm görevler","Ziele":"Hedefler","Überwachung":"İzleme","Cockpit":"Kontrol paneli","Monat & Statistik":"Ay & istatistik","Kosten & Erlöse":"Maliyet & gelir","Rentabilität je Baustelle":"Şantiye kârlılığı","Kosten-Zuordnung":"Maliyet ataması","Kostenmodell":"Maliyet modeli","Defizit-Analyse":"Açık analizi","Wochenplan":"Haftalık plan","Wochen-Übersicht":"Hafta görünümü","Wochenbilanz":"Haftalık bilanço","Baustellen-Postfach":"Şantiye posta kutusu","Kraftstoff":"Yakıt","Material":"Malzeme","Material-QR":"Malzeme QR","Leistungsnachweise":"İş kayıtları","Notation & Stellungnahme":"Not & açıklama","Bestätigungen":"Onaylar","Mitteilungen":"Mesajlar","Anträge":"Talepler","Eingang":"Gelen kutusu","Meine Aufgaben":"Görevlerim","Fahrzeugliste":"Araçlar","Auto ↔ Mitarbeiter":"Araç ↔ çalışan","TÜV & Wartung":"Muayene & bakım","Ereignisse":"Olaylar","Fahrten je Fahrzeug":"Araç başına sefer","Kfz-Kosten":"Araç maliyetleri","Dokumente & Scheine":"Belgeler & izinler","Schulungen":"Eğitimler","Urlaub":"İzin","Kosten":"Maliyetler","PSA & Kleidung":"KKD & giysi","Medizin. Unterlagen":"Sağlık belgeleri","Lohn (automatisch)":"Otomatik bordro","Lohnabrechnungen":"Maaş bordroları","Lohn-Monat":"Aylık bordro","Stundenlöhne":"Saat ücretleri","Speicher":"Depolama","Stammdaten":"Ana veriler","System-Health":"Sistem durumu","Mein Konto":"Hesabım","Showroom":"Vitrin","Mitarbeiter-Ansicht":"Çalışan görünümü","Abmelden":"Çıkış","Team-Modus":"Ekip modu","Lokal":"Yerel","Disposition":"Sevkiyat","Mitarbeiter":"Çalışanlar"
});
Object.assign(I18N.pl, {
  "GESCHÄFTSFÜHRUNG":"ZARZĄD","KOORDINATION":"KOORDYNACJA","STEUERUNG":"STEROWANIE","STATISTIK":"STATYSTYKA","PLANUNG":"PLANOWANIE","KOMMUNIKATION":"KOMUNIKACJA","DATEIEN":"PLIKI","MEINE AUFGABEN":"MOJE ZADANIA","FUHRPARK":"FLOTA","PERSONAL & KOSTEN":"PERSONEL & KOSZTY","VERWALTUNG":"ADMINISTRACJA","SYSTEM":"SYSTEM","TEAM":"ZESPÓŁ",
  "Zahlen-Cockpit":"Panel liczbowy","Berichte":"Raporty","Koordination":"Koordynacja","Alle Aufgaben":"Wszystkie zadania","Ziele":"Cele","Überwachung":"Nadzór","Cockpit":"Panel","Monat & Statistik":"Miesiąc & statystyka","Kosten & Erlöse":"Koszty & przychody","Rentabilität je Baustelle":"Rentowność budowy","Kosten-Zuordnung":"Przypisanie kosztów","Kostenmodell":"Model kosztów","Defizit-Analyse":"Analiza deficytu","Wochenplan":"Plan tygodnia","Wochen-Übersicht":"Przegląd tygodni","Wochenbilanz":"Bilans tygodnia","Baustellen-Postfach":"Skrzynka budowy","Kraftstoff":"Paliwo","Material":"Sprzęt","Material-QR":"Sprzęt QR","Leistungsnachweise":"Karty pracy","Notation & Stellungnahme":"Notatka & odpowiedź","Bestätigungen":"Potwierdzenia","Mitteilungen":"Wiadomości","Anträge":"Wnioski","Eingang":"Skrzynka odbiorcza","Meine Aufgaben":"Moje zadania","Fahrzeugliste":"Lista pojazdów","Auto ↔ Mitarbeiter":"Pojazd ↔ pracownik","TÜV & Wartung":"Przegląd & serwis","Ereignisse":"Zdarzenia","Fahrten je Fahrzeug":"Trasy pojazdu","Kfz-Kosten":"Koszty pojazdów","Dokumente & Scheine":"Dokumenty & uprawnienia","Schulungen":"Szkolenia","Urlaub":"Urlop","Kosten":"Koszty","PSA & Kleidung":"ŚOI & odzież","Medizin. Unterlagen":"Dokumenty medyczne","Lohn (automatisch)":"Płace automatyczne","Lohnabrechnungen":"Listy płac","Lohn-Monat":"Płace miesięczne","Stundenlöhne":"Stawki godzinowe","Speicher":"Pamięć","Stammdaten":"Dane podstawowe","System-Health":"Stan systemu","Mein Konto":"Moje konto","Showroom":"Prezentacja","Mitarbeiter-Ansicht":"Widok pracownika","Abmelden":"Wyloguj","Team-Modus":"Tryb zespołu","Lokal":"Lokalnie","Disposition":"Dyspozycja","Mitarbeiter":"Pracownicy"
});
Object.assign(I18N.ro, {
  "GESCHÄFTSFÜHRUNG":"CONDUCERE","KOORDINATION":"COORDONARE","STEUERUNG":"CONTROL","STATISTIK":"STATISTICI","PLANUNG":"PLANIFICARE","KOMMUNIKATION":"COMUNICARE","DATEIEN":"FIȘIERE","MEINE AUFGABEN":"SARCINILE MELE","FUHRPARK":"PARC AUTO","PERSONAL & KOSTEN":"PERSONAL & COSTURI","VERWALTUNG":"ADMINISTRARE","SYSTEM":"SISTEM","TEAM":"ECHIPĂ",
  "Zahlen-Cockpit":"Tablou cifre","Berichte":"Rapoarte","Koordination":"Coordonare","Alle Aufgaben":"Toate sarcinile","Ziele":"Obiective","Überwachung":"Monitorizare","Cockpit":"Tablou de bord","Monat & Statistik":"Lună & statistici","Kosten & Erlöse":"Costuri & venituri","Rentabilität je Baustelle":"Rentabilitate șantier","Kosten-Zuordnung":"Alocare costuri","Kostenmodell":"Model de cost","Defizit-Analyse":"Analiză deficit","Wochenplan":"Plan săptămânal","Wochen-Übersicht":"Privire săptămâni","Wochenbilanz":"Bilanț săptămânal","Baustellen-Postfach":"Căsuță șantiere","Kraftstoff":"Combustibil","Material":"Materiale","Material-QR":"Materiale QR","Leistungsnachweise":"Foi de lucru","Notation & Stellungnahme":"Notă & răspuns","Bestätigungen":"Confirmări","Mitteilungen":"Mesaje","Anträge":"Cereri","Eingang":"Intrare","Meine Aufgaben":"Sarcinile mele","Fahrzeugliste":"Lista vehiculelor","Auto ↔ Mitarbeiter":"Vehicul ↔ angajat","TÜV & Wartung":"ITP & întreținere","Ereignisse":"Evenimente","Fahrten je Fahrzeug":"Curse pe vehicul","Kfz-Kosten":"Costuri auto","Dokumente & Scheine":"Documente & permise","Schulungen":"Instruiri","Urlaub":"Concediu","Kosten":"Costuri","PSA & Kleidung":"EIP & îmbrăcăminte","Medizin. Unterlagen":"Documente medicale","Lohn (automatisch)":"Salarizare automată","Lohnabrechnungen":"Fluturași salariu","Lohn-Monat":"Salarizare lunară","Stundenlöhne":"Salarii orare","Speicher":"Stocare","Stammdaten":"Date de bază","System-Health":"Starea sistemului","Mein Konto":"Contul meu","Showroom":"Prezentare","Mitarbeiter-Ansicht":"Vizualizare angajat","Abmelden":"Deconectare","Team-Modus":"Mod echipă","Lokal":"Local","Disposition":"Dispecerat","Mitarbeiter":"Angajați"
});

// ============================================================
//  LES 7 051 CHAÎNES TRADUITES NE PARTENT PLUS AU DÉMARRAGE (13.09.2026).
//
//  CE QUI A ÉTÉ MESURÉ. Le premier chargement de l'app tenait 3,7 s, et le
//  paquet servi pesait 7,9 Mo en 95 morceaux. Les deux plus lourds :
//  `index` (2 952 ko) et `i18n` (2 843 ko, 841 ko sur le fil) — le fichier
//  de traductions coûtait donc PLUS CHER que l'application elle-même.
//
//  Il porte cinq langues, 7 051 chaînes chacune, et personne n'en lit plus
//  d'une. Un lecteur ALLEMAND n'en lit aucune : les clés SONT l'allemand,
//  `ttFor` rend la clé telle quelle dès que la langue vaut « de ». La maison
//  téléchargeait donc 841 ko, à chaque première visite, pour ne rien en
//  faire — et les analysait, ce qui coûte encore plus que de les recevoir.
//
//  CE QUI CHANGE : `i18n.auto.js` n'est plus importé au sommet de ce module.
//  Il est demandé à l'exécution, par `uebersetzungenLaden(langue)`, et
//  seulement quand la langue n'est pas l'allemand. Le reste de ce fichier —
//  les tables curées à la main — ne bouge pas d'une ligne.
//
//  L'ORDRE DE PRÉSÉANCE EST CONSERVÉ À L'IDENTIQUE, et ce n'est pas un
//  détail : 113 clés de ce fichier sont aujourd'hui ÉCRASÉES par le tableau
//  auto (mesuré), et le bloc curé qui suivait la fusion les reprenait
//  ensuite. Trois étages, dans cet ordre : tables manuelles du haut, puis
//  auto, puis le bloc curé. C'est pourquoi ce bloc vit désormais dans
//  `nachtraege()` : il s'applique au démarrage, ET de nouveau après la
//  fusion tardive. Le fusionner sans le rejouer rendrait « Missions » à
//  « Services » et « Justificatif de prestation » à ce que la machine
//  avait traduit — sans qu'aucun banc ne s'en aperçoive.
// ============================================================
function nachtraege(){
const S007_2_WARNUNG = "Passwort gesetzt. Die Abmeldung auf anderen Geräten ließ sich nicht bestätigen: dort kann noch eine Sitzung mit dem alten Passwort offen sein.";
// ============================================================
//  BUGS-947 · L02 · S007-2 — LA PHRASE QUI PREVIENT QUE LES AUTRES
//  APPAREILS SONT PEUT-ETRE RESTES OUVERTS.
//
//  Elle est NEUVE, et c est le seul texte neuf de ce lot. AuthGate.jsx
//  l affiche quand `signOut({ scope: "global" })` a ete rejete apres un
//  changement de mot de passe : la sortie n a alors ferme que CET appareil,
//  et l ecran disait quand meme « Passwort gesetzt » tout court.
//
//  Ses cinq traductions sont posees ICI parce que `src/i18n.auto.js` est
//  hors du perimetre du lot L02 (consignes §3) et que seul ce lot touche a
//  `src/i18n.js` (§5). Elles sont donc VRAIES a l ecran dans les six
//  langues des maintenant — `nachtraege()` tourne apres
//  `Object.assign(I18N[lang], I18N_AUTO[lang])`.
//
//  CE QUI RESTE A ROUTER, ET QUI EST DANS LE RAPPORT : le banc
//  `src/__tests__/i18n.coverage.test.js` ne lit pas `I18N`, il lit le
//  tableau `auto` de `src/i18n.auto.js`, clef par clef. Tant que la meme
//  clef n y figure pas, ses cinq mesures de langue rougissent. Le plafond
//  de dette de l ecran d accueil (`GATE_SCHULD_KEYS`) vaut zero et NE DOIT
//  PAS remonter : la dette se paie dans le dictionnaire, pas dans le garde.
// ============================================================
Object.assign(I18N.fr,{[S007_2_WARNUNG]:"Mot de passe enregistré. La déconnexion sur les autres appareils n'a pas pu être confirmée : une session ouverte avec l'ancien mot de passe peut y subsister."});
Object.assign(I18N.en,{[S007_2_WARNUNG]:"Password set. Signing out on other devices could not be confirmed: a session opened with the old password may still be open there."});
Object.assign(I18N.tr,{[S007_2_WARNUNG]:"Şifre kaydedildi. Diğer cihazlarda oturum kapatma doğrulanamadı: eski şifreyle açılmış bir oturum orada hâlâ açık olabilir."});
Object.assign(I18N.pl,{[S007_2_WARNUNG]:"Hasło zostało ustawione. Nie udało się potwierdzić wylogowania na innych urządzeniach: sesja otwarta starym hasłem może tam nadal działać."});
Object.assign(I18N.ro,{[S007_2_WARNUNG]:"Parola a fost setată. Deconectarea pe alte dispozitive nu a putut fi confirmată: o sesiune deschisă cu parola veche poate fi încă activă acolo."});
Object.assign(I18N.fr,{"KW":"Sem."});
Object.assign(I18N.en,{"KW":"Week"});
Object.assign(I18N.tr,{"KW":"Hafta"});
Object.assign(I18N.pl,{"KW":"Tydz."});
Object.assign(I18N.ro,{"KW":"Săpt."});
Object.assign(I18N.fr,{
  "Erfolg":"Réussi","Geplant":"Planifié","Erfolgreich":"Réussi","Offen":"Ouvert","Problem":"Problème","Kritisch":"Critique","Storniert":"Annulé",
  "Ausfallschicht":"Mission annulée","Ausfallschicht bezahlt":"Mission annulée · payée","Ausfallschicht unbezahlt":"Mission annulée · non payée","Ausfall · bezahlt":"Annulation · payée","Ausfall · unbezahlt":"Annulation · non payée","Ausfall · Entscheidung offen":"Annulation · décision en attente",
  "auf Baustelle":"sur le chantier","bei Mitarbeiter":"chez l’employé","im Lager":"au dépôt","in Rückgabe":"en retour","defekt":"défectueux"
});
Object.assign(I18N.en,{
  "Erfolg":"Successful","Geplant":"Planned","Erfolgreich":"Successful","Offen":"Open","Problem":"Issue","Kritisch":"Critical","Storniert":"Cancelled",
  "Ausfallschicht":"Cancelled shift","Ausfallschicht bezahlt":"Cancelled shift · paid","Ausfallschicht unbezahlt":"Cancelled shift · unpaid","Ausfall · bezahlt":"Cancellation · paid","Ausfall · unbezahlt":"Cancellation · unpaid","Ausfall · Entscheidung offen":"Cancellation · decision pending",
  "auf Baustelle":"on site","bei Mitarbeiter":"with employee","im Lager":"in warehouse","in Rückgabe":"being returned","defekt":"defective"
});
Object.assign(I18N.tr,{
  "Erfolg":"Başarılı","Geplant":"Planlandı","Erfolgreich":"Başarılı","Offen":"Açık","Problem":"Sorun","Kritisch":"Kritik","Storniert":"İptal edildi",
  "Ausfallschicht":"İptal edilen vardiya","Ausfallschicht bezahlt":"İptal edilen vardiya · ücretli","Ausfallschicht unbezahlt":"İptal edilen vardiya · ücretsiz","Ausfall · bezahlt":"İptal · ücretli","Ausfall · unbezahlt":"İptal · ücretsiz","Ausfall · Entscheidung offen":"İptal · karar bekleniyor",
  "auf Baustelle":"şantiyede","bei Mitarbeiter":"çalışanda","im Lager":"depoda","in Rückgabe":"iade sürecinde","defekt":"arızalı"
});
Object.assign(I18N.pl,{
  "Erfolg":"Udane","Geplant":"Zaplanowane","Erfolgreich":"Udane","Offen":"Otwarte","Problem":"Problem","Kritisch":"Krytyczne","Storniert":"Anulowane",
  "Ausfallschicht":"Odwołana zmiana","Ausfallschicht bezahlt":"Odwołana zmiana · płatna","Ausfallschicht unbezahlt":"Odwołana zmiana · bezpłatna","Ausfall · bezahlt":"Odwołanie · płatne","Ausfall · unbezahlt":"Odwołanie · bezpłatne","Ausfall · Entscheidung offen":"Odwołanie · decyzja oczekuje",
  "auf Baustelle":"na budowie","bei Mitarbeiter":"u pracownika","im Lager":"w magazynie","in Rückgabe":"w trakcie zwrotu","defekt":"uszkodzone"
});
Object.assign(I18N.ro,{
  "Erfolg":"Reușit","Geplant":"Planificat","Erfolgreich":"Reușit","Offen":"Deschis","Problem":"Problemă","Kritisch":"Critic","Storniert":"Anulat",
  "Ausfallschicht":"Tură anulată","Ausfallschicht bezahlt":"Tură anulată · plătită","Ausfallschicht unbezahlt":"Tură anulată · neplătită","Ausfall · bezahlt":"Anulare · plătită","Ausfall · unbezahlt":"Anulare · neplătită","Ausfall · Entscheidung offen":"Anulare · decizie în așteptare",
  "auf Baustelle":"pe șantier","bei Mitarbeiter":"la angajat","im Lager":"în depozit","in Rückgabe":"în curs de returnare","defekt":"defect"
});
// ============================================================
//  Vocabulaire métier français — dernier mot sur la table générée.
//  La traduction automatique rendait un même terme par deux mots selon le
//  nombre (Schicht « Mission » / Schichten « Services »), traduisait des noms
//  par des verbes (Einsatz « Utiliser », Soll « Devrait », Ist « Est-ce ») et
//  produisait un contresens (Tankbelege « Recettes » au lieu de « Reçus »).
//  Une notice d'utilisation recopie l'écran : le terme doit être le même
//  partout, sans quoi le document hérite du désordre.
//  Ce bloc vient APRÈS Object.assign(I18N[lang], I18N_AUTO[lang]), qui écrase
//  sinon toute entrée curée.
// ============================================================
Object.assign(I18N.fr,{
  // une mission reste une mission, au singulier comme au pluriel
  "Schichten":"Missions","Meine Schichten":"Mes missions",
  "Einsatz":"Mission","Einsätze":"Missions",
  // le justificatif de prestation, terme unique du début à la fin de la chaîne
  "Leistungsnachweis":"Justificatif de prestation",
  "Leistungsnachweise":"Justificatifs de prestation",
  "Leistungszeitraum":"Période de prestation",
  "Nachweis":"Justificatif",
  // contresens : un Tankbeleg est un reçu, pas une recette
  "Tankbelege":"Reçus de carburant",
  // valeur cible et valeur réalisée, pas des verbes
  "Soll":"Prévu","Ist":"Réalisé","Soll-Ist":"Prévu / réalisé",
  // un seul mot pour la personne : collaborateur
  "Mitarbeiter":"Collaborateurs","bei Mitarbeiter":"chez le collaborateur",
  "Auto ↔ Mitarbeiter":"Véhicule ↔ collaborateur","Mitarbeiter-Ansicht":"Vue collaborateur",
  // termes qui n'avaient aucune traduction et restaient en allemand à l'écran
  "Bestätigung":"Confirmation","Kasten":"Case","Abwesenheiten":"Absences",
  "Fahrgemeinschaft":"Covoiturage","Bereitlegen":"À préparer",
  "Projektmanagement":"Gestion de projet","Willkommen zurück":"Bienvenue",
  // divers : mot juste et capitale de début d'intitulé
  "Fahrten":"Trajets","Fahrt":"Trajet","Bestand":"Stock",
  "Klärung":"Clarification","Klärungen":"Clarifications",
  "Ereignis":"Événement",

  // — contresens de la traduction automatique —
  "Rollen":"Rôles","Rolle":"Rôle",                    // rendait « Rouleaux »
  "Einsatztabelle":"Tableau des missions",            // rendait « Tableau des paris »
  "Ausfall":"Annulation","Ausfälle":"Annulations",    // rendait « échec »
  "Ausfallschichten":"Missions annulées",             // restait à moitié en allemand
  "Schicht-Tausch":"Échange de mission",
  "Anspruch":"Droit",                                 // rendait « réclamation »
  "Ausgabe":"Dépense","Ausgaben":"Dépenses",          // rendait « Édition »
  "Erfassen":"Saisir",                                // rendait « Capturer »
  "Freigeben":"Valider","Freigabe":"Validation",      // verbe rendu par un nom
  "Bewertungsregeln":"Règles de notation",            // accent manquant
  "Baustellenkasten":"Case de chantier","Kästen":"Cases",
  "Ziel":"Objectif",                                  // « Cible » face à Ziele « Objectifs »
  "Erlös":"Recette","Erlöse":"Recettes",              // singulier rendu au pluriel
  "Simulation":"Simulation",

  // — noms propres et mots identiques en français : ne pas traduire —
  "Sakra":"Sakra","Sakras":"Sakra","Sakra-Qualität":"Qualité Sakra","Sakra-Kanal":"Canal Sakra",
  "Chat":"Chat","Excel":"Excel","Code":"Code","Bus":"Bus","Showroom":"Showroom","Note":"Note",

  // — termes qui n'avaient aucune traduction —
  "Nachträge":"Compléments","Nachtrag":"Complément",
  "Vorschüsse":"Acomptes","Gespräche":"Entretiens",
  "Führerscheine":"Permis de conduire","Führerschein-Datenbank":"Base des permis",
  "System-Vorschläge":"Propositions du système",
  "Fälle":"Cas","Planungs-Fälle":"Cas de planification",
  "Noten-Übersicht":"Vue des notes","Urlaubsanträge":"Demandes de congés",
  "Rückmeldung":"Retour","Rückmeldungen":"Retours",
  "Unbestätigte":"Non confirmées","Durchführungen":"Réalisations",
  "Verfügbarkeit":"Disponibilité","Maßnahme":"Mesure",
  "Läuft":"En cours","Größter":"Le plus élevé",

  // — capitales d'intitulé —
  "Büro":"Bureau","Baustellen":"Chantiers","Anfrage":"Demande","Aufgabe":"Tâche",
  "Verbrauch":"Consommation","Dateien":"Fichiers","Automatisch":"Automatique",
});

// ============================================================
//  Textes d'écran restés en allemand — relevés sur les 316 vues réellement
//  affichées, et non sur les seuls littéraux tt("…") du code : une grande
//  part de l'interface est assemblée dynamiquement et échappait au comptage.
//  Les noms de gares (BÜ Wiesloch, Wörth Hafen, Güterbahnhof Karlsruhe) et
//  les codes de fonction (350 HBÜP) restent en l'état : ce sont des noms
//  propres allemands, ils ne se traduisent dans aucune langue.
// ============================================================
Object.assign(I18N.fr,{
  // postes de coût et catégories
  "Steuern & Versicherung (Kfz)":"Taxes & assurance (véhicules)",
  "Steuern & Versicherungen (Kfz)":"Taxes & assurances (véhicules)",
  "Ausbildung":"Formation","AUSBILDUNG":"FORMATION",
  "Ausbildung & Schulungen":"Formation & stages",
  "Verpflegung":"Restauration","VERPFLEGUNG":"RESTAURATION",
  "fremdleistung":"prestation externe","jährlich":"annuel","in Bearbeitung":"en cours de traitement",
  "Überstunden → AZK":"Heures supplémentaires → compte-temps",
  "ÜZ ausbezahlt (+%)":"Heures supplémentaires payées (+%)",

  // boîte de chantier : intitulés et textes d'aide
  "LEISTUNGSNACHWEISE & RECHNUNG":"JUSTIFICATIFS DE PRESTATION & FACTURE",
  "Jeder Einsatztag: Leistungsnachweis (LN) und Rechnungsfreigabe (RE). Der zugeordnete Rechnungs-Beleg steht unten.":"Chaque jour de mission : justificatif de prestation (LN) et validation de facture (RE). La pièce de facture rattachée figure en dessous.",
  "KRAFTSTOFF & TANKBELEGE":"CARBURANT & REÇUS",
  "Genehmigte Kraftstoff-Anfragen dieser Baustelle (aus den Fahrten „mit Auto“) und die zugeordneten Tankbelege.":"Demandes de carburant validées pour ce chantier (issues des trajets « avec voiture ») et les reçus rattachés.",
  "Das vom Einsatzleiter je Tag geplante Material — mit Menge, Status und Standort.":"Le matériel planifié par la direction des opérations pour chaque jour — quantité, statut et emplacement.",
  "Aus dem Lager auf DIESE Baustelle ausgegeben und noch nicht zurück — per QR verfolgt. „⏰“ = Einsatz laut Plan vorbei, dringend zurückholen.":"Sorti du dépôt vers CE chantier et pas encore rendu — suivi par QR. « ⏰ » = mission terminée selon le planning, à récupérer d'urgence.",
  "Status der Einsatztage und Stellungnahmen — chronologisch.":"Statut des jours de mission et prises de position — par ordre chronologique.",
  "Aushänge (Schwarzes Brett) und Kontakte des Teams für diese Baustelle.":"Affichages (tableau d'affichage) et contacts de l'équipe pour ce chantier.",
  "KLÄRUNGEN (LN ↔ EINSATZLEITUNG)":"CLARIFICATIONS (LN ↔ DIRECTION DES OPÉRATIONS)",
  "Fragen des LN-Managements zu dieser Baustelle — Antwort und Entscheidung bleiben hier.":"Questions de la gestion des LN sur ce chantier — la réponse et la décision restent ici.",
  "Die Logements dieser Baustelle — Belegung heute und Monatskosten.":"Les logements de ce chantier — occupation du jour et coût mensuel.",
  "Wer fährt wann zu dieser Baustelle — Fahrer, Mitfahrer, Abfahrt.":"Qui se rend sur ce chantier et quand — conducteur, passagers, départ.",
  "DOKUMENT HINZUFÜGEN":"AJOUTER UN DOCUMENT",
  "Leistungsnachweis, Rechnung oder Tankbeleg zu dieser Baustelle hinzufügen — mit Einsatzzeitraum.":"Ajouter à ce chantier un justificatif de prestation, une facture ou un reçu de carburant — avec la période de mission.",
  "Jede Baustellenbox trägt EINEN Leistungsnachweis über ihren Leistungszeitraum (von→bis) — wie eine Rechnung. Die App schlägt den Zeitraum vor; annehmen oder manuell anpassen. Beim Akzeptieren wird der LN auf allen Schichten des Zeitraums gesetzt.":"Chaque case de chantier porte UN justificatif de prestation couvrant sa période (de→à), comme une facture. L'application propose la période ; l'accepter ou l'ajuster à la main. À l'acceptation, le justificatif est posé sur toutes les missions de la période.",

  // carburant, trajets, matériel
  "Angezeigte km = HIN- & RÜCKFAHRT (Straßenroute OpenStreetMap × 2) · Liter = km × 8 l/100 (Bus 12 l/100) · Kosten = Liter × 2,00 € · Start je Zeile frei änderbar (nur hier — Stammdaten bleibt unberührt) · km manuell überschreibbar (Eingabe = Hin+Rück) · GENEHMIGTE ANFRAGEN überschreiben ihre Zeile: km inkl. Umwege, echter Start & Ziel, Kosten = freigegebener Betrag":"Km affichés = ALLER-RETOUR (itinéraire routier OpenStreetMap × 2) · Litres = km × 8 l/100 (Bus 12 l/100) · Coût = litres × 2,00 € · Départ modifiable librement sur chaque ligne (ici seulement — les données de base ne bougent pas) · Km remplaçables à la main (saisie = aller + retour) · LES DEMANDES VALIDÉES remplacent leur ligne : km détours compris, départ et destination réels, coût = montant validé",
  "Genehmigte Anfragen ohne hochgeladenen Tankbeleg.":"Demandes validées sans reçu de carburant déposé.",
  "🚗 Fahrzeug: Du fährst (Auto) — bitte Fahrgemeinschaft koordinieren":"🚗 Véhicule : c'est vous qui conduisez (voiture) — merci d'organiser le covoiturage",

  // paie et suppléments de fonction
  "FUNKTIONSZUSATZ (€/H) — AUSGANGSWERT, KEIN ALLGEMEINER FALL":"SUPPLÉMENT DE FONCTION (€/H) — VALEUR DE DÉPART, PAS UNE RÈGLE GÉNÉRALE",
  "Der Zusatz hängt am MITARBEITER, nicht an der Funktion allein: er wird für jeden einzeln eingestellt (unten, Spalte ± je Mitarbeiter). Was hier steht, ist nur der AUSGANGSWERT für die, bei denen nichts Eigenes hinterlegt ist. UP, Krank, Urlaub und Feiertag erhalten NIE einen Zusatz — nackter Grundlohn.":"Le supplément est attaché au COLLABORATEUR, pas à la seule fonction : il se règle individuellement (plus bas, colonne ± par collaborateur). Ce qui figure ici n'est que la VALEUR DE DÉPART pour ceux qui n'ont rien de propre. Congé sans solde, maladie, congés et jour férié ne reçoivent JAMAIS de supplément — salaire de base seul.",
  "Std. = individueller GRUNDLOHN. Leere Funktions-Felder: Grundlohn + Zusatz DIESES Mitarbeiters (± je Zeile) — nur wenn dort nichts steht, greift der Ausgangswert oben. Ein ausgefülltes Feld übersteuert alles — es IST der Endsatz.":"H. = SALAIRE DE BASE individuel. Champs de fonction vides : salaire de base + supplément de CE collaborateur (± par ligne) — la valeur de départ ci-dessus ne s'applique que si rien n'y figure. Un champ rempli prime sur tout : il EST le taux final.",
  "Eigener Vorschuss-Bereich — die Entscheidung treffen Geschäftsführung oder Teamleiter.":"Espace d'acompte dédié — la décision revient à la direction générale ou au chef d'équipe.",
  "Vorschuss auf den nächsten Lohn":"Acompte sur le prochain salaire",
  "Eigene Stufen: „ab X Std Arbeit → Y Min Pause\". Wirkt direkt auf die NETTO-Stunden (Brutto − Pause) in allen Bilanzen und der Lohnberechnung. Standard: ab 5h→30, ab 9h→45, ab 10h→60.":"Paliers personnalisés : « à partir de X h de travail → Y min de pause ». Agit directement sur les heures NETTES (brut − pause) dans tous les bilans et dans le calcul de la paie. Par défaut : à partir de 5 h→30, 9 h→45, 10 h→60.",
  "Name = Spalte \"Abgerechnet als\" — leer bedeutet: wie gemeldet. Nur die Doppelschicht-Tabelle (09) läuft über \"Gemeldet als\".":"Nom = colonne « Facturé comme » — vide signifie : tel que déclaré. Seul le tableau des doubles missions (09) passe par « Déclaré comme ».",

  // planification, projets, radar système
  "NACHWEISE — SPERRREGEL FÜR DIE PLANUNG":"JUSTIFICATIFS — RÈGLE DE BLOCAGE POUR LA PLANIFICATION",
  "Wann darf jemand NICHT eingeplant werden? Nur bei abgelaufenem Nachweis (Standard), oder auch, wenn ein geforderter Nachweis gar nicht vorliegt.":"Quand une personne ne peut-elle PAS être planifiée ? Uniquement si un justificatif est expiré (par défaut), ou également si un justificatif exigé est totalement absent.",
  "Projekte & Nachträge":"Projets & compléments",
  "Maßnahmen vorschlagen, damit die Baustelle wieder ins Plus kommt.":"Proposer des mesures pour ramener le chantier dans le vert.",
  "Ein Voraussetzungs-Dokument ist abgelaufen; Verlängerung anfordern.":"Un document exigé est expiré ; en demander le renouvellement.",
  "System-Radar: Baustellen dieser Woche ohne Leistungsnachweis.":"Radar système : chantiers de la semaine sans justificatif de prestation.",
  "Schichten nicht bestätigt":"Missions non confirmées","Anträge offen":"Demandes en attente",
  "Bitte kurz in der App bestätigen. Danke!":"Merci de confirmer rapidement dans l'application.",

  // administration système
  "WARNUNGEN ALLER BEREICHE":"ALERTES DE TOUS LES DOMAINES",
  "Aggregiert aus den bereits berechneten Anomalie-Zählern (Belege, Dokumente, LN, Bestätigungen, Anträge).":"Agrégées à partir des compteurs d'anomalies déjà calculés (reçus, documents, LN, confirmations, demandes).",
  "Nahe an der Grenze — Upload-Dateien im „Speicher“ freigeben.":"Proche de la limite — libérer des fichiers déposés dans « Stockage ».",
  "Demo-Modus: Änderungen bleiben im Speicher (Bench), keine echte Synchro.":"Mode démonstration : les modifications restent en mémoire, aucune synchronisation réelle.",
  "ZUSAMMENFASSUNG FEHLER-JOURNAL":"SYNTHÈSE DU JOURNAL D'ERREURS",
  "Kompakte Übersicht des Ereignis-Journals (max. 50 Einträge).":"Vue compacte du journal d'événements (50 entrées au maximum).",
  "DATENSICHERUNG & WIEDERHERSTELLUNG":"SAUVEGARDE & RESTAURATION",
  "Vollständige Momentaufnahme des gesamten Anwendungsstands (Planung, Stammdaten, alle Bereiche) als JSON-Datei — lokal gespeichert, wird nirgendwohin gesendet. Zum Wiederherstellen die Datei einlesen.":"Instantané complet de l'état de l'application (planification, données de base, tous les domaines) dans un fichier JSON — enregistré en local, envoyé nulle part. Pour restaurer, relire ce fichier.",
  "ADMINISTRATOR — DASHBOARDS ZURÜCKSETZEN":"ADMINISTRATEUR — RÉINITIALISER LES TABLEAUX DE BORD",
  "Leert alle operativen Tabellen, Protokolle, Verläufe und Benachrichtigungen. Einsatzplanung, Stammdaten, Einstellungen, Dispo-Profile, Fahrzeuge, Material-Inventar und QR-Einstellungen bleiben erhalten. Vorher wird automatisch ein Wiederherstellungs-Backup erstellt.":"Vide toutes les tables opérationnelles, journaux, historiques et notifications. La planification, les données de base, les réglages, les profils d'exploitation, les véhicules, l'inventaire du matériel et les réglages QR sont conservés. Une sauvegarde de restauration est créée automatiquement au préalable.",
  "window.onerror + unbehandelte Promise-Ablehnungen. Live erfasst, gekappt auf die letzten Einträge.":"window.onerror + rejets de promesse non traités. Relevés en direct, limités aux dernières entrées.",
  "NetworkError: Excel-Import konnte nicht geladen werden (Timeout).":"NetworkError : l'import Excel n'a pas pu être chargé (délai dépassé).",

  // écran de connexion — premier écran de l'application, longtemps sans traduction
  "Willkommen zurück.":"Bienvenue.",
  "Planung · Sicherheit · Team — alles im Blick.":"Planification · Sécurité · Équipe — tout d'un coup d'œil.",
  "E-Mail":"E-mail","Passwort":"Mot de passe","Anmelden":"Se connecter",
  "Passwort verbergen":"Masquer le mot de passe","Passwort anzeigen":"Afficher le mot de passe",
  "Passwort vergessen?":"Mot de passe oublié ?",
  "Anmeldung mit E-Mail und Passwort.":"Connexion par e-mail et mot de passe.",
  "E-Mail oder Passwort falsch.":"E-mail ou mot de passe incorrect.",
  "Bitte zuerst deine E-Mail eingeben.":"Saisissez d'abord votre e-mail.",
  "Falls ein Konto existiert, wurde eine E-Mail zum Zurücksetzen gesendet.":"Si un compte existe, un e-mail de réinitialisation a été envoyé.",
  "Passwort: mindestens 6 Zeichen.":"Mot de passe : 6 caractères au minimum.",
  "Passwort gesetzt. Bitte melde dich jetzt mit deinem neuen Passwort an.":"Mot de passe enregistré. Connectez-vous avec le nouveau mot de passe.",
  "Lädt …":"Chargement …","Profil wird geladen …":"Chargement du profil …",
  "Konto noch nicht freigeschaltet":"Compte pas encore activé",
  "Dieses Konto ist noch keiner Rolle zugeordnet. Bitte wende dich an die Disposition.":"Ce compte n'est rattaché à aucun rôle. Adressez-vous à l'exploitation.",
  // Test final 11.08 : une panne de reseau ne doit jamais s'annoncer comme un
  // probleme de compte — sinon on fait appeler l'exploitation pour rien.
  "Keine Verbindung zum Server":"Pas de connexion au serveur",
  "Dein Konto ist in Ordnung — nur die Verbindung fehlt. Bitte Internet prüfen und erneut versuchen.":"Ton compte est en ordre — seule la connexion manque. Vérifie Internet et réessaie.",
  "Erneut versuchen":"Réessayer",

  // statuts : même mot en capitale et en bas de casse, sans quoi un écran dit
  // « Réalisé » et le suivant « effectué » pour exactement le même état
  "durchgeführt":"réalisé","Durchgeführt":"Réalisé",
  "geprüft":"contrôlé","Geprüft":"Contrôlé",
  "bestätigt":"confirmé","Bestätigt":"Confirmé","bestätigen":"confirmer",
  "fällig":"échu","demnächst":"prochainement",
  "zurück":"retour","zurücknehmen":"reprendre",
  "grün":"vert","gelöscht":"supprimé","läuft":"en cours",

  // mots composés restés sans traduction
  "Kleidung":"Vêtements","Entscheidungscenter":"Centre de décision",
  "Echtdaten":"Données réelles","Auswertung":"Analyse","Bearbeitung":"Traitement",
  "Sammelrechnung":"Facture groupée","Sammelrechnungen":"Factures groupées",
  "Krankmeldungen":"Arrêts maladie","Pauschalisierung":"Forfaitisation",
  "Einstellungen":"Réglages","Wirkung":"Effet","Testumgebung":"Environnement de test",
  "Eintragung":"Inscription","Ablaufdaten":"Dates d'expiration","Abwesenheit":"Absence",
  "Sicherheit":"Sécurité","Bescheinigung":"Attestation","Wartung":"Entretien",
  "Verfolgung":"Suivi","Tauglichkeit":"Aptitude",
  "Testumgebung · keine echten Daten":"Environnement de test · aucune donnée réelle",

  // jalons de clôture de semaine, restés en allemand sur le tableau de bord
  "Alle bestätigt":"Tous confirmés","LN komplett":"LN complets","RE komplett":"RE complets",
  "Abgerechnet":"Facturé","Abschluss":"Clôture","Bilanz":"Bilan",
  "Plan (Mosaik)":"Planning (mosaïque)","Postfach":"Boîte","Belege":"Reçus",
  "Nummern im Plan OHNE Projekt":"Numéros du planning SANS projet",
  "keine Demo-Spuren in den Echtdaten":"aucune trace de démonstration dans les données réelles",
  "keine Demo-Spuren":"aucune trace de démonstration",
  "nicht zugeordnet":"non affecté",
  "Was der Fuhrpark unnötig kostet":"Ce que le parc auto coûte inutilement",
  "Die Analyse gruppiert nach Startpunkt (aktive Unterkunft vor Wohnadresse), Abfahrtszeit und RICHTUNG (Umweg-Rechnung). Sie schlägt vor und erklärt warum — bestätigt oder abgelehnt wird von Hand, mit Grund.":"L'analyse regroupe par point de départ (le logement actif prime sur l'adresse personnelle), heure de départ et DIRECTION (calcul du détour). Elle propose et explique pourquoi — la validation ou le refus se fait à la main, avec motif.",
});

// n°64 (11.08) — le mot qui remplace un lien de carte de 200 caractères.
Object.assign(I18N.fr, { "Karte":"Carte" });
Object.assign(I18N.en, { "Karte":"Map" });
Object.assign(I18N.tr, { "Karte":"Harita" });
Object.assign(I18N.pl, { "Karte":"Mapa" });
Object.assign(I18N.ro, { "Karte":"Hartă" });

// n°63 (11.08) — le Nachweis Büro ne se juge pas contre le contrat de chantier.
// Cinq langues, parce que le banc i18n l'exige et qu'il a raison : ce texte
// explique pourquoi un compte-temps reste vide sur un document officiel.
const N63_SOLL = "Kein Büro-Soll hinterlegt — dieses Konto rechnet erst mit eigenen Büro-Konditionen. Der Baustellen-Vertrag gilt hier NICHT.";
const N63_KOPF = "Büro-Soll nicht hinterlegt";
Object.assign(I18N.fr, {
  [N63_SOLL]:"Aucun Soll bureau enregistré — ce compte ne calcule qu'avec ses propres conditions bureau. Le contrat de chantier ne s'applique PAS ici.",
  [N63_KOPF]:"Soll bureau non enregistré" });
Object.assign(I18N.en, {
  [N63_SOLL]:"No office target hours set — this account only calculates with its own office conditions. The site contract does NOT apply here.",
  [N63_KOPF]:"Office target hours not set" });
Object.assign(I18N.tr, {
  [N63_SOLL]:"Ofis hedef saati tanımlı değil — bu hesap yalnızca kendi ofis koşullarıyla hesaplar. Şantiye sözleşmesi burada geçerli DEĞİLDİR.",
  [N63_KOPF]:"Ofis hedef saati tanımlı değil" });
Object.assign(I18N.pl, {
  [N63_SOLL]:"Brak wymiaru godzin biurowych — to konto liczy dopiero z własnymi warunkami biurowymi. Umowa budowlana NIE obowiązuje tutaj.",
  [N63_KOPF]:"Brak wymiaru godzin biurowych" });
Object.assign(I18N.ro, {
  [N63_SOLL]:"Nicio normă de birou înregistrată — acest cont calculează doar cu propriile condiții de birou. Contractul de șantier NU se aplică aici.",
  [N63_KOPF]:"Normă de birou neînregistrată" });

// ============================================================
//  15.08 · DÉFAUT n°161 — « AUSGABE » N'EST PAS « PROBLÈME ».
//
//  TEST 7, clause 5, que le spec nomme mot pour mot : « les traductions ont
//  un SENS — chasse les contresens automatiques (« Ausgabe » n'est pas
//  « problème ») ». Mesuré : 13 clés du domaine Material étaient rendues par
//  la machine dans un TOUT AUTRE sens du mot allemand —
//
//    « Ausgabe stornieren »  → « Annuler le problème » · « Cancel issue »
//                              « Sorunu iptal et » · « Anuluj problem »
//    « Ausgabe geplant »     → « Édition prévue » · « Sürüm planlandı »
//    « Ausgabe storniert »   → « Sayı iptal edildi » (le NOMBRE annulé)
//                              « Emisiune anulată » (l'ÉMISSION annulée)
//    « Zustand bei Ausgabe » → « Państwo, o którym mowa » (l'ÉTAT — le pays —
//                              dont il est question) · « söz konusu devlet »
//
//  Le bouton qui annule une sortie de matériel proposait donc d'« annuler le
//  problème », et le champ qui demande l'ÉTAT DU MATÉRIEL à la remise
//  demandait, en polonais, de quel PAYS il s'agissait.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit : la machine a choisi
//  un sens (issue/edition/output/exit/état-nation) et personne n'a relu sa
//  sortie DANS SON CONTEXTE MÉTIER. Ce bloc curé existe précisément pour ça —
//  son en-tête cite déjà « Tankbelege “Recettes” au lieu de “Reçus” ».
//
//  Le vocabulaire retenu est celui que l'app emploie DÉJÀ correctement dans
//  « Keine Ausgabe möglich » : sortie · hand-out · çıkış · wydanie · ieșire.
// ============================================================
const A_STORNO_LANG = "Ausgabe stornieren — Menge kehrt ins Lager zurück, die Buchung bleibt dokumentiert";
const A_STORNIERT_LANG = "Ausgabe storniert — Material zurück im Lager";
Object.assign(I18N.fr, {
  "Ausgabe":"Sortie", "Ausgabe erfasst":"Sortie enregistrée",
  "Ausgabe fehlgeschlagen":"Sortie échouée", "Ausgabe geplant":"Sortie prévue",
  "Ausgabe in Prüfung":"Sortie en vérification", "Ausgabe stornieren":"Annuler la sortie",
  [A_STORNO_LANG]:"Annuler la sortie — la quantité retourne au dépôt, l'écriture reste documentée",
  "Ausgabe stornieren?":"Annuler la sortie ?", "Ausgabe storniert":"Sortie annulée",
  [A_STORNIERT_LANG]:"Sortie annulée — matériel de retour au dépôt",
  "Ausgabe verbindlich buchen":"Enregistrer la sortie de façon ferme",
  "Ausgabe-Prozess öffnen":"Ouvrir le processus de sortie",
  "Zustand bei Ausgabe":"État à la sortie", "Rückgabe akzeptiert":"Retour accepté" });
Object.assign(I18N.en, {
  "Ausgabe":"Hand-out", "Ausgabe erfasst":"Hand-out recorded",
  "Ausgabe fehlgeschlagen":"Hand-out failed", "Ausgabe geplant":"Hand-out planned",
  "Ausgabe in Prüfung":"Hand-out under review", "Ausgabe stornieren":"Cancel hand-out",
  [A_STORNO_LANG]:"Cancel hand-out — the quantity returns to the warehouse, the entry stays documented",
  "Ausgabe stornieren?":"Cancel hand-out?", "Ausgabe storniert":"Hand-out cancelled",
  [A_STORNIERT_LANG]:"Hand-out cancelled — material back in the warehouse",
  "Ausgabe verbindlich buchen":"Book hand-out bindingly",
  "Ausgabe-Prozess öffnen":"Open hand-out process",
  "Zustand bei Ausgabe":"Condition at hand-out", "Rückgabe akzeptiert":"Return accepted" });
Object.assign(I18N.tr, {
  "Ausgabe":"Çıkış", "Ausgabe erfasst":"Çıkış kaydedildi",
  "Ausgabe fehlgeschlagen":"Çıkış başarısız", "Ausgabe geplant":"Çıkış planlandı",
  "Ausgabe in Prüfung":"Çıkış kontrolde", "Ausgabe stornieren":"Çıkışı iptal et",
  [A_STORNO_LANG]:"Çıkışı iptal et — miktar depoya döner, kayıt belgeli kalır",
  "Ausgabe stornieren?":"Çıkış iptal edilsin mi?", "Ausgabe storniert":"Çıkış iptal edildi",
  [A_STORNIERT_LANG]:"Çıkış iptal edildi — malzeme depoya döndü",
  "Ausgabe verbindlich buchen":"Çıkışı kesin olarak kaydet",
  "Ausgabe-Prozess öffnen":"Çıkış sürecini aç",
  "Zustand bei Ausgabe":"Çıkıştaki durum", "Rückgabe akzeptiert":"İade kabul edildi" });
Object.assign(I18N.pl, {
  "Ausgabe":"Wydanie", "Ausgabe erfasst":"Wydanie zarejestrowane",
  "Ausgabe fehlgeschlagen":"Wydanie nieudane", "Ausgabe geplant":"Wydanie zaplanowane",
  "Ausgabe in Prüfung":"Wydanie w weryfikacji", "Ausgabe stornieren":"Anuluj wydanie",
  [A_STORNO_LANG]:"Anuluj wydanie — ilość wraca do magazynu, zapis pozostaje udokumentowany",
  "Ausgabe stornieren?":"Anulować wydanie?", "Ausgabe storniert":"Wydanie anulowane",
  [A_STORNIERT_LANG]:"Wydanie anulowane — materiał z powrotem w magazynie",
  "Ausgabe verbindlich buchen":"Zaksięguj wydanie wiążąco",
  "Ausgabe-Prozess öffnen":"Otwórz proces wydania",
  "Zustand bei Ausgabe":"Stan przy wydaniu", "Rückgabe akzeptiert":"Zwrot zaakceptowany" });
Object.assign(I18N.ro, {
  "Ausgabe":"Ieșire", "Ausgabe erfasst":"Ieșire înregistrată",
  "Ausgabe fehlgeschlagen":"Ieșire eșuată", "Ausgabe geplant":"Ieșire planificată",
  "Ausgabe in Prüfung":"Ieșire în verificare", "Ausgabe stornieren":"Anulează ieșirea",
  [A_STORNO_LANG]:"Anulează ieșirea — cantitatea revine în depozit, înregistrarea rămâne documentată",
  "Ausgabe stornieren?":"Anulați ieșirea?", "Ausgabe storniert":"Ieșire anulată",
  [A_STORNIERT_LANG]:"Ieșire anulată — material înapoi în depozit",
  "Ausgabe verbindlich buchen":"Înregistrează ieșirea definitiv",
  "Ausgabe-Prozess öffnen":"Deschide procesul de ieșire",
  "Zustand bei Ausgabe":"Starea la ieșire", "Rückgabe akzeptiert":"Retur acceptat" });

// ============================================================
//  18.08 · DÉFAUT n°261 — DEUX GESTES DE MÊME NOM, DEUX PORTÉES.
//
//  Le bouton de la liste opérationnelle ferme la POSITION ENTIÈRE (toutes les
//  remises encore dehors, tous porteurs confondus, « sofort, ohne Prüfung ») ;
//  son homonyme du Journal ne vise QU'UNE remise. Les deux disaient
//  « Ausgabe stornieren ». Le premier porte désormais sa portée dans son nom,
//  et sa boîte liste les remises qu'il va fermer.
//
//  Le vocabulaire suit celui déjà curé au-dessus (sortie · hand-out · çıkış ·
//  wydanie · ieșire) ; « Position » est le mot que l'app emploie déjà pour une
//  ligne de matériel planifiée.
// ============================================================
const G_POS_FRAGE = "Ganze Position stornieren?";
const G_POS_BTN = "Ganze Position stornieren";
const G_POS_WARN = "Betrifft die GANZE Position — nicht nur eine Übergabe";
Object.assign(I18N.fr, {
  [G_POS_FRAGE]:"Annuler toute la position ?", [G_POS_BTN]:"Annuler toute la position",
  [G_POS_WARN]:"Concerne TOUTE la position — pas seulement une remise" });
Object.assign(I18N.en, {
  [G_POS_FRAGE]:"Cancel the entire position?", [G_POS_BTN]:"Cancel the entire position",
  [G_POS_WARN]:"Affects the ENTIRE position — not just one hand-over" });
Object.assign(I18N.tr, {
  [G_POS_FRAGE]:"Tüm pozisyon iptal edilsin mi?", [G_POS_BTN]:"Tüm pozisyonu iptal et",
  [G_POS_WARN]:"TÜM pozisyonu etkiler — yalnızca bir teslimatı değil" });
Object.assign(I18N.pl, {
  [G_POS_FRAGE]:"Anulować całą pozycję?", [G_POS_BTN]:"Anuluj całą pozycję",
  [G_POS_WARN]:"Dotyczy CAŁEJ pozycji — nie tylko jednego przekazania" });
Object.assign(I18N.ro, {
  [G_POS_FRAGE]:"Anulați întreaga poziție?", [G_POS_BTN]:"Anulează întreaga poziție",
  [G_POS_WARN]:"Afectează ÎNTREAGA poziție — nu doar o predare" });

// ============================================================
//  15.08 · DÉFAUT n°162 — TROIS GROUPES DE MENU PARLAIENT ALLEMAND À TOUT LE
//  MONDE.
//
//  TEST 7, clause 1, mesuré à l'écran dans les cinq langues : sur les 16
//  groupes de la barre latérale, 13 se traduisaient et TROIS restaient
//  allemands — « UNTERKUNFT & FAHRTEN », « PROJEKTMANAGEMENT »,
//  « PROTOKOLL » (0 traduction sur 5, partout). Ce sont exactement les trois
//  derniers arrivés : les satellites Unterkunft/Fahrgemeinschaft (08.08), le
//  Projektmanagement (n°108) et le Verlauf global (n°99).
//
//  CAUSE, famille (iii) — un déclencheur qui manque : ajouter un groupe au
//  menu n'oblige à rien. Les treize autres ont leur entrée parce que
//  quelqu'un y a pensé ce jour-là ; les trois suivants sont passés sans que
//  rien ne bronche. Le banc n162 ferme la porte : il garde TOUS les groupes,
//  pas ces trois-là.
//
//  Vocabulaire : « Verlauf » est déjà curé en « Historique / History » ;
//  le GROUPE qui le contient devient donc « JOURNAL / LOG / … », un mot qui
//  ne se confond pas avec l'entrée qu'il abrite.
// ============================================================
//  MESURE ÉLARGIE (même tick) : les GROUPES n'étaient pas seuls. Quatre
//  ENTRÉES restaient allemandes en anglais, turc, polonais et roumain —
//  « Abwesenheiten », « Fahrgemeinschaft », « Führerscheine »,
//  « Projekte & Nachträge » (le français, lui, les avait). Et « Verlauf (wer
//  hat was getan) » donnait « Historique (wer hat was getan) » DANS TOUTES
//  les langues : `tt` sait replier « TITRE (…) » sur « TITRE », donc la
//  parenthèse restait allemande — un demi-mot traduit est encore un mot
//  étranger. On donne donc la clé ENTIÈRE.
Object.assign(I18N.fr, {
  "UNTERKUNFT & FAHRTEN":"HÉBERGEMENT & TRAJETS",
  "PROJEKTMANAGEMENT":"GESTION DE PROJET", "PROTOKOLL":"JOURNAL",
  "Verlauf (wer hat was getan)":"Historique (qui a fait quoi)" });
Object.assign(I18N.en, {
  "UNTERKUNFT & FAHRTEN":"ACCOMMODATION & TRAVEL",
  "PROJEKTMANAGEMENT":"PROJECT MANAGEMENT", "PROTOKOLL":"LOG",
  "Verlauf (wer hat was getan)":"Log (who did what)",
  "Abwesenheiten":"Absences", "Fahrgemeinschaft":"Carpool",
  "Führerscheine":"Driving licences", "Projekte & Nachträge":"Projects & variations" });
Object.assign(I18N.tr, {
  "UNTERKUNFT & FAHRTEN":"KONAKLAMA & YOLCULUKLAR",
  "PROJEKTMANAGEMENT":"PROJE YÖNETİMİ", "PROTOKOLL":"KAYIT",
  "Verlauf (wer hat was getan)":"Kayıt (kim ne yaptı)",
  "Abwesenheiten":"Devamsızlıklar", "Fahrgemeinschaft":"Araç paylaşımı",
  "Führerscheine":"Ehliyetler", "Projekte & Nachträge":"Projeler & ek talepler" });
Object.assign(I18N.pl, {
  "UNTERKUNFT & FAHRTEN":"ZAKWATEROWANIE I PRZEJAZDY",
  "PROJEKTMANAGEMENT":"ZARZĄDZANIE PROJEKTAMI", "PROTOKOLL":"DZIENNIK",
  "Verlauf (wer hat was getan)":"Dziennik (kto co zrobił)",
  "Abwesenheiten":"Nieobecności", "Fahrgemeinschaft":"Wspólne przejazdy",
  "Führerscheine":"Prawa jazdy", "Projekte & Nachträge":"Projekty i aneksy" });
Object.assign(I18N.ro, {
  "UNTERKUNFT & FAHRTEN":"CAZARE & DEPLASĂRI",
  "PROJEKTMANAGEMENT":"MANAGEMENT PROIECTE", "PROTOKOLL":"JURNAL",
  "Verlauf (wer hat was getan)":"Jurnal (cine ce a făcut)",
  "Abwesenheiten":"Absențe", "Fahrgemeinschaft":"Transport comun",
  "Führerscheine":"Permise de conducere", "Projekte & Nachträge":"Proiecte & suplimente" });

// ============================================================
//  15.08 · DÉFAUT n°163 — LES NOTIFICATIONS PARLAIENT ALLEMAND.
//
//  TEST 7, clause 4 (« les notifications sont traduites, pas seulement les
//  écrans »). Cloche ouverte en français : le CADRE l'était (Notifications ·
//  Tout marquer comme lu · À TRAITER · Ouvrir · ⏰ Rappel) et les TITRES non —
//  « Mindestbestand unterschritten », « 2× Material-Übergabe abgelehnt »,
//  « 2× Neue Kraftstoff-Anfrage ».
//
//  L'écran appelait pourtant `tt(n.titel)` : le mécanisme était là, seize
//  titres sur vingt-deux n'avaient simplement aucune entrée. Les voici, avec
//  le vocabulaire déjà curé du domaine (sortie/hand-out/çıkış/wydanie/ieșire
//  pour une Ausgabe, retour/return/iade/zwrot/retur pour une Rückgabe).
//  Les mots composés du groupe (« … — 1 Baustelle(n) ») sont traduits par
//  `meldungenGruppieren`, morceau par morceau, AVANT le collage.
// ============================================================
Object.assign(I18N.fr, {
  "Baustelle storniert":"Chantier annulé",
  "Baustelle aus dem Plan entfernt":"Chantier retiré du plan",
  "Neuer Aushang am Schwarzen Brett":"Nouvelle annonce au tableau",
  "Mahnung beendet":"Relance terminée", "Material geplant":"Matériel planifié", "Übergabe fehlgeschlagen":"Remise échouée", "Material übernommen":"Matériel réceptionné",
  "Material per QR mitgenommen":"Matériel pris par QR",
  "Material nicht verfügbar":"Matériel indisponible",
  "Mindestbestand unterschritten":"Stock minimal franchi",
  "Material-Rückgabe fällig":"Retour de matériel à faire",
  "Material-Vorschlag übernommen":"Proposition matériel retenue",
  "Material-Vorschlag abgelehnt":"Proposition matériel refusée",
  "Material-Rückgabe prüfen":"Vérifier le retour de matériel",
  "Material-Rückgabe akzeptiert":"Retour de matériel accepté",
  "Material-Rückgabe nicht akzeptiert":"Retour de matériel refusé",
  "Neue Aufgabe zugewiesen":"Nouvelle tâche attribuée",
  "Organisation vorgeschlagen":"Organisation proposée",
  "Neue Kraftstoff-Anfrage":"Nouvelle demande de carburant",
  "Baustelle(n)":"chantier(s)" });
Object.assign(I18N.en, {
  "Baustelle storniert":"Site cancelled",
  "Baustelle aus dem Plan entfernt":"Site removed from the plan",
  "Neuer Aushang am Schwarzen Brett":"New notice on the board",
  "Mahnung beendet":"Reminder closed", "Material geplant":"Material planned", "Übergabe fehlgeschlagen":"Handover failed", "Material übernommen":"Material received",
  "Material per QR mitgenommen":"Material taken by QR",
  "Material nicht verfügbar":"Material unavailable",
  "Mindestbestand unterschritten":"Below minimum stock",
  "Material-Rückgabe fällig":"Material return due",
  "Material-Vorschlag übernommen":"Material suggestion accepted",
  "Material-Vorschlag abgelehnt":"Material suggestion rejected",
  "Material-Rückgabe prüfen":"Check material return",
  "Material-Rückgabe akzeptiert":"Material return accepted",
  "Material-Rückgabe nicht akzeptiert":"Material return not accepted",
  "Neue Aufgabe zugewiesen":"New task assigned",
  "Organisation vorgeschlagen":"Organisation proposed",
  "Neue Kraftstoff-Anfrage":"New fuel request",
  "Baustelle(n)":"site(s)" });
Object.assign(I18N.tr, {
  "Baustelle storniert":"Şantiye iptal edildi",
  "Baustelle aus dem Plan entfernt":"Şantiye plandan çıkarıldı",
  "Neuer Aushang am Schwarzen Brett":"Panoda yeni duyuru",
  "Mahnung beendet":"Hatırlatma tamamlandı", "Material geplant":"Malzeme planlandı", "Übergabe fehlgeschlagen":"Teslim başarısız", "Material übernommen":"Malzeme teslim alındı",
  "Material per QR mitgenommen":"Malzeme QR ile alındı",
  "Material nicht verfügbar":"Malzeme mevcut değil",
  "Mindestbestand unterschritten":"Asgari stokun altında",
  "Material-Rückgabe fällig":"Malzeme iadesi gerekiyor",
  "Material-Vorschlag übernommen":"Malzeme önerisi kabul edildi",
  "Material-Vorschlag abgelehnt":"Malzeme önerisi reddedildi",
  "Material-Rückgabe prüfen":"Malzeme iadesini kontrol et",
  "Material-Rückgabe akzeptiert":"Malzeme iadesi kabul edildi",
  "Material-Rückgabe nicht akzeptiert":"Malzeme iadesi kabul edilmedi",
  "Neue Aufgabe zugewiesen":"Yeni görev atandı",
  "Organisation vorgeschlagen":"Organizasyon önerildi",
  "Neue Kraftstoff-Anfrage":"Yeni yakıt talebi",
  "Baustelle(n)":"şantiye" });
Object.assign(I18N.pl, {
  "Baustelle storniert":"Budowa anulowana",
  "Baustelle aus dem Plan entfernt":"Budowa usunięta z planu",
  "Neuer Aushang am Schwarzen Brett":"Nowe ogłoszenie na tablicy",
  "Mahnung beendet":"Monit zakończony", "Material geplant":"Materiał zaplanowany", "Übergabe fehlgeschlagen":"Przekazanie nieudane", "Material übernommen":"Materiał odebrany",
  "Material per QR mitgenommen":"Materiał pobrany przez QR",
  "Material nicht verfügbar":"Materiał niedostępny",
  "Mindestbestand unterschritten":"Poniżej stanu minimalnego",
  "Material-Rückgabe fällig":"Zwrot materiału wymagany",
  "Material-Vorschlag übernommen":"Propozycja materiału przyjęta",
  "Material-Vorschlag abgelehnt":"Propozycja materiału odrzucona",
  "Material-Rückgabe prüfen":"Sprawdź zwrot materiału",
  "Material-Rückgabe akzeptiert":"Zwrot materiału zaakceptowany",
  "Material-Rückgabe nicht akzeptiert":"Zwrot materiału nieprzyjęty",
  "Neue Aufgabe zugewiesen":"Nowe zadanie przydzielone",
  "Organisation vorgeschlagen":"Zaproponowano organizację",
  "Neue Kraftstoff-Anfrage":"Nowe zapotrzebowanie na paliwo",
  "Baustelle(n)":"budowa/budowy" });
Object.assign(I18N.ro, {
  "Baustelle storniert":"Șantier anulat",
  "Baustelle aus dem Plan entfernt":"Șantier scos din plan",
  "Neuer Aushang am Schwarzen Brett":"Anunț nou la avizier",
  "Mahnung beendet":"Somație încheiată", "Material geplant":"Material planificat", "Übergabe fehlgeschlagen":"Predare eșuată", "Material übernommen":"Material preluat",
  "Material per QR mitgenommen":"Material preluat prin QR",
  "Material nicht verfügbar":"Material indisponibil",
  "Mindestbestand unterschritten":"Sub stocul minim",
  "Material-Rückgabe fällig":"Retur de material necesar",
  "Material-Vorschlag übernommen":"Propunere de material acceptată",
  "Material-Vorschlag abgelehnt":"Propunere de material respinsă",
  "Material-Rückgabe prüfen":"Verifică returul de material",
  "Material-Rückgabe akzeptiert":"Retur de material acceptat",
  "Material-Rückgabe nicht akzeptiert":"Retur de material neacceptat",
  "Neue Aufgabe zugewiesen":"Sarcină nouă atribuită",
  "Organisation vorgeschlagen":"Organizare propusă",
  "Neue Kraftstoff-Anfrage":"Cerere nouă de combustibil",
  "Baustelle(n)":"șantier(e)" });

// ============================================================
//  n°168 (16.08) — LE RETRAIT DIT MAINTENANT CE QU'IL EMPORTE.
//  L'ancienne phrase ne parlait que des Stammdaten ; elle taisait le taux
//  horaire qui partait (désormais) avec la personne, et surtout ce qui
//  RESTE — les jours travaillés, les Nachweise, le Verlauf. Une boîte de
//  suppression qui n'énonce pas sa portée fait signer à l'aveugle.
//
//  Les cinq traductions vivent dans `i18n.auto.js`, PAS ici : le banc
//  `i18n.coverage` exige que toute chaîne d'interface y figure, et il a
//  raison — le bloc curé sert à CORRIGER la machine, pas à la contourner.
//  (Mesuré : la poser seulement ici passe le banc n°168 et casse celui de
//  la couverture, dans les cinq langues d'un coup.)
// ============================================================

// ============================================================
//  TEST 27 — « les jours inconfirmables sont NOMMÉS ».
//  Deux libellés neufs de la barre de confirmation (vue Mitarbeiter). Ils sont
//  posés ICI, après le merge de I18N_AUTO, pour que le générateur ne les
//  écrase pas — même précaution que le bloc curé au-dessus.
// ============================================================
Object.assign(I18N.fr,{
  "Nicht bestätigbar":"Non confirmable",
  "Vorbei — die Einsatzleitung bestätigt":"Terminé — c'est la direction d'intervention qui confirme"});
Object.assign(I18N.en,{
  "Nicht bestätigbar":"Cannot be confirmed",
  "Vorbei — die Einsatzleitung bestätigt":"Over — site management confirms these days"});
Object.assign(I18N.tr,{
  "Nicht bestätigbar":"Onaylanamaz",
  "Vorbei — die Einsatzleitung bestätigt":"Geçti — bu günleri saha yönetimi onaylar"});
Object.assign(I18N.pl,{
  "Nicht bestätigbar":"Nie do potwierdzenia",
  "Vorbei — die Einsatzleitung bestätigt":"Po terminie — te dni potwierdza kierownictwo"});
Object.assign(I18N.ro,{
  "Nicht bestätigbar":"Nu poate fi confirmat",
  "Vorbei — die Einsatzleitung bestätigt":"Trecut — conducerea intervenției confirmă aceste zile"});

// n°270 — le message du plan nomme desormais la journee annulee au lieu d y
// envoyer quelqu un. Ces phrases partent sur le telephone du salarie : elles ne
// doivent retomber en allemand dans aucune des cinq autres langues.
Object.assign(I18N.fr,{
  "Fällt aus":"Annulé","Bitte nicht anreisen.":"Merci de ne pas te déplacer.","Ausfall":"Annulation"});
Object.assign(I18N.en,{
  "Fällt aus":"Cancelled","Bitte nicht anreisen.":"Please do not travel there.","Ausfall":"Cancellation"});
Object.assign(I18N.tr,{
  "Fällt aus":"İptal","Bitte nicht anreisen.":"Lütfen gelmeyin.","Ausfall":"İptal"});
Object.assign(I18N.pl,{
  "Fällt aus":"Odwołane","Bitte nicht anreisen.":"Prosimy nie przyjeżdżać.","Ausfall":"Odwołanie"});
Object.assign(I18N.ro,{
  "Fällt aus":"Anulat","Bitte nicht anreisen.":"Te rugăm să nu te deplasezi.","Ausfall":"Anulare"});
// ============================================================
//  BUGS-947 · L02 · DOUZE TEXTES ALLEMANDS NEUFS ROUTES PAR LE LOT L01.
//
//  Ils ne sont pas de moi : ils naissent dans `src/legacy/App.jsx`, qui
//  appartient au lot L01. Ils arrivent ici parce que SEUL ce lot touche a
//  `src/i18n.js` (consignes §5) et que `src/i18n.auto.js` est hors de mon
//  perimetre (§3) — exactement le chemin pris pour S007-2 plus haut.
//
//  CE QUE J AI MESURE AVANT DE LES ECRIRE, et qui ne se devine pas :
//  on m en avait route HUIT. En comparant les litteraux `tt("…")` que la
//  branche L01 AJOUTE au dictionnaire `src/i18n.auto.js`, clef par clef et
//  langue par langue, il y en a DOUZE qui manquent aux cinq langues. Les
//  quatre que personne n avait nommees sont `Bis-Datum liegt vor
//  Von-Datum.`, `Kein Stammdatensatz — Lohn nicht freigebbar`,
//  `Mitarbeiter nicht in Stammdaten — Urlaub nicht verbucht` et la phrase
//  `Verdienst = …`. Les douze valent `base=0, l01=1` : aucune n existe sur
//  la base, donc aucune n est une dette d avant la campagne.
//
//  DEUX PIEGES QUE LA MESURE A ATTRAPES, et qui auraient donne un texte
//  faux sans elle :
//   1. `Name geändert — Planung und Einträge wurden mitgeführt` est suivi
//      d un ` (${nombre})` dans un gabarit, chez L01. Ses traductions ne
//      portent donc PAS de point final : la phrase se termine par un
//      compte, pas par elle-meme.
//   2. `Verdienst = …` a une JUMELLE deja traduite dans le dictionnaire :
//      `… (Stammdaten). Brutto-Schätzung ohne Zuschläge/Abzüge.` L01 a
//      change l allemand parce que le calcul ajoute desormais les
//      `Zuschläge` — ce qui laisse l ancienne clef orpheline. Mes cinq
//      traductions reprennent mot pour mot celles de la jumelle et ne
//      deplacent que les majorations, pour que l ecart entre les deux
//      textes soit celui de l allemand et rien de plus.
//
//  CE QUI RESTE A ROUTER (c est dans le rapport) : le banc
//  `src/__tests__/i18n.coverage.test.js` lit `src/i18n.auto.js`, pas
//  `I18N`. Ces douze clefs y manquent encore, et son plafond de dette
//  `GATE_SCHULD_KEYS` vaut zero — il NE DOIT PAS remonter. A l ecran, en
//  revanche, les six langues sont justes des maintenant : `nachtraege()`
//  tourne apres `Object.assign(I18N[lang], I18N_AUTO[lang])`.
//
//  ET JE NOMME LA TENSION PLUTOT QUE DE LA TAIRE : la note n°273, plus bas
//  dans ce fichier, pose la regle inverse — « toute chaine d interface vit
//  dans `i18n.auto.js`, PAS ici », et elle a raison. Ce bloc n est donc pas
//  une maison, c est un ABRI : il tient les six langues pendant la campagne,
//  ou le dictionnaire genere appartient a un autre perimetre que le mien.
//  A la fusion, les douze clefs rejoignent `i18n.auto.js` et ce bloc se
//  retire — c est la seule fin propre, et le rapport la demande.
// ============================================================
const L01_DEMO_FRAGE = "Demo laden \u2014 bestehende Planung ersetzen?";
const L01_DEMO_ALLES = "Die Demo ersetzt ALLE Wochen und Stammdaten dieses Mandanten.";
const L01_DEMO_FELDER = "Antr\u00e4ge, Nachrichten, Ist-Zeiten, Lohn, Schwarzes Brett, Rechnungsregister und Finanzen werden mit Demo-Daten \u00fcberschrieben.";
const L01_DEMO_OK = "OK, Demo laden";
const L01_PLAN_GEAENDERT = "Der Plan hat sich ge\u00e4ndert \u2014 bitte erneut versuchen.";
const L01_ZU_ALT = "\u00c4lter als 30 Minuten \u2014 diese Nachricht l\u00e4sst sich nicht mehr \u00e4ndern. Dein Text bleibt stehen.";
const L01_NAME_GETEILT = "Name ge\u00e4ndert. Best\u00e4tigungen und Zeitbefund folgen NICHT: der Name wird von mehreren Personen getragen \u2014 bitte die Koordination.";
const L01_NAME_MITGEFUEHRT = "Name ge\u00e4ndert \u2014 Planung und Eintr\u00e4ge wurden mitgef\u00fchrt";
const L01_BIS_VOR_VON = "Bis-Datum liegt vor Von-Datum.";
const L01_KEIN_STAMM_LOHN = "Kein Stammdatensatz \u2014 Lohn nicht freigebbar";
const L01_KEIN_STAMM_URLAUB = "Mitarbeiter nicht in Stammdaten \u2014 Urlaub nicht verbucht";
const L01_VERDIENST = "Verdienst = Netto-Stunden \u00d7 Stundenlohn je Funktion (Stammdaten) + Zuschl\u00e4ge. Brutto-Sch\u00e4tzung ohne Abz\u00fcge.";
const L01_KEINE_IST = "Keine Ist-Zeiten erfasst \u2014 es gibt nichts zu best\u00e4tigen.";   //  arrivee apres les douze, meme route (audit-knopf-ohne-grund)
Object.assign(I18N.fr,{
  [L01_DEMO_FRAGE]:"Charger la d\u00e9mo \u2014 remplacer la planification existante ?",
  [L01_DEMO_ALLES]:"La d\u00e9mo remplace TOUTES les semaines et les donn\u00e9es de base de ce client.",
  [L01_DEMO_FELDER]:"Demandes, messages, heures r\u00e9elles, salaire, tableau d'affichage, registre des factures et finances seront \u00e9cras\u00e9s par les donn\u00e9es de d\u00e9mo.",
  [L01_DEMO_OK]:"OK, charger la d\u00e9mo",
  [L01_PLAN_GEAENDERT]:"La planification a chang\u00e9 \u2014 veuillez r\u00e9essayer.",
  [L01_ZU_ALT]:"Plus de 30 minutes \u2014 ce message ne peut plus \u00eatre modifi\u00e9. Ton texte reste en place.",
  [L01_NAME_GETEILT]:"Nom modifi\u00e9. Les confirmations et le relev\u00e9 d'heures ne suivent PAS : ce nom est port\u00e9 par plusieurs personnes \u2014 merci de passer par la coordination.",
  [L01_NAME_MITGEFUEHRT]:"Nom modifi\u00e9 \u2014 la planification et les entr\u00e9es ont \u00e9t\u00e9 report\u00e9es",
  [L01_BIS_VOR_VON]:"La date \u00ab\u00a0Au\u00a0\u00bb est ant\u00e9rieure \u00e0 la date \u00ab\u00a0Du\u00a0\u00bb.",
  [L01_KEIN_STAMM_LOHN]:"Aucune fiche dans les donn\u00e9es de base \u2014 salaire non lib\u00e9rable",
  [L01_KEIN_STAMM_URLAUB]:"Employ\u00e9 absent des donn\u00e9es de base \u2014 cong\u00e9 non comptabilis\u00e9",
  [L01_VERDIENST]:"Gains = heures nettes \u00d7 salaire horaire par fonction (donn\u00e9es de base) + majorations. Estimation brute sans d\u00e9ductions.",
  [L01_KEINE_IST]:"Aucune heure r\u00e9elle saisie \u2014 il n'y a rien \u00e0 confirmer."
});
Object.assign(I18N.en,{
  [L01_DEMO_FRAGE]:"Load demo \u2014 replace existing planning?",
  [L01_DEMO_ALLES]:"The demo replaces ALL weeks and master data of this client.",
  [L01_DEMO_FELDER]:"Requests, messages, actual hours, wages, notice board, invoice register and finances will be overwritten with demo data.",
  [L01_DEMO_OK]:"OK, load demo",
  [L01_PLAN_GEAENDERT]:"The plan has changed \u2014 please try again.",
  [L01_ZU_ALT]:"Older than 30 minutes \u2014 this message can no longer be edited. Your text stays.",
  [L01_NAME_GETEILT]:"Name changed. Confirmations and the time record do NOT follow: this name is borne by several people \u2014 please contact coordination.",
  [L01_NAME_MITGEFUEHRT]:"Name changed \u2014 planning and entries were carried over",
  [L01_BIS_VOR_VON]:"The \u201cTo\u201d date is before the \u201cFrom\u201d date.",
  [L01_KEIN_STAMM_LOHN]:"No master data record \u2014 wages cannot be released",
  [L01_KEIN_STAMM_URLAUB]:"Employee not in master data \u2014 leave not booked",
  [L01_VERDIENST]:"Earnings = net hours \u00d7 hourly wages per function (master data) + surcharges. Gross estimate without deductions.",
  [L01_KEINE_IST]:"No actual hours recorded \u2014 there is nothing to confirm."
});
Object.assign(I18N.tr,{
  [L01_DEMO_FRAGE]:"Demoyu y\u00fckle \u2014 mevcut planlama de\u011fi\u015ftirilsin mi?",
  [L01_DEMO_ALLES]:"Demo, bu m\u00fc\u015fterinin T\u00dcM haftalar\u0131n\u0131 ve ana verilerini de\u011fi\u015ftirir.",
  [L01_DEMO_FELDER]:"Talepler, mesajlar, ger\u00e7ekle\u015fen saatler, \u00fccret, duyuru panosu, fatura kayd\u0131 ve finans demo verileriyle \u00fczerine yaz\u0131l\u0131r.",
  [L01_DEMO_OK]:"Tamam, demoyu y\u00fckle",
  [L01_PLAN_GEAENDERT]:"Plan de\u011fi\u015fti \u2014 l\u00fctfen tekrar deneyin.",
  [L01_ZU_ALT]:"30 dakikadan eski \u2014 bu mesaj art\u0131k de\u011fi\u015ftirilemez. Metnin oldu\u011fu gibi kal\u0131r.",
  [L01_NAME_GETEILT]:"Ad de\u011fi\u015ftirildi. Onaylar ve zaman kayd\u0131 birlikte TA\u015eINMAZ: bu ad\u0131 birden fazla ki\u015fi ta\u015f\u0131yor \u2014 l\u00fctfen koordinasyona ba\u015fvurun.",
  [L01_NAME_MITGEFUEHRT]:"Ad de\u011fi\u015ftirildi \u2014 planlama ve kay\u0131tlar birlikte ta\u015f\u0131nd\u0131",
  [L01_BIS_VOR_VON]:"Biti\u015f tarihi, ba\u015flang\u0131\u00e7 tarihinden \u00f6nce.",
  [L01_KEIN_STAMM_LOHN]:"Ana veri kayd\u0131 yok \u2014 \u00fccret serbest b\u0131rak\u0131lamaz",
  [L01_KEIN_STAMM_URLAUB]:"\u00c7al\u0131\u015fan ana verilerde yok \u2014 izin kaydedilmedi",
  [L01_VERDIENST]:"Kazan\u00e7 = net saat \u00d7 fonksiyon ba\u015f\u0131na saatlik \u00fccret (ana veriler) + ek \u00fccretler. Kesintiler hari\u00e7 br\u00fct tahmin.",
  [L01_KEINE_IST]:"Ger\u00e7ekle\u015fen saat girilmedi \u2014 onaylanacak bir \u015fey yok."
});
Object.assign(I18N.pl,{
  [L01_DEMO_FRAGE]:"Wczytaj demo \u2014 zast\u0105pi\u0107 istniej\u0105ce planowanie?",
  [L01_DEMO_ALLES]:"Demo zast\u0119puje WSZYSTKIE tygodnie i dane podstawowe tego klienta.",
  [L01_DEMO_FELDER]:"Wnioski, wiadomo\u015bci, godziny rzeczywiste, p\u0142aca, tablica og\u0142osze\u0144, rejestr faktur i finanse zostan\u0105 nadpisane danymi demo.",
  [L01_DEMO_OK]:"OK, wczytaj demo",
  [L01_PLAN_GEAENDERT]:"Plan si\u0119 zmieni\u0142 \u2014 spr\u00f3buj ponownie.",
  [L01_ZU_ALT]:"Starsza ni\u017c 30 minut \u2014 tej wiadomo\u015bci nie mo\u017cna ju\u017c zmieni\u0107. Tw\u00f3j tekst pozostaje.",
  [L01_NAME_GETEILT]:"Imi\u0119 i nazwisko zmienione. Potwierdzenia i ewidencja czasu NIE s\u0105 przenoszone: to nazwisko nosi kilka os\u00f3b \u2014 skontaktuj si\u0119 z koordynacj\u0105.",
  [L01_NAME_MITGEFUEHRT]:"Imi\u0119 i nazwisko zmienione \u2014 planowanie i wpisy zosta\u0142y przeniesione",
  [L01_BIS_VOR_VON]:"Data \u201eDo\u201d jest wcze\u015bniejsza ni\u017c data \u201eOd\u201d.",
  [L01_KEIN_STAMM_LOHN]:"Brak wpisu w danych podstawowych \u2014 p\u0142acy nie mo\u017cna zwolni\u0107",
  [L01_KEIN_STAMM_URLAUB]:"Pracownik nieobecny w danych podstawowych \u2014 urlop nie zosta\u0142 zaksi\u0119gowany",
  [L01_VERDIENST]:"Zarobki = godziny netto \u00d7 stawka godzinowa na funkcj\u0119 (dane podstawowe) + dodatki. Wycena brutto bez potr\u0105ce\u0144.",
  [L01_KEINE_IST]:"Nie wprowadzono godzin rzeczywistych \u2014 nie ma czego potwierdza\u0107."
});
Object.assign(I18N.ro,{
  [L01_DEMO_FRAGE]:"\u00cencarc\u0103 demo \u2014 \u00eenlocui\u021bi planificarea existent\u0103?",
  [L01_DEMO_ALLES]:"Demo \u00eenlocuie\u0219te TOATE s\u0103pt\u0103m\u00e2nile \u0219i datele de baz\u0103 ale acestui client.",
  [L01_DEMO_FELDER]:"Cererile, mesajele, orele efective, salariul, avizierul, registrul de facturi \u0219i finan\u021bele vor fi suprascrise cu date demo.",
  [L01_DEMO_OK]:"OK, \u00eencarc\u0103 demo",
  [L01_PLAN_GEAENDERT]:"Planul s-a schimbat \u2014 \u00eencerca\u021bi din nou.",
  [L01_ZU_ALT]:"Mai vechi de 30 de minute \u2014 acest mesaj nu mai poate fi modificat. Textul t\u0103u r\u0103m\u00e2ne.",
  [L01_NAME_GETEILT]:"Nume modificat. Confirm\u0103rile \u0219i fi\u0219a de timp NU sunt preluate: acest nume este purtat de mai multe persoane \u2014 contacta\u021bi coordonarea.",
  [L01_NAME_MITGEFUEHRT]:"Nume modificat \u2014 planificarea \u0219i \u00eenregistr\u0103rile au fost preluate",
  [L01_BIS_VOR_VON]:"Data \u201ePân\u0103 la\u201d este anterioar\u0103 datei \u201eDe la\u201d.",
  [L01_KEIN_STAMM_LOHN]:"Nicio fi\u0219\u0103 \u00een datele de baz\u0103 \u2014 salariul nu poate fi eliberat",
  [L01_KEIN_STAMM_URLAUB]:"Angajatul nu exist\u0103 \u00een datele de baz\u0103 \u2014 concediul nu a fost \u00eenregistrat",
  [L01_VERDIENST]:"C\u00e2\u0219tiguri = ore nete \u00d7 salariu pe or\u0103 pe func\u021bie (date de baz\u0103) + sporuri. Estimare brut\u0103 f\u0103r\u0103 deduceri.",
  [L01_KEINE_IST]:"Nicio or\u0103 efectiv\u0103 \u00eenregistrat\u0103 \u2014 nu exist\u0103 nimic de confirmat."
});
// ------------------------------------------------------------
//  SIM5 · ABW-X18-DST-01, geste ③ (O6) — LA REGLE DU CHANGEMENT
//  D HEURE SE DIT EN SIX LANGUES.
//
//  POSEE EN FIN DE BLOC L01_*, apres les clefs d autrui ET apres la
//  derniere ligne que les artefacts du LAUF 4 citent par numero dans ce
//  fichier (`src/i18n.js:2869`) : aucune citation ne se decale.
//
//  L allemand EST la clef. Il s ecrit chez O1
//  (`src/modules/schale/zeitumstellung.js`, `ZEITUMSTELLUNG_REGEL`)
//  et `ZeitumstellungHinweis.jsx` le rend par
//  `tt(ZEITUMSTELLUNG_REGEL).replace("{stunden}", …)` : la
//  traduction passe D ABORD, le nombre s interpole APRES.
//
//  ⚠ LE NOMBRE N ENTRE JAMAIS DANS LA CLEF NI DANS UNE TRADUCTION.
//  `{stunden}` vaut 25 en octobre et 23 fin mars. Une clef par
//  valeur ferait deux phrases pour une seule regle. Le marqueur est donc
//  present une fois et une seule dans chacune des six langues —
//  `.replace` avec une chaine ne remplace que la PREMIERE occurrence.
//
//  ⚠ LE POLONAIS DIT « h » A DESSEIN — NE PAS LE DECLINER. Le nom
//  polonais s accorde avec le nombre : 23 veut « godziny », 25 veut
//  « godzin ». Avec un nombre interpole, une seule clef ne peut pas
//  porter les deux, et deux clefs sont interdites par la regle
//  ci-dessus. « h » est l unite que la maison ecrit deja ailleurs
//  (« h/W », `fmtH`), et elle reste juste des deux cotes de
//  l annee. Le ROUMAIN, lui, est sur : 23 comme 25 prennent « de ore »
//  (regle des nombres ≥ 20). Allemand, francais, anglais et turc n ont
//  aucun accord a craindre.
//
//  Le roumain ci-dessous ecrit \u0219 / \u021b (VIRGULE souscrite), et non le
//  \u015f / \u0163 turc a CEDILLE — la faute exacte que L02 cure 21 fois juste
//  en dessous.
//
//  Banc : src/__tests__/sim5-x18-die-regel-der-zeitumstellung-spricht-
//  fuenf-sprachen.test.js (20 clauses). Comme les douze clefs
//  au-dessus, ces six rejoignent `i18n.auto.js` a la fusion, et ce
//  bloc se retire avec elles.
// ------------------------------------------------------------
const L01_ZEITUMSTELLUNG_REGEL = "Diese Woche tr\u00e4gt die Zeitumstellung: Stunden z\u00e4hlen als tats\u00e4chlich verstrichene Zeit \u2014 die Nacht der Umstellung dauert {stunden} Stunden. Das gilt f\u00fcr Ruhezeit und Lohn.";
Object.assign(I18N.fr,{[L01_ZEITUMSTELLUNG_REGEL]:"Cette semaine porte le changement d'heure : les heures se comptent en temps r\u00e9ellement \u00e9coul\u00e9 \u2014 la nuit du changement dure {stunden} heures. Cela vaut pour le repos et la paie."});
Object.assign(I18N.en,{[L01_ZEITUMSTELLUNG_REGEL]:"This week carries the clock change: hours count as time actually elapsed \u2014 the night of the change lasts {stunden} hours. This applies to rest periods and pay."});
Object.assign(I18N.tr,{[L01_ZEITUMSTELLUNG_REGEL]:"Bu hafta saat de\u011fi\u015fimini ta\u015f\u0131yor: saatler ger\u00e7ekten ge\u00e7en s\u00fcre olarak say\u0131l\u0131r \u2014 de\u011fi\u015fim gecesi {stunden} saat s\u00fcrer. Bu, dinlenme s\u00fcresi ve \u00fccret i\u00e7in ge\u00e7erlidir."});
Object.assign(I18N.pl,{[L01_ZEITUMSTELLUNG_REGEL]:"W tym tygodniu przypada zmiana czasu: godziny liczone s\u0105 jako czas faktycznie up\u0142ywaj\u0105cy \u2014 noc zmiany trwa {stunden} h. Dotyczy to odpoczynku i wynagrodzenia."});
Object.assign(I18N.ro,{[L01_ZEITUMSTELLUNG_REGEL]:"Aceast\u0103 s\u0103pt\u0103m\u00e2n\u0103 con\u021bine schimbarea orei: orele se num\u0103r\u0103 ca timp efectiv scurs \u2014 noaptea schimb\u0103rii dureaz\u0103 {stunden} de ore. Acest lucru se aplic\u0103 timpului de odihn\u0103 \u0219i salariului."});
// ============================================================
//  BUGS-947 · L02 · LE ROUMAIN ECRIT A LA TURQUE — 21 VALEURS CUREES.
//
//  Mesure sur `src/i18n.auto.js` : 21 de ses 13 105 valeurs roumaines
//  portent le `ş`/`ţ` CEDILLE, qui est turc, la ou le roumain ecrit `ș`/`ț`
//  VIRGULE SOUSCRITE — et ou le reste du meme dictionnaire l'ecrit deja,
//  3 662 fois pour le seul `ș`. Les deux paires se ressemblent a l'oeil et se
//  lisent pareil a voix haute ; ce sont quatre lettres differentes.
//
//  CE N'EST PAS UNE COQUETTERIE. Douze mots y sont ecrits des DEUX facons
//  dans le meme dictionnaire (şantier/șantier, opţional/opțional,
//  construcţii/construcții, roşu/roșu…), et DEUX valeurs portent les deux
//  conventions dans la MEME phrase : « Căutare — Şantier · A-Nr. · Angajați »
//  met un mot turc et un mot roumain cote a cote sur la meme ligne d'ecran.
//  Vingt des vingt et une commencent par le mot « șantier » : c'est une
//  famille, pas du bruit — un lot de traduction d'une autre epoque.
//
//  POURQUOI ICI, ET PAS DANS `src/i18n.auto.js` : ce fichier est hors de mon
//  perimetre (consignes §3), ET sa correction n'y tiendrait pas. Mesure faite
//  dans `scripts/complete-i18n.cjs` : le generateur ne RELIT PAS
//  `i18n.auto.js`. Il repart d'un objet vide (ou du partiel
//  `.i18n-auto-partial.json`), demande `ttFor(langue, clef)` pour chaque clef
//  — ce qui recupere les valeurs CUREES — et renvoie tout le reste a la
//  traduction automatique. Une main qui corrigerait les 21 valeurs la-bas les
//  verrait donc effacees a la regeneration suivante. Posees ICI, elles sont
//  relues par le generateur et entrent dans le fichier regenere : c'est le
//  mecanisme meme que le bloc du n°168 nomme en propres termes — « le bloc
//  cure sert a CORRIGER la machine, pas a la contourner ».
//
//  AUCUNE DETTE NOUVELLE : les 21 clefs existent deja dans `i18n.auto.js`,
//  donc le banc `i18n.coverage` ne compte pas une clef de plus et le plafond
//  `GATE_SCHULD_KEYS` reste a zero. Rien n'est monte.
//
//  CE QUI N'EST PAS TOUCHE, ET POURQUOI. Seules les LETTRES changent. Trois
//  de ces valeurs ont aussi un defaut de SENS — « aplicaţie » pour
//  « Antrag » (une demande, pas un logiciel), « VALIDĂ » pour « validiert »,
//  « A număr » pour « A-Nr. » — et une quatrieme ecrit « Ventilatie » sans sa
//  cedille du tout. La derniere est reparee, parce que c'est la meme famille
//  (une lettre roumaine ecrite en squelette ASCII) et qu'elle est dans une
//  valeur que je reecris de toute facon. Les trois autres sont des choix de
//  traduction : ils sont nommes dans RAPPORT-L02.md §14 et laisses a qui
//  tient la langue. Corriger l'orthographe d'un mot n'est pas decider de
//  quel mot il faut.
// ============================================================
Object.assign(I18N.ro,{
  "Baustelle (Name)":"Șantier (nume)",
  "Baustelle (aus der Einsatzplanung)":"Șantier (din planificarea operațională)",
  "Baustelle (h)":"Șantier de construcții (h)",
  "Baustelle (optional)":"Șantier (opțional)",
  "Baustelle (optional, für direkte Zuordnung)":"Șantier (opțional, pentru atribuire directă)",
  "Baustelle (€)":"Șantier (€)",
  "Baustelle nicht gefunden.":"Șantier nu a fost găsit.",
  "Baustelle(n) im Minus — im Reiter Defizit-Analyse prüfen.":"Șantier(e) de construcții în roșu - verificați în fila de analiză a deficitului.",
  "Baustelle, Kunde, A-Nr …":"Șantier, client, A număr...",
  "Baustelle, Material, Antrag …":"Șantier, material, aplicație...",
  "Baustellen desselben Kunden":"Șantiere ale aceluiași client",
  "Baustellen im Minus":"Șantiere în roșu",
  "Baustellen verteilt":"Șantiere distribuite",
  "Betroffene Baustellen":"Șantiere afectate",
  "Cahier §6 + Bloc 15: Baustelle und Büro werden GETRENNT gerechnet. Büro folgt dem, was der Lohnmanager erfasst und VALIDIERT — nur validierte Stunden zählen. Grundlohn oder Fixgehalt, kein Funktionszusatz, keine Zuschläge.":"Cahier §6 + Bloc 15: Șantier și birou se calculează SEPARAT. Office urmărește ceea ce înregistrează managerul de salarizare și VALIDĂ - contează doar orele validate. Salariul de bază sau salariul fix, fără funcții suplimentare, fără suplimente.",
  "Datum · Baustelle":"Data · Șantier",
  "Die Baustelle selbst bleibt bestehen — nur dieser Tag wird geleert.":"Șantierul în sine rămâne pe loc - doar în această zi va fi golit.",
  "Suchen — Baustelle · A-Nr. · Mitarbeiter · Material · Treffpunkt · Funktion …":"Căutare — Șantier · A-Nr. · Angajați · Material · Punct de întâlnire · Funcție...",
  "Ventilation — Baustelle · Büro · Gesamt (Büro: nur validierte Stunden)":"Ventilație — Șantier · Birou · Total (Birou: numai ore validate)",
  "Ziel-Baustelle":"Șantier țintă",
  "postfach":"cutie poștală"});
// ============================================================
//  SIM5 · X16-LANG (21.10.2026) — LES MOTS QUE LA DECISION UNTERKUNFT ET
//  L EFFICACITE FUHRPARK COMPOSENT ELLES-MEMES.
//
//  Mesures a l ecran du staging entre 13 h 45 et 15 h 35 sous
//  p-rolle-unterkunft et p-rolle-fahrgemeinschaft, 1440 px et 375 px :
//  ABW-X16-LANG-02/-05/-08/-11/-14 (libelles sans AUCUNE entree) et
//  -03/-06/-09/-12/-15 (phrases qui portent un nombre).
//
//  POURQUOI ICI, ET PAS DANS `src/i18n.auto.js`. La regle de la maison
//  (l.3062) envoie dans `i18n.auto.js` « toute chaine d interface », parce
//  que le banc `i18n.coverage` l y exige. Ce banc lit les litteraux
//  `tt("…")` des fichiers .jsx : aucune des clefs ci-dessous n en est un —
//  elles naissent dans `entscheidung.js`, `tankgeld.js` et `effizienz.js`,
//  et arrivent a l ecran par une variable. Le banc ne les demande donc nulle
//  part, et les poser ici leur donne en plus d etre vraies SANS attendre le
//  morceau tardif : `nachtraege()` tourne au chargement et de nouveau apres
//  la fusion. Rien n est ajoute a `i18n.auto.js`, dont les lignes sont
//  citees par les artefacts du LAUF 4.
//
//  LES GABARITS A ACCOLADES. Une phrase qui porte un nombre n est pas une
//  clef : le gabarit est NU, ses marques `{0}`, `{1}`… sont remplies apres
//  la traduction par `ttSatz` (bas de ce fichier). Meme regle que
//  `lib/assistent/formulierung.js` l.19 et `lib/lnw.js` l.155.
//
//  A RELIRE PAR QUI TIENT LA LANGUE (traductions posees sans locuteur) :
//  les tournures turques, polonaises et roumaines des gabarits 19 a 27
//  (ordre du nombre et de son unite) et le mot « offen » du budget, rendu
//  « non fixe » parce que la ligne voisine donne un plafond chiffre.
// ============================================================
Object.assign(I18N.fr,{
  "Entfernung unbekannt":"Distance inconnue",
  "Preis pro Nacht unbekannt":"Prix par nuit inconnu",
  "Fahrt oder Unterkunft unbekannt":"Trajet ou logement inconnu",
  "Unterkunft bereits vorhanden":"Logement déjà existant",
  "keine Panne":"aucune panne",
  "keine Fahrten":"aucun trajet",
  "Entfernung und Dauer unbekannt":"Distance et durée inconnues",
  "Abfahrtsdatum unbekannt":"Date de départ inconnue",
  "kein freier Platz in den eigenen Unterkünften":"aucune place libre dans les logements de la maison",
  "weitere zulässige Fahrtkosten laut Spesenpolitik":"autres frais de trajet admis selon la politique de frais",
  "Budget gesamt: offen":"Budget total : non fixé",
  "{0} Tage − {1} = {2} Nächte":"{0} jours − {1} = {2} nuits",
  "{0} Nächte (Nachtschicht: der Folgetag wird geschlafen)":"{0} nuits (service de nuit : le jour suivant est dormi)",
  "{0} Nächte":"{0} nuits",
  "{0} Tage":"{0} jours",
  "Einsatz läuft seit {0} Tag(en)":"Mission en cours depuis {0} jour(s)",
  "Abfahrt in {0} Tag(en), Vorlauf {1} Tage":"Départ dans {0} jour(s), préavis {1} jours",
  "{0} Tage in Folge":"{0} jours consécutifs",
  "{0} km einfache Fahrt":"{0} km aller simple",
  "{0} km ≥ {1} km (einfache Fahrt)":"{0} km ≥ {1} km (aller simple)",
  "{0} min ≥ {1} min (einfache Fahrt)":"{0} min ≥ {1} min (aller simple)",
  "unter {0} km und unter {1} min":"moins de {0} km et moins de {1} min",
  "nur {0} Tag(e) in Folge, nötig sind {1}":"seulement {0} jour(s) consécutifs, il en faut {1}",
  "Ersparnis {0} € ({1} %)":"Économie {0} € ({1} %)",
  "kaum genutzt ({0} % der Tage)":"peu utilisé ({0} % des jours)",
  "{0} Tage in Folge täglich hin und zurück: von Montag bis Sonntag fahren":"{0} jours consécutifs d'aller-retour quotidien : rouler du lundi au dimanche",
  "{0} Tage in Folge täglich hin und zurück: Ruhe des Mitarbeiters prüfen":"{0} jours consécutifs d'aller-retour quotidien : vérifier le repos du collaborateur"});
Object.assign(I18N.en,{
  "Entfernung unbekannt":"Distance unknown",
  "Preis pro Nacht unbekannt":"Price per night unknown",
  "Fahrt oder Unterkunft unbekannt":"Journey or accommodation unknown",
  "Unterkunft bereits vorhanden":"Accommodation already in place",
  "keine Panne":"no breakdown",
  "keine Fahrten":"no journeys",
  "Entfernung und Dauer unbekannt":"Distance and duration unknown",
  "Abfahrtsdatum unbekannt":"Departure date unknown",
  "kein freier Platz in den eigenen Unterkünften":"no free place in the company's own accommodation",
  "weitere zulässige Fahrtkosten laut Spesenpolitik":"further allowable travel costs under the expenses policy",
  "Budget gesamt: offen":"Total budget: not set",
  "{0} Tage − {1} = {2} Nächte":"{0} days − {1} = {2} nights",
  "{0} Nächte (Nachtschicht: der Folgetag wird geschlafen)":"{0} nights (night shift: the following day is slept)",
  "{0} Nächte":"{0} nights",
  "{0} Tage":"{0} days",
  "Einsatz läuft seit {0} Tag(en)":"Assignment has been running for {0} day(s)",
  "Abfahrt in {0} Tag(en), Vorlauf {1} Tage":"Departure in {0} day(s), lead time {1} days",
  "{0} Tage in Folge":"{0} consecutive days",
  "{0} km einfache Fahrt":"{0} km one way",
  "{0} km ≥ {1} km (einfache Fahrt)":"{0} km ≥ {1} km (one way)",
  "{0} min ≥ {1} min (einfache Fahrt)":"{0} min ≥ {1} min (one way)",
  "unter {0} km und unter {1} min":"under {0} km and under {1} min",
  "nur {0} Tag(e) in Folge, nötig sind {1}":"only {0} consecutive day(s), {1} are required",
  "Ersparnis {0} € ({1} %)":"Saving {0} € ({1} %)",
  "kaum genutzt ({0} % der Tage)":"barely used ({0} % of days)",
  "{0} Tage in Folge täglich hin und zurück: von Montag bis Sonntag fahren":"{0} consecutive days of daily return trips: driving from Monday to Sunday",
  "{0} Tage in Folge täglich hin und zurück: Ruhe des Mitarbeiters prüfen":"{0} consecutive days of daily return trips: check the employee's rest",
  "LEISTUNGSNACHWEISE & RECHNUNG":"WORK RECORDS & INVOICE",
  "KRAFTSTOFF & TANKBELEGE":"FUEL & FUEL RECEIPTS",
  "Genehmigte Kraftstoff-Anfragen dieser Baustelle (aus den Fahrten „mit Auto“) und die zugeordneten Tankbelege.":"Approved fuel requests for this site (from the “by car” journeys) and the fuel receipts assigned to them.",
  "Das vom Einsatzleiter je Tag geplante Material — mit Menge, Status und Standort.":"The equipment planned by operations management for each day — with quantity, status and location."});
Object.assign(I18N.tr,{
  "Entfernung unbekannt":"Mesafe bilinmiyor",
  "Preis pro Nacht unbekannt":"Gecelik fiyat bilinmiyor",
  "Fahrt oder Unterkunft unbekannt":"Yolculuk veya konaklama bilinmiyor",
  "Unterkunft bereits vorhanden":"Konaklama zaten mevcut",
  "keine Panne":"arıza yok",
  "keine Fahrten":"yolculuk yok",
  "Entfernung und Dauer unbekannt":"Mesafe ve süre bilinmiyor",
  "Abfahrtsdatum unbekannt":"Hareket tarihi bilinmiyor",
  "kein freier Platz in den eigenen Unterkünften":"kendi konaklama yerlerimizde boş yer yok",
  "weitere zulässige Fahrtkosten laut Spesenpolitik":"masraf politikasına göre kabul edilen diğer yol giderleri",
  "Budget gesamt: offen":"Toplam bütçe: belirlenmedi",
  "{0} Tage − {1} = {2} Nächte":"{0} gün − {1} = {2} gece",
  "{0} Nächte (Nachtschicht: der Folgetag wird geschlafen)":"{0} gece (gece vardiyası: ertesi gün uyunur)",
  "{0} Nächte":"{0} gece",
  "{0} Tage":"{0} gün",
  "Einsatz läuft seit {0} Tag(en)":"Görev {0} gündür sürüyor",
  "Abfahrt in {0} Tag(en), Vorlauf {1} Tage":"{0} gün içinde hareket, ön süre {1} gün",
  "{0} Tage in Folge":"üst üste {0} gün",
  "{0} km einfache Fahrt":"tek yön {0} km",
  "{0} km ≥ {1} km (einfache Fahrt)":"{0} km ≥ {1} km (tek yön)",
  "{0} min ≥ {1} min (einfache Fahrt)":"{0} dk ≥ {1} dk (tek yön)",
  "unter {0} km und unter {1} min":"{0} km altında ve {1} dk altında",
  "nur {0} Tag(e) in Folge, nötig sind {1}":"yalnızca üst üste {0} gün, {1} gün gerekiyor",
  "Ersparnis {0} € ({1} %)":"Tasarruf {0} € ({1} %)",
  "kaum genutzt ({0} % der Tage)":"az kullanıldı (günlerin {0} %'i)",
  "{0} Tage in Folge täglich hin und zurück: von Montag bis Sonntag fahren":"üst üste {0} gün her gün gidiş-dönüş: pazartesiden pazara kadar yolculuk",
  "{0} Tage in Folge täglich hin und zurück: Ruhe des Mitarbeiters prüfen":"üst üste {0} gün her gün gidiş-dönüş: çalışanın dinlenmesini kontrol edin",
  "LEISTUNGSNACHWEISE & RECHNUNG":"İŞ KAYITLARI & FATURA",
  "KRAFTSTOFF & TANKBELEGE":"YAKIT & YAKIT FİŞLERİ",
  "Genehmigte Kraftstoff-Anfragen dieser Baustelle (aus den Fahrten „mit Auto“) und die zugeordneten Tankbelege.":"Bu şantiye için onaylanmış yakıt talepleri („arabayla” yapılan yolculuklardan) ve bunlara atanmış yakıt fişleri.",
  "Das vom Einsatzleiter je Tag geplante Material — mit Menge, Status und Standort.":"Operasyon yönetiminin her gün için planladığı malzeme — miktar, durum ve konum ile."});
Object.assign(I18N.pl,{
  "Entfernung unbekannt":"Odległość nieznana",
  "Preis pro Nacht unbekannt":"Cena za noc nieznana",
  "Fahrt oder Unterkunft unbekannt":"Przejazd lub zakwaterowanie nieznane",
  "Unterkunft bereits vorhanden":"Zakwaterowanie już istnieje",
  "keine Panne":"brak awarii",
  "keine Fahrten":"brak przejazdów",
  "Entfernung und Dauer unbekannt":"Odległość i czas nieznane",
  "Abfahrtsdatum unbekannt":"Data wyjazdu nieznana",
  "kein freier Platz in den eigenen Unterkünften":"brak wolnego miejsca we własnych kwaterach",
  "weitere zulässige Fahrtkosten laut Spesenpolitik":"inne dopuszczalne koszty przejazdu zgodnie z polityką kosztów",
  "Budget gesamt: offen":"Budżet całkowity: nieustalony",
  "{0} Tage − {1} = {2} Nächte":"{0} dni − {1} = {2} nocy",
  "{0} Nächte (Nachtschicht: der Folgetag wird geschlafen)":"{0} nocy (zmiana nocna: następnego dnia się śpi)",
  "{0} Nächte":"{0} nocy",
  "{0} Tage":"{0} dni",
  "Einsatz läuft seit {0} Tag(en)":"Misja trwa od {0} dni",
  "Abfahrt in {0} Tag(en), Vorlauf {1} Tage":"Wyjazd za {0} dni, wyprzedzenie {1} dni",
  "{0} Tage in Folge":"{0} dni z rzędu",
  "{0} km einfache Fahrt":"{0} km w jedną stronę",
  "{0} km ≥ {1} km (einfache Fahrt)":"{0} km ≥ {1} km (w jedną stronę)",
  "{0} min ≥ {1} min (einfache Fahrt)":"{0} min ≥ {1} min (w jedną stronę)",
  "unter {0} km und unter {1} min":"poniżej {0} km i poniżej {1} min",
  "nur {0} Tag(e) in Folge, nötig sind {1}":"tylko {0} dni z rzędu, potrzeba {1}",
  "Ersparnis {0} € ({1} %)":"Oszczędność {0} € ({1} %)",
  "kaum genutzt ({0} % der Tage)":"ledwo używany ({0} % dni)",
  "{0} Tage in Folge täglich hin und zurück: von Montag bis Sonntag fahren":"{0} dni z rzędu codziennie tam i z powrotem: jazda od poniedziałku do niedzieli",
  "{0} Tage in Folge täglich hin und zurück: Ruhe des Mitarbeiters prüfen":"{0} dni z rzędu codziennie tam i z powrotem: sprawdzić odpoczynek pracownika",
  "LEISTUNGSNACHWEISE & RECHNUNG":"KARTY PRACY I FAKTURA",
  "KRAFTSTOFF & TANKBELEGE":"PALIWO I RACHUNKI ZA PALIWO",
  "Genehmigte Kraftstoff-Anfragen dieser Baustelle (aus den Fahrten „mit Auto“) und die zugeordneten Tankbelege.":"Zatwierdzone zamówienia na paliwo dla tej budowy (z przejazdów „samochodem”) oraz przypisane rachunki za paliwo.",
  "Das vom Einsatzleiter je Tag geplante Material — mit Menge, Status und Standort.":"Sprzęt zaplanowany przez kierownictwo operacyjne na każdy dzień — z ilością, stanem i lokalizacją."});
Object.assign(I18N.ro,{
  "Entfernung unbekannt":"Distanță necunoscută",
  "Preis pro Nacht unbekannt":"Preț pe noapte necunoscut",
  "Fahrt oder Unterkunft unbekannt":"Deplasare sau cazare necunoscută",
  "Unterkunft bereits vorhanden":"Cazare deja existentă",
  "keine Panne":"nicio pană",
  "keine Fahrten":"nicio deplasare",
  "Entfernung und Dauer unbekannt":"Distanța și durata necunoscute",
  "Abfahrtsdatum unbekannt":"Data plecării necunoscută",
  "kein freier Platz in den eigenen Unterkünften":"niciun loc liber în cazările proprii",
  "weitere zulässige Fahrtkosten laut Spesenpolitik":"alte cheltuieli de deplasare admise conform politicii de cheltuieli",
  "Budget gesamt: offen":"Buget total: nestabilit",
  "{0} Tage − {1} = {2} Nächte":"{0} zile − {1} = {2} nopți",
  "{0} Nächte (Nachtschicht: der Folgetag wird geschlafen)":"{0} nopți (tură de noapte: ziua următoare se doarme)",
  "{0} Nächte":"{0} nopți",
  "{0} Tage":"{0} zile",
  "Einsatz läuft seit {0} Tag(en)":"Misiunea este în curs de {0} zi(le)",
  "Abfahrt in {0} Tag(en), Vorlauf {1} Tage":"Plecare în {0} zi(le), termen de anticipare {1} zile",
  "{0} Tage in Folge":"{0} zile consecutive",
  "{0} km einfache Fahrt":"{0} km dus",
  "{0} km ≥ {1} km (einfache Fahrt)":"{0} km ≥ {1} km (dus)",
  "{0} min ≥ {1} min (einfache Fahrt)":"{0} min ≥ {1} min (dus)",
  "unter {0} km und unter {1} min":"sub {0} km și sub {1} min",
  "nur {0} Tag(e) in Folge, nötig sind {1}":"doar {0} zi(le) consecutive, sunt necesare {1}",
  "Ersparnis {0} € ({1} %)":"Economie {0} € ({1} %)",
  "kaum genutzt ({0} % der Tage)":"aproape nefolosit ({0} % din zile)",
  "{0} Tage in Folge täglich hin und zurück: von Montag bis Sonntag fahren":"{0} zile consecutive dus-întors zilnic: deplasare de luni până duminică",
  "{0} Tage in Folge täglich hin und zurück: Ruhe des Mitarbeiters prüfen":"{0} zile consecutive dus-întors zilnic: verificați odihna angajatului",
  "LEISTUNGSNACHWEISE & RECHNUNG":"FOI DE LUCRU ȘI FACTURĂ",
  "KRAFTSTOFF & TANKBELEGE":"COMBUSTIBIL ȘI BONURI DE COMBUSTIBIL",
  "Genehmigte Kraftstoff-Anfragen dieser Baustelle (aus den Fahrten „mit Auto“) und die zugeordneten Tankbelege.":"Cererile de combustibil aprobate pentru acest șantier (din deplasările „cu mașina”) și bonurile de combustibil atribuite.",
  "Das vom Einsatzleiter je Tag geplante Material — mit Menge, Status und Standort.":"Materialele planificate de conducerea operațiunilor pentru fiecare zi — cu cantitate, stare și locație."});

// ============================================================
//  SIM5 · X16-LANG — LES DEUX MOTS DU CENTRE ET DE LA DOCUMENTATION
//  (ligne O4, 21.10.2026). Mesure d'origine : `ist/formes-X16.json` sur
//  `origin/sim5/mesure-s5`, niveau BROWSER_STAGING, ecrans `datencenter` et
//  `dokumentation`, cause relevee `litteral_de_src_absent_du_dictionnaire`
//  (ABW-X16-LANG-02/-05/-08/-11/-14).
//
//  ① « Anhang Anfrage » — le nom que le CENTRE pose lui-meme quand la
//     Kraftstoff-Anfrage n'apporte aucun nom de fichier
//     (`modules/datencenter/logic.js`, `AUTO_NAME.anfrage`). Ce n'est pas le
//     nom d'un fichier : c'est un mot de la maison, et il se traduit. Le nom
//     que l'utilisateur a donne a SON fichier, lui, ne se traduit jamais —
//     c'est pourquoi l'ecran ne passe au traducteur que ce que `istAutoName`
//     reconnait.
//  ② Le sous-titre de l'ecran Dokumentation, que `Sec` passe deja a `tt` :
//     l'appel etait la, l'entree manquait.
//
//  POSEES ICI, PAS DANS `src/i18n.auto.js` : le banc `i18n.coverage` lit les
//  litteraux `tt("…")` des fichiers .jsx ; ① naît dans `logic.js` et arrive a
//  l'ecran par une variable, et les lignes de `i18n.auto.js` sont citees par
//  les artefacts du LAUF 4. `nachtraege()` tourne au chargement ET apres la
//  fusion tardive : les six langues sont justes des maintenant.
//
//  A RELIRE PAR QUI TIENT LA LANGUE (posees sans locuteur) : le turc, le
//  polonais et le roumain des deux entrees. Elles sont listees comme
//  DOUTEUSES dans `fix/ABW-X16-LANG-02.md` de la ligne O4.
// ============================================================
const O4_DOK_SUB = "Alles, was in diesem Zeitraum getan wurde: das Buch der Abteilung — geplant und geschehen, Abweichungen mit Grund, offene Posten, Belege.";
Object.assign(I18N.fr,{
  "Anhang Anfrage":"Pièce jointe à la demande",
  [O4_DOK_SUB]:"Tout ce qui a été fait durant cette période : le livre du service — planifié et réalisé, écarts avec leur motif, postes ouverts, justificatifs."});
Object.assign(I18N.en,{
  "Anhang Anfrage":"Request attachment",
  [O4_DOK_SUB]:"Everything done in this period: the department's book — planned and actual, deviations with their reason, open items, receipts."});
Object.assign(I18N.tr,{
  "Anhang Anfrage":"Talep eki",
  [O4_DOK_SUB]:"Bu dönemde yapılan her şey: bölümün defteri — planlanan ve gerçekleşen, gerekçesiyle sapmalar, açık kalemler, belgeler."});
Object.assign(I18N.pl,{
  "Anhang Anfrage":"Załącznik do wniosku",
  [O4_DOK_SUB]:"Wszystko, co zrobiono w tym okresie: księga działu — zaplanowane i wykonane, odchylenia wraz z przyczyną, pozycje otwarte, dokumenty."});
Object.assign(I18N.ro,{
  "Anhang Anfrage":"Atașament la cerere",
  [O4_DOK_SUB]:"Tot ce s-a făcut în această perioadă: registrul departamentului — planificat și realizat, abateri cu motiv, poziții deschise, documente justificative."});
// ============================================================
//  SIM5 · ABW-X16-LANG-01/04/07/10/13 (O1, 22.10.2026) — LES TROIS
//  PHRASES DU FIL QUI PORTENT UN THEME.
//
//  Mesure a l ecran du staging le 21.10 : « Allgemein » et « Problem »
//  restaient allemands sur l ecran `msgs`, dans les cinq langues et aux
//  deux largeurs. Le correctif passe les peintures de `TOPICS` par `tt` ;
//  trois de ces endroits sont des PHRASES ENTIERES dans lesquelles le
//  theme est glisse — les deux invites de saisie et le message de
//  confirmation du salarie — et ce sont leurs clefs qui vivent ici.
//
//  LES CLEFS NAISSENT DANS `modules/schale/mitteilung-themen.js`, un .js,
//  et arrivent a l ecran par une variable : ce ne sont pas des litteraux
//  `tt("…")` d un .jsx, donc `i18n.coverage` ne les demande pas dans
//  `i18n.auto.js`, dont les lignes sont citees par les artefacts du
//  LAUF 4. Meme raison que le bloc X16 ci-dessus.
//
//  LE MARQUEUR `{thema}` RESTE DANS LA CLEF : six themes feraient dix-huit
//  phrases pour trois. Le theme, lui-meme traduit, se pose APRES la
//  traduction de la phrase (`themenSatz`).
//
//  A RELIRE PAR QUI TIENT LA LANGUE : les tournures turque, polonaise et
//  roumaine sont posees sans locuteur. Le doute est ecrit, pas cache.
// ============================================================
Object.assign(I18N.fr,{
  "Mitteilung ({thema}) an den Mitarbeiter …":"Message ({thema}) au collaborateur …",
  "Mitteilung ({thema}) an die Disposition …":"Message ({thema}) à l'exploitation …",
  "Gesendet ({thema}) — die zuständige Stelle sieht es sofort":"Envoyé ({thema}) — le service concerné le voit immédiatement"});
Object.assign(I18N.en,{
  "Mitteilung ({thema}) an den Mitarbeiter …":"Message ({thema}) to the employee …",
  "Mitteilung ({thema}) an die Disposition …":"Message ({thema}) to dispatch …",
  "Gesendet ({thema}) — die zuständige Stelle sieht es sofort":"Sent ({thema}) — the team in charge sees it right away"});
Object.assign(I18N.tr,{
  "Mitteilung ({thema}) an den Mitarbeiter …":"Çalışana mesaj ({thema}) …",
  "Mitteilung ({thema}) an die Disposition …":"Sevkiyata mesaj ({thema}) …",
  "Gesendet ({thema}) — die zuständige Stelle sieht es sofort":"Gönderildi ({thema}) — ilgili birim bunu hemen görüyor"});
Object.assign(I18N.pl,{
  "Mitteilung ({thema}) an den Mitarbeiter …":"Wiadomość ({thema}) do pracownika …",
  "Mitteilung ({thema}) an die Disposition …":"Wiadomość ({thema}) do dyspozycji …",
  "Gesendet ({thema}) — die zuständige Stelle sieht es sofort":"Wysłano ({thema}) — właściwy dział widzi to natychmiast"});
Object.assign(I18N.ro,{
  "Mitteilung ({thema}) an den Mitarbeiter …":"Mesaj ({thema}) către angajat …",
  "Mitteilung ({thema}) an die Disposition …":"Mesaj ({thema}) către dispecerat …",
  "Gesendet ({thema}) — die zuständige Stelle sieht es sofort":"Trimis ({thema}) — departamentul responsabil îl vede imediat"});
// ============================================================
//  SIM5 · ABW-X16-LANG-02/05/08/11/14 et -03/06/09/12/15, part O1
//  (22.10.2026) — LES TITRES DE LA BILANZ ET DU MOIS.
//
//  Mesure a l ecran du staging le 21.10 : sur `bilanz` et `monat`, les
//  titres de section restaient ALLEMANDS en turc, en polonais et en
//  roumain. Le francais et l anglais les avaient. La cause n est PAS dans
//  le code de l ecran — `Sec` (legacy/App.jsx) passe deja son titre et son
//  sous-titre au traducteur : ce sont les ENTREES qui manquaient, et une
//  clef absente se rend telle quelle.
//
//  ⚠ LA LISTE DE LA MESURE EST UN MINORANT. L ecart turc compte
//  `nb_total: 22` et n en montre que quinze. Les huit titres de la bilanz
//  sont donc poses ENSEMBLE, comme la famille qu ils sont, et non un par
//  un au gre de ce que la troncature a laisse voir.
//
//  LES DEUX GABARITS A MARQUE ne portent pas leur nombre dans la clef :
//  « MITARBEITER (5) … » et « MITARBEITER (12) … » sont la MEME phrase.
//  `ttSatz` masque le nombre, cherche le gabarit nu, et le remet apres la
//  traduction — meme loi que le bloc X16 ci-dessus.
//
//  ⚠ CE QUI N EST PAS ICI, ET POURQUOI : « BUEP » et « HELFER » sont des
//  CODES de fonction (lib/funktionen.js : « 200 HELFER », « 325 BUEP »),
//  pas des libelles ; le masque du releve a transforme leur code en « # »
//  et les a fait passer pour des phrases a nombre. Les traduire casserait
//  l empreinte des fonctions, ce que cette maison a deja paye (clause 553).
//  Et « TEAM » en anglais, « Showroom » en francais et en anglais, « STATUS »
//  en anglais n ont pas d entree parce qu ils n en ont pas besoin : le mot
//  allemand EST le mot de la langue.
//
//  A RELIRE PAR QUI TIENT LA LANGUE : turc, polonais et roumain poses sans
//  locuteur. Le doute est ecrit, pas cache.
// ============================================================
Object.assign(I18N.fr,{
  "MITARBEITER ({0}) — STUNDEN & VERDIENST":"COLLABORATEURS ({0}) — HEURES & GAIN",
  "Name = Spalte \"Abgerechnet als\" — leer bedeutet: wie gemeldet. Nur die Doppelschicht-Tabelle ({0}) läuft über \"Gemeldet als\".":"Nom = colonne « Facturé comme » — vide signifie : comme déclaré. Seul le tableau des doubles vacations ({0}) suit « Déclaré comme »."});
Object.assign(I18N.en,{
  "MITARBEITER ({0}) — STUNDEN & VERDIENST":"EMPLOYEES ({0}) — HOURS & EARNINGS",
  "Name = Spalte \"Abgerechnet als\" — leer bedeutet: wie gemeldet. Nur die Doppelschicht-Tabelle ({0}) läuft über \"Gemeldet als\".":"Name = “Billed as” column — empty means: as reported. Only the double-shift table ({0}) follows “Reported as”."});
Object.assign(I18N.tr,{
  "WOCHENÜBERSICHT":"HAFTAYA BAKIŞ",
  "STUNDEN PRO FUNKTION":"FONKSİYON BAŞINA SAAT",
  "MITARBEITER DER WOCHE (ABGERECHNET ALS)":"HAFTANIN ÇALIŞANLARI (FATURALANDIĞI GİBİ)",
  "ALLE EINSÄTZE PRO TAG (ABGERECHNET ALS)":"GÜN BAŞINA TÜM GÖREVLER (FATURALANDIĞI GİBİ)",
  "MATERIAL IM EINSATZ":"KULLANIMDAKİ MALZEME",
  "OHNE LEISTUNGSNACHWEIS (LN)":"HİZMET BELGESİ OLMADAN (LN)",
  "OHNE RECHNUNGSFREIGABE (RE)":"FATURA ONAYI OLMADAN (RE)",
  "DOPPELSCHICHTEN (GEMELDET ALS)":"ÇİFT VARDİYALAR (BİLDİRİLDİĞİ GİBİ)",
  "Baustellen-Tage":"Şantiye günleri",
  "Doppel (Gemeldet)":"Çift (bildirilen)",
  "FUNKTIONEN":"FONKSİYONLAR",
  "TOP BAUSTELLEN":"ÖNE ÇIKAN ŞANTİYELER",
  "STATUS":"DURUM",
  "MITARBEITER ({0}) — STUNDEN & VERDIENST":"ÇALIŞANLAR ({0}) — SAATLER VE KAZANÇ",
  "Name = Spalte \"Abgerechnet als\" — leer bedeutet: wie gemeldet. Nur die Doppelschicht-Tabelle ({0}) läuft über \"Gemeldet als\".":"Ad = „Faturalandığı gibi“ sütunu — boş olması: bildirildiği gibi demektir. Yalnızca çift vardiya tablosu ({0}) „Bildirildiği gibi“ üzerinden işler."});
Object.assign(I18N.pl,{
  "WOCHENÜBERSICHT":"PRZEGLĄD TYGODNIA",
  "STUNDEN PRO FUNKTION":"GODZINY WEDŁUG FUNKCJI",
  "MITARBEITER DER WOCHE (ABGERECHNET ALS)":"PRACOWNICY TYGODNIA (ROZLICZENI JAKO)",
  "ALLE EINSÄTZE PRO TAG (ABGERECHNET ALS)":"WSZYSTKIE ZLECENIA NA DZIEŃ (ROZLICZONE JAKO)",
  "MATERIAL IM EINSATZ":"SPRZĘT W UŻYCIU",
  "OHNE LEISTUNGSNACHWEIS (LN)":"BEZ POTWIERDZENIA PRACY (LN)",
  "OHNE RECHNUNGSFREIGABE (RE)":"BEZ ZATWIERDZENIA FAKTURY (RE)",
  "DOPPELSCHICHTEN (GEMELDET ALS)":"PODWÓJNE ZMIANY (ZGŁOSZONE JAKO)",
  "Baustellen-Tage":"Dni na budowie",
  "Doppel (Gemeldet)":"Podwójne (zgłoszone)",
  "FUNKTIONEN":"FUNKCJE",
  "TOP BAUSTELLEN":"NAJWAŻNIEJSZE BUDOWY",
  "STATUS":"STAN",
  "MITARBEITER ({0}) — STUNDEN & VERDIENST":"PRACOWNICY ({0}) — GODZINY I ZAROBEK",
  "Name = Spalte \"Abgerechnet als\" — leer bedeutet: wie gemeldet. Nur die Doppelschicht-Tabelle ({0}) läuft über \"Gemeldet als\".":"Nazwisko = kolumna „Rozliczony jako“ — puste oznacza: tak jak zgłoszono. Tylko tabela podwójnych zmian ({0}) korzysta z „Zgłoszony jako“."});
Object.assign(I18N.ro,{
  "WOCHENÜBERSICHT":"PRIVIRE DE ANSAMBLU PE SĂPTĂMÂNĂ",
  "STUNDEN PRO FUNKTION":"ORE PE FUNCȚIE",
  "MITARBEITER DER WOCHE (ABGERECHNET ALS)":"ANGAJAȚII SĂPTĂMÂNII (DECONTAȚI CA)",
  "ALLE EINSÄTZE PRO TAG (ABGERECHNET ALS)":"TOATE MISIUNILE PE ZI (DECONTATE CA)",
  "MATERIAL IM EINSATZ":"MATERIALE ÎN UTILIZARE",
  "OHNE LEISTUNGSNACHWEIS (LN)":"FĂRĂ FOAIE DE LUCRU (LN)",
  "OHNE RECHNUNGSFREIGABE (RE)":"FĂRĂ APROBARE DE FACTURĂ (RE)",
  "DOPPELSCHICHTEN (GEMELDET ALS)":"SCHIMBURI DUBLE (RAPORTATE CA)",
  "Baustellen-Tage":"Zile pe șantier",
  "Doppel (Gemeldet)":"Duble (raportate)",
  "FUNKTIONEN":"FUNCȚII",
  "TOP BAUSTELLEN":"PRINCIPALELE ȘANTIERE",
  "STATUS":"STARE",
  "MITARBEITER ({0}) — STUNDEN & VERDIENST":"ANGAJAȚI ({0}) — ORE ȘI CÂȘTIG",
  "Name = Spalte \"Abgerechnet als\" — leer bedeutet: wie gemeldet. Nur die Doppelschicht-Tabelle ({0}) läuft über \"Gemeldet als\".":"Nume = coloana „Decontat ca“ — gol înseamnă: așa cum a fost raportat. Doar tabelul schimburilor duble ({0}) folosește „Raportat ca“."});

// ------------------------------------------------------------
//  SIM5 · ABW-FUHRPARK-02 (22.10.2026, O6) — LE MOTIF DU FOND QUI REFUSE DE
//  JETER UNE SAISIE. Le volet Uebernahme/Rueckgabe d un vehicule
//  (FahrzeugProtokollSheet) ne se ferme plus par son fond tant qu il porte un
//  remplissage : il ecrit cette phrase dans `.fp-form-fehler`, la ou l on a
//  saisi (doctrine n°83), et « Abbrechen » reste la sortie nommee — rien
//  n attend un OK.
//
//  POSE EN FIN DE `nachtraege()`, apres les clefs d autrui et bien apres la
//  derniere ligne que les artefacts du LAUF 4 citent dans ce fichier
//  (`src/i18n.js:2869`) : aucune citation ne se decale.
//
//  LES CINQ TRADUCTIONS SONT ASSEMBLEES AVEC DES MORCEAUX QUE LE DICTIONNAIRE
//  REND DEJA, jamais inventees : « Protokoll » vient de « Das Protokoll bleibt
//  stehen, als widerrufen markiert… », « deine Eingabe bleibt stehen » de
//  « Der Speicher hat noch nicht geantwortet… », « Abbrechen » de sa propre
//  entree. Seule la tournure « pour sortir, appuie sur » est neuve ; elle est
//  NOMMEE comme relisible par un locuteur dans fix/ABW-FUHRPARK-02.md.
// ------------------------------------------------------------
const L06_FOND_OFFEN = "Das Protokoll ist noch nicht unterschrieben — deine Eingabe bleibt stehen. Zum Verlassen „Abbrechen“ drücken.";
Object.assign(I18N.fr,{[L06_FOND_OFFEN]:"Le procès-verbal n'est pas encore signé — ta saisie reste à l'écran. Pour sortir, appuie sur « Annuler »."});
Object.assign(I18N.en,{[L06_FOND_OFFEN]:"The protocol is not signed yet — your entry stays on screen. To leave, press “Cancel”."});
Object.assign(I18N.tr,{[L06_FOND_OFFEN]:"Tutanak henüz imzalanmadı — girdiğin veriler ekranda kalıyor. Çıkmak için „İptal“ düğmesine bas."});
Object.assign(I18N.pl,{[L06_FOND_OFFEN]:"Protokół nie jest jeszcze podpisany — twój wpis pozostaje na ekranie. Aby wyjść, naciśnij „Anuluj”."});
Object.assign(I18N.ro,{[L06_FOND_OFFEN]:"Procesul-verbal nu este încă semnat — ce ai introdus rămâne pe ecran. Pentru a ieși, apasă „Anulează”."});
// ------------------------------------------------------------
//  SIM5 · CHANTIER ISTZEITEN (22.10.2026, ordre de Wilfrid 15 h 05) — LE
//  PLANCHER DE PAIE DE 8 H ET SES SONDERFAELLE. Les clefs des portes .js
//  (sonderfall.js : la cloche au Mitarbeiter) et des lignes d ecran de la
//  paie. Posees en fin de `nachtraege()`, apres les clefs d autrui : aucune
//  citation du LAUF 4 ne se decale.
// ------------------------------------------------------------
Object.assign(I18N.fr,{
  "Sonderfall Lohn":"Cas particulier (paie)",
  "Tag ohne 8-Stunden-Aufstockung (Sonderfall)":"journée sans complément à 8 h (cas particulier)",
  "Mindestvergütung 8 h (Aufstockung)":"Rémunération minimale 8 h (complément)",
  "Sonderfall":"Cas particulier",
});
Object.assign(I18N.en,{
  "Sonderfall Lohn":"Special case (payroll)",
  "Tag ohne 8-Stunden-Aufstockung (Sonderfall)":"day without top-up to 8 h (special case)",
  "Mindestvergütung 8 h (Aufstockung)":"Minimum pay 8 h (top-up)",
  "Sonderfall":"Special case",
});
Object.assign(I18N.tr,{
  "Sonderfall Lohn":"Özel durum (maaş)",
  "Tag ohne 8-Stunden-Aufstockung (Sonderfall)":"8 saate tamamlama olmayan gün (özel durum)",
  "Mindestvergütung 8 h (Aufstockung)":"Asgari ücret 8 saat (tamamlama)",
  "Sonderfall":"Özel durum",
});
Object.assign(I18N.pl,{
  "Sonderfall Lohn":"Przypadek szczególny (płace)",
  "Tag ohne 8-Stunden-Aufstockung (Sonderfall)":"dzień bez uzupełnienia do 8 h (przypadek szczególny)",
  "Mindestvergütung 8 h (Aufstockung)":"Wynagrodzenie minimalne 8 h (uzupełnienie)",
  "Sonderfall":"Przypadek szczególny",
});
Object.assign(I18N.ro,{
  "Sonderfall Lohn":"Caz special (salarizare)",
  "Tag ohne 8-Stunden-Aufstockung (Sonderfall)":"zi fără completare la 8 h (caz special)",
  "Mindestvergütung 8 h (Aufstockung)":"Remunerație minimă 8 h (completare)",
  "Sonderfall":"Caz special",
});
// ------------------------------------------------------------
//  SIM5 · ABW-FUHRPARK-02, LA FAMILLE (22.10.2026, O6) — LE MEME MOTIF, POUR
//  UN VOLET QUI N EST PAS UN PROTOCOLE. Les volets du Datencenter qui portent
//  une saisie (DokumentPruefDialog : Stand + Notiz ; DatencenterView
//  « bearbeiten » : Name + Kategorie) ne se vident plus par leur fond : ils
//  ecrivent ce motif la ou l on a saisi (`.dz-form-fehler`), et « Abbrechen »
//  reste la sortie nommee. Rien n attend un OK.
//
//  POURQUOI UNE SECONDE CLEF ET PAS CELLE DU PROTOCOLE : la premiere nomme un
//  PROTOCOLE PAS ENCORE SIGNE, ce qu un dialogue de document n est pas. Une
//  clef qui mentirait sur l objet serait pire qu une clef de plus.
//
//  MEMES MORCEAUX EMPRUNTES AU DICTIONNAIRE, meme methode que la clef du
//  protocole : « Nicht gespeichert » a sa propre entree dans i18n.auto.js
//  (Non enregistre / Not saved / Kaydedilmedi / Niezapisane / Nesalvat),
//  « deine Eingabe bleibt stehen » vient de « Der Speicher hat noch nicht
//  geantwortet… », « Abbrechen » de sa propre entree. Seule la tournure
//  « pour sortir, appuie sur » est neuve, et c est LA MEME que celle de la
//  clef du protocole : une seule tournure a relire, pas deux.
// ------------------------------------------------------------
const L06_FOND_OFFEN_DZ = "Nicht gespeichert — deine Eingabe bleibt stehen. Zum Verlassen „Abbrechen“ drücken.";
Object.assign(I18N.fr,{[L06_FOND_OFFEN_DZ]:"Non enregistré — ta saisie reste à l'écran. Pour sortir, appuie sur « Annuler »."});
Object.assign(I18N.en,{[L06_FOND_OFFEN_DZ]:"Not saved — your entry stays on screen. To leave, press “Cancel”."});
Object.assign(I18N.tr,{[L06_FOND_OFFEN_DZ]:"Kaydedilmedi — girdiğin veriler ekranda kalıyor. Çıkmak için „İptal“ düğmesine bas."});
Object.assign(I18N.pl,{[L06_FOND_OFFEN_DZ]:"Niezapisane — twój wpis pozostaje na ekranie. Aby wyjść, naciśnij „Anuluj”."});
Object.assign(I18N.ro,{[L06_FOND_OFFEN_DZ]:"Nesalvat — ce ai introdus rămâne pe ecran. Pentru a ieși, apasă „Anulează”."});
}

// Les corrections curées s'appliquent TOUT DE SUITE : un poste allemand ne
// chargera jamais le tableau auto, et il doit quand même lire un écran juste.
nachtraege();

let autoEingemischt = false;
let autoLaufend = null;

/** Le tableau auto est-il déjà entré ? (lecture, pour un banc ou une sonde) */
export function uebersetzungenDa(){ return autoEingemischt; }

/**
 * Fusionne le tableau auto, puis rejoue le bloc curé — dans cet ordre, qui
 * est celui d'avant le 13.09. Idempotent : un second appel ne fait rien.
 * Exposé parce que les bancs, eux, le veulent tout de suite et en clair.
 */
export function uebersetzungenEinmischen(auto){
  if (autoEingemischt || !auto) return false;
  // Le tableau est retenu à l'échelle du REALM, pas seulement de ce module.
  // Un module peut être instancié DEUX FOIS dans la même page : le HMR le
  // refait à chaque sauvegarde en développement, et `vi.resetModules()` le
  // refait dans les bancs. Avec l'import statique d'avant, la fusion se
  // rejouait alors toute seule et personne n'avait à y penser ; sans ce
  // relais, l'instance neuve naîtrait vide et l'écran repasserait en
  // allemand sans un mot. Deux bancs l'ont dit dès le premier essai.
  try { if (typeof globalThis !== "undefined") globalThis.__josanUebersetzungen = auto; }
  catch { /* realm verrouillé : tant pis, la fusion reste locale */ }
  for (const lang of ["fr","en","tr","pl","ro"]) Object.assign(I18N[lang], auto[lang] || {});
  nachtraege();
  autoEingemischt = true;
  // Le premier rendu a pu avoir lieu sans ces chaînes — le dossier d'un
  // salarié dit « pl » alors que l'appareil démarrait en allemand. Rien ne
  // redemanderait à React de redessiner : on le lui dit.
  try { if (typeof window !== "undefined") window.dispatchEvent(new Event("josan:sprache-bereit")); }
  catch { /* hors DOM : un banc n'a rien à redessiner */ }
  return true;
}

/**
 * Demande les traductions de cette langue. Rend une promesse :
 *   · « de » ou langue absente → rien à charger, la clé EST le texte ;
 *   · déjà chargé → immédiat ;
 *   · sinon → le morceau part maintenant, une seule fois pour toutes.
 * Un échec réseau ne jette pas : l'écran reste en allemand, ce qui est
 * lisible, au lieu de ne pas s'afficher du tout.
 */
// Une instance NEUVE de ce module, dans un realm qui porte déjà le tableau,
// le reprend tout de suite et sans réseau : c'est le pendant du relais
// ci-dessus, et c'est ce qui rend la propriété vraie pour les bancs qui
// n'existent pas encore autant que pour le HMR.
try {
  if (typeof globalThis !== "undefined" && globalThis.__josanUebersetzungen) {
    uebersetzungenEinmischen(globalThis.__josanUebersetzungen);
  }
} catch { /* rien à reprendre */ }

export function uebersetzungenLaden(lang){
  if (autoEingemischt) return Promise.resolve(true);
  if (!lang || lang === "de") return Promise.resolve(false);
  if (!autoLaufend) {
    autoLaufend = import("./i18n.auto.js")
      .then((m) => uebersetzungenEinmischen(m && m.default))
      // BUGS-947 · S010-5 — UN ECHEC NE SE REDEMANDAIT JAMAIS. Le `.catch`
      // transformait `autoLaufend` en une promesse qui tient `false` POUR
      // TOUJOURS : la garde `if (!autoLaufend)` voyait une promesse, donc le
      // morceau ne repartait plus. Un reseau coupe une seconde au demarrage —
      // le cas normal sur un chantier — laissait l ecran en allemand jusqu au
      // prochain rechargement complet de la page, pour un Polonais comme pour
      // un Roumain. Le verrou revient donc a `null` : le prochain appel
      // (`setActiveLang`, ou simplement le retour du reseau) redemande.
      .catch(() => { autoLaufend = null; return false; });
  }
  return autoLaufend;
}


// n°273 — les deux phrases neuves de la trace de Zuordnung (Statistik) vivent
// dans `i18n.auto.js`, PAS ici : le banc `i18n.coverage` exige que toute chaîne
// d'interface y figure, et il a raison. Même règle que le bloc curé du n°168.

const LOCALES={de:"de-DE",fr:"fr-FR",en:"en-GB",tr:"tr-TR",pl:"pl-PL",ro:"ro-RO"};
function activeLocale(){return LOCALES[LANG]||LOCALES.de;}

// BUGS-947 · S010-6 — LE PLI VIVAIT DANS UNE SEULE DES DEUX PORTES.
// `tt` (la langue active) savait couper une chaine composee ; `ttFor` (une
// langue NOMMEE) ne cherchait que la clef exacte. Or `ttFor` est ce que le
// code de production appelle quand il ecrit pour QUELQU UN D AUTRE que le
// lecteur courant — planNachricht, le Leistungsnachweis (ln), l assistent,
// qui ecrivent dans la langue du salarie. « Unbekannte Rolle: controlling »
// sortait donc en allemand sur un document polonais alors que
// « Unbekannte Rolle » est au dictionnaire : exactement le defaut que le pli
// du 03.09 a repare, et seulement du cote de `tt`. Le corps est desormais
// UNIQUE et les deux portes l appellent — « un garde arme sur UNE porte
// n est pas arme sur LES portes » (n°340). Rien du pli n a ete reecrit :
// ses lignes sont deplacees mot pour mot.
function ausWoerterbuch(d,str){
  const s0=String(str);
  if(d[s0]!=null)return d[s0];
  // BUGS-947 · L16 #46 — LA COUPE SE FAISAIT SUR LA PREMIERE PARENTHESE.
  // La regex etait PARESSEUSE : `/^(.*?)(\s*[(（].+[)）])$/`. Pour
  // « Datei (optional) (2) », `m[1]` valait donc « Datei » — et
  // « Datei (optional) », qui EST au dictionnaire, n etait jamais essayee.
  // L ecran rendait « fichier (optional) (2) », a moitie traduit, sur un
  // libelle de piece jointe.
  //
  // On essaie desormais chaque parenthese ouvrante, de la PLUS A DROITE vers
  // la plus a gauche : la clef la plus longue gagne, et le dernier essai est
  // exactement l ancien comportement (la parenthese la plus a gauche), donc
  // rien de ce qui marchait ne se perd. Le suffixe est repris du texte
  // d origine, espaces compris : « TITEL (3) » garde son espace.
  //
  // `hasOwnProperty` et non `d[x]!=null` : cette boucle essaie beaucoup plus
  // de clefs que l ancienne ligne, et « constructor » ou « toString » tombent
  // sinon sur l heritage d Object et rendraient une fonction pour un libelle.
  if(/[)）]\s*$/.test(s0)){
    for(let i=s0.length-2;i>0;i--){
      if(s0[i]!=="("&&s0[i]!=="（")continue;
      const kopf=s0.slice(0,i).replace(/\s+$/,"");
      if(!kopf)continue;
      if(Object.prototype.hasOwnProperty.call(d,kopf)&&d[kopf]!=null)return d[kopf]+s0.slice(kopf.length);
    }
  }
  // 03.09.2026 (17 h 30) — le pli apprend « : ». Mesure des axes (R06, R05) :
  // « Unbekannte Rolle: controlling » sortait en allemand alors que
  // « Unbekannte Rolle » est au dictionnaire — la valeur suit le deux-points.
  // La clef ENTIERE est cherchee d abord (l.2718) : une clef qui porte
  // elle-meme « : » (« Kraftstoff: je Tag ») n est jamais coupee.
  for(const sep of [" · "," — "," – ",": "]){                // "TITEL · ZUSATZ", "TITEL: WERT"
    const i=s0.indexOf(sep);
    if(i>0){const a=s0.slice(0,i),b=s0.slice(i+sep.length);
      if(d[a]!=null)return d[a]+sep+(d[b]!=null?d[b]:b);}}
  return s0;}

function ttFor(lang,str){if(!str||!lang||lang==="de")return str;
  const d=I18N[lang];if(!d)return str;return ausWoerterbuch(d,str);}
function tt(str){
  if(str==null)return str;
  if(LANG==="de")return str;
  const d=I18N[LANG];if(!d)return str;
  return ausWoerterbuch(d,str);}

export { LANG, LANGS, tt, ttFor, activeLocale };
// ------------------------------------------------------------
//  n°348 — <html lang> SUIT LA LANGUE ACTIVE (file v6 l.248).
//  Mesuré le 22.08 : sélecteur sur Türkçe, `documentElement.lang` resté
//  "de" — et le navigateur applique les règles de casse de la langue
//  DÉCLARÉE : l'écran rendait « ÖNEMLI » au lieu de « ÖNEMLİ » (en turc,
//  le i majuscule est İ). La valeur du dictionnaire était juste ; c'est
//  l'attribut qui manquait. Un seul point de passage : les trois
//  appelants (AuthGate ×2, App l.996) passent tous par ici, et le
//  premier rendu aussi (AuthGate appelle avant de rendre).
// ------------------------------------------------------------
// ------------------------------------------------------------
//  SIM5 · X16-LANG — LA PHRASE QUI PORTE UN NOMBRE SE TRADUIT NUE.
//
//  Mesure du 21.10 (ABW-X16-LANG-03, -06, -09, -12, -15) : « 5 Tage − 1 =
//  4 Nächte », « Einsatz läuft seit 3 Tag(en) », « kaum genutzt (12 % der
//  Tage) » restaient allemands dans les cinq langues. Aucune de ces phrases
//  n'est une clé — le nombre change à chaque dossier — et la règle de la
//  maison le dit déjà : « une phrase qui porte un nombre n'est pas une clé :
//  le gabarit garde ses marques, et la traduction se fait sur le gabarit
//  nu » (lib/assistent/formulierung.js, lib/lnw.js, components/SakraMappe.jsx).
//
//  `ttSatz` applique cette règle AU BORD DE L'ÉCRAN, pour les textes que la
//  logique compose elle-même et qu'un composant ne peut donc pas écrire en
//  littéral : il MASQUE chaque nombre par `{0}`, `{1}`… cherche le gabarit
//  nu, et remet les nombres APRÈS la traduction. Sans gabarit, il retombe
//  exactement sur `tt`/`ttFor` : rien de ce qui marchait ne change.
//
//  LE GABARIT PASSE AVANT LE PLI DE `ausWoerterbuch`, et c'est voulu : pour
//  « kaum genutzt (12 % der Tage) », le pli des parenthèses essaierait
//  « kaum genutzt » seul et rendrait une ligne à moitié traduite. Un gabarit
//  trouvé est toujours plus juste qu'un morceau de phrase.
//
//  `hasOwnProperty` et non `d[x] != null` : un gabarit masqué peut valoir
//  « constructor » ou « toString » sur un texte tordu, et l'héritage d'Object
//  rendrait une fonction pour un libellé (même raison qu'au pli ci-dessus).
// ------------------------------------------------------------
function satzAusWoerterbuch(d,str){
  const s0=String(str);
  const werte=[];
  const nackt=s0.replace(/\d+(?:[.,]\d+)?/g,(m)=>`{${werte.push(m)-1}}`);
  if(nackt!==s0&&Object.prototype.hasOwnProperty.call(d,nackt)&&d[nackt]!=null)
    return String(d[nackt]).replace(/\{(\d+)\}/g,(m,i)=>(werte[Number(i)]!=null?werte[Number(i)]:m));
  return ausWoerterbuch(d,s0);}

/** Un texte composé par la logique, dit dans la langue active. */
export function ttSatz(str){
  if(str==null)return str;
  if(LANG==="de")return str;
  const d=I18N[LANG];if(!d)return str;
  return satzAusWoerterbuch(d,str);}

/** Le même, dans une langue NOMMÉE : on écrit pour quelqu'un d'autre. */
export function ttSatzFor(lang,str){
  if(!str||!lang||lang==="de")return str;
  const d=I18N[lang];if(!d)return str;
  return satzAusWoerterbuch(d,str);}

export function setActiveLang(l){
  LANG = l || "de";
  // 13.09.2026 : la langue décide de ce qu'il faut télécharger. Pour l'allemand,
  // rien — la clé EST le texte. Pour les autres, le morceau part, une seule fois.
  uebersetzungenLaden(LANG);
  try { if (typeof document !== "undefined" && document.documentElement)
    document.documentElement.lang = LOCALES[LANG] || LOCALES.de; } catch { /* hors DOM */ }
}

// ============================================================
//  SIM5 · X05 (23.10.2026, O4) — LE REFUS DE LA PAIE, EN CINQ LANGUES.
//
//  « Lohnsätze nicht gespeichert — Stammdaten unverändert gelassen. » est la
//  phrase que `stammdatenSchreiben` (lib/lohnsaetze.js) jette quand
//  l'écriture des taux rend `false`, et qu'App.jsx:2441 passe à `tt` par
//  `schreibFehlerText`. Elle n'est PAS neuve — les bancs n428 et n429 la
//  citent de longue date — mais jusqu'à mon lot d3af3988a elle n'atteignait
//  jamais l'écran : l'erreur portait `bereitsGemeldet = true` et le toast se
//  taisait. En rendant le refus audible, je l'ai rendu audible EN ALLEMAND.
//  Le trou de dictionnaire est antérieur ; la visibilité est de moi.
//
//  POURQUOI CE N'EST PAS UNE DÉCISION DE DOCTRINE : les deux AUTRES sorties
//  de `schreibFehlerText` — `KOLLISION_MELDUNG` et le repli « Speichern
//  fehlgeschlagen » — sont déjà traduites dans les cinq langues. La maison
//  traduit cette famille ; il manquait UNE entrée, dans la même fonction,
//  pour le même `tt`. Et le pli de `ausWoerterbuch` sur « — » ne pouvait rien
//  sauver : aucune des deux moitiés n'est au dictionnaire, donc il aurait
//  rendu la ligne ENTIÈREMENT allemande.
//
//  CHAQUE MOT EST REPRIS D'UNE TRADUCTION QUE LA MAISON PORTE DÉJÀ — je n'ai
//  rien inventé, et voici d'où vient quoi :
//   · « Lohnsätze » → « nur wer die Lohnsätze pflegt, ändert eine Kondition »
//     (taux horaires / wage rates / ücret tarifeleri / stawki płac /
//      tarifele salariale)
//   · « nicht gespeichert » → « Kondition nicht gespeichert »
//     (non enregistrée / not saved / kaydedilmedi / nie został zapisany /
//      nu a fost salvată)
//   · « Stammdaten » → « Kein Stammdatensatz — Lohn nicht freigebbar »
//     (données de base / master data / ana veri / dane podstawowe /
//      datele de bază)
//   · « unverändert » → « Aus dem Datencenter entfernt — Daten der App
//     unverändert. » et « Keine Korrektur — Prognose unverändert »
//     (inchangées / unchanged / değişmedi / bez zmian / neschimbate)
//
//  POSÉES ICI, PAS DANS `src/i18n.auto.js`, et le périmètre est ÉCRIT :
//  PERIMETRES-SIM5.md:115-118 (21.10, 21 h 20) — « O4 et O7 [...] peuvent
//  AJOUTER leurs clefs à `src/i18n.js` (chacune les siennes, en fin de bloc,
//  jamais une retouche des clefs d'autrui) ». Le dictionnaire généré, lui,
//  est produit par `scripts/complete-i18n.cjs`, qui APPELLE
//  translate.googleapis.com : je ne l'écris pas et je ne le lance pas.
//  APRÈS LA DERNIÈRE LIGNE DU FICHIER, et c'est voulu : `src/i18n.js` est
//  cité par numéro jusqu'à la ligne 3414 (`tt` à 3350), et une insertion
//  plus haut aurait décalé ces citations. Rien ne se perd à être ici : la
//  clef est ABSENTE du tableau auto, donc `Object.assign(I18N[lang],
//  auto[lang])` ne l'écrase jamais, et `nachtraege()` rejoué après la fusion
//  ne la retire pas non plus.
//
//  LA FIN PROPRE, qui n'est pas de mon ressort : à la fusion, la clef rejoint
//  `i18n.auto.js` et ce bloc se retire — exactement le chemin que le lot L02
//  de BUGS-947 a écrit pour S007-2 (voir i18n.js:2180-2188).
//
//  ⚠ À RELIRE PAR QUI TIENT LA LANGUE : le turc, le polonais et le roumain
//  sont posés SANS LOCUTEUR. Ils sont listés comme DOUTEUX au fix §3, comme
//  l'exige la note d'ABW-X16-LANG-02.
// ============================================================
const O4_STAMM_REFUS = "Lohnsätze nicht gespeichert — Stammdaten unverändert gelassen.";
Object.assign(I18N.fr, { [O4_STAMM_REFUS]: "Taux horaires non enregistrés — données de base laissées inchangées." });
Object.assign(I18N.en, { [O4_STAMM_REFUS]: "Wage rates not saved — master data left unchanged." });
Object.assign(I18N.tr, { [O4_STAMM_REFUS]: "Ücret tarifeleri kaydedilmedi — ana veriler değişmedi." });
Object.assign(I18N.pl, { [O4_STAMM_REFUS]: "Stawki płac nie zostały zapisane — dane podstawowe bez zmian." });
Object.assign(I18N.ro, { [O4_STAMM_REFUS]: "Tarifele salariale nu au fost salvate — datele de bază neschimbate." });
