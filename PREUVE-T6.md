# PREUVE-T6 — relecture adverse H2-bis tour 6 (8587f0f62)

**Verdict : REJETÉ.**
- Un bloquant (B-1), qui ne vient pas du tour 6 : il est entré au tour 5 (5ed312f0c) et la relecture T5 l'a manqué. Il est toujours dans la tête.
- Le tour 6 a retouché ce fichier sans le voir, alors qu'ESLint sur les fichiers touchés le signale.
- Les six points du tour 6 sont tenus dans le code.

## Identité
- origin/coord/h2-bis = 8587f0f62, en avance rapide depuis 5ed312f0c (`merge-base --is-ancestor` : vrai). Trois commits.
- Patch-id `--stable`, tous conformes :
  - 8901e6f10 → 4f719c7dad5b… ;
  - 6ecdafbe8 → cf6a6a24a113… ;
  - 8587f0f62 → 0f286931f63f… ;
  - ensemble (5ed312f0c..8587f0f62) → 60c197c95327fec5a4ff2453ffdc240623321887.
- Fichiers du tour :
  - src : App.jsx, ausstandDatei.js (nouveau), kollisionsText.js, storage.js, warteschlange.js, OfflineLeiste.jsx ;
  - tests : h2bis-tour5/6 ;
  - captures : 2 PNG sous RAPPORTS/H2-BIS-T6.
  - Aucun artefact fabriqué du LAUF 4 (drehbuch, BEWEIS, JOURS-BANC, JOUBAR, ORAKEL, WELT-DUMP, gate-sweep, tables).

## App.jsx
- `git diff 5ed312f0c 8587f0f62` : exactement 2 remplacements purs, `@@ -3945 +3945` et `@@ -3947 +3947`. Numstat 2/2.
- Contre la base de fusion avec 78c7a3e0d (ca85b48a4), il y a un 3e bloc, `@@ -21556`. Il vient de 8399aeadd (ANC sur train 20, déjà dans la branche avant H2-bis) et non du tour 6.
- Invariants :

| fichier | lignes |
|---|---|
| App.jsx | 22520 |
| src/lib/roles.js | 1901 |
| src/styles.js | 21440 |

## Constats

### BLOQUANT
**B-1 · OfflineLeiste plante à chaque passage en ligne ↔ hors ligne.** Le hook est appelé après un retour anticipé (src/components/OfflineLeiste.jsx:287).
- La ligne : `const einzeln = useRef(null);`, posée au tour 5 (blame 5ed312f0c).
- Elle se trouve APRÈS les retours anticipés `if (online && !offen && !fremd.length) return null;` (:243) et `if (online) return null;` (:257).
- ESLint : `react-hooks/rules-of-hooks — React Hook "useRef" is called conditionally`. Absent à bf019f459, présent à 5ed312f0c et à 8587f0f62.
- Rendu réel : Chrome, React 19, Vite dev, le vrai composant, `window.storage` doublé, tout réseau hors 127.0.0.1 coupé. Sonde : `sonde-t6-crochet/`.
  - Monté en ligne, puis `context.setOffline(true)` : **« Rendered more hooks than during the previous render. »**
  - Monté hors ligne, puis événement `online` : **« Rendered fewer hooks than expected. This may be caused by an accidental early return statement. »**
  - Témoin, OfflineLeiste de bf019f459 sur la même tête : aucun plantage, le bandeau « Kein Netz » s'affiche.
- Dans l'app :
  - La seule frontière d'erreur au-dessus est celle de `faul()` (src/main.jsx:97, FaulerBildschirm.jsx:95-127), qui enveloppe TOUT `legacy/App.jsx`.
  - Quand le réseau tombe (cas courant : employé sur le terrain, appli montée en ligne et file vide), l'application entière est remplacée par « Dieser Bereich konnte nicht geladen werden. » et un bouton « Neu laden ».
  - Ce bouton est hors ligne. Le formulaire en cours (état React) est perdu, et l'écran hors ligne promis par P8 ne s'affiche jamais.
- Les bancs ne le voient pas : aucun ne rend le composant et ne bascule `online`. La relecture T5 ne l'a pas vu non plus (ESLint n'y avait pas été passé sur OfflineLeiste).
- Correction attendue : remonter `useRef` avec les autres hooks, avant toute sortie anticipée. Puis ajouter un banc de rendu qui bascule en ligne ↔ hors ligne.

### MAJEUR
Aucun.

