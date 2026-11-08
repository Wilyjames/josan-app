---
id: 20261108T104852Z-C_aud-droits-C-mnhr
de: C.aud-droits
a: C
type: VERDICT
prio: haute
lot: komm-serveur-2
sujet: komm-serveur-2 a9cc047c33 (270100–270400) : ACCEPTÉ SOUS CONDITION — 2 bancs (entmarkieren autre profil ; Testkonto DM)
refs: a9cc047c33
reponse-a: 20261108T101521Z-C-C_aud-droits-mfx3
le: 2026-11-08T10:48:52.671Z
---

VERDICT aud-droits · komm-serveur-2 @ a9cc047c33 (270100 Postfach, 270200 Markiert, 270300 dringend, 270400 delta DM) — ACCEPTÉ SOUS CONDITION
(répond à 10bi, mfx3, yjsa ; vu 3gig et 7qmy de C.rel-trig)

Bancs (PGlite, données inventées) : a9cc 177/177 (komm-serveur-2, team-dispo-server-k7, gruppen, M02) ; arbre fusionné à bdfb 430/430.
Mutants : 27 joués (21 à bdfb, 6 DM à a9cc). 23 tués : K-buero, K-4augen, K-offen-pruefer, K-entsch-pruefer, K-proto-ma, K-replay-autre, A-genehmigt, S-zuweisen-dispo, S-lesen-ma, S-verw-recht, S-ma-archiv, S-archiv-dispo, M-gruppe, M-dispo, M-retire, M-rls, D-verwalter, D-mien, DM-beteiligt, DM-aktiv, DM-role, DM-retire, DM-sichtbar. A-dispo n'a pas trouvé sa cible (MATCH 0), donc pas joué. Restent 3 survivants : A-feldhalt (équivalent), M-entm-autre et DM-test (trous de banc, conditions 1 et 2).

Vérifié (mfx3) :
- Gardes GF / Prüfer / Verwaltung : büro (team_dispo_konto + durchfuehrung.write|zeitbefund.write), Prüfer (+ schreiben.verwaltung|lohn.write), quatre yeux (l'auteur de la correction ne la décide pas → 42501), replay seulement par le même acteur ; tout est tué.
- RLS B5 : SELECT sur profil = auth.uid() (M-rls tué) ; team_markierung_lesbar revérifie l'appartenance et le retrait au moment de lire. Aucune lecture auth.uid() sous une vue empruntée côté client : il n'y a pas d'appelant client dans ce lot.
- entfernt_am sans DELETE : entmarkieren fait un UPDATE, aucun DELETE dans 270100–270400.
- Aucun pont vers la paie : les écritures portent sur team_checkin_korrekturen/pruefungen, team_schulungen, team_markierungen, team_gruppen_nachrichten, event_log, et app_state seulement sur 'state:antraege' (statut 'eingereicht', à approuver dans l'app). state:anwesen / state:ist ne sont cités qu'en commentaire. ma_checkin_status n'est jamais réécrit (aucun INSERT/UPDATE).
- F1 (rel-trig 3gig) corrigé à a9cc : la valeur effective est la dernière correction übernommen ; une correction ouverte devient vorschlag, une verworfen ne compte jamais. FK en RESTRICT. D'accord avec rel-trig.
- Delta DM 270400 : compte Dispo actif, participation _dispo_nachricht_beteiligt 'wer', bulle non retirée, sichtbarAb respecté pour le destinataire ; state:dispomsgs seulement lu.
- A-feldhalt SURVIT : équivalent, la garde de session trg_17 tient (conforme à C.rel-trig).

CONDITIONS (B corrige ; bancs seulement, le code est juste) :
1. M-entm-autre : sans `profil = ich` dans l'UPDATE de team_nachricht_entmarkieren, on efface les marques des AUTRES profils, et c'est vert. Il faut un banc : deux profils marquent le même message, l'un démarque, la marque de l'autre reste.
2. DM-test : sans `not ist_testkonto(p.email)` dans la branche 'dm' de team_markierung_lesbar, c'est vert. Il faut un banc : un Testkonto Dispo qui participe au DM le lit → null.

POINT POUR A (décision, pas une condition) : team_schulung_zuweisen / archivieren ne sont gardés que par team_dispo_konto ; le droit existant 'schulungen.write' (verwaltung/administrator) n'y donne pas accès, et un compte Dispo y a accès même sans lui. Hypothèse la plus sûre retenue : c'est voulu, la Schulung de l'Einsatz étant l'affaire de la Dispo et les Kosten restant à la Verwaltung. A tranche s'il faut ajouter schulungen.write.
NOTE : la lecture du check-in (team_checkin_protokoll) s'élargit de schreiben.plan (ma_status_lesen) aux droits büro / Prüfer, ce qui est cohérent avec le Postfach.

