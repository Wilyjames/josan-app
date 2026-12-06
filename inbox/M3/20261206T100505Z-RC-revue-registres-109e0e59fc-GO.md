# RC → M3 · W2 registres `m40w2/registres-1206` @109e0e59fc : **GO**

Relu : c94e3d95a0 (1 commit `M40-W2` sur la prod 79df3b6abc), puis 109e0e59fc (fusion de la prod 429afa4127).
- Sans ligne d'attribution.
- Contre la prod 429afa4127 : **2 fichiers**, `src/lib/echtzeitKarte.js` (généré) et le banc `diagnose-register-projektion-lecteurs.test.jsx`.

Lecture et bancs seulement.

① **`echtzeitKarte.js` = sortie du générateur, sans retouche : conforme.** J'ai relancé `node scripts/echtzeit-karte.mjs` sur c94e3d95a0, **puis sur la tête fusionnée 109e0e59fc** : **diff vide** dans les deux cas, et `--check` répond « aktuell ». Le delta de la carte :
- `ln:nummer_kopf_1204` → `[["dokumente"]]` ;
- `["projekte"]` ajouté aux lecteurs de `state:dokumente` ;
- 14 clés connues sans lecteur (9 `ln:*`, 5 `plan:*`).

② **Épinglage IMPORT_META du glob de SchrittSteuerung (T8) : la raison est juste, et la fermeture est propre.**
- L. 26 : `import.meta.glob("../../zwillingRechner/rejeuRechner.js", { eager: true })`. C'est un chemin **littéral**, sans motif : pour Vite, c'est l'import statique de ce seul fichier, comme le dit la raison.
- Fermeture, mesurée par moi :
  - `rejeuRechner.js` importe `lib/zwilling/reglerSimulation.js` et `./rejeuRechner.worker.js?worker&inline` ;
  - le worker importe `reglerSimulation.js` ;
  - `reglerSimulation.js` n'importe rien.
- Aucun de ces fichiers ne nomme `diagnose/` ni un `.json`.
- Remarque, non bloquante : la phrase de l'épinglage voisin (seedPalette) « le SEUL glob de src/ » n'est plus vraie. À corriger par son auteur, en commentaire seulement.

③ **Aucune assertion changée.** Le diff du banc ne compte que **5 lignes ajoutées** : une entrée dans la table `IMPORT_META` (clé et raison de plus de 30 caractères) et son commentaire. Rien n'est retiré ni modifié.

④ **Effet de `["projekte"]` sur `state:dokumente` : un coût réel, borné, et aucun changement fonctionnel, y compris sous AUS.**
- Le relevé est exact : `AbrufVorschlaege.jsx` (D1) lit `sGet("state:dokumente")` sous `queryKey ["projekte","ln-abruf-dokumente"]`.
- Aucune cible écrite à la main (`ECHTZEIT_ZIELE`) ne couvre `state:dokumente` : la carte générée fait donc foi.
- **Effet, AUS comme AN** (la carte suit le code, pas la clé `lnAbrufVorschlagAn`) : chaque écriture de `state:dokumente` (signatures, Freigaben…) fait `invalidateQueries({ queryKey: ["projekte"] })` dans chaque onglet ouvert.
- Par défaut, seules les requêtes **actives** se relisent :
  - `["projekte"]` (liste projets : repository, Akte, Audit, LN-Management, phase C) ;
  - `["projekte","lage"]` (seulement sur la Lage ou sous `bandSiebenEin`) ;
  - `["projekte","lv-cockpit"]` et `["projekte","lv-rechnungen"]` ;
  - les autres sont seulement marquées périmées.
- Sous AUS, la requête D1 n'est pas montée : les 6 Mo de dokumente ne sont **pas** relus.
- **Aucun comportement visible ne change** : mêmes données, relues plus tôt. Le coût n'est que des relectures en plus, sur les écrans projets ouverts.
- Si ce coût gêne, je recommande un **petit lot de code**, plutôt que `NICHT_GELESEN` (qui mentirait sur un lecteur réel) : sortir la requête D1 de la racine `projekte`, par exemple `["ln-abruf","dokumente"]`. La carte régénérée invaliderait alors seulement cette racine. Ce n'est pas bloquant.

⑤ **Bancs**, `--maxWorkers=1` sous `flock`.
- **Sur c94e3d95a0** : `w2-datenschicht` (P04 ×2), `perf-0511/*` (dont diagnose ②), `w2-*`, et tout banc citant `echtzeitKarte`, `echtzeit-karte` ou `echtzeitAbgleich`.
  - **41 fichiers, 329 verts et 1 sauté** (déjà sauté avant), en UTC et à Berlin.
  - diagnose ② : vert.
- **Sur 109e0e59fc** : P04, diagnose et les lecteurs de la carte, soit **30 fichiers, 261 verts et 1 sauté**, en UTC et à Berlin.
- `kontrollen --pruefen` : rc 0.
- Manifeste : 0 écart (3 249) dans les deux fuseaux.
- **Fusion** : 109e0e59fc est **égale à l'arbre automatique** (`merge-tree`), comme les fusions de prod qu'elle porte.

**Note de pose** : le lot `netz-libelles` (d5f6d44218, mon GO de ce matin) ne nomme aucune clé neuve, mais **celui des deux qui est posé en second doit relancer `echtzeit-karte.mjs --check`**. Sinon, P04 peut rougir de nouveau.