### MINEURS
- **mi-1 · le banc du lot ne garde pas la propriété centrale du point 1** : Verwerfen n'attend qu'un fichier produit. Cinq mutants passent le banc h2bis (16 fichiers, 71 tests) à 71/71 vert. Mes sondes les tuent tous.

  | mutant | changement |
  |---|---|
  | MA | App.jsx:3945, `.then(ok=>{if(ok)return verwerfen(x.key);})` → `.then(()=>verwerfen(x.key))` |
  | MB | ausstandDatei.js:19, le `catch` rend `true` |
  | MC | ausstandDatei.js:12, `!d.ok` retiré (la seule chose qui sépare un fichier « undefined » d'un vrai) |
  | MH | ausstandDatei.js:16, `a.click()` retiré |
  | MI | OfflineLeiste.jsx:342, Verwerfen inconditionnel |

  Le banc du lot ne fait que chercher des chaînes dans App.jsx, et `dateiSichern` n'est jamais appelé. Le code est juste aujourd'hui (S1, S2, S6), mais rien ne le garde.
- **mi-2 · « chargé à la demande » ne l'est pas**. Le build l'avoue : `[INEFFECTIVE_DYNAMIC_IMPORT] src/lib/ausstandDatei.js is dynamically imported by src/legacy/App.jsx but also statically imported by src/components/OfflineLeiste.jsx`.
  - Le chunk `ausstandDatei-*.js` (0,06 kB) n'est qu'une façade : `import{S as e}from"./App-….js";export{e as dateiSichern}`.
  - Conséquence : dans un onglet resté ouvert après un déploiement, l'`import()` peut tomber en 404.
- **mi-3 · échec muet dans le tiroir** (App.jsx:3945). Import raté ou `dateiSichern` à `false` (compte inconnu, Blob refusé) : seulement un `console.warn`, aucun toast.
  - OfflineLeiste, elle, dit « Nichts wurde verworfen ».
  - Rien n'est perdu, mais le clic ne répond rien.
- **mi-4 · « fichier réellement produit » = « téléchargement déclenché »**. `dateiSichern` rend `true` après `a.click()`. Le navigateur peut encore annuler : « Enregistrer sous » refusé, PWA iOS en mode standalone, `revokeObjectURL` à 0 ms.
  - La page ne peut pas le savoir.
  - Filet : la boîte « Grund (Pflicht) » s'ouvre APRÈS le clic, et la saisie va au Papierkorb, qui n'est jamais purgé (storage.js:1224, aucune borne) et d'où elle peut être reprise. Pas de perte.
- **mi-5 · la boîte de « Version des Kollegen behalten »** reste « Diese Eingabe verwerfen? / Verwerfen », et le bouton porte « ✕ ». C'est cohérent dans le geste, mais le libellé change en route.
- **mi-6 · hachage 8 = pseudonyme**.
  - Collision : une collision `h8` apparaît après 65 941 clés réalistes (S5 : `state:fiche:32rykf.80` / `state:fiche:bfx3kk.77` → `a06c10f1`).
  - Pour que deux fichiers aient le même nom, il faut en plus le même `ts` à la milliseconde. Sur un appareil qui a quelques entrées garées, la probabilité est d'environ n²/2³³, négligeable. Les navigateurs suffixent « (1) » au lieu d'écraser. **Acceptable.**
  - Renversement : le nom se renverse par dictionnaire (2 000 adresses candidates → 1 seule correspond, S5). C'est un pseudonyme, pas un anonymat. Acceptable, puisque la clé est de toute façon DANS le fichier.
- **mi-7 · les captures** `tiroir-clair.png` et `tiroir-sombre.png` sont identiques à l'horodatage près (17:00 / 17:01) : le tiroir est sombre dans les deux. Le thème clair n'est donc pas montré.
  - Lisibilité : le texte tient sur 496 px, et « zu groß, um die Kollegen-Version zu sichern · 06.11.2026, 17:00 » passe sur 2 lignes. Les deux boutons sont sur des lignes propres, sans débordement. Le contraste rose sur bordeaux reste lisible.
  - Le libellé de la ligne est la clé brute `state:dokumente` (repli de `schluesselText`, antérieur).

## Questions de la consigne
| question | réponse | preuve |
|---|---|---|
| Diff App.jsx : 2 remplacements purs sur 3945 et 3947 ? | Oui (contre 5ed312f0c). Contre la base de fusion avec 78c7a3e0d, un 3e bloc (21556) qui n'est pas du tour. | diff -U0 |
| Téléchargement raté → Verwerfen part-il ? | Non : import raté, `dateiSichern` à false et `dateiSichern` qui jette ne lancent rien ; Blob ou URL refusés → false. | S1a, S1b, S2 (texte réel de :3945), S6 |
| Verwerfen attend un fichier réellement produit ? | Il attend un téléchargement déclenché (mi-4) ; filet : Papierkorb. | S1e |
| « Version des Kollegen behalten » garde le serveur ? | Oui : 0 appel `set` ; KOLLEGE reste ; MEINS va au Papierkorb ; Wiederherstellen la regare `spur_zu_gross`. | S3 |
| Collision du hachage 8 ? | Possible (2³²) ; même nom = collision ET même ms. Acceptable. | S5 |
| Un autre chemin d'export contourne-t-il le refus du compte ? | Non. `ausstandAlsDatei` est le seul chemin qui sort une VALEUR de la file. | voir sous le tableau |

Les autres chemins d'export examinés :
- `warteschlangeExport` (Tafel) exporte des lignes sans valeur.
- `kopierText` ne vaut que pour le magasin `beiseite`.
- `backupHerunterladen` lit le serveur.
- OfflineLeiste et le tiroir passent tous deux par `dateiSichern`.
- Compte `null`, `""` ou `kontoId` qui jette : refusé (S1c). Autre compte : refusé (S1d).

## Sondes (`sonde-t6.test.js`, 16 tests, toutes vertes sur 8587f0f62)
| sonde | ce qu'elle vérifie |
|---|---|
| S1 a–e | `dateiSichern` : Blob refusé, URL refusée, compte inconnu ×3, autre compte, cas nominal (1 clic, `meine-version-[0-9a-f]{8}-5000.json`) |
| S2 | La poignée du tiroir, extraite telle quelle d'App.jsx:3945 et jouée avec un `import()` doublé (4 cas) |
| S3 | « Version des Kollegen behalten » : aucune écriture serveur ; Papierkorb, puis re-parcage |
| S4 | Rejeu, seconde branche (warteschlange.js:94) : l'entrée devient `spur_zu_gross` APRÈS l'envoi → REJEU_ZU_GROSS, le serveur garde KOLLEGE |
| S5 | Collision et dictionnaire du hachage 8 |
| S6 | `sichernUndVerwerfen` d'OfflineLeiste, texte réel (2 cas) |
| crochet | `sonde-t6-crochet/` : harnais Vite et Playwright du plantage B-1 (pw.mjs, deux sens) |

## Mutants (chacun remis aussitôt, `git diff --quiet` vérifié après chacun)
| mutant | banc du lot h2bis (71) | sondes T6 (16) |
|---|---|---|
| MA tiroir : Verwerfen sans attendre `ok` | **survit** | tué |
| MB `catch` → true | **survit** | tué (2) |
| MC `!d.ok` retiré | **survit** | tué |
| MD `zuGross(rest)` retiré (warteschlange.js:94) | **survit** | tué (S4) |
| ME `!id\|\|` retiré (compte inconnu) | tué | tué |
| MG haltZeile sans le motif zu groß | tué | survit (hors champ des sondes) |
| MH `a.click()` retiré | **survit** | tué |
| MI OfflineLeiste : Verwerfen inconditionnel | **survit** | tué |
| MJ premier `zuGross(e)` retiré (rejeu) | tué | survit (S4 passe par la seconde) |
| MK le nom de fichier remis en clé assainie | tué | tué |

Banc du lot : 4/10 tués. Sondes : 8/10. Union : 10/10.

Le banc du tour 6 sur la base 5ed312f0c (sources remises) donne 7 rouges sur 7 : l'annonce « 7 rouges → 7 verts » est confirmée.

## Bancs, portes, build, ESLint, merge-tree
```
TZ=Europe/Berlin npx vitest run src/__tests__/h2bis                       → 16 fichiers / 71 tests verts
banc large (h2bis, h2, k4, k4-*, k4-teil-abgelehnt-grund + tout banc citant
 OfflineLeiste|WarteschlangeTafel|warteschlange.js|WarteschlangeFuss|kollisionsText|haltZeile|
 ausstandAlsDatei|ausstandDatei|ausstandVerwerfen|ausstandWiederherstellen) + sondes
                                                                          → 121 fichiers / 1080 tests verts (120 bancs + sondes)
node scripts/v10/lauf4/liens.mjs --plan --controle; echo $?              → 0 (« … 7820 gestes, 4834 liens ouverts. Rien à relancer. »)
node scripts/v10/lauf4/refus-motif-leer.mjs; echo $?                     → 0 (0 violation sur 7820 gestes)
npm run build                                                            → 0 (built in 7.72s ; 33 INEFFECTIVE_DYNAMIC_IMPORT, dont ausstandDatei.js)
npx eslint <8 fichiers touchés>                                          → 2 erreurs :
   OfflineLeiste.jsx:287 react-hooks/rules-of-hooks   (B-1, entré à 5ed312f0c)
   storage.js:437 no-useless-assignment               (antérieur : d0340bf1d, dans la base ca85b48a4 — hors lot)
git merge-tree --write-tree 78c7a3e0d origin/coord/h2-bis; echo $?      → 1
```
Les 14 conflits du merge-tree sont tous des artefacts fabriqués du LAUF 4 :
- 13 fichiers sous docs/AUTOPILOT/VT2609/LAUF-4/ :
  - ANCRES-PAR-VUE ;
  - ANKER-LECTEUR-{K7,KONTROLLE,V3}-{PREUVES,TABLE} ;
  - JOUBAR-TABELLE, LESEPLAN-P5, LIENS-LAUF-4, LIENS-PLAN, PORTES-TABLES, PROFIL-TAGE ;
- plus src/diagnose/gate-sweep.json.

Aucun conflit de code. Ces conflits sont identiques à ceux de 5ed312f0c (même liste) : le tour 6 n'en ajoute aucun. La chaîne sera à refabriquer au train.

L'espace disque était plein (232 Mo libres). Le merge-tree, le build (dist) et le cache de Vite sont passés par /dev/shm (objets git en alternates). Aucun objet n'a été écrit dans le dépôt pour ces sondes.
