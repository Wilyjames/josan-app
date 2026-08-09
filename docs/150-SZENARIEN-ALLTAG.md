# 150 scénarios de la vie de tous les jours

*Campagne demandée le 08.08.2026. Objectif : faire tourner l'app comme une
semaine réelle, avec le maximum de profils, pour débusquer trois choses —
les **erreurs**, les fonctions **visibles dans le code mais absentes de
l'écran**, et ce qui **n'existe nulle part**.*

## Comment chaque scénario est exécuté

Le format est celui de la campagne des 500, et il ne se négocie pas :

| | |
|---|---|
| **Szenario** | ce qu'une personne fait, en une phrase, avec les profils concernés |
| **SOLL** | ce que l'app DOIT faire — chiffré quand c'est chiffrable |
| **IST** | ce qu'elle fait, mesuré sur le staging (jamais sur la production) |
| **Fehler** | l'écart, nommé — ou « aucun » |
| **Korrektur** | ce que je change, et pourquoi |
| **Browser** | comment je le vérifie : écran, sélecteur, valeur relue |

Terrain : `https://josan-app-staging.josan-cockpit.workers.dev`.
La production n'est jamais l'objet d'un test d'écriture.

## Les 44 exports inertes que la campagne doit trancher

Relevés le 08.08 sur 1 460 exports. Chaque scénario qui touche l'un d'eux
le nomme : à la fin, chacun doit être **branché**, **supprimé**, ou
**justifié** (par exemple : garde-fou d'une donnée qui n'existe pas encore).

DORMANTES (16) : `planTopic` · `leseSyncFehler` · `PRIO_STUFEN` ·
`_registerLeeren` · `MONATE` · `BEFUND_SCHWERE` · `REPARATUR_ART` ·
`versionVergessen` · `BEKANNTE_SCHLUESSEL` · `KORREKTUR_ARTEN` ·
`PROTOKOLL_ART` · `KRAFTSTOFF_STATUS` · `PHASEN` · `erkenneSumme` ·
`LOHNABZUG_STATUS` · `RECHNUNG_VERLAUF`

SEULEMENT TESTÉES (28) : `befehlsListe` · `befehlDefinition` ·
`quartalLabel` · `DIENSTE` · `exStundenHM` · `dokumentZeilen` ·
`nurGrundlohn` · `katalogMitZusatz` · `schreibRechteFehler` ·
`istEigeneSchreibung` · `steuerklasseVon` · `fingerprintVon` ·
`relanceRang` · `baustelleTeam` · `QUALITAET_MAENGEL` · `KONTROLL_STATUS` ·
`EFFIZIENZ_WORT` · `offeneZuordnungen` · `belegverlustErlaubt` ·
`ocrSummeAusTexten` · `stornoKandidaten` · `berichteFuer` · `LN_QUELLE` ·
`AKTION_KINDS` · `pushUrgency` · `_resetDemo` · `NACHTRAG_ARTEN` ·
`giltInZeitraum`

---

## A · La semaine se monte (S001–S010) — EL, TL, GF, MA

- **S001** L'Einsatzleiter crée la semaine à partir d'une date. *SOLL : la semaine apparaît dans l'index, le tag suit le format `JJ.MM-JJ.MM.AA`.*
- **S002** Il ouvre un chantier avec client, A-Nummer, horaire. *SOLL : le chantier existe, le Kasten porte les trois champs.*
- **S003** Il affecte un Sakra à la vacation de lundi. *SOLL : le nom apparaît en ROUGE — non confirmé — et ses heures ne comptent pas.*
- **S004** Il affecte un deuxième Mitarbeiter sur la même vacation. *SOLL : deux lignes, aucun conflit.*
- **S005** Il tente d'affecter la même personne deux fois le même jour. *SOLL : l'app refuse ou signale la double saisie.*
- **S006** Il planifie 11 h le mardi après une fin à 22 h lundi. *SOLL : avertissement ArbZG — moins de 11 h de repos.*
- **S007** Il planifie 12 h sur une journée. *SOLL : avertissement « plus de 10 h ».*
- **S008** Le Teamleiter regarde la semaine. *SOLL : il voit le plan, sans pouvoir l'écrire s'il n'y est pas autorisé.*
- **S009** La GF ouvre le Zahlen-Cockpit. *SOLL : Erlöse 0, Kosten = coûts fixes réels, Gewinn négatif.*
- **S010** Le Mitarbeiter ouvre son plan sur son téléphone. *SOLL : il voit sa vacation, la Baustelle, l'horaire, la fonction.*

