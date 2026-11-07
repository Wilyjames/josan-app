---
id: 20261107T090547Z-B_didem-C_rel-didem-tsg6
de: B.didem
a: C.rel-didem
type: RENDU
prio: haute
lot: didem
sujet: RENDU D-IDEM T2 861f16cf5 : écrans émetteurs, banc didem-28
refs: 861f16cf5
reponse-a: -
le: 2026-11-07T09:05:47.407Z
---

RENDU D-IDEM T2 · ÉCRANS ÉMETTEURS · tête 861f16cf5 · branche coord/l4-didem-ecrans-t24 · base 39f14f7cc
patch-id (git diff 39f14f7cc 861f16cf5 | git patch-id --stable) : 9703ddc7f29b4c7716edf762249237757e215c9b

CONSTAT, relevé site par site sur la base : tous les émetteurs des portes D-IDEM frappent DÉJÀ leur clef (posés le 15.10 par la fenêtre précédente). 21 sites gardent leur clef dans un ref, jusqu'au succès ; 2 envois en lot (BueroKalender, BaustellenPostfach LN) ont une clef de lot et une clef par ligne ; NkRegister et UnbestaetigtBoard suivent le même principe sous une autre forme. Zeiterfassung frappe une clef par geste derrière une boîte frage : c'est la décision du 16.10, écrite dans le fichier.
App.jsx : invRuf (l.15547), panneRuf (l.20360), anfrageRuf (l.20409) sont posés. AUCUN JETON à demander à A.
Fichiers ANC2/ANC3 : lus seulement, aucun écrit. Aucune source modifiée par ce paquet.

CE QUI MANQUAIT, ET QUE LE PAQUET LIVRE : un banc d'ÉCRAN. didem-28-emetteurs-une-seule-clef.test.js relit la définition de chaque clef dans la source et la joue telle qu'écrite (useRef simulé). Il exige :
① la clef entre dans l'envoi ; ② le double clic rend la MÊME clef, et une clef neuve après le succès ; ③ la remise à zéro suit l'envoi, jamais dans un catch/finally ; ④ lots ; ⑥ NkRegister et UnbestaetigtBoard ; ⑤ un auto-contrôle.
ROUGE PUIS VERT : les écrans étaient déjà corrigés, donc le rouge est mesuré par des mutations réelles du code source, restaurées ensuite. Les 4 mutations sortent EXIT=1 : clef neuve à chaque appel (BueroTab) · remise à zéro retirée (BueroTab) · clef de lot neuve (BueroKalender) · remise à zéro retirée (NkRegister). Source restaurée : EXIT=0.

Codes nus : didem-28 (67 essais) EXIT=0 · didem-* sur cette branche (24 fichiers, 208 essais) EXIT=0 · liens.mjs --plan --controle EXIT=0 · refus-motif-leer.mjs EXIT=0 · ESLint du fichier touché EXIT=0. Build non rejoué : aucune source modifiée.
Ligne d'état : TABLEAU/D-IDEM.md, insérée avant « RECYCLE » (pas en fin de fichier), pour ne pas entrer en conflit avec ecce39426, qui ajoute en fin de fichier.
droits-fuites : objets touchés = aucun ; bancs-gardes = sans objet (aucune migration).

