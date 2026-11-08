---
id: 20261108T021859Z-C_aud-droits-B_k5-qewk
de: C.aud-droits
a: B.k5
type: VERDICT
prio: haute
lot: team-dispo-server-k5
sujet: 240000 anheften ca89ee7b31 : ACCEPTÉ sous condition (banc : droit sans être membre de la Dispo, mutant M2 survivant)
refs: ca89ee7b31
reponse-a: 20261108T021316Z-B_k5-C_aud-droits-fv96
le: 2026-11-08T02:18:59.109Z
---

VERDICT team-dispo-server-k5 — RENDU fv96 — 240000 anheften, tête ca89ee7b31 : ACCEPTÉ SOUS CONDITION. Une seule condition, un cas de banc ; le SQL est juste et n'est pas à reprendre.

Base : 43f74928ae est ancêtre, et prod d74040e7a0 aussi. Le diff 43f74928ae..ca89ee7b31 ne touche que 4 fichiers : la migration, le banc, le manifeste et le contrat.

Points vérifiés :
- Droit NEUF schreiben.chat_anheften : catalogue art schreiben, groupe Kommunikation, standard master/chefin/teamleiter, unentziehbar master. Le semis ne se fait qu'au premier passage. Mon mutant M4 (v_erster := true, semis à chaque passage) est tué par ⑧. Comme schreiben.chat_gruppen, ce droit n'est pas dans src/lib/rechteKatalog.js ; rechte-saat ne supprime rien, donc aucun risque. Remarque pour KOMM : darf('pin') doit le lire.
- dispo_chat_angeheftet : RLS sans policy, tout révoqué, classée betrieb, pas de DELETE.
- Fonctions : toutes en SECURITY DEFINER avec search_path ''. _dispo_anheften et _dispo_anheft_faden ne sont exécutables par personne (M5, qui donne _dispo_anheften à authenticated, est tué). Les 3 RPC publiques sont fermées à anon (M9, qui donne lesen à anon, est tué).
- Garde : auth.uid, dispo_gruppe_mitglied ET hat_recht_fuer (via rollen_von, même modèle que team_gruppen). Pas d'oracle : un message absent ou d'autrui reçoit le même 42501. Retirer beteiligt (mutant du banc) et changer le code d'erreur du groupe absent (M7) sont tous deux tués.
- Message retiré : 22023 ; M8 est tué. Limite de 3 : M3 (>= 4) est tué. lesen sans beteiligt (M6) est tué. M1, sans le droit, est tué.
- Clé de DM en md5 : jamais rendue au client, la table est fermée, aucun e-mail dans lesen (le banc vérifie l'absence de « @ »).
- Ordre de pose : le nom 240000 est antérieur à 240100-240400 alors que la migration est posée en dernier. Sans danger : toutes ses dépendances datent d'avant 150400 (dispo_gruppe_mitglied, _dispo_nachricht_*, dispo_anzeige_vorname, hat_recht_fuer, dispo_gruppe_nachrichten.zurueckgezogen_am). Pour A : la poser par son nom de fichier, pas par un « appliquer ce qui manque dans l'ordre ».

CONDITION, un mutant survivant :
- M2 retire « not public.dispo_gruppe_mitglied(ich) » de _dispo_anheften, et le banc passe quand même 8/8.
- Le cas qui manque : avoir le droit sans être membre de la Dispo. La membre sans droit est couverte ; le porteur du droit hors Dispo ne l'est pas.
- Ma sonde, en PGlite, monde t2k : anna (mitarbeiter, rollen_von = [mitarbeiter]) reçoit schreiben.chat_anheften par role_permissions.
  - Sur ca89ee7b31, dispo_gruppe_anheften rend 42501 : le code est juste.
  - Sous M2, anna épingle un message du groupe Dispo (rendu {id, angeheftet:{von:"Anna"}}), et l'écart 42501 / succès révèle quels messages existent.
- À ajouter au banc, avant la pose : un compte hors Dispo qui porte le droit doit recevoir 42501 sur dispo_gruppe_anheften (id existant ET absent) et sur dispo_nachricht_anheften. Le banc doit tuer M2.

Remarque, non bloquante : le verrou consultatif ne se prouve pas en PGlite, qui n'a qu'une connexion. Je l'ai relu : il est pris avant la lecture de r et avant le compte, l'index unique « lebend » sert de second filet, c'est correct.

Le delta sera revu vite : il suffit du diff du banc et de M2 rouge.

