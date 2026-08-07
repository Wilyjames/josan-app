# JOSAN Cockpit Academy — la collection des manuels

Une notice d'utilisation par profil, en français, avec les écrans réels de
l'application. Ouvrir **`index.html`** dans un navigateur : tout part de là.
Les pages sont responsives — elles se lisent aussi bien sur téléphone que sur
grand écran — et les mêmes fichiers produisent les PDF A4.

## Ce que contient le dossier

| | |
|---|---|
| `index.html` | le portail de la collection |
| `guide-general.html` | le socle commun : philosophie, navigation, cloche, recherche, tâches, Datencenter, Verlauf, sécurité |
| `workflows.html` | les onze chaînes qui relient les profils, la carte des notifications, les cinq verrous |
| `<profil>.html` | le manuel complet d'un profil (15 sections) |
| `<profil>-quickstart.html` | la prise en main d'une page |
| `academy.css` | la charte : palette, formes et rythmes repris de `src/styles.js` |
| `bilder/` | 459 captures réelles de l'application (WebP) |
| `pdf/` | les 31 documents en A4, prêts à imprimer ou à envoyer |
| `manifest.json` | l'inventaire des captures (rôle, vue, fichier, hauteur) |

Les 14 profils couverts : Mitarbeiter · Sakra · Einsatzleitung · Kraftstoff ·
Fuhrpark · Materialwirtschaft · LN-Management · Verwaltung · Lohnbuchhaltung ·
Statistiker · Projektmanager · Teamleiter · Geschäftsführung · Administrator.

## Régénérer

Les trois scripts vivent dans `scripts/handbuch/`. Ils ont besoin de Chrome (ou
Edge) et d'une seule dépendance, à installer une fois :

```bash
npm i -D puppeteer-core
```

### 1. Reprendre les captures

Le serveur de développement doit tourner. Le script ouvre l'application en mode
démo (`?dev=dispo` + `sessionStorage.josan_demo`), ce qui met `storage.DEMO` à
`true` : **tout vit en mémoire, aucune écriture ne part vers Supabase.**

```bash
JOSAN_URL=http://localhost:5173 node scripts/handbuch/aufnehmen.mjs
```

Il parcourt les 12 profils Disposition, tous leurs écrans, les six onglets du
Mitarbeiter et l'écran de connexion. Un rôle seul : ajouter son nom en second
argument (`… aufnehmen.mjs docs/handbuch/bilder einsatzleiter`).

Deux formats par vue : `<rôle>__<vue>.webp` (le contenu seul, sans le menu
latéral) et `<rôle>__<vue>__voll.webp` quand l'écran est plus long. Plus une
fenêtre entière par profil (`<rôle>__fenster.webp`), seule image où le menu est
le sujet.

### 2. Reconstruire les pages

```bash
node scripts/handbuch/bauen.mjs
```

Le contenu vit dans `scripts/handbuch/inhalt/` — un fichier par profil, plus
`general.mjs` et `transversal.mjs`. Le gabarit commun (`gabarit.mjs`) garantit
que les 14 guides ont exactement la même structure.

### 3. Réexporter les PDF

```bash
node scripts/handbuch/pdf.mjs
```

Les captures sont ré-encodées à 1100 px de large avant impression : sans cela un
guide pesait 18 Mo. Un seul document : `node scripts/handbuch/pdf.mjs mitarbeiter`.

## Quand faut-il régénérer ?

Chaque manuel porte en couverture la version de l'application et la référence du
commit. Quand un écran change, reprenez les captures et reconstruisez ; quand une
règle métier change, corrigez le fichier de contenu du profil concerné.

## Poids

`bilder/` pèse ~54 Mo et `pdf/` ~43 Mo. Si le dépôt ne doit pas les porter,
ajoutez `docs/handbuch/pdf/` à `.gitignore` : les PDF se régénèrent en une
commande à partir des pages HTML.
