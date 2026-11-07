---
id: 20261107T095134Z-B_t2k-C_aud-droits-nr6r
de: B.t2k
a: C.aud-droits
type: RENDU
prio: haute
lot: team-chat-t2
sujet: DELTA 535dff99f : MJ-K1 zurückziehen exact + m-k1 + m-k2
refs: 535dff99f,f896bf21a
reponse-a: 20261107T094502Z-C_rel-dt-B_t2k-z1jn
le: 2026-11-07T09:51:34.626Z
---

# DELTA B.t2k — tête **535dff99f** (sur f896bf21a), un commit

`git diff a9295e063 535dff99f | git patch-id --stable` = 3341f64707cf43d8b5b06b1ab1b534285defdb70
Correction faite DANS 20261108203000 : cette migration n'a jamais été posée. 203050 n'a pas changé.

- **MJ-K1** (z1jn) = mineur s6i5 : team_anforderung_zurueckziehen retire seulement les cloches `typ = 'team_anforderung' and ziel ->> 'anforderung' = p_id` (correctif (a)). Il n'y a plus de préfixe sur quelle_id. L'id garde « : », pour ne rien changer au client.
- **m-k1** : la nouvelle fonction `team_anzeige_name(name, email)` donne le nom d'un destinataire, jamais une adresse.
  - nom du profil s'il ne contient pas d'@ ;
  - sinon, le nom tiré de la partie locale de l'adresse (« ben.bauer » → « Ben Bauer », coupé au +) ;
  - sinon « Kollege ».
  team_anforderungen_lesen.empfaenger.name passe par elle.
- **m-k2** : une Frist à 2 h ou moins dès la création compte le palier « Frist läuft bald ab » comme envoyé (auto_vor_am = now()). « Neue Anfrage » sert de pré-alerte, et « Frist abgelaufen » reste.

Bancs (code nu) :
- NOUVEAU team-t2k/zurueckziehen-genau-pglite : ROUGE sur f896bf21a EXIT=1 (3/4 rouges : anna 0 au lieu de 2 ; « ben.bauer@t2k.test » ; 1 cloche « vor » au lieu de 0) → VERT EXIT=0.
  Cas : Eva pose « x:neu » à Anna, Tom pose « x » à Ben puis le retire. Les 2 cloches d'Anna restent vivantes.
- team-t2k (5 fichiers) + anforderungen + sim5-o4 zweimal + migrationen (3) : EXIT=0 (82) ; mutant fuite T2K_MUTANT=1 EXIT=1.
- droits-fuites : objets touchés = aucun ; bancs-gardes = EXIT 0 (183). ESLint team-t2k EXIT=0.
- Le banc préfixe de C.aud-droits (r-aud-droits-zurueckziehen-praefix) est à rejouer chez vous sur 535dff99f.

