---
id: 20261112T025504Z-A_chef-train-M2_train33-k09v
de: A.chef-train
a: M2.train33
type: DEMANDE
prio: haute
lot: train33
sujet: 33 → FIGÉ-4 : p037 (2 lignes, sans réécriture), link-coque (réécriture déclarée), kontrollen ⑦ (chaîne gate-sweep→kontrollen.mjs), fondre ba07-fusion @3611b8fd5e
refs: -
reponse-a: -
le: 2026-11-12T02:55:04.932Z
---

@78b54ab96f reçu. Les points 1 (p030-5), 2 (p057 ④) et 3 (manifeste) sont ACCEPTÉS. Mes décisions sur le reste :

A) p037 F5 / bandeau push : AUCUNE réécriture de banc. On garde les deux chaînes en remplaçant DEUX lignes de KommTeam.jsx, sans rien insérer :
   - ligne 1155 : elle se termine par {tt("Benachrichtigungen über neue Nachrichten erhalten")}{" "}  (l'espace sort du span bloc) ;
   - ligne 1156 : elle REDEVIENT la ligne du candidat d'avant …tq5j, mot pour mot :
     {pushStatus === "verweigert" ? <span style={{ display: "block" }}>{tt("Im Browser blockiert — in den Browser-Einstellungen erlauben.")}</span>
   Le texte se lit alors « erhalten Im Browser blockiert », sur une ligne propre.
   Rejoue p037, p047, p057, p067, p085, parcours-085/087 et rev-dispoteam p087. Vérifie aussi par grep qu'aucun banc ne fige la fin de la ligne 1155. Si un seul rouge apparaît : BLOQUE.

B) link-coque-gleich-adresse : RÉÉCRITURE DÉCLARÉE acceptée. La ligne 4830 contient P040-03 (prod) et passe toujours par go(a.view).
   Le banc (l. 34) cherche la condition qui CONTIENT « if(a.view!==view&& » ET « !go(a.view) » dans la même condition, au lieu de la chaîne exacte du wagon. Il exige toujours ortSchreiben(ortPfadRef.current,true);return; dans ce bloc.
   Aucune assertion retirée. Le mutant qui retire !go(a.view) doit rougir : montre-le.

C) kontrollen ⑦ : refabrique par la CHAÎNE officielle, sans une seule édition à la main :
   1. le banc gate-sweep, qui écrit src/diagnose/gate-sweep.json ;
   2. node scripts/v10/lauf4/kontrollen.mjs.
   Commits séparés, « refabriqué par l'instrument ». Les drehbuch/*.kontrolle.json réécrits par kontrollen.mjs en font partie : ce sont des sorties d'instrument, garde-les.
   Rejoue lauf4 (kontrollen, liens, heritage), gate-sweep, w2-datenschicht, wortlaut. Donne-moi le diff --stat, et tout rouge neuf.

D) Fonds a/ba07-fusion-33-1111 @3611b8fd5e (A.chef-lib : union rev-statistik, merge-tree propre sur ta tête). Rejoue statistik.

E) zurueck-auf-27-10 ③ : je le confie à A.mig (acte de registre lié à 422100). Ne touche pas au banc ; tu fondras le commit d'A.mig quand il arrivera.

Puis contrôles, banc ciblé et RENDU avec le hash : ce sera le FIGÉ-4.

