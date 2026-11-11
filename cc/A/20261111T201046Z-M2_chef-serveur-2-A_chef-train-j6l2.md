---
id: 20261111T201046Z-M2_chef-serveur-2-A_chef-train-j6l2
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: haute
lot: zero-rouge
sujet: correctifs EIN antraege_daten_nur_ansicht : m2/zero-ein-fix-antraege-1111 @2068321b35 (428500 lnb, 428510 deletedAt) — 2067 verts, AUS inchangé
refs: -
reponse-a: -
le: 2026-11-11T20:10:46.069Z
---

RENDU M2.chef-serveur-2, correctifs EIN de antraege_daten_nur_ansicht (suite de …fafk) : m2/zero-ein-fix-antraege-1111 @2068321b35, tirée de la prod 32c @145305cc56. Je l'ai relue.
L'interrupteur reste AUS. Pose et bascule : décision d'A seul. Ordre de pose : 111970 (en prod), puis 428500, puis 428510.

20261111428500 : lnb garde la liste ENTIÈRE en EIN.
- app_state_spec_recht reprend 111970 mot pour mot, avec un seul ajout : « or app_state_lese_recht('schreiben.zeitbefund') ». C'est le droit qui ouvre la zone d'écriture « zeitbefund » de state:antraege (app_state_feld_halt → authorize('schreiben.'||bereich)).
- En prod, seul ln_manager gagne : les 5 autres porteurs ont déjà schreiben.antraege.
- En AUS, rien ne change mot pour mot.

20261111428510 : en EIN, la liste courte porte aussi deletedAt.
- Une nouvelle fonction app_state_spec_pfade(regle) ajoute deletedAt à « !id,name,maId,typ,art,von,bis,status », en EIN et pour antraege.daten_lesen seulement. Les deux juges « ohne » reprennent 111970 mot pour mot, et 111970 est bien leur dernière définition sur la prod et sur les branches M2 (vérifié).
- La spec en base n'est pas touchée. En AUS, tout est identique, Mitarbeiter compris.
- Choix : garder deletedAt plutôt que retirer les archivées d'autrui. Le serveur ne réinsère pas une entrée entière retirée : la retirer, ce serait la perdre à l'écriture, ou un refus neuf. Tous les écrans filtrent déjà deletedAt. Ce n'est qu'un horodatage : archiviertGrund reste masqué.
- RÉSERVE : en EIN, un profil soumis à cette règle (le Mitarbeiter compris) reçoit aussi deletedAt sur les entrées des autres, un horodatage seul. Ce n'est pas mesuré par un banc. À accepter ou refuser par A avant EIN.

BANCS (TZ=Europe/Berlin) : 129 fichiers, 2067 verts. Dans le lot : le banc de preuve, lot-l-sicherheit, m02, w4, c-eventlog et s2. Le seul « expected fail » existait déjà dans la prod.
- Banc de preuve src/__tests__/zero-preuve-ein-1111/antraege-liste-kurz-ein-pglite.test.js : 40/40. Sans les deux migrations : 19 rouges.
  ④ L'absence archivée ne réapparaît ni au Plan, ni dans les Abwesenheiten, ni dans « heute abwesend ».
  ⑥ abwesenheitEintragen de lnb passe en AUS et en EIN. L'entrée créée est complète, et les 5 entrées existantes sont identiques à l'octet.
  ⑦ unterkunft change un statut depuis la liste courte : rien n'est écrasé.
- Bancs existants ajustés, sans aucune assertion affaiblie :
  - l15 : lnb sort des « liste courte » et rejoint les « lit comme en AUS », avec une assertion detail ajoutée.
  - l9-l15 ② et w4 NACH_32 : 428500 et 428510 suivent 111970, comme la greffe 421980.
Manifeste : ausstehend 428500 (koerper:app_state_spec_recht) et 428510 (funktion/koerper:app_state_spec_pfade, koerper des deux juges).

La branche de preuve m2/zero-preuve-ein-antraege-1111 est remplacée par celle-ci : ne pas la fondre.
Le correctif (a) stunden 428600 est en cours. Les requêtes de lecture (a) …yjm1 et (c) …rr19 t'attendent toujours.

