# SIM5-2026-10-21 · Rapport des écarts corrigés — ligne O2 (`src/lib/*.js`)

Rien à ce stade : aucun écart n'est encore arrivé de la session de mesure sur
`sim5/kampagne`. Ce fichier se remplit un écart à la fois, dans l'ordre
`CONFIRMÉ` → cause → test rouge → correctif → test vert → Gate Sweep.

Format par entrée :

```
## ABW-<instance>-<n>

- **Assertion** : …
- **Soll** : …
- **Ist (avant)** : …
- **Cause** : fichier:ligne, explication
- **Test** : chemin du test, sortie rouge → RUN/evidence/<abw>/fix/rouge.txt
- **Correctif** : fichier(s) touché(s), description du plus petit changement
- **Ist (après)** : …
- **Vert** : RUN/evidence/<abw>/fix/vert.txt
- **Gate Sweep** : porte(s) concernée(s), commande rejouée, résultat
- **Fiche** : RUN/fix/<abw>.md
```
