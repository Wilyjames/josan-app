# `datencenter:plan_erledigt_bleibt` — « Plan erledigt » survit à la fermeture

| | |
|---|---|
| Clé | `read_from["datencenter:plan_erledigt_bleibt"]` |
| Allumé par | la valeur exacte `"an"` (toute autre valeur, et la clé absente : ÉTEINT) |
| État au train 42 | **ÉTEINT** — clé absente, donc rien ne change pour personne |
| Migration | aucune, et aucun nouveau magasin serveur : le repère vit sur l'appareil |
| Item | B5 (train 42), preuves-k3-fn:109 |
| Lu par | `src/modules/datencenter/components/DatencenterSituationen.jsx` (`schalterAn`) |
| Module | `src/modules/datencenter/planErledigt.js` |
| Banc | `src/modules/datencenter/__tests__/b5-plan-erledigt-ueberlebt-das-schliessen.test.js` |

## Le défaut

Les étapes confirmées d'un plan d'action vivaient dans le seul `useState` de
l'écran. On ouvrait le plan, on faisait la première étape, on fermait l'écran —
et au retour le plan se présentait vierge. L'item était donc **sans effet** : la
marque ne valait que le temps où l'on regardait, et l'on refaisait un geste
déjà fait.

## Ce que l'interrupteur change, allumé

À l'ouverture d'un plan, l'écran repart de ce qui est déjà fait, rangé par
`plan.id` (« vorschlag:… », « deckung:… », « auffaelligkeit:… »). Une étape
réussie est marquée au passage.

Éteint, `planErledigtAnfang` rend toujours une liste vide : l'écran
d'aujourd'hui, mot pour mot.

## Ce que ce repère n'est pas

**Ce n'est pas une preuve.** La preuve d'une étape, c'est le Verlauf et la porte
qu'elle a franchie. Rien ne se décide d'après ce repère : il évite seulement de
refaire deux fois le même geste.

D'où le choix du stockage : `localStorage`, **sur l'appareil et par profil**
(même patron que la mise de côté des anomalies, `zurueckstellung.js`). Sur un
poste partagé, le repère de l'un n'est pas celui de l'autre. Un stockage qui
refuse (navigation privée, données bloquées) ne fait rien tomber : on lit une
liste vide et l'écran se comporte comme avant.

**Une marque partagée entre appareils demanderait une table, donc une
migration** — hors de ce couloir. À demander à M4 si le propriétaire la veut.

## Écran à contrôler

Material/Lager › Datencenter › Situationen › « Plan ansehen » : faire une
étape, fermer l'écran, revenir — l'étape est encore marquée faite.

## Retour en arrière

Retirer la clé de `read_from`. Les marques déjà posées sur un appareil restent
dans son stockage, mais ne sont plus lues.

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „datencenter“ (Standard: alle Büro-Profile; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:5931` (`view==="datencenter"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
