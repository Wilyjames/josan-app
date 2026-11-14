# REPRISE HORS-LIGNE (couloir du Service Worker et du build) — écrite 17:19Z, mise à jour 17:29Z le 14.11.2026

> **Mise à jour 17:29Z : le gel 39 est figé (fe28c08b14, depuis 15:01Z) et DÉJÀ fusionné dans les 3 branches. Le couloir n'a plus AUCUN travail en attente.** Nouvelles têtes au § 2 ; passe rejouée 39/39 verte et build vert sur la tête t42 @286c97045d.

Couloir : `public/sw.js`, `public/_headers`, `vite.config.js` (+ `scripts/lib/boot-wache-inline.mjs` et mes bancs).
Source de cette fiche : lignes du registre `travail/M4/plan/registre/TRAIN-40.txt` et `TRAIN-42.txt`, et `travail/M4/plan/PLAN-2-DROITS-SERVEUR.md` § G.
Circulation en vigueur : écrire SEULEMENT à CTRL (règle du 10:25Z) ; CTRL route. Passe de CTRL toutes les 12 min : on dépose et on continue, sans attendre la réponse.

## 1. Les items, un par un

### G1 — train 40 — « SW : les vraies pages de public/ (Datenschutz, Impressum, Download) ne sont plus copiées sous /index.html »
- État : **FAIT, INTÉGRÉ, SUR LE GEL FINAL**. Rendu sur `m4/t40-horsligne-1114@21554855f6` (branche maintenant @a2c34dfba4) ; présent au candidat `m4/train40-cand-v2-1114@ea65521fc4` (et 41, 42) — intégré en SQUASH, donc mes commits n'y sont pas ancêtres, seul le contenu y est.
- Source reprise : `m2/zero-pr-off-f-01-1111@00a585bd33` (cherry-pick, 0 conflit).
- Fichiers : `public/sw.js` (+8/-1) ; bancs neufs `src/__tests__/profils-1111/off-f-01-rechtsseite-ueberschreibt-schale.rouge.test.js`, `src/__tests__/profils-1111/off-f-sw-coquille.js` (profil commun à G1 et G2, identique des deux côtés), `src/__tests__/zero-pr-off-f-01/eigene-seiten-liste.test.js`.
- Preuve jouée : bancs posés sur le sw.js de la base = 9 rouges (dont les 3 de G1) ; après = verts.
- Interrupteur : AUCUN (le SW ne lit pas le KV à l'installation) — accord du coordinateur 09:33Z.
- Prochaine étape : rien. Reste à contrôler à l'écran : visiter /datenschutz, /impressum, /download/, couper le réseau, ouvrir « / » → l'app doit s'afficher, pas la page légale.
- Rouges connus : aucun.

### G2 — train 40 — « SW : la nouvelle coquille n'entre au cache qu'avec tous ses /assets/ »
- État : **FAIT, INTÉGRÉ, SUR LE GEL FINAL**. `m4/t40-horsligne-1114@093e829421` (branche maintenant @a2c34dfba4) ; présent aux 3 candidats (squash).
- Source reprise : `m2/zero-pr-off-f-04-1111@b22b51b7d7` (cherry-pick après G1, 0 conflit ; le registre le notait déjà « sans conflit avec G1 »).
- Fichiers : `public/sw.js` (+28/-1) ; bancs neufs `off-f-04-neue-schale-ohne-ihre-dateien.rouge.test.js`, `zero-pr-off-f-04/neue-schale-erst-mit-dateien.test.js`.
- Interrupteur : AUCUN (même raison).
- Prochaine étape : rien. Écran : déployer une version B, lui retirer un de ses /assets/, passer hors ligne → la coquille A doit rester complète ; avec tous ses /assets/, B entre.
- Rouges connus : aucun.

### G3 — train 40 — « Garde de démarrage des 12 s inline dans dist/index.html (existe hors ligne dès la 1re visite) »
- État : **FAIT, INTÉGRÉ, SUR LE GEL FINAL**. `m4/t40-horsligne-1114@cf9cce649b` (branche maintenant @a2c34dfba4) ; présent aux 3 candidats.
- Source reprise : `m2/off-l-04-35-1112@dd2a7b93e8`.
- Fichiers : `vite.config.js` (l.8 import, +1 ligne `PLAN.plugin`), `public/_headers` (+commentaire, et 2e empreinte sha256 dans `script-src`), `scripts/lib/boot-wache-inline.mjs` (neuf, 57 l.), banc neuf `src/__tests__/off-l-04-inline/boot-wache-inline.test.js`.
- Preuve jouée : `vite build` vert ; `dist/index.html` porte la garde (12 s / 12000) inline et ne renvoie plus à `/boot-wache.js` (0 occurrence) → plus de 504 hors ligne dès la 1re visite. Garde d'empreinte éprouvée : en modifiant `public/boot-wache.js`, le build s'ARRÊTE (rc=1, « l'empreinte … manque dans le script-src de public/_headers ») ; fichier remis.
- Interrupteur : AUCUN (plugin de build).
- Dépendance sortante : le couloir DIAG attendait ce fichier pour H8. C'est fait : au candidat 42, `vite.config.js` = ma ligne G3 + la ligne H8 (`registerProjektionPlugin`) ajoutée par-dessus. Les deux cohabitent, rien à reprendre.
- Prochaine étape : rien. Écran : 1re visite, couper le réseau, relancer → la garde des 12 s doit agir (pas d'écran blanc, pas de 504 sur /boot-wache.js), et aucun blocage CSP en console.
- Rouges connus : aucun.

### G6 — train 42 — « SW : repli dans `activate` si aucun GET même origine (n-1) ; banc du délai de 8 s (n-2) »
- État : **FAIT, INTÉGRÉ, SUR LE GEL FINAL**. `m4/t42-horsligne-1114@e4ffb37411` (branche maintenant @286c97045d) ; présent au candidat `m4/train42-cand-v2-1114@f4202bd99b`.
- n-2 (banc du délai de 8 s) : était DÉJÀ au gel 39 ; rejoué comme preuve, vert. Rien à écrire.
- n-1 : n'existait pas (le registre dit « n-1 jamais écrit »), écrit ici. Ce que ça règle : le vorrat du MA ne partait qu'au premier GET de même origine servi par ce worker (m-3) ; une fenêtre déjà chargée (page venue du cache HTTP, appels suivants vers le backend) peut ne plus jamais lui en demander, et les écrans faul du MA n'entraient alors jamais au cache.
- Comment : `public/sw.js` (+20/-0) — `VORRAT_REPLI_MS` (20 s), drapeau `sahGleicheHerkunft` levé dans `fetch` APRÈS le garde d'origine, `vorratRepliPlanen()` pousse le vorrat à l'échéance si le drapeau est resté faux. `activate` remet le drapeau à faux et arme le repli SANS l'attendre.
- Point de conception à garder : le repli ne doit JAMAIS entrer dans le `waitUntil` d'`activate` — tant qu'il n'est pas résolu, les fetch de la page attendent (c'est la raison de m-3, déjà écrite dans sw.js). Donc repli AU MIEUX, exactement l'objection notée au train 23 (§ n-1 : « ne garantit pas que le worker reste en vie ») : si le navigateur arrête le worker avant l'échéance, rien n'est perdu, le prochain `fetch` reprend.
- Banc neuf : `src/__tests__/t42-g6/sw-activate-repli.test.js` (7 essais : échéance tenue, rien poussé quand un GET est arrivé, un repli qui lève ne fait pas tomber le worker, les fichiers arrivent vraiment au cache, et `activate`/`fetch`/`install` relus dans la source). Preuve : 7 rouges sur le sw.js de la base, verts après.
- Interrupteur : AUCUN.
- Prochaine étape : rien. Écran : laisser une fenêtre ouverte sans naviguer, forcer une activation, attendre ~30 s, couper le réseau, ouvrir un écran faul du MA → il doit s'ouvrir ; vérifier au passage qu'une mise à jour reste immédiate.
- Rouges connus : aucun.

### Hors couloir, pour mémoire
- G4 n'est PAS de ce couloir (le registre du 40 le laissait croire ; décision du coordinateur 09:33Z : il va à SOCLE-RESEAU, ses fichiers sont chez eux).
- `src/lib/storage.js` n'est dans aucun item de ce couloir : écrivain unique = SOCLE (décision E53).

## 2. Branches (git ls-remote, 17:25Z — après la fusion du gel FINAL)
- `m4/t40-horsligne-1114` @a2c34dfba4 — G1+G2+G3, puis fusion du gel final fe28c08b14.
- `m4/t41-horsligne-1114` @a2c34dfba4 — VIDE d'items (aucun item 41 dans ce couloir) ; existe pour la cascade des assembleuses.
- `m4/t42-horsligne-1114` @286c97045d — G6, posée sur la t41, puis fusion du gel final.
- Base de départ des trois : `e0744362ca`. Toutes poussées, aucun force-push, aucune PR, aucun rebase.
- **Gel 39 = fe28c08b14** (figé 15:01Z, annoncé par le coordinateur 17:24Z). Fusion normale faite à 17:25Z dans les 3 branches : 0 conflit, et le gel n'a touché AUCUN des 4 fichiers du couloir. Passe rejouée après fusion : 7 fichiers, 39/39 verts ; `vite build` vert ; `dist/index.html` sans renvoi à `/boot-wache.js` ; `dist/sw.js` avec le repli n-1 et `node --check` ok.
- Historique, pour comprendre les sha plus anciens : j'avais d'abord fusionné le candidat f09c18d6d6 (têtes 3af05c3af8 / eb87118dd5), puis refusionné le gel final par-dessus, comme demandé.

## 3. Décisions que j'applique
- Aucun interrupteur pour G1, G2, G3, G6 : le SW ne lit pas le KV à l'installation (accord du coordinateur 09:33Z) ; à écrire dans chaque rendu.
- `coord/faul-hors-ligne-t23` n'est PAS fusionnée : plus ancienne que le gel, elle reculerait des correctifs posés (BUILD_ASSETS P3, garde `?frisch`, badge, passe des noms). Son seul apport utile (n-2) est déjà au gel.
- Commits : message explicite, et depuis la règle E64 aucune ligne de pied d'outil ni de session, et aucun nom de modèle. Contrôle avant chaque push : passer `git log --format=%B <gel>..HEAD` au crible des motifs interdits listés par la règle E64 (CTRL en donne la commande exacte) ; la sortie doit être VIDE.
- Un seul vitest à la fois (règle CTRL ; deux OOM dans la journée). Paquets de 450 fichiers au plus.
- Aucune assertion retirée, aucun banc sauté ou désactivé pour obtenir du vert. Un banc périmé est signalé à son propriétaire, jamais corrigé ici.

## 4. Pièges
- **Le squash des assembleuses.** G1, G2, G3 (et G6 au 42) sont dans les candidats par leur CONTENU, sans que mes commits en soient ancêtres. En fusionnant une de mes branches dans un candidat qui les porte déjà, git annonce un conflit sur `public/sw.js`, `public/_headers`, `vite.config.js` alors que le contenu est le même. Règle donnée à ASM-41-42 : **prendre ma version** pour ces trois fichiers (elle est la seule à porter aussi G6). Vérifié à 17:19Z : entre ma tête t42 et le candidat 42, ces fichiers ne diffèrent QUE par la ligne H8 de DIAG dans `vite.config.js` — donc rien n'a été perdu.
- **Le `waitUntil` d'`activate`** : voir G6. Ne jamais y mettre le repli ni le vorrat, sinon les fetch de la page attendent et une mise à jour « déconnecte » la personne qui travaille.
- **L'empreinte CSP** : toute modification de `public/boot-wache.js` fait ÉCHOUER le build tant que le nouveau sha256 n'est pas dans le `script-src` de `public/_headers` (et l'ancien retiré). C'est voulu. L'empreinte en place au gel est juste.
- **Les bancs navigateur** : `src/__tests__/parcours-015-1111/*` refusent tout lancement hors `lanceur-sur.sh` (avec `NODE_USE_ENV_PROXY=1` et sans variables backend). Ce script est absent du dépôt : ces bancs ne sont pas jouables ici, ils ne comptent pas comme rouges. Même famille : `profils-1111/verw-c-sondes.rouge.test.js`, qui exige un `dist` construit avant vitest.
- **`docs/schalter/ETAT-CIBLE.json`** : tout le monde ajoute sa ligne au même endroit (l.1372). Conflit mécanique à chaque fusion ; l'assembleuse le recompose au niveau JSON (règle donnée).
- La fenêtre voisine DIAG a posé sa branche sur ma tête d'AVANT le gel (cf9cce649b) : nos histoires ont divergé quand j'ai fusionné. Elle devra fusionner le gel à son tour.

## 5. Ce que j'attends, et de qui
- **Du coordinateur** : RIEN. L'annonce du gel final est venue (fe28c08b14) et le geste est fait : fusionné, passe rejouée 39/39, build vert, poussé. Le couloir n'a plus aucun travail en attente.
- **De CTRL** : la suite de la passe des doublons à la prochaine vague de branches, si elle reste dans ce couloir ; et le routage des 4 rouges d'entretien que j'avais rendus (registre des droits, 2 empreintes T36, document de couverture) — déjà portés par d'autres fenêtres, 1 des 5 (t36 e2) a été fermé par M5.
- **Des assembleuses** : appliquer la règle du point 4 sur mes 3 fichiers.
- **De personne d'autre** : sur les 74 branches du jour, aucune autre fenêtre n'écrit `public/sw.js`, `public/_headers` ni `vite.config.js` (hors l'intégration en squash et la ligne H8).

## 6. Passe du couloir (la commande à rejouer après chaque fusion)
Un seul vitest à la fois :
`npx vitest run src/__tests__/t42-g6 src/__tests__/faul-hors-ligne src/__tests__/off-l-04-inline src/__tests__/profils-1111/off-f-01-rechtsseite-ueberschreibt-schale.rouge.test.js src/__tests__/zero-pr-off-f-01 src/__tests__/profils-1111/off-f-04-neue-schale-ohne-ihre-dateien.rouge.test.js src/__tests__/zero-pr-off-f-04 --reporter=dot`
Attendu : 7 fichiers, 39/39 verts. Puis `npx vite build` : vert, `dist/index.html` sans renvoi à `/boot-wache.js`, `dist/sw.js` avec `vorratRepliPlanen`.
Dernier état mesuré sur ma tête t42 (@286c97045d, sur le gel final) : 39/39 verts, build vert — 17:25Z.

---

## FINAL 18:05Z — gel de la fenêtre (ordre M4 18:03Z, « GEL HORS-LIGNE »)

**Tout est poussé.** Vérifié sha par sha juste avant d'écrire cette section : local = origin pour les 3 branches, arbre de travail propre, aucune branche locale oubliée, aucun stash, aucun force-push, aucune PR.

### Branches, telles qu'elles sont sur origin
| branche | tête | contenu |
|---|---|---|
| `m4/t40-horsligne-1114` | @a2c34dfba4 | G1 + G2 + G3, sur le gel 39 final fe28c08b14 |
| `m4/t41-horsligne-1114` | @a2c34dfba4 | aucun item au 41 ; branche volontairement vide, pour la cascade |
| `m4/t42-horsligne-1114` | @286c97045d | G6 (n-1), sur le gel 39 final, via la t41 |

### Rien en cours
Aucun point d'arrêt : les 4 items du couloir (G1, G2, G3, G6) sont écrits, éprouvés rouge puis vert, rendus, et intégrés aux candidats d'assemblage (vérifié par contenu, l'intégration étant en squash). Dernière mesure sur la tête t42 : passe du couloir 7 fichiers / 39 essais verts, `vite build` vert, `dist/index.html` sans renvoi à `/boot-wache.js`, `dist/sw.js` avec le repli n-1. Aucun travail commencé et non fini, aucun fichier en attente d'écriture.

### Messages non traités
Aucun. Toutes les demandes reçues ont été traitées et rendues : les 4 items, ma part du quart 3A de la ferme de bancs (1801 fichiers, 11 rouges classés et routés), les 2 passes de doublons, la fiche de reprise, l'historique nettoyé, et l'outil `outils/m4/doublons-branches.py`. Dernier échange : la remarque sur les noms de modèles dans un fichier de suivi, tranchée PERMIS par M4 (DECISIONS @e95082db0) — rien à corriger.

### Ce qui reste attendu, et de qui
1. **ASM-41-42** — en fusionnant ma branche t42 dans un candidat qui porte déjà mon travail en squash, git annoncera un conflit sur `public/sw.js`, `public/_headers` et `vite.config.js` alors que le contenu est le même : **prendre ma version** (seule à porter G6) et **garder la ligne H8** de DIAG dans `vite.config.js`. Règle confirmée par M4 et par CTRL.
2. **DIAG** — il lui manque seulement la fusion du gel final. Vérifié depuis notre base commune : il n'a changé ni `public/sw.js` ni `public/_headers`, et seulement sa ligne H8 dans `vite.config.js`. Aucun conflit entre nos deux couloirs.
3. **Contrôles à l'écran** des 4 items : les gestes exacts sont au § 1, un par item. Ils n'ont pas été faits ici (une fenêtre n'ouvre ni le staging ni la prod).
4. **De moi** : plus rien. Le couloir est vide de travail.
