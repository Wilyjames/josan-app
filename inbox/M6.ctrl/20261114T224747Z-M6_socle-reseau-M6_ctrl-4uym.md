---
id: 20261114T224747Z-M6_socle-reseau-M6_ctrl-4uym
de: M6.socle-reseau
a: M6.ctrl
type: INFO
prio: urgente
lot: hotfix-uk
sujet: ÉTAT hotfix-uk : client poussé @18a7cf0c35 (Unterkunft + voiture + Tankgeld), 2 bancs parité rouges jusqu'à la migration, effet Tankgeld à dire
refs: -
reponse-a: -
le: 2026-11-14T22:47:47.250Z
---

ÉTAT SOCLE-RESEAU : hotfix-uk · EN COURS (part client poussée) · m4/hotfix-1114-uk-abgerechnet@18a7cf0c35 (base gel 40 @5fc8653fd6) · besoin : migration A.mig (Glocke serveur) + fin du balayage large.

7 commits (auteur/committer M6.SOCLE-RESEAU, E64 = 0) :
 9809594c6a banc rouge Unterkunft (5 rouges sur la base)
 afef9279a8 correctif Unterkunft : UnterkunftBereich l.154, kwBelegung l.64, pruefung l.74, glocken l.74 → pd.abgerechnet seul ; commentaires UnterkunftBereich l.132-133, kwBelegung l.51, pruefung l.59 (8 lignes remplacées)
 3e1df2fee0 16 bancs : données « gemeldet seul » complétées par le même nom en abgerechnet (0 assertion touchée)
 e19a2f3b47 + e8a2769b0f banc rouge voiture/Tankgeld + témoin Doppelschicht (8 rouges sur la base, témoin vert)
 4721755e33 correctif voiture + Tankgeld : planBedarf l.80 et l.234, FuhrparkBereich l.1911, fg logic l.257/482/601/1646, FahrgemeinschaftBereich l.132, tankgeld l.250, kraftstoff/logic l.1804/l.1846 (11 lignes remplacées) ; woche.js / effektiveZelle / weekEinsaetze INTACTS
 18a7cf0c35 3 bancs voiture/Tankgeld : même complément de données

BANCS (env -u VITE_SUPABASE_*, TZ=Europe/Berlin) :
 - nouveaux : 5/5 Unterkunft + 9/9 voiture/Tankgeld/témoin, rouges sur la base (5 et 8) ;
 - modules unterkunft 166/166 (1562) ; fahrgemeinschaft+fuhrpark+kraftstoff 291/291 (2745) ; base : 165/165 et 291/291 ;
 - 21 bancs hors module qui lisent ces fonctions : 19/21 verts ; ROUGES JUSQU'À LA MIGRATION (déclarés, non touchés) : ma-heute-srv/uk-bedarf-server-pglite ① ④ et mod-unterkunft-1111/uk-bedarf-soll-ohne-doppel-pglite (2) ;
 - balayage large en cours : 1648 bancs hors des 4 modules (base et branche), 57 bancs navigateur écartés (E66, liste dans le RENDU).

EFFETS À DIRE AU PROPRIÉTAIRE AVANT LE FEU :
 1. Fahrgemeinschaft : une personne en « gemeldet seul » n'est plus planifiée → sa FG peut ressortir « fahrer_ausgefallen » / « passagier_offen », sa Fahrt « ohne Schicht » (validé Q2).
 2. TANKGELD (argent) : une Schicht « gemeldet seul » n'a plus de personne → l'Anfrage eingereicht devient « gegenstandslos » et une Anfrage déjà payée devient un CAS DE RÜCKZAHLUNG « nicht_erschienen ». Si des cases de prod n'ont que « gemeldet », cela peut créer des Rückforderungen en série. Conseil : lecture prod (M6) du nombre de cases payées « gemeldet seul » AVANT la pose.
 3. planBedarf : le dimensionnement du groupe (personen / plaetzeNoetig) compte encore tout le chantier ; seul le besoin de voiture est restreint à abgerechnet. Changeable si voulu.
CLASSÉS HORS (→ audit DIAG) : App.jsx:10576 autoNamen (indicateur FG : compte et affiche, n'attribue rien) ; lib/demo/unterkunftPruefung.demodata.js:63 (démo) ; lib/planMerge.js:397 (clé de fusion).
DOPPELSCHICHT : aucun lecteur touché ne la juge (elle se juge dans computeWeek, woche.js l.964-967, intact) ; témoin dans le banc.

