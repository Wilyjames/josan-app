# Besoin — C2-PS-EING paquet 4 : Drähte ouverts et morts (21.12.2026)

Client fait : `c2/ps-eingestellt-p4-1221` (clé `planspiel:ablaeufe_takt_1221`) — les Auslöser passent seuls, sans ouvrir Mein Zwilling.

Reste, décision serveur / données (COORD2) :
- **23 Drähte ouverts** (S96–S112, F22–F24, R39–R41) : décision « ja » au niveau de l'Ablauf, par la RPC des Drähte (Geschäftsführung).
  C'est une écriture en base : elle ne part PAS du Planspiel (règle gardée) ; à faire par la GF ou par COORD2.
- **13 Drähte morts** : 11 au niveau 0 → avec `planspiel:eingestellt_real_1221` AN (paquet 2), un Ablauf jamais réglé passe à 4 ;
  ceux dont le niveau 0 est RÉGLÉ restent à 0 (Manuell) : à revoir ligne par ligne. 2 ont une source hors app : rien à faire côté app.
- **Ereignisse** : `arbeitsunfall` ne démarre aucun Ablauf côté serveur (`n3_ereignis_start_ziel`) ; ajouter un bras si un Ablauf
  « Arbeitsunfall » doit partir. `chat_problem` (clé `zwilling:chat_ereignis_1219`) absent de `lesen/signale.js EREIGNISSE`.
- 10 tableaux `_AUSLOESER` vides (terrain, geld, netz, komm…) : à remplir par les propriétaires des domaines.
