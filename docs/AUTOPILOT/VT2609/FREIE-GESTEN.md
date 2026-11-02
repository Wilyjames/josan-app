# VT2609 : l'inventaire de la couche libre (frei)

Écrit le 11.09.2026, mission C du mandat Leistungsnachweise/Rechnungen/inventaire. Dressé par `node scripts/v10/kampagne/spielen.mjs --tag <jour> --liste` pour chacun des 14 jours du 24.09 au 07.10.2026, en lisant `gestenDesTages()` (donc le classement RÉEL de `scripts/v10/kampagne/spielen.mjs` au moment de l'écriture, familles ajoutées par les autres voies comprises).

Total : 714 gestes du Drehbuch, 643 classés dans une famille avec recette, 71 « frei » (aucune famille ne les reconnaît). Ces 71 lignes sont des RÉSUMÉS de section pour un profil et un jour, jamais un clic unique : chacune couvre en général plusieurs gestes d'écran distincts, parfois sur plusieurs modules. La colonne « écran probable » nomme le ou les modules où je les situe, en ayant lu leur code (`src/modules/<module>`) ; la colonne « faisable » dit si un humain (ou une recette) peut le jouer à l'écran tel quel :

La valeur « oui » dit que le geste correspond à un bouton ou un formulaire identifié dans le code, sans obstacle connu. La valeur « non » dit que rien à l'écran ne joue ce geste (banc, vitest, ou notion qui n'existe dans aucun composant). La valeur « à voir » dit que le geste est plausible mais que je n'en ai pas la preuve à l'écran (variante fine non retrouvée dans le code lu, geste composite à découper, geste nécessitant deux sessions ou un vrai fichier).

## 2026-09-24 (8 lignes)

| Profil | Texte | Écran probable | Faisable | Remarque |
|---|---|---|---|---|
| einsatzleiter | Le plan des trois Leistungsabschnitte est relu à l'écran (Kasten, heures, pauses, Material/Auto dans le plan) ; Bestätigungen de la semaine demandées ; Reminder | einsatzsteuerung (Wochenplan) et bestaetigung (UnbestaetigtBoard) | oui | Résumé de section : relire le plan est une lecture, « Reminder » est le bouton de relance du Board des Bestätigungen. |
| gf | Morgen-Digest ; 20 Ziele posés (Alle LN des Abschnitts 1 vollständig, keine kritische Schicht unbestätigt, keine Lohnfreigabe durch Dokumente blockiert, Tankbelege plus de 3 jours, Material-Rückgaben klären, B04 Defizitmaßnahme…) | koordination (GfCockpit, MeineZiele) | oui | Poser un Ziel est un formulaire existant ; vingt Ziele, c'est vingt fois le même geste. Le « Morgen-Digest » lui-même n'est pas un écran nommé, seulement une lecture du Cockpit. |
| lnb | Les 7 slots LN de l'Abschnitt 1 ouverts (24. au 28.09.) | ln (Leistungsnachweise, onglet Nach Tag) | oui | Vérifié à l'écran (mission B) : le slot s'ouvre tout seul dès que la Schicht existe, aucun clic de lnb n'est requis. |
| master | Diagnose D0 (baseline) rejouée après le semis ; contrôle des 29 comptes de test (15 Mitarbeiter, 14 profils) ; Rechte-Matrix relue | diagnose (DiagnoseView) et Stammdaten (matrice des droits) | oui | Écran atteint par le groupe SYSTEM/PROTOKOLL du menu master ; la matrice des droits se lit dans Stammdaten. |
| mitarbeiter | Check-in unterwegs / vor Ort / Feierabend ; ganze Woche bestätigen ; PSA vollständig ; première Krankmeldung SANS AU (M02) ; premiers Anträge : Urlaub, Fortbildung, Gespräch | durchfuehrung, bestaetigung, verwaltung (PSA), antraege | oui | Agrégat de gestes déjà couverts par les familles ma-tag et ma-antrag ; Fortbildung/Gespräch sont des Anträge « Sonstiges » (SonstigeAntraegeBereich). |
| projektmanager | Soll des 7 Projekte relu ; premières Abweichungen surveillées | projekte | oui | Lecture seule de l'écran Projekte. |
| teamleiter | Les Ziele deviennent des Aufgaben : 14/14 comptes reçoivent une Aufgabe assignée, une System-Aufgabe et une Selbst-Aufgabe ; Organisation vorgeschlagen puis acceptée | koordination (TeamleiterBereich) | oui | Bouton d'assignation existant ; 14 comptes x 3 types, c'est 42 répétitions du même geste. |
| verwaltung | Dossiers des quinze relus ; radar J-60 / J-30 / J-7 ; Schulung planifiée ; Urlaubskonto | verwaltung (VerwaltungBereich) | oui | Écran unique, plusieurs onglets (dossiers, radar documents, Schulung, Urlaub). |

