# concept:v2_zeit_audit13_1219 — V2 · Zeit: Zeitschnitt der Liste, Folgen des Quellenstands, Prognosefehler je Horizont (compte 2, C2-AUDIT-13, lot F25)

**Clé** : `read_from["concept:v2_zeit_audit13_1219"] = "an"` — AUS par défaut (absente). **Empfehlung: an**.
Lue par `src/modules/v2/zeit/audit13.js` (`zeitAudit13An(readFrom)`). Aucune migration, aucune écriture, aucun appel réseau.

**Profil** : Jedes Profil mit der Ansicht „plan“ (Bürokräfte sehen Namen der Mitarbeiter); ein Mitarbeiter-Konto sieht nur sich selbst; eine Quelle ohne Leserecht wird nie genannt („nicht alle Quellen für dieses Profil lesbar“).

**Concept** : ch. 13.1, 13.3, 13.4 — écarts du rapport `docs/plan-1217/audit/AUDIT-13.md`. Ajoute à `zeit/zeitachse.js` (moteur
aktiviert) sans le modifier.

**AN** (fonctions pures, prêtes à être montées par un hôte V2) :
- 13.1 `zeitSchnitt` : le curseur temporel agit sur la liste, les résultats et les hypothèses : Rückblick = ce que Josan savait
  à la Bezugszeit, spätere Korrekturen à part ; Vorausschau = veröffentlichter Plan, Planentwurf, Annahme jamais confondus.
- 13.3 `schluesseNachQuellen` : veraltet + feste Bedingung → ungültig ; widersprüchlich → ausgesetzt ; nicht gelesen → wartet ;
  teilweise → gilt nur für den gelesenen Teil ; nicht erlaubt → wartet, sans nommer la source.
- 13.3 (correction dans `genau.js`) : l'âge d'une source se compte sur `gelesenUm` (dernière lecture) si connue ; sinon le texte
  dit « Stand vor … » (heure du dernier changement, `anschluss/appStand.js`), jamais « gelesen vor ».
- 13.4 `fehlerJeHorizont` : mittlerer Fehler, Verzerrung, Anteil auswertbar je Horizont (24 Std., 7, 30, 90 Tage), gegen die
  Referenz „letzte vergleichbare Woche“ ; Horizont ohne Fall → « nicht gemessen ».

**Valeurs par défaut posées (sources)** :
- Horizons : `zeit/zeitachse.js` `HORIZONTE` (concept 13.1) ; une prévision à moins de 60 min compte dans « 24 Std. ».
- Gravité : ungültig > ausgesetzt > wartet > begrenzt > gilt (concept 13.3, tableau « Comportement attendu »).
- Ligne sans état de plan → « Annahme » (concept 13.1 « distinguer plan publié, projet de plan et hypothèses »).
- Signaux : aucun nouveau signal créé par ce lot (rien à ajouter à `signale1216/signalPlan.js`).

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Rien ici ne calcule ni n'affiche de paie ; aucun motif d'absence, aucune ville.

**Rückweg** : clé absente ou ≠ "an" → rien ne change ; aucun fichier de l'app n'importe `audit13.js`, `zeit/index.js` est
inchangé (prouvé par le banc).
En base : rien n'est écrit, aucune migration ni table — après l'arrêt de la clé, rien ne reste et rien n'est à défaire.

**Banc** : `src/modules/v2/zeit/__tests__/zeit-audit13-1219.test.js` (UTC + Europe/Berlin).

## Sichtbar (Simulation C2-ALLUMAGE-REJEU, I133, 19.12.2026)

- **Bildschirm** : Wochenplan V2 › Zeitleiste (`src/modules/v2/ansicht/zeit/V2ZeitBand.jsx`), **erst mit `concept:v2_ecran_zeit_1219`** (n° 30 der Reihenfolge).
  Allein (n° 15, vor n° 30) : keine sichtbare Änderung — das ist erwartet. Außerdem gelesen von `src/modules/v2/zeit/schlussFolge.js` und
  `src/modules/v2/quellen/widerspruchLage.js` (Lage, Widersprüche der Quellen).
- Profile : wie „plan“ ; Mitarbeiter : nur er selbst (Simulation mit Profil `mitarbeiter` : kein Betrag, kein Abwesenheitsgrund, keine Stadt, kein anderer Name).
