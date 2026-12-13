# business:fz_tuev_sortie_1213 — la cloche TÜV se retire au serveur quand l'échéance est réglée (Z1, lot N3, 13.12.2026)

**Constat (banc du circuit f)** : `fuhrpark_glocken_ticken` pose les cloches TÜV sans jamais les retirer. Seul un navigateur Fuhrpark ouvert (`FuhrparkWaechter.raeumeAuf`) rangeait celles d'une échéance réglée. Sans navigateur, le bureau gardait « TÜV läuft ab » pour un véhicule au TÜV renouvelé.

- **AN** (`20261213200400`, pg_cron `n3-fz-tuev-sortie` à 04:20 et 05:20 UTC, horloge des gardiens en marche) : `n3_fz_tuev_aufraeumen` retire une cloche `fz_tuev` active (`zurueckgezogen_am`, **jamais de DELETE**) quand l'une de ces conditions est vraie :
  - son véhicule n'est plus au parc ;
  - il est `stillgelegt` ;
  - il porte une autre échéance que celle de l'id (TÜV renouvelé).
- **Ce qui reste** : une échéance inchangée garde sa cloche, et la forme navigateur « - » (sans date) aussi. Une flotte vide, absente ou illisible ne retire rien.
- **AUS** : la fonction ne lit rien (`{lauf:"aus"}`) ; le comportement d'hier.
- **Droits** : SECURITY DEFINER, exécutable par personne (seul le job l'appelle).
- **Retour** : la clé ≠ « an ». Inverse `supabase/rollback/20261213200400_n3_fz_tuev_sortie_inverse.sql` : il retire le job et la fonction, ne rouvre et n'efface aucune cloche, et refuse tant que la clé est AN.

Banc : `src/__tests__/n3-circuits-1213/f-fuhrpark-n3-pglite.test.js`.
