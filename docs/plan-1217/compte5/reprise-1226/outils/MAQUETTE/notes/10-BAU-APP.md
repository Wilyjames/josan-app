# 10-BAU-APP — on construit maintenant DANS L'APP (ordre du Chef, 24.12., ~19:45)

Ce fichier remplace la suite prévue (« construire des écrans de maquette »). Il vaut pour les trois agents.
Écrit par MAQUETTE (le chef d'orchestre). Lis-le en entier avant d'écrire une ligne de code.

## 1. Les ordres du Chef, mot pour mot

- « pour le telefone cote mitarbeiter..l assistant doit etre integrer dans team mitarbeiter »
- « je valide deja..pour ne pasperdre le temps continue la construction directement dans l app »
- « relance les agent interrompu..mais integre tout deja dans l app.. »
- « tu dois integrer avec tout les donnes reel..smart et team sont entrain d etre optimiser et programmer..tout cela doit etre brancher au nouvel ecran »
- avant : « une même plateforme qui regroupe tout … porter tout le concept smart ainsi que Wily … connecté au digital zwilling directement … pour tous les profils … côté mitarbeiter directement intégré dans team, pas d'écran supplémentaire … rien ne doit être oublié » et « infiniment plus beau et raffiné + premium ».

Ce qu'il a vu et accepté : l'écran « Start » de la maquette (images : `analyse/maquette-start-hell.png`, `analyse/maquette-start-dunkel.png` ; source : `maquette/ecrans/Start.html`, `maquette/stil/*.css`, `maquette/rahmen.js`). C'est LA référence d'aspect.

## 2. Les limites (inchangées, les seules)

- On ne touche ni à l'entête, ni au menu, ni à la navigation, ni aux droits. Aucune entrée de menu, aucune pilule de la Ressort-Leiste, aucun onglet de la barre du Mitarbeiter en plus.
- Interdit d'inventer des règles, des plafonds, des prudences. Lexoffice jamais automatique. N'écris jamais « validé ».
- Données : l'app lit ses vraies données elle-même, à l'exécution. Dans le code, les essais, les jeux d'essai et les images : **uniquement des données inventées** (le monde d'essai de la maison : « Musterstadt Gbf », « Beispielhausen Bf », « Enno Sandmark », « Alba Testmann », « XX-UE 100 », « Haus Übungsblick » …). Jamais un vrai nom, une plaque, un montant, une adresse, une clé secrète.
- Rien en production : tout est livré derrière une clé NEUVE, ÉTEINTE par défaut. Clé éteinte = l'app d'hier, au pixel et à l'octet près (aucun code neuf chargé).

## 3. Où et comment on travaille

