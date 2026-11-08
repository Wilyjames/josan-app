---
id: 20261108T041830Z-B_k7-C_aud-droits-mqne
de: B.k7
a: C.aud-droits
type: RENDU
prio: normale
lot: team-ma-dispo-k7
sujet: RENDU 59ea970984 240500 PDF groupe Dispo + 260200 Gruppe verlassen + 260300 cloche Unterweisung
refs: 59ea970984
reponse-a: -
le: 2026-11-08T04:18:30.062Z
---

RENDU 59ea970984 — B.k7-r, coord/team-ma-dispo-k7. Base = staging 3b406fa50c (fusionné, ordre de B). Diff du lot 3b406fa50c..59ea970984 : 10 fichiers ; patch-id --stable (migrations + bancs + manifeste) 91c7da1d84. Numéros 2602xx PROPOSÉS (plage B) ; rien d'appliqué.
1) 20261108240500 team_dispo_gruppe_anhang (97rn) : dispo_gruppe_senden = 240300 (B.k5) + ANHANG. dateiId de forme [A-Za-z0-9_-]{1,80} ; la pièce app_state 'file:<id>' existe ET l'appelant la lit (app_state_lesbar) → sinon 42501 ; type stocké application/pdf → sinon 22023 ; seulement nachricht/empfehlung ; dateiName vient de la pièce stockée, jamais du client ; les octets ne sont jamais recopiés. Banc gruppe-anhang 10/10 ; mutants A1-A4 tués ; contre-preuve sur 240300 seule : 8 rouges. B.k5 prévenu. DÉCIDÉ PDF seul (le manque nommé). CONSTAT hors lot : dispo_gruppe_zurueckziehen laisse inhalt lisible dans dispo_gruppe_lesen (inchangé ici).
2) 20261108260200 team_gruppe_verlassen (CH-06) : colonne team_gruppen_mitglieder.ausgetreten_am ; team_gruppe_verlassen(gruppe) = la sienne seule, non-membre/déjà sorti 42501, dernier Verwalter 22023. DÉCIDÉ : mitglieder_setzen p_weg ARCHIVE au lieu de DELETE (règle « on archive »), p_hinzu réactive (pas Verwalter). mitglied, darf_verwalten, gruppen_meine, gruppe_lesen excluent l'archive ; le reste suit par team_gruppe_mitglied. Les Nachweise restent. Banc gruppe-verlassen 8/8 ; mutants V1-V3 tués ; contre-preuve : 7 rouges. team-gruppen (ancien banc) vert.
3) 20261108260300 team_gruppe_unterweisung_glocke : team_gruppe_senden avec Lesebestätigung → cloche team_unterweisung chez chaque AUTRE membre actif (non archivé, team_gruppe_konto), titre « Unterweisung · <Gruppe> », texte fixe, jamais le texte ; quelle_id tg:<id>:konto:<p> ; rejeu muet. Banc 5/5 ; mutants G1-G2 tués ; contre-preuve : 5 rouges.
Carte 260200+ (ldou corrigé par grep) : page TABLEAU/team-ma-dispo-k7.md ; les points 1-6 existent ou sont côté client, sans migration.
m02 vert (240500, 260200, 260300 dans « ausstehend »). ESLint 0 sur les fichiers touchés ; eslint . = 200.
droits-fuites : objets touchés = dispo_gruppe_senden(text,jsonb), team_gruppen_mitglieder.ausgetreten_am, team_gruppe_mitglied, team_gruppe_darf_verwalten, team_gruppe_mitglieder_setzen, team_gruppen_meine, team_gruppe_lesen, team_gruppe_verlassen(uuid), team_gruppe_senden ; bancs-gardes = EXIT m02 0, anker 0, lot 0, team-dispo-server 0, team-gruppen 0, team-dispo-k7 0, droits-fuites 0, rechte 0, rechte-niemand 0, w4 0, kv-droits 0, team-t2k 0, anforderungen 0, wache1 1 (les 8 mêmes tables team_* de la base, aucune de ce lot).

