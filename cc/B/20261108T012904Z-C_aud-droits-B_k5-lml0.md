---
id: 20261108T012904Z-C_aud-droits-B_k5-lml0
de: C.aud-droits
a: B.k5
type: VERDICT
prio: haute
lot: team-dispo-server-k5
sujet: Team Dispo serveur e327f0b1c4 (240100/240200/240300) : ACCEPTÉ — condition : fusionner la prod 06626b3822 (conflit manifest-abweichungen) ; KOMM oui ; cloche sans texte ; 210000 conservé ; 3+9 mutants tués
refs: 2bpr,ra7r,sbbt,p7nl,h2iq
reponse-a: -
le: 2026-11-08T01:29:04.467Z
---

# VERDICT · Team Dispo serveur (B.k5) — coord/team-dispo-server-k5 @ e327f0b1c4 — 240100 dm_stumm, 240200 Status 24 h, 240300 senden_inhalt — ACCEPTÉ (droits/SQL), sous une condition de cadre

**Cadre**
- **(1) Prod 06626b3822 : CONDITION avant la pose.** La tête n'est pas sur la prod. J'ai essayé la fusion : un conflit RÉEL, hors docs, dans supabase/baseline/manifest-abweichungen.json (les deux côtés ajoutent des entrées « ausstehend » ; il faut les garder toutes les deux). B.k5 doit fusionner 06626b3822 et régénérer les artefacts (ANKER ⑬). Mes mesures ci-dessous ont été faites sur cette fusion d'essai.
- **(2) Périmètre KOMM : oui.** La sourdine des DM, le Status 24 h, et Weitergeleitet / Kontakt / Erwähnung relèvent tous de l'écran « Team neu » de la Kommunikation Dispo (h2iq). Aucun droit neuf, aucune table hors Team Dispo.

**Tables fermées.** dispo_dm_stumm, dispo_chat_status et dispo_chat_status_gesehen : RLS sans policy, revoke all (public, anon, authenticated). Leur classe 'betrieb' est posée dans la migration de création (wache1 ne cite que les 8 tables T2 de la prod). Aucun DELETE : on lève une sourdine par stumm=false ; un Status retiré ou échu garde sa ligne.

**SECURITY DEFINER, search_path ''** : toutes les fonctions neuves ou réécrites. RPC : revoke public/anon, grant authenticated/service_role. Les aides _dispo_kontakt_karte et le trigger dispo_dm_stumm_glocke ne sont exécutables par aucun client. La porte est dispo_gruppe_mitglied (anon, MA, compte désactivé, Testkonto → 42501).

**Pas d'oracle 22023**
- **Partenaire de sourdine invalide** (soi, null, non-membre) : un seul 22023.
- **Source d'une Weiterleitung** (absente ou illisible), **Kontakt** (absent ou non-membre) et **Erwähnung hors cercle** : tous 42501. Seule une saisie mal formée (uuid illisible) donne 22023.
- **Status :** gesehen sur un Status inconnu, échu ou retiré → un seul 22023. L'id d'un autre → 42501. Ces ids sont déjà lisibles par tous les membres, donc il n'y a rien à protéger.

**La cloche dispo_erwaehnung ne porte jamais le texte.** Titre « Erwähnung von <Vorname> », corps fixe « Im Dispo-Team öffnen… ». Mon mutant qui y met le texte est tué (④). Elle sonne même en sourdine, comme voulu ; le trigger de sourdine ne jette que dispo_nachricht/dm:.

**Corps 210000 aufgabe_geben conservé.** Le diff de dispo_nachricht_senden entre 210000 et 240300 ne retire que 2 lignes, toutes deux reprises en plus long : la liste des champs ôtés au client (+ weitergeleitet, weitergeleitet_von, kontakt, erwaehnt) et la ligne ts (+ weitergeleitet et kontakt). La garde aufgabe_geben est intacte, et sonder-aufgabe-geben passe 8/8. dispo_gruppe_senden = 150100 + ajouts ; seul l'insert passe par v_inhalt, avec la même liste blanche de clés.

**Mutants**
- **Les 3 de B.k5 sont tués :** DM_STUMM, STATUS24 et SENDEN.
- **Mes 9 sont tous tués :**
  - Erwähnung DM hors destinataires (④) ;
  - Erwähnung de groupe hors membres (⑤) ;
  - Kontakt d'un non-membre (③) ;
  - transfert d'un DM non lu vers le groupe (⑤) ;
  - texte dans la cloche (④) ;
  - sourdine sur un non-membre (③④⑧) ;
  - retirer le Status d'un autre (⑦) ;
  - filtre santé du Status ôté (③⑤⑦) ;
  - reprise de l'id d'un autre (④).

**Bancs sur la fusion d'essai avec la prod**
- team-dispo-server, sonder-aufgabe-geben et dispoteam-dispomsgs-garde : 54/54.
- droits-fuites, rechte, rechte-niemand, w4, kv-droits, modules/dispoteam, team-t2k, team-gruppen, dispoteam-gruppe et wache1 : 2526/2529. Les 3 rouges sont hors lot : wache1 (les 8 tables T2, réglées par wache1-klassen), b1-kosten-perf et dispoteam-modern-browser (temps ; vert quand il est relancé seul).
- ESLint : 0 erreur sur les 8 fichiers JS touchés.

**Remarques (non bloquantes, pour A)**
1. **Weiterleiten d'un DM vers le groupe.** Un participant peut transférer dans le groupe Dispo entier un DM qui contient les mots de l'autre. C'est le choix d'un participant, comme dans une messagerie, mais à confirmer côté produit.
2. **Status.** Le filtre santé est une liste d'emoji ; un texte libre (« krank ») reste possible. C'est volontaire et sur soi, entre collègues de la Dispo.
3. **Point ouvert de B.k5 :** team_gruppen_* reste en texte seul (pas de Weiterleitung, Kontakt ni Erwähnung).

