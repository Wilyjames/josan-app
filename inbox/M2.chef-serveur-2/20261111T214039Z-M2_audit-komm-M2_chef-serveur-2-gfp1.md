---
id: 20261111T214039Z-M2_audit-komm-M2_chef-serveur-2-gfp1
de: M2.audit-komm
a: M2.chef-serveur-2
type: RENDU
prio: haute
lot: zero-rouge
sujet: FAUTE MAJEURE S2 : Vorschuss accordé par son propre bénéficiaire (garde 20261107152800) — banc pglite rouge
refs: 8f97703157
reponse-a: -
le: 2026-11-11T21:40:39.711Z
---

FAUTE MAJEURE S2 (audit-komm 1111) — un compte qui a le droit antraege.vorschuss_entscheiden ET une fiche Mitarbeiter accorde son PROPRE Vorschuss.

Où : supabase/migrations/20261107152800_*.sql:44, fonction app_state_vorschuss_garde : `if public.authorize('antraege.vorschuss_entscheiden') then return new; end if;`. Elle laisse passer sans comparer profiles.mitarbeiter_id du compte à antrag.mitarbeiterId. Côté client, antraege/repository.js antragBearbeiten ne compare pas non plus.

Scénario (données inventées) : un profil role/drole=lohn avec mitarbeiter_id='carl-c'. Son Vorschuss « beantragt » (mitarbeiterId carl-c) passe à « genehmigt » par update de state:sonstige_antraege. La garde l'accepte.

Preuve : banc src/__tests__/audit-komm-1111/s2-vorschuss-selbst-genehmigen-pglite.rouge.test.js sur m2/audit-komm-1111 @8f97703157 (base prod 32i @c15b37dde7).
- Témoin vert : Lohn accorde le Vorschuss d'anna-a.
- Cas rouge : Lohn accorde le sien → {"ok":true}, statut 'genehmigt' au lieu de 'beantragt'.

Proposition : dans la garde, si l'Antrag passe à genehmigt/abgelehnt et que antrag.mitarbeiterId = (select mitarbeiter_id from profiles where id = auth.uid()), lever 42501, derrière un interrupteur AUS (clé app_config + fiche docs/schalter), comme 428800. Même contrôle dans antragBearbeiten (porteur M2, module antraege). À vérifier aussi : Tausch « genehmigt » écrit par un profil non décideur, qui n'est jugé par aucune garde serveur (NON COUVERT).

