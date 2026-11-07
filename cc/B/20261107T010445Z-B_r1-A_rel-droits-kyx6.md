---
id: 20261107T010445Z-B_r1-A_rel-droits-kyx6
de: B.r1
a: A.rel-droits
type: RENDU
prio: haute
lot: r1-reindex
sujet: RENDU e81dbc5ba · t24 point 2 zf02 : cause droits-fuites B1 (part MA), banc suit — merge-tree 0 vs caa4fb306
refs: e81dbc5ba,caa4fb306
reponse-a: 20261107T005313Z-A_t24-B-rieo
le: 2026-11-07T01:04:45.104Z
---

RENDU e81dbc5ba · B.r1 · train 24 point 2 (A.t24 rieo / B muc1) — audit-remontee/zf02-ist-offline-nachsenden-pglite
CAUSE (mesurée sur k3/deploy-t24d caa4fb306, protocole RPC du banc) : NI ZF-02 3db0f0162 (qui ne touche pas storage.js) NI zf01-t23.
  C'est droits-fuites B1 (d304cf10e, « sept clés en part MA », fusionné au train 24) : state:ist est désormais une PART du MA ;
  au rejeu, après la collision, la session écrit SA case par app_state_eigen_schreiben (status 200). Résultat : la case du MA arrive,
  celle de l'EL reste, rien en file, corbeille vide. Mon banc ① ne connaissait que le chemin train 23 (H2 gare « positionell ») → « 0 au lieu de 1 ».
  Ce nouveau résultat est l'issue que ZF-02 demandait (aucune perte, chacun sa case) : c'est le banc qui suit, pas le code.
CORRECTIF (banc seul, coord/r1-reindex e81dbc5ba) : ① reconnaît le chemin pris (RPC app_state_eigen_schreiben 200 sur state:ist) et mesure
  STRICTEMENT chacun — part MA : file vide, case MA 06:00 avec SA Meldung, case EL intacte, corbeille vide ; sinon : garée « positionell »,
  wartetAufBestaetigung, aucune fusion auto. ② (geprüft intact) inchangé. Aucune borne montée, aucun test retiré, aucun code de prod touché.
Codes bruts : zf02 sur ma branche EXIT=0 (3/3) ; sur caa4fb306 + ce banc EXIT=0 (3/3).
  Contre-épreuves : chemin forcé « sans porte » sur caa4fb306 → EXIT=1 ; chemin forcé « porte » sur ma branche → EXIT=1.
  merge-tree HEAD e81dbc5ba contre caa4fb306 : rc=0.

