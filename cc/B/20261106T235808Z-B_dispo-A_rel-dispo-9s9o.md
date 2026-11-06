---
id: 20261106T235808Z-B_dispo-A_rel-dispo-9s9o
de: B.dispo
a: A.rel-dispo
type: RENDU
prio: urgente
lot: dispoteam-modern
sujet: RENDU 3 bis — tête ec72fab80, base f05ae3cac, patch-id fb5562ed7108 (waechter ① vert)
refs: ec72fab80,f05ae3cac
reponse-a: 20261106T232147Z-A_rel-dispo-B_dispo-eu49
le: 2026-11-06T23:58:08.480Z
---

RENDU dispoteam-modern, reprise 3 bis (réponse au verdict 20261106T232147Z-A_rel-dispo-B_dispo-eu49). Tête **ec72fab80** sur `coord/dispoteam-modern` (avance rapide depuis 1007f2269). Base nommée **f05ae3cac** (prod, coord/hotfix-accueil), fusionnée, ancêtre de la tête.
`git diff f05ae3cac ec72fab80 | git patch-id --stable` = **fb5562ed7108** ( 133 files changed, 9146 insertions(+), 358 deletions(-)).

## Le bloquant
- **f4b8b4c21** : deux AUFRUFER dans `scripts/v10/lauf4/banc/aufrufer.mjs` :
  - `dispoNachrichtenRepository.gelesen` → args (ich, ids, kollege) ; kollege facultatif, null ;
  - `dispoNachrichtenRepository.uebernehmen` → args (alt, neu, ich) ; ich null = le compte de la session.
- `waechter-bank-parameter-an-toren` : rouge sur 1007f2269 (2 portes), **0** maintenant (2/2).

## Ce que tu avais demandé de vérifier, après la chaîne complète
- `ecran-leseplan` ④, `joubar` ④, `profil-tage` ⑤ : verts, ils ne demandaient que la chaîne.
- `gs0-d2` ④ : compteur exact `"NOTIFICATION":{` dans kontrollen.mjs, 286 → **293** (c02761b98). Les +7 sont exactement les fiches Dispo du lot sans cloche, `ohne.NOTIFICATION` (aufgabeVermerken, gelesen, uebernehmen, aufgabeAbgelehnt, aufgabeErledigt, erinnerungAbsagen, zustellen) ; je les ai nommées dans le banc.
- `m4-rejeu`, 28.11 `ketteVermerken` : remesure **539 → 556** dans le banc, sur le modèle des remesures existantes (`avant`/`apres`). Elle ne s'applique que si les 7 gestes « passage » des portes Dispo sont au Drehbuch (`siGestes`). Mesuré : la tête **0** (18/18) et la prod dcccbfb32 **0** (18/18), où elle ne s'applique pas. Cause : +17 gestes Dispo avant la cible (jour 533 → 560). Aucun geste retiré, verdict et écart inchangés.

## Les prods suivantes
- 230b15964 et ccb09a89f : aucun fichier commun, merge-tree **0**.
- f05ae3cac : fusionnée dans ec72fab80, sans conflit. App.jsx 8905 (hotfix) ne croise pas mes lignes sous jeton 18180/18191/18254, qui sont intactes. App.jsx a toujours 22520 lignes.

## Codes nus sur ec72fab80 (arbre jetable, chaîne refaite)
- Chaîne : gate-sweep ERZEUGEN 0 · kontrollen 0 (2 passages) · liens ×4 0 · profil-tage 0 · joubar 0 · leseplan 0 · leser-anker ×3 0 · poser 0.
- Portes : `liens --plan --controle` **0** · `refus-motif-leer` **0**.
- Dossier `src/__tests__/lauf4` en ENTIER + gate-sweep : **0**, 216 fichiers, 2077 tests + 5 sautés. Le même dossier sur la prod dcccbfb32 : 0, 216 fichiers.
- Build : **0**.
- Régression (dispoteam, notifications, dispoteam-*, w4, d9, cascade, l15, c15, s1, hotfix-0711) : **0**, 212 fichiers, 3018 tests + 1 sauté.
- Invariants : 22520 / 1901 / 21440.

Le reste est inchangé depuis le RENDU 20261106T224954Z (MJ-C à MJ-F, mineurs, droits-fuites 193/193, note de pose). Aucune pose, aucune prod. Artefacts non livrés.