## B · La confirmation (S011–S020) — MA, EL, TL

- **S011** Le Mitarbeiter confirme sa vacation. *SOLL : vert, les heures comptent.*
- **S012** Il refuse. *SOLL : rouge, motif demandé, l'Einsatzleiter notifié.*
- **S013** Il répond « pendel ». *SOLL : orange, ni compté ni refusé.*
- **S014** L'Einsatzleiter change l'horaire APRÈS confirmation. *SOLL : la confirmation retombe à « geändert » — la règle verte vaut à la version confirmée.*
- **S015** Il confirme « toute la semaine » puis une vacation est ajoutée. *SOLL : la nouvelle repart à « offen » — pas de blanc-seing.*
- **S016** L'Einsatzleiter confirme À LA PLACE du Mitarbeiter. *SOLL : autorisé pour lui seul, tracé au Verlauf.*
- **S017** Le Material tente de confirmer à la place de quelqu'un. *SOLL : refusé.*
- **S018** Une vacation passe « Storniert ». *SOLL : elle disparaît du Lohn, du LN, du Kraftstoff.*
- **S019** « Ausfallschicht bezahlt ». *SOLL : payée au Grundlohn, sans Zuschläge, marquée comme telle.*
- **S020** « Ausfallschicht unbezahlt ». *SOLL : rien n'est payé.*

## C · Le constat après la Schicht (S021–S030) — EL, TL, MA

- **S021** La vacation est passée : l'Einsatzleiter constate « durchgeführt ». *SOLL : elle quitte la liste des dues.*
- **S022** Il constate « nicht durchgeführt » avec motif. *SOLL : motif obligatoire.*
- **S023** Une journée annulée. *SOLL : elle SORT de la liste de Durchführung (décision 08.08) et s'affiche comme sortie.*
- **S024** Une vacation non confirmée arrive à échéance. *SOLL : elle RESTE constatable — `zaehlt:false` ne vaut pas annulation.*
- **S025** Le Mitarbeiter déclare ses heures réelles, écart 10 min. *SOLL : accepté d'office (tolérance 15 min).*
- **S026** Écart 40 min. *SOLL : passe en « offen », remonte dans IST-ZEITEN BESTÄTIGEN.*
- **S027** L'Einsatzleiter valide l'écart. *SOLL : les heures réelles entrent dans la paie.*
- **S028** Correction rétroactive après clôture du mois. *SOLL : motif ET source obligatoires.*
- **S029** Le Teamleiter voit les contradictions du jour. *SOLL : liste non vide si conflit.*
- **S030** La Präsenz-Kontrolle du jour. *SOLL : présents / absents cohérents avec les Anträge.*

## D · L'argent (S031–S045) — LOH, GF, STA, VER

