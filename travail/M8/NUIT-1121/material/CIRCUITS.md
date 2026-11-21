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
