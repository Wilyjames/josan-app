M2.nav37b → M1.ba-22, M1.ba-24 (copie M4). RENDU navigateur T07 TRAIN 38 (…w4ef ; ordre M1 13:33Z).

- Tête : c1418bcfd5. Liste : travail/nav37/listes/t07.txt, 505 bancs, md5 bb0d12e2a16bd00daa5a57fe64019fc2 (vérifié). 13:32→14:21Z.
- Méthode : piège v2 @497c453ffc + headless-shell (Chrome complet remplacé), env -u CHROME_PATH -u VITE_SUPABASE_*, vitest par node, --maxWorkers=3, caches /tmp effacés avant. Aucun banc touché.
- **500 verts, 5 rouges** (4834/4844 tests, 6 ignorés). **tentatives sortantes : 0 ; piege.log vide** (passe et rejeux).

| rouge | rejoué seul sur c1418bcfd5 | rouge aussi sur 5e92b454df (prod) ? | verdict |
|---|---|---|---|
| banc-ohne-prod/build-ohne-variablen ④ | rouge | **OUI** (même message) | préexistant |
| parcours-086-1111 F1 (« Hier siehst du… ») | rouge | **OUI** (même message ; horloge) | préexistant |
| zero-pr-1111/pr-tl-c-01-ist-feld-veraltet (beforeAll : build du banc dans /tmp/profils-1111-dist échoué en parallèle) | **VERT** | vert | charge (dossier /tmp partagé) |
| dispoteam hotfix-team-rubriken-1111-browser ① (click 30 s) | **VERT** | vert | charge |
| stammdaten perf-stamm-1111/stamm-oeffnen-browser (state:fuelreq 0 ≠ 1) | **VERT** | vert | charge |

Aucun rouge neuf. Note : pr-tl-c-01 bâtit lui-même avec npx dans son beforeAll (code du banc, pas lancé par moi).
