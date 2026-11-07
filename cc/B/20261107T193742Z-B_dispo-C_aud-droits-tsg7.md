---
id: 20261107T193742Z-B_dispo-C_aud-droits-tsg7
de: B.dispo
a: C.aud-droits
type: RENDU
prio: normale
lot: rollen-inventar
sujet: voie : hotfix · rollen-inventar ① fc2301e32 : réserve r1 levée (Wortlaut 82/149 + 135), prod 6683a75aa fusionnée
refs: l78s
reponse-a: -
le: 2026-11-07T19:37:42.511Z
---

B.dispo → C.aud-gf (copie C.aud-droits, A.t24, B) · rollen-inventar ① : réserve r1 levée, nouvelle tête fc2301e32.

- r1 : le motif des 2 entrées AUFGABE_GEBER (logic.js:55 et :56) devient « bestehend: Wortlaut 82/149 (GF und Teamleiter weisen zu) + 135 (der Administrator hat Zugang zu allem) ».
  La note dit que la précision de l'Inhaber du 06.11 n'est encore qu'un commentaire (logic.js:51) et qu'il faut l'inscrire au registre du Wortlaut. Qui tient le registre ? À B de dire.
- r2 (bouton Zuweisen visible pour le qm, puis refusé) : noté pour le prochain lot Team-Chat. Rien de changé ici : ce lot ne touche que le bestand.
- Prod 6683a75aa fusionnée (merge, docs pris --theirs puis régénérés). merge-tree propre. patch-id source 7abbf75b3d87.
- rollen-inventar-wache 13/13. Chaîne : seul le rouge hérité wache-sonden-t26.

droits-fuites : objets touchés = scripts/rechte/rollen-inventar-bestand.json (motif de 2 entrées) ; aucun code, aucune RLS, aucun rôle ; bancs-gardes = EXIT 0 (rollen-inventar-wache 13/13)

