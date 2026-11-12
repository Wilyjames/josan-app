---
name: vt2609-07-10-complet
description: "POINT DE REPRISE 13.09 14h : le 07.10 rend 77/77 PASS ; restent le statistiker (décision de pupitre) et le master (cleanup, à ne pas jouer)"
metadata: 
  node_type: memory
  type: project
  originSessionId: 9a22ac69-464d-467f-9e46-793ca2002e71
  modified: 2026-09-13T11:47:38.632Z
---

⭐ Point de reprise. `docs/AUTOPILOT/VT2609/REPRISE-13-09.md` porte le détail ; cette fiche porte l'état et les deux choses qui restent.

**Le 07.10 est complet sur ses pas : 77 joués, 77 PASS, 0 FAIL, 0 BLOCKED** (`node scripts/v10/kampagne/bilan.mjs --tag 2026-10-07`). Gestes libres : 3 PASS sur 5 (verwaltung, lnb, lohn). En ligne : commit `1ff92f8c`, applicatif déployé staging et production au `437c706d`, suite complète 20 624 verts.

**Ce qui reste, et qui ne se débloque pas par un geste d'écran :**

1. *statistiker* — défaut de **classe A** tranché le 13.09. Même écran, même jour, même monde : le master lit Lohn 88 131,80 € et Kosten 131 181,80 € ; le statistiker lisait Lohn 0,00 € et Kosten 43 050,00 €, soit 77 % de marge au lieu des 30,89 % du cahier. Cause : la vue `loehne` n'est pas accordée à ce profil et `rateFor` (lib/lohn.js:725) rend zéro sans le dire (`sd.loehne?.[maId]`). L'écran ne ment plus (colonne « ? », astérisque, bandeau). **Décision qui reste à le propriétaire : donner à ce profil le coût AGRÉGÉ de la main d'oeuvre par chantier, sans ouvrir les fiches de paie individuelles** ; cela demande une porte serveur étroite.
2. *master* — clôture de campagne, qui porte le cleanup. Voir [[donnees-de-test-ne-pas-effacer]] : ne pas jouer.

**Les deux blocages du matin ont été réparés, et les deux diagnostics du matin étaient faux.** Le covoiturage se complète en se DISSOLVANT (`⏹ beenden` libère les gens ; neutraliser le Treffpunkt AVANT, sinon `rz-fg-team` réactive la carte morte à deux hommes). Et l'Anfrage nr 12 n'était pas indiscernable : le monde la place le 05.10, jour où M11 est en **Urlaub**, donc sans Schicht. Troisième fois que le monde place une dépense un jour non travaillé, après nr 16 de M10 et nr 22 de M07 : un contrôle manque au générateur.

**Six sondes ajoutées**, toutes par `rz-direkt.mjs` : `rz-fg-b02-lesen`, `rz-fg-b02-aufloesen`, `rz-ks-m11-lesen`, `rz-ks-m11-putzen`, `rz-lohn-summe-lesen`, `rz-rentabilitaet-lesen`. Les quatre premières refusent d'écrire si le monde est déjà dans l'état voulu.

Voir [[correctif-non-deploye]], [[un-verdict-ne-parle-pas-au-nom-de-l-app]], [[garde-fou-cache-manque]].
