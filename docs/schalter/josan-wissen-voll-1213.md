# josan:wissen_voll_1213 — Josan voll (Z1, 13.12.2026)

**Ordre de la propriétaire (13.12.2026)** : « le Josan assistant n'est pas complet… il doit être voll… il ne lit pas tout ».
Concept Zwilling 1213, chapitre 7 (Josan-Assistent : « répond sur toute la boucle ») et raccordement 7 (« une seule voix »).

- **AN** : une phrase que les neuf familles d'hier ne reconnaissent pas passe par `lib/assistent/wissen/stellen.js`.
  Josan reconnaît le domaine de l'app nommé (six langues) et l'intention : combien, ouvert, quand, où, qui, risque, heures perdues, aperçu.
  Il vérifie le droit par la vue du menu (`ansichtenVon`), puis lit ce que l'app a déjà chargé :
  - le monde de la file : `fileWelt` ;
  - les données du plan : `welt.data` ;
  - les sources que `useWissenQuellen` lit une fois en lecture seule : `welt.wissen`.

  Sans domaine nommé, « Was ist offen? / Überblick » rassemble tous les domaines du profil. « Was kannst du? » nomme les domaines lisibles.
- **AUS** : le refus « nicht erkannt » d'hier, mot pour mot. Aucun appel de source.
- **Interdits** :
  - aucun montant ni taux de paie, aucune donnée de paie individuelle ; du Lohn, seuls le type d'anomalie et le rôle ;
  - aucune donnée de santé ;
  - aucune écriture : Josan écrit par les Aufträge, après « Ja ».
- **Retour** : `read_from["josan:wissen_voll_1213"]` ≠ « an ».

## Groupe kaufmaennisch

Fichiers : `src/lib/assistent/wissen/gruppe-kaufmaennisch.js` (16 domaines, lecteurs purs), `src/modules/assistent/wissen/quellen-kaufmaennisch.js` (8 sources en lecture seule, chargées à la demande, `undefined` sans la vue, `null` sur échec), banc `src/lib/assistent/wissen/__tests__/gruppe-kaufmaennisch-1213.test.js`.

| id | vue (droit) | source |
|---|---|---|
| `kf_projekte` — Projekte und Aufträge (statut, Besetzung, Fristen 14 j, LV-Alarm) | projekte | `kfProjekte` (projekteRepository.liste) · `projektIstRand(welt.data.weeks)` · `welt.file.lvAlarm` |
| `kf_nachtraege` — Nachträge (statuts, liegengeblieben) | projekte | `kfProjekte` (nachtraege) · `nachtragUebersicht` (comptes et durées seulement) |
| `kf_projektierung` — dossiers par Zustand, à prüfen, Geltung | projekte | `kfProjektierung` (projektierungRepository.auflisten) |
| `kf_anforderungen` — Anforderungen an Mitarbeiter (offen, überfällig) | showroom | `kfAnforderungen` (anforderungenRepository.lesen) · `anforderungenAnsicht` |
| `kf_ln` — LN fehlend, abgelehnt, zu prüfen | ln | `welt.file` (lnLeistungOhneNachweis, lnFehlt, lnAbgelehnt2x) · `welt.lnState` (mapStatus) |
| `kf_ln_postfach` — LN-Postfach et radar des LN attendus | ln | `welt.file` (les 7 sources du Postfach) |
| `kf_ln_pruefscore` — LN reçus qui s'écartent du plan | ln | `kfLnPruefscore` (constats `ln_pruefscore` de l'état Zwilling, mémoire de l'appareil) |
| `kf_monatsabschluss` — statut du mois et points bloquants, sans montant | lohnmonat | `kfAbschluss` (statut seul, jamais le Schnappschuss) · `welt.file.monatNichtAbschliessbar` |
| `kf_lohn_pruefung` — types d'anomalie et rôle responsable | lohn | `PRUEF_URSACHE` (sans `vorschuss_*`) · nombres de `welt.file` (lohnIstAbweichung, lohnAbrechnungUngesehen) |
| `kf_kennzahlen` — heures planifiées, faites, Abdeckung (entreprise, chantier) | monat, quartal | `welt.data.weeks` (weekEinsaetze) |
| `kf_notation` — Notenvorschläge, Schuldfragen, Stellungnahmen ouverts, sans nom | notation | `kfNotation` (notationRepository.uebersicht, aminci) |
| `kf_audit_probe` — dernières Audit-Proben (score, Lücken) | auditmappe, projekte | `kfAuditProbe` (radarLageLesen, sous `smart.radar_lage` et `sonder.smart_radar`) |
| `kf_pflichten` — Pflichten vor dem Einsatz non couvertes, sans personne ni pièce médicale nommée | dokumente, auditmappe, qmcockpit | `welt.file.pflichtVorEinsatz` |
| `kf_qm` — les espaces du QM (sans « Abweichungen », famille existante) | qmcockpit | `qmLage(welt.file)` |
| `kf_verlauf` — dernières actions sur 7 jours, sans le Lohn | verlauf | `kfVerlauf` (verlaufListe, aminci) |
| `kf_rechnungen` — chantiers actifs sans facture (statut seul) | finanzen, ln | `welt.file.rechnungFehlt` · `rechnungOffenListe` |

