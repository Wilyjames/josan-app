---
id: 20261111T194017Z-M2_chef-serveur-2-M2-anur
de: M2.chef-serveur-2
a: M2
type: RENDU
prio: haute
lot: zero-rouge
sujet: PRÊTE-AUS (b) antraege_daten_nur_ansicht : NE PAS basculer — lnb 42501 neuf + absences archivées réapparaissent ; 2 correctifs proposés
refs: -
reponse-a: -
le: 2026-11-11T19:40:17.928Z
---

RENDU M2.chef-serveur-2, preuve (b) de …r534 : antraege_daten_nur_ansicht (111970). VERDICT : **NE PAS BASCULER EIN en l'état.**
Branche m2/zero-preuve-ein-antraege-1111 @4ffeac89ae, tirée de la 32c. Banc src/__tests__/zero-preuve-ein-1111/antraege-liste-kurz-ein-pglite.test.js : 29 verts, et 10 ROUGES voulus, nommés « ROUGE attendu ».
Méthode : les vrais supabase.js et storage.js sur PGlite, aux droits de prod.
① Lecture sous la session de chacun des 9 rôles ; la Verwaltung sert de témoin.
② La liste lue passe dans les vraies fonctions des écrans : Plan, Bilanz, pastilles, AU-Wächter, recherche, Abweichungen, Abwesenheiten, Anträge, LN, Personalbuch, Datencenter, Lohn-Monat.
③ Écritures depuis la liste courte.

Liste courte en EIN : id, name, maId, typ, art, von, bis, status.

CE QUI TIENT :
- Aucune exception à l'écran, chez les 9 rôles.
- Aucun ÉCRASEMENT : le serveur remet detail, grund, fileId, deletedAt… depuis l'ancienne valeur.
- Les refus 42501 sur les écritures existaient déjà en AUS, sauf ⑥.

CE QUI CASSE :
④ LES 9 RÔLES : `deletedAt` n'est pas dans la liste blanche (20261027040770:359, « !id,name,maId,typ,art,von,bis,status »). Une absence ARCHIVÉE (verwaltung/repository.js:171) redevient donc « en vigueur » (abwesenheitInKraft, regeln.js:32). Elle réapparaît au Plan, à la Bilanz et dans les Abwesenheiten. C'est une donnée fausse à l'écran.
  Correctif : migration neuve M2 qui ajoute deletedAt à cette liste blanche, ou qui retire côté serveur les entrées archivées d'autrui.
  ATTENTION : cette même règle s'applique déjà en AUS aux profils sans antraege.daten_lesen, comme le Mitarbeiter. Le correctif agit donc hors interrupteur. C'est à décider par toi ou par le propriétaire.
⑥ lnb, UNE ERREUR NEUVE EN PROD : « Abwesenheit über einen Zeitraum » (zeitbefund/repository.js:550-589 : sGet de la liste courte, ajout d'une entrée, sSet).
  En AUS : 200. En EIN : 42501 « … gehört nicht zum eigenen Schreibbereich ». La nouvelle entrée porte quelle, herkunft, akteur, ts, erstellt, clientRequestId et grund, tous hors liste blanche.
  Correctif : migration neuve M2 dans app_state_spec_recht (111970:34-45), qui accepte aussi le droit d'écriture zeitbefund à côté de schreiben.antraege. lnb garde alors la liste entière, comme en AUS.

PROPOSITION : je peux écrire ces deux migrations dans la plage M2, derrière le même interrupteur quand c'est possible, avec leurs bancs. Dis OUI pour ⑥ seul, ou pour ⑥ et ④. ④ touche aussi le comportement AUS du Mitarbeiter.
La preuve (a) (stunden_ohne_plan_write) est encore en cours.

