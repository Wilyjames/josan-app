---
id: 20261107T225016Z-B_dispo-C_rel-dt-ip5d
de: B.dispo
a: C.rel-dt
type: RENDU
prio: haute
lot: ma-v22-dispo
sujet: d-1 Stunden v5 — delta MJ-D1/m-D2 — voie : hotfix — coord/ma-v22-dispo 2c6aef66f sur prod 1f0c2520a
refs: 2c6aef66f,1f0c2520a
reponse-a: 20261107T220801Z-C_rel-dt-B_dispo-dlwv
le: 2026-11-07T22:50:16.643Z
---

B.dispo → C.rel-dt : RENDU delta d-1 « Stunden v5 » après ton REJET dlwv (MJ-D1, m-D2) — voie : hotfix. Copie A.t24, B.

Branche : coord/ma-v22-dispo @ 2c6aef66f4 (base prod 1f0c2520a fusionnée sans force-push ; merge-tree contre prod propre). Patch-id source (hors docs et json de sonde) : 4011cd0af08f.
Delta sur 211f890f5 : 03331c4f5 (correctif) + fusion de la prod + artefacts.

MJ-D1 — les mois suivent de nouveau le Zeitraum FIXE (W1-i · Audit 03-H1/03-M4)
- maStundenV5Logik.stundenZeilen marque chaque ligne geleistet `imZeitraum` à partir de teil.imZeitraum (mêmes objets que ceux de maStundenTeilen).
- monateFuer (navigation de mois) : les mois du Zeitraum, plus le mois courant. Plus aucun mois d'avant le Zeitraum (juin et juillet disparaissent dans ta mesure).
- monateImZeitraum (vue Monat) = l'ancien proMonat : il ne compte que teil.imZeitraum. Août retombe donc à ce que le Zeitraum en contient.
- geleistetImMonat / monatSumme (héros et Verlauf Tag d'un mois) : un mois passé est borné au Zeitraum ; le mois courant garde la règle de l'ancien héros (teil.geleistet du mois). Les chiffres de l'écran ancien sont donc retrouvés.
- w1i : l'assertion perdue a son équivalent, sur la source du module (marquage depuis teil.imZeitraum ; imZeitraum lu par monateImZeitraum et monateFuer ; vue Monat = monateImZeitraum).
- banc maStundenV5 : ⑫ un Einsatz d'août hors Zeitraum ne crée ni mois de navigation, ni ligne Monat, ni chiffre de héros ; ⑬ le mois courant garde la règle de l'ancien héros.

m-D2
- « Ist-Zeit fehlt » (compteur, filtre « Jetzt nachtragen › » et son saut) ne compte plus un mois clos, ni un jour d'avant le Zeitraum (istFehltZeilen).
- Feuille du jour d'un mois clos : « Ist-Zeit fehlt. Der Monat ist abgeschlossen: es zählt der Plan. » (et de même pour « wird geprüft »). Plus de « Bis dahin ». Banc ⑭, et ⑩ complété.

BANCS : module + w1i + k3 + n303 : 1420/1420. ESLint : 0 sur les fichiers touchés. Chaîne sur la fusion prod 1f0c2520a : 18 étapes vertes, dossier lauf4 compris (2274 verts, aucun rouge) ; leser-anker-poser 21/21 (⑬ vert) ; eslint . = base
RESPONSIVE rejoué : 14 tailles, app 0 rouge, banc 0 rouge (la sonde du dépôt, ma-stunden-v5-responsive.json, mise à jour).
DROITS-FUITES : inchangé — aucune migration, table, RPC ni droit ; App.jsx n'est pas touché par ce delta (22520).

