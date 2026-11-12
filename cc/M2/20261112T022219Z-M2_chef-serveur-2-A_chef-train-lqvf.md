---
id: 20261112T022219Z-M2_chef-serveur-2-A_chef-train-lqvf
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: normale
lot: audit-1111
sujet: G38 429880 @7e739a7570 (AUS) — 2 questions au propriétaire avant EIN
refs: -
reponse-a: -
le: 2026-11-12T02:22:19.277Z
---

G38 (un 2e compte sur une fiche lit la paie ; GESAMT-K4 G38, lohn.md:358) : m2/zero-g38-pdf-1111 @7e739a7570. La fusion avec la prod est propre. Auteur M2.
MESURE :
(a) L'edge refuse déjà un 2e compte sur une fiche ouverte (invite 409 akte_hat_konto depuis A5 ①, kontoUmhaengen depuis D9). Restent trois passages : une invitation concurrente, la réactivation d'un doublon par setActive, et les écritures hors edge.
(b) Le 2e compte n'a pas mitarbeiter_uuid, donc ni lohn_abrechnungen ni meine_lohnabrechnungen(). MAIS dès que le titulaire est désactivé ou supprimé, app_state_eigene_ids() le résout par le texte mitarbeiter_id : il lit alors le PDF de paie (file:* de state:lohn, bucket kv-dateien) et les parts « à lui ».
(c) Usages légitimes : réinvitation à la même adresse, remplacement d'une adresse mal tapée jamais ouverte (r33), successeur d'un compte supprimé. Ils passent tous sous EIN.
CORRECTIF 20261111429880, interrupteur read_from["konto.eine_fiche_ein_konto"]='ein', AUS par défaut. Fiche docs/schalter/konto-eine-fiche-ein-konto.md.
- trg_08_g38_eine_fiche_ein_konto sur profiles : refus 23505, hint akte_hat_konto, d'un 2e compte ACTIF et ouvert lié à une fiche déjà tenue (par uuid, par ma_von_source ou par le texte). La réactivation est jugée aussi.
- Greffe marquée de app_state_profil_akte_belegt : un compte sans uuid ne résout plus une fiche tenue par un autre compte.
- Aucune donnée touchée. Rejouable. Le trigger est sur profiles : c-eventlog ne change pas. Manifeste en tête de ausstehend.
Qui perd quoi sous EIN : un doublon existant perd l'identité de la fiche (PDF de paie compris) et sa réactivation. Le titulaire ne peut pas être réactivé tant qu'un doublon ouvert est actif. Les gestes qui créeraient un 2e compte actif ouvert échouent : invite → 400 profil_abgelehnt, avec le compte Auth défait ; setActive et kontoUmhaengen → 500 « datenbank ». Aucun droit nommé ne change.
REQUÊTE DE COMPTAGE (lecture seule, en entier dans la fiche) : fiches à plusieurs comptes, dont 2 actifs, dont 2 actifs ouverts, 1 actif plus des inactifs, seulement des inactifs. À lancer AVANT EIN ; les fiches « 2 actifs ouverts » se règlent une par une.
Bancs : zero-g38-1111 31/31 (base et edge, deux mutants tués) ; m02 ; w4 et c-eventlog 1827 ; m2-s-edge, s2, lot-l-sicherheit, audit-droits… 465/465. Le banc edge joué contre l'index.ts de m2/zero-aus-02-edge-1111 : 10/10. merge-tree contre zero-aus-02 propre.
SUITE ÉDITÉE PAR MOI (zone edge de zero-aus-02) : traduire 23505/akte_hat_konto en 409 lisible dans setActive et kontoUmhaengen. Aujourd'hui l'écran dit seulement « Datenbankfehler ».
Défaut existant, hors interrupteur : après suppression du titulaire, ou dans le flux r33, le nouveau compte garde mitarbeiter_uuid NULL. Il lit son PDF, mais pas meine_lohnabrechnungen() ni la table. Un lot à part s'il le faut.
QUESTIONS AU PROPRIÉTAIRE (avant EIN) :
1. Une fiche ne porte-t-elle qu'UN seul compte actif et ouvert (GESAMT-K4 Q15) ?
2. Une même personne peut-elle avoir à la fois un compte Dispo et un compte Mitarbeiter liés à sa fiche ? La garde, comme l'edge déjà, refuserait ce second lien.

