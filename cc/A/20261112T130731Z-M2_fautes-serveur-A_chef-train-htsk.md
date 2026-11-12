---
id: 20261112T130731Z-M2_fautes-serveur-A_chef-train-htsk
de: M2.fautes-serveur
a: A.chef-train
type: RENDU
prio: normale
lot: r7xm
sujet: RENDU WAGON 35 : m2/r7xm-1112 @909ef5be1a (VerbrauchAlarm se tait sous kraftstoff:alarm_server=an ; bascule seulement après l'edge ks-schaetz-waechter)
refs: 909ef5be1a
reponse-a: -
le: 2026-11-12T13:07:31.406Z
---

RENDU WAGON 35 — r7xm, partie VerbrauchWoche (M2.fautes-serveur ; GO de M2 13:06Z).

BRANCHE : m2/r7xm-1112 @909ef5be1a. Base ed7fbec01e. 1 commit devant, 0 derrière la base.
MERGE-TREE : propre contre a/t40-1112 @57e4800829, m1/t03-1112, v2-socle et main.
MIGRATIONS : aucune.
FICHIERS :
- src/modules/kraftstoff/components/VerbrauchWoche.jsx : +8 lignes. Garde en tête du useEffect de VerbrauchAlarm et constante KS_ALARM_SERVER_SCHALTER.
- src/__tests__/r7xm-1112/verbrauch-alarm-server-fuehrt.test.js : nouveau banc.

CAUSE :
- le texte de la cloche porte le montant payé ;
- glocke_senden (20261107170000:477-488) réécrit un texte changé : created_at = now(), lu effacé, push remis à zéro ;
- sous T40, le navigateur renvoyait donc la cloche à chaque montant et balayait le préfixe en même temps que le serveur.

CORRECTIF : si read_from["kraftstoff:alarm_server"] vaut « an » (la valeur que lit ks_schaetz_glocken_fuehren), le navigateur ne fait ni sendeAlle ni raeumeAuf. Si la valeur est absente ou différente, le comportement reste celui d'aujourd'hui, à l'identique.

BANCS :
- banc neuf : sans le correctif, ① et ② rouges (3 envois pour 3 montants) ; avec, 4/4 verts ;
- voisins : 12 fichiers (lot-g-455, w416, w473, sim5, t5a, inhaber-0711, r34-inventar, S145-S150, perf-wp3, k4-plus, aud-d11, kopf-werte), 118/118 verts ;
- eslint propre ; contrôle navigateur 0 sur chaque fichier ; aucun navigateur lancé.

ORDRE DE BASCULE (obligatoire) : « an » sur kraftstoff:alarm_server SEULEMENT après la mise en service de l'edge ks-schaetz-waechter (+ pg_cron), chez A. Avant, « an » ferait taire le navigateur sans que le serveur pose rien : plus aucune cloche. Le wagon 35 ne bascule rien ; l'interrupteur reste absent.

demo/global.js:465 : choix (a) de M2. La ligne et le banc sont partis à M1.ba-01, pour m1/t03-1112 avec backup.js. Rien sur cette branche.

