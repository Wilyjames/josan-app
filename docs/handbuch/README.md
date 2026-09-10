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

## Unterweisungen (allemand, une par profil)

Quatorze consignes qui se signent, à côté des seize notices. Point d'entrée :
**`unterweisungen.html`**. Une notice explique ce que l'application sait faire ;
une Unterweisung dit ce qu'un homme doit faire, dans quel délai, et ce qu'un
manquement coûte. Elle se date, elle se signe, elle se répète une fois par an.

| | |
|---|---|
| `unterweisungen.html` | sommaire des quatorze |
| `unterweisung-<profil>.html` | la consigne d'un profil, treize à quatorze sections |
| `bilder/uw__*.webp` | captures téléphone du Mitarbeiter (430 x 900, densité 2,5) |
| `bilder/uwd__<profil>__<vue>.webp` | captures allemandes des écrans de la Disposition |

Structure d'un document : Zweck und Geltungsbereich · Zugang und Gerät ·
Daten · les obligations du profil, écrans à l'appui · Grenzen · Meldewege ·
Verantwortung (le barème de fiabilité, en clair) · Fristen · dix
Verständnisfragen · Unterweisungsnachweis avec la liste de signatures.

### Régénération

```bash
node scripts/handbuch/unterweisung-bilder.mjs           # captures téléphone
node scripts/handbuch/unterweisung-bilder-dispo.mjs     # captures Disposition (allemand)
node scripts/handbuch/unterweisung.mjs                  # les quinze pages
node scripts/handbuch/pdf.mjs unterweisung              # les PDF
JOSAN_PDF_BREITE=620 node scripts/handbuch/pdf.mjs unterweisung-mitarbeiter
```

Les deux campagnes de captures demandent le serveur de développement lancé et
travaillent en mode démonstration : rien ne part vers la base. La reprise
partielle existe (`node scripts/handbuch/unterweisung-bilder.mjs "" login`),
parce qu'un serveur Vite peut mourir au milieu d'une campagne.

`JOSAN_PDF_BREITE` fixe la largeur de ré-encodage des images. Les captures de
téléphone mesurent 1075 px de large et 2250 de haut : elles passaient sous le
seuil par défaut de 1100 px et partaient entières, ce qui donnait un document
de neuf mégaoctets. Elles s'impriment sur cinquante millimètres de large, 620 px
suffisent donc largement. Les écrans de la Disposition, eux, occupent toute la
largeur de la page et gardent le seuil par défaut.

### Masquage

`scripts/handbuch/maskieren.mjs` retire avant chaque cliché les colonnes
« Gemeldet als » et « Abgerechnet als », ainsi que tout ce qui touche au titre
de séjour. Le masquage se fait par le texte de l'en-tête, jamais par un numéro
de colonne : l'ordre des colonnes change avec les droits du profil.

### Relecture avant impression

```bash
node scripts/handbuch/druckblick.mjs docs/handbuch/unterweisung-mitarbeiter.html sortie "0,2200,5200"
```

Le banc ouvre le document dans une fenêtre A4, bascule le média en `print` et
photographie la page aux hauteurs demandées. C'est le seul moyen de voir les
règles d'impression à l'œuvre sans ouvrir le PDF.

### Ce qui est une décision d'entreprise

Les délais en jours (confirmation d'une Schicht, dépôt du LN, dépôt du
Tankbeleg, demande d'Urlaub) ne sont pas des règles de l'application : elle
relance, elle ne bloque pas. Ils se règlent dans `FRISTEN_STANDARD`
(`scripts/handbuch/inhalt/unterweisung/gemeinsam.mjs`) et dans le tableau
`fristen` de chaque profil, puis le document se reconstruit en une commande.
