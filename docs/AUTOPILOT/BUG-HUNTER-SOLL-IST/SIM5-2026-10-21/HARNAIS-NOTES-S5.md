# SIM5-2026-10-21 · Notes de harnais de la ligne S5 (les formes)

Fichier propre à S5, pour ne pas écrire dans `HARNAIS-NOTES.md` que S1 tient.
Jamais un secret, jamais une valeur de jeton.

## 1. La connexion : le mot de passe ne suffisait pas

`JOSAN_V10_KAMPAGNE_PASSWORT` est bien posée dans cet environnement
(`kampagneCoffreVorhanden()` → `{ da: true, art: "umgebung" }`). Le blocage de
la session S5 du matin est donc levé. **Mais un second mur restait**, et il
n'était pas celui-là.

`scripts/sim5/comptes.mjs#ouvrirCompte` délègue la connexion à
`scripts/v10/lauf4/ecran/anmelden.mjs#kontoAnmelden`. Celui-ci pose sur le
contexte de connexion la garde du **jeu à blanc**
(`scripts/v10/lauf4/ecran/netz.mjs#gardeSetzen`, `lesenOffen: true`), dont la
règle est : *une seule origine répond, celle de la copie figée*. Mesuré ici :

```
p-rolle-unterkunft : 1 écriture(s) spontanée(s) arrêtée(s) par la garde — POST /auth/v1/token
ÉCHEC p-rolle-unterkunft : le formulaire de connexion TIENT
```

La porte des sessions était abandonnée par la garde elle-même. Ce n'était ni le
mot de passe, ni l'adresse, ni le quota, ni une fenêtre trop pressée — les
quatre causes que `CONSIGNES-SIM5.md §4` nomme pour cette même phrase. **Il y en
a une cinquième : la garde du jeu à blanc posée sur un jeu réel.**

`CONSIGNES-SIM5.md §3` demande l'autre garde, celle du jeu réel
(`RUN/scripts/sim5/garde-reseau.mjs`), « sur chaque contexte de navigateur » :
elle interdit la production et laisse passer l'hôte Supabase du staging en
toutes méthodes. `RUN/scripts/sim5/s5-ouvrir.mjs` la pose **dès le contexte de
connexion**. Résultat : les deux comptes de S5 connectés, maison posée,
**0 requête abandonnée**, la production jamais touchée.

> Pour la prochaine session : si `fumee.mjs` ou `comptes.mjs` rend « le
> formulaire de connexion TIENT » alors que le coffre est présent, regarder la
> garde avant le mot de passe. `s5-ouvrir.mjs` montre le chemin ; il ne modifie
> aucun fichier partagé.

`.env` est nécessaire à `garde-reseau.mjs#supabaseHosts()` et n'existe pas dans
un conteneur neuf (il est gitignoré). Deux lignes suffisent, **aucune clé** :
`VITE_SUPABASE_URL_STAGING` et `VITE_SUPABASE_URL_PRODUKTION` (les refs sont
déjà publiques dans `docs/STAGING.md`).

## 2. Le sélecteur de langue du bureau n'est pas un `<select>`

`HARNAIS-NOTES.md` disait : « Langue du profil : **aucune ancre établie** ». La
voici, mesurée.

L'écran de bureau porte **zéro `<select>`** :
`document.querySelectorAll("select").length === 0`. `page.selectOption` ne peut
donc rien y faire, et `aides.mjs#langueChoisir` (qui passe par
`seite.mjs#waehlen`) ne trouvera aucune de ses ancres candidates.

La maison rend `JosanWahl` (`src/modules/gemeinsam/JosanWahl.jsx`) :

| Pièce | Sélecteur |
|---|---|
| la boîte | `div.jw.mbt-lang` (barre du haut, bureau) |
| le bouton qui ouvre | `div.jw.mbt-lang > button.jw-knopf` |
| la feuille | `div.jw-blatt[role=listbox]` — **posée par portail dans `document.body`**, donc PAS sous la boîte |
| une option | `div.jw-blatt button.jw-zeile[data-wert="fr"]` |

Recette qui tient : cliquer `button.jw-knopf`, attendre `div.jw-blatt`, cliquer
`button.jw-zeile[data-wert=<code>]`, **puis attendre deux choses** —
`document.documentElement.lang` égal à la locale attendue (`de-DE`, `fr-FR`,
`en-GB`, `tr-TR`, `pl-PL`, `ro-RO`, n°348) **et**, hors allemand,
`globalThis.__josanUebersetzungen[<code>]` présent, parce que
`i18n.js#uebersetzungenLaden` est **asynchrone** : lire trop tôt rend un écran
encore allemand et on écrirait un faux défaut. Code :
`RUN/scripts/sim5/s5-formes.mjs#languePoser`.

