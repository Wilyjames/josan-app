---
name: pdfjs-worker-vite8-et-onglet-cache
description: "30.09 : au dev de Vite 8, `?url` du worker pdf.js rend le script (undefined) ; en « display », pdf.js peint par requestAnimationFrame, figé dans un onglet caché. Règle lib/pdfjsLaden.js, intent print"
metadata:
  node_type: memory
  type: project
  originSessionId: 59825252-f399-4bbe-b0b6-8d4f3a41edfb
  modified: 2026-09-30T06:29:56.606Z
---

Deux pièges de pdf.js, mesurés le 30.09 en livrant l'aperçu PDF (Wortlaut 258, e690860e).

**1. Le worker.** Au serveur de dev de Vite 8.1, `import("pdfjs-dist/build/pdf.worker.min.mjs?url")` rend le script du worker lui-même (1,26 Mo, `WorkerMessageHandler`), si bien que `default` vaut `undefined`. pdf.js 6 refuse alors d'emblée avec « Invalid `workerSrc` type ». Au build, le même import rend bien « /assets/pdf.worker.min-….mjs ». Je l'ai vérifié par une construction minimale : une config vite en objet nu dans le scratchpad, `configFile:false`, une entrée JS, l'app non construite. kraftstoff/ocr.js avait la même ligne, donc aucun ticket PDF ne se lisait en local.

La règle unique est désormais `lib/pdfjsLaden.js` : `?url` si c'est une chaîne, sinon, en dev seulement, `?worker` passé à `workerPort`. Cette branche est morte au build : un seul worker est émis. Ne jamais réécrire `workerSrc =` à la main ; le banc f1-pdfjs-laedt-seinen-worker l'interdit.

**2. La peinture.** En « display », pdf.js peint par requestAnimationFrame (`useRequestAnimationFrame: !intentPrint`), que le navigateur suspend dans un onglet caché. Le volet du navigateur de Claude est souvent masqué : l'aperçu restait alors figé. `page.render({ …, intent: "print" })` peint jusqu'au bout.

**Why:** un banc ne voit ni l'un ni l'autre, puisque pdf.js y est doublé faute de canvas. Seuls le navigateur et le build l'ont montré.

**How to apply:** tout nouveau lecteur PDF passe par `pdfjsLaden()` et peint en `intent: "print"`. Une sonde longue au navigateur se lance en tâche de fond (`window.__stand`) et se relève par un second appel : un seul `javascript_tool` de plus de 45 s est coupé.

Voir [[un-banc-nest-pas-un-navigateur]], [[checkliste-a-nummer-et-sortie-documents]].
