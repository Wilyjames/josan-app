EN COURS · Planungsassistent et Prüfassistent (V5 §7.4, §7.5) · branche `c4/smart-josan-planen-1223` · base c8df5beecde

**Mes dossiers** : `src/modules/planenSmart/planung/` et `src/modules/planenSmart/pruefung/` (une feuille CSS chacun, tests dans `__tests__`).
**Petites prises chez les autres** : `PlanungsPanel.jsx`, `PlanungsVergleich.jsx`, `AssistentPanel.jsx`, `PruefassistentPanel.jsx`, `LohnBereich.jsx`, `lib/planung/wochenVorschlag.js` et `wochenLots.js`, une ligne dans `legacy/App.jsx`.
**Clé** : `josan:zwilling_eins_1223`, livrée éteinte (fiche de S7). Éteinte : l'écran d'hier.
**Migrations** : aucune pour l'instant (tranche 20261223380000 à 20261223389999 réservée).

Tableau : `inventaire/S6-PLANEN.md`.

| Lot | État | Sha | Tests | Images |
|---|---|---|---|---|
| 1 · Le juge du moteur dans le brouillon, l'Ersatz, les variantes, « Was wäre wenn » et les candidats du jour | PRÊT | 44b82bd9464 | 120 fichiers, 2 202 verts, 0 rouge (tous ceux qui touchent ces écrans ou `lib/planung`) ; écrans dans Chromium 360, 768, 1440, clair et 360 sombre | `compte4/captures/zwilling-1223/s6-*` |
| 2 · §7.4 : cas groupés, Plan / Ist | en cours | | | |

## Lot 1 : à savoir
- **Pas joué** : la suite entière, l'app servie avec une vraie connexion, `TZ=Europe/Berlin`, la vitesse sur téléphone freiné. Mesuré au banc (200 personnes, 25 Baustellen, machine de test) : lecture de la semaine 110 à 155 ms d'un trait, puis 3,5 ms par personne en tranches de 40 ms. **La lecture peut dépasser 200 ms sur un téléphone lent : à mesurer.**
- **Effet à attendre** : quelqu'un trop loin pour rentrer n'est proposé que si un lit est enregistré. Si les logements se réservent après la planification, beaucoup de postes resteront ouverts, avec la raison.
- **Limite** : les places se remplissent une à une. Tant qu'une place reste ouverte, un conducteur peut encore arriver ; à la dernière, l'équipe doit en avoir un.
- « Frei geworden durch eine stornierte Schicht » ne passe pas encore par ce juge.
