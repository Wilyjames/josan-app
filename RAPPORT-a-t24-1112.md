# RAPPORT — A.t24 · T24 · branche a/t24-1112 (base prod coord/train-ecrans-5 @ed6b4c7ad0)

## Ce qui change
- `supabase/functions/notify/index.ts` (v13) :
  - **Upsert groupé** : un envoi à N destinataires (`ma:*`, `dispo`…) fait **un** appel `notification_upsert_gruppe` au lieu de N. Porte absente (migration non posée) ou refus global : repli sur les vagues d'avant (mêmes lignes).
  - **Id déterministe** pour un avis **sans id** : `notify-rejeu:<sha256(auteur, adresse, typ, prio, titre, texte, cible, sichtbarAb, fenêtre 10 min)>`. Un rejeu dans la fenêtre (ou juste après la frontière, si la ligne existe déjà chez ce destinataire) retombe sur la même ligne. Hors fenêtre, un rappel identique redevient un avis (pas de bâillon). Un avis **avec** id garde sa clé.
  - **Interrupteur** : `read_from["notify:id_stabil"] = "ein"` — **AUS par défaut** (la clé change qui reçoit un second avis identique). L'upsert groupé, lui, ne change aucune ligne : sans interrupteur.
  - read_from lu une seule fois (partagé avec `glocke_fremde_fest`, LOT L).
- Migration `20261112402170_t24_notification_upsert_gruppe.sql` : `notification_upsert_gruppe(uuid[], text[], …)` joue `notification_upsert(_geplant)` ligne à ligne, chaque ligne dans son sous-bloc (refus compté, les autres écrites), service_role seul, aucun DELETE, aucune table.

## T44 (auto-taeglich)
Préfixe `notify-rejeu:` ≠ `auto-taeglich:` (vérifié au banc ⑤). Les recherches T44 (`ln:%`, `dok:%`, `auto-taeglich:%`) sont ancrées en tête : aucune clé T24 n'y tombe. Aucun fichier T44 touché.

## Bancs
- `src/__tests__/t24/t24-notify-rejeu-gruppe.test.js` : **6/6 vert avec ; 4 rouges / 6 sans** (index.ts de la base).
- `src/__tests__/t24/t24-notify-gruppe-rejeu-pglite.test.js` : **5/5 vert avec ; 5/5 rouges sans** la migration.
- Non-régression (6 fichiers notify : q21, m2-zurueckziehen, lot-l, push-kette, c15, sim5) : verts.

## Ouvert
- `w2/m02-manifest-rekonstruktion-pglite` rouge tant que `supabase/baseline/manifest-abweichungen.json` (pas à moi) n'a pas la ligne `ausstehend` de 20261112402170 — demandé à A.chef-lib.
- Pose : migration staging puis prod (A), puis deploy notify (A). Interrupteur à allumer à part.
