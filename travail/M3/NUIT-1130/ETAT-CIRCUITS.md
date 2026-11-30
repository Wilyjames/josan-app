# État réel des 56 circuits métier, sur le code en prod (m3/train53 @264be35ca3)

Établi le 30.11.2026 à 08:43Z. Toutes les heures sont en UTC.

Sources :
- le code de train53, lu dans un worktree (fichier:ligne ci-dessous) ;
- la carte `read_from` de la prod, lue en lecture seule à 08:3xZ ;
- INVENTAIRE.md, les messages des lots et CMP-PAIE-1122.md.

Un « corrigé » des rapports ne compte que si le code de train53 le montre et que l'interrupteur est allumé en prod.

## Réponse courte

Non, tout n'est pas corrigé.

Sur 56 circuits :
- 31 sont corrigés en prod. Pour 27 d'entre eux, la correction tient à un interrupteur `_1130` qui est AN.
- 14 trous candidats se sont révélés faux à la vérification.
- 7 relèvent d'une règle métier ou sont hors de l'app.
- 2 sont corrigés sur une branche, pas encore posée.
- 2 restent ouverts : C41 (relance PSA) et C22 (voie Tausch morte).

À cela s'ajoutent :
- 9 réserves connues, toutes encore vraies dans train53 ;
- quelques restes secondaires dans des circuits marqués corrigés.

La liste complète, triée par gravité, est en §4.

## 1. Totaux par verdict

| Verdict | Nombre | Circuits |
|---|---|---|
| CORRIGÉ EN PROD | 31 | C02, C03, C04, C06, C08, C09, C10, C11, C12, C14, C15, C17, C18, C19, C24, C25, C26, C32, C34, C35, C36, C37, C38, C39, C40, C43, C44, C48, C50, C52, C54 |
| PAS UN TROU (vérifié faux) | 14 | C07, C13, C16, C20, C30, C31, C33, C42, C45, C46, C49, C51, C53, C55 |
| HORS APP / DÉCISION | 7 | C05, C23, C27, C28, C29, C47, C56 |
| CORRIGÉ HORS PROD | 2 | C01 (A1), C21 (couche KRANKOFFEN + cron AU) |
| OUVERT | 2 | C41, C22 |
| **Total** | **56** | |

Détail des 31 « corrigé en prod » :
- 4 l'ont été par un correctif pur, sans interrupteur : C04, C34, la passation de C32 et le tick TÜV de C36.
- Tous les autres l'ont été derrière un interrupteur `_1130`, AN en prod. Il y a une exception : la clé `ma:nachreichen_unklar_1130` (C40, partiel) est encore absente.

Carte `read_from` de la prod à 08:3xZ :
- **39 clés `_1130` sont sur « an »** ;
- **3 sont absentes**, donc AUS : `abwesenheit:au_fehlt_server_1130`, `ma:nachreichen_unklar_1130` et `plan:krank_offen_hinweis_1130`.

Autres valeurs relevées :
- `glocke:keine_auferstehung_1064` = an ;
- `lohn:pruef_vorschuss_faellig` = an ;
- `waechter_uhr` : aktiv = true, uebernommen = {ks-beleg-mahnung, uk-bedarf}.

## 2. Table des 56 circuits

Légende de la colonne Verdict :
- **PROD** = corrigé en prod ;
- **FAUX** = pas un trou ;
- **DÉC** = hors app ou décision ;
- **BRANCHE** = corrigé hors prod ;
- **OUVERT** = ouvert.

« AN » veut dire : derrière un interrupteur allumé en prod.

