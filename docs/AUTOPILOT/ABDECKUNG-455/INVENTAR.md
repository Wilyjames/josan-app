# ABDECKUNG 455 : l'inventaire de ce qui manque (08.10.2026)

Wortlaut 455, mot pour mot : « Bref tout ce qui manque doit etre programmer..regarde le seitenabdeckung ,le gatesweet et regarde s iö ya pas un ecran manquant qui n a pas ete programmer..teste en temps reel..lance egalement les agents pour ca ».
Précision de 0 h 47 : « Oui regarde egalement tout les concept pour voir sil ya pas un ecran manquant ».

Base : origin/v2-socle à 374a38fde, worktree josan-abdeckung455, branche w455-abdeckung. Deux agents de lecture ont relevé les promesses des concepts (24 fichiers docs/KONZEPT-*.md et docs/AUTOPILOT/INVENTAR-ANFORDERUNGEN-06-10-BIS-07-10.md) ; tout le reste est mesuré par cette fenêtre. Les lots trop gros pour une fenêtre sont dans LOTS.md avec leur prompt.

Gravités : ÉCRAN ABSENT (rien ne se monte), PORTE ABSENTE (une écriture sans refus motivé), ÉCRAN VIDE (sol sans contenu ni phrase), CLAUSE SANS BANC (rien ne prouve la clause), GESTE PROMIS ABSENT (le concept promet, l'écran existe sans le geste), DÉFAUT (mesuré faux).

## 1. Le compte

| source | mesuré | manques | gravité |
|---|---|---|---|
| Menu des 15 profils Dispo (App.jsx NAVG, 67 vues) | 67 vues, chacune a son hôte `view===` ou `includes(view)` (App.jsx 5098 à 5611) | 0 | aucune |
| Droits par profil (src/lib/roles.js DISPO_ALLOW) | 15 profils, 16 à 67 vues | 0 vue autorisée hors menu | aucune |
| Imports paresseux `import()` dans src | 291 | 0 fichier manquant (4 faux positifs `?url` vers src/assets/vorlagen/*.pdf, présents) | aucune |
| Ancres déclarées (src/modules/*/anker.js, 9 fichiers, 405 noms) | 405 | 0 sans élément (`kette.kandidat-` est un préfixe, `ohne-namen` un repli) | aucune |
| Registre des écrans nés après l'Abbildung (src/diagnose/schirme-nach-abbildung.json, 36) | 36 | 0 sans hôte (tous montés, parfois par un hôte intermédiaire) | aucune |
| Registre P5 (docs/AUTOPILOT/V10/SCHIRM-PORTE-P5.json, 61 sondes du 04.09) | 61 VERT | 0 | aucune |
| Gate Sweep (src/__tests__/gate-sweep.test.js rejoué le 08.10) | 640 portes, 3 909 contrôles verts, 0 rouge, 3 131 « ohne » | 0 porte rouge ; aucun « ohne » de motif fautif (A1, W1, V2, M1, G1, G2 : zéro) ; 17 écritures sans WRONG ACTOR, toutes motivées (W0 cascade, W2 système, W3 constat, W4 fait du document) | aucune |
| Adresses (src/lib/navigation/adresse.js) | toute vue du menu a son adresse `/<vue>` ; `feed` et `privat` sont des vues du Mitarbeiter | 0 écran du menu sans adresse ; sous-onglets et Tutorial sans adresse propre (voir §4) | GESTE PROMIS ABSENT |
| Couverture du Wortlaut (scripts/v10/loi/wortlaut-abdeckung.mjs, rejoué) | 440 clauses | 21 sans preuve au code (était 22) ; 0 module sans loi (étaient 2) | CLAUSE SANS BANC |
| Seitenabdeckung (src/diagnose/seiten-abdeckung.json, 07.10) | 658 fonctions | 129 FAIL, 59 jamais jouées | CLAUSE SANS BANC (lot H) |
| Test en temps réel (SCHIRME-LIVE.json, 08.10) | 15 profils, 442 écrans, Mitarbeiter 7 onglets | 0 écran vide, 0 « Wird geladen », 0 erreur fatale ; 2 avertissements React (un DÉFAUT corrigé) | voir §3 |
| Concepts | 24 concepts | 9 écrans absents ou sans hôte, 41 gestes promis absents ou partiels, 1 porte absente, 1 défaut | voir §4 |

## 2. La couverture du Wortlaut

Avant : 22 clauses sans preuve, et deux modules sans loi, `navigation` et `smart`. Leurs en-têtes citaient « clause 407 » et « clauses 380 à 387 » sans le mot que le compilateur lit ; ils citent maintenant « Wortlaut » (src/modules/navigation/NavFaden.jsx ligne 2, src/modules/smart/index.js ligne 2).

DÉFAUT corrigé : la largeur du menu qui suit l'échelle de la police citait « Clause 437 » (src/lib/ui-schrift.js 99, src/styles.js 48 et 18592 à 18612), or 437 est le Planungsassistent ; c'est la clause 441. La citation est rectifiée, 441 a sa preuve.

Restent 21 clauses sans citation au code : 428, 429 (staging et production identiques, acte de déploiement), 431, 432, 433, 434, 440 (données et import de KW 41 et 42, actes sur les mondes), 438, 439 (organisation des agents), 442, 443, 444, 447 (refonte premium, défilement, mobile : livrées par commits 51716fbb9, 297b415dd, 9f0771915 sans le mot « Wortlaut n » au code), 448 à 452 (signature, en cours chez un agent), 453 (charte, pas de code), 454 (dossiers, en cours chez un agent), 455 (cette mission ; le script de test en direct la cite, il vit dans scripts/). Les clauses 442, 443, 444, 447 demandent seulement que les fenêtres qui les ont livrées posent la citation à l'endroit du code.

## 3. Le test en temps réel (docs/AUTOPILOT/ABDECKUNG-455/SCHIRME-LIVE.json)

Vite local sur 5237, Chrome headless par puppeteer-core, 1280 x 900, `?dev=dispo`, chaque tuile de « Profil wählen » (15 : Administrator, Geschäftsführung, Teamleiter, Einsatzleitung, Unterkunft, Fahrgemeinschaft, Lohnbuchhaltung, Verwaltung, LN-Management, Statistiker, Projektmanager, Kraftstoff, Fuhrpark, Materialwirtschaft, Qualitätsmanagement), puis chaque entrée du menu de gauche (442 au total), puis `?dev=ma&mid=<id>` (le premier Mitarbeiter de src/lib/demoData.js) et ses 7 onglets (Heute, Plan, Stunden, Chat, Material, Anträge, Profil). Script : scripts/v10/abdeckung-455-live.mjs.

Verdicts : 442 écrans CONTENU, 0 SOL_VIDE, 0 BLOQUE_WIRD_GELADEN, 0 ERREUR_ECRAN, 0 ERREUR_CONSOLE fatale ; les 7 onglets du Mitarbeiter CONTENU. Tout profil arrive sur `/lage`. Les écrans les plus courts ont été relus en clair : Abweichungen (« Das Register wurde gelesen: zu diesem Filter steht nichts offen. »), Fahrzeugversicherung (« Noch keine Versicherungsverträge. »), Lohnabrechnungen (« Noch keine Lohnabrechnungen hochgeladen. »), Bestätigungen (« Erst einen Mitarbeiter wählen. ») : ce sont des états « rien » dits en clair, pas des sols vides.

Console : 401 sur stamm, diagnose, konto et Profil du Mitarbeiter, appels serveur sans session dans le harnais, attendus. Deux avertissements React :
1. DÉFAUT, corrigé : « Encountered two children with the same key 2026-10-25 » dans « Meine Verfügbarkeit » du Mitarbeiter (App.jsx, `verf-grid`). Le jour se comptait `minuit + i x 24 h` ; le 25.10.2026 dure 25 heures, le 25 sortait deux fois et le 21e jour manquait. Le même calcul vivait dans la paie : `zuschlaegeFuer` (src/lib/lohn.js 550) comptait le lendemain d'un poste de nuit en millisecondes, et la nuit du dimanche 25 au lundi 26.10.2026 gardait le Sonntagszuschlag jusqu'à 06:00 (7,5 h au lieu de 1,875 h). Les deux comptent maintenant en jours du calendrier ; banc dans src/lib/__tests__/lohn.test.js, rouge sans le correctif, vert avec.
2. Avertissement « unique key » dans DokumenteTab (src/modules/verwaltung/components/VerwaltungBereich.jsx 107 à 417) : toutes les listes portent une clé, l'une est vide sur les données de démo ; sans effet visible mesuré, laissé au lot H.

## 4. Les concepts : ce qu'ils promettent et qui manque

En cours chez un agent ce soir, non programmé ici : Kraftstoff (416, 419, y compris le §7 de KONZEPT-UNTERKUNFT-TANKGELD et le §16 de FAHRGEMEINSCHAFT), clause 410, Audit-Mappe (396, y compris l'Audit-Probe du groupe SMART et les boutons Audit-Probe et Nachweis-Paket de la carte du chantier, QM §18), dossiers (454), signature (448 à 452, KONZEPT-LN-DIGITAL-SIGNATUR et « Bereit zur Unterschrift » du LN-Postfach), responsive et sombre (403, 405).

### 4.1 ÉCRAN ABSENT (écrit ou calculé, jamais monté)

1. Zuständigkeitsmatrix : concept DB-VERPFLICHTUNGSERKLAERUNG R15 ; src/lib/zustaendigkeit.js importé nulle part. Lot A.
2. Matrice exigence contre preuve : concept DB R14 et §matrice ; src/lib/audit/db-anforderungen.js sans hôte. Lot A.
3. « Was hat Josan verhindert ? » : concept V5 SMART V2 §9 et §12.6, SMART-MITDENKEN D7 ; src/modules/smart/components/BilanzSchirm.jsx monté par son seul banc ; il lui manque l'instantané hebdomadaire de la file (dette de la clause 385). Lot C.
4. Ordres permanents : V5 SMART V2 §7.2 règle 6 ; src/lib/assistent/dauerauftraege.js lu par son banc seul. Lot C.
5. Briefing par profil et compte rendu du soir : ASSISTENT-V4 §5 ; src/lib/assistent/morgen.js et abend.js lus par leurs bancs seuls. Lot C.
6. Procédures, comparer, simuler, anomalies, mode d'emploi : ASSISTENT-V4 lots J, K, L ; prozeduren.js, vergleichen.js, simulieren.js, anomalien.js, handbuch.js jamais importés. Lot C (à trancher : le concept V5 les reprend en partie).
7. Confirmation des Zeiger proposés : DATENCENTER §7 et §10 ; aucun écran n'appelle vorschlagBestaetigen, vorschlagVerwerfen, zeigerSetzen. Lot D.
8. Recherche texte et OCR : DATENCENTER §10 ; suche.js, textIndex.js, textExtraktion.js sans écran. Lot D.
9. Score d'efficacité par véhicule : OPTIMIERUNG §4.1 ; src/modules/fuhrpark/effizienz.js 38 sans lecteur. Lot G.

### 4.2 PORTE ABSENTE

1. ArbZG à l'écriture du plan : concept DB R2 ; src/lib/arbzg.js n'est lu que par l'assistant (faktenraum.js 47) et SMART (beifahrerPlan.js 52, verbunden.js 62), la planification (App.jsx `arbzgMap` vers 120) ne refuse rien. Échéance de la déclaration le 13.10. Lot A.

### 4.3 GESTE PROMIS ABSENT ou PARTIEL (l'écran existe)

Navigation (lot B) : récents de la loupe §3.3 et §3.5 (GlobalSearch.jsx 112) ; favoris §3.6 ; raccourcis §3.4 (seuls Ctrl+K App.jsx 3809 et Échap) ; MaSearch §3.7 ; refus de lien qui dit qui peut ouvrir §5.1 (App.jsx 4429) ; adresses des sous-onglets (LN-Postfach §3, Tutorial §2.1).
SMART V2 (lot C) : bouton Josan qui ouvre un tiroir de contexte §2.1 (App.jsx 5617 « le tiroir vient avec le lot C ») ; Verbunden limité à personne, Baustelle, Schicht §2.4 (verbunden.js 977, 995, 1012) ; comptes Ketten et Varianten de la Lage « nicht gemessen » §2.3 (App.jsx 5209, lage.js 141) ; signe de chaîne sur le Kasten §3 ; Herkunft sur tout nombre §9 (six hôtes) ; horizon trimestre (ENTREPRISE-VIVANTE §8, lage.js 32).
Datencenter (lot D) : trois regards §11 (DatencenterView.jsx 374) ; fiche de pièce §11 (520 à 546) ; couverture par objet §8 (deckungLage lu par GfCockpit 57 seul).
Wochenplan (lot E) : ordre des lignes à la main §2.4 ; Nacht « bis Di 06:00 » §3.4 ; Ctrl+D §5.1 ; identité de ligne d'une semaine à l'autre §8.2.
Planungsassistent (lot F) : Tag et Schicht vorschlagen §4.1 ; « Woche vorschlagen für » sur la ligne (V5 §7.4.5, PlanungsPanel.jsx 304) ; Einstellungen complètes §3.3 (PlanungsPanel.jsx 429) ; Schicht annulée qui propose §6.2 ; ordres de plan par l'assistant (porte `planSchreiben` déclarée auftragKatalog.js 42, non fournie App.jsx 5478) ; « Zwilling » nommé (V5 §7.4.3) ; bandeaux par responsable et leurs gestes (V5 §7.4.3) ; pouce, glissement, survol §10.
Fahrgemeinschaft, Unterkunft (lot G) : cloches `_abgelehnt`, `_fahrzeug_problem`, `_passagier_offen` (FG §21), `unterkunft_bedarf_offen`, `unterkunft_leerstand_warnung` (UK §16) ; indicateur par Schicht (FG §20, App.jsx 9692) ; scénarios A à D (OPTIMIERUNG §4.2).
Hors lot, à trancher par le propriétaire avant tout agent (dimensions entières du concept SMART-MITDENKEN, chacune un module) : D10 pont des langues, D11 radar des clients, D13 Finanz-Kompass, D17 durabilité ; et les parties de D1, D8, D9, D12, D14, D15, D16 ; concept DB R3, R4 (Pflichten-Kalender, Mindestlohn), R6 (Freigabe vor Ersteinsatz), R7 (Eignungs-Cockpit), R8, R9 (Rechnungs-Freigabe qui refuse), R10 (journal append-only), R11, R12 (Risikoregister), R16 (Auditor-Zugang), R17 ; ES360 §7 (Team en trois variantes) et §8 (Ersatz hors ligne) ; STATISTIK §N et §D ; OPTIMIERUNG §11.2, §11.3 ; TUTORIAL « Erklär mir diese Seite » par écran et entrée mobile ; ASSISTENT-V4 ligne du jour, mode conversation, réglages de voix ; LN-Postfach relances avec échéance ; QM §11 quatre yeux. Ces points sont nommés par les concepts eux-mêmes comme phases futures ; ils n'ont pas de lot ici pour ne pas lancer d'agent sur une décision non prise.

### 4.4 DÉFAUT (mesuré faux, corrigé ici)

1. src/lib/audit/db-anforderungen.js 327 : le constat recopiait `a.titel`, champ renommé `anforderung` le 01.10 ; les dix-sept constats de la déclaration DB sortaient avec `anforderung: undefined`. Corrigé, banc dans src/lib/audit/__tests__/g1-db-anforderungen.test.js.
2. Le jour d'heure d'hiver (voir §3) : Verfügbarkeit du Mitarbeiter et Zuschläge de nuit.
3. Ancres absentes : l'écran Dokumentation n'en portait aucune (src/modules/dokumentation/components/DokumentationBereich.jsx, concept DOKUMENTATION), les onglets « Nicht optimiert » et « Statistik » de la Fahrgemeinschaft non plus (FahrgemeinschaftBereich.jsx 265, 268). Posées : `dokumentation.*` (9), `fg.reiter-nichtoptimiert`, `fg.reiter-statistik`.

## 5. La Seitenabdeckung (src/diagnose/seiten-abdeckung.json du 07.10)

470 PASS, 129 FAIL, 59 jamais jouées, 599 fonctions couvertes par ancre, 0 par mot. Aucun FAIL ne vient d'un écran absent : chaque relevé montre l'écran ouvert (sa porte, son titre, ses lignes) ; ce sont des recettes qui n'ont pas trouvé leur fait. Familles : Dokument-Ansicht 25 (r2 à r26, aucun relevé : la porte du document n'a pas été ouverte), Zeiterfassung 10 (dont U-ZE-06 et U-ZE-12 : refus motivé « Dieser Schirm ist ohne Ziel eingebunden » là où l'hôte hebdomadaire n'a pas de mois, refus voulu), Leistungsnachweis-Postfach 7, Kunden 7, Kraftstoff Leitstand 9 (chez l'agent Kraftstoff), Master Diagnose et Team 19 (dont « Error sending invite email », un envoi réel), Kontrolle vorbereiten 5, Buero-Kalender 4, Bericht-Leser 4, Baustellen-Checkliste 4, Ma-Dokument 4, LN bearbeiten 3, et 28 isolés. Les 59 non jouées : Schicht-Detail 4, Nachweis-Panel 4, navigation 6, Unterkunft-Übersicht 4, Unterkünfte 8, Datencenter Nachweis-Paket 2, Abweichungen 5, Unterwegs 6, Erfahrung 5, Lage 3, QM-Übersicht 6, Abweichung melden 6. Lot H.