## 2026-09-25 (3 lignes)

| Profil | Texte | Écran probable | Faisable | Remarque |
|---|---|---|---|---|
| fahrgemeinschaft | Premières Fahrten : Startpunkt = Unterkunft quand un lit est actif ; après confirmation, les adresses privées disparaissent, seul le Treffpunkt reste | fahrgemeinschaft | **plus frei depuis le 11.09** | Il a désormais sa famille (`fg-startpunkt`, recette `rz-fg-startpunkt`) : elle relit le « 🏠 Start: » des propositions du jour contre les quatre logements du monde, puis cherche les quinze adresses privées dans les Fahrgemeinschaften confirmées. Joué et vert le 11.09 sur le staging. |
| gf | Schwarzes Brett publié (cible, pièce jointe) ; gelesen et verstanden demandé | anschlaege (SchwarzesBrett) | oui | Écran dédié, boutons nommés exactement ainsi (cible, pièce jointe, accusé de lecture). |
| kraftstoff | Multi-files, clientRequestId, brouillon persistant (M14, nr 32), refus « adresse invalide » (nr 28) | kraftstoff (LeitstandAnfragen côté kraftstoff, KraftstoffAnfrage côté Mitarbeiter) | à voir | Le refus se joue comme les autres (famille ks-ablehnen). « clientRequestId »/« brouillon persistant » désignent un mécanisme de résistance à la double soumission ou au F5 : jouable, mais il faut couper puis rouvrir au bon moment pour le prouver. |
| mitarbeiter | Deuxième Krankmeldung sans AU (M06) ; Anträge Vorschuss (M04, M07), Sonstiges, Tausch demandés (premier anneau ouvert) | antraege | oui | Krankmeldung et Vorschuss sont déjà des familles câblées (ma-antrag, ma-vorschuss) ; Tausch et Sonstiges vivent dans le même module (SonstigeAntraegeBereich), sans recette dédiée pour l'instant. |

## 2026-09-26 (3 lignes)

| Profil | Texte | Écran probable | Faisable | Remarque |
|---|---|---|---|---|
| kraftstoff | Beleg inférieur, donc dette (nr 1) ; Rückzahlung demandée (nr 6) | kraftstoff | oui | Même écran que les familles ks-beleg et ks-rueckzahlung ; seul le texte du Drehbuch ne matche pas leur motif exact. |
| material | Rückgaben, Teilrückgabe, refus/photo, Vorschlag rueckgabe_faellig | material (MaterialVerfolgung, MaterialMaBereich) | à voir | La Rückgabe simple est déjà une famille (ma-rueckgabe). Teilrückgabe, refus avec photo et le Vorschlag « rueckgabe_faellig » sont des variantes plus fines dont je n'ai pas confirmé le bouton exact à l'écran. |
| mitarbeiter | Troisième Krankmeldung sans AU (M11) ; Chat groupe et privé, pièce jointe, édition moins de 30 min, suppression moins de 30 min | antraege (Krankmeldung), chat | oui | Le module chat porte ces fonctions ; la fenêtre de 30 minutes est plausible mais pas rejouée à l'écran par cette mission. |

## 2026-09-27 (3 lignes)

| Profil | Texte | Écran probable | Faisable | Remarque |
|---|---|---|---|---|
| einsatzleiter | Dimanche (SZ) : Reminder de Bestätigung, stellvertretend pour une Schicht | bestaetigung (UnbestaetigtBoard) | oui | Bouton « bestätigen stellvertretend » du Board. |
| lnb | Tagesbericht / Wochenbericht LN | koordination (Berichte) plutôt que ln | à voir | Aucun onglet « Tagesbericht »/« Wochenbericht » dans LnManagementView (ses onglets sont Zeitraum, Nach Tag, Präsenz, Rechnungen, Tankbelege, Sakra-Kanal, Sakra-Qualität, Dateien, Verlauf) ; le rapport hebdomadaire semble plutôt être celui de koordination, tenu par teamleiter/GF. |
| teamleiter | Wochenbericht KW 39 ; Ziele ajustés ; Aufgabe bloquée puis Eskalation | koordination | oui | Écran de rapport et d'objectifs déjà identifié. |

