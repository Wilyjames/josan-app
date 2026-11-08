# Team MA (B1) — conversion brute par l'outil commun (scripts/maquette)

Décision (B, provisoire, transmise à A, 08.11 03:30Z) : la palette MA n'a pas de feuille Team ;
la référence de capture est `maquettes/palette/ecrans/team.png` / `dk-team.png`, qui montrent le
rendu de team.html. On garde donc la feuille de team.html convertie : classes `mx-tm-` sous
`.maapp .mx-team`, AUCUNE couleur en dur (chaque couleur devient un jeton `--mx-tm-<rôle>-<n>`,
valeur claire = couleur d'origine, valeur sombre = règle de `farben-zu-jetons.cjs`).

Source : `git show 177b3409cb^:maquettes/team.html > /tmp/team.html` (78c2eecb84 ; retiré de coord/uebergabe ensuite) ;
palette : `git show origin/coord/uebergabe:maquettes/palette/files/ma-app-tokens.json > /tmp/tok.json`.

```sh
M=src/modules/maTeamB1; Z=$M/brut; O='--hash #ma --wurzel .shell --praefix mx-tm- --scope mx-team --body-klassen'
node scripts/maquette/html-zu-jsx.cjs /tmp/team.html - - TeamChatsBrut    $Z/TeamChatsBrut.jsx    $O
node scripts/maquette/html-zu-jsx.cjs /tmp/team.html - - TeamFuerDichBrut $Z/TeamFuerDichBrut.jsx $O --klicks '["[data-a=\"w-tab\"][data-v=\"todo\"]"]'
node scripts/maquette/html-zu-jsx.cjs /tmp/team.html - - TeamGesendetBrut $Z/TeamGesendetBrut.jsx $O --klicks '["[data-a=\"w-tab\"][data-v=\"todo\"]","[data-a=\"w-seg2\"][data-v=\"sent\"]"]'
node scripts/maquette/html-zu-jsx.cjs /tmp/team.html - - TeamChatsBreitBrut $Z/TeamChatsBreitBrut.jsx $O --viewport 1208x900   # bureau : 1440 − menu .mx-side 232
node scripts/maquette/css-praefix.cjs /tmp/team.html $M/team-maquette.css --alle-styles --skip "" --praefix mx-tm- --scope "maapp .mx-team" --body-klassen embed --quelle-name "maquettes/team.html"
node scripts/maquette/farben-zu-jetons.cjs --css $M/team-maquette.css --jsx $Z/TeamChatsBrut.jsx,$Z/TeamFuerDichBrut.jsx,$Z/TeamGesendetBrut.jsx,$Z/TeamChatsBreitBrut.jsx \
  --praefix mx-team --scope ".maapp .mx-team" --palette /tmp/tok.json --tokens-css $M/team-tokens.css --tokens-json $M/team-tokens.json
```

`team-abteilungen.css` (écrit à la main, 10 jetons) : les teintes d'avatar par Abteilung de la table
ABTC de team.html, pour les destinataires que les vues converties ne montrent pas.

Contrôle (serveur `npx vite` sur 5173), le composant monté dans un `<div className="maapp">` :
`aufnahme.cjs /tmp/team.html m.png --hash "#ma" --maske aus [--klicks …] --element "#phone"`,
`vorschau.cjs <harnais>.jsx b.png --element ".mx-team-phone" --app-schrift ja`, `ecart.cjs m.png b.png d.png`
→ clair : 0,00 % sur Chats, Für dich, Gesendet (brut) ; Gesendet branché 0,12 % (mot « Eingereicht »).
Sombre : banc `team-jetons-kontrast` (texte ≥ 4,5 sur #1B222D et #232C39).

## 08.11 · jetons MA et préfixe mx-team (ordre de B, décision de A x6bc)

La palette Team (TEAM_CSS, `.teamapp`) est la Kommunikation côté Dispo : NON reprise. `mx-tm` est pris
par la palette MA (`.maapp .mx-tm` de ma-app.js) : classes et jetons passent en `mx-team-*`, et les
252 jetons Team sont ramenés aux jetons MA, après les commandes ci-dessus :

```sh
node src/modules/maTeamB1/werkzeug/ma-jetons-werte.cjs src/modules/maTeamB1/werkzeug/ma-jetons-werte.json   # vite sur 5173
node src/modules/maTeamB1/werkzeug/auf-ma-jetons.cjs
```

→ 252 jetons → 22 jetons MA (115 couleurs, écart ≤ 24 par canal = tolérance de la porte, sombre vérifié)
+ 129 couleurs dédiées dédoublonnées (clé = valeur claire + valeur sombre). `team-app-schutz.css`
(à la main) protège la feuille des règles globales de l'app (button min-height 44, b, aria-pressed).
Porte 390×844, vraie feuille de l'app (vorschau-mount = styles.js sous .maapp), contre team.html#ma :
Chats 0,01 %, Für dich 0,41 %, Gesendet (brut) 0,40 %. Banc `team-ma-jetons` (mutant rouge).
Contre `palette/ecrans/team.png` (530 px) : la maquette elle-même, capturée par aufnahme --dsf 1.44
à 368 px, est à 14,31 % (rastérisation de l'image) ; cette image sert de contrôle visuel, pas de porte.
