---
name: import-excel-ecrase-le-blob
description: "16.09.2026 — l'import Excel (build ≤ dbebfaad) reconstruit app:stammdaten depuis la feuille et perd la Sperrregel, la Pausenregel et les réglages maison ; et un « --dry » perdu par run.ps1 a importé pour de vrai"
metadata: 
  node_type: memory
  type: project
  originSessionId: d1678267-1496-49d3-9ff0-e83c928c7f91
  modified: 2026-09-16T21:38:58.987Z
---

Le 16.09.2026 à 22:26, mon banc `import-wochen.mjs` (scratchpad db-anlage) a importé
KW 37 + KW 38 (format Baukasten fabriqué depuis la Dispo Excel de le propriétaire) dans la
PRODUCTION alors que je croyais lancer un « --dry » : `run.ps1` n'a pas transmis
l'argument (PowerShell a mangé `--dry`), et le script n'imprimait pas son argv.

Ce que l'import de l'app faisait alors (`loadFile`, App.jsx ~1631, build BeOVt5Wp) :
`merged = p.stammdaten` (objet neuf) et recopie SEULEMENT dispoPin, loehne, psa,
baustellenAdr, rollen, zuschlaege, chefTel, fuelBudget, zielStunden et l'union des
Mitarbeiter. Tombés au standard : `dokumentRegel` (STRENG → nur_abgelaufen ; le radar
est passé de 7 « fehlt » à 4), pausenregel, istToleranz, urlaubTage, schreibrechte,
funktionsZusaetze, social. `state:lohnsaetze` est réécrit par construction
(`stammdatenSchreiben`, n°370), contenu = taux chargés renormalisés. Un import
antérieur du 14.09 07:42 UTC (« JOSAN_Einsatzplanung_DB_Import.xlsx ») avait fait
de même. La session josan-app-47 corrige l'import (d3a2d4ed : le blob n'est plus
touché, photo `backup:excel-import:latest`) et tient un outil de retrait des deux
semaines ; la Sperrregel se remet à la main.

Autres faits du même soir : les noms de la Dispo ne correspondent pas au registre
(56 noms : 20 exacts, 14 réordonnés, 22 inconnus ; apparaissent en ROUGE dans le
Wochenplan) ; onze bancs (Vorschuss, Monatsabschluss, Führerschein) rougissent après
le 15 du mois par la DATE, pas par le code (verts le 14.09, rouges le 16.09 dans les
deux arbres) ; une suite complète sous trois sessions concurrentes met 42 min et
n'imprime rien pendant 20 min sans être morte.

**Why:** une écriture en production doit être voulue, mesurée avant et après, et le
chemin « import » d'une app peut détruire ce qu'il ne recopie pas explicitement.
**How to apply:** tout banc qui écrit imprime son argv AVANT d'agir et accepte
`dry` sans tirets ; avant un import, photographier `app:stammdaten` (clés + hachage)
et comparer après ; après un import, relire la Sperrregel (radio ET radar) ; quand
la suite rougit après le 15 du mois, rejouer les mêmes fichiers dans le checkout
principal avant d'accuser un commit. Lié : [[deploiement-code-sortie]],
[[sonde-efface-sa-propre-preuve]], [[deploiement-prevenir-les-autres-fenetres]].
