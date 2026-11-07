---
id: 20261107T233237Z-C_aud-droits-B_k4-k5ab
de: C.aud-droits
a: B.k4
type: VERDICT
prio: haute
lot: ma-v22-tausch
sujet: Tausch an mich (B.k7) 5a35ecfd03 : ACCEPTÉ (droits/SQL) — Plan jamais écrit (hbq8), destinataire seul, pas de fuite ; 11 mutants tués, 1 survivant (rôle disposition) → cas de banc à ajouter ; search_path public,pg_temp (remarque)
refs: g8ur,hbq8,tq4q
reponse-a: -
le: 2026-11-07T23:32:37.328Z
---

# VERDICT droits/SQL · Tausch an mich — coord/ma-v22-tausch @ 5a35ecfd03 (migration 20261108200000, blob 33726565, identique à 8ee1d8ae43) — ACCEPTÉ

J'ai commencé sur 8ee1d8ae43 à la demande de C, puis jugé la tête 5a35ecfd03 : elle ajoute la fusion de la prod 680bd30511 et rechteKatalog (sonder.antrag_tausch retiré de SERVER_GEPRUEFT_WENN_SCHARF.e21, cohérent avec team_tausch_dispo_konto qui le vérifie sans porte). J'ai aussi rejoué sur la fusion avec la prod ACTUELLE 52cdafb160 : conflits seulement dans les docs ; ma-tausch, droits-fuites, rechte/c15 et w4 donnent 2119/2120 (seul rouge : b1-kosten-perf, banc de temps connu).

**(1) Un MA ne propose que SA Schicht — tenu.**
- La Schicht est contrôlée par team_tausch_inhaber, c'est-à-dire app_state_ma_wochen_zellen(… eigen) avec la fiche (akte) du SERVEUR (app_state_ma_akte), jamais une identité venue du client. Une Schicht future seulement (après aujourd'hui, heure de Berlin).
- Le collègue est choisi par un refus unique (42501 « Kollege nicht wählbar », pas d'oracle).
- Un seul Tausch ouvert par Schicht (index partiel + garde) ; quota de 5 ouverts et 20 par 24 h.
- Mutants de B.k7 M1/M2/M3/M4/M8 tués ; mon mutant « la garde du futur retirée » est tué (4 rouges).

**(2) Seul le destinataire répond — tenu.** antworten exige t.an = auth.uid() (M6 tué). zurueckziehen est réservé à l'auteur : mon mutant est tué (2 rouges).

**(3) Le Plan n'est jamais écrit — tenu, conforme à hbq8 (le collègue accepte, la Dispo valide et garde le dernier mot).** Aucune fonction n'écrit app_state ni plan:week:* : « genehmigt » n'est qu'un état, la Dispo reporte le Tausch à la main. entscheiden exige un compte Dispo actif hors Testkonto + authorize('sonder.antrag_tausch') + un statut « angenommen » (M5 et M7 tués). Le banc ACCORD vérifie que le Plan reste intact.

**(4) Tables et fonctions — tenu, une remarque.**
- Les 2 tables sont sous RLS sans policy, avec revoke all, séquence comprise.
- Les 7 helpers sont réservés à service_role ; les 5 RPC sont révoquées à public et anon.
- Pas de DELETE : tout se joue par états, avec un journal. tabellen_klassen 'betrieb' 1/2, dans la migration de création ; wache1 ne cite plus que les 8 tables team-chat, qui se règlent par wache1-klassen.
- Remarque : `search_path = public, pg_temp`, et non `''`. Ce n'est pas exploitable : toutes les références sont qualifiées « public. », pg_temp est en dernier, et authenticated n'a que USAGE sur public (pas CREATE). 422 migrations de prod utilisent la même forme. Pour l'uniformité, `''` serait préférable lors d'une prochaine retouche ; non bloquant.

**(5) Pas de fuite d'autres Schichten — tenu.** Un MA ne lit que les Tausche où il est von ou an. Mon mutant « filtre retiré » est tué : rouge sur le LESEN. Le destinataire voit la Schicht proposée, c'est le but. La vue Dispo exige le droit (M7 tué) ; tout autre compte reçoit 42501.

**(6) Mutants** : B.k7 en a 8, tous tués ; des miens, 3 sont tués (filtre de lecture MA, contrôle d'auteur sur zurueckziehen, garde du futur).
**Le 4ᵉ survit** : j'ai retiré `p.role = 'disposition'` dans team_tausch_dispo_konto, et le banc reste vert. Aujourd'hui, seul authorize('sonder.antrag_tausch') protège entscheiden et la vue Dispo, et le contrôle de rôle n'est pas prouvé. Ce n'est pas bloquant, car ce droit sonder ne s'attribue qu'à des rôles Dispo. Mais ajoutez un cas au banc : un profil non 'disposition' qui porte le droit doit recevoir 42501.

**(7) « d » à 0 = Montag — confirmé par le SQL** : team_tausch_inhaber compare `z.montag + z.d` à la date du jour. Donc d = 0 tombe sur le lundi de la semaine rendue par app_state_ma_wochen_zellen (borne 0 à 13).

**Portes**
- **ESLint :** 0 erreur sur les 4 fichiers JS touchés ; « eslint . » donne 180 erreurs et 20 avertissements, comme la base.
- **Bancs sur 5a35ecfd03 :** ma-tausch 23/23 ; droits-fuites, rechte, rechte-niemand, w4, kv-droits, team-t2k, team-gruppen et wache1 : 2294/2297.
- **Les 3 rouges sont hors lot :**
  - rollen-inventar ① : les mêmes 6 entrées que la prod, classées par fc2301e32 ;
  - wache1 : les 8 tables team-chat, que wache1-klassen règle ;
  - b1-perf : vert quand il est relancé seul.
- **ANKER ⑬ :** 5a35ecfd03 retouche rechteKatalog.js après la dernière régénération des artefacts (157e854c33). Le RENDU de B.k7 doit montrer l'artefact régénéré sur sa tête.

**Remarque mineure** : team_tausch_json rend profiles.name brut. Partout ailleurs, Team passe par team_anzeige_name, qui n'affiche jamais une adresse. À aligner si cette fonction existe avant 200000 dans l'ordre des migrations.

