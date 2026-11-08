# MA-DESIGN — Heute, en-tête, style commun de l'app MA

Source : coord/uebergabe · maquettes/ma-mitarbeiter-app.html.
Périmètre (A, 08.11) : Heute, en-tête, ouverture, STYLE COMMUN. Plan/Stunden/Tank → MA-DESIGN-2 ;
Team, Material, Profil, barre du bas → MA-DESIGN-3. Ordre A : transposition visuelle seule, aucun branchement neuf.

Style commun (seul propriétaire : MA-DESIGN) — `import "../modules/ma-design/ma-stil.js"` :
- `src/modules/ma-design/ma-maquette.css` : CSS de la maquette copié tel quel, classes préfixées `md-`, portée `.mad`.
- `src/modules/ma-design/ma-shell.css` : jetons de la maquette sur `.maapp` (--shell, --gold, --paper, --card, --line…),
  en-tête clair, Heute de la prod (mc-*, sm-*) habillé comme la maquette, mode sombre.
- `src/modules/ma-design/icons.jsx` : les icônes IC de la maquette (`<Ic n="plan"/>`).

| Écran | État | Captures |
|---|---|---|
| Heute + en-tête | CSS livré ; App.jsx 3 lignes en attente du jeton (patch RAPPORTS/MA-DESIGN/heute-app-jsx.patch) | RAPPORTS/MA-DESIGN/heute-*.png |

Dernier état : 2026-11-08 — base coord/hotfix-accueil (App.jsx 22520), style commun poussé.
