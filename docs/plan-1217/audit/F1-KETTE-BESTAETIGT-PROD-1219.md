# F1 côté PROD — « x von x Std. bestätigt · 100 % » dans le Leitstand legacy quand les Zusagen ne sont pas chargées ? **NON**

Ordre COORD 19.12 (suite de l'audit faux verts, F1 = `src/modules/zwillingRegler/leitstand/kette.js:120`). Base : 1ec2cda549.
Banc : `scripts/kette-bestaetigt-1219/prod.mjs` — boot-bank (PGlite, toutes les migrations, RLS, 15 comptes), app de 1ec2cda549
construite (hôte factice), Chromium, **carte prod** (`scripts/visuel-v2-1219/ist-prod-1219-0050.json`, clés « an »), compte chefin,
Lage (`/lage`, où le Leitstand est monté : ancres `zwilling.leitstand`, `zwilling.leitstand.premium`). Les lectures qui portent
`state:conf` / `state:conf2` sont retardées dans le proxy ; la Kette du Leitstand est relevée (texte du bloc `zwilling.leitstand`).

| Essai | Lectures retardées | Ce que montre le Leitstand |
|---|---|---|
| A | aucune | `2 Geplant 30,5 Std. · 3 Bestätigt 23 Std.` ; `3. Bestätigt 50,6 % (Ziel 100 %) · 23 von 45,5 Std.` |
| B | toutes celles qui portent `state:conf`/`conf2` (+10 s) | rien tant qu'elles ne sont pas arrivées (le Leitstand lit dans les MÊMES lectures groupées), puis A, à l'identique |
| C | seulement la vague de démarrage `vorab.zust` (d'où App pose la porte, `App.jsx:1588-1592`), +45 s | à t = 34 s, la vague encore en route : déjà A, à l'identique — les Zusagen sont arrivées à t = 33 s par les lectures groupées de la Lage (`app_state` + `app_state_eigen_viele_lesen`, `state:conf`+`state:conf2`) |

Conclusion : sous la carte prod et le chargement réel, le Leitstand n'affiche jamais le maillon 3 sans que les Zusagen aient été lues
dans la même vague de lectures ; aucun « x von x · 100 % » n'est apparu, même avec la vague de démarrage retenue 45 s.
Le défaut du code (kette.js:120 : maillon 3 sans condition « lu ») reste vrai **hors app** (bancs, monde de compte 2 : `ketteVoll([echtWoche()])`
→ 68,5 / 68,5 / 68,5, porte jamais posée) et dans V2 sous `concept:v2_ecran_lage_1217` (scène sans porte) : pas en prod.
Pas de correctif hotfix posé (ordre : seulement si OUI).

Note de transparence : une recherche `grep` sur `src/` a affiché une ligne de `src/lib/woche.js` (l. 76, la définition de
`setBestaetigungsTor`) ; le fichier n'a pas été ouvert autrement, et il est exclu des recherches depuis.
