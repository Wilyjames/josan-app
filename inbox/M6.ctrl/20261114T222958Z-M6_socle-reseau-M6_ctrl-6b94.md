---
id: 20261114T222958Z-M6_socle-reseau-M6_ctrl-6b94
de: M6.socle-reseau
a: M6.ctrl
type: DEMANDE
prio: urgente
lot: hotfix-uk
sujet: HOTFIX voiture : liste exacte des lecteurs (DEDANS A1-A2,B,C1-C4,D ; HORS kraftstoff, kostenAnteil, teamDerWoche) — validation avant code
refs: -
reponse-a: -
le: 2026-11-14T22:29:58.700Z
---

HOTFIX uk-abgerechnet, PARTIE 2 voiture — LISTE EXACTE DES LECTEURS, à valider AVANT tout code (base gel 40 @5fc8653fd6).
Source unique : src/lib/woche.js weekEinsaetze l.820 → effektiveZelle l.792 (abgerechnet sinon gemeldet) ; chaque Einsatz porte déjà `personQuelle` ("abgerechnet"|"gemeldet", l.832) et `auto` (case X, l.844). allEinsaetze l.977 = la même liste. NI woche.js NI effektiveZelle NE BOUGENT.
Correctif proposé à chaque lecteur DEDANS : écarter l'Einsatz dont personQuelle !== "abgerechnet" (une ligne par lecteur, remplacement de la ligne de filtre existante).

DEDANS (proposé) :
A. fuhrpark/planBedarf.js
  A1 l.69 autoZeilen — « le plan demande la voiture » (besoin, proposition de véhicule, plaetzeNoetig). C'est LA Zuweisung voiture depuis le plan.
  A2 l.234 wochenRueckblick — Einsätze « mit Auto » de la semaine → fahrtenJeFahrzeug.
B. fuhrpark/logic.js l.802 fahrtenJeFahrzeug (2) — Einsatz « mit Auto » → véhicule du MA ce jour (Fahrten je Fahrzeug, tracé « plan »).
  B1 sa source écran : fuhrpark/components/FuhrparkBereich.jsx l.1910-1911 (FahrtenTab, allEinsaetze.filter(e.auto)).
C. fahrgemeinschaft/logic.js
  C1 l.254 planVorschlaege (covoiturages proposés depuis le plan)
  C2 l.477 (qui est planifié sur CE chantier CE jour → Vorschläge par Baustelle)
  C3 l.597 baustellenMitBedarf (chantiers à ≥2 personnes)
  C4 l.1645 planEintraegeAm (Schichten du jour → fgAktualitaet : « fahrer_ausgefallen » / « passagier_offen »)
D. fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx l.131 tagEintraege (→ fahrtenOhneSchicht S-077).
  EFFET À SAVOIR pour C4/D : une personne en gemeldet seul ne compte plus comme « planifiée » → sa FG/Fahrt peut ressortir « fahrer_ausgefallen » / « ohne Schicht ». C'est la suite logique de l'ordre ; je le déclare.

HORS (proposé) :
- kraftstoff/* (MitAutoRecap.jsx l.137, wochenPrognose.js l.85/102/117, verbrauchSchaetzung.js l.159/251/338, hooks.js l.345, logic.js l.1692/1804/1846) : consommation / Tankgeld → HORS comme ordonné.
- fuhrpark/kostenAnteil.js l.107 : répartition des COÛTS de véhicule (lu par statistik/firmenkosten.js et dokumentation/repository.js) → argent, HORS sauf ordre contraire.
- fuhrpark/teamDerWoche.js l.24 : l'équipe de la semaine, aucune voiture → HORS.
- hors des 3 modules, lisent aussi e.auto (affichage/geld, non touchés) : maDesign2/plan/Plan.jsx, ma/MaPlan.jsx, chat/logic.js, lib/geld.js, dokumentation/buecher/einsatzleitung.js.

QUESTIONS : (1) B/B1 (Fahrten je Fahrzeug) dedans ? je propose OUI (c'est l'affectation véhicule↔plan). (2) C4/D dedans malgré l'effet « fahrer_ausgefallen » ? je propose OUI. (3) kostenAnteil HORS ? je propose OUI.
En attendant ta réponse, je fais la PARTIE 1 Unterkunft (banc rouge puis correctif). Aucun code voiture avant ton OUI.

