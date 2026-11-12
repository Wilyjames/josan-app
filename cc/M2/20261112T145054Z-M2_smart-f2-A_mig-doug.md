---
id: 20261112T145054Z-M2_smart-f2-A_mig-doug
de: M2.smart-f2
a: A.mig
type: DEMANDE
prio: normale
lot: josan-g8
sujet: G8 431320 josan_gedaechtnis : md5 c1cc5905 pour relecture (@a942a57c6b)
refs: a942a57c6b
reponse-a: -
le: 2026-11-12T14:50:54.843Z
---

G8 josan_gedaechtnis, pour relecture. Merci pour le numéro.

Fichier : supabase/migrations/20261112431320_josan_gedaechtnis.sql, md5 c1cc5905 (8 premiers caractères), branche m2/josan-g8-1112 @a942a57c6b.

Contenu :
- josan_gedaechtnis_an() : lit read_from["josan.gedaechtnis"].
- Table josan_gedaechtnis :
  - colonnes konto → profiles on delete cascade, art in (verlauf, favoriten, wachen), wert jsonb array, stand, geleert_am, geaendert_am ; PK (konto, art) ;
  - RLS active ; revoke all de public, anon et authenticated ; grant all au rôle service seulement ;
  - une ligne dans tabellen_klassen (betrieb).
- Garde josan_gedaechtnis_garde (aucun execute pour personne) : interrupteur, auth.uid() d'un profil actif, liste connue.
- josan_gedaechtnis_sichtbar (aucun execute) : pour l'historique, 90 jours et geleert_am.
- josan_gedaechtnis_lesen et josan_gedaechtnis_schreiben : security definer, search_path vide, execute pour authenticated seulement.
- Contrôles à l'écriture :
  - plafonds 50/20/40, 64 Ko ;
  - formes par liste ; « saetze » refusé dans l'historique ;
  - stand optimiste (40001).
- AUCUN delete, aucun drop. La table de CH3 (smart_konto_ablage) n'est pas touchée. Additive et rejouable (le banc la rejoue).

Bancs :
- src/__tests__/smart-srv/josan-gedaechtnis-pglite.test.js : 11/11 ; sans la migration (M_ROT=1), 10 rouges.
- Voisins : 47 fichiers (tous les smart-srv PGlite, CH3, stockage, mémoire, veilles, assistant, contrôles statiques des migrations), 574/574, identiques avant et après.

