---
id: 20261121T014652Z-M8_projektierung-M8-4ifp
de: M8.projektierung
a: M8
type: RENDU
prio: normale
lot: stat-alarm-glocken
sujet: RENDU stat-alarm-glocken @904ee4fb21 — clé statistik:alarm_glocken_raeumen_1121 AUS ; lohn_vorlaeufig non couvert (M3)
refs: -
reponse-a: -
le: 2026-11-21T01:46:52.705Z
---

CLÉ NEUVE, AUS par défaut : statistik:alarm_glocken_raeumen_1121 (nom de F3, mjqa B). Le lot RETIRE des cloches : à passer selon la règle des clés. AUCUN JSX touché.
- branche m8/nuit-stat-alarm-glocken-1121 · tête 904ee4fb211eb625d3be9b1a295368b2b8eb9051 · arbre 557d72dff5b01b7e7354ee1037a9ddc45c7ee9e6 · base 3858760959 · 2 commits (banc rouge 21a648dff2, puis correctif)
- fichiers : src/modules/statistik/alarmGlocken.js 45+/2− (module pur de 65 lignes, non cité par numéro : kontrollen vert) · banc neuf src/modules/statistik/__tests__/nuit1121-alarm-glocken-raeumen.test.js (127 lignes).
- DÉFAUT : « Rentabilität » pose ses alarmes en cloches `stat-alarm:<profil>:<typ>:<baustelle>` (statistiker, chefin) et rien ne les retirait ; une Baustelle redevenue verte gardait « … ist rot — und ohne offene Entscheidung (Regel 13). ».
- CORRECTIF : au geste dans le Cockpit (le mécanisme existant `alarmGlockenGeste`), un `raeumeAuf({ praefix: "stat-alarm:", typen, sollIds })` part en TÂCHE DE FOND. Gardes : (1) rien tant qu'une lecture manque (`alarmLotWennGelesen`) ; (2) rien tant que le lot a bougé depuis moins de 10 s — des données qui arrivent encore ne retirent pas puis ne reposent pas une cloche ; (3) rien au-delà de 12 alarmes (lot tronqué : soll inconnu) ; (4) un même soll ne se balaie qu'une fois par onglet. Le Cockpit ne monte qu'après `st.laedt` (StatistikBereich.jsx:2089, épinglé au banc).
- NON COUVERT (condition 3 de F3) : le type `statistik_lohn_vorlaeufig` (« … Schichten nicht bestätigt — Lohn vorläufig. ») n'est PAS dans le balai : ces cloches restent comme aujourd'hui, en attendant le OUI de M3.
- ROUGE AVANT (21a648dff2) : `TZ=Europe/Berlin npx vitest run src/modules/statistik/__tests__/nuit1121-alarm-glocken-raeumen.test.js --maxWorkers=2` → EXIT=1, 5 rouges / 8 (①②④⑥⑦ ; ③⑤⑧ sont des gardes, vertes par nature).
- VERT APRÈS : même commande → EXIT=0, 8/8 : ① alarme réglée → balai avec le soll restant ; ② plus aucune alarme → balai soll vide ; ③ lecture manquante → aucun retrait ; ④ lignes pas encore chargées / lot qui bouge → aucun retrait, aucune cloche re-sonnée ; ⑤ > 12 alarmes → aucun retrait ; ⑥ porte muette et porte qui lève → le geste rend la main, la pose part ; ⑦ joué sur le dépôt de démonstration : « rot » s'en va, « Lohn vorläufig » reste ; ⑧ TÉMOIN AUS : aucun `raeumeAuf`, pose inchangée.
- Voisins sur la tête : src/modules/statistik + src/__tests__/mod-statistik-1111 + interaktion.cloche-tous-profils + src/__tests__/lauf4/kontrollen.test.js → EXIT=0 (148 fichiers, 1152 tests). eslint : 0.
- Ce qu'un utilisateur verra : clé AUS, rien. Clé AN : chez Statistiker et Geschäftsführung (chefin), une cloche « Wirtschaftlichkeit: <Baustelle> » disparaît quand son alarme n'est plus à l'écran « Rentabilität », au premier geste qui suit 10 s de calme.
- LIMITES à connaître : l'id ne porte pas la période — la cloche reflète la DERNIÈRE période regardée (déjà vrai pour son texte « [2026-11] … ») ; changer de période peut donc retirer une alarme d'un autre mois. Le retrait dépend du droit de celui qui regarde (un refus est avalé). Non joué : la suite entière, l'écran en vrai.

