# Les gabarits PRÊTS, qui attendent que leur ancre soit au socle

Écrits par CET le 14.10.2026. **CE DOSSIER N'EST PAS LE CATALOGUE** : le juge ne lit que
`scripts/v10/lauf4/ecran/rezepte/`, et rien d'ici ne s'applique à un geste. C'est un SAS.

## Pourquoi un sas, et pas la pose directe

La fenêtre « Ancres d'app » (`lauf4-ancres-app`) a posé sept paquets d'ancres. Ses ancres ne sont
**PAS au socle** : au moment où j'écris, `v2-socle` est à `271759dd9` (train 62) et sa branche est en
avance de 8 commits. Or **le juge ne vérifie PAS qu'une ancre existe dans l'app** — il le dit
lui-même. Poser aujourd'hui un gabarit qui vise `bestaetigung.rueck-validieren` ferait donc compter
JOUABLES des gestes dont l'ancre n'existe nulle part dans l'app du socle : un faux vert, et de la
pire espèce, parce qu'il se lirait comme un gain.

La règle que je me donne, et qui vaut pour tout ce dossier : **un gabarit entre au catalogue le jour
où ce dont il dépend est au socle, pas le jour où c'est annoncé.** C'est la même discipline que le
gabarit `durchfuehrung-setzen-nicht-durchgefuehrt`, posé INERTE au catalogue (sans `toren`, sous un
nom de famille qu'aucun geste ne nommait encore) et qui s'est allumé seul au train 62. Ici
l'astuce de l'inertie n'est pas disponible — ces gabarits déclarent des `toren` et s'appliqueraient
tout de suite — donc ils attendent dehors.

## Ce qui est prêt, et ce que ça rend le jour J

**Paquet « bestaetigung » — les quatre portes du Unbestätigt-Board.** Mesuré sur la branche d'ancres
elle-même (`e8034985d`), les quatre gabarits ensemble :

> **jouables 3 843 → 3 864 ; devenus jouables 21 ; DEVENUS FAUTIFS 0.**

| Gabarit | Porte | braucht |
|---|---|---|
| `tor-rueckRepository-validieren.json` | `rueckRepository.validieren` | id, week |
| `tor-rueckRepository-verwerfen.json` | `rueckRepository.verwerfen` | id, grund |
| `tor-rueckRepository-zuruecknehmen.json` | `rueckRepository.zuruecknehmen` | id, week |
| `tor-rueckRepository-fallErledigt.json` | `rueckRepository.fallErledigt` | id |

## TROIS DES QUATRE RECETTES DU PAQUET ÉTAIENT INCOMPLÈTES, ET JE LES AI CORRIGÉES

Ce n'est pas un reproche : c'est le même défaut que S2 avait trouvé dans les cinq recettes du 09.12,
et il est invisible au juge statique. Les recettes du paquet s'arrêtent au clic ; or trois des quatre
boutons n'écrivent RIEN au clic, ils ouvrent une question :

- **`validieren`** — `validiere(r)` (UnbestaetigtBoard.jsx:332-340) ouvre une `frage()` sans champ et
  n'appelle la porte qu'après. Sans `{bestaetige:true}`, le geste reste sur la boîte ouverte et
  n'atteint JAMAIS la porte : **jouable au juge, faux vert à l'exécution**.
- **`zuruecknehmen`** — `nimmZurueck(r)` (l.393-401), même forme, même manque.
- **`verwerfen`** — la recette donnait `klick` puis `bestaetige`, mais la boîte porte
  `eingabe: { label: "Grund (Pflicht)", pflicht: true, mehrzeilig: true }` (l.374) : son bouton OK
  reste ÉTEINT tant que le motif est vide. Il faut remplir `textarea.frage-voll`
  (`src/components/Bestaetigen.jsx:111`) avec `$eingabe.grund`, que le geste porte, AVANT de confirmer.
- **`fallErledigt`** — la seule dont la recette était juste : l'écriture part au clic, sans boîte
  (l.717-719), vérifié.

J'ai aussi ajouté le pas de semaine à `validieren` et `zuruecknehmen` (règle 5 quater) : la vue
`unbest` porte un WeekPicker (`App.jsx:5548`), les deux gestes portent `week`, et pour
`zuruecknehmen` ce n'est pas un confort — `rueckmeldungZuruecknehmen({week, …})` (l.404-405) passe le
`week` DU COMPOSANT à la porte, donc un WeekPicker mal réglé écrirait la décision sur une autre
semaine que celle du geste.

## Le jour J, en une commande

```
git fetch origin v2-socle
git merge-base --is-ancestor <tête de lauf4-ancres-app> origin/v2-socle   # 0 = les ancres sont au socle
cp docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/PRETS-ANCRES/tor-*.json scripts/v10/lauf4/ecran/rezepte/
node docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/regress.mjs <catalogue avant> scripts/v10/lauf4/ecran/rezepte
```

Et on ne copie que si l'ancêtre est vrai.