Les six langues sont offertes et prennent, à 1440 px **et** à 375 px.

## 3. Les écrans de bureau sont les `[data-view]`, pas les composants

L'inventaire de la session précédente listait des noms de fichiers
(`UnterkunftHaeuser.jsx`, `FgVorschlaege.jsx`, …) comme s'ils étaient des
écrans. Ce ne sont pas des écrans adressables : ce sont des morceaux d'un seul
écran `/unterkunft` ou `/fahrgemeinschaft`. Les écrans de bureau sont les
entrées `[data-view]` de `nav.side-nav`.

Mesuré : **p-rolle-unterkunft voit 17 vues**, **p-rolle-fahrgemeinschaft 19**
(les 17 mêmes, plus `fzliste` et `fzzuord`). Preuve :
`evidence/s5-reperage/menus.json`.

## 4. Le staging porte des fiches réelles : le filtre des preuves

Mesuré : l'écran `/unterkunft` affiche le nom d'une personne qui **n'est pas**
des cinq salariés du jeu. `CONSIGNES-SIM5.md §7` interdit qu'une capture la
montre ; un relevé de texte brut sous `evidence/` l'emporterait tout autant.

`RUN/scripts/sim5/s5-dico.mjs` donne le filtre : une chaîne n'entre dans une
preuve que si elle est **un texte de la maison**, et tout nombre y est masqué
par `#`. Deux signaux, et les deux sont nécessaires :

1. **une clé du dictionnaire** (13 180, `src/i18n.auto.js` + le bloc curé de
   `src/i18n.js`) ;
2. **un littéral du code source** (42 815, extraits de `src/**/*.{js,jsx}` hors
   tests, nombres et trous de gabarit masqués des deux côtés).

Le second n'est pas un luxe : « Entfernung unbekannt » est de l'allemand en
pleine page turque, et le dictionnaire **ne le connaît pas**. Avec le seul test
« est-ce une clé ? », cette chaîne passait pour une donnée et le défaut se
perdait.

## 5. Les pièges de mesure, et ce qui les tient

| Piège | Ce que fait `s5-formes.mjs` |
|---|---|
| `matchMedia` ne suit pas un redimensionnement | après `setViewportSize`, deux trames, puis `innerWidth` et `matchMedia` **relus dans la page**, jamais repris d'un relevé d'avant |
| un défilement animé fausse la mesure | aucun élément n'est jamais fait défiler ; les rectangles se lisent là où l'app les pose |
| `innerText` sous un `<details>` fermé ne rend rien | les `<details>` fermés sont **comptés**, puis ouverts et relus à 1440 px ; ce qui reste fermé est nommé comme blanc |
| on ne mesure pas le besoin d'un élément déjà comprimé | `text-overflow: ellipsis` + `overflow: hidden` → compté **coupé**, sans qu'on lui invente une largeur voulue |
| trois largeurs ne trouvent pas un intervalle | **deux** largeurs nommées (1440, 375), aucun point de bascule cherché, aucun intervalle conclu |
| une phrase qui porte un nombre n'est pas une clé | les chaînes à chiffres sortent de la colonne des clés et sont rendues **à part**, nombres masqués |
| un badge qui surplombe n'est pas un débordement | un élément `position: absolute/fixed` est **hors du flux** : il n'est pas compté comme débordement |
| un outil masqué sur petit écran n'est pas perdu | la classe `m-dup` marque les doublons que la maison masque **exprès** à 375 px (ils sont dans le tiroir) : comptés à part |

## 6. Ce que S5 n'a pas pu faire, et pourquoi

- **Les cinq langues des salariés dans leur propre session** : les comptes
  `p-sim5-m01..m05` appartiennent à S1 seule. Neuf demandes écrites dans
  `RUN/DEMANDES-MA.jsonl`.
- **Le push (S142.P04)** : ce conteneur est un Chromium sans appareil et sans
  autorisation de notification ; le contrat dit « seulement sur un appareil où
  l'autorisation a été donnée ». L'inventer serait une preuve fausse.
- **`scripts/sim5/ma-passwort.mjs`** reste Windows-seul (jeton de gestion
  Supabase par `powershell.exe`) — inchangé, et sans rapport avec le mot de
  passe de campagne. Le constat de `HARNAIS-NOTES.md` tient.
