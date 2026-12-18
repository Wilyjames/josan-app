# Planspiel V2 · 1218 — Inventaire du Planspiel EN PRODUCTION (point de départ)

Fenêtre PLANSPIEL (plan 1217), branche `reprise/planspiel-v2-1218`. Ordre de la Chefin : partir du Planspiel en production
et le corriger, pièce par pièce, jusqu'à ce qu'il corresponde exactement au concept V2 ; ne rien inventer.

- **Prod** = `origin/reprise/pose-1217-j` @ `de7348af1b`. Base de travail = tête de `origin/reprise/pose-1217-k`
  (`92e21a201f` : prod + Steuerpult P1–P4 + couche « Stadt » V2, clés AUS) + E1 de la fenêtre V2 (`reprise/planspiel-live-1218`).
- Source de l'inventaire : étude `docs/plan-1217/etude-v2/ETUDE-3-planspiel-temps-reel.md` (A.6, D.8, D.9), **revérifiée
  sur le code de prod** le 18.12. pour les points marqués ✔ ci-dessous.
- CV:n = ligne du concept `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md`. « Lot » = lot de l'étude (E2 … E8).
- Légende : **RÉEL** = lu dans l'app par une porte existante ; **FIGÉ** = copie datée (juste au jour de la copie, ne suit
  plus l'app) ; **INVENTÉ** = monde d'exercice ou exemple ; **FILTRÉ** = maquette dont l'app cache les chiffres.

## 1. Ce qui est RÉEL aujourd'hui — on le garde, on le rend vivant et daté

