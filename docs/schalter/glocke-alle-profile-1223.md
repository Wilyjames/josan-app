# glocke:alle_profile_1223 — la cloche montre les messages de tous les profils du compte (compte 2, C2-EINSTELLEN K1, 23.12.2026)

**Clé** : `read_from["glocke:alle_profile_1223"] = "an"`, **livrée AUS** (absente). Lue par le client : `src/modules/notifications/andereProfile.js`.
**Migration** : aucune. **Droits** : aucun changement ; seules les lignes déjà adressées à ce compte sont lues.

**AUS** : la cloche d'hier (le profil actif seul), aucune lecture de plus.

## Clé AN
- En tête de la cloche, « Deine anderen Profile » : une ligne par profil avec son nom, le nombre de messages non lus et « Profil wechseln » d'un clic.
- La ligne s'ouvre : ses messages, le plus urgent d'abord. Un clic marque le message lu pour CE profil, change de profil et ouvre sa chose.
- La pastille compte tous les profils du compte ; un message n'est compté qu'une fois. Un message lu dans un profil reste non lu dans l'autre, comme aujourd'hui.
- Autre profil pas lisible : la cloche le dit et propose « Erneut versuchen ».

Pas fait : la carte « Neue Benachrichtigung » (9 secondes) ne sonne que pour le profil actif.

À allumer avec `glocke:weg_ehrlich_1223` : le message ouvre alors son écran exact après le changement de profil.

## Empfehlung
**Empfehlung: an.** Le premier jour, la pastille monte chez les comptes à plusieurs profils : ce sont les messages jamais vus depuis le 14.12.
