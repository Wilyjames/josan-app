# RESTE NON FAIT DE L'APP — 12.11.2026 (prod 33 @8ccb1e3112)

Fait par M2.chef-preuves, en lecture seule, sans navigateur ni build. Ordre du propriétaire (A …5veu) relayé par M2.

## Méthode et limites (à lire d'abord)
- Source : docs/ANFORDERUNGEN-WORTLAUT.md (9 647 lignes), lue en 5 tranches en parallèle, puis comparée au code de la prod 33 (src/, supabase/, docs/schalter/) et au registre (registre/jetons.md du bus).
- Quatre états :
  - **NON FAIT** : rien dans le code ;
  - **PARTIEL** : une part manque ;
  - **AUS** : le code est livré, mais derrière un interrupteur éteint par défaut, jamais allumé en prod selon le registre ;
  - **« ? »** : un doute, la preuve n'a été ni trouvée ni réfutée.
- **Aucun ordre NON FAIT sûr n'a été trouvé.** Ce qui reste est surtout du code livré mais ÉTEINT (AUS) et quelques doutes.
- **Ce n'est PAS un relevé complet.** En 25 minutes, chaque tranche n'a vérifié qu'une partie de ses ordres. Les ordres non vérifiés sont nommés en bas : ils ne sont ni FAITS ni NON FAITS.
- Piège de méthode : dans le code, « n°X » désigne surtout une autre série (des défauts), pas les clauses du Wortlaut. Une preuve se juge sur le contenu, pas sur le numéro. AUDIT-TRACEABILITY.md ne couvre que les clauses 1 à 109.
- La prod est passée à 33a (@bcf6e6d236) pendant la lecture. Ce relevé vaut pour la 33, et la 33a ne touche pas les interrupteurs cités ici.

## A. Ordres livrés mais ÉTEINTS (AUS) — le plus gros du reste
| ligne Wortlaut (clause) | clause mot pour mot (courte) | état | preuve | compte proposé |
|---|---|---|---|---|
| 50 | « les notification qui concerne exclusivement un profil particulier ( tank , LN , lohn ) ne doivent etre recu que par le profil en particulier » | AUS | docs/schalter/sakra-empfaenger-nur.md (migr. 20261111421000) : un message LN adressé à une personne est lu par toute fiche Mitarbeiter ; koordination-anhang-glocke-wie-bericht.md. NB : le registre (11.11 ~15:45Z) note #34 sakra:empfaenger_nur et #21 EIN en prod ; à recouper. | M2 |
| 169 | « si le einsatzplnner dit qu il a bestätigen sur whassap ca overite toute ancienne decision » | AUS | « Ganze Woche abgelehnt » écrit aussi sur les Schichten finies ; bestaetigung/repository.js WOCHE_ABLEHNUNG_KOMMEND, docs/schalter/bestaetigung-woche-ablehnung.md | M1 |
| 235 (16) | « RELIER le Datencenter et la réclamation de LN AU CÔTÉ MITARBEITER » | AUS | « digital erfasst ✓ » refusé (42501) : src/modules/ln/maDigital.js, docs/schalter/ln-ma-digital.md (migration 306000/306100 : en prod ? à vérifier) ; « LN senden » reste ouvert après upload : ln-anforderung-schliessen.md | M2 |
| ~2690 (§6) / ~5880 (263) | « Sakra — Déposer le LN. » ; « LE LN DIGITAL … SE FAIT SIGNER DANS L'APP ET REVIENT SIGNÉ » | AUS / PARTIEL ? | même interrupteur ln_ma_digital ; étapes ② et ⑥ présentes (phasec/PhaseCSchirme.jsx:682, 694, 877) | M2 |
| 791 (156) | « LA CLÔTURE SUIT LE MOIS CALENDAIRE » | AUS (serveur) | l'app vérifie, pas le serveur : lohn-freigabe-monat-garde.md AUS (unterkunft-monat-garde : EIN au registre 15:45Z) | M2 |
| 698 (155) / ~3020 (§16) | « UNE FACTURE, UN CHANTIER, UNE SEULE AUTORITÉ » ; « Statistik reçoit la nouvelle recette » | AUS | src/lib/geld.js margeRechnungAnwenden, docs/schalter/wirtschaft-marge-rechnung.md | A.chef-lib |
| 42 / ~2900 (§12) | « celui qui s'occupe du matériel ajoute les statuts et s'occupe du matériel » ; retour matériel « Seulement à la validation : stock remonte » | AUS | material-uebergabe-tuer.md (refus d'Übergabe « dokumentiert » non enregistré, migr. 20261111428700) ; material-miete-zeilen.md (deux gestes Miete s'écrasent) ; material-rueckgabe-runbook.md (Rückgabe hors réseau) | M2 |
| 1556 (108) | « il faut un document exportable de l app … nouveau Profil … Projetkmanager » | AUS (en partie) | projekte-revue-1111.md : projekte:marge-ohne-erloes (P-15 « Marge gesichert: −… € » sans Erlös), projekte:pdf-ohne-namen (P-16 nom du MA sur le PDF client) | M1 |
| 1649/1660 (114, 115) | « le lohn manager doit avoir un übersicht de tout les vorschuss accorder » | AUS (resserrement seulement) | l'aperçu existe ; geld_sicht.vorschuss AUS (geld-sicht.md) | M2 |
| 3479 (143) / ~3897 (179) | « LE BÜRO EST UNE PAIE COMPLÈTE, ET ELLE NE SE MÉLANGE PAS À CELLE DU CHANTIER » | écran FAIT, serveur AUS | BueroTab.jsx, BueroKalender.jsx ; miroir « Gruppe 8 lohn_buero » resté kv : f2-gruppe8-lohn-buero.md, src/data/kvSpiegelKv4.js:72 | M2 |

