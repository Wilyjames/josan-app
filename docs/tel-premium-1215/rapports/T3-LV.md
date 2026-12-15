STATUT: PRÊT À FUSIONNER 6ec124066a

# T3-LV · faux 0 de la tuile LV-Hülle — rapport

Branche `reprise/telefon-premium-lv-1215`, partie de 8483d8f83e. Clé `hotfix:lv_huelle_gemessen_1215`, client, livrée AUS.

## Fichiers
- NEUF `src/lib/hotfixLvHuelle1215.js` — `LV_HUELLE_SCHALTER`, `lvHuelleAn()` (via `schalterAn`, comme
  hotfix:chiffres_ressourcen_1215), `lvGemessen1215(st, projekt, heute)`, `lvHuelle1215(befund, mesure)` ; tout sous `try`.
- `src/modules/zwillingRegler/verhalten/projekteZwilling.js` — 5 lignes COMPLÉTÉES, aucune ajoutée (import ; deux
  compteurs `gesamt`/`gemessen` ; comptage dans la boucle ; `lvHuelle1215(...)` autour de `projekteBefund1215(...)`).
- NEUF `src/modules/zwillingRegler/verhalten/__tests__/lv-huelle-gemessen-1215.test.js` (13 essais).
- NEUF `docs/schalter/hotfix-lv-huelle-gemessen-1215.md` (fiche, avec Rückweg).
- Générés par script uniquement : `schalterManifest.json` (`node scripts/messung-schalter-manifest.mjs` : 1039 Schalter,
  `--pruefen` « aktuell ») et `fichenIndex.json` (`node scripts/zwilling-fichen-index.mjs`, `--pruefen` vert).
  `node scripts/echtzeit-karte.mjs --check` : aktuell.
- Paie intouchée ; App.jsx (22520 lignes), ZwillingBefund.jsx (131) et AssistentFrage.jsx intouchés.

## Comportement
- Projet **mesuré** = Stand lisible ET Soll ET (déjà dépassé, ou prévision, ou chantier fini).
- AUS : `lvHuelle1215` rend le même objet → sortie identique à la base.
- AN, aucun mesuré : « nicht gemessen Hülle bis zum Ende », « nicht gemessen Nachtrag-Bedarf » (ton `info`, jamais 0) ;
  titre / calme « LV-Hülle nicht gemessen (0 von N Projekten mit Soll, Ist und Prognose) » ou « (kein aktives Projekt) » ;
  plus de « Alle Projekte bleiben … ».
- AN, mesurés en partie : « n Hülle reicht nicht · x von y Projekten gemessen », idem Nachtrag ; calme « Die gemessenen
  Projekte bleiben bis zum Ende in ihrer LV-Hülle (x von y Projekten gemessen) ».
- AN, tout mesuré : inchangé (0 légitime et « Alle Projekte bleiben … », ou le dépassement compté).
- La tuile « Funktion außerhalb LV » (mesurée au plan) ne change pas.
- Rendu : seul `ProjekteZwillingPanel` (monté dans ProjekteBereich) affiche ce Befund, via `ZwillingBefund.jsx` (épinglé,
  inchangé) : en calme il montre le texte (sans chiffre) ; sinon la tuile `<b>nicht gemessen</b>` — ni 0 ni « – ».

## Bancs (UTC et Europe/Berlin)
- `lv-huelle-gemessen-1215.test.js` : 13/13 et 13/13 — ① AUS = base, objet profond égal sur 7 mondes, avec
  chiffres_ressourcen AN et AUS (base reconstruite depuis le fichier en défaisant les 5 lignes, importée à côté, supprimée
  à la fin) ; ② aucun mesuré ; ③ partiel (avec et sans dépassement, avec Nachtrag ouvert) ; ④ tout mesuré sans dépassement ;
  ⑤ avec dépassement ; mesure d'un projet ; ne lève jamais.
- Bancs existants relancés : `modul-verhalten-f5b-1213`, `hotfix-projekte-lv-zuordnung-1214`, `chiffres-ressourcen-1215/*`
  (3 fichiers) : avec le nouveau, 85/85 UTC et 85/85 Berlin. `f2b-leitstand-1213` et `messung-alles-1213` (manifeste,
  index des fiches) : 41/41 UTC et Berlin.

## Build
Avec les adresses FACTICES du hook de session (l'environnement porte de vraies `VITE_SUPABASE_*` : un build nu les
incrusterait) : **137 assets** (≤ 140), **0 hôte de prod ni de staging** dans dist. `dist` supprimé.

## Décisions
- Libellés des tuiles non mesurées : « Hülle bis zum Ende » / « Nachtrag-Bedarf » plutôt que « Hülle reicht nicht », pour
  que la ligne repliée (« nicht gemessen Hülle bis zum Ende ») ne se lise pas comme un constat.
- Clé AN, le texte de R7 (« Prognose für N Projekte noch nicht gemessen ») est remplacé par le compte « x von y », qui le
  contient ; quand tout est mesuré, R7 ne s'applique pas.
- Aucun projet actif : « nicht gemessen (kein aktives Projekt) » — « Alle Projekte bleiben … » y serait vide.

## Reconstruction par le coordinateur TEL-PREMIUM
- La session T3 ne pouvait pousser que sur reprise/tel-premium-t3-1215 : la branche propre reprise/telefon-premium-lv-1215 a été reconstruite depuis 8483d8f83e par cherry-pick des deux commits (code faf1b80fe4, rapport 9f97210c5e).
- Le manifeste des clés (src/modules/zwillingRegler/messung/schalterManifest.json) n'était pas dans le commit de code : régénéré par `node scripts/messung-schalter-manifest.mjs` (commit 6ec124066a). `--pruefen` du manifeste et de `zwilling-fichen-index.mjs` : à jour.
- Banc lv-huelle-gemessen-1215 relancé sur cette branche : UTC 13/13, Europe/Berlin 13/13.
- À la fusion avec T1 (qui ajoute aussi une clé), relancer les deux scripts.
