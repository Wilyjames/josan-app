EN COURS · Planungsassistent et Prüfassistent (V5 §7.4, §7.5) · branche `c4/smart-josan-planen-1223` · base c8df5beecde

**Mes dossiers** : `src/modules/planenSmart/planung/` et `src/modules/planenSmart/pruefung/` (une feuille CSS chacun, tests dans `__tests__`).
**Petites prises chez les autres** : `src/modules/planenSmart/gemeinsam/` (à moi aussi), `PlanungsPanel.jsx`, `PlanungsVergleich.jsx`, `AssistentPanel.jsx`, `PruefassistentPanel.jsx`, `LohnBereich.jsx`, `lib/planung/wochenVorschlag.js` et `wochenLots.js`, une ligne dans `legacy/App.jsx`.
**Clé** : `josan:zwilling_eins_1223`, livrée éteinte (fiche de S7). Éteinte : l'écran d'hier.
**Migrations** : aucune (tranche 20261223380000 à 20261223389999 non utilisée).

Tableau : `inventaire/S6-PLANEN.md`.

| Lot | État | Sha | Tests | Images |
|---|---|---|---|---|
| 1 · Le juge du moteur dans le brouillon, l'Ersatz, les variantes, « Was wäre wenn » et les candidats du jour | PRÊT | 44b82bd9464 | 120 fichiers, 2 202 verts, 0 rouge (tous ceux qui touchent ces écrans ou `lib/planung`) ; écrans dans Chromium 360, 768, 1440, clair et 360 sombre | `compte4/captures/zwilling-1223/s6-*` |
| 2 · §7.4 : cas groupés par donnée manquante, Plan / Ist avec les noms, « Ist-Zeiten anfordern » | PRÊT | 6cd3e6fb080 | unitaires et Chromium 360, 360 sombre, 1440 | `s6-luecken-*` |
| 3 · §7.4 : les phrases | PRÊT | d9a41ada51b | 35 unitaires, 9 dans Chromium | `s6-satz-*` |
| 4 et 5 · §7.5 : gestes, questions, Vorschau, mémoire, simulation | PRÊT | b416eb1c2cf | 12 unitaires, 6 dans Chromium | `s6-pruef-*` |
| 6 · §7.4 : charge du mois, variantes gardées ; gardes de la maison | PRÊT | 28d6fdb0746 | 3 unitaires, 1 dans Chromium | `s6-satz-gemerkt-360` |

## Lot 1 : à savoir
- **Pas joué** : la suite entière, l'app servie avec une vraie connexion, `TZ=Europe/Berlin`, la vitesse sur téléphone freiné. Mesuré au banc (200 personnes, 25 Baustellen, machine de test) : lecture de la semaine 110 à 155 ms d'un trait, puis 3,5 ms par personne en tranches de 40 ms. **La lecture peut dépasser 200 ms sur un téléphone lent : à mesurer.**
- **Effet à attendre** : quelqu'un trop loin pour rentrer n'est proposé que si un lit est enregistré. Si les logements se réservent après la planification, beaucoup de postes resteront ouverts, avec la raison.
- **Limite** : les places se remplissent une à une. Tant qu'une place reste ouverte, un conducteur peut encore arriver ; à la dernière, l'équipe doit en avoir un.
- **Corrigé au lot 3** : si la personne remplacée travaillait encore ailleurs, le juge du lot 1 croyait cette autre place vide et pouvait refuser le remplaçant à tort. Et « Frei geworden » passe maintenant par le juge.

## Lots 2 à 6 : ce que l'usager gagne
- **Écrire une phrase** : « Plane Hanau Montag bis Freitag … », « Fülle … », « Such einen Ersatz für … », « Tausche … und … am … », « Dupliziere … », « Kopiere die Woche … », « Wie weit ist … von …? », « Wer wohnt am nächsten …? », « Warum … und nicht …? », « Was wäre, wenn … ausfällt? », changer l'ordre. Un nom ou un jour ambigu : Josan demande, il ne devine pas.
- **Un échange se fait en deux clics**, chacun par la porte du plan ; entre les deux, l'écran dit « erst halb ».
- **Prüfassistent** : une question sur le mois, un geste par cause (rappeler, demander l'Ist, « Schick das an … », Stundensatz personne après personne), l'annonce dès le 25, ce qui revient par Baustelle et par Kunde avec une proposition. Jamais « Monat schließen ». Aucune réponse ne donne le montant d'une personne ; aucun montant ne part dans un message.

## Reste, dit franchement
- **Leçon écrite dans l'Erfahrung** : la proposition se lit, il n'y a pas de bouton pour l'enregistrer.
- **« Ist unter Plan ohne Grund »** : la liste vient, mais le motif n'est pas lu dans la paie ; l'écran le dit.
- **Belege manquants** : pas lus dans la paie ; Josan renvoie au Kraftstoff, et demande le Beleg des personnes nommées.
- **« Bereite die Nachweise vor »** : la liste des points à régler vient, les Nachweise ne se fabriquent pas d'ici.
- **Coûts d'une variante** : non calculés, il faudrait lire les Löhne.
- **Variantes gardées** : jusqu'à la fermeture de l'app.
- **Échange entre deux maisons pleines** : le lit de celui qui part n'est pas compté libre ; l'échange peut être refusé par prudence.
- **Pas joué** : l'app servie avec une vraie connexion, un vrai envoi d'Anforderung ou de relais, la vitesse sur téléphone freiné, le build après ces lots.

## Pour qui fusionne
- `App.jsx` garde ses 22 520 lignes. Mes neuf compléments sont dans `planenSmart/__tests__/_komplemente.js`, lus par `vorParcours`. Un conflit sur une de ces lignes se règle aux deux endroits.
- Migrations : aucune. La tranche réservée reste vide.