| Élément de la ville | Source en prod | Fréquence en prod | Ce que j'en fais | Lot · CV |
|---|---|---|---|---|
| « Ist X Std. » + « + N offen » d'une gare | O3 `rk.ist.glied.N` (modèle du Leitstand) | à l'ouverture | relu quand une clé du plan / LN / Ist sonne ; « Stand hh:mm · Quelle » | E2, E4 · CV:931, 189 |
| « Ziel N % » d'une gare | Soll réglé (`app.werte`) | à l'ouverture | relu au signal « zwilling » | E2, E4 · CV:189 |
| Couleur des gares, anneau « hier hakt es » | O3 (goulot, Ist) | à l'ouverture | idem ; état toujours icône + mot + couleur | E2, E4 · CV:1403 (R34) |
| Petits trains = dossiers en route (24 au plus, jamais Lohn) | O8 `ablaufGesten.liste()` (`state:ketten` + `state:koordination`) | **60 s** (seul « temps réel ») ✔ `appDaten.jsx` | réveillés par la sonnette ① (< 1 s) ; 60 s = filet si le canal est coupé | E2 · CV:189, 779 |
| Animation d'un « fait » (dossier démarre / avance / finit), 8 au plus | différence entre deux lectures des dossiers | 60 s | gardée telle quelle ; E3 y ajoute les événements du Verlauf (un par événement réel) | E2, E3 · CV:779, 914-918 |
| 3 « Projekt der Woche » | **CORRIGÉ 18.12 (remarque de la Chefin)** : réel mais TRONQUÉ — les 3 projets les plus chargés seulement (`quellenLeser.js:102`, `.slice(0, 3)`) ; un Projekt regroupe plusieurs Baustellen (`leitstand/kette.js:115-134`) ; **aucune Baustelle n'est dessinée** | à l'ouverture | lot « Baustellen réelles » (avant le design) : une maison par Baustelle réelle de la semaine, TOUTES, nom `e.baustelle` du Wochenplan déjà lu (weeks de leitstandLesen), projet, état, Stand | Baustellen · CV:298-313 |
| « Was läuft? », « Zusehen », « Mein Platz », « Deine offenen Schritte » | O8, O1, Mein Zwilling | ouverture ; dossiers 60 s | relus à la sonnette | E2 |
| « Überblick » : signaux à moi, Kreislauf, Fristen, Eskalation, Drähte | O2, O3 | à l'ouverture | relus à la sonnette ; date et source par élément | E2, E4 |
| « Was wäre, wenn? » (Vertretung, leviers) | O4 | à l'ouverture | inchangé (c'est un essai : bandeau « Probe » permanent) | CV:358-364, 783 |
| Onglet « Einstellen » (Probe, Ja, Verlauf) | gestes existants O5 | après « Ja » tout est relu | inchangé (la ville n'ajoute aucun geste) | CV:910 |
| Démarrages réels par événement (`live` d'O2) | `n3_ereignis_starts_lesen` | lu, **jamais affiché** | affiché dans la centrale Autopilot | E6 · CV:1051, 1105 |
| Niveaux de l'Autopilot (Leitung, clé A3) | `autopilot_stufen_lesen` | à l'ouverture | niveau + **sa source**, et les actes du jour à part | E6 · CV:1078, 1051 |
| Steuerpult P1–P4 (K, clés AUS) | `zwilling_ablauf_stufen_lesen`, `autopilot_stufen_lesen`, `zwilling_auftraege_lesen`, `netz_zwilling_verlauf` | 1 lecture au montage | ses lectures nourrissent la centrale et sont relues à la sonnette (E6) | E6 |

## 2. Ce qui est FIGÉ — remplacé par la lecture réelle ou par « nicht gelesen »

| Élément | Copie de quoi, de quand | Preuve prod | Ce que j'en fais | Lot · CV |
|---|---|---|---|---|
| Nom des 7 gares | `GLIEDER` copié dans `daten.json` | `plan/p1-daten.js:314` | lu dans `GLIEDER` du code | E8 |
| Fiche d'une ligne du catalogue, maisons du catalogue | `katalog-1213.json`, copie du 13.12. ✔ `p4-blatt.js:255` | | catalogue lu (`zwilling_katalog_lesen` / `_stand`) | E8 · CV:189 |
| Fiches d'éléments | relevé figé `fiche.gen.json` | `lesen/fiche.js:1-45` | phrase lue ou « Beschreibung » sans quantité | E8 |
| ≈ 1 320 éléments et phrases des couches `stadt/schicht-*.js` (ponts « im Code geprüft (15.12.) », 184 assistants, « 52 Regeln … an », niveaux, exceptions, onglets, Fristen par profil, phases, « 160 Drähte », « 178 Aufgaben ») | tables recopiées le 15.12. | `schicht-kern.js:13,45-125,259` ; `schicht-kette.js:405-417` ; `schicht-netz.js:74-103,178` | état lu (clés, catalogue, lecteurs) ou « nicht gelesen » | E8 · CV:189, 338 |
| Moteur de l'app recopié | `stadt/motor-echt.gen.js` du 15.12. 14:34 UTC | ligne 1 | les fonctions pures de l'app, importées par les lecteurs | E8 |
| État des clés de la maquette | `schluessel.gen.json` du 15.12. | `p1-daten.js:303` | déjà remplacé dans l'app par la carte lue ; fichier retiré | E8 |
| Textes corrigés à la main (« 765 Zeilen », « 38 Assistenten », corrections « in der Produktion ») | `plan/p1a-korrektur.js` | `:41-77` | phrase lue ou sans quantité | E8 |
| Nom de profil « QM » | table de la maquette | `adapter.js:30` | `DROLE_LABEL` | E8 |
| Liste « Einstellen » + « Von dir eingestellt » | relevé `ZS_STELL` + **mémoire locale** `planspiel-motor-1215c` (→ `app:planspiel-1215:motor`) ✔ `p2-motor.js:12-14` | | « Von dir eingestellt » = mes lignes du Verlauf | E3, E8 · CV:1223 |
| Organes, Kommunikation, Mitarbeiter (textes) | textes fixes | `p1-daten.js:121-148` | **gardés** : textes d'aide, marqués « Beschreibung », sans quantité | D.8 |

## 3. Ce qui est INVENTÉ — disparaît (clé `planspiel:ohne_maquette_1218`, lot E8)

| Élément inventé | Preuve prod | Remplacé par | CV |
|---|---|---|---|
| « Übungswelt (erfunden) », KW 51/2026, « 3 Baustellen (erfunden) », heures de la chaîne | ✔ `daten.json` (`welt`) | lectures réelles (gares O3, projets, dossiers) | CV:1301 |
| Calendrier « KW 51 = jetzt (14.–20.12.) » | ✔ `schicht-zeit.js:24` | `heute` réel passé par l'hôte | CV:931, 937 |
| Motor-Uhr qui tourne toutes les **6 s** sans rien lire | ✔ `schicht-kern.js:518` | heure **lue** du dernier passage d'un moteur, sinon « nicht gelesen » | CV:958 |
| 8 « Vorgänge », personnes des Baustellen A/B/C du « Mo 14.12. » | `schicht-netz.js:55-65,130-131` | dossiers lus, objets V2 réels | CV:298-313 |
| Scénarios minutés « Montag 16:00 », « Mo 05:40 » | `schicht-kette.js:913-922` ; `schicht-netz.js:898` | effets déclenchés **seulement par un événement réel du fil** | CV:779, 958 |
| Histoires « Rundgang » / « Regelkreis » sur la Übungswelt (horloge du 14.12.) | `p5-spiel.js:312,318` | histoires rejouées depuis le fil réel | CV:779 |
| Libellés des arcs au clic (« liefert · 2 offen », « X Std. fehlen », « gemessen · X Std. ») — **chiffres de la maquette visibles aujourd'hui** | `p6-seite.js:57-105` ; `p3-karte.js:524-534` | relations réelles (Zuteilungen, `v2/propagation/dossier.js`) ; heures = O3 | CV:334, 338 |
| Arcs du « Netz » vers des dossiers inventés ; pastilles calculées sur `S.dossiers()` | `p6-seite.js:99,112-115` | `PL.appLeben()` (dossiers lus) | CV:338 |
| Tuile du Leitstand « Welt: Übungswelt (erfunden) » | `schicht-kern.js:378` | rien (retirée) | — |
| Couche V2 « Verdikte auf den Baustellen · Baustellen A · B · C (erfunden) » (K, clé AUS) | `v2/ansicht/stadt/V2StadtSchicht.jsx` | objets réels par `anschlussLesen` (V2-RACCORD) | E5 · CV:298-313 |
| 8 ponts (conditions) | gris « nicht gemessen » dans l'app (correct, pas inventé à l'écran) | état réel des conditions par objet | E5 · CV:334, 1301 |

## 4. Ce qui manque complètement (le jumeau doit le montrer)

Fuhrpark, Kraftstoff, Unterkunft, Material, Fahrgemeinschaft, Verwaltung, Dokumente, Abwesenheiten (seulement
« nicht verfügbar », **jamais le motif**, CV:305), Chat (compteur, jamais le texte), Glocke, Josan, comptes, faits du
Zwilling, actes de l'Autopilot, Vernetzung (étude B.2, D.9). Lots E3 (fil du Verlauf), E5 (quartiers), E6 (centrale).
Paie : **jamais** (gare 6 « nur sichtbar »).

## 5. Temps réel : aujourd'hui → cible

- Aujourd'hui : **aucun abonnement** ; dossiers relus toutes les 60 s ✔ ; tout le reste à l'ouverture de l'onglet.
- Cible (E2) : la ville écoute les sonnettes qui sonnent **déjà** dans chaque session — ① `app_state_rt`, ⑥ Broadcast
  « zwilling », magasin « Ein Zustand », ② droits — et ne relit **que** la lecture touchée, au plus une fois par 2 s,
  seulement ville à l'écran et onglet visible ; 60 s reste le filet si le canal est coupé. Bandeau « Live » /
  « Live unterbrochen seit hh:mm » / « Offline · Stand hh:mm » (CV:189, 779, 931, 953).