- Dépôt : `/home/user/josan-app`, branche locale `c4/maquette-smart-wily-1224` (partie de `c4/zug31-stand-1826` ; MAQUETTE la passe sur `c4/zug32-stand-1915` dès que possible et te le dit). `scratchpad/code/` n'est plus la référence : lis le dépôt.
- **Git : MAQUETTE seul.** Aucun agent ne lance une commande git qui écrit (pas de add, commit, checkout, switch, stash, reset, restore, fetch, pull, merge, rebase, push). `git diff`, `git status`, `git log`, `git show` en lecture : oui.
- Pas de `npm install` / `npm ci` (le verrou ne doit jamais être réécrit). Les dépendances sont posées. Pas de dépendance nouvelle.
- `src/legacy/App.jsx` **garde ses numéros de ligne** : on n'y ajoute AUCUNE ligne, on complète une ligne qui existe. Même discipline dans `AssistentFrage.jsx` et les fichiers « serrés » de la maison.
- Les mots à l'écran : allemand court, tutoiement, par `tt()` comme partout ; reprends les phrases qui existent déjà dans l'app plutôt que d'en écrire. L'assistant s'appelle « Wily ».
- Tailles en `rem` / `--fs-*`, couleurs par les jetons de rôle de l'app (`analyse/tokens-app.css` dit lesquels) : clair et sombre tombent tout seuls. Cible du doigt 44 px au téléphone. Contraste ≥ 4,5. Mouvement réduit respecté. Pas d'émoji.
- Règles de calme (ZWILLING-RUHE-1224) : une phrase, trois chiffres au plus, un cas, **un seul bouton plein par panneau**, jamais une boîte dans une boîte, cinq lignes puis « Alle zeigen (n) », jamais un faux 0 (« Nicht gelesen: … », « Wird geladen … », « Stand hh:mm Uhr »).
- Essais : chaque agent écrit les essais vitest de SES fichiers (`__tests__/`), et ne lance que ceux-là (`npx vitest run <chemin>`), plus les essais existants des fichiers qu'il touche. La suite entière et le build : MAQUETTE.
- Écris par petits fichiers, un à la fois. Si un fichier dépasse ~250 lignes, coupe-le. Ne reste jamais 5 minutes sans écrire ou lire quelque chose.
- Compte rendu : `analyse/R-<TON-NOM>.md` (court : fichiers créés, lignes complétées avec leur numéro, essais lancés et leur résultat exact, ce qui manque, ce que tu n'as pas pu vérifier), tenu à jour à chaque étape.

## 4. Ce qu'on construit

### 4.1 Clé 1 — `josan:wily_plattform_1224` : la plateforme au bureau (les 15 profils de bureau ; aussi à 768 et à 390 / 360 px pour un profil de bureau au téléphone)

**ARCHITECTURE CORRIGÉE (19:55) — un CADRE autour d'`AssistentFrage`, plus de prise dedans.** La fenêtre S5 tient `AssistentFrage.jsx` et y ajoute elle-même les props qu'il nous faut (`analyse/30-FENETRES.md` §C). **Personne chez nous ne modifie ce fichier pour de bon** (seulement une doublure locale, jamais commitée, en attendant le sha de S5).

Place : la vue qui existe « Cockpit › Wily » (`view==="assistent"`, `legacy/App.jsx` l.5969). Sur cette ligne, la balise `<AssistentFrage gross …>` devient `<WilyTor gross …>` (mêmes props, même `key`) : clé éteinte → `WilyTor` rend `<AssistentFrage {...props} />`, exactement l'écran d'hier ; clé allumée → la plateforme.

Dossier neuf : `src/modules/wilyPlattform1224/`

| Fichier | À qui | Rôle |
|---|---|---|
| `schalter.js` | APP | nom de la clé + `wilyPlattformAn()` |
| `index.js` | APP | `export function WilyTor(props)` ; la plateforme chargée à la demande (`lazy` + `Suspense`) : clé éteinte = aucun code neuf dans le paquet principal |
| `Plattform.jsx` | APP | le cadre : tient l'onglet (`reiter`), fabrique `ctx`, rend dans cet ordre `<Kopf {...ctx} />` · `<AssistentFrage gross ohneKopf ohneReiter ohneKi reiter onReiter startFrage onAntwort {...props de l'hôte} />` · `<Inhalt {...ctx} />` (sur l'onglet `smart`, `Inhalt` passe AVANT le champ) ; racine `<div className="wpl" data-wpl={reiter}>` |
| `Kopf.jsx`, `Buehne.jsx`, `Leiste.jsx`, `teile/` | ENTWURF | la barre « W Wily » avec les onglets (et le `KiSchalter`), la scène de nuit, les pièces `BlickKarte`, `Abschnitt`, `SmartKarte` |
| `stil/`, `bilder/`, `schrift/` | ENTWURF | tout l'aspect, sous `.wpl` ; clair / sombre ; 1440 / 768 / 390 / 360 |
| `Inhalt.jsx`, `Start.jsx`, `SmartReiter.jsx`, `daten/` | ANFORDERUNGEN | « Heute im Blick », l'onglet Smart, les chiffres de la tête : données réelles |
| `__tests__/` | chacun les siens | |

**Le contrat `ctx`** (fabriqué par `Plattform.jsx` à partir des props de l'hôte ; ENTWURF et ANFORDERUNGEN codent contre lui) :

```js
ctx = {
  reiter, setReiter,   // onglet actif (id), et le changer
  stellen,             // (satz) => la question part chez Wily (startFrage) et l'onglet passe sur « gespraech »
  name,                // prénom ou ""
  gruss,               // « Guten Abend » (déjà passé par tt)
  beruf,               // « Dein Assistent für die Geschäftsführung »
  kontext,             // { drole, person, kontoId, schreibRechte }
  welt, fileWelt,      // FONCTIONS : () => le monde lu à l'instant
  aufschuebe, meldungen,
  jetzt,               // Date
  tueren,              // les portes de l'hôte (gehZu, sende, planSchreiben, …)
  sprache, tt,
  letzteAntwort,       // la dernière réponse reçue par onAntwort ({ id, frage, art, text, befehl }) ou null
}
```
(Plus de `text` / `setText` : le champ reste chez `AssistentFrage`. Ce qu'il tient en mémoire de l'appareil — Aufträge, Verlauf, Favoriten — se lit, si un nombre en a besoin, par les mêmes fonctions de lecture que lui.)

**L'ordre à l'écran sur `start`** tombe tout seul : barre · scène · la section d'`AssistentFrage` réduite à son champ (elle chevauche le bas de la scène par une marge négative, comme sur la maquette) · « Heute im Blick ». Sur `gespraech`, `heute`, `auftraege`, `favoriten`, `verlauf` : barre · (scène absente ou bande basse) · `AssistentFrage` avec son contenu. Sur `smart` : barre · `SmartReiter` · le champ.

**Les onglets** (`reiter.js`, dans cet ordre) : `start` « Start » · `heute` « Heute » (n) · `gespraech` « Unterhaltung » · `smart` « Smart » (n) · `stadt` « Stadt » · `auftraege` « Aufträge » ; à droite, discrets : `verlauf` « Verlauf », `favoriten` « Favoriten ». Les ids qui existent gardent leur `data-anker` (`assistent.reiter-<id>`). « Stadt » n'a pas de contenu : c'est une porte vers la ville, par la porte qui existe (`josanAnschliessen` dans `planspielFassung/host/Host.jsx`, `stadtOeffnen` dans `planspielFassung/josan/oeffnen.js`). Onglet de départ : `start` ; `gespraech` si l'hôte arrive avec une question (`startText`).

**Start = LOT 1, CE SOIR** : barre · scène (sur-titre « MEIN DIGITALER ZWILLING », « Stand hh:mm Uhr » réel, boutons de verre « Ganze Stadt » et « Planspiel », épingles des maisons avec leur nombre réel, sphère, « Guten Abend, *Prénom*. », « Wie kann ich dir heute helfen? ») · le champ de Wily · « Heute im Blick » + date + « Alle anzeigen » (→ onglet `heute`) · trois cartes (sur-titre or, grand chiffre, libellé, ligne dessous, ligne « Smart · … »). **Chaque nombre ouvre ce qu'il compte.**

**Données réelles** : les chiffres viennent du MÊME calcul que la Lage et « Mein Überblick » (la liste commune de Smart : `lib/smart`, `einfachSatz` dans `zeilenWorte.js`, `zahlenVon` ; `modules/smart/useLageListe.js`, `modules/zwillingNeu/kern/liste.js`) — aucun second calcul, aucun nombre à nous, jamais un 0 inventé.

**Smart = lot 3** : une ligne calme par proposition, en montant les pièces qui existent (liste : `analyse/30-FENETRES.md` §B) ; chaque pièce garde SA clé et SES droits. **Aufträge, Verlauf, Favoriten = lot 4** (ils marchent déjà dans `AssistentFrage` ; le lot 4 leur donne l'habit).

### 4.2 Clé 2 — `team:wily_faden_1224` : Wily dans « Team » du Mitarbeiter (et de Sakra), au téléphone

Aucun onglet, aucun écran en plus. Wily = **un fil épinglé en haut de Team › Chats** (avatar « W », aperçu de la dernière réponse, pastille), le fil ouvert = la conversation (bulles de Team, champ, micro, envoyer ; les réponses courtes et le bouton vers l'écran qui fait le travail, comme `unterwegsMa.js`), ses demandes de « Ja » = des points dans « Für dich ». Mêmes portes et mêmes données que le champ de « Heute » (`legacy/App.jsx` l.19984 → l.20012). Dossier neuf : `src/modules/wilyTeam1224/` ; dans `maTeamB1` seulement les lignes complétées nécessaires. À qui : APP.

### 4.3 Ensuite (phase 2, après accord de MAQUETTE)

Le tiroir de chaque module (`JosanTiroir`) et Wily dans la ville dans le même habit ; Sakra (« Vorarbeiter ») ; la couverture complète de `B-ANFORDERUNGEN.md` (tableau `analyse/ABDECKUNG.md` : exigence → où c'est construit / pas encore).

## 5. Ce qui peut changer

COORD (le coordinateur) répond bientôt : d'autres fenêtres programment en ce moment Smart, Wily et Team (branches `c4/ma-wily-telefon-1224`, `c4/buero-wily-1224`, `c4/wily-suite-1224`, `c4/a1-smart-*-1224`, `c4/zwilling-smart-*-1224`, `c4/s2-ecrans-team-postfach-1224` …). On se branche sur leurs pièces, on ne les double pas, on ne touche pas leurs fichiers au-delà des lignes complétées. MAQUETTE relaie ses instructions (noms des clés, fichiers à éviter).
