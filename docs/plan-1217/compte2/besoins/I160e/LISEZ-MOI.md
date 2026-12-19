# I160e (C2, 19.12.2026) — les deux ROUGES de R33-ECHT corrigés, en PATCHS pour le compte 1

Base : `reprise/pose-1218-n-essai` @ abc41f0566. Constat d'origine : `reprise/c2-seul-r33-echt-1219` @ 67bac470d0
(`docs/plan-1217/compte2/audit/R33-ECHT.md`, R22 et R09 ROUGES sur le chemin réel).

## Pourquoi des patchs (blame)
| Ligne | Auteur (blame) | Zone | Décision |
|---|---|---|---|
| `propagation/ereignisse.js:156` (R22) | fb183280b1 « V2 R-C vague 2 » (pas COMPTE2) | hors zone interdite | pas c2 → patch, **clé AUS neuve** `fix:v2_panne_je_fahrzeug_1219` |
| clé `fix:v2_signal_domaenen_1219` | 82b9389adb REPRISE, fiche dans `besoins/I151/01-fiches-c1.patch` | — | clé du compte 1 : non réutilisée |
| `anschluss/echt.js:62`, `gesamtEcht.js:69-87`, `appStand.js`, `zusatz.js` (R09) | pas COMPTE2 | **v2/anschluss = zone interdite** | patch, **clé AUS neuve** `fix:v2_fahrer_echt_1219` |

## Les patchs (ordre d'application, `git apply` depuis la racine)
1. `r22-panne/01-panne-je-fahrzeug.patch` — `propagation/panneFahrzeug1219.js` (neuf, pur sauf la lecture de clé) ; `ereignisse.js` :
   2 lignes complétées (import, l.156), 0 ajoutée ; fiche `docs/schalter/fix-v2-panne-je-fahrzeug-1219.md`.
2. `r09-fahrer/01-fahrer-echt.patch` — `anschluss/fahrerEcht1219.js` (neuf, PUR, aucun import), `anschluss/fahrerEchtSchalter1219.js`
   (neuf, la clé) ; lignes complétées dans `echt.js` (5), `gesamtEcht.js` (4), `appStand.js` (1) ; `zusatz.js` : 1 complétée + 1 ajoutée
   (le dépôt `fuehrerscheine`, `lib/befaehigungen.js fuehrerscheineSicht` — fichier sans import, aucune paie) ;
   fiche `docs/schalter/fix-v2-fahrer-echt-1219.md`. `gesamtEcht.js` reste sans import hors de la V2.
3. `generes/01-fichenIndex.patch` — `node scripts/zwilling-fichen-index.mjs` (les 2 fiches). `messung-schalter-manifest.mjs` : aucun changement.
   Sur la pose dbef794cf1 (plus récente) ce patch ne s'applique plus (index d'une ligne régénéré entre-temps) : relancer le script.
   Les patchs 1, 2 et 4 s'y appliquent tels quels ; banc 40/40 UTC et Berlin, empreintes AUS identiques.
4. `banc/01-echt-r33-i160e-sur-67bac470d0.patch` — sur le banc `szenario/__tests__/echt-r33-i160d-1219.test.js` de 67bac470d0
   (fusionner d'abord cette branche, ou poser le fichier de 67bac470d0) : +8 tests.

## Ce que prouve le banc (patchs appliqués sur abc41f0566 propre : 40/40, UTC et Europe/Berlin)
- **R22, clé AN** : F1 en panne lun. et mar. → **1 dossier** (les 2 Schichten, 2 meldungen), **1 signal** fuhrpark, « 1 eigene Aufgabe offen » ;
  deux véhicules en panne → un événement par véhicule ; sans Kennzeichen → la Schicht. **Contre-épreuve** clé AUS : 2 dossiers (ROUGE).
- **R09, clé AN** : le conducteur (MA-05) quitte le groupe mardi → besoin véhicule **conservé** ; permis lus → passagers sans permis :
  `FAHRER_FEHLT`, les 3 places comptées, événement `fahrer_fehlt` ; lundi `FAHRER_OK`. Permis non déposés → « Führerschein im Team
  nicht geprüft » + « Quelle nicht gelesen: Führerscheine », jamais « ok ». **Contre-épreuve** clé AUS : `FZ_KEIN_BEDARF` (ROUGE).
- **Données personnelles** : à l'écran (verdikteSicht, profils einsatzleiter / fuhrpark / teamleiter) ni numéro, ni classe, ni date, ni
  identifiant de personne — seulement « Zulässiger Fahrer im Team » / « Kein zulässiger Fahrer » / « Führerschein im Team nicht geprüft ».
  Un MA ne lit pas les verdicts V2 (droits inchangés, `sicht.js`).
- **AUS à l'octet** : empreintes sha256 (signaux de la panne ; `lauf` g + pruef + quellen + welt du conducteur parti) prises sur la pose
  SANS le lot = celles avec le lot, clés AUS : `48433eadfe7e530b`, `8b8cd60d379ebef6`, UTC et Berlin.
- Gardes lancées fichier par fichier, patchs appliqués (UTC) : `anschluss/__tests__/*`, `propagation/__tests__/*`, `v2/kern/__tests__/*`,
  `keine-paie*`, `paie-garde-graphe-1219`, `recette`, `registre-recette-1218`, `f2b-leitstand-1213`, `messung-alles-1213` : vertes, sauf
  `lot6-konvergenz-1218` ① (`/supabase.js` : 2 imports V2 au lieu de 1) — **rouge sur la pose pure**, `src/supabase.js` non touché.

## BESOIN COMPTE 1
1. Appliquer les 4 patchs (ou les reprendre) ; allumer `fix:v2_panne_je_fahrzeug_1219` avec `fix:v2_signal_domaenen_1219`.
2. `fix:v2_fahrer_echt_1219` : l'outil `fuehrerscheinStatus` est déjà injecté (`src/lib/v2Zufuhr.js:20`) ; le permis n'entre dans `lauf`
   que si `zusatz.js` est appelé avec `state:fuhrpark` et `state:verwaltung` lisibles pour ce profil.
3. Hors lot : `lot6-konvergenz-1218` ① rouge sur abc41f0566 (`src/supabase.js`).