- **S031** Le Lohn-Manager ouvre le mois. *SOLL : Brutto = heures nettes × taux, pauses déduites.*
- **S032** Un Mitarbeiter sans Stundenlohn a une vacation. *SOLL : 0 € ET il est NOMMÉ dans le Prüfassistent ; le mois ne peut pas se clore.*
- **S033** Taux explicite pour une fonction. *SOLL : pris comme TOTAL, pas comme supplément.*
- **S034** Grundlohn + Funktionszusatz. *SOLL : la somme des deux.*
- **S035** Zusatz individuel d'un Mitarbeiter. *SOLL : il l'emporte sur le barème global.*
- **S036** Vacation de nuit 22:00–06:00. *SOLL : Nachtzuschlag 25 % sur les heures dans la fenêtre.*
- **S037** Vacation un dimanche. *SOLL : Sonntagszuschlag 50 %.*
- **S038** Jour férié. *SOLL : Feiertagszuschlag 125 %.*
- **S039** Journée ≥ 8 h nettes. *SOLL : VMA 14 € sur le Nachweis, hors Brutto.*
- **S040** Journée de 7 h 45. *SOLL : VMA 0 €.*
- **S041** UP / Krank / Urlaub / Feiertag. *SOLL : Grundlohn nu, JAMAIS de Zusatz.*
- **S042** Le Lohn clôt le mois avec une anomalie grave. *SOLL : refusé, la personne nommée.*
- **S043** Vorschuss demandé le 20. *SOLL : la coupure du 15 s'applique.*
- **S044** Le Statistiker consolide. *SOLL : le Lohn du mois remonte dans les coûts par chantier.*
- **S045** La Verwaltung saisit une Kostenposition. *SOLL : elle remonte au Statistiker avec proposition de Zuordnung.*

## E · Les demandes (S046–S060) — MA, VER, GF, TL, LOH

- **S046** Le Mitarbeiter demande un congé. *SOLL : Antrag « offen », la Verwaltung notifiée.*
- **S047** La GF approuve. *SOLL : les jours sont décomptés, une seule fois même en re-validant.*
- **S048** Le congé est annulé. *SOLL : les jours reviennent — un storno ne doit pas amputer.*
- **S049** Congé approuvé puis planification sur ces jours. *SOLL : l'app refuse ou marque en rouge.*
- **S050** Report de l'année précédente au 31.03. *SOLL : il expire, une seule fois, documenté.*
- **S051** Krankmeldung par téléphone, saisie par le bureau. *SOLL : effet immédiat.*
- **S052** Schicht-Tausch entre deux Mitarbeiter. *SOLL : l'Einsatzleitung tranche.*
- **S053** Demande de Vorschuss. *SOLL : GF ou Teamleiter décide.*
- **S054** Le Mitarbeiter se déclare « nicht verfügbar ». *SOLL : visible dans Abwesenheiten.*
- **S055** Planifié malgré l'indisponibilité. *SOLL : reste rouge jusqu'à confirmation.*
- **S056** Un document obligatoire expire. *SOLL : le Mitarbeiter devient non planifiable, la Verwaltung notifiée.*
- **S057** Le document est renouvelé. *SOLL : il redevient planifiable — l'ancien périmé ne doit plus bloquer.*
- **S058** Document manquant, règle souple. *SOLL : planifiable.*
- **S059** Même cas, règle stricte. *SOLL : bloqué, motif « fehlt ».*
- **S060** Schulung planifiée. *SOLL : non planifiable pendant, heures comptées en UP.*

## F · Le carburant (S061–S075) — KRA, MA, FUH, GF, STA

- **S061** Le Mitarbeiter demande du carburant pour un trajet. *SOLL : Anfrage « offen », km calculés.*
- **S062** Le Kraftstoff-Manager propose un montant. *SOLL : proposition ≠ montant envoyé, les deux conservés.*
- **S063** Il envoie un montant différent. *SOLL : motif exigé, visible en Überwachung.*
- **S064** Le Mitarbeiter téléverse son Tankbeleg. *SOLL : rattaché à la transaction.*
- **S065** Beleg inférieur au montant envoyé. *SOLL : la différence est portée à son compte.*
- **S066** Beleg perdu. *SOLL : `belegverlustErlaubt` doit décider — fonction seulement testée.*
- **S067** Les deux discutent dans le chat de la transaction. *SOLL : temps réel, destinataires justes.*
- **S068** Trajet non rattachable à un chantier. *SOLL : pauschal sur tous les chantiers.*
- **S069** Zuordnung manuelle par le Leitstand. *SOLL : elle l'emporte sur la proposition.*
- **S070** OCR sur un ticket. *SOLL : montant lu ; sinon le fichier apparaît comme non lu.*
- **S071** Plusieurs tickets d'un coup. *SOLL : somme, et liste des non lus.*
- **S072** La GF répond à une Anfrage en l'absence du Kraftstoff. *SOLL : autorisé (décision 08.08).*
- **S073** Le Fuhrpark voit les trajets par véhicule. *SOLL : reconstitués du plan + des Anfragen.*
- **S074** Le Statistiker voit le carburant par chantier. *SOLL : réel quand connu, estimé sinon — jamais les deux.*
- **S075** Rückzahlung déduite d'une demande suivante. *SOLL : seulement si le Kraftstoff l'a activé.*

