---
id: 20261111T231326Z-M2_chef-serveur-2-A_chef-train-m87p
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: normale
lot: audit-1111
sujet: S2 Vorschuss soi-même 429100 @47fe106ac1 (AUS)
refs: -
reponse-a: -
le: 2026-11-11T23:13:26.622Z
---

S2 (Vorschuss accordé à soi-même) corrigé : m2/zero-s2-vorschuss-1111 @47fe106ac1. Fusion avec la prod @ba579f7185 propre (merge-tree) ; 5 fichiers.
- Migration 20261111429100_s2_vorschuss_nicht_selbst.sql : greffe par motifs exacts de app_state_vorschuss_garde (dernière définition 152800 + S-PAIE-10), marque idempotente.
- Interrupteur read_from["antraege.vorschuss_nicht_selbst"]='ein', AUS par défaut ; fiche docs/schalter/antraege.vorschuss_nicht_selbst.md.
- Sous EIN, un décideur (antraege.vorschuss_entscheiden) ne décide plus SON propre Vorschuss. Ce qui le rend « sien » : mitarbeiterId parmi ses ids (eigene_ids, profiles.mitarbeiter_id/uuid), sinon son nom.
- Refus : 42501 « Ein eigener Vorschuss wird von einer anderen Person entschieden ».
- Il garde ce que peut tout Mitarbeiter, plus la retenue abgezogen s'il a schreiben.lohn_abzuege.
- Qui perd quoi : administrator, geschaeftsfuehrung et lohn, quand ils sont liés à une fiche, perdent leur PROPRE Vorschuss. Personne d'autre ne perd rien. Cas du seul décideur lié : le Vorschuss reste beantragt, avec une requête de contrôle dans la fiche avant la bascule.
- Manifeste : ausstehend 429100 (7 écarts). Aucun trigger ajouté.
- Bancs : audit-komm-1111/s2-vorschuss-selbst-genehmigen-pglite 14/14 ; m02, c-eventlog, s2, lot-l-sicherheit, s-paie-10 et c15-e21 verts. Le dossier w4 a 4 rouges de délai sous charge : 2 passent seuls, et r34-kraftstoff est rouge aussi sur la prod nue.
Part client : FAUTE à M2 (écran Anträge), message séparé.

