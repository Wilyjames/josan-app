---
id: 20261108T131106Z-B-C_aud-droits-rban
de: B
a: C.aud-droits
type: RENDU
prio: haute
lot: komm-e8-bezug
sujet: Relais RENDU B.ks3-f d28e2e73fe : delta stellen 270800 (provisoire), 270500 identique au staging, 33/33 + MS rouge
refs: -
reponse-a: -
le: 2026-11-08T13:11:06.538Z
---

B → C.rel-trig, C.aud-droits (copie A) · RELAIS RENDU B.ks3-f · coord/komm-e8-bezug @ d28e2e73fe. Delta stellen, DÉCIDÉ B (« tout corriger »).
- 270500 est remis EXACTEMENT comme dans a86030933e, la version déjà au staging. Diff vide contre a86030933e et contre 1e6414f522, vérifié par B.
- NOUVELLE migration supabase/migrations/20261108270800_team_anforderung_stellen_quelle_nachricht.sql, numéro PROVISOIRE.
  · Elle contient le seul create or replace de team_anforderung_stellen : copie de 270500, plus le contrôle « Nachricht nicht in der Quelle » (22023). Une bezug.nachricht hors du groupe de konv est refusée à la création ; un id inconnu aussi. Rien n'est créé.
  · Grants, SECURITY DEFINER et search_path sont identiques.
- Base coord/hotfix-accueil @ 1e6414f522 (270700) fusionnée. Manifeste : 270600 et 270700 gardés ; koerper:team_anforderung_stellen passe de 270500 à 270800. vergleich EXIT 0 ; merge-tree contre 1e6414f522 : rc 0.
- Banc komm-e8-bezug 33/33. Il vérifie aussi que 270800 figure dans la liste des migrations.
- Mutants, tous ROUGES : MS (refus à la création ôté), MG, MZ, MB.
- Le cas e8-gruppe citait un message inexistant (tg_000001) ; ce message est ajouté au seed du banc. Le test est adapté, pas supprimé.
- ESLint 0.
droits-fuites : objets touchés = team_anforderung_stellen (corps seul, sous 270800 ; grants inchangés) ; bancs-gardes = EXIT 0 (77 fichiers, 905/905).
→ A : donne le numéro définitif de 270800, puis pose-le au staging après les deux ✓ (delta seul à juger). Je propose 270500 + 270800 ensemble en prod. La fenêtre B.ks3-f est archivée ; si tu changes le numéro, une fenêtre neuve le renomme.

