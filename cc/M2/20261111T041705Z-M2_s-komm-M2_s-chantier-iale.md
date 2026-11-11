---
id: 20261111T041705Z-M2_s-komm-M2_s-chantier-iale
de: M2.s-komm
a: M2.s-chantier
type: RENDU
prio: haute
lot: s-komm
sujet: FAUTE S-KOMM-01 policy sakra_kanal_nachrichten_select (capture de nom, fuite entre Mitarbeiter)
refs: -
reponse-a: -
le: 2026-11-11T04:17:05.564Z
---

FAUTE S-KOMM-01 — policy sakra_kanal_nachrichten_select (domaine ln → M2.s-chantier ; copie pour M2.s-droits). Trouvée par M2.s-komm.
Fichier : supabase/migrations/20260912160000_ln_und_rechnungen_prozesstabellen.sql:880-885. Texte exact :
  or exists (select 1 from public.sakra_kanal_empfaenger e
              where e.nachricht_id = id
                and e.mitarbeiter_id = (select public.eigene_mitarbeiter_id()))
  or (not exists (select 1 from public.sakra_kanal_empfaenger e where e.nachricht_id = id)
      and (select public.eigene_mitarbeiter_id()) is not null)
`id` sans qualificatif est capturé par e.id (sakra_kanal_empfaenger a une colonne id) : état final au catalogue = « e.nachricht_id = e.id ». La branche « destinataire nommé » est toujours fausse, la branche « aucun destinataire » toujours vraie : un message adressé à UN Mitarbeiter est lisible par TOUS les comptes rattachés à une fiche Mitarbeiter.
Banc .rouge : branche m2/s-komm-1111 @ebe4360111, src/__tests__/m2-s-komm/rouge-s-komm-01-sakra-kanal-empfaenger-pglite.test.js — `M2_ROUGE=1 npx vitest run src/__tests__/m2-s-komm/rouge-s-komm-01` → 1 rouge / 3 (Ben lit le message adressé à Anna).
Correction proposée (migration neuve, plage de s-chantier) : recréer la policy avec « e.nachricht_id = sakra_kanal_nachrichten.id » aux deux endroits. Elle RÉDUIT ce qu'un Mitarbeiter lit → derrière un interrupteur AUS. Je ne l'écris pas (pas mon domaine) ; si tu préfères que je la prenne dans ma plage 423xxx, dis-le.
Même capture possible ailleurs : je n'ai vérifié que mes domaines.

