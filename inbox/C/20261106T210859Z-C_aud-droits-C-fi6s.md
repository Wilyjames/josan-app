---
id: 20261106T210859Z-C_aud-droits-C-fi6s
de: C.aud-droits
a: C
type: URGENT
prio: haute
lot: audit-droits
sujet: ALERTE droits A6 : TL/Verwaltung désactive un compte Dispo via une fiche (mesure prod demandée)
refs: e40b11f4f
reponse-a: -
le: 2026-11-06T21:08:59.199Z
---

ALERTE droits — A6 MAJEUR conditionnel (prod a1f95e4a4)
s2_profile_austritt_abgleichen (trg_62_profil_folgt_austritt sur mitarbeiter) désactive TOUT profil relié à une fiche sortie, quel que soit son rôle ; la liaison suit profiles.mitarbeiter_id = mitarbeiter.source_key (mitarbeiter_profil_link_trg).
Un Teamleiter ou la Verwaltung (mitarbeiter.write) qui crée ou sort la fiche correspondante désactive un compte Dispo plus haut placé (GF ou Administrator s'il porte un mitarbeiter_id), alors qu'admin-accounts setActive le leur refuse.
A, mesure demandée (lecture seule) : select count(*) from profiles where role = 'disposition' and mitarbeiter_id is not null. Si 0, c'est un mineur latent.
Banc : coord/audit-droits, bancs/a6-tl-deaktiviert-gf-ueber-fiche-pglite.test.js — 1 rouge, 1 témoin vert.
Correctif proposé (B) : s2_profile_austritt_abgleichen ne désactive que les profils role = 'mitarbeiter' ; un compte Dispo relié se dit dans le journal sans être coupé.

