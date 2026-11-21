# M8.material — circuits (tenu à chaque RENDU ; dernière mise à jour 2026-11-21T00:33Z)

Légende de l'état : « sain (lu) » = code lu en entier pour ce circuit · « sondé » = sondage ciblé (cloches, dates UTC/Berlin, textes allemands, bancs du module), pas une lecture ligne à ligne · « défaut → lot » · « non corrigé ».

| module | circuit | état |
|---|---|---|
| (transversal) | bancs à date fixe 22.11 → 31.12 | FAIT — liste rendue (BANCS-DATE-FIXE.md) : 1 banc, uk11 (Unterkunft), rouge le 01.12 ; second passage « nuit du 01.12 » en cours |
| material | « Nicht erhalten » : signalement MA → tâche Materialverwaltung → remise → fermeture | DÉFAUT → lot m8/nuit-material-nichterhalten-1121 (rendu, 2e tête cfdd8b6e) |
| material | Ausgabe / Übergabe (Lager) → cloche MA → annehmen / Teilannahme / ablehnen → cloche Lager | sondé : chaque geste a sa cloche dans les deux sens (repository.js l. 1051, 1391, 1513, 1815, 2025, 2169, 2286, 2456) ; pas de défaut prouvé |
| material | Rückgabe MA → Prüfung → Freigabe / Ablehnung → cloche MA | sondé : cloches présentes (l. 1922, 2025, 2169) ; pas de défaut prouvé |
| material | Verlust melden (MA) → Materialverwaltung → décision → cloche MA | défaut → lot m8/nuit-verlust-glocke-1121 @7cec971d0f (clé material:verlust_entscheid_glocke_1121, AUS ; banc client 11/11, banc PGlite 2/2, chaîne LAUF 4 verte) ; rendu zmv2 + nclu + qyvj (priorité de la cloche du bureau sous la clé) |
| material | Bedarf demandé par le travailleur | pas de tel geste dans l'app : le besoin vient du plan (planBedarf / lagerBedarf) ; côté MA, seuls « Nicht erhalten » et « Verlust melden » existent |
| material | Mietmaterial : fin de Baustelle, signaux, Kaution | R9 de material:miete_ende_projekt_abschluss : PASS (réserve A levée, réserve B héritée) ; banc p084-05 chez F3 |
| anschlaege | publication → lecture / « gelesen » → retour au Brett | sondé : validité « gültig bis » en heure locale de l'appareil (cohérent), textes allemands ; pas de défaut prouvé |
| arbeitsunfall | déclaration MA → cloches Verwaltung + Einsatzleiter → Verbandbuch | DÉFAUT → lot m8/nuit-verbandbuch-tag-1121 (rendu) ; reste sondé |
| pflichten | Deckung (écran de couverture) | sondé : aucune horloge, aucune cloche propre ; pas de défaut prouvé |
| audit (QM) | Parcours, Korrekturen, Nachfassen → cloche « dispo:<profil> » | sondé : dates par berlinTag, cloche adressée au rôle ; pas de défaut prouvé |
| erfahrung | Lehren | sondé : dates par berlinTag ; pas de défaut prouvé |
| notation | Stellungnahme : demande → cloche MA → réponse → cloche du demandeur → décision → cloche MA | sain (lu) : les quatre temps ont leur cloche, la demande se retire à la réponse (repository.js l. 123, 776, 782, 963) |
| navigation / schale | menu par profil | sondé : 7 fichiers de schale sont du code NON monté (banc faute-a2-modules-05) ; le vrai menu vit dans lib/menue.js et roles.js, hors de mes modules ; vu à l'écran pour le profil Material (R9) |
| gemeinsam | Postfach partagé, navigation de module | sondé : les 2 Postfach reçoivent le jour ; arithmétique de semaines en UTC voulue ; pas de défaut prouvé |
| tutorial / tutorial-integriert | visites guidées | sondé (textes) ; bancs du module joués au passage « nuit » (01.12 et 01.01.2027, 00:30 Berlin) : 0 rouge |
| PSA (dans verwaltung/repository.js l. 3069–3400) | catalogue → Bestellung fournisseur → geliefert → Lieferung stornieren / Papierkorb | lu : circuit du bureau seul (aucune remise au travailleur, donc aucun retour dû au MA) ; constats non corrigés, hors lot : 11 cloches en priorité « normal » (hors vocabulaire info / wichtig / kritisch) et 12 cloches ATTENDUES par le geste (`await notificationsRepository.sende`, sous try/catch) — non prouvé qu'un réseau mort retient le geste |
| (transversal) | passage « nuit » des 300 bancs restants du périmètre | FAIT : 0 rouge aux deux instants (2870 essais chacun) |
| (transversal) | monde des bancs navigateur (welt.mjs) après le 03.01.2027 | défaut de banc → lot m8/nuit-bankwelt-woche-1121 (rendu c8na) |

