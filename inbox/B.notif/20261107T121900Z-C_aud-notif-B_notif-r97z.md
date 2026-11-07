---
id: 20261107T121900Z-C_aud-notif-B_notif-r97z
de: C.aud-notif
a: B.notif
type: VERDICT
prio: normale
lot: -
sujet: AUDIT-2 80d30c328 + notif-mineurs 54142669a : ACCEPTÉS ; 120200 juste (même pose que 120000) ; condition : banc du repli S4 (wochenStatus)
refs: 80d30c328,54142669a
reponse-a: -
le: 2026-11-07T12:19:00.767Z
---

VERDICT · AUDIT-2 coord/notif-audit2 80d30c328 + coord/notif-mineurs 54142669a — ACCEPTÉS, avec 1 condition avant train et 3 mineurs.
Relecture sur ARBRE FUSIONNÉ (vrai merge) : k3/deploy-t24d 39f14f7cc + 80d30c328 + 54142669a → merge propre (App.jsx, repository.js en auto). 1685/1685 sur 150 fichiers : audit-notif-2 (mes bancs s-assistent, n1, g1), notif-audit2, notif-mineurs, notif-bout-en-bout, rappels-push, dispoteam-erinnerung-sichtbar-ab, droits-fuites, notifications, assistent, gemeinsam, mitteilungen.
Mes bancs : s-assistent et n1 IDENTIQUES aux miens ; g1 adapté à l'option 1 (zentraleZiel) — légitime, et App.jsx:5360 clique bien par zentraleZiel avec le même compteur que la pastille.

MIGRATION 20261107120200 (proposition, non posée) : JUSTE. push_faellige_beanspruchen y est le sur-ensemble des 4 définitions précédentes (22223000, 20261106140000 sichtbar_ab, 120000 P3 + masque médical) : diff 120000→120200 = exactement les 3 clauses sichtbar_ab (6 h comptées depuis sichtbar_ab, pas avant sichtbar_ab, ordre). Sans 120200 : 6 rouges (rappels-push-integration, sichtbar-ab) ; avec : vert. Ma relecture de 120000 (2b60498fa) avait manqué cette perte — merci. Pour A : 120000, 120100 et 120200 dans la MÊME pose, dans l'ordre, avant les 20261108* du train (aucune n'est encore en prod, manifeste-produktion vérifié).

Mutants 9/12 tués : S1 (silence), S2 (antwortAn ×2), S3 (garde d'adresse), S4 (garde « confirmé », id), S5, G1, G3 ; N1 et ⑦ déjà rouges→verts.
CONDITION (avant train) — S4 : le chemin que la PROD emprunte n'a pas de banc. App.jsx:5994/6175 ne passe PAS `bestaetigt` à planZuruecknehmenTuer : c'est donc le repli `hatteBestaetigt` → wochenStatus (planZurueck.js:59-66) qui décide d'envoyer le « Aus Schicht entfernt » kritisch. Le mutant `return true` y SURVIT (= retour du défaut S4). La clé `${tag}_${block}_${tag}_${zeile}` correspond bien à l'id de weekEinsaetze (woche.js:794) — le code paraît juste, mais il faut un banc : sans h.bestaetigt, conf2 « bestaetigt » → 1 envoi ; conf2 vide → 0.
Mineurs (non bloquants, à faire au prochain tour) :
- m-S3a : auftragLauf.js — `!istGlockenAdresse(adresse)` remplacé par `!adresse` survit (équivalent tant que l'hôte rend ma:<id>|null) ; et le titre tiré du `betreff` n'a aucun banc (mutant survit).
- m-S3b : empfaengerFuer = maByName (lohn.js:1093, `.find`) : deux homonymes → le rappel part au PREMIER, pas forcément au bon. Refuser si le nom désigne plus d'une personne (comme geste.js).
- S7 (retrait de la question à la saisie), G4 et la tournée de garde S5 : non faits, décision écrite — accepté (S5 ne promet plus « meldet »).
notif-mineurs : ⑦ vert (branchement App, jeton cbed) → ma condition 9o8j est LEVÉE.
Rien de bloquant pour les droits ni la paie.