## G · Le matériel (S076–S090) — MAT, EL, MA, VER

- **S076** L'Einsatzleiter planifie du matériel sur un chantier. *SOLL : la ligne apparaît chez le Material.*
- **S077** Le Material sort l'article du Lager. *SOLL : stock disponible diminué.*
- **S078** Le Mitarbeiter accuse réception. *SOLL : statut « bei Mitarbeiter ».*
- **S079** Retour au Lager. *SOLL : stock rétabli.*
- **S080** Retour partiel. *SOLL : le reste demeure sorti.*
- **S081** Article cassé. *SOLL : coût qui remonte au Statistiker.*
- **S082** Scan QR d'une unité. *SOLL : identifiée, sortie tracée.*
- **S083** Second scan de la MÊME unité. *SOLL : REFUSÉ (décision 08.08) — l'écran juge par unité, pas par article.*
- **S084** Stock sous le minimum. *SOLL : le radar de réapprovisionnement s'allume.*
- **S085** Le Büro-Inventar est distinct du Lager chantier. *SOLL : deux catégories, deux vues.*
- **S086** PSA commandée par la Verwaltung. *SOLL : coût en « PSA & Kleidung » à la livraison.*
- **S087** Article supprimé des Stammdaten. *SOLL : pierre tombale, l'historique reste lisible.*
- **S088** Suivi par jour / semaine / mois. *SOLL : les trois filtres donnent des totaux cohérents.*
- **S089** Matériel encore dehors en fin de semaine. *SOLL : signalé comme en retard.*
- **S090** `KONTROLL_STATUS` — seulement testé. *SOLL : ou branché, ou supprimé.*

## H · Les Leistungsnachweise (S091–S102) — LNB, MA, EL, GF

- **S091** Le Sakra téléverse son LN pour une vacation. *SOLL : reçu par le LN-Management.*
- **S092** Le LN-Manager le rejette avec une note. *SOLL : le Mitarbeiter est sommé de corriger.*
- **S093** Il le renvoie corrigé. *SOLL : nouveau cycle, historique conservé.*
- **S094** LN accepté. *SOLL : le chantier se coche.*
- **S095** LN bien fait mais mal rattaché. *SOLL : le LN-Manager le rattache sans le rejeter.*
- **S096** Chantier sans LN. *SOLL : il apparaît dans la liste des manquants, avec l'Ansprechpartner.*
- **S097** Le LN-Manager écrit au Sakra du chantier. *SOLL : canal, avec GF/Admin/TL présents.*
- **S098** Une Rechnung du Rechnungsausgang est détectée. *SOLL : proposée, soumise à approbation.*
- **S099** Elle est approuvée. *SOLL : l'Erlös se rattache au chantier.*
- **S100** `berichteFuer` — seulement testé. *SOLL : branché ou justifié.*
- **S101** Un message nominatif dans le canal. *SOLL : visible seulement de son destinataire.*
- **S102** `LN_QUELLE` — seulement testé. *SOLL : tranché.*

## I · Logement & covoiturage (S103–S115) — UNT, FGM, EL, VER, FUH

