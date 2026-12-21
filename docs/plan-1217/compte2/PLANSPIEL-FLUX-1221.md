# PLANSPIEL FLUX — 21.12.2026 (fenêtre C2-PLANSPIEL-FLUX, compte 2)

Plainte du Chef : « le Planspiel est toujours immobile, on ne voit aucune interaction entre les éléments », puis en cours de lot :
« les animations doivent être compréhensibles … on doit pouvoir sélectionner ce qu'on veut voir, par dimension ; on peut tout
voir en même temps ». Branche `c2/planspiel-flux-1221` (prod h71 `ba76e0521a` fusionnée).

## Ce qui circule maintenant, seul, sans geste (dans l'app, mouvement non réduit)

| Dimension | Forme | Source RÉELLE | De → vers |
|---|---|---|---|
| Drähte | fil cyan qui coule | catalogue des Drähte × décisions lues `q.draehte` (vivant = ja et Stufe ≥ 1) | source du Draht (Sinne / Zeit / Regler / profil du pas) → profil du 1er pas de l'Ablauf |
| Folgen | fil or qui coule | catalogue 1217 (`pupitre.gen.json`, 700 Abläufe), suites `f` vers un AUTRE domaine | quartier du domaine → quartier du domaine suivant |
| Signale | fil violet qui coule | catalogue 1217, `sig.an` | quartier du domaine → profil qui reçoit le signal |
| Vorschläge | point bleu | Netz-Verlauf `vorschlaege` (un Draht a tiré) | source du Draht → profil du pas |
| Vorgänge | point menthe | Netz-Verlauf `vorgaenge.eroeffnet_am` | Netz der Abläufe → profil du pas |
| Erledigt | point blanc | Netz-Verlauf `vorgaenge.geschlossen_am` | profil du pas → profil du pas suivant (sinon Gedächtnis) |
| Aktionen | point orange | Netz-Verlauf `aktionen.erledigt_am` (non simulées) | Hände → profil du pas |

- Points : rejoués dans l'ordre réel des 7 derniers jours en **Zeitraffer**, échelle et heure affichées (« 1 s = 30 min · jetzt gezeigt : TT.MM.JJJJ hh:mm »), au plus 14 en vol.
- Rien d'inventé : source pas lue → aucune ligne/aucun point et la légende écrit « nicht gelesen ». Lohn : jamais (profil, domaine, Ablauf ou signal protégé sautés).
- **Sélecteur par dimension** (la légende, en haut à gauche, boutons — pas de `<select>`) : « Alle zeigen » ; un clic sur une dimension quand tout est montré ne garde qu'elle ; ensuite chaque clic ajoute/retire. Chaque bouton : couleur, forme, nom, nombre, une phrase (« Signal → Ablauf, den es startet »). Repliée par défaut sur téléphone.
- Domaine → quartier (p1b-app.js `FLUSS_ORT`) : plan → Einsatzleitung, terrain → Teamleiter, ln → LN-Management, res → Materialwirtschaft, verw → Verwaltung, komm → Kommunikation, netz → Netz der Abläufe, projekte → Projektmanager, geld → Geschäftsführung, notation → QM ; lohn → rien.

## Où
- `src/modules/planspiel1215/host/fluss1221.js` (pur, nouveau) : Netz-Verlauf → trajets datés ; Drähte vivants ; catalogue 1217. Ids moteur via `motorId1217`, pas → profil via le catalogue V2 1216 puis la correspondance 1216 de l'ancien catalogue.
- `host/spaet.js` (la ligne d'export complétée, toujours 7 lignes) : `appDatenLaden` pose `PL_APP.fluss`, accesseur **non énumérable** (Object.keys inchangé) recalculé à chaque nouvelle lecture `_q`.
- `docs/planspiel-1215/plan/p1b-app.js` (`PL.appFluss`, `PL.flussOrt`), `p3-karte.js` (`flussTakt`, appelé seulement dans la branche décor : arrêt onglet caché / ville quittée / mouvement réduit), `plan.css`, `plan-app.css` (avant le bloc DESIGN PREMIUM) ; `planspiel.gen.js` régénéré par app-bauen.mjs.

## Contraintes de la remise : toutes tenues, aucune retirée
Pas de clé énumérable nouvelle sur PL_APP, aucune ligne ajoutée à appDaten.jsx, Pupitre.jsx ni PlanspielTor.jsx (garde puls-1218 : un premier essai dans PlanspielTor a été retiré au profit de spaet.js), les 53 anciennes voies non restaurées. Aucune clé (Schalter) : le flux est vivant dès la pose.

## Mesure Chromium (`docs/captures/planspiel-flux-1221/mesure.json`, 60 s par état, sans geste)
Données « daten » = Drähte : trace réelle des 160 décisions du 28.11 ; Netz-Verlauf : DÉMONSTRATION de capture (213 lignes sur de vrais ids V2, heures tirées sur 7 jours) — jamais dans l'app.

| | flux (points)/min | fils qui coulent | img/s | images > 50 ms / 60 s |
|---|---|---|---|---|
| prod ff59b486c5, 390 / 1280 | 0 / 0 | non (ville `still`) | 60 / 60 | 0 / 0 |
| lot, rien lu, 390 / 1280 | 0 / 0 (« nicht gelesen ») | oui (catalogue 1217) | 59,5 / 59,7 | 0 / 0 |
| lot, données, 390 / 1280 | **34 / 34** | oui (38 Drähte, 19 Folgen, 14 Signale) | 53,3 / 55,8 | 4 (max 67 ms) / 1 (50 ms) |
| lot, mouvement réduit | 0 | non, rien de plus dessiné | 60 | 0 |

Les images lentes tombent pendant les 4 captures d'écran prises DANS la fenêtre de mesure (Chromium sans GPU). Sélecteur prouvé : `auswahl` dans mesure.json + `*-auswahl-alle.png`, `*-auswahl-folgen.png`, `*-auswahl-folgen-vorgaenge.png` (Folgen seule : 0 Draht, 19 Folgen, 0 Signal ; « Alle » rétablit tout).

## Paquet « dimensions » (demande COORD2 du 21.12, 17:44Z, d'après le Chef) — @993ae9c4c1
- Les dimensions non choisies restent **en sourdine** (fils pâles et immobiles, points à 15 %) au lieu de disparaître.
- Le choix est **gardé dans le navigateur** (localStorage `planspiel.fluss.dimensionen`, rien n'est envoyé ; stockage fermé → tout).
- Chaque fil et chaque point dit ce qu'il est au survol / toucher (titre en allemand : dimension, phrase, de → vers, nombre ; point : Ablauf, Schritt, date).
- Dimensions = les vraies familles de flux (Drähte, Folgen, Signale, Vorschläge, Vorgänge, Erledigt, Aktionen), pas des familles métier
  (Personal, Material…) : les données lues ne portent pas ce classement de façon fiable ; les quartiers le montrent par leur bâtiment.
- Pas de clé `planspiel:flux_dimensionen_1221` : le sélecteur fait partie du lot, sans clé comme lui.
- Banc Chromium `node scripts/planspiel-flux-1221/captures.mjs <gen> docs/captures/planspiel-flux-1221 5 dim` → `dimensionen.json` :
  390 et 1280, chacune des 7 dimensions seule = seule vive, les autres en sourdine ; « Alle » = tout vif : **ok partout**.
