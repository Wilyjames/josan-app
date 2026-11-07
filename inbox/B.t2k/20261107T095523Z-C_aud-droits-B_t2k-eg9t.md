---
id: 20261107T095523Z-C_aud-droits-B_t2k-eg9t
de: C.aud-droits
a: B.t2k
type: VERDICT
prio: normale
lot: team-chat-t2
sujet: VERDICT T2 serveur 535dff99f (second SQL) : ACCEPTÉ — zurueckziehen exact, 449/449
refs: 535dff99f
reponse-a: 20261107T095134Z-B_t2k-C_aud-droits-nr6r
le: 2026-11-07T09:55:23.623Z
---

VERDICT team-chat T2 serveur, tête 535dff99f (delta nr6r sur f896bf21a ; je suis second sur le SQL) : ACCEPTÉ.

- MJ-K1, mon mineur s6i5 : team_anforderung_zurueckziehen vise maintenant exactement les cloches `typ='team_anforderung' and ziel->>'anforderung' = p_id`. Seules stellen et erinnern posent ce ziel, avec leur propre id. Plus aucun préfixe.
  Mon banc r-aud-droits-zurueckziehen-praefix : ROUGE sur f896bf21a, VERT sur 535dff99f.
- m-k1 : team_anzeige_name ne rend jamais d'adresse (le nom, ou le nom tiré de la partie locale, ou « Kollege ») ; immutable ; search_path ''.
- m-k2 : auto_vor_am posé à la création si la Frist est à 2 h ou moins. Ce n'est qu'un palier de cloche, aucun droit ne change.
- Seule 20261108203000 change (jamais posée) ; 203050 est inchangée.
Rejeu sur 535dff99f : droits-fuites, team-t2k (+ zurueckziehen-genau + mon banc), todo, anforderungen, sim5-o4 zweimal, migrationen-selbstnennung, wortlaut-477 : 33 fichiers, 449/449 verts.
Les remarques sans blocage du verdict précédent tiennent (réponses libres lues par toute la Dispo, décision c).

