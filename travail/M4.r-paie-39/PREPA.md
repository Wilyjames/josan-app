# PREPA — couloir C2a Statistik (M4.r-paie-39) · 14.11 · prod @86cba9abef
Aucun code avant le gel du 39. Une ligne par item : source@tête · commit utile · fichiers (+/-, hors tests) · état en prod · taille · besoin.
Toutes les branches sources CONFLICTENT avec la prod ET le 39 (merge-tree) : on reporte le commit utile à la main, pas de fusion de branche.

## Train 41
- GF-06 (part statistik) · fix/luecken-statistik@1f5e507515 · e897795485 · statistik/logic.js 1/1, lib/smart/bilanzWoche.js 13/1, BilanzWoche.jsx 1/1, App.jsx 6/6, GfCockpit.jsx 10/10 (→ C1a) · absent de la prod (periodeSchritt, « Keine Momentaufnahme ») ; quartalLabel déjà dans lib/dates.js · P/M · JETON App.jsx (6 lignes, remplacement) + partage GfCockpit avec C1a.
- GF-10 · fix/cockpit-k23-kachel-luecke@2892a16e9c · d59681812b (part statistik) · firmenkosten.js 19/2, lohnkosten.js 1/1, logic.js 57/8 (à marier avec `ohneLohn` de la prod), StatistikBereich.jsx 20/20, WirtschaftCockpit.jsx 1/1 ; GfCockpit 9/9 → C1a ; projekte/* hors couloir · absent de la prod · M · dépend GF-07 ; laisser projekte/* à son couloir.
- GF-14 · m1/ba-07-gf-1111@54d60e0245 · fe645237d0 · KostenInventar.jsx 10/0 · DÉJÀ EN PROD (« ✓ Standard » + « angepasst », ancre statistiker-kostenmodell-ist-standard) · 0 · à clore par preuve de contenu, rien à coder.
- ST-02 · feat/qcm-g1@48a53638f6 · d2702ad865 (WIP) · wirtschaft.js 25/0, WirtschaftCockpit.jsx 7/2 ; koordination/* 100+ lignes hors couloir · absent de la prod (K20.15 Frist Pflicht) · P côté statistik · commit marqué WIP « ungeprüft » : relire avant report ; koordination → son couloir.
- ST-03 · feat/qcm-los-a1@3074351c06 · 3074351c06 · statistik/lohnkosten.js 66/0 (lohnkostenBeimAbschluss, abschlussPerioden, kategorienSpanne, lohnkostenAgregatVon), MonatsAbschluss.jsx 5/5, LohnBereich.jsx 3/3 · absent de la prod (lohnkostenAblegen existe déjà : LohnkostenAblage.jsx) · M · ZONE PAIE/abschluss (M3) → qui porte ? derrière AUS.
- ST-04 · feat/qcm-los-a1@3074351c06 · 3074351c06 · abschluss/logic.js 14/1 (laufenderMonatWarnung), MonatsAbschluss.jsx · absent de la prod ; la prod a l'interrupteur abschluss.laufender_monat_zu (A2-durch, repository.js:461) = autre chose (porte), pas l'avertissement · P · zone abschluss (M3) → même question.
- ST-05 · feat/qcm-los-a1@3074351c06 · 3074351c06 · statistik/befunde.js 11/11 (monatsTor nachAbschlussErlaubt) · absent de la prod · P · derrière AUS.
- ST-06 · fix/cockpit-k23-kachel-luecke@2892a16e9c · d59681812b · statistik/logic.js (periodenDatum, dans les 57/8 de GF-10) · absent de la prod · P · dépend GF-06 ; même commit que GF-10.

## Train 42 (jamais écrits)
- PN-18 · aucune source · ancre StatistikBereich.jsx:922 · P · dépend GF-06.
- ST-15 (Finanzen = paie) · aucune source · M · zone paie → derrière AUS, clé à nommer.
- ST-16, ST-17 · aucune source · P chacun.
- Inventaire « tous les coûts → Statistiker » · aucune source · base DECISIONS-PROPRIETAIRE l.37 + mon LOHN-PARAMETER-INVENTAIRE · M.
- « Personalbuch → Statistik » · aucune source · DECISIONS l.30 (Lohnbuchhaltung + GF, côté serveur aussi) · M · côté serveur = SQL sans numéro → M1.a3-sql.

## Questions à M5
1. ST-03/ST-04 touchent abschluss (zone M3) : je les porte ou M3 ?
2. GF-06/GF-10 partagent GfCockpit.jsx avec C1a (M2.a2-durch) : je laisse GfCockpit à C1a.
3. « Statistik D1, D3–D6 » (train 42) n'est dans aucune liste : à qui ?
4. GF-14 déjà en prod : je le clos par preuve de contenu ?

## Conflits sur le candidat de gel @e80fdb44ef (merge-tree du commit utile seul, 09:20Z)
- 3074351c06 (ST-03/04/05) : MonatsAbschluss.jsx, abschluss/logic.js, LohnBereich.jsx, befunde.js (+ ProjekteBereich.jsx hors couloir, 2 tests). statistik/lohnkosten.js PASSE SANS CONFLIT.
- e897795485 (GF-06) : App.jsx (jeton), GfCockpit.jsx (→ C1a), 1 test. statistik/logic.js, bilanzWoche.js, BilanzWoche.jsx passent.
- d59681812b (GF-10/ST-06) : firmenkosten.js, statistik/logic.js, StatistikBereich.jsx, WirtschaftCockpit.jsx (+ projekte/*, koordination/*, GfCockpit hors couloir).
- d2702ad865 (ST-02) : wirtschaft.js passe ; conflits tous en koordination/* (hors couloir) + 1 test.

## Réponses M5 (…sslz)
- GfCockpit → C1a : lignes remises dans GFCOCKPIT-POUR-C1A.md.
- ST-03/ST-04 : je les prépare comme si je les portais (sans code) ; porteur, D1/D3–D6, GF-14 : M4 tranche.
- Pas de recalage : je règle les conflits ici, en reprenant le commit utile sur le gel définitif.

## Ajouts train 41 (M5 …z39n, 09:24Z) — sur le candidat de gel @e80fdb44ef
- 5C-R2 · m3/t36-w2-38-1113-wip@13a47f4fc1 (23 commits propres, base prod 37 @3bba51ba4b) · commit utile 064d7a3db0 (« MonatView sort d'App.jsx ») + 5d7529b854 (6 lecteurs suivent MonatView) · App.jsx 151/151 (remplacement, 22520 lignes gardées), statistik/MonatView.jsx +171 (neuf) · conflits du commit seul : App.jsx, src/__tests__/_quelle.js · M · JETON App.jsx ; APRÈS 5C-R1 (M4) ; relecture d'abord. ATTENTION : la branche contient aussi W1 (SpeicherView.jsx +163, speicherAlle.js +27, absents du gel) et LIENS/WORTLAUT (docs) : je ne reprends que la part MonatView.
- F2 · a/u-app1-ba07-f9-1111@3634b62af1 · bcd5b4a6d1 (+ banc 3634b62af1) · App.jsx 6/6 dans MonatView (colonne « Ist h », ancre monat.ist-h, heures seules, aucun montant) · istStunden.js déjà sur le gel · conflit App.jsx sur le gel · P · APRÈS 5C-R2 : les 6 lignes vont alors dans statistik/MonatView.jsx, sans jeton. AUS à ajouter (la source n'en a pas).

## Décision M4 (…6ic5, 09:55Z, relayée M5 …m2je)
- ST-03 = P33 et ST-04 = P34 → portés par M3.lohnein. ST-05 = P35 (befunde.js, Befund dans un mois clos) → reste à moi.
- statistik/lohnkosten.js PRÊTÉ à M3.lohnein pour P33 (les +66 de 3074351c06 passent sans conflit sur le gel candidat). Je n'y écris pas tant que lohnein le tient.
- Jetons : la file est tenue par CTRL (travail/M4/JETONS.md). 5C-R2 = tour 7 d'App.jsx (après 5C-R1 tour 6).
- Libellés Verlauf : inscrire dans travail/M4/AKTIONEN-DEMANDES.md (écrivain unique M4 VERLAUF).

## P35 (= ST-05) — plan de résolution, relu sur le candidat @e0744362ca (10:58Z, sans code)
- Source 3074351c06, befunde.js 11/11 : monatsTor(monat, was, nachAbschlussErlaubt) rend « mois clos » ; befundAnlegen et aufgabeVerknuepfen passent le mois clos (true) et marquent `nachAbschluss: true` ; zurücknehmen/trennen n'ouvrent la porte qu'aux Befunde `nachAbschluss` ; la mesure reste fermée.
- Conflit sur le candidat : seulement dans aufgabeVerknuepfen (le candidat y a mis clientRequestId D2 et « une tâche liée ne rouvre pas un Befund clos »). Résolution : garder les lignes du candidat telles quelles, ne changer que l'appel monatsTor (3e argument). Remplacement de lignes, aucune insertion au milieu.
- AUS : la source n'a pas d'interrupteur → clé à ajouter (proposée : statistik:befund_nach_abschluss, AUS = la porte d'avant, mot pour mot) + fiche docs/schalter.
- Bancs : qcm-los-a1 (part K0304.11b), e1-die-kette-eines-befundes (en conflit dans la source : à reprendre côté candidat, aucune assertion retirée), bancs befunde existants en AUS et EIN.
- Branche à venir : m5/t41-c2a-1114, sur le gel DÉFINITIF.

## Points ouverts tranchés par le PLAN (règle propriétaire 11:05Z, M5 …sxgc)
- « Statistik D1, D3–D6 » = ST-25 (PLAN-4 l.146 et l.372) : item DÉCISION du train 43, « tranchées selon mon Vorschlag » (DECISIONS-PROPRIETAIRE l.37). Hors de mes trains 41/42 : je ne le code pas.
- GF-14 : déjà en prod (KostenInventar.jsx, « ✓ Standard » + « angepasst », ancre statistiker-kostenmodell-ist-standard ; même texte dans le candidat @e0744362ca). Clos par preuve de contenu, aucun code.

## M5 …4vwq (11:25Z) — ajouts et règle des 4 fichiers
- PLUS DE JETONS (M4 11:20Z). App.jsx, styles.js, roles.js, backup.js : jamais dans ma branche ; je dépose les lignes dans travail/M4/lignes/T<train>/<item>.txt (fichier · n° · ancienne ligne exacte · nouvelle ligne, numérotées sur la tête du gel). Concerne : 5C-R2 (App.jsx 151 lignes), GF-06 (App.jsx 6 lignes).
- GF-13, part statistik/KostenInventar.jsx : la seule modification de m1/ba-07-gf-1111 sur ce fichier est fe645237d0 (= F4, celle de GF-14). Elle est DÉJÀ dans le candidat @aaade41fde, repliée sur la ligne 185 (même code, mis sur une ligne, gate-sweep) : rien à poser, clos par preuve de contenu avec GF-14.
- ST-25 = inventaire de TOUTES les sources de coût → Statistik : à moi, train 42.

## ST-25 — première carte des sources de coût (candidat @aaade41fde, lecture seule, À AFFINER)
Remonte déjà dans statistik (import direct) :
- Lohn → lohnkosten.js, lohnPforte.js, lohnSichtbarkeit.js (lohn/logic, buero, azk*, nachweis, lohnMonatQuelle).
- Unterkunft → unterkunft/logic.js.
- Kraftstoff → finanzenKraftstoff.js (kraftstoff/logic, repository).
- Fuhrpark (y compris Reparaturen) → fuhrpark/kostenAnteil.js, repository.
- Material / Mietmaterial → material/logic, miete, repository.
- LN Erlös (recette) → ln/erloesSchicht*.
- Nachträge → firmenkosten.js / sammler.js (par projekte).
- Personalbuch : NE REMONTE PAS — aucun fichier statistik ne lit buecher/Personalbuch (règle DECISIONS l.30 à poser).
À vérifier (montants dans le module, aucun import par statistik) :
- antraege (betragFreigegeben : Auslagen/Erstattungen ?), maB3 (betragFreigegeben/geprueft, côté MA), dateien (Belege betragCt), einsatzsteuerung (KostenTag, preisJeLiter, KostenTeilen), fahrgemeinschaft (Kosten).
Suite : pour chaque « à vérifier », dire si c'est un coût réel de l'entreprise et par quel chemin (state, repository) il doit remonter ; sans code avant le gel.

### ST-25 — les 5 « à vérifier », tranchés (candidat @e2a4323d6e, 11:50Z, lecture seule)
- antraege : montant = Vorschuss (state:sonstige_antraege, typ « vorschuss », retenue sur paie via abzugMonat/abzugBetrag). Avance, pas un coût de l'entreprise ; la retenue passe par le Lohn. Statistik ne lit pas sonstige_antraege → normal. Remonte : NON requis (à confirmer par M5 si la règle « tous les coûts » vise aussi les avances).
- maB3 (Tank côté MA : TankBeleg, TankBlattKonto…) : écrit dans state:material / fuelreq, que Statistik lit déjà (sammler.js, StatistikBereich.jsx). Remonte : OUI (par Kraftstoff/Material).
- dateien (Belege, postfachGeld.js, betragCt) : lit et écrit state:finanzen, fuelreq, ln, que Statistik lit (repository.js, StatistikBereich.jsx). Remonte : OUI, par finanzen. À vérifier au code : un Beleg du Baustellen-Postfach sans Finanzen-Eintrag reste-t-il hors Statistik ?
- einsatzsteuerung (posten/summe, state:steuerfaelle, bareme) : chiffrage d'AIDE À LA DÉCISION (coût estimé d'un choix d'Einsatz), pas une dépense. bareme lu par StatistikBereich ; steuerfaelle non lu → normal.
- fahrgemeinschaft : `betrag` = ÉCONOMIE de carburant estimée (kmErsparnis × prix), pas une dépense ; le carburant réel passe par fuelreq/fuhrpark, déjà lus. Remonte : rien à ajouter (au plus : afficher l'économie, hors règle des coûts).
=> Trou réel trouvé : PERSONALBUCH (aucune lecture Statistik). Point ouvert : le Beleg du Postfach sans Finanzen-Eintrag ; les Vorschüsse (si M5 dit qu'ils comptent).

### ST-25 — décisions M5 (…x50o, 11:50Z) et cas du Postfach (candidat @a8be01e1b9)
- Vorschüsse : PAS un coût à part (passent par le Lohn). DÉCIDÉ.
- Cœur de ST-25 au 42 : le Personalbuch → Statistik, derrière AUS.
- Beleg du Baustellen-Postfach : postfachGeld.js ne fait que MASQUER les montants selon le profil (« ••• »). Statistik ne lit ni state:dateien_archiv, ni dateien_status, ni baustellenfotos. Un Beleg compte donc seulement quand il devient une entrée Finanzen, Kraftstoff (fuelreq) ou Nachtrag ; resté dans le Postfach, il n'est pas compté. C'est voulu (pas de double compte) : j'inscris ce cas dans l'inventaire comme « compté à la saisie, pas au dépôt », sans code.
