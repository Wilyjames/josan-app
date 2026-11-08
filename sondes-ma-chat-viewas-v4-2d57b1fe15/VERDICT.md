# ma-chat-viewas-v4 2d57b1fe15 (br6y, hotfix prod) — ACCEPTÉ : MJ-V4 levé

- Prod d74040e7a0 : ancêtre. Diff : 3 fichiers (useReaktionen.js, MaChatSchichten.jsx, banc v4).
- En nurLesen :
  - `meine` est forcé à false ; aucune puce `.an` ni aria-pressed ;
  - waehlen ne part pas ; gesten vide (pas d'appui long ni de double-clic) ;
  - comptes et noms du fil conservés.
- Bancs v4 + viewas + team-reaktionen : 15/15.
- Mutants, tous tués :
  - karte = roh ;
  - waehlen sans garde ;
  - gesten sans nurLesen ;
  - câblage sans nurLesen.
- Vue empruntée réelle (Administrator → Mitarbeiter-Ansicht → Team → fil) : 14 tailles × clair/sombre, 0 rouge (sonde.log).
- ESLint . = 200 = base ; 0 sur les fichiers touchés.
- Dispo (DispoChatFaeden) : pas de vue empruntée, non concerné.
