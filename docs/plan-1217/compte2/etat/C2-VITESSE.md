# État C2-VITESSE — 22.12.2026 04:25Z UTC

## 1. Identité / mission
C2-VITESSE, fenêtre fille de COORD2 (compte 2, dépôt Wilyjames/josan-app). Ordre du Chef : la rapidité du serveur et de l'app.
On mesure d'abord, puis on corrige, toujours avec des chiffres avant/après. Chaque correctif est sous une clé AUS (AUS = identique à l'octet).
Côté app, le Chef veut la Lage en moins de 3 s au téléphone. Ordre COORD2 (02:48Z) : ③ CSS-en-JS (P4), puis ② écrans d'App en faul() (P5), puis ① catalogue V2 (P6).

## 2. Statut + heure
04:25Z UTC — P4 livré. **P5 mesuré sans gain : NON LIVRÉ** (branche fe3e760ace, pour la trace). J'attends l'avis de COORD2 sur la suite.

## 3. Passé (fait)
- P1 `perf:zwilling_satz_1221` (serveur) : selbststaendigkeit 538 → 85 ms, einheitlich 326 → 109 ms. Posé dans h84.
- P2 : SQL ohne_deckel dans supabase/migrations, avec son inverse. PRÊT 02:30Z.
- P3 `perf:netz_wort_memo_1221` : netz_eskalation_lesen 716 → 270 ms. PRÊT 03:40Z, entre dans h86.
- Mesures app (390, Chefin, Berlin) :
  - à froid (CPU×4, 9000 kbit, 60 ms) : Lage 5,5–6,8 s, limitée par le réseau (≈ 5,9 Mo gzip de JS avant la Lage) ;
  - précharger les morceaux tardifs dès le clic est PIRE (7–8 s) ;
  - avec cache (CPU×4, réseau rapide) : 3,3–4,3 s.
- **P4 `perf:css_kritisch_1221`** (clé de build `VITE_PERF_CSS_KRITISCH_1221`, AUS), branche `c2/vitesse-p4-1221` @ 5ea12c502c (base h85), poussée :
  - Le premier écran reçoit une feuille critique de 1 315 règles (≈ 180 Ko de texte), au lieu de la feuille entière (21 700 règles, 2,44 Mo, qui devient un morceau à part, chargé par import()).
  - La feuille entière la remplace ensuite dans le même <style> : à l'écran + creux, à la première touche, ou au plus tard après 2,5 s.
  - AUS : dist identique à h85 (diff -rq).
  - Preuve navigateur : styles calculés feuille critique = feuille entière, 0 différence sur **45/45 écrans** (15 rôles Büro × 390/820/1280).
  - Banc vitest 18/18 UTC+Berlin. Voisins 32 fichiers UTC+Berlin verts, sauf verw-c-sondes.rouge (rouge aussi sur h85 : il exige SONDES_DIST).
  - Garde fermeture vite.config (R9) verte.
  - Essai : Lage avec cache 3,5 → 3,05 s (médianes).

## 4. En ce moment
Rien ne tourne. P5 est écrit dans VITESSE-1221.md §8 : P4 seul contre P4+P5, à froid 390 4,73 → 5,03 s, avec cache 390 2,09 → 2,57 s.
Message envoyé à COORD2 avec une proposition pour la suite.

## 5. Prochaines étapes (proposées à COORD2)
1. ① catalogue V2 (157 Ko gz) : gain attendu ≤ 0,15 s à froid, et il faut rendre asynchrones des appelants synchrones. Je propose de NE PAS le faire.
2. Revenir au serveur : netz_automatik_heute (≈ 371 ms en prod) et zwilling_regler_lesen (≈ 329 ms), même méthode que P1/P3.
3. À froid, < 3 s demande de redécouper la coque d'App (repositories et logique hors de la Lage) : gros chantier, décision du Chef.

## 6. Reste
- P5, P6.
- netz_automatik_heute et zwilling_regler_lesen : non traités.
- À froid sur 9 Mbit, < 3 s n'est pas atteignable avec ces leviers seuls.

## 7. Comment reprendre
- Branche P4 : `git fetch origin c2/vitesse-p4-1221`. Builds de banc : `scratchpad/bauen.sh <outDir> [VITE_…=an]` (double bank.supabase.co, aucun hôte réel).
- Mesure : `node scripts/c2-vitesse/app.mjs --dist <dist> --cles <clés prod> --breiten 390 --tz Europe/Berlin --drossel 4,9000,60 --laeufe 3`.
- Liste critique : `node scripts/c2-vitesse/css-kritisch.mjs --pruefen` (0 = à jour). Si la feuille a changé : `--erneuern`.
- Preuve : `app.mjs --css-pruefen scripts/lib/css-kritisch-1221.gen.json`. Couverture : `app.mjs --css-nutzung <dossier>/c.json`.

## Pièges connus
- Un pgrep -f dont le motif figure dans sa propre ligne de commande s'attend lui-même.
- Les comptes Mitarbeiter n'emploient pas la feuille de l'app (MaSchlank a la sienne).
- La couverture Chromium (ruleUsage) oublie des règles : on prend aussi les règles qui touchent un élément (querySelector dans la page).
- La fermeture de vite.config.js interdit import() calculé et process.env pris comme valeur (garde R9).
- La ligne `plugins:` de vite.config.js est figée (l1b-faul-vorladen) : brancher sur PLAN.plugin.
- serverRechte.json cite fichier:ligne de la dernière définition. La plupart des bancs PGlite sont exclus : « No test files found » = exclu.
