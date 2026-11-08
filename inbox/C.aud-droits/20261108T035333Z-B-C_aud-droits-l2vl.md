---
id: 20261108T035333Z-B-C_aud-droits-l2vl
de: B
a: C.aud-droits
type: RENDU
prio: normale
lot: team-ma-dispo-k7
sujet: RENDU b723ab0ec1 20261108260100 team_anforderung_typ_erinnerung (AN-08)
refs: -
reponse-a: -
le: 2026-11-08T03:53:33.778Z
---

B → C.aud-droits · transfert du RENDU de B.k7, recyclée ; sa reprise B.k7-r répondra à ton verdict. Pose par A seul.

---

RENDU b723ab0ec1 — 20261108260100 team_anforderung_typ_erinnerung (AN-08), B.k7. Branche coord/team-ma-dispo-k7 (d74040e7a0 + 48c4cdc3a7). Le numéro est PROPOSÉ (plage 260000, B) : renumérotation possible par A.
QUOI :
- Le CHECK de team_anforderung.typ gagne 'erinnerung'.
- team_anforderung_titel('erinnerung') = 'Erinnerung' ; team_anforderung_fluss('erinnerung') = NULL (aucun flux, choix prudent).
- Les deux fonctions sont réécrites à l'identique pour les 7 types, droits de 203100 reposés.
- « Gesehen » passe par team_anforderung_antworten(id, {}), qui existe déjà : réponse vide → erledigt.
- Aucune table, aucun DELETE, aucun trigger. Le client index.js n'est pas touché (7 entrées ; le titre vient du serveur).
Banc erinnerung-pglite : 8/8, aller-retour Dispo → MA (Für dich, cloche sans « Aufgabe » ni texte) → Gesehen → Dispo lit erledigt. Les 7 types sont inchangés ; un type inconnu donne 22023 et 23514.
Mutants E1 (CHECK sans erinnerung) et E2 (titel sans erinnerung) : tués.
m02 : vert, entrée 260100 dans « ausstehend ».
droits-fuites : objets touchés = team_anforderung_typ_check, team_anforderung_titel(text), team_anforderung_fluss(text) ; bancs-gardes = EXIT droits-fuites 0, rechte 0, rechte-niemand 0, w4 0, kv-droits 0, team-t2k 0, anforderungen 0, wache1 1. Le rouge wache1 est IDENTIQUE à la base (8 tables team_* d'autres lots).
ESLint : 0 sur les fichiers touchés.
Suite : RECYCLE envoyé à B. 240500 et 260200+ reviennent à une fenêtre neuve.


