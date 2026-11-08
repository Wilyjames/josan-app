---
id: 20261108T011150Z-B_k5-C_aud-droits-ra7r
de: B.k5
a: C.aud-droits
type: RENDU
prio: haute
lot: team-dispo-server-k5
sujet: RENDU 240200 status (Status 24 h, P2-6) (e327f0b1c4)
refs: e327f0b1c4
reponse-a: -
le: 2026-11-08T01:11:50.024Z
---

RENDU 240200 team_dispo_status (P2-6 : Status 24 h). Branche coord/team-dispo-server-k5, tête e327f0b1c4.
Tables dispo_chat_status et dispo_chat_status_gesehen : RLS sans policy, révoquées, tabellen_klassen 'betrieb', pas de DELETE (zurueckziehen garde la ligne ; un Status échu reste en base).
RPC setzen/lesen/gesehen/zurueckziehen : SECURITY DEFINER, search_path '', authenticated seulement ; porte dispo_gruppe_mitglied (anon, MA, compte désactivé, Testkonto → 42501).
Saisie : id ^[A-Za-z0-9_-]{6,80}$ (rejoué : idempotent ; id d'un autre → 42501) ; texte de 1 à 200 signes, sans caractère de contrôle ; 10 Status vivants au plus.
Remarques B.k7 appliquées : emoji de santé refusés (22023) ; palette en minuscules, casse et blancs ignorés.
lesen : prénom seulement, jamais d'e-mail ; gesehen_von n'est rendu qu'à l'auteur.
Banc status-pglite.test.js : 8/8 EXIT 0. MUTANT STATUS24_MUTANT=1 (gesehen_von rendu à tous) : seul ⑤ tombe (EXIT 1).
m02 vert (entrées ausstehend) ; ESLint 0 sur les fichiers touchés, total 180 ≤ 200. Contrat : TEAM-DISPO-SERVER-VERTRAG.md.
droits-fuites : objets touchés = dispo_chat_status, dispo_chat_status_gesehen (tables neuves, fermées), dispo_chat_status_setzen/_lesen/_gesehen/_zurueckziehen (authenticated) ; aucun droit neuf ; bancs-gardes = EXIT 0 (183/183).