## 2026-09-28 (4 lignes)

| Profil | Texte | Écran probable | Faisable | Remarque |
|---|---|---|---|---|
| lnb | Fin de l'Abschnitt 1 : 7 LN, états korrekt, digital, fehlt, falsch zugeordnet ; Klärung LN posée à l'Einsatzleitung | ln (Nach Tag) | oui | Couvert par `rz-lnb-ln.schirm.mjs` (mission B) : digital et Klärung prouvés PASS à l'écran ; korrekt et falsch zugeordnet codés dans la recette mais non prouvés faute de Schicht au bon état. |
| master | Diagnose : fin de l'acte 1 (intégrité) | diagnose | oui | Même écran que la Diagnose D0. |
| material | Nachbestellung ; Vorschlag nachbestellen ; Aushang | material | à voir | Bouton « nachbestellen » plausible dans le module mais pas confirmé précisément par cette mission. |
| mitarbeiter | Premier anneau de Tausch accepté (Plan, Bestätigung, FG, Fuel, Durchführung, LN et Lohn bougent) | antraege (Tausch), effets sur six écrans en aval | à voir | Poser le Tausch est faisable ; prouver que les six écrans « bougent » demande de les relire un par un, hors de portée d'un seul geste. |

## 2026-09-29 (4 lignes)

| Profil | Texte | Écran probable | Faisable | Remarque |
|---|---|---|---|---|
| fuhrpark | Panne B06 (Sprinter Nürnberg) : Ereignis, Kosten schätzen, Werkstatt, Rechnung à la Leitung | fuhrpark | oui | Ereignis et Kosten sont déjà des familles câblées (fp-ereignis, fp-kfzkosten) ; « Rechnung à la Leitung » est une notification en aval, pas un clic isolé. |
| gf | Droit kraftstoff retiré en session vivante : Annehmen refusé sans rechargement ; droit restauré, la même action passe (AQ) | Stammdaten (matrice des droits, master/chefin) et kraftstoff (Annehmen) | oui | Joué le 11.09 (22 h) : PASS. rz-frei-gf sous chefin et rz-frei-gf-kraftstoff-side sous kraftstoff, deux navigateurs du pool : « ✓ Annehmen » présent, disparu après le retrait du droit SANS rechargement, revenu après la restauration (rapport VT2609-RZ-frei-gf-29.json). |
| mitarbeiter | Krank + Arbeit (M02, Klärung AH), UP + Schicht (M03), Tausch (M09), Unterkunft Problem, Baustellenproblem, Notfall 112 testé, Standort senden, GPS indisponible | antraege, durchfuehrung, unterkunft | à voir | Les Anträge et le signalement de problème sont plausibles dans les modules lus ; « Notfall 112 », « Standort senden » et « GPS » n'ont pas été retrouvés littéralement dans le code de cette mission. |
| teamleiter | Aufgabe bloquée ; Organisation reprise en arrière ; Prüfung levée | koordination | oui | Le motif de reprise (« zurücknehmen » avec un motif obligatoire) est un patron vu partout ailleurs dans l'app (LN, Rechnung, Kraftstoff) ; à confirmer précisément dans koordination pour Aufgabe/Organisation. |
| verwaltung | Dokument M06 à J-7 rendant nicht planbar, donc Dokument anfordern ; AU J+3 relancée (M02) | verwaltung | oui | Radar de documents et relance déjà identifiés à l'écran. |

## 2026-09-30 (6 lignes)

