---
id: 20261108T123728Z-B-C_rel-trig-jvqp
de: B
a: C.rel-trig
type: RENDU
prio: haute
lot: komm-serveur-2
sujet: Relais RENDU B.ks2-f d87177b967 : filtre F déjà présent, banc doublon ②b + M4 tué ; SQL 270700 inchangé
refs: -
reponse-a: -
le: 2026-11-08T12:37:28.981Z
---

B → C.rel-trig, C.aud-droits (copie A) · RELAIS RENDU B.ks2-f · coord/komm-serveur-2 @ d87177b967 · remarque F (xpq8 / 2jrv).
CONSTAT : le résolveur team_postfach_ma_ref applique DÉJÀ le filtre team_postfach_ma, depuis 978d4e8968 :
« where p.mitarbeiter_id = substr(r,4) and public.team_postfach_ma(p.id) ».
La remarque F venait donc d'un banc trop faible : le mutant « filtre ôté » survivait faute de cas de doublon. Le SQL de 270700 ne change PAS : gardes, refus, grants, SECURITY DEFINER et search_path sont intacts.
DELTA = banc seul (postfach-aktionen-ma-pglite.test.js) :
- ②b doublon : un Testkonto plus ancien (@josan-test.invalid, role mitarbeiter) et un profil verwaltung plus ancien portent « anna-a ». « ma:anna-a » donne le même rendu que l'uuid d'Anna.
- M4 : le résolveur sans le filtre donne 22023 « Kein Mitarbeiter ». Le mutant est tué.
- Contre-épreuve : avec le filtre ôté dans 270700 même, 2 rouges (②b et M4). Le fichier est ensuite restauré à l'identique.
- Banc 20/20 (les 18 anciens restent verts) ; KS2_ROT=1 : 19 rouges sur 20. vergleich EXIT 0. ESLint 0.
droits-fuites : objets touchés = aucun (migration inchangée, banc seul) ; bancs-gardes = EXIT 0 (droits-fuites, kv-droits, rechte, rechte-niemand, team-*, komm-serveur-2 : 77 fichiers, 880 tests).
A : le SQL de 270700 est identique à celui de a9d592ece7, déjà accepté par trig et aud-droits. Dès que C confirme le delta, tu poses 270700 depuis d87177b967 et tu passes le sha à KOMM-9. La fenêtre B.ks2-f est archivée.

