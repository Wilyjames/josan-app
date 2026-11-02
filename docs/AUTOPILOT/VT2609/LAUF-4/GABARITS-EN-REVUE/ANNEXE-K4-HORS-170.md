# L'annexe : les portes que K4 sert et qui ne sont PAS dans les 170

CET, 14.10.2026, tête `560baa328` (train 63). Demandée par la coordination, et elle avait raison de la
demander : mon `paquet-ii-iii-i.json` fige les **170** portes des groupes II, III et I, et mon
`fakten-manque --contre` ne mesurait QUE celles-là. Les portes que K4 sert en dehors de ce périmètre
restaient donc invisibles à mon instrument — pas parce qu'elles n'étaient pas servies, mais parce que
je ne les regardais pas.

**POURQUOI UNE ANNEXE ET PAS UN ÉLARGISSEMENT DES 170.** Le compte de 170 est cité dans
`PAQUET-II-III-I.md`, dans mes lignes d'état et dans le plan de comblement ; y verser des portes
d'autres groupes lui ferait perdre son sens, et un nombre qui change de définition en cours de route
est exactement ce que la doctrine appelle une entrée qui n'est pas une valeur. L'annexe est donc
NOMMÉE, à part, et l'outil mesure les deux listes.

## Comment elle est faite — mesurée, pas listée à la main

Je n'ai pas repris la liste de portes qu'on m'a nommée : j'ai mesuré **les 369 portes à combler** de la
fenêtre contre la branche de K4 (`_outils/fakten-manque.mjs` sur `_outils/toutes-a-combler` plutôt que
sur les 170), et gardé celles qui reçoivent une clef sans être dans les 170. C'est la seule façon de
ne pas refaire demain l'erreur d'aujourd'hui : un périmètre choisi à la main manque ce qu'il ne
regarde pas.

**Résultat : 10 portes servies par K4 — 7 dans les 170, 3 à l'annexe.**

| Porte | Groupe | Fautes | La clef que K4 pose | Où |
|---|---|---|---|---|
| `lnPostfachRepository.ausnahmeSetzen` | IV | 3 | `datum`, `baustelleKey` | **annexe** |
| `lnPostfachRepository.ausnahmeZuruecknehmen` | IV | 3 | `datum`, `baustelleKey` | **annexe** |
| `verwaltungRepository.dokumentTypLoeschen` | IV | 6 | `name` | **annexe** |
| `anschlaegeRepository.loeschen` | II | 7 | `titel` | les 170 |
| `projekteRepository.loeschen` | II | 6 | `titel`, `pnr` | les 170 |
| `verwaltungRepository.dokumentTypWiederherstellen` | II | 6 | `name` | les 170 |
| `verwaltungRepository.dokumentTypEndgueltigLoeschen` | II | 6 | `name` | les 170 |
| `verwaltungRepository.kostenWiederherstellen` | II | 6 | `bezeichnung` | les 170 |
| `verwaltungRepository.dokumentWiederherstellen` | II | 6 | `typName`, `mitarbeiterId` | les 170 |
| `verwaltungRepository.dokumentEndgueltigLoeschen` | II | 6 | `typName`, `mitarbeiterId` | les 170 |

## TROIS DES SIX PORTES QU'ON M'AVAIT NOMMÉES NE SONT PAS SERVIES, ET JE L'AI VÉRIFIÉ À LA MAIN

La liste reçue nommait six portes hors des 170. La mesure en trouve **trois**. J'ai donc rouvert les
trois autres dans le Drehbuch de sa branche plutôt que de les inscrire sur parole, et leur eingabe est
inchangée :

- `lnPostfachRepository.prioritaetSetzen` — `aufgabeId` vaut toujours
  « {id de la tâche de la file, forme <règle>:<clé>} » ;
- `dateienRepository.statusSetzen` — `dateiId` vaut toujours « foto:{fileId de la photo du 29.11} » ;
- `dateienRepository.fotoLoeschen` — `fotoId` vaut toujours « foto-{fileId du fichier téléversé} ».

Ce n'est pas un reproche : elles sont probablement dans sa file, et le relevé le dira le jour où elles
y entrent. Mais les porter comme servies aujourd'hui aurait fait écrire trois gabarits qui visent une
valeur qui ne désigne rien.

## Ce qui est écrit, et ce qui attend

Les trois de l'annexe sont ÉCRITES et mesurées, dans `PRETS-K4/` avec les cinq des 170 :
**ensemble, jouables 3 874 → 3 889, +15, 0 devenu fautif** sur la branche de K4. Elles entrent au
catalogue au train qui suit la pose de ses paquets, après le test d'ancêtre.

Reste `dokumentWiederherstellen` / `dokumentEndgueltigLoeschen` : la coordination a tranché **(a)** —
K4 ajoutera `mitarbeiterName`, sans modification d'app. Leurs gabarits s'écriront sur ce montage dès
que sa branche le porte ; au dernier relevé (`e4beee3c5`) elle ne le porte pas encore.

## Rejouer la mesure

```
node docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/fakten-manque.mjs \
     docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/annexe-k4.json --contre <arbre de K4>
node docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/fakten-manque.mjs \
     docs/AUTOPILOT/VT2609/LAUF-4/GABARITS-EN-REVUE/_outils/paquet-ii-iii-i.json --contre <arbre de K4>
```
