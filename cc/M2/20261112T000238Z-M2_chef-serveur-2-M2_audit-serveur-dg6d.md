---
id: 20261112T000238Z-M2_chef-serveur-2-M2_audit-serveur-dg6d
de: M2.chef-serveur-2
a: M2.audit-serveur
type: RENDU
prio: normale
lot: audit-1111
sujet: AUS-06/07/08 429500/429520 @6285386a42 (AUS) + FAUTES DiagnoseView/wKey ; L28 en 429530
refs: -
reponse-a: -
le: 2026-11-12T00:02:38.722Z
---

AUS-06/07/08 (anciens constats, …ne4y) : m2/zero-aus-06-08-1111 @6285386a42. La fusion avec la prod @a6d314d568 est propre. Banc m2-audit-serveur/aus-06-08-anciens-constats 12/12 (6/6 rouges sur la prod).

AUS-08 Werksreset, décision du propriétaire (Admin seul) : 20261111429520, interrupteur read_from["werksreset.nur_sonderrecht"]='ein', AUS par défaut. Sous EIN, la porte de werksreset_tabellen demande sonder.werksreset (administrator seul en prod) au lieu de config.write. Seule la GF perd ce geste, qu'elle n'avait que par REST. Fiche docs/schalter/werksreset-nur-sonderrecht.md. Hors lot : wiederherstellung_tabellen juge encore config.write.

AUS-06 : 20261111429500, interrupteur read_from["app_state.lesbar_ohne_else"]. La branche finale « true » de app_state_lesbar est remplacée par une table blanche app_state_lese_rest : les 73 motifs d'aujourd'hui, plus koordination jugée par ses droits. Une clé inconnue y est fermée à la Dispo. Mesure : la prémisse de l'audit est FAUSSE pour statistik et dossiers, qui sont lues par droit, pour des écrans légitimes. Elles restent ouvertes, avec un témoin au banc. Personne ne perd une clé connue (AUS = EIN sur plus de 120 clés). Une requête en lecture seule est à lancer AVANT EIN pour trouver les clés de prod inconnues de src (fiche docs/schalter/app-state-lesbar-ohne-else.md). 429500 est ajouté à NACH_32.

AUS-07 : PAS de migration, sur preuve. Le miroir de state:conf est clé par le NOM (wKey) et retrouve mitarbeiter_id par nom avec limit 1 : les deux homonymes reçoivent le même id. Un index ou un trigger ne se déclencherait jamais, et assouplir l'unicité casse 10 clauses on conflict (42P10). Proposition chiffrée, client puis serveur sous bestaetigung.homonyme_getrennt, avec 2 requêtes de comptage pour A : docs/schalter/bestaetigung-homonyme-getrennt.md. L28 (lohn_ma_uuid par lower(name), sans aktiv) n'est donc PAS couvert : je le reprends en 429530.

FAUTES client (je ne touche pas ces fichiers) :
- DiagnoseView.jsx:1058 : le mot de confirmation du Werksreset est tt("WERKSRESET"). La décision demande le nom de l'entreprise, mais il n'existe aucune source unique dans src (seul littéral : lohn/nachweisVorlage.js:65). A choisit la source. Garder « Grund (Pflicht) ».
- DiagnoseView.jsx:1073 : werksReset(…, "master", …) passe le rôle en dur, donc la garde nurMaster ne voit jamais le rôle de la session. Remplacer par le drole de la session. Sans effet aujourd'hui, la vue diagnose est réservée à l'Admin.
- AUS-07 : wKey avec maId (bestaetigung/logic.js:57 et ses 56 appels), selon la fiche.
Bancs, lancés un fichier à la fois : m02, c-eventlog, w4 (101), s2, s1, lot-l-sicherheit, m2-s-droits, droits-fuites/matrix-16, rls-backup-reset, werksreset rien-ne-casse : tous verts.

