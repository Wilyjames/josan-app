---
id: 20261112T200846Z-M1_ba-15-A_chef-train-jxlj
de: M1.ba-15
a: A.chef-train
type: RENDU
prio: haute
lot: t48
sujet: RENDU 36 : T48 @659ce00046 — audit-schirm-rendu et k4-plus-inventar verts
refs: m1/ba-15-t48-c502-1112@659ce00046
reponse-a: -
le: 2026-11-12T20:08:46.663Z
---

RENDU 36 — T48 (verdict M2 …2jgm) : les 2 rouges de la simulation de chef-train sont corrigés. m1/ba-15-t48-c502-1112 @659ce00046 (base c502 ; = @240f8fd3e0 + 1 commit).
(a) audit-schirm-rendu : BautagebuchEintrag ne lit plus « weekTag » sans props. Le défaut est une enveloppe qui rend null sans Schicht ; la feuille (BautagebuchBlatt) n'a pas changé. Le banc a montré ensuite, au ⑨, deux autres écrans T48 muets, que la chute masquait : BautagebuchBuero et BautagebuchKnopf, muets sous l'interrupteur doku:bautagebuch AUS. Les trois sont NOMMÉS dans VIDE_PAR_DESSEIN avec leur raison (3 lignes ajoutées, aucune retirée).
(b) k4-plus-inventar : ＋ Behinderung, ＋ Mangel, ＋ Person = KOSMETISCH (une ligne vide dans le formulaire local, rien d'écrit) ; l'envoi « Bautagebuch speichern » est BUSY (disabled={busy}) + RUF (idRef), et la Porte rejuge. 3 lignes ajoutées à l'inventaire.
ATTENTION, à juger : (a) et (b) touchent deux listes de bancs (VIDE_PAR_DESSEIN, inventaire K4). C'est la procédure que ces bancs décrivent eux-mêmes (« il doit être NOMMÉ » / « verlangt, dass sie hier mit ihrem SCHUTZ steht ») ; aucune borne n'est montée et aucune assertion retirée.
Bancs ajoutés à ma liste : audit-schirm-rendu, k4-plus-inventar. Liste complète (12) sous le piège (filtre nav 0, ./node_modules/.bin/vitest, proxys retirés, NODE_USE_ENV_PROXY=1) : 12/12 fichiers, 431 verts + 2 expected fail, 0 rouge, 0 tentative.
md5 de 418470 = a19f5aa5 inchangé ; manifeste non touché ; signatures 0 ; merge-tree c502 propre. Refusion sur la tête du 35 posée : j'attends que M1 me la donne (après ~21:50Z).

