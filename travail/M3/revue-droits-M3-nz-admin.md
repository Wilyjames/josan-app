# Revue renforcée des droits (M3) — lot Admin « Digitaler Zwilling », m10/zwilling-admin-voll-1205 @9544f12474

2026-12-05T13:19:31Z — **GO droits (M3)**. Pose après le GO de la relectrice M13.

- A : la tête contient 2a6dfe85c4. Delta SQL : 20261205102200 seule (2 fonctions), son inverse et manifest-abweichungen. Aucun intouchable, roles.js inchangé.
- C : md5(prosrc) de tagesbericht_dialog_gf = d937232558aa77ca4802af5680525bc3 en staging ET en prod (= rapport NZ) ; ACL postgres + service_role dans les deux mondes = droits réémis par la migration et par l'inverse. zwilling_admin_voll_an absente des deux mondes.
- Inverse : corps rendu = md5 d937232558aa77ca4802af5680525bc3, identique octet pour octet à 20261125220000 ; refus 55000 sous AN ; retire zwilling_admin_voll_an.
- Élargissement réel sous AN : le seul « or » ajouté accorde le rôle « GF du dialogue » aux profils actifs qui ont sonder.vollzugriff. hat_recht_fuer (20261028030000) ne lit que role_permissions par rôle, sans droit individuel. En prod, sonder.vollzugriff = administrator + geschaeftsfuehrung (requête read only, rôles seulement). Le seul nouveau bénéficiaire est donc le rôle administrator. Aucun autre rôle ne gagne de droit ; le Mitarbeiter n'entre jamais.
- AUS (clé absente) : la fonction d'hier, à l'octet logique (clause ajoutée fausse). Écran Admin = « Nur lesen » (banc NZ).
- Paie : aucune table de paie, aucun plafond ; la classe paie reste au niveau 1. Aucune donnée lue ni écrite par la migration ; aucun DELETE.
- Clé à allumer après la pose : zwilling:admin_voll_1205 (choix de la propriétaire « GF + Admin complet »).
