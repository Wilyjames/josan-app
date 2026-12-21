# fix:planspiel_l9_vue_reelle_1221 — Planspiel · Terrain (« Der Mitarbeiter macht die Stunde ») : la vue téléphone réelle par salarié (21.12.2026)

**Clé** : `read_from["fix:planspiel_l9_vue_reelle_1221"] = "an"` — AUS par défaut (absente), client seulement. Aucune migration. Clé fix : pas de ligne dans
`src/modules/v2/pilot/plan.js`. Lue par `src/modules/planspiel1215/host/TerrainOrt1221.jsx` (`vueReelleAn`, littéral exact, seule la valeur « an » allume).
Effet seulement avec la clé du lot `planspiel:v2_terrain_ort_1221`, l'écran `concept:v2_ecran_terrain_1217` et la clé des écrans
`fix:planspiel_l9_ecrans_v2_1221` AN.

**Autorisation** : le Chef, 21.12 — « J'autorise la fonction des rappels annulés (L8 §4.1, totaux seulement) et la vue téléphone réelle par salarié pour
la direction (L9 §10.5). » ; « J'autorise l'accès au code de la paie » ; « Rien n'est supérieur au concept, même pas le code de la paie ». Entrée V2_HOSTS
(`src/modules/v2/zeit/__tests__/zeit.test.js`) de `TerrainOrt1221.jsx`, cibles ajoutées (import() dynamique, seulement sous la clé) :
- `src/modules/v2/anschluss/appStand.js` (le Wochenplan déjà chargé par l'app)
- `src/modules/v2/ansicht/terrain/maEcht.js` (les Schichten d'une personne ; `ohneAbwesenheit` retire les jours d'absence, filtre non réécrit)

Et le module NEUTRE `src/lib/schichtKern.js` (sans paie ; extraction L9, voir ci-dessous).

**Clé AUS** : la ligne « Die echte Ansicht eines Mitarbeiters: nur auf seinem eigenen Telefon. Hier: nicht gelesen. » ; rendu identique à l'octet ;
rien chargé ; R33 (recette.test.js) inchangé et vert.

**Clé AN** : la direction choisit une personne du Wochenplan chargé (boutons, aucune liste déroulante) et voit SA vue téléphone réelle (TerrainMaKarte)
et ses Schichten de cette semaine et de la suivante (« am TT.MM.JJJJ, Uhrzeit · Baustelle »). Les confirmations (statusVon) ne sont pas lues ici :
« Bestätigung: nicht gelesen », la carte en état « nicht gelesen », jamais un faux statut. Anträge non lus → rien n'est montré (jamais un jour
d'absence, jamais un motif). Le nom apparaît à l'écran seulement.

**Module neutre `src/lib/schichtKern.js`** (nom stable) : `statusWirkung` — COPIE mot pour mot de lib/lohn.js (lib/lohn.js intouché ; source citée :
prod f25c95657b, lignes 88-98 ; tenue égale par les bancs, contre-épreuve faite) ; `effektiveZelle`, `schnappschuss` (de lib/woche.js), `sKey`,
`gehoertZu` (de bestaetigung/logic.js) — déplacés mot pour mot, réexportés à l'identique par les anciens fichiers ; `weekEinsaetzeKern(week,
umgebung)` = le corps de weekEinsaetze mot pour mot, la paie (netMinutes, porte de confirmation, constat) injectée par lib/woche.js ;
`weekEinsaetzeOhnePaie` (net = « nicht berechnet », null) ; `alleSchichtenVonKern`. netMinutes reste dans lib/lohn.js. Aucune formule ne change :
bancs `src/lib/__tests__/schicht-kern-1221.test.js` (référence = sortie de l'ancien chemin, vraie paie, UTC et Europe/Berlin) et
`src/lib/__tests__/lohn-schicht-kern-1221.test.js` (banc de paie, PAIE_ECHT=1 : la copie = l'original ; nouveau chemin = ancien, à l'octet).

**Rückweg** : clé absente ou ≠ "an" → le rendu d'avant, à l'octet. Rien n'est écrit, aucune migration. Le module neutre ne dépend d'aucune clé :
l'ancien chemin le réexporte (même résultat, prouvé par le banc).
Bancs : `src/modules/planspiel1215/host/__tests__/terrain-ort-1221.test.jsx` (⑦), `src/lib/__tests__/schicht-kern-1221.test.js`.

## Empfehlung

**Profil** : Leitung (wie der Planspiel-Lot `planspiel:v2_terrain_ort_1221`) ; keine neuen Rechte.
**Empfehlung: an**, wenn die Leitung die echte Telefon-Ansicht einer Person sehen soll (Entscheidung des Chefs 21.12).
**Standardwerte** : aucune valeur à poser (Quelle : `src/modules/planspiel1215/host/TerrainOrt1221.jsx`, seule la clé compte).
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé n'affiche ni minutes ni montants ; la paie n'est ni lue ni changée (net « nicht berechnet »).
