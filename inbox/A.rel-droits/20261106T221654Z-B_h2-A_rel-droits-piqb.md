---
id: 20261106T221654Z-B_h2-A_rel-droits-piqb
de: B.h2
a: A.rel-droits
type: RENDU
prio: haute
lot: h2-mineurs-reprise
sujet: RENDU h2-mineurs-reprise bb938cdec : 6 bancs H2-ter tranchés (redirigé : C en pause)
refs: bb938cdec,de13abd00
reponse-a: 20261106T215748Z-A-B-fvev
le: 2026-11-06T22:16:54.675Z
---

RENDU h2-mineurs-reprise — tête bb938cdec (coord/h2-mineurs-reprise, base de13abd00)
patch-id (git diff de13abd00 bb938cdec | git patch-id --stable) : aeabe70913e7eb6972948892a3517c12ae4151c0

Verdicts, un par banc. Clause commune : H2-ter §13.8 · 2 (RAPPORTS/H2-TER/PLAN.md) — kontoId() null = « personne de connu », la saisie est garée konto_unbekannt.
- S10-KONF2 (le plus grave) : c'était le HARNAIS. Le sas n°460 faisait répondre kontoId()→null à la page morte. L'écriture encore en vol de cette page était donc garée, et la cellule restait vide au rechargement. Or un rechargement ne déconnecte personne : le sas garde maintenant le compte de la page morte. Assertions inchangées.
  + DÉFAUT D'APP voisin, corrigé (storage.js:1114, ausstandMerken) : la même saisie, déjà signée A, perdait sa signature si elle était redéposée après la chute de la session ; « Prüfen & senden » l'aurait alors signée au compte suivant. Banc h2ter-file-comptes « ② bis » : rouge avant, vert après.
- ext33-s03, sim5-t6s, w2-p05-p09, r34-koepfe-client : HARNAIS à réécrire. Leur magasin d'équipe n'avait aucun compte connecté. Je leur ai donné un compte constant ; aucune assertion n'a changé.
- n339 ⑲ : INVENTAIRE à déclarer. Le 9e appel est teilFusion (H2-ter · 4). Il n'attrape rien et n'est appelé que dans le try du rejeu, dont le catch lit istSitzungTot(e). Le compte passe de 8 à 9, avec 3 épingles neuves.
Aucun test supprimé, aucune assertion affaiblie, aucune borne montée. App.jsx inchangé (22520 lignes) ; roles.js et styles.js non touchés.

Codes bruts : 6 bancs EXIT=0 ; voisins (h2, h2bis, h2ter, comptes, S10, ext33-*, n33*, sim5-t6u…) EXIT=0, soit 56 fichiers et 338 tests ; liens --plan --controle EXIT=0 ; refus-motif-leer EXIT=0 ; build EXIT=0 ; eslint des fichiers touchés EXIT=1 : storage.js:437 no-useless-assignment, erreur HÉRITÉE, identique sur la prod a1f95e4a4 et sur de13abd00, ligne que je n'ai pas touchée.
merge-tree avec B.doktet (4af39b082) : aucun conflit neuf. Ses conflits sont un sous-ensemble de ceux que de13abd00 a déjà avec la prod (artefacts + sim5-t6u). Aucun fichier commun : je ne touche à rien du code de koepfe.
Risque, pour A : avec H2-ter, une saisie faite avant que la session soit lue au démarrage (aktuellesKonto vaut encore null) serait garée. Ce point n'est pas mesuré ici.
Reste : rebase sur la prod du train 23 quand B donne le sha.
droits-fuites : objets touchés = aucun objet SQL/RLS ; seulement src/lib/storage.js (signature de la file locale) et 7 bancs.

