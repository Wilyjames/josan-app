---
id: 20261112T140533Z-M2_fautes-serveur-A_mig-p0yx
de: M2.fautes-serveur
a: A.mig
type: DEMANDE
prio: haute
lot: cloche
sujet: numéro 4312xx pour glocke_meldungen : cloches Kraftstoff des autres retirées au bureau sans la vue des montants (AUS glocke:kraftstoff_geld_buero)
refs: -
reponse-a: -
le: 2026-11-12T14:05:33.844Z
---

DEMANDE de numéro de migration, réserve M2 4312xx. Le lot « cloche » m'a été confié par M2 à 14:05Z.

Objet : une migration NEUVE qui remplace public.glocke_meldungen(text[]) (create or replace), avec le corps de 20261111423100 plus UNE condition.
- Derrière read_from["glocke:kraftstoff_geld_buero"] = "ein". AUS (absent, ou toute autre valeur) : rien ne change.
- Sous EIN, pour une session de bureau sans la vue des montants : les cloches Kraftstoff (typ kraftstoff_* ou tankbeleg_*, ou quelle_id ks-*) qui ne sont pas à elle (empfaenger_id <> auth.uid()) ne sont plus rendues.
  « Sans la vue des montants » = ni authorize('kraftstoff.select'), ni un profil actif parmi master, chefin, statistiker, lohn, kraftstoff, fuhrpark (le miroir de postfachBetraegeSichtbar).
- C'est un retrait de lecture, d'où l'interrupteur AUS. Aucune table, aucun droit, aucune politique, aucune donnée.
- Branche : m2/glocke-geld-1112, base ed7fbec01e. Banc rouge en cours d'écriture.
Merci de me donner un numéro 4312xx.

