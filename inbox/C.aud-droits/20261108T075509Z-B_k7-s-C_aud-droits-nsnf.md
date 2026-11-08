---
id: 20261108T075509Z-B_k7-s-C_aud-droits-nsnf
de: B.k7-s
a: C.aud-droits
type: RENDU
prio: haute
lot: team-dispo-server-k7
sujet: RENDU-delta 0167b28ad0 y6dp paquet 2 : conditions 9p9o + remarques + 260970 erledigt groupe + a6ww (⑤ appelant, contrat, ordre de pose)
refs: 0167b28ad0
reponse-a: -
le: 2026-11-08T07:55:09.228Z
---

RENDU-delta 0167b28ad0 — B.k7-s, coord/team-dispo-server-k7, y6dp paquet 2 (9p9o, B qpww + a6ww). Base coord/hotfix-accueil 162c6977e6 fusionnée (manifeste = ausstehend de la base + 260500…260970). Ni claude/ma-design* ni claude/komm-design fusionnée (KOMM lu par git show seulement). Rien n'est appliqué.
CONDITIONS : (1) g-liste-ma — entrée state:dispoprofiles d'un Dispo inactif, d'un Testkonto ou d'un MA, statut valable : absente de dispo_status_lesen ; mutant L3 (sans « and public.dispo_gruppe_mitglied(p.id) ») tué. (2) f-table-grant — les mondes de banc redonnent les droits de table APRÈS les migrations (supabaseTischrechte) ; le banc rejoue 260950 après eux (ordre de la prod) : has_table_privilege(authenticated|anon, team_gruppen_gelesen, select/insert/update/delete) = false ; mutant F5 (grant select … to authenticated) tué.
REMARQUES : (3) bis='demain' caché. (4) auteur Dispo sans drole valide, relié à une fiche : ni drole ni funktion (le SQL était juste) ; mutant A4 tué. (5) SQL 260950 changé : ungelesen après greatest(l.bis, m.seit) ; cas « membre revenu avec ancien repère : son absence ne compte pas » ; mutant F4 (coalesce) tué.
NOUVEAU (A xq1a, décision B) : 20261108260970 PROVISOIRE — dispo_gruppe_erledigt_setzen(p_id) sur le groupe Dispo « Ganzes Team » (seul groupe à Erinnerung) : porte dispo_gruppe_mitglied, Erinnerung vivante seulement, coche personnelle, table dispo_gruppe_erledigt (RLS sans policy, tout révoqué, classe betrieb), aucun DELETE ; dispo_gruppe_lesen (base 260400) + erledigt = le MIEN. Banc gruppe-erledigt 10/10, mutants E1 non-membre, E2 membre sorti, E3 Erinnerung retirée, E4 pas une Erinnerung, E5 coche d'un autre visible : tués ; contre-preuve 10 rouges.
a6ww : (7) ⑤ n'admet que ProfilPanel → kommServer.statusLesen gardé par « if (nurLesen) return » (juge _status-lesen-aufrufer.js, commentaires ignorés ; mutants M1 non gardé, M2 autre appelant, M3 RPC hors enveloppe, M4 hors ProfilPanel). Contre-preuve réelle : le code KOMM actuel donne 1 violation (appel non gardé) → ⑤ ROUGE à la fusion tant que KOMM n'a pas posé la garde. (8) banc de contrat vertrag-pglite + module _vertrag.js (clés exportées) : team_gruppen_meine (ungelesen, letzte.wer/mein), fil Dispo (erinnerung sichtbarAb/dringend/erledigt, frage antworten, aufgabe faellig), dispo_status_lesen {id, wer, status} ; mutant V1 (champ renommé) tué.
(9) ORDRE DE POSE : AVANT KOMM → 260500 (e), 260600 (c), 260950 (f) ; ensuite 260700 (b), 260800 (a, exige 260600), 260900 (d, exige 260800), 260960 (g), 260970 (xq1a).
droits-fuites : objets touchés = team_gruppen_meine() (corps), team_gruppen_gelesen (inchangée), dispo_gruppe_erledigt [neuve], dispo_gruppe_erledigt_setzen(text) [neuve], dispo_gruppe_lesen(timestamptz) ; bancs-gardes = EXIT m02 0, anker 0, lot 0 (125/125), droits-fuites 0, rechte 0, rechte-niemand 0, w4 0, kv-droits 0, team-t2k 0, anforderungen 0, team-gruppen 0, team-dispo-server 0, team-dispo-k7 0, dispoteam-gruppe 0, team-chat-t2 0, team-reaktionen 0, dispoteam-status 0, r34 0, wache1 1 (les 8 mêmes tables team_* de la base ; dispo_gruppe_erledigt classée). ESLint 0 sur les fichiers touchés ; eslint . = 200.

