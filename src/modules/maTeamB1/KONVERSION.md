# Team MA (B1) — conversion brute par l'outil commun (scripts/maquette, A1)

Source : `git show origin/coord/uebergabe:maquettes/team.html > /tmp/team.html` (78c2eecb84).

```sh
O='--hash #ma --wurzel .shell --praefix tm- --scope mtm --body-klassen'
node scripts/maquette/html-zu-jsx.cjs /tmp/team.html - - TeamChatsBrut    src/modules/maTeamB1/brut/TeamChatsBrut.jsx    $O
node scripts/maquette/html-zu-jsx.cjs /tmp/team.html - - TeamFuerDichBrut src/modules/maTeamB1/brut/TeamFuerDichBrut.jsx $O --klicks '["[data-a=\"w-tab\"][data-v=\"todo\"]"]'
node scripts/maquette/html-zu-jsx.cjs /tmp/team.html - - TeamGesendetBrut src/modules/maTeamB1/brut/TeamGesendetBrut.jsx $O --klicks '["[data-a=\"w-tab\"][data-v=\"todo\"]","[data-a=\"w-seg2\"][data-v=\"sent\"]"]'
node scripts/maquette/css-praefix.cjs /tmp/team.html src/modules/maTeamB1/team-maquette.css --alle-styles --skip "" --praefix tm- --scope mtm --body-klassen embed --quelle-name "maquettes/team.html"
```

Contrôle (serveur `npx vite` sur 5173) : `aufnahme.cjs /tmp/team.html m.png --hash "#ma" --maske aus [--klicks …] --element "#phone"`,
`vorschau.cjs /src/modules/maTeamB1/brut/<Comp>.jsx b.png --stil /src/modules/maTeamB1/team-maquette.css --element ".tm-phone" --app-schrift ja`,
`ecart.cjs m.png b.png d.png` → 0,00 % sur les trois vues (08.11.2026).
Préfixe `tm-` / portée `.mtm` : les classes de team.html ne doivent pas croiser les `md-` de la maquette MA (ma-maquette.css).
