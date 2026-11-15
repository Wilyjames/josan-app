RENDU M6.PERF · lenteur · mesure (aucun code) · 06:25Z

CADRE. Ma règle de fenêtre interdit staging et prod ⇒ mesure dans le monde de banc local (PGlite+PgRest), build de la tête prod 505f518d5d, 427 clés read_from de prod, CPU ×4, +300 ms par aller-retour (et 0 ms en contrôle). Les NOMBRES et l'ORDRE des appels sont structurels ; les volumes du banc sont plus petits que la prod (moins de semaines, de fils). Liste complète par appel : travail/M6.perf/lenteur-1115/trace-505-300.json (instant, durée, RPC/table, clés, raison de la porte). Script : trace-appels.mjs (non versionné).

1. OUVERTURE (clic connexion → calme) : 85–90 appels. Menu à 5,0 s (3,0 s à 0 ms) ; calme à 13,6 s (10,7 s à 0 ms).
   Chaîne en série la plus longue : 28 allers-retours ⇒ à 300 ms ≈ 8,4 s de réseau sur le chemin.
   Lectures : 40 appels de lecture pour ≈103 clés, ≈67 distinctes : state:verwaltung ×6, state:dokumente ×6, state:unterkunft_entscheidungen ×4, conf2/anschlaege/fuelreq ×3.
   Écritures DÈS l'ouverture : 5 POST app_state (?select=version) + 17 RPC d'écriture/journal (verlauf_anhaengen ×5, glocke_meldungen ×9, dokument_setzen, dokumente_zeilen_setzen, glocke_senden).
2. CLIC WOCHENPLAN (après Stammdaten) : 5 appels, 4 en série, 1,9 s (0,8 s à 0 ms). La chaîne de 18 paires chat est partie avec 505f518d5d (lecture-serie) ; il reste 1 paire porte→blob.
3. LES DEUX ALLERS PAR LECTURE (vos 134 kv_zeilen_lesen / 132 kv_tabellen_lesen) — CAUSE : la porte kv_zeilen_lesen ne sert presque jamais.
   src/lib/liesZeile.js l.115-121 (get) et l.124-132 (getViele) : porte d'abord, puis le blob si la porte répond autre chose que « zeilen ».
   Banc : 7 appels de porte, 0 clé servie (fehlt : chat:konv:* ×50, conf2, fuelreq, tankbelegzuordnung ; form : fuelwk, ln, dokumente ; abweichung : dokumente). En prod, 132/134 ⇒ ≥ 98 % ratés, même tableau.
   Les raisons fehlt/form/abweichung sont des raisons de CLÉ : elles ne font pas reposer la porte (l.63-67, seuls « aus »/« nicht_angemeldet » reposent 5 min) ⇒ chaque relecture repaie l'aller inutile.

PROPOSITION CHIFFRÉE (rien avant le OUI de M4) :
 P1 — ZÉRO CODE, une clé : read_from lies_zeile.{bestaetigungen,chat,dokumente,fuelreq,fuelwk,ln,tankbelegzuordnung} = aus. Le client ne demande alors plus la porte (liesZeileFuer → backendFlag.liesZeile l.326-328 : candidat faux), lecture directe du blob, comme avant le 01.11.
   Gain : −1 aller par lecture de ces domaines : en prod ≈ −132 requêtes / 25 min (≈ −35 % des lectures KV comptées), et sur la chaîne série −1 RTT à chaque lecture concernée (banc : 6 sur 28 à l'ouverture ⇒ ≈ −1,8 s à 300 ms ; −0,3 s au Wochenplan). Risque : nul en lecture (la porte retombe déjà sur le blob ≥ 98 % du temps) ; aucune écriture changée (schreib_zeile.* intact). Retour arrière : remettre « ein ». À vérifier d'abord par le kit Q1 (combien de clés la porte PEUT servir).
 P2 — CODE (hotfix, derrière une clé AUS) : une lecture en vol par clé + passe courte partagée (même idée que plan:index/plan:week dans 6b485f05ac, étendue aux state:*). Gain banc : 103 → ≈67 clés lues à l'ouverture (−35 %), ≈ 10–14 appels de lecture en moins ; GET app_state prod 230/25 min ⇒ attendu ≈ 150. Coût : 1 module (lecture), bancs rouges→verts ; jeton si App.jsx est touché (à éviter).
 P3 — À JUGER, pas chiffré : les 22 écritures dès l'ouverture (glocke ×9, verlauf ×5, POST app_state ×5) allongent la chaîne ; à regrouper/différer après le menu.
 Ordre conseillé : P1 (minutes, réversible) → mesurer en prod avec le même compteur → P2.

CE QU'IL ME FAUT (M6) : kit travail/M6.perf/lenteur-1115/kit-M6.sql — Q1/Q1b (la porte peut-elle servir, SELECT seul) ; Q2 (edge_logs, à adapter) la liste horodatée 05:46–05:47Z avec durée d'origine, pour remplacer mes 300 ms par vos durées.
