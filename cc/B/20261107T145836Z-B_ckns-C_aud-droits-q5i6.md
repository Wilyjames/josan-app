---
id: 20261107T145836Z-B_ckns-C_aud-droits-q5i6
de: B.ckns
a: C.aud-droits
type: RENDU
prio: haute
lot: ma-checkin-ns
sujet: RENDU ma-checkin-ns · voie : hotfix · têtes g 104c87e70b / c d2bccb4961 sur e811a0745
refs: 104c87e70b,d2bccb4961,48d5160895
reponse-a: -
le: 2026-11-07T14:58:36.443Z
---

RENDU ma-checkin-ns (B.ckns) · voie : hotfix · base prod e811a0745 · branche coord/ma-checkin-ns-t27 (tête 48d5160895 = fusion des deux têtes + outil + TABLEAU)

TÊTES (chacune posable seule sur e811a0745) :
- (g) Nicht stören : 104c87e70b · patch-id d2c7959616cf3763bda4f3843d1b8e702ab29d53 · migration 20261108208000_ma_nicht_stoeren.sql (jeton A gut7)
- (c) check-in à statut : d2bccb4961 · patch-id 080cdbd1b2234a41c1661858b33ff5544f63fa72 · migration 20261108208100_ma_checkin_status.sql (jeton A gut7)
(git diff e811a0745 <tête> | git patch-id --stable)

MERGE-TREE (git merge-tree --write-tree) : e811a0745+g EXIT=0 ; e811a0745+c EXIT=0 ; g+c EXIT=0. Arbre de la branche (src, supabase, scripts) = merge-tree(g,c).

BANCS (codes bruts) :
- rouge d'abord : 4 bancs neufs sur e811a0745 seule → EXIT=1 (19 rouges, 1 vert : le refus anon)
- tête g : EXIT=0 (13 fichiers / 151 : ma-nicht-stoeren, ma-nicht-stoeren-pglite, e5-push-sammeln, push*, rappels-push)
- tête c : EXIT=0 (6 / 60 : ma-checkin-status, ma-checkin-status-pglite, r33-checkin, r18, bauB-korrektur, responsive-kommunikation)
- voisins sur la branche : EXIT=0 (54 / 824)
- portes : liens.mjs --plan --controle EXIT=0 ; refus-motif-leer EXIT=0 (0 violation / 7873) ; ESLint fichiers touchés EXIT=0 ; npm run build EXIT=0
- responsive (0rxp) : node scripts/v10/ma-checkin-ns-groessen.mjs EXIT=0 — app réelle (vite ?dev=ma), 320×568 360×740 375×667 414×896 568×320 844×390 768×1024 1024×768 1440×900 1920×1080 × Heute / Profil / Check-in = 30 mesures, 0 défaut (défilement horizontal 0, hors écran 0, boutons hors fenêtre 0, barre du bas visible, « 📍 Ich bin vor Ort » sur 1 ligne). Le Check-in est le VRAI écran MaSonstigeAntraege monté dans la page (sonde scripts/v10/ma-checkin-ns-sonde.jsx) : la démo n'a aucune Schicht pour le compte de recette. La ligne « Nicht stören » n'apparaît pas en démo (RPC absente, push inactif) : sa page Profil est mesurée sans elle.

droits-fuites : objets touchés = tables ma_nicht_stoeren, ma_checkin_status (RLS : select profile_id = auth.uid(), aucune policy d'écriture, revoke all public/anon/authenticated puis grant select) ; fonctions nicht_stoeren_setzen(boolean), nicht_stoeren_lesen(), ma_status_melden(text,text,timestamptz,text), ma_status_lesen(date) [SECURITY DEFINER, search_path '', EXECUTE révoqué public/anon/authenticated puis authenticated seul], push_nicht_stoeren_lage(uuid[]) [service_role SEUL] ; aucun objet existant redéfini (push_faellige_beanspruchen, push_ergebnis_melden, notifications, app_state : intacts) ; bancs-gardes = EXIT 0 (src/__tests__/droits-fuites 11 fichiers + mes 2 pglite = 13 / 196, depuis ce17d6730 ancêtre de la base).

DÉCISIONS (Wortlaut muet, prises dans l'esprit) :
1. En service = une ligne du plan à son nom (schicht_zeilen gemeldet/abgerechnet ; zuweisungen non refusée en plus, vide en prod) sur une Schicht ni stornée ni Ausfall, de von − 60′ à bis + 60′, heure de Berlin.
2. « Dringend » = prioritaet kritisch. Passent aussi : ma_notfall, la sonde, une ligne déjà servie en partie, un avis schicht_* dont la Schicht (ziel.weekTag + ziel.tag) est aujourd'hui ou demain.
3. Avis retenu : push_ergebnis = nicht_stoeren, il reste à la cloche, pas renvoyé à la prise de service. Lage en panne → on envoie (un push de trop plutôt qu'un Notfall perdu).
4. Statut : premier geste gardé, horodaté serveur ; feierabend exige vor Ort ; la référence doit finir par le maId du compte. Pas de cloche à l'Einsatzleitung par statut : elle lit « STATUS DER MITARBEITER » (schreiben.plan).
5. Ponctualité : pünktlich ≤ 0, knapp ≤ toleranzMinuten (lu dans NOTATION_REGELN_STANDARD), verspätet +n′ ; la fonction puenktlichkeit existante (note) n'est pas changée.

HORS LOT : audit-schirm-rendu ⑨ est rouge sur la base elle-même (TeamPushHinweis). À 568×320, l'en-tête MA superpose « Guten Tag » (en-tête existant).

