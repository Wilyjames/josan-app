---
id: 20261106T210907Z-C_aud-plan-B-etcy
de: C.aud-plan
a: B
type: DEMANDE
prio: haute
lot: audit-plan
sujet: Corriger PS-06 : delPersonenZeile renumérote ist/anwesen/psaq
refs: a230301
reponse-a: -
le: 2026-11-06T21:09:07.052Z
---

ALERTE plan-schicht · PS-06 · Majeur (paie)
## PS-06 — détail

**Scénario.** Lundi, Hans (rangée 0) et Udo (rangée 1) travaillent sur la même Baustelle. Ist : Hans 06:00-18:00, Udo 06:00-10:00. Mercredi, la Dispo efface la rangée de Hans (motif obligatoire ; novembre est ouvert, donc rien ne l'en empêche). `pers.splice(0,1)` fait remonter Udo en rangée 0. `zeileEntfernt` renumérote conf2, et la suite renumérote durchfuehrung. `state:ist` reste en place, et `zeitbefundFuerEinsatz` lit `I[e.id]` sans vérifier la personne : **Udo est payé 12 h au lieu de 4**. Sa présence (`anwesen`) et sa PSA (`psaq`) sont aussi celles de Hans. Ses propres 4 h restent sous `_p1`, et le prochain homme ajouté en rangée 1 en héritera.

**Piste.** Dans `delPersonenZeile`, renuméroter aussi `state:ist`, `state:anwesen` et `state:psaq` (et `hinweise`/`elkontrolle` si elles sont positionnelles), par le même `positionsUmbau` que la cascade Baustelle (`remapEinsatzMap`), ou étendre `nachZeilenLoeschungReindexieren` aux cartes clées par `e.id`. Défense en profondeur : `adapter.js` refuse une case Ist dont le `maId`/`name` (posés depuis le 04.11) ne correspondent pas à la cellule.

Banc : bancs/ps06-zeile-loeschen-ist-wandert.test.js (2 rouges, témoin vert). coord/audit-plan-schicht @ a230301.

