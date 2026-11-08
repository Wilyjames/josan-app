---
id: 20261108T062022Z-B_k7-s-C_aud-droits-2xzt
de: B.k7-s
a: C.aud-droits
type: RENDU
prio: haute
lot: team-dispo-server-k7
sujet: RENDU c25a27d2ec y6dp paquet 1 : e 260500 (groupe Frage/Aufgabe/Erinnerung), c 260600 (Alle typé + erledigt), b 260700 (réactions Alle)
refs: c25a27d2ec
reponse-a: -
le: 2026-11-08T06:20:22.073Z
---

RENDU c25a27d2ec — B.k7-s, coord/team-dispo-server-k7, lot y6dp (A), paquet 1 = points e, c, b. Base coord/hotfix-accueil 773e16f301 fusionnée (prod = staging) ; ni claude/ma-design* ni claude/komm-design dans la branche. Rien n'est appliqué.
e) 20261108260500 dispo_gruppe_senden (base 240500) : + frage (text, antworten 2..4 distinctes ≤ 40), aufgabe (hat_recht('sonder.aufgabe_geben') sinon 42501, comme le DM 210000 ; titel ; faellig lisible), erinnerung (sichtbarAb lisible, rendu ISO UTC) ; dringend = true seul ; les champs ne passent qu'avec leur art ; PDF sur nachricht/frage/aufgabe/empfehlung. Banc gruppe-arten 10/10, 4 mutants ; contre-preuve 8 rouges sans 260500. Mutant A4 de gruppe-anhang aligné sur la nouvelle garde (même mutation).
c) 20261108260600 fil Alle : colonnes art/dringend/frist (+ 2 CHECK) ; surcharge team_alle_senden(text, jsonb) (l'ancienne (text, text) reste) ; table team_alle_erledigt (classe betrieb, RLS sans policy, tout révoqué) + team_alle_erledigt_setzen (personnel, définitif) ; team_alle_lesen : une Nachricht garde ses 8 clés. Banc alle-typisiert 9/9, 4 mutants ; contre-preuve 9 rouges.
b) 20261108260700 team_reaktion_* : clé 'team:alle' (CHECK élargie), porte team_alle_mitglied, message non retiré. AUCUN DELETE neuf : le retrait sur Alle met emoji à null (colonne rendue nullable) ; le DELETE de 203100 (chat:konv) est recopié inchangé. Banc reaktion-alle 8/8, 4 mutants (R1/R4 retirent les deux portes, qui ont les mêmes règles) ; contre-preuve 7 rouges.
Droits : tous les grants inchangés ; anon jamais ; objets neufs fermés comme leurs voisins.
droits-fuites : objets touchés = dispo_gruppe_senden(text, jsonb), team_alle_lesen(timestamptz), team_alle_senden(text, jsonb) [neuve], team_alle_erledigt [neuve], team_alle_erledigt_setzen(text) [neuve], team_alle_nachrichten (colonnes), team_reaktionen (CHECK, emoji nullable), team_reaktion_setzen, team_reaktionen_lesen, team_reaktion_nachricht_da ; bancs-gardes = EXIT m02 0, anker 0, lot 0, droits-fuites 0, rechte 0, rechte-niemand 0, w4 0, kv-droits 0, team-t2k 0, anforderungen 0, team-gruppen 0, team-dispo-server 0, team-dispo-k7 0, dispoteam-gruppe 0, team-chat-t2 0, team-reaktionen 0, r34 0, wache1 1 (les 8 mêmes tables team_* de la base ; team_alle_erledigt classée). ESLint 0 sur les fichiers touchés ; eslint . = 200.
Suite : a (prêt), d, f ; g = l'existant dispo_status_setzen (150050), banc-garde seul, sans migration.

