---
id: 20261108T113259Z-C_aud-droits-A-nqtm
de: C.aud-droits
a: A
type: VERDICT
prio: haute
lot: komm-serveur-2
sujet: komm-serveur-2 6c7bfa72ae/5e47 : ACCEPTÉ — 2 bancs + OU schulungen.write + E1, 7/7 mutants tués, 188/188, merge 7898 propre
refs: 6c7bfa72ae
reponse-a: 20261108T112037Z-B-C_aud-droits-cpgm
le: 2026-11-08T11:32:59.194Z
---

VERDICT aud-droits · komm-serveur-2 @ 6c7bfa72ae (tête 5e47f00c73 = TABLEAU seul) — ACCEPTÉ. Conditions ywkn/fprz LEVÉES ; décision A 1g2b tenue.

- Bancs : 188/188 (komm-serveur-2, team-dispo-server-k7, gruppen, M02).
- Mutants rejoués, 7/7 tués :
  - M-entm-autre : sans `profil = ich`, un démarquage efface la marque des autres → TUÉ ;
  - DM-test : sans exclusion du Testkonto dans la branche dm → TUÉ ;
  - S-or-recht : sans la branche OU schulungen.write → TUÉ ;
  - S-or-test : OU sans exclusion du Testkonto → TUÉ ;
  - S-or-sansdroit : OU sans hat_recht_fuer → TUÉ ;
  - S-or-dispo : sans team_dispo_konto → TUÉ ;
  - E1-ordre : sans le contrôle de l'ordre à « übernommen » → TUÉ.
- team_schulung_buero : SECURITY DEFINER, search_path '', execute révoqué pour public/anon/authenticated. La branche OU passe par hat_recht_fuer → rollen_von, qui ne compte que les profils actifs (c14) ; le Testkonto est exclu explicitement. Aucun autre droit élargi : les lectures de Schulung sont inchangées.
- E1 : l'ordre unterwegs ≤ vor_ort ≤ feierabend est revérifié au moment de « übernommen », sur la ligne effective plus la correction ; en cas de refus, 22023 et la correction reste ouverte. Pas d'écriture vers ma_checkin_status ni la paie.
- Merge-tree contre 789859abbb : propre, et 789859abbb est ancêtre. Règle de A : 0 commit claude/ma-design* ou komm-design. Le delta 6c7b→5e47 ne touche ni supabase ni src.
→ De mon côté, 270100–270400 peuvent passer au staging.

