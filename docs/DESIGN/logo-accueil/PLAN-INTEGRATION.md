# Plan d'intégration — logo au trait et page d'accueil (06.11.2026)

Maquettes validées par le propriétaire : https://claude.ai/artifact/5rdCAFH44wzBCsFYr8Pmnv
Après validation, il a demandé deux ajouts pour la barre de navigation : un peu d'or dans le logo (l'arc, le pare-brise et le rail du bas) et « JOSAN COCKPIT » écrit sous le logo.

**Règle de le propriétaire : on ne retire rien.** Tout ce qui entoure le logo et le formulaire reste en place, avec les mêmes classes et les mêmes mots :
- le bandeau `NetzBand` ;
- le message d'erreur et le message d'info ;
- l'œil du mot de passe et « Passwort vergessen? » ;
- `jg-hinweis` (« Anmeldung mit E-Mail und Passwort. ») ;
- **`jg-desktop-credit`** : « © année · Entwickelt von … », dont le nom ne change pas ;
- les trois `a.jg-recht` : **Impressum**, **Datenschutz** et **App installieren** ;
- l'écran « Neues Passwort » ;
- sur l'écran de chargement : `PlanSpeicherWartet`, `BootWache`, « JOSAN / COCKPIT » et la barre dorée ;
- dans le menu : la recherche, les groupes, les favoris, `side-close`, `side-foot` et « Abmelden ».

Le bouton de connexion garde le texte « Anmelden » dans les deux onglets. « Disposition öffnen » ne figurait que dans la maquette.

## 0. Nouveau fichier (hors App.jsx)
- `src/components/LinienLogo.jsx` : un SVG en ligne, sans image et sans requête réseau.
  - Props : `farbe` (« weiss », « weissgold » ou « gold »), `mini`, `breite`, `animiert`, `mitSchrift` (affiche JOSAN COCKPIT), `className`.
  - Les identifiants des dégradés passent par `useId()`, pour éviter les collisions quand plusieurs logos sont à l'écran.
  - L'animation se coupe sous `prefers-reduced-motion`.
  - Le logo porte `role="img"` et `aria-label="Josan-Bahnbetrieb"`.
- `src/components/__tests__/linien-logo.test.jsx` : rendu des trois couleurs, version mini, absence d'`<img>` et d'URL.

## 1. Barre de navigation verticale (logo blanc et or + JOSAN COCKPIT)
- **App.jsx l.31**, jeton demandé, remplacement pur sur une seule ligne : `import { LOGO } from "../lib/logo.js"; import LinienLogo from "../components/LinienLogo.jsx";`
- **App.jsx l.5263**, jeton demandé : `<LogoChip h={44}/>` → `<LinienLogo farbe="weissgold" breite={136} mitSchrift/>`. Le bouton `side-close` reste sur la même ligne et ne change pas.
- `src/styles/refonte/side.js` l.27-31 : ajout d'une règle `.side .side-brand .linien-logo`. Les règles `.logo-chip` restent, puisque d'autres écrans s'en servent.
- `src/styles.js` l.1845 (side-brand mobile) : vérifier la hauteur seulement.
- Optionnel, à décider : **App.jsx l.19791**, la barre du haut du portail Mitarbeiter (`mahead`, fond bleu nuit). `<LogoChip h={24}/>` → `<LinienLogo farbe="weissgold" mini breite={48}/>`.
- `LogoChip` (l.957) **reste** : il sert encore à Login (l.3351) et à l'accueil d'un nouveau collaborateur (l.21882, carte blanche). Les bancs s02 et s37 découpent le code avec `indexOf("function LogoChip")`.

## 2. Écran de chargement (logo or, 200 px, qui se dessine)
- **index.html l.78** : `<img class="b0logo" src="/logo.png">` → `<svg class="b0logo" …>` en ligne (~1,5 ko), avec les tracés et le dégradé or.
- **index.html l.58-61** : `#boot0 .b0logo` perd le fond blanc, le padding et le rayon. `b0float` est gardé. Ajout de `b0draw` et de `@media (prefers-reduced-motion)`.
- **App.jsx l.3036**, jeton demandé : `<img className="boot-logo" src="/logo.png" …/>` → `<LinienLogo farbe="gold" breite={200} animiert className="boot-logo"/>`.
- `src/styles.js` l.92 `.boot-logo` : le fond blanc est retiré. La taille passe en largeur.
- `/logo.png` **reste dans `public/` et dans le KERN du service worker** (sw.js l.88). Le PDF, le manuel et les autres écrans s'en servent, et les bancs r24, sw.cache-borne et schale-und-twa l'attendent.
- Zone sensible pour H2-bis et lenteur (démarrage). Le changement de l.3036 est neutre en poids : il ajoute un composant, sans fichier en plus.

