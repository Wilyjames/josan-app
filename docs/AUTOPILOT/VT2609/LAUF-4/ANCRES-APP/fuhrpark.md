# Paquet « fuhrpark » — et la leçon : il n'y a pas UNE bonne place pour un attribut

Fenêtre « Ancres d'app », 14.10.2026, branche `lauf4-ancres-app`, base `v2-socle`
**560baa328** (train 63, fusionné). Brief : `ANCRES-APP-IV.md` (CET), section
`FuhrparkBereich.jsx` — 10 portes, 85 fautes. Noms de CET, schéma K16.
Diff : 7/7 — aucune ligne ajoutée ni retirée.

## Les ancres posées

| Porte | Ancre (nom de CET) | Identité | fichier:ligne |
|---|---|---|---|
| `fuhrparkRepository.protokollWiderrufen` (7) | `fuhrpark.fuhrpark.protokoll-widerrufen` | `data-fuhrpark-key={p.id}` sur la rangée (:1139) | :1151 |
| `fuhrparkRepository.ereignisLoeschen` (6) | `fuhrpark.fuhrpark.ereignis-loeschen` | `data-fuhrpark-key={e.id}` sur la carte (:1691) | :1701 |
| `fuhrparkRepository.kfzKostenLoeschen` (6) | `fuhrpark.fuhrpark.kfz-kosten-loeschen` | `data-fuhrpark-key={p.id}` sur la rangée (:1996) | :2002 |
| `fuhrparkRepository.zuordnungPeriodeSpeichern` (6) | `fuhrpark.fuhrpark.zuordnung-periode-speichern` | — (formulaire unique) | :843 |

Redaté : les citations de CET pour les rangées (:1139, :1691) tombent juste sur l'arbre
du train 63 ; celles marquées ⚠ ont été retrouvées par leur nom, comme son brief le dit.

## LA LEÇON DE CE PAQUET, et elle corrige la règle que j'avais reçue

La coordination m'a donné : « un attribut NEUF se pose APRÈS le gestionnaire ». C'est
juste **pour les digues qui lisent une FENÊTRE autour de l'ancre** (`n467` : 220
caractères depuis le début de balise). **Ce n'est pas vrai pour toutes.** Deux digues de
la maison exigent l'inverse — que le gestionnaire soit **collé à son `>` de fermeture** :

- `agenten-bauD-bestaetigung-kacheln-felder.test.js:98` et `:114` :
  `toContain("onClick={() => loeschen(e)}>🗑</button>")` — « le bouton passe l'ÉVÉNEMENT,
  pas son seul id » ;
- `agenten-bauE-frage-ln.test.js:169-170` : `onClick={() => akzeptieren(e)}>` d'un tenant,
  avec au plus 160 caractères depuis `disabled={mussOeffnen(e)}`.

**Les deux contraintes se contredisent élément par élément.** Il n'y a donc pas de place
universellement sûre, et aucune règle de position ne remplace la mesure :

1. `grep` le nom d'ancre ET le nom du gestionnaire sous `src/**/__tests__` ;
2. jouer les bancs trouvés ;
3. placer l'attribut là où ces bancs-là l'admettent — après le gestionnaire par défaut
   (fenêtre de `n467`), **avant** quand une digue colle le gestionnaire à son `>`.

C'est ce qui a été fait ici : les deux 🗑 portent leur ancre AVANT `onClick`, et les
52 fichiers du module passent.

## Au passage : trois ancres hors fenêtre qui ne sont PAS de moi

La fenêtre de `n467` rejouée sur les 30 éléments qui agissent et portent une ancre
touchée : 3 en sortent — `ln-postfach.prio`, `ln-postfach.ausnahme-setzen`,
`ln-postfach.ausnahme-zuruecknehmen`. **Vérifié sur `271759dd9` (train 62), AVANT ma
pose : les trois en sortaient déjà.** `ln-postfach.prio` en particulier : son
gestionnaire commence à 214 caractères, mais le token `onClick=` en fait 8 et la fenêtre
coupe à 220 — il était dehors d'origine. Aucun banc ne les lit par fenêtre
(`wortlaut-266-postfach-rendu` passe), donc rien à corriger ; dit pour que personne ne
l'impute à la pose.

## Preuves

- `npx vitest run src/modules/fuhrpark/ src/modules/material/__tests__/f1-die-recette-des-acht-sh2.test.js`
  → **EXIT 0**, 52 fichiers, 643 essais. (Avant le déplacement des deux 🗑 : 2 rouges,
  trouvés en jouant le module AVANT de déclarer RENDU.)
- `npm run build` → **EXIT 0**.
- Relevé : 2 364 → 2 368. Équilibre : **0 déséquilibre de lignes**.
