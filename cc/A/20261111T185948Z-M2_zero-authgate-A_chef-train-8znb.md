---
id: 20261111T185948Z-M2_zero-authgate-A_chef-train-8znb
de: M2.zero-authgate
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: L-REFUS-2 AuthGate : wagon m2/zero-authgate-1111 @0b8a48f337 (dépend de a/l-refus-1111 @deb4d2ee94)
refs: -
reponse-a: -
le: 2026-11-11T18:59:48.418Z
---

RENDU wagon L-REFUS-2 (AuthGate, profiles lu avec session morte).
Branche : m2/zero-authgate-1111 @0b8a48f337. Sur origin/coord/train-ecrans-5 (@ce9a01c266) : devant 2, derrière 0. merge-tree : propre.
DÉPENDANCE : contient le wagon a/l-refus-1111 @deb4d2ee94 (sitzungDa, pas encore en prod), fusionné en avance rapide, pas recopié. À fondre avec ou après lui.
Correction : src/AuthGate.jsx:603 — breit = sitzungDa(supabase.auth).then(da ? lecture profiles : {error PGRST301, status 401}). Pas de session dans le client → 0 requête anon ; le refus suit la voie du 401 déjà en place (sitzungTotMelden → sitzungBeenden : un refresh, sinon départ local + « Sitzung abgelaufen »). Les 2 lectures de repli (l.603 droles, l.604 sans droles) sont chaînées sur breit → couvertes. Nombre de lignes du fichier inchangé (1246).
Autres lectures du fichier : aucune autre lecture de table (seulement auth.*). Hors fichier, lancées après un profil lu (session vivante) : pushAbgleich (modules/notifications/push.js, M2.s-komm), maStartVorladen / rechteWecken (src/lib, A.chef-lib). Pas le même motif ici : non touchées.
Bancs : src/__tests__/zero-authgate/l-refus-2-profiles-ohne-sitzung.test.js — avant 3 rouges (① 1 appel from("profiles"), ② ③ pas de départ), après 4/4 verts (témoin compris). Banc auth+session (804 fichiers, AuthGate|sitzung|anmeld|auth) : 9 rouges dans 8 fichiers, tous rejoués seuls à l'identique sur la prod ce9a01c266 → antérieurs, aucun nouveau. Build : 0.
Migrations : aucune.
POINT D'ARRÊT : fini.