## 3. Page d'accueil (AuthGate.jsx, la vidéo est gardée)
- **l.7** `import LOGO_GOLD` → `import LinienLogo from "./components/LinienLogo.jsx"`. Le fichier `src/assets/logo-gold.png` devient inutile : il reste sur le disque, à supprimer plus tard si tu le veux.
- **l.1120** `<ZugVideo aus={busy} className="jg-video" />` : **intact**. `ZugVideo.jsx` et les bancs r35 et r355 ne changent pas.
- **l.1123-1125**, les trois voiles : sur ordinateur, voile sombre à gauche et clair à droite. Ajout d'un cadre doré fin (`pointer-events:none`).
- **l.1128** `.jg-wrap` : deux colonnes à partir de 1024 px (titre à gauche, carte à droite). Sous 1024 px, une seule colonne centrée comme aujourd'hui.
- **l.1129** `<img src={LOGO_GOLD}>` → `<LinienLogo farbe="gold" breite={260} animiert className="jg-in"/>`.
- **l.1130-1145** : le titre, « Willkommen zurück. » et la ligne de slogan sont gardés tels quels. Ajout du reflet doré sur « Josan ».
- **l.1146-1170**, le formulaire : style de la carte (`formStyle` l.1191), style du bouton (`btnStyle`), étiquettes visibles « E-Mail » et « Passwort » (mots déjà traduits). Les champs, l'œil, `err`/`info`, « vergessen » et `jg-hinweis` ne bougent pas.
- **l.1171-1174**, `jg-desktop-credit` : **gardé mot pour mot et à sa place**, juste sous la carte de connexion (pas en bas de page, consigne de le propriétaire), avec le nom, Impressum, Datenschutz et App installieren.
- Transparence de la carte : celle de la première maquette (verre clair, validée par le propriétaire ; une version opaque a été refusée).
- CSS l.185-280 : nouvelles règles ajoutées. Les classes existantes ne sont pas renommées.
- **Mots nouveaux** dans la maquette : « EINSATZPLANUNG · BAHNBETRIEB » au-dessus du titre et « RUND UM DIE BAHN » dans le pied de page. Il faut les traduire en passant par `tt()`, ou bien les abandonner. **Par défaut, je les abandonne**, pour ne créer aucun mot nouveau.

## Bancs à lancer
- `npx vitest run` complet, et en particulier :
  - r35-zug-video et r355-zug-video-abbruch (vidéo intacte) ;
  - agenten-fix-r23-k1828-anmeldung-contraste-compose et k1827-fond-peint (contraste des textes de la porte avec les nouveaux voiles, à remesurer) ;
  - agenten-fix-r24-a9-voile-decoupage (le voile #boot0 garde la classe `b0logo`) ;
  - s02 et s37 (`LogoChip` toujours présent) ;
  - sw.cache-borne, die-schale-die-offline-luegt et schale-und-twa (`/logo.png` toujours dans le KERN).
- Sonde `scripts/v10/schirm/proben/rz-anmeldung-rechtszeile.schirm.mjs` : la ligne de droits (`.jg-desktop-credit` et `a.jg-recht`) reste visible à 360, 390 et 1440 px.
- Contraste : textes ≥ 4,5:1 sur le fond composé (vidéo et voiles), mesuré à 360, 390 et 1440 px.
- Absence de requête : aucune nouvelle URL dans le réseau au démarrage (le SVG est en ligne).
- `npm run build` sans erreur.

## Jetons App.jsx demandés
l.31 (import), l.3036 (boot-logo), l.5263 (side-brand), plus en option l.19791 (mahead). Ce ne sont que des remplacements purs, sur une ligne chacun.

## 4. « Profil wählen » — concept validé par le propriétaire (06.11, maquettes 4)
- App.jsx `ProfilWahl` l.3532-3576 (jetons à demander) :
  - le logo au trait or (LinienLogo, 132 px) dans `pw-kopf` ;
  - « Abmelden » en haut à droite sur ordinateur, en bas et toujours visible sur téléphone (`pw-out` gardé) ;
  - les émojis `DROLE_IC` remplacés par des icônes au trait dorées (un `LinienIcon` par rôle, pris dans les icônes existantes ou ajoutées au module) ;
  - les descriptions sur deux lignes (`-webkit-line-clamp:2`) ;
  - au survol : liseré or, icône dorée pleine et petite flèche.
- Titre : « Profil » en blanc, « wählen » en or. La phrase `tt("Profil wählen")` reste une seule clé ; on colore son DERNIER mot, quelle que soit la langue, sans créer de mot nouveau.
- CSS : les règles `.pw-*` (styles.js et refonte). Le plafond des couleurs en dur est à surveiller : passer par les jetons or existants.
- Rien d'enlevé : les familles, l'ordre des rôles, la tuile « eigene Akte » (data-anker) et l'animation d'entrée.