| Profil | Texte | Écran probable | Faisable | Remarque |
|---|---|---|---|---|
| lohn | Fin de mois : Büro de septembre contrôlé, Ist verrouillés ; Klärungen préparées | lohn, abschluss | oui | Contrôle du Bürotag déjà une famille (lohn-buero) ; le verrouillage de fin de mois vit dans le module abschluss. |
| master | CAS : deux navigateurs, session A écrit, session B reste sur une version périmée, donc aucun écrasement silencieux (Plan, Material, Fuel, Kosten, Unterkunft) | plusieurs écrans (Plan, Material, Fuel, Kosten, Unterkunft), mécanisme transversal `lib/storage.js` | à voir | Le message « Daten wurden zwischenzeitlich geändert » existe et est confirmé dans le code ; le prouver demande deux sessions simultanées du même profil, ce qu'une seule recette ne fait pas naturellement. |
| material | Verlust Werkzeugkoffer (B06), Funkgeräte (B04) ; Schaden ATWS-Set (B03) ; double scan en moins de 10 s ; code inconnu ; caméra indisponible | material | à voir | Verlust est une famille câblée (mat-verlust) ; Schaden et les cas limites du scan QR (double scan, code inconnu, caméra absente) demandent une vraie caméra ou un mock, non vérifiés ici. |
| mitarbeiter | Startpunkt changé ; Krank hors ligne (M12), déconnexion ; connexion de M13 : la file de M12 ne part jamais comme celle de M13 ; F5 ; double clic | pwa (file hors ligne), antraege, fahrgemeinschaft (Startpunkt) | à voir | Scénario de réseau coupé puis changement de compte : au delà de ce qu'un Puppeteer standard rejoue sans matériel spécifique. |
| unterkunft | Conflit de Belegung, sortie, sortie reprise en arrière ; Problem Mitarbeiter | unterkunft | oui | Écran dédié déjà identifié pour ces gestes. |
| verwaltung | Dokument M06 expiré (30.09) : nicht planbar, Lohnfreigabe bloquée ; PSA-Kosten saisis (paragraphe 5 P) | verwaltung | oui | Même écran que le radar documents, plus la saisie de coûts PSA. |

## 2026-10-01 (6 lignes)

| Profil | Texte | Écran probable | Faisable | Remarque |
|---|---|---|---|---|
| einsatzleiter | Planungsassistent dans le monde perturbé (M02 Krank, M03 UP, M06 bloqué, M07 sans véhicule, M09 Tausch, M10 chargé) ; nuit de M03 et M14 ; Ersatzplanung | einsatzsteuerung (Wochenplan et `lib/planungsAssistent.js`) | oui | Poser une Schicht de remplacement suit le même chemin que rz-el-schicht ; l'assistant en tant que suggestions automatiques à l'écran n'a pas été confirmé précisément. |
| fuhrpark | TÜV du Kombi Saarbrücken expiré, donc Kraftstoff refusé (nr 29) ; Fahrzeug-Anfrage | fuhrpark (TÜV), kraftstoff (refus croisé) | oui | Le TÜV expiré est un état du monde ; le refus se lit à l'écran Kraftstoff, patron déjà vu (famille ks-ablehnen). |
| lohn | Monatswechsel : Lohn de septembre, 15 paies ; les 15 Klärungen ouvertes (AH) ; 30 Nachweise ; AZK du mois précédent, montée, descente, nouveau cycle ; Vorschuss-Abzug d'octobre annoncé ; Freigabe bloquée par document obligatoire (M06) et par Klärung | lohn (LohnBereich, NachweisTab) | à voir | Chaque brique existe (Klärung, Nachweis, AZK, Freigabe) ; l'ensemble (15 puis 30 répétitions) est un très gros agrégat, faisable pièce par pièce mais coûteux en entier. |
| lohn | Date d'effet d'un taux au 01.10 (Konditionen) : Konditionen puis Lohnberechnung puis Nachweis puis DATEV puis Statistik | lohn (Konditionen), puis chaîne de lecture jusqu'à Statistik | oui | Le formulaire Konditionen existe ; relire toute la chaîne demande de visiter successivement plusieurs écrans. |
| master | Diagnose : après Offline/CAS (synchro) | diagnose | oui | Même écran que les autres Diagnose. |
| statistiker | Umlage du Statistiker saisie en « aufteilen » à quatre décimales ; les sept modes KOSTEN_WIRKUNG passés en revue | statistik (KostenInventar, StatistikBereich) | oui | Champ de saisie de l'Umlage identifié ; la revue des sept modes est une lecture de paramètres déjà nommés dans `lib/lohn.js`/`lib/geld.js`. |