## B. Doutes (PARTIEL ?) — preuve non trouvée, manque non prouvé
| ligne Wortlaut (clause) | clause mot pour mot (courte) | état | preuve | compte proposé |
|---|---|---|---|---|
| 1447 (152) | « il est payer si et seulement si il travaille ce jour la … mais pour le buro c est payer » | PARTIEL ? | src/lib/lnAbgleich.js:21 « Feiertag nicht gearbeitet : 8 h für Vollzeit » contredit « chantier non travaillé = rien » ; Büro conforme (lohn/buero.js:1186). Peut-être retournée par la clause 272 : à trancher. | A.chef-lib |
| 1126 (75) | « LES DOKUMENTTYPEN NE SONT PAS « JE FUNKTION » — UN PFLICHT-DOKUMENT … » | PARTIEL ? (AUS) | verwaltung/plansperreFunktion.js, plansperre-je-funktion.md AUS ; lien exact avec la clause à vérifier | M1 |
| ~2775 (§9) | « même le QR ne doit pas permettre de contourner le blocage » | PARTIEL ? | blocage TÜV dans Fahrgemeinschaft (logic.js:201-215) ; sur le chemin QR du Fuhrpark, grep QR+TÜV : seul repository.js:1913 (permis, pas TÜV) | M1 |
| ~3100 (§18) | « Créer un coût commun Fuhrpark et le pauschaliser … somme des répartitions = coût original » | PARTIEL ? | fuhrpark/kostenAnteil.js:151, 190 ; aucune garantie trouvée que la somme retombe au cent près | M1 |
| ~3220 (§23) | « Aucune permission du premier profil ne doit rester artificiellement active dans le second. » | PARTIEL ? | « Profil wechseln » existe (ma-profil/ProfilMaquette.jsx:726) ; purge des droits et de l'état d'écran au changement non vérifiée | A.chef-uniques |
| ~3245 (§25) | « UNE confirmation synchronisée. Pas deux. » | PARTIEL ? | offline-sensibel.md AUS ; anti-doublon d'une confirmation hors ligne non trouvé (idempotence seulement bestaetigung/repository.js:701, 928) | M2 |
| ~2550 (U-001) | « MA-03 refusé uniquement le 10.08. Aucune autre mission de MA-03 n'est modifiée. » | AUS (en partie) | même interrupteur que la ligne 169 (bestaetigung:woche_ablehnung_kommend) | M1 |
| 9643 (558 ①) | « RIEN N'EXISTE POUR LE MITARBEITER AVANT « PLAN SENDEN » » | PARTIEL ? | planSenden.js et planStille.js : l'envoi est un seul geste, et la planification ne fait pas de bruit. Mais aucun filtre trouvé qui cache au MA une Schicht pas encore envoyée (seul maSichtbareKarten, App.jsx:20784) ; grep ungesendet\|planVersand : rien | A.chef-uniques |

