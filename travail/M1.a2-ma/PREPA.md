# PREPA M1.a2-ma (C6a Fuhrpark) — une ligne par item
- FZ-06 (T40) · source m1/ba-14-t07-1112@ecbd0c08eb · bussgeld.js + banc t07 (sans conflit sur e0744362ca, 385/385, 0 sortie) · App.jsx 0 ligne (déjà au gel) · clé fuhrpark:bussgeld_abzug AUS · lignes/T40/FZ-06.txt · branche m5/t40-fz06-1114 au gel définitif
## Train 41 — essai à sec (merge --no-commit) sur le gel candidat e0744362ca, 11:40Z. Rien de ces sources n'est dans le gel.
- GF-11 (part module) · fix/k3-reparatur-freigabe@adbc7bd386 · 7 conflits (rechteKatalog.js, fuhrpark FuhrparkBereich.jsx, FuhrparkWaechter.jsx, logic.js, repository.js + 2 bancs) · 0 fichier d'assembleuse · migration 20261031120100 (droit sonder.reparatur_freigeben) : SQL réécrit SANS numéro, à remettre à M1.a3-sql par M5 · clé à créer (AUS) · même branche que FZ-01 et FZ-02 : je les fais ensemble, à la main, fichier par fichier
- FZ-01 · même source · fuehrerscheinRecht.js (neuf), FuhrparkBereich.jsx, repository.js (conflits ci-dessus) · 0 ligne d'assembleuse · clé : aucune au plan → j'en mets une AUS (fuhrpark:fuehrerschein_recht) puisque l'écran change sans droit
- FZ-02 · même source · plausibel.js, kfzBetragRueckfrage.js, anfrageZuordnen.js, fuehrerscheinWaechter.js (neufs) + FuhrparkBereich.jsx, FuhrparkWaechter.jsx (conflits) · 0 ligne d'assembleuse · clé AUS à poser (cloches neuves)
- FZ-04 · m1/ba-05-material-1111@371e5ebea4 (le @a2b0d5f2fc du plan n'existe plus sur le dépôt) · part fuhrpark : bedarfGlocke.js, tagesTakt.js, tuevNeu.js, FuhrparkWaechter.jsx (sans conflit) ; conflits hors couloir : kraftstoff (KraftstoffLeitstand, kraftstoffPostfach) et material (à M1.ba-22, C7) · 0 ligne d'assembleuse · je ne prends que la part fuhrpark/
- FZ-07 · m1/ba-05-suite-1111@b9d2a0f3b6 · fahrgemeinschaft/* (FahrgemeinschaftBereich, FgProbleme, logic, meineMeldungen) ; conflit fahrgemeinschaft/repository.js → ces lignes vont à M2.s-droits37 ; echtzeitKarte.js EN CONFLIT : jamais dans un lot, régénéré au gel · material/* à C7 · 0 ligne d'assembleuse
- P64 (part Fuhrpark) · même source ba-05-suite · src/modules/fuhrpark/meineMeldungen.js (sans conflit) · la part App.jsx de P64 est à C-MA, pas à moi
- FZ-10 · a/rev-fahrgemeinschaft-1111@432e0667d0 · 2 conflits (FahrgemeinschaftBereich.jsx, fahrgemeinschaft/repository.js) · d'abord prouver ce que le train 32a a déjà pris (plan) · lignes de repository.js → M2.s-droits37 · après FZ-07 (même fichiers)
- FZ-11 · a/u-app3-d-1111@204b040fc4 (part A#41-bis seule) · App.jsx 1 ligne → travail/M4/lignes/T41/FZ-11.txt (l.12471) · banc flotte-a41bis-verbrauch-bus à porter · pas de clé (plan)
- FZ-12 · t10-gs-audit@6ec122993c (part fuhrpark seule) · fuhrpark/repository.js l.1181 : retirer `akteur: neu.wer || null` (la personne au Verlauf vient de la session) · le commentaire de la source porte un NOM DE PERSONNE : je ne le reprends pas · bancs : gs0-d3-le-journal-nomme-la-personne, didem-16, agenten-fuhrpark-stille-schreibungen · pas de clé (plan) → je propose une AUS si M5 la veut
- Ordre de pose proposé (fichiers communs) : FZ-12 → FZ-11 → FZ-04 → GF-11+FZ-01+FZ-02 (repository.js, FuhrparkBereich.jsx) → FZ-07 + P64 → FZ-10. Branches m5/t41-c6a-1114 (une par item si M5 préfère). Tout au gel définitif.
## Mise à jour 11:59Z (réponses M5 …nuyw)
- GF-11 : SQL du droit chez M1.a3-sql (pas moi) ; je ne fais que la part module. Pas de brouillon SQL chez moi.
- FZ-01 / FZ-02 : clés AUS fuhrpark:fz01_fuehrerschein_recht et fuhrpark:fz02_fristen_glocken, fiche docs/schalter + ligne ETAT-CIBLE, au gel définitif.
- FZ-07 : 13 lignes de fahrgemeinschaft/repository.js → travail/M1.a2-ma/FZ-07-10-fg.txt (base @e2a4323d6e) ; essai local 76 bancs 872/872, 0 sortie.
- FZ-10 : DÉJÀ DANS LE GEL (fusion à 3 voies : 0 ligne restante, repository.js et FahrgemeinschaftBereich.jsx) → retrait proposé.
- FZ-01 (12:16Z) : DÉJÀ AU GEL (REV-FUHRPARK 12 écran l.949-951, magasin repository.js l.1116 ; REV-15 droit GF) ; bancs rev-12/rev-15 8/8 → retrait proposé, aucune clé créée
- FZ-02 (12:24Z) : RENDU m5/t41-fz02-1114@2fe11adfe9 — K1/K4/K5/K6 derrière fuhrpark:fz02_fristen_glocken ; pas de ligne ETAT-CIBLE (gardes serveur seules)
- P64 fuhrpark (12:25Z) : RENDU m5/t41-c6a-1114@c7b497c163 (meineMeldungen.js + banc, tels quels de a95340ab13)
- FZ-12 (12:26Z) : NON codé — gel GS-0 D3 corrige à l'écran ; banc ② fige le dépôt par décision M4 → retrait proposé. FZ-11 : banc lit App.jsx, va avec la ligne chez l'assembleuse
- FZ-04 (12:31Z) : RENDU m5/t41-c6a-1114@95d627bde6 (F-02 sous fuhrpark:fz04_tuev_grenzen, F-03 sans clé, F-04 au gel)
- GF-11 (12:40Z) : RENDU m5/t41-c6a-1114@988ee5b65c (part module, clé fuhrpark:gf11_reparatur_freigabe AUS, sans SQL ni catalogue)
- FZ-07 (12:43Z) : RENDU m5/t41-c6a-1114@7f8a535b91 (part fahrgemeinschaft hors repository.js) ; 3 bancs dépendants dans FZ-07-baenke-C6b/