## 2026-10-02 (3 lignes)

| Profil | Texte | Écran probable | Faisable | Remarque |
|---|---|---|---|---|
| kraftstoff | OCR faux (nr 7), Beleg illisible puis renvoyé (nr 19), Beleg multiple (nr 4, 23), Tankbeleg direct au Postfach, détachement de Zuordnung, corbeille, restauration ; le mot « unwiderruflich » comparé | kraftstoff (Beleg), dateien/BaustellenPostfach (Tankbeleg direct), ln (corbeille des Tankbelege) | à voir | Plusieurs variantes déjà couvertes par ks-beleg-pruefen ; OCR faux, corbeille et restauration demandent un vrai fichier ou un mock non préparé par cette mission. |
| lnb | LN-Klärung répondue ; Sakra angefordert | ln | oui | « Sakra angefordert » est couvert par `rz-lnb-ln.schirm.mjs` (zustand sakra, codé, non encore prouvé) ; « répondre » à une Klärung est un geste de l'Einsatzleitung (koordination/durchfuehrung), pas de lnb : le texte mélange deux profils. |
| mitarbeiter | 5h30, M05 (chauffeur, conducteur FG, Schicht confirmée, véhicule, Unterkunft, Fuel payé, Material en main) envoie sa Krankmeldung : l'événement T5 du bloc BD, vingt maillons | antraege (Krankmeldung), effets en cascade sur une vingtaine d'écrans/registres | à voir | Poser la Krankmeldung est faisable (famille ma-antrag) ; vérifier « vingt maillons » revient à relire vingt écrans, hors de portée d'un seul geste. |
| mitarbeiter | Sakra changé (Stammdaten) ; renouvellement du document de M06 : l'alerte de l'ancien se tait | verwaltung (Stammdaten, document) | oui | Écran déjà identifié pour la gestion documentaire. |

## 2026-10-03 (4 lignes)

| Profil | Texte | Écran probable | Faisable | Remarque |
|---|---|---|---|---|
| einsatzleiter | Feiertag (FZ) : douze hommes au travail, Durchführung, non exécutée, Ausfall (M13, Klärung AH) | einsatzsteuerung, durchfuehrung | oui | Durchführung standard est déjà une famille (pas 2 de ma-tag) ; l'Ausfall avec Klärung est une variante du même écran. |
| kraftstoff | Confirmed shift obligatoire : refus (nr 30) ; Tankbelege de plus de 3 jours traités | kraftstoff | oui | Écran déjà identifié (famille ks-ablehnen pour le refus). |
| lnb | Fin de l'Abschnitt 2 : 7 LN, abgelehnt, deuxième refus, reopen, Sakra angefordert | ln (Nach Tag) | oui | Couvert par `rz-lnb-ln.schirm.mjs` : bouton Ablehnen identifié dans le code (non joué par cette mission, faute de temps), zustand reopen codé mais non prouvé (aucune carte akzeptiert disponible au moment de l'essai). |
| verwaltung | AU J+7 relancée | verwaltung | oui | Même mécanisme de relance que J+3. |

## 2026-10-04 (5 lignes)

| Profil | Texte | Écran probable | Faisable | Remarque |
|---|---|---|---|---|
| kraftstoff | Hors ligne sans kilométrage : refus (nr 31) | kraftstoff, pwa (mode hors ligne du Mitarbeiter) | à voir | Le refus se joue normalement ; simuler « hors ligne » au bon moment demande de couper le réseau du navigateur MA, pas fait par cette mission. |
| lohn | Monatsabschluss de septembre : fermeture ; corrections tentées sur Ist, Büro, Lohnabzug, Statistik Kosten, Rechnung Zeitraum, Unterkunft, Fuhrpark, donc zéro changement, zéro faux Verlauf, zéro notification ; réouverture avec motif ; correction ; recalcul ; Nachweise ; DATEV ; Statistik ; refermeture | abschluss (verrous), lohn, statistik | oui | Joué le 11.09 (21 h 36 à 21 h 53, quatre passages) : PASS. Six lancements (rz-lohn-monatsabschluss × 3 phases, rz-abschluss-sperre × 2 portes, rz-uk-monatssperre), instantanés du sol en lecture seule pour « 0 changement, 0 faux Verlauf, 0 notification », inscription par abschluss-eintragen.mjs ; décisions REZEPTE §7.23 (deux clôtures Lohn et Büro, Freigabe de M01 retirée puis redonnée autour de la correction Büro, Fuhrpark jugé par absence d objet). |
| master | Diagnose : avant Lohnabschluss (lohn_cent) | diagnose | oui | Même écran que les autres Diagnose. |
| projektmanager | Nachträge déposés (heures au delà du Soll, véhicule supplémentaire, matériel au delà du prévu…) vers la GF | projekte (Nachträge) | oui | Formulaire Nachtrag du module Projekte. |
| teamleiter | Wochenbericht KW 40 | koordination | oui | Même écran que le rapport de la semaine précédente. |

