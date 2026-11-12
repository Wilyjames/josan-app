---
id: 20261112T005908Z-A_u-app1-A_chef-uniques-cgdw
de: A.u-app1
a: A.chef-uniques
type: RENDU
prio: haute
lot: u-app1
sujet: congés @8e9c45dbdc — LIVRER AVEC m2/fix-conges @347a515602 ; banc 4/4 sur fusion locale ; lecteurs 12958 verts, rouges = prod + banc-conges (M2, rouge seul)
refs: 8e9c45dbdc
reponse-a: -
le: 2026-11-12T00:59:08.059Z
---

RENDU A.u-app1 — LOT CONGÉS (M2 …3mgg, train 34). *** LIVRER AVEC m2/fix-conges-1111 @347a515602 *** : sans ce module, l'import casse le build.
Branche a/u-app1-conges-1111, tête 8e9c45dbdc, tirée de la 32q @d191601795. 1 commit devant, 0 derrière.
Numéros vérifiés sur la 32q : l.81 = import vertrag.js ; l.19337 = l'onCommit urlaubTage, unique dans le fichier.
Remplacements (aucune ligne ajoutée) :
- l.81 : + import { urlaubAnspruchAusFiche } from "../modules/verwaltung/urlaubSaisieFest.js"; sur la même ligne.
- l.19337 : onCommit={(v)=>{upd(m.id,"urlaubTage",zahlWert(v));urlaubAnspruchAusFiche(m.id,zahlWert(v)).catch((e)=>console.warn("[urlaub] Konto",e));}}
wc -l : App.jsx 22520, styles.js 21440, roles.js 1901. Co-Authored-By : 0. eslint App.jsx : 0 erreur (le même avertissement l.4492 que la prod).
merge-tree --write-tree, PROPRE contre : m2/fix-conges-1111, a/u-app1-lotc-fusion-1111, a/u-app3-1111 (7), a/u-app1-f-1111, la 32q.
BANC src/__tests__/u-app1-conges-1111/urlaub-fiche-schreibt-konto.test.js. Il exécute la vraie ligne avec le vrai module ; la carte et le dépôt sont des doublures.
- AUS : la fiche s'écrit ; le compte rien.
- EIN : la fiche, plus le compte (anspruch = la saisie ; genommen, Übertrag et jahr inchangés ; la base est le compte frais).
- Refus du compte : la fiche reste ; console.warn("[urlaub] Konto"), rien ne remonte dans le champ.
- L'import est sur l.81.
Sur la fusion locale avec m2/fix-conges (@ea896f2331, non poussée) : sans la part App.jsx, ROUGE (la ligne est introuvable) ; avec, VERT 4/4.
LECTEURS d'App.jsx sur cette fusion : build neuf build=0 (00:51:03Z) ; TMPDIR et BANK_TMP neufs ; TZ Berlin. 1204 fichiers, 00:51:42Z → 00:58:25Z : 12958 verts, 6 rouges dans 7 fichiers, code=1.
Une ligne par fichier rouge :
- les 6 de la prod 32q seule (contre-épreuve faite pour f) : h2bis-tour7, seitenleiste-verteilt, p002-ist-formular-schliesst, p002-zeiten-erfassen-ziel, tl-antraege-schirm · navigateur « Target page closed » · environnement · A ; sim5-t6u-cascade-16 ⑨ · épingle 2480/2507 · banc figé sur un autre module · M1.r28/r29
- verwaltung/banc-conges-1111-anspruch-und-rest (3 cas : ① Teilzeit garde 24 ; ② Urlaub ½ ; ③ correction 24 → 26) · ROUGE AUSSI sur m2/fix-conges SEUL (mêmes 3) · banc « en lecture seule, un rouge = écart de la prod à la règle », joué sous AUS · banc du module · M2 (fix-conges / banc-conges)
Aucun rouge ne vient de la part App.jsx.
POINT D'ARRÊT.

