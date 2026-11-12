---
name: gate-sweep-tout-vert
description: "Gate Sweep (477 portes × 11 contrôles) à ZÉRO rouge le 23.09 ; moteur scripts/v10/gardes/gate-sweep.mjs, canaux de tolérance VÉRIFIÉS, ce qui reste à faire (suite complète, JSON, commit, déploiement)"
metadata:
  node_type: memory
  type: project
  originSessionId: a36463ca-1fca-4a3b-98d1-8a32829dd5c3
  modified: 2026-09-23T16:46:24.720Z
---

23.09.2026 : `node scripts/v10/gardes/gate-sweep.mjs` → 477 portes, 2 886 vert, **0 rouge**, 2 361 « ohne » (chaque ohne porte un code GRUENDE). Parti de 1 177 rouges le 17.09.

Mesure par module : `node <scratchpad>/plan.mjs <module>` (vide = zéro).

**Why:** ordre de le propriétaire « GATE SWEEP doit être corrigé et tout vert ». Les gardes ne s'affaiblissent jamais : chaque tolérance du moteur est LUE dans le code (jamais déclarée), et chaque banc qui mesure une décision contraire gagne (on rend le correctif et on trouve la forme honnête).

**How to apply :**
- Canaux ajoutés au moteur le 23.09 (tous vérifiés) : G4 procès-verbal, G5 `@grund-am-schirm <fichier>` (bouton mort OU `eingabe.pflicht` + l'écran appelle cette porte), G6 archive (`archiviert: true`, sans filter), G7 sa propre marque de lecture, G8 retrait de cloche par l'émetteur (§11.1), N4 réponse à une cloche, N6 refus d'un Vorschlag machine (banc S16 ⑧), D2 `unveraendert` (K1690), D3 seule écriture = ligne de journal, D4 clé entière remplacée par la valeur reçue, D5 Ablösung (`ersetztDurch`), P5 primitif de la couche data dont chaque appelant journalise le domaine ; cartes lues dans les définitions : validateurs de motif (`xxxFehler`), prédicats `darfXxx`, cloches locales (`materialMelden`) ; table `backends[…]` suivie vers kv/demo seulement (`tables` = serveur, hors portée).
- Décisions de banc respectées (NE PAS « corriger ») : lohnabzugAblehnen sans motif (n°237), qrEinzelKategorieSetzen nomme le second clic, deux constats = deux affaires (clé `clientRequestId` du formulaire), berichtLoeschen inconnu garde sa ligne `{unbekannt:true}` (n158 ③c), rueck.verwerfen motif facultatif à la porte, lohnExport deux dépôts = deux lignes.
- Idiome posé partout pour ⑦ : `clientRequestId` frappé par le formulaire (useRef), rendu par la porte.
- EN LIGNE 23.09 17 h 48 : commit 1f769095 (tête de origin/v2-socle, avec les 27 commits Bloc BE, scripts seuls), paquet index-BHlsI46P.js sur staging ET production, chunk App-BDNAcS0a.js porte `portes:477,gruen:2886,rot:0,ohne:2361`. Suite complète 20 767 verts dans le worktree propre. La lecture à l'écran du panneau BF reste à faire (pas de session master ici) : demandée à la fenêtre Bloc BE.
- Bascule suivante 23.09 18 h 45 : e32e85e4 (retrait de la règle `.side` morte, voir [[banc-cascade-css-hors-ligne]]), paquet index-bhP0ixiH.js sur les deux mondes, mêmes chiffres Gate Sweep ; suite 20 767 verts.
- LEÇON : un motif rendu obligatoire à la porte doit être SUIVI jusqu'à chaque écran et hook qui l'appelle. Les bancs étaient verts, et onze boutons (Fuhrpark ×5, LN Rechnung/Tankbeleg, Postfach, Notation) auraient levé « Grund ist Pflicht » en production. Audit avant bascule : appels `.xxx(loesch|entfern|aufheb|ablehn|zuruecksetz…)(` des .jsx et hooks.js, parenthèses suivies sur plusieurs lignes, puis croisés avec les portes qui exigent le motif.

Liens : [[rouge-se-corrige-sans-demander]], [[refus-motif-obligatoire]], [[deploiement-regenerer-les-json-de-l-ecran]].