## C. Les ordres les plus probablement NON FAITS (vérifiés par grep, à confirmer à l'écran)
| ligne Wortlaut (clause) | clause mot pour mot (courte) | état | preuve | compte proposé |
|---|---|---|---|---|
| 9429 (523 ①) | « LE KRAFTSTOFF A UN DOSSIER PAR MITARBEITER QUI ARCHIVE SA CONSOMMATION PAR SEMAINE AVEC SON ESTIMATION » | NON FAIT ? | src/modules/kraftstoff : seulement l'estimation en direct (VerbrauchWoche.jsx, VerbrauchMeineWoche.jsx) ; grep archiv/wochenArchiv : rien, pas de semaine figée | M1 |
| 9432 (523 ③) | « ET IL Y A UN KRAFTSTOFFPOSTFACH » | NON FAIT ? | grep Kraftstoffpostfach dans src (hors tests) : un seul commentaire dans dateien/components/BaustellenPostfach.jsx, aucun écran | M1 |
| 9454 (525) | « CHAQUE PROFIL A SON POSTFACH (MATERIAL-POSTFACH, LOHN-POSTFACH, UNTERKUNFT-POSTFACH, KRAFTSTOFF-POSTFACH …) » | PARTIEL ? | Il existe le LN-Postfach (ln/LnPostfach.jsx), le Baustellen-Postfach, le Fahrzeug-Postfach (fzpostfach, roles.js:279) et Team › Postfach. Il n'existe ni postfachLogik.js ni Postfach.jsx (prévus par docs/KONZEPT-POSTFACH-PRO-PROFIL-2026-10-09.md §7) ; grep MaterialPostfach\|UnterkunftPostfach : rien | M1 (+ A.chef-lib) |
| 9454 (525 ①) | « LE MATÉRIEL LOUÉ SE FAIT DANS L'APP » | PARTIEL (AUS) | location présente (state:material.miete) ; écriture une ligne par location derrière material:miete_zeilen (migr. 20261111101000), AUS | M2 |
| ~7477 (424, Kasten) | outil « ⛽ Kraftstoff & Tankbelege » du Baustellenkasten | PARTIEL (AUS) | montant en € derrière kasten_kraftstoff_betrag. NB : le registre (11.11 ~15:45Z, #20) le note EIN en prod ; à recouper | M1 |

## D. Interrupteurs livrés sans bascule notée en prod
Sur les 76 fiches docs/schalter, le registre note les bascules EIN de 17 interrupteurs : le lot PRÊT-DROITS du 11.11 ~15:45Z (16), ainsi que stammdaten_ma_fremd_ohne, lesen:frische_15s et lohn:buero_korrektur_uhr. Les autres n'ont AUCUNE bascule notée : leur code est en prod mais éteint. Chacun ferme une faute ou un ordre seulement quand il est allumé, et chaque bascule demande l'accord du propriétaire. Liste (nom de fiche), à recouper avec app_config en prod (lecture seule, par A) :
app-state-stempel, berliner-tag, bestaetigung-woche-ablehnung, chantier-spiegel-lesen-wie-kv, chat-nebendaten, chat-tabellen-schutz, d2, datei-kopf, dispo-nachricht-grenze, edge-backfill-streng, eigen-eintrag, eigen-lesen-viele, eigen-zeile, einfuegen-nur-lesbar, f2-gruppe8-lohn-buero, f2, geld-sicht, glocke-dm-zurueckziehen, komm-antraege-ansicht, konto-gueltig, koordination-loeschen-nur-poseur, kraftstoff-geld-einsatzleitung-maske, kraftstoff-server-eingang, ln-anforderung-schliessen, ln-ma-digital, lohn-c-lohn1-1111, lohn-freigabe-monat-garde, lohn-grundlage-ausgleich, lohn-revue-lib, lot-l-sicherheit, material-miete-zeilen, material-uebergabe-tuer, nummern-server, offline-sensibel, pflichten-medizin-unbewertet, pflichten-umfang0-ohne-plakette, plan-treffpunkt-nur-uk-kraft, plansperre-je-funktion, projekte-revue-1111, rechte-ma-eigene, sakra-schreiben-fest, schreib-ohne-lesen, spiegel-nur-trigger, stammdaten-adresse-nur-recht, stammdaten-loehne-entfernen-lohn, suche-rechnungen_nur_recht, team-verwalter-wirksam, verlauf-lohnsatz-maske, verlauf-nur-insert, vertrag-komma, wirtschaft-marge-rechnung, zeile-lesen (52 ; les fiches umzug-* et les runbooks sont hors compte).

## E. Ce qui N'A PAS été jugé (ni FAIT ni NON FAIT)
- **Lignes 1–1392 :** une vingtaine d'ordres seulement relus en entier, sur 106 clauses.
- **Lignes 1393–2441 :**
  - non vérifiés à l'écran : police (118, 131, 141, 142), Monatsabschluss « ouvrable » (130), §3.4 (132–137) ;
  - la ligne 1491 (Urlaub/Krank au Büro) est une QUESTION laissée au propriétaire : décision à prendre.
- **Lignes 2442–3459 :** non lus en détail : §20 Lohn ligne par ligne, §21 correction rétroactive tracée, §17 alerte Unterkunft, §19 deep link LN.
- **Lignes 3460–6500 :**
  - clauses produit non jugées : 165, 185, 189–191, 193–201, 203–208, 218–226, 228–235, 237–242, 244–249, 254–258, 260, 264, 267, 268, 270–273, 287, 288, 293 ;
  - les clauses de méthode ou de campagne (174–188, 209–217, 250, 261, 265, 274–285, 289–296) ne relèvent pas du code.
- **Lignes 6501–9647 :** ~40 clauses contrôlées sur ~260 (297–559). Non jugées, entre autres : 403–447 et 495, 507 (dessin, responsive), 435, 460, 513, 526 (le LN dans le Kasten), 538, 556 (la bande « Josan denkt mit »).
- **Suite proposée :** une seconde passe par tranches de 30 clauses, cherchant « Wortlaut N » ou « clause N » puis le contenu.

## Ordres vérifiés FAITS (échantillon, pour mémoire)
- **Fuhrpark (1)–(13) :** TÜV 60/30/7 (fuhrpark/logic.js:1151), QR (repository.js:1255).
- **Kraftstoff :** OCR Tankbeleg (kraftstoff/ocr.js) ; relances 3/7/14 (kraftstoff/index.js:12).
- **Paie :** (64) Krank Vollzeit (vertrag.js:225) ; (102) Steuerklasse dans DATEV (lohn/datevGrundlage.js:31-33).
- **Profils :** (103) Abwesenheiten (roles.js:339, 354).
- **LN :** escalade au 2e refus (ln/managementRepository.js:545, 591-594).
- **Projekte :** « kein Nachtrag erkennbar » (projekte/nachtrag.js:127).
- **Plan et Lager :** 549 Übertragen (lib/aenderungUebertragen.js) ; 555 lagerBedarf.js.
- **Saisie :** 536–537 stimme.js et kamera.js.
