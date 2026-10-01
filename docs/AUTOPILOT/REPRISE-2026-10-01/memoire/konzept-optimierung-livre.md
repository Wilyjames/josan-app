---
name: konzept-optimierung-livre
description: "Le concept d'optimisation du 08.08.2026 est livré en entier — ce qui est câblé, ce qui reste en logique seule, et ce que j'ai délibérément écarté"
metadata: 
  node_type: memory
  type: project
  originSessionId: 81a92691-43c7-42cf-b18e-d803a1970623
  modified: 2026-08-07T07:43:53.516Z
---

`docs/KONZEPT-OPTIMIERUNG-2026-08-08.md` (§1–17) est **couvert**, tracé en
Wortlaut 120 à 127. État au **08.08.2026** :

**Câblé à un écran** : §3.1 Bereitschaft · §3.3/§2.4 impact d'absence · §3.4
Bestätigung versionnée + relances · §4.1 Fuhrpark · §4.3 Kraftstoff · §4.4
Unterkunft · §5.1 Durchführung · §5.2 Abschluss-Ampel · §6 Material (les six
volets) · §7 Anträge timeline · §8.1/§8.2 LN & Lohn · §9.3 Nachtrag · §9.4
Forecast · §10 Statistik · §11 cloche groupée + Next Best Action · §12.1/§12.2
Datencenter · §12.3 Verlauf (avec un producteur réel) · §13.2 Diagnose ·
§14.3 conflit de version.

**Écarté délibérément** : §14.1 (couche de commandes) et §14.2 (services
transversaux) — c'est une réécriture d'architecture, pas une fonctionnalité.

**Why:** plusieurs défauts n'ont été trouvés qu'en vérifiant dans le
navigateur, jamais par les tests — `bezug` qui n'est pas toujours une
Baustelle, `writeWeek` sans `.catch`, un panneau vide avec un bouton actif.
Les bancs prouvent la logique, pas l'intégration.

**How to apply:** avant de déclarer un point livré, l'ouvrir en
`?demo=dispo` et le faire fonctionner pour de vrai. Voir
[[wortlaut-fait-foi]], [[verification-navigateur-piege]] et
[[notation-schuldfrage]].