- **S103** Le profil Unterkunft crée un logement. *SOLL : il peut ÉCRIRE — le droit existe depuis le 08.08.*
- **S104** Il y loge trois Mitarbeiter. *SOLL : capacité et occupation à jour.*
- **S105** Un occupant part en congé. *SOLL : le lit se libère — l'Unterkunft voit les absences.*
- **S106** Logement payé mais vide. *SOLL : le Leerstand se chiffre.*
- **S107** Contrat avec échéance. *SOLL : la date de résiliation est annoncée.*
- **S108** Le loyer remonte par chantier. *SOLL : visible chez le Statistiker.*
- **S109** Le profil Fahrgemeinschaft ouvre ses propositions. *SOLL : groupées par point de départ.*
- **S110** Départ depuis le logement, pas le domicile. *SOLL : c'est l'hébergement ACTIF qui prime.*
- **S111** Il confirme un covoiturage. *SOLL : il peut ÉCRIRE.*
- **S112** Il refuse avec motif. *SOLL : motif conservé.*
- **S113** Un covoiturage économise du carburant. *SOLL : l'économie se chiffre.*
- **S114** L'Einsatzleiter garde l'accès aux deux. *SOLL : oui — exigence du 08.08.*
- **S115** Le Fuhrpark voit les covoiturages. *SOLL : oui.*

## J · Flotte & administration (S116–S130) — FUH, KRA, VER, EL

- **S116** Un véhicule est attribué à un Mitarbeiter pour une période. *SOLL : la période est respectée.*
- **S117** TÜV à moins de 30 jours. *SOLL : rouge, notification.*
- **S118** TÜV dépassé. *SOLL : « abgelaufen », compté dans les échéances.*
- **S119** Panne déclarée. *SOLL : remonte à la Leitung.*
- **S120** Réparation. *SOLL : coût en Kfz-Kosten, puis Statistiker.*
- **S121** Assurance saisie. *SOLL : la Verwaltung la voit — exigence du 08.08.*
- **S122** Kfz-Kosten vus par la Verwaltung. *SOLL : oui.*
- **S123** Protocole de remise signé sur le téléphone. *SOLL : conservé au Fahrzeugpostfach.*
- **S124** Protocole papier téléversé. *SOLL : même dossier.*
- **S125** Reprise par QR en l'absence du manager. *SOLL : autorisée si le permis est valable.*
- **S126** Permis absent. *SOLL : reprise refusée.*
- **S127** `PROTOKOLL_ART` — dormante. *SOLL : tranchée.*
- **S128** `EFFIZIENZ_WORT` — seulement testée. *SOLL : tranchée.*
- **S129** ADAC par véhicule. *SOLL : saisissable, carte au Postfach.*
- **S130** Un véhicule quitte la flotte. *SOLL : l'historique reste.*

## K · Direction, coordination, système (S131–S150) — GF, TL, ADM, STA, PM

- **S131** La GF assigne une tâche à un profil. *SOLL : elle apparaît dans son coin todo.*
- **S132** Le profil propose une organisation. *SOLL : la GF la reçoit.*
- **S133** Le Teamleiter surveille l'avancement. *SOLL : visible en Überwachung.*
- **S134** Une escalade. *SOLL : elle remonte.*
- **S135** Un Anschlag pour toute l'équipe. *SOLL : accusé de lecture.*
- **S136** Le Statistiker reçoit un message. *SOLL : possible depuis le 08.08.*
- **S137** Le Projektmanager crée un projet avec budget. *SOLL : Soll/Ist par KW.*
- **S138** Un écart devient candidat au Nachtrag. *SOLL : détecté.*
- **S139** Nachtrag soumis. *SOLL : seule la GF décide.*
- **S140** Chantier déficitaire. *SOLL : analyse des causes + mesures chiffrées.*
- **S141** Une décision est prise et suivie. *SOLL : consignée.*
- **S142** Le Verlauf dit qui a fait quoi. *SOLL : lecture seule, jamais corrigé.*
- **S143** L'Administrator ouvre Diagnose. *SOLL : les onze contrôles, sans fausse alerte.*
- **S144** Sauvegarde téléchargée. *SOLL : complète.*
- **S145** Restauration depuis fichier. *SOLL : état identique.*
- **S146** Démo globale allumée. *SOLL : tout le monde bascule, le réel intact.*
- **S147** Démo éteinte. *SOLL : chacun retrouve le réel.*
- **S148** Multi-profil sur un compte. *SOLL : sélecteur, cloisons respectées.*
- **S149** Les 14 profils existent et portent un nom. *SOLL : oui.*
- **S150** Chaque profil peut recevoir un message. *SOLL : oui — plus aucun isolé.*