| Code | Trou candidat (inventaire) | Verdict | Par quoi | Preuve | Reste / réserve |
|---|---|---|---|---|---|
| C01 PLAN | KV/tables double vérité ; aucune cloche serveur à l'affectation ; retrait après envoi sous interrupteur AUS | BRANCHE | A1 (m3/audit-a1-fix @cc7c9859f3) : la clé « Plan senden nur gespeichert » ne porte que la case et le nom. Une heure, une Baustelle ou une fonction changées à l'écran et pas encore enregistrées partent donc quand même. A1 corrige aussi l'ICS et l'AntragModal par maId | `einsatzsteuerung/planSendenGespeichert.js:29` (`id\|nom` seul), avec `planung:senden_nur_gespeichert_1122` = an. Les trois candidats ne tiennent pas : `einsatzsteuerung:entfernt_wieder_senden_1121` = an ; le silence avant envoi est voulu (`planStille.js`) ; la parité wa est de 287 = 287 (train53) | — |
| C02 BEST | refus sans remplaçant sans fin ; relances serveur sous interrupteur ; clé par nom | PROD (AN) | L1-v2, `bestaetigung:abgelehnt_ohne_ersatz_1130` : 6 cloches à 07:17Z. B6bis passe par maId (train53). `bestaetigung:erinnerung_server` = an | migration 20261130101000 ; 20261129960000 à 960300 | `bestaetigung:erinnerung_ep_server` est absente : la relance serveur vers l'Einsatzplanung (20261107180100) est inerte |
| C03 ERSATZ | pas d'état « chaîne épuisée » ; Planungsfall sans clôture | PROD (AN) | L1 et L1-v2 : `ketten:ersatz_abgelehnt_1130`, `ketten:bestaetigung_nach_senden_1130`. La cloche Ersatz porte désormais la Schicht (correctif pur) | `lib/ketten/ersatzAbgelehnt.js`, `ketten/components/ErsatzAbgelehnt.jsx` | `planungs_faelle` n'est lu par aucun écran. Il y a 0 ligne en prod |
| C04 AEND | « Problem » sans résolution ; cascade non transactionnelle | PROD (pur) | L1 : la sortie de Problem retire l'escalade | `lib/planspur.js:49`, `notifications/problemAufgehoben.js:24`. Une cascade coupée reprend par wiederaufnahme (`baustelleCascade.js:2500`), avec `schreib_zeile.kaskade_journal` = ein | — |
| C05 WA | identité du répondant faible | DÉC (hors app) | Le retour arrive par WhatsApp. La Dispo le saisit, et il est rattaché à la case par maId | `bestaetigung/rueckMaId.js:20-28` | — |
| C06 PRAES | deux canaux de présence non réconciliés | PROD (AN) | L2-v2, `praesenz:checkin_abgleich_1130` | `durchfuehrung/checkinAbgleich.js` | Encore actif en prod, corrigé dans A1 : le Plan MA reprend la présence de l'ancien occupant d'un poste |
| C07 DURCH | krank via Durchführung sans Antrag ; deux écrivains | FAUX | Un Antrag krank au statut « eingereicht » est bien créé | `abwesenheit/ausDurchfuehrung.js:27` | — |
| C08 IST | MA averti seulement s'il conteste ; Rückfrage sans écran MA | PROD (AN) | Istzeit Lohn→MA, `zeitbefund:ma_lohn_glocke_1130` : cloche et marque « korrigiert » ou « nur lesend ». `istRueckfrage` n'est qu'une confirmation de saisie, pas un état | `zeitbefund/maLohnSicht.js:103` ; `zeitbefund/zeiterfassung.js:755` | Réserve Istzeit (§5.7) |
| C09 ZMELD | genehmigt sans effet sur l'Ist ou la paie | PROD (AN) | 050000 : le serveur accepte les deux typs. L2-v2, `zeit:meldung_folge_1130` : une tâche part vers l'Einsatzleitung ou le Lohn. Aucun effet automatique sur la paie, c'est voulu | 20261130050000 ; `zeitMeldung/folge.js` | — |
| C10 LN | trois chemins vers abgelehnt ; cloche lnb sous interrupteur ; « erhalten » papier ; pas de suite facture | PROD (AN) | L3 : `ln/einreicher.js` (correctif pur). L3-v2 : `ln:planx_zu_pruefen_1130`, `ln:abrechenbar_glocke_1130`, `ln:in_korrektur_glocke_1130`. `ln:ma_eingang_glocke_1128` = an | `ln/einreicher.js`, `ln/abrechenbarGlocke.js`, `ln/planxZuPruefen.js` | — |
| C11 LNKL | Klärung sans échéance | PROD (AN) | `ln:klaerung_frist_1130`, job l3-klaerung-fristen | 20261130121000 ; `ln/klaerungFrist.js` | — |
| C12 RECH | pas d'état « bezahlt » ; registre parallèle du LV-Tracker | PROD (AN depuis t54b, 08:2xZ) | `rechnung:bezahlt_1130` : le Zahlungseingang vit sur la Zuordnung, et le LV-Tracker le lit | `ln/rechnungBezahlt.js`, `ln/components/ZahlungseingangFeld.jsx` | — |
| C13 BTB | refus sans cloche au Sakra ; pas de diffusion au client | FAUX | La Freigabe choisit ce qui part chez le client : ce n'est pas un refus. Le PDF « Für den Auftraggeber » existe. Correctif voisin L2 (train51) : le refus du serveur s'affiche | 20261113432760:412 (`bautagebuch_freigeben`) ; `BautagebuchBuero.jsx:6` ; `bautagebuch/knopfStand.js` | — |
| C14 MAT | perte sans suite ; rappels par Wächter | PROD (AN) | L2-v2, `material:verlust_verschuldet_1130` : une cloche part à la Verwaltung, jamais de Lohnabzug | `material/verlustVerschuldet.js` | « Rückgabe fällig » est encore calculé au navigateur : uebernommen ne contient pas material |
| C15 MIETE | rueckgabe_faellig et Kaution sans cloche | PROD (AN) | `material:miete_glocke_server_1130` | 20261130110000 (job l2-fristen-glocken) | — |
| C16 FG | « Änderung erforderlich » sans écran | FAUX | Le statut s'affiche avec son motif et ses gestes | `fahrgemeinschaft/components/FgVorschlaege.jsx:447,506,515` | — |
| C17 UK | Kaution → Lohn par simple cloche ; besoin calculé au navigateur | PROD (AN) | `unterkunft:kaution_lohn_entscheid_1130` : le Lohn accepte ou refuse, sans aucun Abzug. Passation de uk-bedarf au serveur | 20261130161300 ; 161100 ; uebernommen | Le paiement « In Klärung » n'a pas de circuit (non traité, mineur) ; réserve 1064 (§5.1) |
| C18 PROJ | refus de Nachtrag au profil, pas à l'auteur | PROD (AN) | `projekte:nachtrag_autor_glocke_1130` | `projekte/nachtragAutor.js` | — |
| C19 PRJG | séparation Planer/Prüfer côté client seulement | PROD (AN depuis t54b) | `projektierung:vier_augen_server_1130` | 20261130120000 et 122000 | La cloche va au profil, pas à la personne Prüfer (mineur) |
| C20 URL | « Einsatz freigeben ? » sans geste ; Rückfrage sans réponse | FAUX | Le geste Einsatz-Freigabe et le bouton « Antworten » existent. Correctifs voisins AN : `abwesenheit:rueckzug_glocke_1130`, `abwesenheit:entscheid_glocke_weg_1130` | `abwesenheit/wirkung.js:99` ; `abwesenheit/components/MaAntragAktionen.jsx:26` | Réserve « cible ma: » (§5.9) |
| C21 KRANK | Krank non tranché n'exclut pas ; AU fehlt calculé au navigateur | BRANCHE | Le code est en prod mais inerte : `krankOffenHinweis.js` n'a aucun appelant (la couche App.jsx n'est pas posée) ; 170000 est posée, mais la clé est absente et il n'y a pas de cron. Branches : m9/krankoffen-couche @6ba1dc36b2, m9/au-fehlt-cron @3196994f18 | `git grep krankOffenHinweis` : 0 appelant ; 20261130170000:40 (cron en commentaire) | Réserve « sortie du tick AU » (§5.3), à corriger AVANT l'allumage |
| C22 TAUSCH | voie `team_tausch_*` morte | OUVERT | Recommandation L5 acceptée en vague 2 (archivage par un statut logique), mais non codée | `anforderungen/tauschAntragRoute.js:3-12` ; aucune migration team_tausch cette nuit | — |
| C23 VORSCH | `abgezogen` = clic manuel | DÉC | Règle de paie : aucun Abzug automatique. Correctif voisin AN : `lohn:pruef_vorschuss_faellig` (L4) | `lohn/pruefassistent.js` | — |
| C24 GESPR | genehmigt sans rendez-vous ni tâche | PROD (AN depuis 08:12Z) | `antraege:gespraech_termin_1130` : une tâche C43 « Gespräch vereinbaren » | `abwesenheit/gespraechTermin.js` | Hors prod : un vrai rendez-vous avec le MA (m9/gespraech-termin-ma @8836f0b523, migration 20261130170300, clé `antraege:gespraech_termin_ma_1130`) |
| C25 VERF | réponse à `verfuegbarkeit_anfrage` sans canal | PROD (AN) | `assistent:verfuegbarkeit_antwort_glocke_1130`, `assistent:verfuegbarkeit_fenster_1130` | `lib/assistent/verfuegbarkeitAntwort.js` | Réserve 1064 (§5.6) |
| C26 UNFALL | aucun statut ; pas de BG-Anzeige ni de NK | PROD (AN) | `arbeitsunfall:bearbeitung_1130`, `arbeitsunfall:nk_auto_1130` | 20261130160200 ; `arbeitsunfall/nkAuto.js` | — |
| C27 LOHNM | ordre Abschluss / Freigabe / Export non imposé ; bulletin déposé à part | DÉC | L4 recommande de garder. Aucune règle de paie n'a changé cette nuit | message L4 (classe B) | — |
| C28 LKLAER | échéance sans relance | DÉC | L4 : garde conforme, pas de cron (recommandation) | message L4 | — |
| C29 BUERO | double clôture pour un profil mixte | DÉC | L4 : garder | message L4 | — |
| C30 AZK | — | FAUX | L4, classe C (gardes maId) | message L4 | — |
| C31 LSATZ | cloche au profil, pas au MA | FAUX | L4, classe C | message L4 | — |
| C32 KRAFT | Mahnung du Beleg au navigateur | PROD (pur) | Passation de ks-beleg-mahnung au serveur (161000 parité, 161100) | uebernommen = {ks-beleg-mahnung, …} | Réserve 1064 (§5.1) |
| C33 KABZ | Abzug non traité avant la clôture | FAUX | L4 : report du mois clos et alerte | message L4 | — |
| C34 FZZU | Zuordnung sans Übergabe ; signature sans porte | PROD (pur) | L6 : un PV neuf sans Unterschrift est refusé au serveur, sans interrupteur. « ohne Übergabe » est voulu | 20261130160000 ; 161400:69-71 | — |
| C35 FZSCH | Unfall avec blessé hors C26 ; an_leitung sans relance | PROD (AN) | `fuhrpark:unfall_verletzt_hinweis_1130`, `fuhrpark:an_leitung_erinnerung_1130` | 20261130161200 ; `fuhrpark/schadenMelden.js` | — |
| C36 FZFRI | échéances au navigateur ; véhicule au TÜV échu planifiable | PROD | A2 (train50) : tick serveur TÜV, job fuhrpark-glocken, correctif pur. `fuhrpark:versicherung_frist_glocke_1130` AN | 20261130020000 ; 161200 | Un véhicule au TÜV échu n'est ni bloqué ni signalé à l'attribution |
| C37 FS | pas de blocage serveur du Fahrer | PROD (AN depuis t54b) | `fuhrpark:fs_sperre_server_1130` (refus serveur), `planung:fahrer_fuehrerschein_warnung_1130` (avertissement dans le plan, sans Plansperre), tick du permis (160100) | 160000 ; 161400 ; `einsatzsteuerung/logic.js:987-995` | Réserves Widerruf (§5.2) et repli sur l'ancienne fiche (§5.8) |
| C38 NK | Maßnahme, Korrektur et Erklärung sans cloche | PROD (AN) | `qm:massnahme_ma_glocke_1130`. Korrektur et Erklärung sonnaient déjà (`melde`). La NK automatique part depuis C26 | `lib/audit/nichtkonformitaeten.js:509,1096` ; `lib/audit/nkMassnahmeMa.js` | — |
| C39 NOTE | Stellungnahme sans relance | PROD (AN) | `notation:stellungnahme_erinnerung_1130` | 20261130110000 | — |
| C40 DOK | upload du MA sans cloche ; pièce unklar sans geste | PROD (AN, partiel) | `verwaltung:nachweis_eingang_glocke_1130` | `ma-profil/nachweisEingangGlocke.js` | `ma:nachreichen_unklar_1130` est ABSENTE en prod. Le code est en prod, et le banc serveur de m3/nachreichen-unklar-bank @6097ecad6a le dit allumable |
| C41 SCHUL | PSA livrée non signée, sans relance | OUVERT | Aucune donnée ne représente une PSA remise à un MA et en attente de sa signature. La branche M9 « PSA remise et signature » n'est pas sur origin à 08:41Z | message L5-v2 (bloqué : psa_bestellungen = stock, psa_quittungen par Einsatz) | — |
| C42 DOKU | Fall sans clôture | FAUX | Une Dokumentation est un document assemblé et numéroté, pas un dossier à clore | `dokumentation/logic.js:6-26` | — |
| C43 AUFG | relances au navigateur | PROD (AN) | `koordination:eskalation_server_1130` | 20261130131000, 133000 | Réserve sans réarmement (§5.5). Corrigé dans A1, encore actif en prod : une cloche d'Aufgabe avalée sans le dire |
| C44 ZIEL | vertagt sans échéance | PROD (AN) | `notify:auto_taeglich_vertagung_1130` | 20261130132000 §⑤ | — |
| C45 TB | cloches de réponse côté client ? | FAUX | L4, classe C. Les cloches serveur sont adressées depuis 010000 | 20261130010000 | Complément hors prod : schutz paie des 7 liens (S05, S08, S09, F01, F02, R37, B05, réseau Zwilling). Il faut m9/netz-paie-7-bancs @2217e1d31a, le redéploiement de l'edge et `draht_entscheiden` en session Leitung |
| C46 ANF | le dépôt du Beleg ou du LN ne ferme pas l'Anforderung | FAUX | Les dépôts ferment l'Anforderung. Correctif voisin pur 130000 : une réponse sans pièce est refusée | `ln/anforderungSchliessen.js`, `kraftstoff/anforderungSchliessen.js` ; 20261130130000 | — |
| C47 CHAT | trois piles de messagerie | DÉC (architecture) | Correctif voisin AN : `team:antwort_im_thema_1130` | `maTeamB1/antwortThema.js` | Corrigé dans A1, encore actif en prod : la pièce jointe réutilisée et « Problem melden » annoncé sans envoi |
| C48 AUSH | Aushang non quittancé sans relance | PROD (AN) | `notify:auto_taeglich_aushang_1130` | 20261130132000 §⑥ | Réserve C48 inerte (§5.4) |
| C49 GLOCKE | waechter_uhr inactif | FAUX | En prod : aktiv = true. Correctifs voisins : adresse centrale 010000, cibles selon le menu (L8) | lecture `waechter_uhr` en prod | Familles encore au navigateur : Material « Rückgabe fällig » (C14) et AU fehlt (C21) |
| C50 ONB | Austritt sans solde de paie déclenché | PROD (AN) | `lohn:austritt_glocke_1130` : une cloche au Lohn, aucun calcul | `stammdaten/austrittLohnGlocke.js` | Décisions : Urlaubsabgeltung ; checklist d'onboarding non reliée à C40 |
| C51 RECHT | matrice client contre serveur | FAUX | Le serveur fait autorité, et des bancs de parité existent. `dispo:<rolle>` atteint chaque compte du rôle | `src/lib/__tests__/rechte-modul-fest-vom-server.test.js` ; `rollenrechte-baseline-1122` | — |
| C52 KORB | restauration dans un mois clos | PROD (AN) | `papierkorb:zeitbefund_monat_zu_1130` | 20261130140000 | — |
| C53 VERL | — | FAUX | Correctif voisin L8 : `richtigstellungZiel` | `verlauf/repository.js:104` | — |
| C54 STAT | Befund sans clôture chez son porteur | PROD (AN) | `statistik:befund_abschluss_besitzer_1130` | `statistik/befunde.js` | — |
| C55 SMART | — | FAUX | Aucun trou candidat | — | — |
| C56 ADMIN | — | DÉC | La propriétaire a refusé toute sauvegarde. `diag:fehler_zaehler` est AN (040000) | 20261130040000 | — |

## 3. Défauts encore actifs en prod, mais corrigés sur une branche (à poser)

| Branche | Couvre | État |
|---|---|---|
| m3/audit-a1-fix @cc7c9859f3 | 6 défauts : C01 Plan senden (contenu de la Schicht dans la clé) ; C01/C20 ICS et AntragModal par maId ; C06 présence de l'ancien occupant ; C43 cloche d'Aufgabe avalée ; C47 pièce jointe réutilisée ; C47 « Problem melden » annoncé sans envoi | poussée, relecture en cours, absente de train53 |
| m9/krankoffen-couche @6ba1dc36b2 | C21 : « Krankmeldung offen » dans la cellule du plan (couche App.jsx) | puis allumer `plan:krank_offen_hinweis_1130` |
| m9/au-fehlt-cron @3196994f18 | C21 : job au-fehlt-server (migration 20261130170100) | corriger d'abord §5.3, puis allumer `abwesenheit:au_fehlt_server_1130` |
| m9/gespraech-termin-ma @8836f0b523 | C24 : un vrai rendez-vous avec le MA (migration 20261130170300) | nouvelle clé `antraege:gespraech_termin_ma_1130`, AUS |
| m9/netz-paie-7-bancs @2217e1d31a | Schutz paie des 7 liens du réseau | puis l'edge netz-vorschlaege et `draht_entscheiden` (geste de la propriétaire) |
| m3/nachreichen-unklar-bank @6097ecad6a | C40 : le banc serveur de `ma:nachreichen_unklar_1130` | bancs seulement ; l'allumage reste à faire |
| (absente) PSA remise et signature | C41 | pas sur origin à 08:41Z |

## 4. Points OUVERTS, triés par gravité (impact métier)

Les deux circuits OUVERT sont marqués **[circuit]**. Les autres lignes sont des restes ou des réserves dans des circuits corrigés.

Tailles :
- XS : un interrupteur ou une ligne ;
- S : un module ou une migration, avec son banc, en une demi-journée au plus ;
- M : environ une journée.

| Rang | Point | Impact | Proposition (une ligne) | Taille |
|---|---|---|---|---|
| 1 | C21 : sortie du tick AU sur des dates hors forme (§5.3) | Dès l'allumage prévu avec au-fehlt-cron, le serveur retire les relances « AU fehlt » posées par le navigateur pour les dates non ISO. Avec 1064, elles ne reviennent plus | Ne retirer que les quelles des Anträge que le serveur a pu juger : garder la liste des ids sautés et l'exclure du UPDATE de sortie | S |
| 2 | **[circuit] C41** : PSA livrée sans signature, sans relance | Obligation de preuve de remise des PSA. Aucune relance | Modèle « PSA remise à un MA, à signer », sur une ligne par MA et par remise, plus un tick serveur à J+7 sous un interrupteur AUS (règle déjà acceptée : « selon ton Vorschlag ») | M |
| 3 | Meneurs serveur sans garde 1064 (C32, C17 ; §5.1) | Un rappel retiré revient au tick suivant (Tankbeleg-Mahnung, UK-Bedarf) | Reprendre le saut de 133000 : ne rien réécrire sur une ligne retirée dont le contenu est identique, sous `glocke:keine_auferstehung_1064` | S |
| 4 | C37 : exemption Widerruf trop large (§5.2) | Avec `fs_sperre` AN, un Widerruf dans la même écriture laisse passer un véhicule vers un tiers au permis expiré | N'exempter que si le nouveau détenteur est celui d'avant le protocole révoqué | S |
| 5 | C36 : véhicule au TÜV échu ni bloqué ni signalé à l'attribution | Un véhicule non conforme peut être attribué | Avertissement de couche B dans le plan et à la Zuordnung, comme pour le Fahrer, sous un interrupteur AUS. Refus serveur à décider ensuite | S |
| 6 | C37 : avertissement Fahrer sans repli sur l'ancienne fiche (§5.8) | Un permis expiré connu seulement de l'ancienne fiche Fuhrpark n'avertit pas | Passer `fuehrerscheine` (state:fuhrpark) dans `planungsKontext` (logic.js:1124) | XS |
| 7 | C43 : escalade sans réarmement (§5.5) | Une tâche réattribuée à un nouveau porteur ne s'escalade plus | Mettre le porteur (ou l'époque de l'attribution) dans `quelle_id`, côté serveur et côté navigateur, pour garder la parité | S |
| 8 | C14 : « Rückgabe fällig » calculé au navigateur | Pas de rappel quand aucun profil Material n'a l'app ouverte | Passer la famille material-rueckgabe au serveur, comme ks et uk (parité, puis uebernommen) | M |
| 9 | L5 : cible `ma:` non retirée (§5.9) | Une cloche périmée reste chez le MA (Reklamation glockeAuch) | Ajouter les ids `antrag:<id>:p:<maId>` de `glockeAuch` au retrait | XS |
| 10 | C25 : cloches à id fixe sous 1064 (§5.6) | Une seconde demande de disponibilité pour le même jour n'arrive jamais | Mettre l'instant de la demande dans l'id, ou dans le texte, de l'anfrage et de la réponse | S |
| 11 | Istzeit : écarts entre cloche et marque, libellé « Lohn-Manager » (§5.7) | Le MA peut recevoir une cloche sans marque, ou l'inverse. Le libellé ne suit pas le rôle | Une seule règle partagée par la cloche et la marque ; libellé par `korrekturStelle` | S |
| 12 | C48 inerte (§5.4) | La signature d'un Aushang ne ferme jamais l'Anforderung | `anforderungBezug` met `nachricht` quand l'Anforderung est posée depuis un Aushang du Brett | S |
| 13 | C02 : `bestaetigung:erinnerung_ep_server` absente | La relance serveur « bestätigung offen » vers l'Einsatzplanung ne tourne pas | Décider, puis allumer après essai en staging | XS |
| 14 | C40 : `ma:nachreichen_unklar_1130` absente | Pas de « Datei nachreichen » sur une pièce unklar ou ungültig | Allumer : le banc serveur est prêt | XS |
| 15 | **[circuit] C22** : voie `team_tausch_*` morte | Aucun pour l'utilisateur. Du code et des tables sans appelant | Statut logique « archiviert » et revoke execute des RPC sans appelant, sans DELETE | S |
| 16 | C03 : `planungs_faelle` sans écran | Latent : 0 ligne en prod | Les lister dans la Planung, ou les fermer par le trigger qui les pose | S |
| 17 | C19 : cloche Prüfer au profil | Elle prévient tout le profil au lieu de la personne choisie | Adresser à `konto:` du Prüfer quand il est nommé | S |
| 18 | C17 : paiement UK « In Klärung » sans circuit | Faible | Règle métier à décider | — |
| 19 | C50 : Urlaubsabgeltung et checklist d'onboarding | Règle de paie | Décision de la propriétaire | — |

## 5. Réserves connues : sont-elles encore vraies dans train53 ?

| # | Réserve | Encore vraie ? | Preuve |
|---|---|---|---|
| 5.1 | Meneurs serveur sans garde 1064 (résurrection) | **Oui.** `ks_beleg_mahnungen_fuehren` et `uk_bedarf_fuehren` font revivre une ligne retirée. Ils sont tous deux actifs depuis la passation 161100. Seule l'escalade C43 a sa garde (133000) | 20261130161000:199 et 20261108250800:398 (`or n.zurueckgezogen_am is not null`) |
| 5.2 | Exemption Widerruf trop large (L6) | **Oui.** Pour tout véhicule dont un protocole passe en widerrufen dans l'écriture, le contrôle du permis est sauté, quel que soit le nouveau détenteur | 20261130161400:84-102 |
| 5.3 | Sortie du tick AU sur des dates hors forme | **Oui (dormante, clé absente).** Le soll saute les dates non ISO, mais la sortie retire toute `au-fehlt:%` absente du soll | 20261130170000:95 et :212-218 |
| 5.4 | C48 inerte (aucun producteur de `bezug.nachricht`) | **Oui.** `anforderungBezug` ne rend que `konv` | `dispoteam/komm/kommAnsicht.js:152-159` ; seul lecteur : `anschlaege/anforderungSchliessen.js` |
| 5.5 | C43 sans réarmement | **Oui.** L'id est `aufgabe-eskal:<id>:<rôle>`, sans le porteur. Une ligne retirée n'est jamais réécrite | 20261130131000:68 ; 20261130133000:32 |
| 5.6 | L1 C25 avec 1064 | **Oui.** Les ids fixes `assistent:verfuegbarkeit:<maId>:<datum>` et `…-antwort:…` font qu'une réémission identique est refusée | `lib/assistent/faktenraum.js:622` ; `lib/assistent/verfuegbarkeitAntwort.js:26-27` |
| 5.7 | Istzeit : 3 écarts entre cloche et marque, libellé « Lohn-Manager » | **Oui.** La cloche compare l'heure d'avant et la nouvelle, pause comprise, et part même sans Meldung. La marque compare la Meldung du MA à l'heure, sans la pause. Le libellé fixe « Vom Lohn-Manager geprüft » ne suit pas `korrekturStelle` | `zeitbefund/maLohnSicht.js:46`, `:64-75`, `:103-110` |
| 5.8 | Avertissement Fahrer sans repli sur l'ancienne fiche | **Oui.** `befund` lit `k.fuehrerscheine`, que `planungsKontext` ne fournit jamais | `einsatzsteuerung/logic.js:991` ; `:1124-1179` (aucun champ `fuehrerscheine`) |
| 5.9 | Cible `ma:` non retirée (L5) | **Oui.** Le retrait couvre seulement `ALLE_PROFILE`. La cloche `antrag:<id>:p:<maId>` de `glockeAuch` reste | `antraege/logic.js:392`, `:1121` ; `legacy/App.jsx:19759` |

## 6. Ce qui n'a pas été fait

- Rien n'a été codé, commité ni posé.
- En prod : trois SELECT en lecture seule (carte `read_from` filtrée sur des clés nommées, `waechter_uhr`, et un comptage de `planungs_faelle` par statut). Aucun nom n'a été sélectionné.
- Les classements C28 à C31, C33 et C45 reprennent le rapport L4 de M9. Je les ai recoupés avec le code sans refaire tout le circuit.