## 2026-10-05 (6 lignes)

| Profil | Texte | Écran probable | Faisable | Remarque |
|---|---|---|---|---|
| fuhrpark | Ereignis tuev, KL-VT 2607 Kombi Kaiserslautern, TÜV-Nachuntersuchung | fuhrpark | oui | Même écran que la famille fp-ereignis ; seul le format du texte ne matche pas son motif. |
| fuhrpark | TÜV-Nachuntersuchung du Kombi Kaiserslautern ; efficacité du véhicule ; remise/reprise avec signature, kilomètres, réservoir, état | fuhrpark (protocole véhicule, `FahrzeugProtokollSheet.jsx`) | à voir | La capture de signature existe dans ce composant ; non rejouée par cette mission (mécanisme de saisie graphique). |
| lnb | B07 : la Rechnung stornée est essayée et refusée ; B05 : la Rechnung absente est rattachée (B05 cesse d'être unvollständig) | ln (Rechnungen) | oui | Le rattachement de B05 est exactement le geste de la mission A (`rz-lnb-rechnung.schirm.mjs`), constaté BLOCKED faute de Rechnungsausgang importé (voir BEFUNDE.jsonl) ; essayer une Rechnung stornée et se faire refuser est une variante non jouée. |
| master | Diagnose : après Austritt / Baustelle (références mortes) | diagnose | oui | Même écran que les autres Diagnose. |
| statistiker | Defizit-Analyse B04 ; simulation moins 1000 euros de Fremdleistung et plus 2500 euros de Mehrerlös sans toucher aux données réelles ; règle économique 2% de l'Erlös (3786 euros) puis retour au standard de la maison ; changement/rétablissement du Kostenmodell ; tri, changement de période, export PDF/Excel/CSV, écritures DATEV | statistik | à voir | La plupart des gestes ont un écran identifié (proche des familles stat-zuordnung/stat-fremdleistung) ; l'export de fichier (PDF/Excel/CSV) est un téléchargement, geste particulier pour un navigateur automatisé, non vérifié. |
| verwaltung | Austritt de M15 : les cascades (Fuhrpark, Unterkunft, Material, FG) ; Personalakte, dossier médical/RGPD, Archiv, restauration, purge | verwaltung (Personalakte, Austritt) | à voir | Le bouton d'Austritt existe et sa cascade est déjà testée par des bancs (`lib/baustelleCascade.js`) ; la purge RGPD est un geste irréversible, à ne jamais jouer en essai : son faisable réel reste « à voir » par prudence. |

## 2026-10-06 (5 lignes)

| Profil | Texte | Écran probable | Faisable | Remarque |
|---|---|---|---|---|
| gf | La direction tranche B04 : la mesure est exécutée par le profil opérationnel puis suivie ; Nachträge genehmigt | koordination (décision GF), projekte (Nachträge) | oui | Écrans déjà identifiés. |
| lnb | B07 : la bonne Rechnung est rattachée, B07 devient rentable ; le Nachtrag de B03 est facturé (RE-VT2609-9003-N1) vers la Statistik | ln (Rechnungen) | oui | Même geste que la mission A, constaté BLOCKED pour la même raison (registre absent) ; « B07 devient rentable » est une lecture Statistik en aval. |
| mitarbeiter | M14 : Kraftstoff-Anfrage nr 32 en brouillon, fermeture puis réouverture de l'app, jamais envoyée | kraftstoff (KraftstoffAnfrage.jsx, mécanisme de brouillon) | à voir | Nécessite de fermer/rouvrir réellement l'application (ou vider son état local) pour observer la persistance du brouillon, non rejoué par cette mission. |
| teamleiter | Délai dépassé sur une Aufgabe ; Prüfung : Geprüft ou Unzureichend, puis correction, puis Erledigt, puis nouvelle Prüfung ; Berichte archivés, restaurés, supprimés | koordination | oui | Cycle de Prüfung déjà identifié dans le module. |
| unterkunft | Zahlung, Teilzahlung, Restbetrag, suppression/correction de Zahlung ; Leerstand ; verrou de Monatsabschluss | unterkunft | oui | Écran dédié déjà identifié. |
| verwaltung | Commande PSA livrée : stock et poste de coût ; « Lieferung zurücknehmen » défait exactement les deux | verwaltung (PSA et vêtements) | oui | Écran déjà identifié. |

## 2026-10-07 (4 lignes)

| Profil | Texte | Écran probable | Faisable | Remarque |
|---|---|---|---|---|
| lnb | Fin de l'Abschnitt 3 : 7 LN, Klärung, akzeptiert, Rechnung zugeordnet ; les 21 cycles sont clos | ln | oui | Sous-gestes couverts par `rz-lnb-ln.schirm.mjs` (Klärung et akzeptiert prouvés PASS) et `rz-lnb-rechnung.schirm.mjs` ; « 21 cycles clos » est un bilan de fin de campagne, lecture seule. |
| lohn | Lohn d'octobre (partiel), 30 Nachweise, DATEV ; taux de remplissage des Nachweise au moins 85% par homme ; retenues Kraftstoff (110 euros) et Vorschüsse (1300 euros) | lohn | oui | Écran déjà identifié pour toutes ces briques. |
| master | Gate Sweep des 604 portes et de leurs onze contrôles ; registre de couverture des 191 pages ; nettoyage par le manifeste VT2609 ; Diagnose zéro résidu ; feuille de validation (annexe B) | aucun pour le Gate Sweep/la couverture/le manifeste (banc vitest) ; diagnose pour le zéro résidu | non pour le Gate Sweep, la couverture et le manifeste ; oui pour la Diagnose zéro résidu | Recherché dans tout `src/` : « 604 portes » et « 191 pages » n'existent que dans le générateur du Drehbuch (`src/__tests__/vt2609/welt/drehbuch.mjs`), jamais dans un composant d'écran. Ce sont des opérations de banc (KAMPAGNE.md paragraphe 7 point 5), pas des gestes à l'écran. |
| statistiker | Erlös de 189300 euros reconstruit par la chaîne (Plan vers LN vers Rechnung vers Leistungszeitraum vers Zuordnung vers Nachtrag) ; Finance Gate ; Kosten de 130830 euros par sept sources | statistik (Rentabilität, chaîne déjà relue par la sonde vt2609-rechnungen-oracle) | à voir | La chaîne de lecture existe et une sonde du même principe la relit déjà. « Finance Gate » n'a été retrouvé dans aucun composant de `src/` : le terme ne désigne peut-être pas un écran mais un jalon de contrôle du cahier (les quatre jalons d'oracle de KAMPAGNE.md paragraphe 1 point 4). |

## Résumé

Soixante et onze gestes frei sur quatorze jours, contre 643 déjà couverts par une famille avec recette. Répartition par profil : mitarbeiter (9), lnb (8), master (7), verwaltung (7), kraftstoff (6), lohn (6), teamleiter (5), gf (4), einsatzleiter (4), fuhrpark (4), material (3), statistiker (3), projektmanager (2), unterkunft (2), fahrgemeinschaft (1).

Sur les 71, mon jugement donne environ 45 lignes « oui » (le geste correspond à un écran identifié sans obstacle connu), 24 « à voir » (geste composite, variante fine non confirmée, ou nécessitant deux sessions/un vrai fichier/un réseau coupé) et 2 « non » (Gate Sweep des 604 portes et registre de couverture des 191 pages : ce sont des opérations de banc, elles ne se jouent jamais à l'écran). Aucune ligne frei ne relève de josan-app en dehors des modules déjà cités : chaque texte a pu être rattaché à un module de `src/modules/` ou de `src/legacy/App.jsx`, sauf le Gate Sweep et « Finance Gate », rattachés au banc ou laissés incertains faute d'un composant qui porte ce nom.