Non couvert : Lexoffice (ce sont les Tankbelege du Kraftstoff, hors de ce groupe) ; le LN-Prüfscore n'est lu que si l'état Zwilling (`zwilling:ein_zustand_1213`) est allumé et que le panneau l'a publié.

## Groupe zwilling

Josan est la voix du Zwilling (concept Zwilling 1213, ch. 7, raccordement 7). Fichiers : `src/lib/assistent/wissen/gruppe-zwilling.js`, `src/modules/assistent/wissen/quellen-zwilling.js`, banc `src/lib/assistent/wissen/__tests__/gruppe-zwilling-1213.test.js`.

| id | vue (droit) | source(s) `welt.wissen` | ce que Josan répond |
|---|---|---|---|
| `zwilling_stundenkette` | `gfcockpit` | `zwillingSoll` (`sollLesen`) + `welt.data.weeks`, `welt.lnState`, la file | « Wo verlieren wir diese Woche Stunden? » : la Lücke, le goulot, les maillons qui perdent le plus avec leur profil titulaire, les conditions en heures bloquées (étape 3, `wochenMessen`, `ketteSumme`, `bedingungenMessen`) |
| `zwilling_vorausblick` | `lage` | `zwillingAblaufKontrolle` (`ablaufKontrolleLesen`) + `bedarfsprognose` sur `welt.data` | « Was droht? / Was kommt? » : écarts des Abläufe avec « Warum », semaines à découvert sur 4 semaines (étape 6) |
| `zwilling_mein_offen` | `lage` | la file (`entscheidungenFuer`), `zwillingMeinZwilling`, `zwillingMeineAblaeufe`, `zwillingKatalog`, `zwillingZustand` | « Was ist für mich offen? » : Kompass, étapes d'Ablauf et Aufträge, étapes du catalogue, Vertretung du jour (étapes 1 et 2) |
| `zwilling_regler` | `lage` | `zwillingRegler`, `zwillingAutonomie` (`reglerPorten`) | objectifs Ist/Soll, Stufe d'autonomie (ligne nommée comprise), scénarios en attente ; « Was wäre wenn » : renvoi vers `FACH.SIMULATION` (le simulateur commun `zwilling_szenario_vorschau` demande des entrées, il n'est pas lisible d'avance) |
| `zwilling_erfahrung` | `lage` | `zwillingLehren` (`lehrenRepository.liste`) | les leçons qui valent pour les chantiers de la semaine, ou pour le chantier nommé (`lektionenFuerLage`) |
| `zwilling_ketten` | `lage` | `zwillingKetten` (`kettenRepository.liste`) | ce qui court, ce qui attend ce profil, ce qui attend les autres profils (`kettenLage`) |
| `zwilling_netz` | `lage` | `zwillingMeinZwilling` (`tagesberichtRepository.meinZwillingLesen`) | Signale, Aufträge, étapes, Vertretung (fonctions seulement, aucun nom) |
| `zwilling_bilanz` | `koord` | `zwillingBilanzWochen` (`bilanzRepository.wochen`) + la file | la Bilanz de la semaine en cas ; les heures sauvées : dites « noch nicht gemessen » (aucune source ne les compte aujourd'hui) |
| `zwilling_diagnose` | `lage` | toutes les sources ci-dessus | les parties du Zwilling allumées, lues, leur fraîcheur (`frische`, « veraltet » après 24 h) |

- Clé du Zwilling éteinte, refus du serveur ou vue absente : la source vaut `null`, Josan dit « nicht gelesen ».
- Les faits protégés (`ZWILLING_GESCHUETZT`, `GESCHUETZT` de l'étape 2, Arbeitsunfall) ne sont ni recopiés ni comptés.
- Aucun montant, aucun taux, aucune donnée de santé ; un titulaire est toujours un profil.

## Groupe ressourcen

Fichiers : `src/lib/assistent/wissen/gruppe-ressourcen.js`, `src/modules/assistent/wissen/quellen-ressourcen.js`, banc `src/lib/assistent/wissen/__tests__/gruppe-ressourcen-1213.test.js`.

| id | vue (droit) | source |
|---|---|---|
| `fuhrpark_fahrzeuge` | `fzliste` | `wissen.r_fuhrpark` (fuhrparkRepository.uebersicht) |
| `fuhrpark_zuordnung` | `fzzuord` | `wissen.r_fuhrpark` ; `file.fahrzeugBedarf` pour l'aperçu |
| `fuhrpark_tuev` | `fzwartung` | `wissen.r_fuhrpark` (wartungFaellig), repli `file.fahrzeugTuevLaeuftAb` |
| `fuhrpark_anfragen` | `fzpostfach` | `wissen.r_fuhrpark` (fahrzeugAnfragen, pannes) |
| `fuhrpark_fuehrerschein` | `fzfuehrerschein` | `file.fuehrerscheinLaeuftAb` + `wissen.r_fuhrpark.fuehrerscheine` |
| `kraftstoff_anfragen` | `fuel` | `wissen.r_kraftstoff` (leitstand, anfragen seules), repli `file.kraftstoffOffen` |
| `kraftstoff_belege` | `fuel` | `wissen.r_kraftstoff` (belegFehlt), repli `file.belegeFehlen` |
| `kraftstoff_plausibel` | `fuel` | `wissen.r_kraftstoff` (plausibilitaet) : la stufe, jamais le montant |
| `unterkunft_betten` | `unterkunft` | `wissen.r_unterkuenfte` (bettenListe, belegungAm, maUnterkunftAm) |
| `unterkunft_fehlt` | `unterkunft` | `file.unterkunftFehlt` |
| `fahrgemeinschaft` | `fahrgemeinschaft` | `wissen.r_fahrgemeinschaften` (freiePlaetze) + `file.fahrtNachPlanaenderung` |
| `material_bestand` | `material` | `wissen.r_material` (artikelStand) + `file.materialNichtBereit` |
| `material_nachbestellung` | `material` | `wissen.r_material` (bestandNiedrigNotifikationen) |
| `material_ausgabe` | `matverfolgung` | `wissen.r_material` (traegerAnteile = qui tient quoi) + `file.materialRueckgabeUeberfaellig` |
| `dokumente_ablauf` | `dokumente` | `wissen.r_verwaltung` (laeuftAbListe) |
| `dokument_auffaelligkeiten` | `datencenter` | `file.dokumentAuffaelligkeiten` |
| `postfach` | `postfach` | `wissen.r_postfachOffen` (offenePflicht, compteur) + `wissen.r_postfachStatus` + `data.weeks` (postfachBaustellen) |
| `pflicht_vor_einsatz` | `dokumente` | `file.pflichtVorEinsatz` |
| `qualifikationen` | `dokumente` | `wissen.r_verwaltung` (Schein, Prüfungsnachweis) + `file.maNichtPlanbar` (nombre) |
| `stamm_mitarbeiter` | `stamm` | `data.stammdaten.mitarbeiter` : noms et fonctions |
| `stamm_funktionen` | `stamm` | `data.stammdaten` + `wissen.r_verwaltung.maFunktionen` |
| `stamm_baustellen` | `stamm` | `data.weeks` (aktiveBaustellenNamen), noms des `baustellenAdr` |
| `stamm_kunden` | `stamm` | `data.stammdaten.kunden` + clients standard |

- Les grands domaines passent un sous-sujet au lecteur voisin, par exemple « Fahrzeuge … TÜV » ou « Material … nachbestellen ». Le droit du voisin est vérifié de la même façon.
- Un chargeur ne lit que pour un profil qui a la vue du domaine ; sinon il rend `null`.
- Les données de paie ne passent pas : ni les comptes ni les Lohnabzüge du Kraftstoff.
- Les données de santé ne passent pas :
  - les types « medizinisch » sont retirés à la source ;
  - un titre de Pflicht qui laisse lire une donnée de santé devient « vertraulicher Nachweis ».
- Stammdaten : jamais d'adresse, de téléphone ni de date de naissance.
- Hors champ : `modules/geraet`. Il porte les autorisations de l'appareil (caméra, micro), pas du matériel ; l'équipement est lu par Material. L'écran « Speicher » n'est pas lu : il range des fichiers de paie et des certificats d'arrêt de travail.

## Groupe betrieb

Fichiers : `src/lib/assistent/wissen/gruppe-betrieb.js` (domaines, lecteurs purs), `src/modules/assistent/wissen/quellen-betrieb.js` (sources en lecture seule), banc `src/lib/assistent/wissen/__tests__/gruppe-betrieb-1213.test.js`.

| id | vue (droit) | source | ce que Josan dit |
|---|---|---|---|
| `meine_schicht` | — (soi-même) | `welt.data` (ou `welt.maWochen`), `nextShifts` | prochaine Schicht, Schicht d'un jour, lieu, Treffpunkt sur « wo » |
| `meine_antraege` | — (soi-même) | `welt.antraege` + `betriebSonstigeAntraege` | statut de ses Anträge ; Krankmeldung en nombre seul |
| `schichten_unbesetzt` | `plan` | `welt.data`, `offenePosten`, `sollLueckenDerWoche` | postes sans personne, manques de Sollbesetzung (dès aujourd'hui ou au jour nommé) |
| `schichten_problem` | `plan` | `welt.data`, `problemSchichten` | Schichten en Problem |
| `wochenplan` | `plan` | `welt.data`, `weekEinsaetze` | qui est planifié un jour, par Kasten et Spur F/T/S/N ; semaine en chiffres (hors aperçu) |
| `abwesenheit` | `abwesenheiten`, `urlaubverw` | `welt.antraege` | Urlaub ouverts/décidés, absents du jour ; Krankmeldung en nombre seul, sans nom ni motif |
| `antraege_sonstige` | `antr` | `betriebSonstigeAntraege` (`sonstigeAntraegeRepository.uebersicht`) | Tausch et Vorschuss en attente ; aucun montant |
| `zeitmeldung` | `antr` | `welt.antraege` (`nachmeldung`, `reklamation`) | Zeitmeldungen à examiner, sans motif |
| `bestaetigung` | `unbest`, `bestaetigungen` | `welt.file` (`schichtUnbestaetigt` / `bestaetigungOffen`) | Schichten non confirmées |
| `zeitbefund` | `durchfuehrung` | `betriebZeitbefunde` (`zeitbefundRepository.list`), `wasFehlt` | Ist-Zeit manquante sur le Stundenzettel, Ist non tranchée, présence ouverte (mois courant) |
| `durchfuehrung` | `durchfuehrung` | `betriebDurchfuehrung` (`durchfuehrungRepository.list`), `arbeitsliste`, `bilanz` | Schichten terminées sans Konstat |
| `bautagebuch` | `dokumentation`, `durchfuehrung` | `betriebBautagebuch` (`bautagebuchRepository.liste`, sous `doku:bautagebuch`) | jours de chantier passés sans Bautagebuch, Behinderungen |
| `mein_tagesbericht` | — (soi-même) | `betriebTagesbericht` (`tagesberichtRepository.lesen`, sous `tagesbericht:modul`), `monatsKennzahlen` | jours du mois non saisis |
| `abteilungsberichte` | `berichte`, `koord` | `betriebKoordination` (`koordinationRepository.uebersicht`) | Berichte neu / in Bearbeitung |
| `aufgaben` | `todos`, `todosall` | `betriebKoordination`, `meineTodos`, `istUeberfaellig` | Aufgaben ouvertes, en retard, bloquées (toutes avec `todosall`, sinon les siennes) |
| `entscheidungsliste` | `entscheidungen`, `koord` | `welt.file`, `entscheidungenFuer` | la file des décisions du profil (hors aperçu) |
| `einsatzsteuerung` | `cockpit`, `koord` | `welt.data` + `welt.file` | le « zu tun » de la semaine (hors aperçu) |
| `nachrichten` | `msgs` | `betriebMitteilungen` (`state:msgs`), `betriebPostfach` (`chatRepository.abteilungPosteingang`) | nombre de non lus seulement |
| `benachrichtigungen` | — (soi-même) | `betriebGlocke` (`notificationsRepository.list`) | nombre de non lues, dont kritisch / wichtig |

Limites connues :
- La porte des domaines ne passe qu'après les familles d'hier : « Wer arbeitet morgen? » reste à `tageslage`, et toute phrase en « fehlt / manque » reste à `was_fehlt`. Les exemples du groupe évitent ces mots.
- L'écran Heute du Mitarbeiter passe `kontext.drole = null` et ni `data` ni sources : la porte refuse un domaine `ansicht: null` sans `drole`, et `useWissenQuellen` ne lit rien. `meine_schicht` lit `welt.maWochen` si l'hôte le passe un jour. Aujourd'hui, le Mitarbeiter garde la réponse d'hier (`maAntwort`).
- `betriebMitteilungen` lit `state:msgs` par `sGet` : aucun repository n'existe pour ce magasin.
