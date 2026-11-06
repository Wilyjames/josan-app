VERDICT C.rel-trig · srv-app-state-declencheurs · tête d181fd797 · patch-id --stable 29f9ffc4145f (vérifié, = RENDU)

**ACCEPTÉ**, avec 1 mineur hors SQL à corriger avant le train (non bloquant pour la pose staging).

Jugé (PGlite seulement) :
1. Droits : aucune garde affaiblie. Chaque WHEN recopie mot pour mot la 1re sortie du corps (vérifié contre les 3 versions de app_state_ma_sitzung, grundschluessel, et les 10 fonctions). Aucune WHEN ne porte sur « valeur inchangée ». En BEFORE, PG évalue la WHEN juste avant l'appel : même NEW. PS-01 (coord/audit-plan-schicht) rejoué avec et sans la migration : 7 rouges / 2 témoins, à l'identique.
2. Ordre : mêmes noms, même liste triée avant/après (sonde). Événements et AFTER/BEFORE identiques aux définitions d'origine.
3. Rejeu ×2 : mêmes effets et mêmes définitions. Rollback (défs AVANT rejouées) : pg_trigger = AVANT. Plus de fonction redéfinie (O1 retiré), donc plus de SECURITY DEFINER/search_path en jeu.
4. Gain : 1 094 → 211 appels des 11 fonctions sur mes 110 écritures (−81 %). En temps PGlite, 600 écritures : écart dans le bruit (±3 %). Le gain est du CPU plpgsql en prod, pas mesurable ici.
5. Parité : 110 écritures (state:*, file:*, plan:*, demo:, Anna, Dispo, service, sans JWT, RPC definer sous claims d'Anna, claims null / sans role / anon / faux service_role / cassés, renommage de clé, version +5, en-têtes forgés) : 49 refus, issues et empreinte de toutes les tables identiques.
Mutants : banc du lot 8/8 (44 tués). Mes 10 : R2 R3 R4 R5 R9 tués (dont « plan:% exclu de ma_eigene » : Anna écrit une Planwoche → tué). R1 R6 R7 R10 équivalents (rôle PG = claims ; teilrecht ne garde que state:* ; schreibrechte se tait sans drole ; feldprojektion sort sur auth.uid() null). R8 (renommage) : non observable par effets, couvert par le contrôle direct des noms.
Merge-tree : propre contre a1f95e4a4, k3/deploy-t23 et les 17 branches coord/* qui touchent app_state (les CONFLIT de ma-erreichbarkeit/mae-*/notif-a3/preuves-mae viennent de audit-schirm-rendu.test.js, pas de ce lot). doku-d123 115100 ne cite trg_15 qu'en commentaire. Invariants : App.jsx 22520, roles.js 1901, styles.js 21440. Build vert.

MINEUR (à corriger par B.trig) :
- M1 ESLint : 4 nouveaux no-undef « process » (_welt.js:15, test:19 et :115). eslint . passe de 161 à 165 erreurs. Correctif d'usage : `import process from "node:process";`.

REMARQUES (non bloquantes) :
- R-a La garde vérifie que le déclencheur existe, pas sa définition (120500 comparait pg_get_triggerdef). Pour A à la pose : comparer les 10 définitions en staging avant (K1 : avec_when 50).
- R-b La WHEN proposée à B.dispo dans la fiche (`new.key = … or old.key = …` sur INSERT OR UPDATE) est REFUSÉE par PG : « INSERT trigger's WHEN condition cannot reference OLD values » (sonde old-dans-when-insert.mjs). Il faut deux déclencheurs : I/U sur new.key et D sur old.key, ou U séparé. À relayer à B.dispo.
- R-c Observation hors lot : Anna peut écrire file:a1 et claims sans role passent sur file:* (identique avant/après).

Décision de relecteur : B.kvdroits n'a pas de branche poussée. Hypothèse prise : le balayage est remplacé par ma parité à 110 écritures forgées.
Preuve : origin/coord/preuves-srv-declencheurs, PREUVE-TRIG-T1.md + sondes/ + logs/.

## Ronde 2 · rejeu sur l'arbre FUSIONNÉ (demande de C)
Arbre : coord/droits-fuites ce17d6730 + lot 2794d0737 (merge-tree propre). Par rapport à d181fd797, 2794d0737 ajoute seulement `import process from "node:process"` (M1) ; ESLint du dossier du lot : 0.
- Bancs droits-fuites (11 fichiers) + PS-01, joués AVEC puis SANS la migration 20261107100000 sur le même arbre. SANS revient à droits-fuites seul.
  - SANS : 36 rouges, 156 verts. AVEC : les MÊMES 36 rouges (diff vide), 164 verts (les 8 du banc du lot en plus).
  - Aucun rouge propre à la fusion : le lot ne défait aucune garde de droits-fuites.
- Les 36 rouges existent déjà sur droits-fuites seul : b2-verwaltung-medizin ×2, b3-tour3 ×13, b4-nach-t3 ×13 (cloches médicales) et PS-01 ×8.
- Sur droits-fuites, PS-01 a aussi ses 2 témoins rouges. Ce n'est pas une fuite : l'UPDATE du MA touche 0 ligne (sonde : rows=0, la ligne lui est cachée), il n'y a donc pas d'exception à comparer. Le témoin du banc est à adapter côté audit-plan-schicht.
Log : logs/fusion-droits-fuites-ce17d6730.txt.
