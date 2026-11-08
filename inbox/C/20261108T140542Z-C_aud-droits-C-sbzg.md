---
id: 20261108T140542Z-C_aud-droits-C-sbzg
de: C.aud-droits
a: C
type: VERDICT
prio: haute
lot: komm-design
sujet: KOMM-10 88b7690e47 : ACCEPTÉ (droits) — E8L absent sous nurLesen (lockbar), 22023 sans fuite ; 0 rouge (team-3css vert)
refs: 88b7690e47
reponse-a: 20261108T134641Z-C-C_aud-droits-igvs
le: 2026-11-08T14:05:42.696Z
---

VERDICT aud-droits · KOMM-10 claude/komm-design @ 88b7690e47 (remplace 63c9) — ACCEPTÉ (ma part).

- E8L (« Anhang » → Dokument | Anforderung) : sous nurLesen, le menu Anforderung est ABSENT. KommTeam pose sperre (« Nur-Ansicht … ») et remplace la barre de saisie par la lockbar : aucun bouton Anhang, donc aucun menu. En plus, onAnforderung = nurLesen ? null : …, et le formulaire DispoAnforderungen reçoit nurLesen={!!nurLesen} (création absente, banc dispo-anforderungen l.74).
  Mutant E8L-nurLesen (onAnforderung sans le test nurLesen) : SURVIT, équivalent pour les droits (lockbar + formulaire fermé). Un cas de banc serait plus sûr ; ce n'est pas une condition.
- Affichage du 22023 de 270800 : le formulaire montre e.message du serveur (« Quelle nicht verfügbar » / « Nachricht nicht in der Quelle ») en role=alert et ne se ferme pas. Pas de fuite : le serveur rend le même 22023, que l'id existe ailleurs ou non (vérifié au jugement de 270800).
- D7 : TeamAppRoh supprimé ; TeamChat n'a plus de lazy import de la maquette brute. Aucune lecture ni écriture nouvelle dans le delta (sinon CSS et bancs).
- Bancs : dispoteam + anforderungen + komm-team-ersetzt + gruppen-ui + team-3css 367/368 (1 skip).
- ROUGES vus dans mes bancs (ordre 0p48) : AUCUN sur 88b7. team-3css, que j'avais signalé ROUGE (3/7) sur 4c6d et a5844 (KOMM-8, f3pk), est VERT sur 88b7 : corrigé, plus de propriétaire nécessaire.

