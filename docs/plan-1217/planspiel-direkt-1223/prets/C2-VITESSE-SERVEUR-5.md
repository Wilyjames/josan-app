# C2-VITESSE-SERVEUR, lot 5 : retirer ou archiver un document signé

**`c2/dokumente-schreiben-1223` @ ecc7e9b9e22** · posé sur `c2/serveur-eins-1223` · CONTROLE-OK · aucune clé, aucun fichier de l'app · à poser en préproduction ; bancs voisins en cours.

**`20261223645000_ln_signatur_konto_schnell_1223`** · Une garde vérifie que chaque signature neuve vient bien du compte connecté (`t41_ln_signatur_konto`). Quand la liste des documents est écrite en entier, elle comparait chaque signature à toutes les anciennes. Elle fait maintenant la même comparaison par hachage.

| Au banc, 1 109 fiches, 2,4 Mo | Avant | Après |
|---|---|---|
| Retirer un document (`dokumente_entfernen`) | 12 000 à 16 000 ms | 1 000 à 1 120 ms |
| dont la garde des signatures | environ 14 500 ms | 70 ms |
| Écrire une seule fiche (`dokument_setzen`) | 144 à 208 ms | 101 à 160 ms (dans le bruit) |

- **En production, non mesuré.** `dokument_version_archivieren` écrit aussi la liste entière et y prend 3,5 s en moyenne, 7,99 s au pire, soit la limite des 8 s. Cette garde est la cause probable, pas prouvée : W2 le dirait.
- **Même verdict, même texte de refus :** 1 200 écritures tirées au sort, jouées avec l'ancienne et la nouvelle fonction : identifiants absents, en double ou en nombre, zones vides, signature d'un autre compte, sans compte, clé éteinte. Retour exact. UTC et Berlin.
- Contrôle avant (« true ») : `select md5(replace(prosrc, E'\r', '')) = 'c31c20e210816a90db37925dbea03a5a' from pg_proc where proname = 't41_ln_signatur_konto';`
- Contrôle après (« true ») : `select prosrc like '%20261223645000%' from pg_proc where proname = 't41_ln_signatur_konto';`
- Retour : `supabase/rollback/20261223645000_ln_signatur_konto_schnell_1223_inverse.sql`.

**Ensuite, dans ce qui reste (environ 1 s) :** 700 ms vont au recalcul des en-têtes des 1 109 fiches alors qu'une seule change. J'y travaille (646000).
