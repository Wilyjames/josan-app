# CAPSULE — Einsatzsteuerung 360°

**Étape E1 BEFUND** · **U1.1, U1.2 CLOSES** · **Curseur → U1.3**
Prochain défaut libre : **n153**

## Acquis (chiffres, pas adjectifs)
**E0 CLOSE** — U0.1 PASS-JOUE (défaut **n152**) · U0.2 PASS-JOUE (**G1**) ·
U0.3 PASS-MESURE. Revue d'étape : 6 trouvailles, 2 graves, corrigées.
Gardes G1 + G8 rejouées à l'écran.

**E1 · U1.1 CLOSE, PASS-MESURE** — `befund()` : trois couches jamais fondues,
`erlaubt` ne regarde que A, chaque item porte sa `fix`.
**E1 · U1.2 CLOSE, PASS-JOUE** (build `Df2tJExu`) — contexte gelé + indexé,
`useMemo` au-dessus du retour anticipé de `PlanEdit`.
Mesuré : frappe médiane **10,70 ms**, max **14,40 ms** (budget < 50) ·
réseau **59 → 59, delta 0** · « Mesut Akbas » 11 tapés / 11 présents.
**Garde G11 armée.**
Suite : **375 fichiers / 6490 tests / 0 échec**.

## U1.3 — L'UNITÉ À OUVRIR MAINTENANT
Le **tiroir** dans `App.jsx` : **appel + rendu SEULEMENT**. Aucune logique
métier dans le monolithe (I1, D5). Il affiche le `befund()` de la Schicht
ouverte : les trois couches séparées visuellement, chaque item avec son
motif ET sa réparation.
Tout est prêt côté module : `befund(planKontext, entwurf)` existe, `EBENE`,
`HINWEIS`, `REPARATUR` et leurs 10 traductions aussi.
Le point d'accroche naturel : le Kasten ouvert (`renderKasten`), à côté du
bloc « 🧠 Assistent » qui existe déjà.

## Action suivante exacte
1. construire l'`entwurf` depuis le Kasten ouvert (bi, d) : `posten` = les
   cellules non vides du jour, avec leur `funktion`.
2. rendre les trois couches SÉPARÉES — jamais une seule liste mélangée.
   `erlaubt` ne dépend que de A.
3. `npx eslint …` puis `npx vitest run > $SCRATCH/vitest.log; echo EXIT=$?`
   — **lire le code de sortie DANS LE FICHIER** (le harness annonce le `echo`).

## Pièges déjà payés (14.08)
· Un banc qui **s'excuse en commentaire** de ne pas déclencher la règle ne
  teste rien. `maPlanbar` veut `typ.pflicht` et `dok.pruefung:{status}`.
· Injecter une dépendance « par le contexte » la rend **oubliable en silence**.
· Vérifier la famille sur le cas FACILE et conclure sur tous.
· **Le volet navigateur masqué gèle `requestAnimationFrame` et les captures
  PNG.** Mesurer en synchrone ; `performance.getEntriesByType("resource")`
  marche toujours.

## Navigateur — état à reprendre tel quel
Onglet `seed`, `https://josan-cockpit.de`, connecté (`wilfried_r@yahoo.fr`).
Profil `master` — JAMAIS changé. Mode démo : **éteint**.
Recettes : démo = `sessionStorage.josan_demo="1"` + reload · pour ouvrir un
Kasten, cliquer l'élément texte du titre (`Kaiserslautern Hbf`) · congé
approuvé Teddy Noumsi le **2026-08-20** (démo).
Aucun objet `P-*` en production.

## Tâches de fond / fichiers
Aucune tâche en cours. Arbre propre au commit `8cac4ce`.

## Trois derniers commits
8cac4ce E1 U1.2 : le contexte se charge une fois, et la frappe ne relit rien
528582c E1 U1.1 : le Befund a trois couches, et sa reparation
594b38a etape E0 close — le socle, et six trouvailles de revue sur mon propre code