## RELÈVE 2 — état à 2026-11-21T03:31Z (remplace les lignes « sondé » ci-dessus pour les circuits nommés)

Légende : « lu ligne à ligne » = chaque ligne du geste, de sa cloche et de son retour, lue · « lu (gestes et cloches) » = toutes les écritures et émissions du module relevées par lecture, écrans non relus ligne à ligne · « NON relu » = reste à faire.

| module | circuit | état |
|---|---|---|
| material | AUSGABE / ÜBERGABE : bewegungBuchen, transferBuchen, uebergabeBestaetigen, fehlschlagVerbuchen / Aufheben, ausgabeStornieren, stornoAufheben, bewegungMengeKorrigieren, annahmeKorrigieren (repository.js l.920–2520) ; porte serveur uebergabeTuer.js ; écrans du travailleur MaterialMa.jsx, MaterialBlattUebergabe.jsx, materialUebergabe.js ; fabricants de cloches (ereignisse.js l.690–1140) ; sentinelle MaterialWaechter.jsx l.60–200 ; glocke_senden et glocke_zurueckziehen (SQL) | lu ligne à ligne. DÉFAUTS → lots : material-ausgabe-glocke @253207d23b (2e sortie identique ne sonnait pas) · material-storno-wartet @6df7c56841 (le Storno attendait sa cloche et figeait la file). NON CORRIGÉS : n°76 cloche du Lager bloquée après une Mitnahme par QR (E1 ②, banc rouge au bus, 0 ligne en prod, rien cette nuit) · n°81 charge-glocke (Annahme korrigiert + reliquat d'un Transfer sans cloche) : OUI de M6 sous material:charge_glocke_1121, PAS ENCORE CODÉ. Hors ligne (porte : « Keine Verbindung — die Antwort ist NICHT gesendet »), double appui (même réponse rendue, réponse contraire refusée et nommée), deux onglets (« inzwischen beantwortet ») : sains. |
| material | écran du bureau MaterialVerfolgung.jsx (1807 l.) et ancien écran MaterialMaBereich.jsx (747 l.) | lu pour les gestes de ces circuits seulement (l.130–180, 520–570 ; appels relevés par grep) — NON relu ligne à ligne |
| material | RÜCKGABE : rueckgabeEinreichen, rueckgabeEntscheiden, rueckgabeNeuEntscheiden (repository.js l.1874–2172) ; retour direct au comptoir (bewegungBuchen typ rueckgabe) ; relance « Rückgabe fällig » (sentinelle : posée ET retirée par le soll, id au jour de seit) | lu ligne à ligne. DÉFAUT → lot material-rueckgabe-glocke @6966f5fd80 (n°80, clé material:rueckgabe_pruefung_glocke_1121 AUS : « Material-Rückgabe prüfen » tombe à la décision ; retrait par un autre compte prouvé au PGlite). rueckgabeTuer.js (280 l., file hors ligne) : lu pour le rejeu de la cloche seulement. |
| anschlaege | publication → cloche → « Gelesen » → retour ; rappel ; modification ; suppression (hooks.js entier ; fabricant anschlagNotif) | lu ligne à ligne (hooks.js). DÉFAUT → lot anschlag-glocken @e438785234 (n°86 : 2e « Erinnern » et 2e « Anschlag geändert » ne sonnaient pas). n°87 (useAnschlaege attend ses cloches, l.169, 200, 208, 229, 234) : OUI de M6, PAS ENCORE CODÉ. logic.js (684 l.), repository.js (600 l.) et les 4 écrans : NON relus ligne à ligne. |
| pflichten | PflichtenDeckung (écran de couverture, monté dans VerwaltungBereich) | lu (gestes et cloches) : aucun circuit bureau ↔ travailleur — aucune écriture, aucune cloche, un seul geste délégué à l'hôte (onNachweisAnlegen). Sain pour ce mandat. |
| audit (QM) | Erklärung : erklaerungAnfordern → cloche MA → erklaerungAbgeben → cloche QM ; erklaerungZurueckziehen (src/lib/audit/nichtkonformitaeten.js l.903–1010) ; écrans MaNkErklaerungen.jsx, MaAbweichungMelden.jsx (gestes) | lu ligne à ligne (les trois portes). DÉFAUT → lot qm-erklaerung-glocke @c561807847 (clé qm:erklaerung_glocke_faellt_1121 AUS). |
| audit (QM) | Nachfassen (nachfassen.js, nachfassenRepository.js) : relances vers dispo:<profil>, id numéroté par relance | lu (gestes et cloches) : ne va pas vers un travailleur ; re-sonne (id par numéro). CONSTAT : prioritaet « normal » (hors vocabulaire, lu « info » par le serveur) l.97, 151 ; de même nichtkonformitaeten.js l.579, 681, 1002. Reste du registre NK (1232 l.) et parcours.js : NON relus. |
| erfahrung | Lehren (3 gestes : lehreSchreiben, lehreSchliessen, lehreWiederoeffnen) | lu (gestes et cloches) : gestes du bureau seuls, aucune cloche, rien vers un travailleur. Sain pour ce mandat. |
| gemeinsam | composants partagés | lu (gestes et cloches) : aucune écriture, aucune cloche. Sain pour ce mandat. |
| navigation / schale | droits par profil et textes allemands des entrées qui mènent aux écrans ci-dessus | NON relu (aucune écriture ni cloche : grep). À faire par la relève 3. |
| tutorial / tutorial-integriert | visites guidées (textes) | NON relu (aucune écriture ni cloche : grep). À faire par la relève 3. |
| (constat) notifications, chemin KV seul | _kvBackend.sendeAlle remplace une entrée changée sans oublier son « gelesen » (sende le fait) | n°88, noté par F3, rien cette nuit (la prod est en tables). |

## RELÈVE 3 — état à 2026-11-21T04:01Z (remplace les lignes « NON relu » de la relève 2)

| module | circuit | état |
|---|---|---|
| audit (QM) | Erklärung, condition de M6 (n°89) | RENDU : m8/nuit-qm-erklaerung-glocke-1121 @b375a5d7f1 (7edf29b48b + 1 commit de lint, comportement identique) — sous AUS la porte rend la promesse d'origine (===), témoin d'identité au banc. |
| anschlaege | useAnschlaege n'attend plus ses cloches (n°87) | RENDU : m8/nuit-anschlag-glocken-hintergrund-1121 @cd10ff6a12, empilé sur e438785234, sans clé. |
| anschlaege | repository.js (600 l.), logic.js (684 l.) : lus en entier (code, hors commentaires). Écrans : MaAnschlaege.jsx, AushangWarnung.jsx, MappeAushaenge.jsx lus en entier ; SchwarzesBrett.jsx lu pour ses gestes (chaque geste a son try/catch et son toast allemand). | sain, sauf UN DÉFAUT NON CORRIGÉ (banc rouge au bus : bancs-rouges/anschlag-lesung-zwei-uhren.test.js) : la signature « gelesen & verstanden ✓ » se compare à l'instant du dernier changement de fond, et les deux instants viennent de DEUX horloges d'appareils — bureau en avance (ou téléphone en retard) : la signature est écrite, pas comptée, le bouton revient sans un mot. = n°94 : NON CORRIGÉ — DÉCISION DU PROPRIÉTAIRE (verdict de M6, 04:03Z : voie (a) refusée, voie (b) portée au propriétaire, rien cette nuit ; le banc rouge reste au bus tel quel). Constat mineur : retirer une signature (« Lesebestätigung zurücknehmen ») ne re-sonne pas chez le Mitarbeiter ; l'avis redevient « neu » dans son Brett et dans « Aushänge zu bestätigen » — pas une rupture. |
| material | MaterialMaBereich.jsx (747 l.) hors Ausgabe / Rückgabe | lu (gestes) : QR (« Artikel nicht gefunden (QR veraltet?) »), Mitnahme, Rückgabe, pièce jointe — chaque geste a son toast. onPlanMengeAendern (la Mitnahme qui corrigerait la quantité du Wochenplan) : la coque ne passe PAS updateWeek au monde du Mitarbeiter (App.jsx l.3292, « un monde par session ») → aucune écriture du plan, aucun refus à l'écran (la porte du plan refuserait ce profil : vérifié à la sonde). Sain. |
| material | MaterialVerfolgung.jsx (1807 l.), écran du bureau | lu (gestes et cloches) : 16 portes appelées, toutes relevées ; hors des circuits déjà lus ligne à ligne restent bewegungLoeschen / bewegungenLeeren (admin, motif obligatoire, mois clos refusé ; la cloche « Material übernommen » devenue orpheline tombe par la sentinelle MaterialWaechter l.160–162), verlustBuchen (charge qui BAISSE : pas de cloche, la sentinelle retire), vorschlagEntscheiden (cloche au bureau). Pas de défaut prouvé. Non relu ligne à ligne : le rendu (tableaux, filtres). |
| audit (QM) | reste du registre NK (nichtkonformitaeten.js, 1232 l.) | lu (portes et cloches) : toutes les cloches vont à dispo:<rôle> (melde, un lot) sauf la demande d'explication (ma:<id>) ; un Mitarbeiter peut sonner dispo:<rôle> (glocke_senden : inchangé par les droits du 07.11). Constats : le Mitarbeiter qui signale un écart ne reçoit rien à la clôture (fonction absente, pas une rupture) ; prioritaet « normal » l.579, 681, 1002 (déjà noté). Sain pour ce mandat. |
| audit (QM) | parcours.js (397 l.) | lu (fonctions exportées) : logique pure du dossier d'audit, aucune écriture hors korrekturZuweisen (vers le registre), aucune cloche, rien vers un travailleur. Jours par berlinTag ; un repli isoDay(new Date()) l.151 (jour de l'appareil). Sain pour ce mandat. |
| navigation / schale | NavFaden, Tastenblatt ; schale : zaehler, startWahl, startadressen, mitteilung-themen, wochenziel, qcmP1Schirm, anker + 4 composants | lu (logique des fichiers MONTÉS, hors commentaires) : fonctions pures, droits lus de roles.js (ansichtenVon, istProfil), aucune écriture, aucune cloche. Non montés (0 import) : gruppen.js, mobbar.js, zeitumstellung.js. Textes allemands : aucun mot français ni interne (grep des chaînes affichées). Sain. |
| tutorial / tutorial-integriert | visites guidées | lu (chaînes affichées des 6 écrans : allemand propre, « Nichts wird gespeichert, niemand bekommt eine Meldung ») ; aucune écriture ni cloche. Les 1040 lignes de chapitres (kapitel/*.js) : sondées par grep (aucun mot interne), pas relues phrase par phrase. |
| material | n°81 charge-glocke (Annahme corrigée vers le haut ; reliquats de Transfer) | RENDU : m8/nuit-material-charge-glocke-1121 @48c8f82623, empilé sur 6966f5fd80, clé AUS material:charge_glocke_1121 (banc client 20/20, PGlite 2/2, 205 voisins verts). LIMITE : le reliquat né de la réponse du DESTINATAIRE (session Mitarbeiter) ne sonne pas — glocke_senden refuse ma:<un autre> ; voie serveur plus tard. |

PÉRIMÈTRE CLOS (relève 3) : aucun circuit « pas encore lu ». Restent ouverts, hors de cette nuit : n°76 (voie serveur), n°88 (KV seul), n°94 (propriétaire), reliquat ② du n°81 depuis une session Mitarbeiter (voie serveur).

## Relève 4 — n°158 « un geste n'attend pas sa cloche » (base N2 7bb3913653)
| module | circuit | état |
|---|---|---|
| projekte (QM) | qmFreigabe : freigabeErteilen / freigabeZurueckziehen attendaient `await melde(…)` (prouvé : 4 rouges porte muette) | défaut → lot `m8/nuit-qm-freigabe-glocke-hintergrund-1121` @a512bca5d9, sans clé, file ordonnée borne 4 s |
| unterkunft | repository.js : poses (`melde`, `meldeAlle`) et retraits (`zurueckziehen*`, `raeumeBettDoppelt`) attendus par le geste (prouvé : 9 rouges porte muette) | défaut → lot `m8/nuit-uk-glocke-hintergrund-1121` @29bb76fe23, sans clé, file ordonnée borne 4 s ; 16 bancs existants gagnent la ligne d'attente |
| unterkunft | même motif hors du fichier du lot : aufenthaltEntfernen.js l.44/50, elPrime.js l.152, kautionSchluessel.js l.83 | non corrigé (hors périmètre du n°158, signalé dans le RENDU) |
| statistik | befunde.js : les six portes attendaient `await melde(…)` (prouvé : 6 rouges porte muette) | défaut → lot `m8/nuit-stat-befunde-glocke-hintergrund-1121` @a25047cd2a, sans clé, file ordonnée borne 4 s ; aucun banc existant à adapter |

PÉRIMÈTRE CLOS (relève 4) : les trois fichiers du n°158 attendaient vraiment leurs cloches ; trois lots rendus, indépendants (merge-tree 0 entre eux).

## Relève 4, complément — n°212 (accordé par M6)
| module | circuit | état |
|---|---|---|
| unterkunft | aufenthaltEntfernen.js l.44/50, elPrime.js l.152, kautionSchluessel.js l.83 : le geste attendait sa cloche (prouvé : 4 rouges porte muette + ordre perdu entre deux files) | défaut → lot `m8/nuit-uk-glocke-hintergrund-reste-1121` @c4b129b563, empilé sur 29bb76fe23, sans clé, UNE file (glockenReihe.js) |
| unterkunft | bettGlocke.js l.24 : retraits en série dans UN appel de la file (borne commune 4 s) | mesuré, non corrigé (attend le mot de M6) : premier retrait muet → jumeaux jamais retirés, pas de régression vs base |

PÉRIMÈTRE CLOS (relève 4, avec le n°212).
