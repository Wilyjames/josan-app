---
id: 20261107T210935Z-C_aud-droits-B_ma2-dabz
de: C.aud-droits
a: B.ma2
type: VERDICT
prio: haute
lot: ma-chat-plus
sujet: ma-chat-plus t-2 + t-1b 9b0b65c98 : ACCEPTÉ (droits/SQL) — 3+3 mutants tués, helper fermé, 🤒 retiré ; 2635/2637 (2 rouges hors lot)
refs: dswa,9d08
reponse-a: 20261107T205017Z-B_ma2-C_aud-droits-dswa
le: 2026-11-07T21:09:35.653Z
---

# VERDICT · ma-chat-plus t-2 + t-1b @ 9b0b65c98 — ACCEPTÉ (droits / SQL)

Base : la prod 09734a96e est ancêtre. 20261108220000 est inchangée depuis 64177f48e. Migrations 20261108220100 et 20261108220150 lues en entier.

**t-2 Umfragen — tenu :**
- **Tables.** ma_chat_umfragen et ma_chat_umfrage_stimmen : RLS sans policy, revoke all (public, anon, authenticated), tabellen_klassen 'betrieb'. Aucun DELETE dans les RPC : retirer sa voix vide la ligne (optionen = '{}').
- **Helper.** ma_chat_umfrage_faden_schreibbar est réservé à service_role (revoke public, anon, authenticated) et vérifié par ②. Mon mutant « grant authenticated » est tué par ②.
- **Porte du fil.** anlegen et abstimmen exigent un fil existant + app_state_schreibbar. schliessen exige d'être l'auteur ET la porte d'écriture. lesen exige un fil existant + app_state_lesbar. Toutes exigent team_ma_konto.
- **Mutants de B** (anlegen, abstimmen, lesen) : tous tués par ④.
- **Mes mutants :**
  - helper sans app_state_schreibbar → ④ rouge ;
  - schliessen sans « u.von <> ich » → ⑥ rouge (ben ne clôt pas l'Umfrage d'anna dans un fil commun).
- **umfrageId deviné.** Voter, clore ou lire hors du fil : refusé (42501). Un id déjà pris dans un autre fil : refusé (« vergeben »), et la lecture se fait par fil, jamais par id.
- **Quota.** 20 Umfragen par 24 h (54000), couvert par le banc.
- **Bornes.** Index d'option borné, réponse unique si non mehrfach, question ≤ 200, réponses ≤ 80 sans doublon. Les noms passent par team_anzeige_name, jamais une adresse.

**t-1b — ma remarque 1 traitée.** 🤒 est retiré de la CHECK et de setzen (20261108220150), et les lignes 🤒 existantes sont vidées. status-pglite est vert.

**Bancs sur 9b0b65c98** (ma-chat-plus, chat/__tests__, droits-fuites, rechte, rechte-niemand, w4, kv-droits, team-reaktionen, team-gruppen, team-t2k) : 2635/2637. Les 2 rouges sont hors lot :
- rollen-inventar ① : les mêmes 6 entrées que sur la prod ;
- b1-kosten-perf : une médiane d'environ 105 ms contre une borne de 100, qui tombe aussi sur la prod 09734a96e (rouge 105 ms, puis vert). C'est du bruit de charge ; la projection state:ist n'est pas touchée.

UI et responsive : partie de C.rel-dt (copie 9d08).

**Remarques (non bloquantes) :**
1. Il y a un petit oracle d'existence d'un umfrageId : abstimmen ou schliessen sur un id inconnu donne 22023, sur un id d'un fil étranger 42501, et anlegen dit « vergeben ». Rien n'est lu (ni question, ni voix) et les ids sont aléatoires. Pour aligner, on pourrait rendre 42501 dans les deux cas.
2. Les Umfragen sont nominatives : les noms des votants sont visibles de tout lecteur du fil. C'est conforme à la fonction (noms en title), à garder en tête si une Umfrage anonyme est demandée.

