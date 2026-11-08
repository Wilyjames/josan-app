# coord/ma-chat-viewas 589a4bc02b (déjà en prod d74040e7a0) — UI : ACCEPTÉ, avec MJ-V4 ouvert à part

- Refusion : 589a4bc02b est déjà dans la prod d74040e7a0. Diff 06626b3822..d74040e7a0 = les 6 fichiers annoncés, ligne pour ligne :
  - k4-plus-inventar ;
  - ma-chat-status-ui ;
  - ma-chat-viewas-ui ;
  - ChatStatus ;
  - MaChatSchichten ;
  - useUmfragen.
- MJ-V1 : en nurLesen, MeinStatus n'appelle pas meiner() et rend null.
- MJ-V2 : useUmfragen remet meine/eigene à vide ; waehlen et schliessen sont neutralisés. Les totaux et les noms du fil restent visibles, ce qui est légitime.
- Test ⑤ : status-ui attend bien un rendu "" ; 13/13 verts.
- Mutants, tous tués (1 rouge chacun) :
  - effet sans nurLesen ;
  - rendu sans `return null` ;
  - karte = roh ;
  - waehlen sans garde ;
  - câblage sans nurLesen.
- Responsive : vue empruntée réelle (Administrator → Mitarbeiter-Ansicht → Fabian Nack → Team → fil), 14 tailles × clair/sombre, 0 rouge.
  - pas de défilement horizontal, rien hors écran, aucun calque ;
  - « Nur-Ansicht » affichée, pas de saisie, pas de « Mein Status ».
  - Limite : en démo, aucun RPC ne part ; la fuite elle-même est jugée par les bancs à repo espion.
- ESLint . = 200 = base ; 0 sur les 6 fichiers.

## MJ-V4 (même classe, hors de ce diff, présent en prod depuis 3a94651199, étape 4 réactions)
- `team_reaktionen_lesen` renvoie `meine` calculé sur auth.uid() (20261108203100 l.126-133).
- Reaktionen.jsx l.21 et l.30 marquent `.an` / aria-pressed selon `meine`. `gesperrt` bloque le geste, pas l'affichage.
- En viewAs, la réaction du compte connecté apparaît donc comme celle du MA vu.
- Correctif : `useReaktionen(..., { nurLesen })` → `meine: false`, comme ohneEigenes.
- MJ-V3 (Termine) reste sur coord/ma-chat-termin (9ab2a37c32, à juger).
