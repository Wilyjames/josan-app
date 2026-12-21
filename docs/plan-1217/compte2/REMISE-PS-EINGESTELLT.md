# REMISE — C2-PLANSPIEL-EINGESTELLT (21.12.2026, 19:40Z)

Pour la fenêtre qui reprend. Inventaire complet : `docs/plan-1217/compte2/PLANSPIEL-EINGESTELLT-1221.md` (§4 = toutes les gardes avec fichier:ligne, client et SQL).

## Fait
- Paquet 1 PRÊT : `c2/ps-eingestellt-p1-1221` @2ae21b185a (base ea05d52206), CONTROLE-OK, clé `planspiel:eingestellt_1221`.
  - Module pur `src/modules/planspiel1215/lesen/einstellung1221.js` : `HERKUNFT`, `STUFE_STANDARD = 4`, `GESAMT_STANDARD = 0.95`, `zielOhneEinstellung`, `autopilotStufe`, `stufeHerkunft`, `herkunftKlasse`, lecteur `lesenEinstellung1221`.
  - Branché : `lesen/regelkreis.js` (sollEintrag), `lesen/pupitre.js` (quellen.standard = 4), `lesen/zentrale.js` (eingestellt()), `host/werte.js` (werteAus lit la clé par `schalterAn` ; **ne pas toucher `host/appDaten.jsx`** : des bancs figent ses lignes).
  - Pièges rencontrés : (1) un commentaire contenant `lib/vernetzung/` dans src fait échouer `stufe-v1.test.js` (liste fermée des importeurs, grep texte) ; (2) tout `lesen/*.js` doit exporter `lesen<Nom>(quellen, { profil, heute })` et avoir `lesen/__tests__/<Nom>.test.js` ; (3) la suite complète dépasse 90 min : comparer les voisins (liste des dossiers ci-dessous) sur la branche puis sur le commit prod, dans le MÊME checkout (un worktree à part rend un résultat vide).
  - Dossiers voisins : `src/__tests__/perf-0511 src/__tests__/rechte src/__tests__/relecture-pose-n-1219 src/__tests__/saeubern-spaet-1219 src/lib/vernetzung src/modules/planspiel1215 src/modules/zwillingRegler src/modules/v2/autonomie scripts/__tests__` ; rouges de la prod connus : ablaeufe-v2-1216 (2), modul-verhalten-1213 (1).
  - Captures : `node scripts/planspiel-carte-1221/carte-390.mjs [--breite=1280] --vues=vues-ps-eingestellt-1221.mjs --sortie=docs/captures/ps-eingestellt-1221/<390|1280>`.

## À faire (partir de la prod du moment : ba76e0521a h71 au 21.12 18:40Z, après les lots C2-GARDES-RETRAIT)

### Paquet 2 — défaut 4 de l'exécution réelle (clé neue, p. ex. `planspiel:eingestellt_real_1221`)
1. `src/lib/vernetzung/lauf.js` `automatikStufe` : aujourd'hui `r.quelle === "standard"` → `null` (« faire comme aujourd'hui »). Clé AN : standard = 4 (`laufQuellen()` + `standard: 4`).
2. `src/lib/vernetzung/leser.js` `vernetzungQuellen` : `standard: 4` sous la clé.
3. `src/modules/v2/autonomie/zulaessigkeit.js:45` `STANDARD_STUFE._sonst` 2 → 4 sous la clé (passer la carte, déjà là : `L.karte`) ; `src/modules/v2/ausfuehrung/voreinstellung.js:16,27` (défaut 2).
4. SQL (besoin dans `docs/plan-1217/compte2/besoins/`) : `zwilling_selbst_stufe_mit` et `autopilot_stufe` (`supabase/migrations/20261214120200_autopilot_autonomie.sql:97-104,185`) `coalesce(…, 2)` → 4 ; à poser par COORD2.
5. Gestes à effet hors app qui partiront seuls (à dire à COORD2 AVANT d'allumer) : écriture du vrai plan (Plan), Glocken/messages/push aux salariés (Komm, Terrain), demandes Verw. Lexoffice / Lohn / Tausch / Projekte : gardes retirées ou non par C2-GARDES-RETRAIT — vérifier sur la prod h71 avant.
6. Fristen d'étape sans `frist_werktage` : standard 2 jours ouvrés (proposition §5 du doc) ; `leitstand/bedingungParameter.js:18` idem.
7. Regelkreis : passer `anteile` (historie de `zwilling_kette_woche_lesen`) pour que « Automatisch » vienne des vraies semaines (`gesten/soll.js anteileAusHistorie`).

### Paquet 3 — signaux reliés
- 46 tours : lampe calculée sur la vraie file des signaux (au lieu de `daten.json`) — fichiers de la ville = C2-PLANSPIEL-VIVANT : leur demander, ne pas toucher `host/planspiel.gen.js`.
- 23 tours sans fil et 117 signaux V2 (`signale1216/signalPlan.js`, 104 ont `Ablauf#Schritt`) : déduire le lien signal → Ablauf du `Ablauf#Schritt` et l'exposer dans `lesen/signale.js`.
- Ereignisse : `unfall` → `arbeitsunfall` absent de `START_ZIEL` (`lesen/signale.js:75`) ; `chat_problem` absent de `EREIGNISSE` (`:86`).

### Paquet 4 — Drähte vivants et Abläufe déclenchés
- 23 fils ouverts (S96–S112, F22–F24, R39–R41) : décision « ja » au niveau de l'Ablauf (RPC des Drähte, Geschäftsführung) — besoin SQL/données à COORD2.
- Auslöser de la Vernetzung : aujourd'hui seulement à l'ouverture de Mein Zwilling (`zwillingRegler/vernetzung/ZwillingAuftraege.jsx:24`) → minuterie / à chaque carte ; 10 tableaux `_AUSLOESER` vides.
- Catalogue 1217 sans `ausloeser` : reprendre ceux du 1216.
- Banc final demandé : Planspiel neuf, réglages standard seuls, niveau max partout → tous les Abläufe s'enchaînent (UTC et Berlin).

## Valeurs à faire trancher par le Chef (non bloquant)
Gesamt-Ziel standard 95 % ; niveau standard 4 ; Frist d'étape standard 2 jours ouvrés.
