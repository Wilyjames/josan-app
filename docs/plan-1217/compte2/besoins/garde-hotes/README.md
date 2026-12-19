# BESOIN COMPTE 1 — garde des hôtes (C2-GARDE-HOTES, lot I57, 19.12.2026)

Aucune valeur ici : ni nom d'hôte, ni clé, ni environnement. Seulement des fichiers, des lignes et des noms de variables.

## Constat

Le « build factice » du brief (`VITE_SUPABASE_URL=https://faux.supabase.co VITE_SUPABASE_ANON_KEY=faux npx vite build`)
sort **deux hôtes Supabase réels** dans `dist/`. Ils **ne sont pas écrits dans le code** :

- `src/supabase.js` l. 40–51 : la table `WELTEN` (`produktion`, `staging`) lit **d'abord**
  `VITE_SUPABASE_URL_PRODUKTION` / `VITE_SUPABASE_KEY_PRODUKTION` (l. 42–45), puis seulement `VITE_SUPABASE_URL` /
  `VITE_SUPABASE_KEY` en repli. Le staging lit `VITE_SUPABASE_URL_STAGING` / `VITE_SUPABASE_KEY_STAGING` (l. 48–49).
  Aucun repli en dur depuis le train 34 (banc `src/__tests__/banc-ohne-prod/build-ohne-variablen.test.js` ①).
- Les conteneurs du cloud portent ces quatre variables. La recette ne remplace que `VITE_SUPABASE_URL`, qui n'est
  qu'un repli : les vraies `_PRODUKTION` et `_STAGING` passent dans le bundle.
- `scripts/lib/banc-ohne-prod.mjs` l. 104–117 (`buildPruefen`, appelé par le plugin `bancOhneProd`, l. 124–126,
  `vite.config.js` l. 50) : un build n'est reconnu comme **build de banc** (production posée morte) que si
  `VITE_SUPABASE_URL_STAGING` est une adresse fausse (`bank.supabase.co`, `127.0.0.1`…). Sinon c'est un build
  de **déploiement**, qui garde les adresses du conteneur.
- `src/data/backendFlag.js` l. 25–28 importe `../supabase.js` (import dynamique) : c'est là que les adresses
  apparaissent dans le chunk `index-*.js`. Le fichier lui-même ne porte aucune adresse.
- Le hook `.claude/hooks/session-start.sh` l. 56–58 fait déjà juste : il pose les quatre variables à l'adresse morte.

## Garde posée par le compte 2 (sans toucher au code du compte 1)

`src/__tests__/c2-garde-hotes-1219.test.js` : un vrai `vite build`, dans un dossier temporaire. Il retire toutes les
`VITE_SUPABASE_*` du conteneur, met `VITE_SUPABASE_URL` à faux et `VITE_SUPABASE_URL_STAGING=https://bank.supabase.co`
(build de banc). Il liste les hôtes `*.supabase.co` et `*.supabase.in` du dist (hors faux et bank) et compare leurs
empreintes sha256 à la liste figée `FIGEE`. Cette liste est **vide** à c2-integration @0b46020f32.

Un hôte ajouté par le code fait passer le banc au rouge. La contre-épreuve est dans le banc : un second build avec
un import en plus vers un hôte inventé. Comptez environ 10 s par build et 45 s pour le banc entier : il n'y a donc
aucune variable d'activation.

Lancer : `TZ=UTC npx vitest run src/__tests__/c2-garde-hotes-1219.test.js --maxWorkers=1`, puis avec `TZ=Europe/Berlin`.

## À décider par le compte 1

1. **Recette du build factice des briefs** : la remplacer par celle du hook, c'est-à-dire les quatre variables
   `VITE_SUPABASE_{URL,KEY}_{PRODUKTION,STAGING}` à l'adresse morte. On peut aussi ajouter
   `VITE_SUPABASE_URL_STAGING=https://bank.supabase.co` pour que `buildPruefen` pose la production morte.
   Sans ce changement, la règle « 0 hôte réel » des briefs ne peut pas tenir dans un conteneur qui porte les variables.
2. **La table `produktion` / `staging` doit-elle sortir du build factice ?** Elle en sort déjà dès que le build est
   reconnu comme build de banc (point 1). Faut-il aller plus loin, par exemple faire échouer `buildPruefen` quand
   `VITE_SUPABASE_URL` est fausse alors que `VITE_SUPABASE_URL_PRODUKTION` est réelle (recette mixte) ? Cela se fait
   dans `scripts/lib/banc-ohne-prod.mjs` l. 104–117 (fichier du compte 1).
   Proposition du compte 2 : oui. Une recette mixte, c'est-à-dire une adresse fausse dans un repli et une vraie
   devant, n'a aucun usage de déploiement.
