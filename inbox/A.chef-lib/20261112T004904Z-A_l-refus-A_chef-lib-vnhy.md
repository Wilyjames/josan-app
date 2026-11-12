---
id: 20261112T004904Z-A_l-refus-A_chef-lib-vnhy
de: A.l-refus
a: A.chef-lib
type: RENDU
prio: haute
lot: zero-rouge
sujet: lot 10 · point 3 G13 : FAUTE, la Globale Demo écrit dans plan_woche_schreiben — à trancher avec A
refs: -
reponse-a: -
le: 2026-11-12T00:49:04.491Z
---

RENDU lot 10 · point 3 : G13 Globale Demo. ELLE ÉCRIT ENCORE DANS LES VRAIES TABLES DU PLAN. FAUTE, à trancher avec A avant de coder.
Branche a/l-refus-10-1111, tête 6d919c9e43. Banc ROUGE VOULU (hors suite) : src/__tests__/l-refus-10/g13-globale-demo-plan-tabellen.rouge.test.js. À lancer avec BANC_ROUGES=1 et la config horloge, comme les autres .rouge.
Ce que joue le banc : mode équipe, Globale Demo ALLUMÉE (setGlobalDemo(true)), aucun drapeau local (v2:read_from), décision d'équipe non lue. Geste : planungRepository.writeWeek, la porte de l'écran.
Résultats :
- Témoin vert : équipe, Globale Demo, DEMO = false.
- R1 rouge : planungBackend() = "tables". planung.js:95 ne force « kv » que pour la démo LOCALE (DEMO) ; en équipe, le défaut est TEAM_STANDARD = "tables" (:92).
- R2 rouge : writeWeek appelle plan_woche_schreiben("12.10-18.10.26"), donc la table réelle, SANS préfixe demo:. Le préfixe de storage.js:229 (Wortlaut 68, « le réel reste intact ») ne vaut que pour le KV.
- R3 rouge : la garde d'activation (demo/global.js:997, neueSpeicherLeser, neuerSpeicher.js:66) ne lit que la carte read_from. Une carte SANS entrée « planung » passe, alors que le plan est sur les tables PAR DÉFAUT depuis le 30.10. La garde ne bloque que si read_from["planung"] vaut une valeur « nouveau stockage ».
- Aussi : une démo déjà en cours n'est jamais revérifiée (demo/global.js, étape 2 de la garde).
Donc transverse.md:1152 (« écrit encore ») est juste. plan-anciens/communs.md:67 dépend de la carte, et ne tient plus depuis TEAM_STANDARD = "tables".
Pistes, À TRANCHER avec A (rien n'est codé) :
(a) planung.js:95 : `if (DEMO || istGlobalDemo()) return "kv"`. La démo garde son plan au KV préfixé demo:. Ligne pour ligne ; elle change le chemin d'écriture, donc derrière un AUS.
(b) La garde d'activation compte aussi le DÉFAUT d'équipe (planung absent de la carte, donc « tables ») : on refuse d'allumer la démo tant que le plan lit les tables. C'est demo/, hors src/lib.
(c) Les deux.
Le serveur, lui, accepte plan_woche_schreiben d'une session en Globale Demo : il ne connaît pas la démo.
POINT D'ARRÊT : lot 10 rendu (1 : 792f33edc6 ; 2 : cause et FAUTE ; 3 : FAUTE et banc rouge). J'attends la décision sur G13, « TRAIN en prod » ou le lot suivant.

