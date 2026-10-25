---
name: gate-sweep-signature-sur-une-ligne
description: "29.09 : une porte de repository dont la signature tient sur DEUX lignes est lue par le Gate Sweep sur sa seule premiere ligne et classee « nur Lesen », onze « ohne », sans un rouge ; la tenir sur une ligne, et interroger le moteur par --tor"
metadata:
  type: feedback
---

Le 29.09.2026, `aktenRepository.konsolidieren` (projekte/repository.js) avait sa
signature sur deux lignes. Le moteur `scripts/v10/gardes/gate-sweep.mjs` decoupe
une porte a partir de la ligne de sa signature : son « Korpus » ne contenait que
cette ligne, il a donc conclu « nur Lesen: dieses Tor schreibt nichts » et rendu
onze « ohne ». Le banc gate-sweep restait vert et le registre de l ecran du
Master aurait montre une porte qui ecrit comme une porte sans rien a controler.
Signature remise sur une ligne : SCHREIBT, six controles verts, zero rouge.

**Why:** un « ohne » n est pas un vert, mais il ne rougit jamais ; c est la forme
exacte de l inconnu montre comme un fait ([[ein-unbekanntes-als-tatsache-zeigen]]).
La garde « aucune porte ne perd un vert » ne voit rien non plus pour une porte
NEUVE, puisqu elle n a pas d ancien vert a perdre.

**How to apply:**
- Toute porte neuve ou reecrite : `node scripts/v10/gardes/gate-sweep.mjs --tor
  <repository>.<methode>` et lire la premiere ligne, SCHREIBT ou nur Lesen, face a
  ce que la porte fait vraiment. `--tor` ne fait que lire.
- Signature d une porte sur UNE seule ligne, meme longue.
- Mesure du meme jour : deux autres portes ont une signature ouverte
  (`dokumentationRepository.zusammenstellen`, `lohnRepository.dokumentSperre`),
  toutes deux vraiment en lecture seule.
- Le banc gate-sweep reecrit `src/diagnose/gate-sweep.json` : le commiter avec la
  porte, apres avoir compare la ligne `summe` ([[deploiement-regenerer-les-json-de-l-ecran]]).
