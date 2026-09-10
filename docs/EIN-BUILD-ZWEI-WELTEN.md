# Un seul build, deux mondes

État au 10.09.2026.

## Pourquoi

Le test à l'écran se joue sur staging, parce que la production est en service et ne se sonde pas avec un profil. Ce test ne vaut preuve que si staging sert exactement le code de production. Or le build staging et le build production différaient : l'adresse Supabase, la clé publiable et le marqueur d'environnement étaient cuits dans le bundle, et le badge « staging » n'existait que d'un côté. Sur 78 fichiers, 4 divergeaient, par des renommages du minifieur. Le hash du bundle ne pouvait donc jamais être le même des deux côtés.

## Ce qui change

Le monde se décide à l'exécution, d'après le nom d'hôte qui sert la page (`src/lib/umgebung.js`, module feuille sans import). `josan-cockpit.de` et `www.josan-cockpit.de` sont la production. Un hôte en `.workers.dev`, ou qui contient « staging », est le bac à sable. Le serveur de dev Vite suit `VITE_UMGEBUNG` du `.env` chargé, comme avant. Tout autre hôte est la production : le paquet Android, un Capacitor sur `localhost`, `vite preview` sur 4173, tous servaient déjà le build de production.

`src/supabase.js` cuit les deux adresses et les deux clés publiables, lit le monde par l'hôte, et refuse de démarrer sur un hôte staging dont l'adresse manquerait : jamais de repli silencieux sur la production. Le badge de test vit dans l'unique build et ne se montre que sur un hôte staging.

## Variables du `.env`

`VITE_SUPABASE_URL_PRODUKTION`, `VITE_SUPABASE_KEY_PRODUKTION`, `VITE_SUPABASE_URL_STAGING`, `VITE_SUPABASE_KEY_STAGING`. Les anciennes `VITE_SUPABASE_URL` et `VITE_SUPABASE_KEY` restent lues comme repli du monde de production. `.env.staging` ne porte plus qu'un marqueur pour le dev local contre la base staging.

## Déployer

Une seule compilation, `npm run build`, puis le garde-fou et la publication pour chaque cible. `npm run deploy:beide` enchaîne staging puis production depuis le même `dist`. Le garde-fou (`scripts/deploy-guard.mjs`) vérifie que le bundle porte les deux mondes, aucun autre, et l'aiguillage par hôte.

## La preuve

Après publication, `josan-cockpit.de` et le Worker staging servent le même `index-<hash>.js`. Ce hash unique est la preuve d'identité des 78 fichiers, à l'octet près.
