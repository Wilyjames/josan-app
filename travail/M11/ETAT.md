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
