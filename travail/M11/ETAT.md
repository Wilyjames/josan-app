# M11 · ETAT — NACHTRAG-MODELL-1203 (clé projekte:nachtrag_modell_1203, AUS)
Branche m11/nachtrag-modell-1203 depuis origin/m9/ln-struktur-1203 @75379f8d45 (prod).

## PLAN (15 lignes, avant de coder gros)
1. MOTEUR PUR `src/modules/projekte/nachtragModell.js` (neuf, seul calcul) : §2–§5 + D1–D17, cents entiers (D1), `heute` passé en paramètre.
   Sortie = la FORME de tracker.js#projektTracker (lose[].positionen/summe/kpi/ln, cockpit, monate) + extras (registre, compteurs Entwürfe, écarts budget DB, NT-Nr.) → les écrans Tracker* existants la lisent tels quels.
2. Réutilisé sans changement : trackerDaten.trackerProjekt (pont LN/factures/paiement E2), trackerStatus (mots Entwurf/Beantragt/…, beantragtAmVon, verlaufTs), ntAntrag.js (formulaire, J=max(R,W) = D7), alarmZentrale.handlung/handlungsbedarf (+ vieillissement D5 par un champ en entrée), trackerEinstellungen (seuils/TVA/dates).
3. Décisions dans le moteur : D2 NT = registre seul (mengeNTManuell/ntManuellNetto ignorés) · D3 budget = Σ positions × prix, budget DB = info + écart · D4 doublon RE (et LN-Nr) dans le MÊME Los, 2ᵉ occurrence seule exclue · D6 compteur Entwürfe · D8/D7 prévision depuis heute, NT-Vorschlag = max(seuil, besoin) partout · D9 qté 0 hors classement · D11 prix figé = `preis` stocké sur la position du NT dès Beantragt (Entwurf = prix LV vivant) · D12 rien de fixe · D14 budget du mois = LV + NT genehmigt à cette date (verlauf) · D17 quantités par clé (point final ignoré).
4. D10 n° NT-<Los>-NNN : calculé (ordre d'ajout par Los, liste jamais purgée) → AUCUN champ stocké ; « NT-Antrag → registre » = projekteRepository.nachtragErfassen (ref lv:<losId>, positions+prix) puis nachtragStatus pruefung→eingereicht : portes et gardes serveur d'aujourd'hui (schreiben.nachtrag, trg_18_pj02).
5. D13 transitions : Entwurf→Beantragt→Genehmigt|Abgelehnt par nachtragStatus (nachtrag_entscheiden pour décider, trg_18) ; Genehmigt→Storniert (motif) = le chemin PN-10 existant (NACHTRAG_STORNO_SCHALTER). QUESTION M3 ci-dessous.
6. Périmètre « cluster » : champ optionnel `projekt.nachtragModell === true` (aucune donnée réelle dans le dépôt : pas de Vergabe-Nr. ni n° de projet codés). Posé dans la vue Parameter par un porteur du droit projekte (porte aendern existante).
7. ÉCRAN `components/NachtragModellPanel.jsx` (neuf) : seconde ligne `.seg2` (Cockpit · Alarm-Zentrale · Nachträge · NT-Antrag · Los 0xx… · LV · Parameter), réutilise TrackerCockpit/TrackerAlarm/TrackerRegister/TrackerAntrag/TrackerLos/TrackerLv/TrackerParameter alimentés par le moteur (useMemo).
8. Montage : LvLosePanel.jsx — 1 retour anticipé `modellAn() && projekt.nachtragModell` → NachtragModellPanel ; sinon l'écran d'hier.
9. ProjekteBereich.jsx — insertions minimales (préviens M9 avant) : une variable `modell` qui masque Kandidaten (l.215), nachtragErkennen (l.972), forecast (l.752) et la liste/registre T51 pour ces projets ; rien d'autre.
10. alarmZentrale.js : un paramètre optionnel `stand` (précalculé) ; absent = à l'octet.
11. Droits : aucun nouveau ; toutes les écritures par les portes repository existantes (gardes serveur inchangées).
12. Bancs : `__tests__/nachtrag-modell-1203-*.test.js` — vide, Alarm, Erschöpft, Doppelt (2ᵉ occ.), Bezahlt, prévision depuis heute, proposition NT max(R,W), prix figé, budget historisé, transitions, n° NT ; écrans (seg2, AUS) ; paires md5 AUS sur les fichiers touchés.
13. AUS : clé absente → aucun nouveau code appelé (banc de rendu AUS identique + md5 des sorties).
14. UI : 390/1280, 0 débordement, cibles ≥ 44 px, clair/sombre ; captures dans travail/M11/.
15. Sous-agents : 1 écrans (après le contrat de sortie du moteur), moi = moteur + bancs.

## QUESTIONS À M3
Q1 cluster : un drapeau projet `nachtragModell` (posé à l'écran Parameter) te va ? (alternative : liste d'ids projets dans une clé de config.)
Q2 Genehmigt→Storniert : sous la clé modèle, j'active le chemin PN-10 pour ces projets même si projekte:nachtrag_storno est AUS ? (sinon : dépend de cette clé.)

## JOURNAL
- 03.12 : bus lu (PROTOCOLE, AGENTS, NACHTRAG-MODELL-1203 en entier). Plan posé. Attente du feu de M3 sur Q1/Q2 ; je commence le moteur (pur, sans risque).
- 03.12 : moteur pur poussé @848f2a0852 (m11/nachtrag-modell-1203) : src/modules/projekte/nachtragModell.js + __tests__/nachtrag-modell-1203-moteur.test.js → 45 passed (mutations D7 et D11 contrôlées : les bancs rougissent). Préavis envoyé à M9 (ProjekteBereich). Sous-agent écrans lancé (NachtragModellPanel + montage + masquages).
- 03.12 : M3 répond — Q1 drapeau projekt.nachtragModell, Leitung seule, garde serveur = extension de trg_18d (fonction de M9, en accord) ; Q2 storno = projekte:nachtrag_storno (déjà an), aucun chemin neuf. Demande d'accord envoyée à M9 (option A : il ajoute le champ dans sa fonction). Client : case active seulement si istAdmin(drole).
- 03.12 : M9 d'accord — il ajoute nachtragModell à la garde trg_18d dans SA prochaine migration (fichier neuf, create or replace) + banc pglite ; M11 ne livre aucune migration. Attente : nom du fichier + SHA de M9.

## LIVRAISON 1 — m11/nachtrag-modell-1203 @da6924b1b2 (base 75379f8d45 = prod)
- 848f2a0852 moteur pur nachtragModell.js + banc moteur (45 passed).
- da6924b1b2 écrans : NachtragModellPanel.jsx (seg2 : Cockpit · Alarm-Zentrale · Nachträge · NT-Antrag · Los <code> · LV · Parameter), nachtragModellSchirm.js ; LvLosePanel (enveloppe : clé AN + drapeau → panneau ; sinon l'écran d'hier) ; ProjekteBereich (1 ligne d'import NEUVE l.38 + gardes `!modell` sur Kandidaten, forecast, section Kandidaten/nachtragErkennen ; props darfEntscheiden/drole/darfLeitung au montage LvLosePanel) ; props OPTIONNELLES TrackerAlarm(bloecke), TrackerAntrag(onUebernehmen, nrVorschau), TrackerLv(modell), TrackerParameter(modell) ; TrackerRegister rend null pour un projet du modèle sous clé AN.
- Bancs (vitest, un fichier à la fois) : moteur 45 · écrans 16 · gestes 9 · AUS md5 1 (36 paires prod@75379f8d45 ↔ branche, toutes égales) · 55 fichiers qui touchent ProjekteBereich : tous passed · t51-* / lv-lose-schirm / mod-projekte-1111-schirme / audit-schirm-rendu : passed.
- Captures : travail/M11/captures/ (7 vues × 390/1280 × clair/sombre, scrollWidth = clientWidth, cibles ≥ 44 px). NB : captures « nachtraege » prises avant la correction du montant des gestes (0,00 € → montant du modèle, corrigé dans da6924b1b2).
- Garde serveur du drapeau : chez M9 (prochaine migration, fonction trg_18d étendue) — attente fichier + SHA.
- OUVERT pour M3 : (1) la liste des cartes Nachträge de ProjekteBereich reste visible pour ces projets (PDF client, Bearbeiten, Zahlung, Nachweis, abgerechnet+Rechnungs-Nr.) → les gestes existent aux deux endroits ; la masquer ? (2) TrackerParameter sous modell : colonne « NT aus Register » encore calculée par losBudget (Tracker) ; (3) queryFn/import xlsx dupliqués à l'identique (bancs qui lisent le source de LvLosePanel).
- 03.12 : SUITE DE REVUE M3 @d3d1bd631b — (1) cartes Nachträge masquées pour les projets du modèle (`!modell &&` sur la liste, en place) ; leurs gestes hors modèle (PDF client, → abgerechnet + Rechnungs-Nr. via statusSetzen, NachtragBearbeiten, NachtragZahlung, NachtragNachweis) rendus par ProjekteBereich (prop `modellExtras` au montage LvLosePanel, mêmes closures, mêmes droits, mêmes portes) dans un menu « … » par Nachtrag de la vue Nachträge du modèle ; les pas du circuit (beantragen/genehmigt/abgelehnt/storniert) n'y sont pas → aucun doublon. (2) TrackerParameter : prop optionnelle `zahlen` = kpi du moteur (LV netto, LV brutto, NT genehmigt au prix figé) → « NT aus Register » = Cockpit. Bancs : écrans 18 (dont Parameter = Cockpit, menu « … » une fois par Nachtrag, 0 carte pour le modèle / cartes présentes sinon) · gestes 9 · AUS md5 36/36 · 65 fichiers liés : tous passed.
- 03.12 : REVUE INDÉPENDANTE M3 (GO avec remarques) traitée @1aac29473f :
  M1 payé/reste/offen/courbe = factures brutes ÷ (1 + MwSt) (classeur G8/I5/§2.9) ; consommation en quantités ; écart « LN × prix − facture nette » = information (kpi.lnWertAbweichungCt, ligne du Cockpit) ; ligne SUMME des positions en quantités × prix (§1.3).
  M2 onglet Los : saisie LN (LnErfassen), Rechnungs-Nr. des LN sans facture (LnRechnungNrFeld), Rechnungsschlüssel (RechnungsSchluesselFeld) — sortis de LosBlock à balisage identique (AUS md5 inchangé), réutilisés.
  3 D4 : seules les lignes Bezahlt/RE offen réservent LN-Nr./RE-Nr. · 4 D11 : nachtragStatus(…, { preiseFix }) fige le prix du LV AU PAS eingereicht (geste « beantragen » et NT-Antrag), aussi pour un Entwurf de l'ancien circuit · 5 date de paiement saisie = Bezahlt même future + ⚠ « Zahlungsdatum in der Zukunft » · 6 montant = round(prix × qté × 100) (un arrondi), tri (% Rest, ordre LV) · 7 NT sans position : ligne « ⚠ ohne Position », kpi.ohnePosition à part · 9 NT-Antrag : avertissement « läuft bereits », sans blocage (TrackerAntrag : onLos optionnel).
  8 SERVEUR : AUCUNE porte serveur ne vérifie le motif d'Abgelehnt/Storniert (trg_18 nachtrag_entscheiden 20261104070000/…100200/g25 jugent droit et chemin, pas la notiz ; pj02 juge schreiben.nachtrag). Motif exigé à l'écran + par la commande client seulement. → question à M3.
  Bancs : moteur 52 · écrans 22 · gestes 13 · preisfix (dépôt) 3 · AUS md5 36/36 · 88 fichiers liés (ProjekteBereich, LvLosePanel, Tracker*, NachtragModell, nachtragStatus) : tous passed.
- 03.12 : POINT 8 livré @1fdb464258 — migration 20261203004200_nachtrag_motiv_server.sql (n° attribué par M3) : trg_18f_nachtrag_motiv_server, BEFORE sur app_state state:nachtraege / demo:, sous la clé SERVEUR read_from['projekte:nachtrag_motiv_server_1203'] = 'an' (AUS = rien). Tout passage vers abgelehnt ou storniert (décision M3 : même règle que la commande) exige une dernière ligne de verlauf avec notiz non vide → sinon 23514 lisible. Chemin rapide texte ; statut inchangé / service / illisible non jugés. Inverse supabase/rollback/…_inverse.sql (55000 sous la clé). Banc src/modules/projekte/__tests__/nachtrag-motiv-server-pglite.test.js : 9 passed ; M11_MOTIV_OHNE=1 → 4 rouges. ETAT-CIBLE.json (+1 ligne, prod/staging null) ; manifest-abweichungen.json (ausstehend 20261203004200, 6 objets) ; fiches docs/schalter/projekte-nachtrag-motiv-server-1203.md et projekte-nachtrag-modell-1203.md. Bancs méta : T12 6, manifeste relevé 7 + reconstruction 2, sondes t26 7, gf03-pj02 15, migrations/rollback (30 fichiers) : passed.
- 03.12 : nouvelle base prod 35e5c3b641 fusionnée (merge propre, aucun fichier M11 touché) → tête de56c66aaa. Rejoués : moteur 52 · écrans 22 · gestes 13 · preisfix 3 · AUS md5 36/36 · motiv pglite 9 · manifeste 2 · T12 6 : passed.

- 2026-12-04T00:49Z · registre hygiene-base c-eventlog ⑤ (demande M3) : +1 trg_18f_nachtrag_motiv_server vérifié par nom, 124→125 → m11/nachtrag-modell-1203 @ 63d63be207. Banc seul : n=126 (le +1 restant = base, M13). SHA envoyé à M3.
- 2026-12-04T02:12Z · fusion prod e379d421f4 → m11/nachtrag-modell-1203 @ 5b473f636d (union manifest ; md5 à horloge figée 03.12 ; import replié ligne 36, ancres lv-lose-schirm intactes). Bancs verts sauf ⑤ (+1 base, M13). SHA envoyé à M3.
- 2026-12-04T04:24Z · branche avancée en ff sur m3/train-of1-1204 @131d3536d5 (correctifs M3 : banc ba04 F6, doublon istAdmin). Checklist Prüfung 5 lignes : travail/M11/PRUEFUNG-nachtrag-modell-1203.md.
- 2026-12-04T11:43Z · PROJEKT-FORMAT-1204 (hotfix M3) : m11/projekt-format-1204 @ 9e1c2988e6 — grille SOLL, Nachträge/registre, Baustellen-Register, Preiskatalog, icônes ; banc Chromium 18/18 (rouge 10/10 avant) ; bancs liés verts UTC+Berlin. Captures avant/après + RAPPORT : travail/M11/captures-format-1204/. Suite : moteur Nachtrag (onglets du modèle).

## 04.12 — barre de menu « non cliquable » + bande translucide (diagnostic, PROJEKT-FORMAT-1204)
- Sonde : app réelle (vite dev, `?demo=dispo` → Projektmanager → Projekte), Chromium 1536 et 1920, liste ET projet ouvert, avant/après défilement (2500 px). Pour chaque entrée visible de `.side`, `nav`, `header.mainbar` : `document.elementFromPoint` au centre. Script : `captures-format-1204/menu-sonde.mjs`.
- Résultat sur m11/projekt-format-1204 (f22a460bcf) ET sur la base m3/train14-1204 (5a569445de) : 0 entrée recouverte sur 21 à 32 par état. Clics réels depuis un projet ouvert et défilé : Controlling, puis Disposition, puis Projekte naviguent tous (en-tête changé en ~0,1 s après le délai d'attente).
- Gel : aucune tâche longue pendant le défilement d'un projet ouvert. À l'ouverture : 6 tâches de 50 à 235 ms (vite dev non minifié, démarrage compris).
- Couches fixes : la seule couche `position:fixed` est `.app-bg::after` (styles.js l.20917). C'est la vignette « écran incurvé » de la maison, au-dessus de 1021 px, avec `pointer-events:none` et z-index 40. C'est elle, la bande translucide des captures (bords assombris). Elle ne reçoit aucun clic et elle n'est pas dans mon périmètre. Les en-têtes de tableau `sticky` restent dans leur propre bloc.
- Conclusion : non reproduit, rien à corriger dans Projekte, donc pas de commit séparé. Il me faut les conditions exactes de M3 (navigateur, zoom, clé du modèle allumée ou non, compte, données réelles, entrée précise).

## 15:01Z — tour 3 int15 livré : cbca15ec74 (rapport runde3/RAPPORT-int15.md)
- 15:05Z M3 VALIDE le tour 3 (cbca15ec74). Emoji de l'en-tête projet : chez M12. Commit de fusion 6a74a7213a : laissé tel quel (accord M3). Suite : train 16 avec M12 après la mise en prod de train15b — attendre la nouvelle base de M3.
- 17:33Z M3 VALIDE le train 17 (787f36a719) : branche gelée. M3 garde l'empreinte entete e5ffabfc (58 l.), M9 retire la sienne. Attente de la prochaine base.

## 04.12 soir — V-C2-6 / V-C2-2 (branche m11/projekt-format4-1204, 295e25ca43)
- V-C2-6 est fait sur les cartes de M11 : 2 graisses (400/600). Dans la vraie app, seules l'en-tête du projet et Machbarkeit (M12) dépassent encore.
- V-C2-2 n'est pas reproduit chez M11. La cause probable est chez M12 (LnVersandSchirm.jsx:59) ; j'attends la capture de M10.
- Rapport : captures-format-1204/runde5-graisses/RAPPORT-V-C2.md

- 18:33Z M3 : 295e25ca43 reçu, il ira dans le train 18. V-C2-2 est clos pour M11 (M12 l a réglé). M3 transmet à M12 l en-tête du projet et Machbarkeit.

- 19:48Z train 17 en prod (6e93260ea5). Branche projekt-format4 fusionnée sur 6e93260ea5 = 03cc8187a4 (diff vs prod : 2 fichiers). Bancs format + 3 bancs naguère rouges : 93/93 Berlin et UTC.

- 05.12 00:40Z revue train 18 : les règles V-C2-6 sont bornées à .rf-qm-projekte. Branche m11/projekt-format5-1205 (depuis m3/train18-1204 ac78f02cbc), avec un banc de portée. Bancs : 94/94 en Berlin et en UTC.

- 05.12 01:16Z : train 18 en prod (36f731e830), avec projekt-format4 et projekt-format5. Désormais, je pars de 36f731e830.

- 05.12 05:35Z : intégration 5 de M10 en prod (08fbe1140e). Base désormais : 08fbe1140e.

- 05.12 audit Projekte/Material sous la carte de prod. Branche m11/audit-projekte-1205 = 98ece8b7e5. D1 et D2 corrigés ; D3 à D7 à attribuer. Rapport : audit-projekte-1205/RAPPORT-AUDIT.md

- 05.12 09:15Z ARRÊT sur ordre. Branche m11/audit-projekte-1205 = 28dc862046 (D1, D2, D3, D4, D7, infobulle). Balayage large inachevé, avec 1 échec non analysé (audit-schirm-rendu). Réponse : inbox/M11/20261205T0915Z-M11-reponse-branche-sha.md

- 05.12 20261205T1029Z (nouvelle fenêtre M11, relancée par M3) : m11/audit-projekte-1205 = **7ad252b644** (base afd5b1e51c). audit-schirm-rendu corrigé dans le code (lecture du cache protégée, materialAusCache ; aucune entrée de liste). Balayage large 1028 fichiers : Berlin 1028/1028 (11810 passed, 5 skipped) ; UTC 1027/1028, seul rouge = garde d'environnement lauf4/banc-spielen (« TZ=Europe/Berlin attendu »), identique sur afd5b1e51c. v10.loi 8/8 en UTC et en Berlin ; WORTLAUT-ABDECKUNG : seule la date change (même chose sur la base), donc pas de commit. Prod afd5b1e51c déjà dans la base (merge : Already up to date). Build factice OK, aucun domaine réel dans dist/. Prêt : inbox/M3/20261205T1029Z-M11-pret.md
- 05.12 20261205T1214Z : prod c64e02ad4e (train 20) fusionnée par merge sans conflit → **94468d83fc**. Écart avec la prod : mes 11 fichiers. Générateurs : lauf4 kontrollen --pruefen rc=0, db-manifest 0 écart, WORTLAUT seule la date (pas de commit). Bancs 1029 fichiers : UTC 1028/1029 (garde Berlin de banc-spielen, identique sur c64e02ad4e), puis Berlin 1029/1029 (11816 passed). Build factice 0 domaine réel. Prêt : inbox/M3/20261205T1214Z-M11-pret.md (remplace 20261205T1029Z).
- 05.12 13:25Z : D5 CLOS (décision M3 : option A). Mesure pglite : sous B, le Fuhrpark perdrait prix, Kaution, Mietschein et Endkosten. Le runbook geld-sicht.md (l.13, 76, 88, 102) le dit déjà, donc pas de commit dans le dépôt. Branche locale d5 supprimée, 20261205104100 libéré. Libre ; attente du travail de M3 après le train22.
