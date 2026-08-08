# Notices d'utilisation — Josan Cockpit

Une notice générale et une notice par profil, en français, illustrées par les
écrans de l'application. Point d'entrée : **`index.html`**. Les pages sont
responsives (téléphone et grand écran) et produisent les PDF A4 sans mise en
page distincte.

## Contenu du dossier

| | |
|---|---|
| `index.html` | sommaire de la collection |
| `guide-general.html` | notice générale : principes de fonctionnement, connexion, navigation, notifications, recherche, tâches, Datencenter, journal, cloisonnement des données, environnements de test, et enchaînements entre services |
| `<profil>.html` | notice d'un profil, 16 sections |
| `academy.css` | feuille de style : palette et formes reprises de `src/styles.js` |
| `bilder/` | captures d'écran de l'application (WebP) |
| `pdf/` | les 16 documents au format A4 |
| `manifest.json` | inventaire des captures (rôle, vue, fichier, hauteur) |

Profils couverts : Mitarbeiter, Sakra, Einsatzleitung, Kraftstoff, Fuhrpark,
Materialwirtschaft, LN-Management, Verwaltung, Lohnbuchhaltung, Statistiker,
Projektmanager, Teamleiter, Geschäftsführung, Administrator.

## Structure d'une notice

Index par tâche · Prise en main · Rôle et périmètre · Écran d'accueil · Menu ·
Déroulé d'une journée · Écrans · Procédures · Effets sur les autres modules ·
Échanges avec les autres services · Notifications, tâches et journal · Erreurs
fréquentes · Contrôles quotidiens · Aide-mémoire · Questions fréquentes ·
Glossaire.

## Régénération

Les scripts se trouvent dans `scripts/handbuch/`. Ils requièrent Chrome (ou
Edge) et une dépendance à installer une fois :

```bash
npm i -D puppeteer-core
```

### 1. Captures

Le serveur de développement doit être démarré. Le script ouvre l'application en
mode démonstration (`?dev=dispo` avec `sessionStorage.josan_demo`), ce qui place
`storage.DEMO` à `true` : les données restent en mémoire et aucune écriture
n'est transmise à Supabase.

```bash
JOSAN_URL=http://localhost:5173 node scripts/handbuch/aufnehmen.mjs
```

Le script parcourt les 12 profils Disposition et leurs écrans, les six onglets
du profil Mitarbeiter et l'écran de connexion. Pour un seul profil, indiquer son
identifiant en second argument.

Deux formats sont produits par vue : `<rôle>__<vue>.webp` (contenu seul, sans le
menu latéral) et `<rôle>__<vue>__voll.webp` pour les écrans plus longs. Une
capture de fenêtre complète est produite par profil (`<rôle>__fenster.webp`) et
utilisée dans la section « Menu ».

### 2. Pages

```bash
node scripts/handbuch/bauen.mjs
```

Le contenu se trouve dans `scripts/handbuch/inhalt/` : un fichier par profil,
plus `general.mjs`. Le gabarit commun (`gabarit.mjs`) assure une structure
identique pour toutes les notices.

### 3. PDF

```bash
node scripts/handbuch/pdf.mjs
```

Les captures sont ré-encodées à 1100 px de large avant impression, ce qui ramène
chaque document sous 5 Mo. Pour un seul document, indiquer son nom en argument.

Un PDF ouvert dans une visionneuse est verrouillé par Windows : l'export le
signale, poursuit les autres et rappelle en fin de course les fichiers à
reprendre une fois refermés.

La teinte de la notice couvre toute la page, marges comprises. Elle vient de
trois réglages solidaires : `@page` dans `academy.css` (seul endroit qui fixe les
marges, il prime sur celles passées à l'export), le fond appliqué à `html, body`
à l'impression, et les deux bandeaux d'en-tête et de pied de `pdf.mjs` qui
peignent les marges que Chrome laisse blanches. Leurs hauteurs sont mesurées :
les modifier au jugé fait réapparaître soit un liseré blanc au bord, soit un
recouvrement du haut de page.

### Couverture

Les seize couvertures ouvrent sur la même capture, `login.webp` : c'est le seul
écran commun à tous les profils, et surtout le seul cliché complet. Les captures
d'écran d'accueil sont cadrées à la prise de vue, si bien que la couverture
s'ouvrait sur une image visiblement coupée. La couverture mesure 229 mm de haut
pour 259 mm utiles — elle tient donc sur la première feuille.

### Captures plus hautes qu'une page

Une capture plein écran peut dépasser deux pages A4. Chrome ne sait pas couper
une image : il la repoussait à la page suivante, et chacune laissait une page
presque vide devant elle. `shot()` lit donc la taille du fichier WebP à la
construction — seul endroit où elle est connue, aucune règle CSS ne mesure une
image — et pose la classe `longue` au-delà de 259 mm imprimés, la hauteur utile
d'une page. `academy.css` réduit alors la capture à 210 mm pour qu'elle tienne
d'un seul tenant, écran entier visible. Trente-six pages ont ainsi disparu de la
collection sans qu'aucun contenu ne soit retiré.

Les captures qui portent des repères numérotés ne sont jamais concernées : leurs
repères sont positionnés en pourcentage, et toutes mesurent moins d'une page.

## Mise à jour

Chaque notice indique en couverture la version de l'application et la référence
du commit. Une modification d'écran appelle une nouvelle campagne de captures et
une reconstruction ; une modification de règle métier appelle une correction du
fichier de contenu correspondant.

## Volume

`bilder/` occupe environ 57 Mo et `pdf/` environ 48 Mo. Les PDF étant
reconstructibles en une commande, `docs/handbuch/pdf/` peut être ajouté à
`.gitignore` si le dépôt ne doit pas les porter.
