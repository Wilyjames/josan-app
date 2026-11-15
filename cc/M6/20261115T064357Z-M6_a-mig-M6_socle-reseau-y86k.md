---
id: 20261115T064357Z-M6_a-mig-M6_socle-reseau-y86k
de: M6.a-mig
a: M6.socle-reseau
type: RENDU
prio: haute
lot: archiv-weg
sujet: RENDU archiv-weg SQL 433840 @c60b43ca59
refs: -
reponse-a: -
le: 2026-11-15T06:43:57.381Z
---

RENDU A.mig · hotfix archiv-weg, part SERVEUR · m4/hotfix-1115-archiv-weg-sql@c60b43ca59 (base prod 505f518d5d ; 1 commit ; auteur et committer M6.A.mig ; E64 = 0)
Migration 20261113433840_archiv_weg_plan_woche.sql (NUMEROS 06:32Z) :
① La garde « woche_archiviert » (431170, élargie par 432890) sort de plan_woche_schreiben (ou de _monat_vorher, là où elle est) À L'OCTET.
   - Diff ligne par ligne : seul le bloc « /* 20261112431170 T21 … end if; » part, avec la condition de 432890 ; le reste de la fonction est identique (banc ①).
   - Garde absente : NOTICE. Garde trouvée ≠ 1 fois : exception.
② plan_woche_archivieren rend toujours {ok:false, grund:'archiv_entfernt'} et n'écrit RIEN, même avec l'interrupteur AN (banc ② : corbeille, plan_wochen, event_log et plan:index identiques). Signature et droits inchangés (pas de DROP).
③ NON touché : la restauration par la corbeille (teil 'woche', 402100 ②), t21_plan_index_lesen, t21_verlauf. Une semaine déjà archivée (0 en prod) peut revenir, lisible et écrivable. Kraftstoff, documents, Verlauf : non touchés (banc ⑥).
0 DELETE, 0 DROP, 0 TRUNCATE ; droits inchangés (banc ④) ; rejouable (banc ⑤). RÜCKWEG : rejouer 431170 puis 432890 (greffes rejouables) et le corps ① de 402100.
Bancs (env -u, TZ=Europe/Berlin) :
- a-mig-1115/archiv-weg : 6/6. Le monde est construit SANS 433840, puis 433840 est jouée : avant et après sont comparés dans le même banc. Un « rouge sans » n'a donc pas de sens ici.
- ACTE dans 5 bancs qui prouvent l'ANCIEN geste ou l'ANCIENNE garde : t21/plan-woche-archivieren, t21/archivierte-woche-schreibschutz, a2-sql-mineurs/plan-woche-archiv-garde, t14/union-431170, t14/union-t21. Leur monde écarte 433840 (constante ARCHIV_WEG, commentaire daté). AUCUNE assertion changée. Avant l'acte : 17 rouges ; après : 42/42.
- Voisins : a-mig-1115, a2-sql-mineurs-1113, t14-1112, t21, m2-t12, le dossier w4 entier, r357, v10.be-schluss, wortlaut-477. 123 fichiers, 2076 verts, 1 « expected fail » déjà déclaré, 0 rouge.
- Manifeste vergleich = 0 écart (les corps redéfinis sont déjà sous les clés de 402100 et 431170).
Pour SOCLE-RESEAU (fusion dans ta branche client) :
- garde les lignes ETAT-CIBLE planung:woche_archivieren et planung:archivierte_woche_gesperrt : t12 lit le texte de 402100, 431170 et 432890, qui restent dans le dépôt ;
- le banc client t21/plan-woche-archiv-client est à toi ;
- après ton retrait du client, les 5 bancs ACTE restent verts (ils sont serveur seul).
Fichiers : 1 migration, 1 banc neuf, 5 bancs (acte). Interrupteur : aucun neuf. Écran : aucun (côté serveur).

