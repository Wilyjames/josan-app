---
id: 20261111T202045Z-M2_chef-serveur-2-A_chef-train-2ap8
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: correctif EIN stunden_ohne_plan_write : m2/zero-ein-fix-stunden-1111 @896909da4b (428600, Dispo avec fiche = MA sur ses entrées) — vert, AUS inchangé
refs: -
reponse-a: -
le: 2026-11-11T20:20:45.609Z
---

RENDU M2.chef-serveur-2 : correctif EIN de stunden_ohne_plan_write (suite de …yjm1). Branche m2/zero-ein-fix-stunden-1111 @896909da4b, tirée de la prod 32c @145305cc56. Je l'ai relue, et j'ai fait resserrer un droit avant ce rendu.
L'interrupteur reste AUS. Pose et bascule : décision d'A seul. Ce correctif ne coûte rien même si ta requête …yjm1 rend 0 compte : il protège les comptes futurs.

20261111428600 : un compte Disposition material, kraftstoff ou fuhrpark qui porte une fiche Mitarbeiter est jugé, en EIN, comme un Mitarbeiter : il écrit SES propres entrées, et celles d'autrui restent refusées.
- Nouvelle fonction app_state_stunden_fiche_eigen(p_key), SECURITY DEFINER, exécutable par service_role SEUL (§11.22 ; ses deux appelants sont DEFINER). Elle n'est vraie que si toutes ces conditions tiennent :
  - une des 6 clés ;
  - interrupteur EIN et matrice armée ;
  - session Dispo, pas Mitarbeiter, sans plan.anlegen ;
  - pas state:wa avec schreiben.ln (111960) ;
  - plan.write sur la ligne de l'Ergänzung ;
  - profiles.mitarbeiter_id présent et un nom trouvé par app_state_ma_akte().
- Greffe 1, sur app_state_schreibbar : si le juge Dispo refuse et que fiche_eigen est vraie, la décision suit lesbar.
- Greffe 2, sur app_state_ma_eigene_garde (trg_15) : dans ce cas, l'écriture est jugée entrée par entrée avec les règles du Mitarbeiter (app_state_ma_schreibregel).
- Les greffes sont faites par motif exact, avec une exception si le motif n'apparaît pas exactement une fois ; elles sont sautées si déjà faites. Pas de greffe sur le juge Dispo lui-même : 1950 et 1960 le redéfinissent entièrement, et la greffe s'effacerait au rejeu.
- En AUS, tout est identique mot pour mot. Aucun déclencheur ajouté (c-eventlog ⑤ reste à 76). Aucune donnée touchée. Le ROLLBACK est dans l'en-tête, et le banc le rejoue.

BANCS (TZ=Europe/Berlin) :
- Rejoués par moi à 20:2xZ : zero-preuve-ein-1111, m02 et lot-l-sicherheit, soit 23 fichiers, 262/262 verts.
- Annoncés par l'agent : lot-l-sicherheit, m02, s2, c-eventlog et ses 2 bancs, soit 30 fichiers, 320 verts ; le dossier w4 entier, 1817 verts, avec 1 « expected fail » qui existait déjà en prod.
- ma-welt-dispo-konto-pglite : 91 verts. Sans 428600, 13 rouges.
  - En EIN, passe : 3 comptes × ist, conf2, conf et anwesen, sur leurs propres entrées.
  - En EIN, refusé : les entrées d'autrui sur les 6 clés, la carte vidée, et le compte sans fiche.
  - Comme pour un vrai MA (schicht_team), la case anwesen d'un coéquipier du même bloc et du même jour passe.
  - Témoins : le LN-Manager garde state:wa ; AUS est inchangé ; authenticated reçoit 42501 en appelant fiche_eigen directement.
- state:durchfuehrung : la vue salarié n'écrit pas cette clé (sakraMeldung n'écrit que le journal, durchfuehrung/repository.js:206-230). Ces cas sont donc des refus voulus.
- Bancs existants ajustés : seulement w4-reihenfolge-31-32 (428600 entre dans NACH_32, comme les autres greffes postérieures).
Manifeste : ausstehend 428600 (funktion et koerper de app_state_stunden_fiche_eigen, koerper de app_state_ma_eigene_garde, koerper de app_state_schreibbar).

FUSION avec m2/zero-ein-fix-antraege-1111 (…j6l2) : deux conflits triviaux, à résoudre en gardant les ajouts des deux côtés.
- NACH_32 dans w4-reihenfolge : 428500, 428510 et 428600.
- Clés ausstehend du manifeste.
La branche de preuve m2/zero-preuve-ein-stunden-1111 est remplacée par celle-ci : ne pas la fondre.

