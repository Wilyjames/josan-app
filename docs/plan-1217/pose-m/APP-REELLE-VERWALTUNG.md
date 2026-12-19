# App réelle · Verwaltung — Konten et Personalakte (pose m, 18-19.12.2026, fenêtre V2-TERRAIN)

Demande COORD : prouver dans la **vraie app** les scénarios des bancs `kontoview-team-rollen-laedt-1207` et
`b4-madokumente-personwechsel-browser`. Ces bancs échouent, selon ROUGES, à cause de l'assemblage. Même méthode sur
la pose m et sur la prod.

## Méthode

- **Build** : `vite build` de chaque commit avec des adresses FACTICES (`VITE_SUPABASE_URL_STAGING=https://bank.supabase.co`,
  clés bidon, Prod sur `127.0.0.1:9`). Le script s'arrête si un hôte Supabase réel figure dans le build.
- **Service** : le dist est servi en statique sous `bank.staging.localhost`, résolu vers 127.0.0.1
  (`--host-resolver-rules`).
- **Supabase** : chaque appel est répondu par le double PGlite r33 (`scripts/r33/boot-bank`, toutes les migrations du
  commit, RLS par compte). La fonction `admin-accounts` (liste des accès) est répondue depuis `public.profiles` du
  même monde. Tout autre hôte est coupé et compté : 0.
- **Données** : le monde r33 (personnes inventées). Le compte Admin `p-rolle-master@bank.test` reçoit 4 profils
  (einsatzleiter, master, chefin, qm). La personne A reçoit une pièce contrôlée « Prüfungsschein Sicherungsposten ».
- **Navigateur** : Chromium 390×844 et 1280×900. Les pageerrors sont comptées.
- **Script** : `scripts/terrain-app-reelle-1218/verwaltung.mjs --dist <dist> --sortie <hors dépôt> --name <n>`,
  lancé depuis la racine du commit testé (il charge le double r33 de ce commit). Code 0 = vert.

## Résultat

| | pose m `e1543740a3` | prod `89ca6594d4` |
|---|---|---|
| ① Konten 390 | ✅ | ✅ |
| ① Konten 1280 | ✅ | ✅ |
| ② Personalakte 390 | ✅ | ✅ |
| ② Personalakte 1280 | ✅ | ✅ |
| pageerror | 0 | 0 |
| hôte extérieur | 0 | 0 |
| code | 0 | 0 |

**① Konten (Mein Konto › TEAM & ROLLEN)** :
- Profil Administrator : la liste des accès s'affiche, avec 1 lecture `admin-accounts:list` et sans « Lädt … ».
- « Profil wechseln » vers Geschäftsführung : la liste est relue (1 lecture) et s'affiche.
- Vers Qualitätsmanagement (lecture) : la liste est lue et s'affiche.
- Vers Einsatzleitung : pas de bloc TEAM & ROLLEN.

**② Personalakte (Personal › Dokumente, Unterlagenkasten)** :
- Personne A : sa pièce est visible ; ✎ ouvre le formulaire de la pièce.
- On choisit la personne B : le formulaire est fermé et il n'y a plus de « Speichern ».
- 0 écriture après le changement, et la pièce de A n'est jamais écrite chez B.

## Ce que ça dit, et sa limite

- Dans l'app assemblée, les deux écrans font ce que les bancs demandent, sur la pose m comme sur la prod. Les rouges
  de ces bancs viennent donc de leur montage isolé (bundle à part), pas de l'app.
- **Limite** : dans l'app réelle, on change de profil par l'écran « Profil wählen » (« Profil wechseln »), ce qui
  remonte la vue. Le cas « changement de profil SANS remontage » du banc 1207 n'a pas de geste équivalent dans
  l'app : il est prouvé par le banc, pas par ce parcours.
- Monde du double r33 : temps réel factice (les websockets répondent, rien ne pousse), et pas de second appareil.

Captures (pose m) : `app-reelle/pose-m-konten-1280-master.png`, `…-konten-1280-chefin.png`, `…-konten-390-qm.png`,
`…-akte-1280-2-bearbeiten.png` (formulaire ouvert chez A), `…-akte-1280-3-b.png` et `…-akte-390-3-b.png` (chez B :
formulaire fermé). Détails : `app-reelle/pose-m-ergebnis.json`, `app-reelle/prod-ergebnis.json`.
