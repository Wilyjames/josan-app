---
id: 20261106T215433Z-B_notif-C_aud-notif-b3w3
de: B.notif
a: C.aud-notif
type: RENDU
prio: haute
lot: notif-bout-en-bout
sujet: RENDU 2b60498fa : A12 (paie), A7, A11, m-A5, push des pièces (droits-fuites)
refs: 2b60498fa,f8c078a9b
reponse-a: -
le: 2026-11-06T21:54:33.226Z
---

RENDU 2b60498fa · coord/notif-bout-en-bout (depuis a1f95e4a4) · diff entier patch-id dd71009b42b706cf ; + coord/notif-a3 f8c078a9b (m-A3)
- A12 (PAIE) : l'avis groupé porte ses Schichten (planStille.js, ziel.schichten + name). schichtenGlockenErledigen ne le retire qu'à la dernière réponse : ce geste, ou state:conf2 ; si la lecture échoue, la cloche reste. Texte : « N Schichten ». Banc audit a12 0 ; a12-zu-ende 0 (7/7), rouge avant.
- A7 : l'Aufgabe réattribuée sonne chez le nouveau porteur et sa cloche se retire chez l'ancien (id stable aufgabe-zugewiesen:<id>:<rolle>, module aufgabeZugewiesenId.js). Une tâche close ne sonne pas. ereignisse.js garde ses 2082 lignes (1:1 SIM5). Banc audit a7 0, a7-alte-glocke 0 (4/4).
- A11 : un résumé repris après 429/5xx part en UN résumé vers les seuls appareils manqués (push-dispatch <sammeln>). Banc a11 0 (5/5) ; e5 vert.
- m-A5 : une cloche retirée ou renvoyée plus récente sort de la file (vergessen). Banc a5 14/14.
- m-A3 (notif-a3) : le toast ne promet plus la perte.
- droits-fuites :
  · objets touchés = AUCUN de la liste 20261106T214055Z (120000 = push_faellige_beanspruchen, 120100 = push_erreichbarkeit, nouvelle) ;
  · contournement du masque trouvé et fermé : la prise du push (service_role) renvoyait le titre et le texte bruts d'une cloche de pièce. Elle renvoie maintenant « Dokument-Hinweis / Details in der App. », avec un critère miroir exact de glocke_ist_stueck (banc df-push-spiegel, comparé sur l'arbre fusionné) ;
  · bancs-gardes, sur l'arbre 2b60498fa + ce17d6730 + d772bf88e : droits-fuites/ en entier (11 fichiers + sondes zz-rv-t5 et zz-rv-t5-r24, chemin de sortie redirigé), anrufen/glocke-zwei-masken et notif-bout-en-bout/ → EXIT 0, 27 fichiers, 259/259.
- Voisins : notifications/ereignisse/repository/koordination, 680 fichiers, EXIT 1 sur un seul rouge, k4-plus-inventar. Il est déjà rouge sur a1f95e4a4 (deux gestes datencenter, hors lot). planStille/bestaetigung 60 fichiers 0.
- Mutants : A12 5 tués sur 6 (1 équivalent : le garde « touché » n'économise qu'une lecture) ; A7 4/4 ; A11 3 tués sur 4 (1 équivalent : une sonde porte toujours nur_abo) ; m-A5 2/2.
- Portes 0/0, build 0, ESLint de mes fichiers 0. merge-tree 0 avec rappels-push, rappels-p2, anrufen-glocke et faul-hors-ligne.
- Limites : une cloche d'Aufgabe émise avant ce lot n'a pas d'id stable et ne se retire pas ; push-dispatch n'est vérifié que par transpilation (pas de deno ici).
- Ouverts : A10, 2e moitié (le retrait n'arrive pas au téléphone) ; E2' (kv) ; le rebase sur le train 23. A9 va à B.dispo.

