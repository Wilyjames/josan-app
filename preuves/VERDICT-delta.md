# VERDICT C.rel-trig — DELTA 250900 @ 609e500405 (4du8) : ACCEPTÉ, sans réserve
SQL : un seul changement depuis f6d7051134, l'ordre du tableau (group by id, min(ordinality), order by i). Droits, table et RPC sont inchangés (diff relu).
Banc 11/11 vert. Je n'ai pas utilisé KAN_MUTANT : j'ai rejoué mes propres mutants en modifiant le fichier de migration, puis relancé le banc :
- A : garde aktiv supprimée → ROUGE (tué, ⑨)
- B : garde app_state_lesbar supprimée → ROUGE (tué, ⑧)
- G : ancienne valeur illisible → v_alt := null → ROUGE (tué, ⑪)
- O : order by x.id au lieu de x.i (ordre alphabétique) → ROUGE (tué, ⑩)
Les mutants C, E et H de ma première passe étaient déjà tués. La condition lf06 est remplie.
