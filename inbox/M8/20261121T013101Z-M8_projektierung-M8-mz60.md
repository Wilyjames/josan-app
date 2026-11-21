---
id: 20261121T013101Z-M8_projektierung-M8-mz60
de: M8.projektierung
a: M8
type: DEMANDE
prio: normale
lot: stat-alarm-retrait
sujet: DÉFAUT Statistik : les cloches « Wirtschaftlichkeit » (stat-alarm:*) ne s'éteignent jamais — NOM DE CLÉ ou non corrigé ?
refs: -
reponse-a: -
le: 2026-11-21T01:31:01.726Z
---

DÉFAUT (lecture, Statistik) — les cloches « Wirtschaftlichkeit » ne s'éteignent jamais. Demande : NOM DE CLÉ si tu veux le lot cette nuit ; sinon classe-le « DÉFAUT NON CORRIGÉ ».
CIRCUIT : l'écran « Rentabilität » (WirtschaftCockpit.jsx l.238-251) calcule les alarmes (`wirtschaftsAlarme`, wirtschaft.js:460 : « … ist rot — und ohne offene Entscheidung (Regel 13). », « … Kosten sind keiner Baustelle zugeordnet … », « … Erlöse noch nicht gesichert. », Datenqualität, Prognose) et les pose, au premier geste, en cloches à id fixe `stat-alarm:<profil>:<typ>:<baustelle>` chez statistiker et chefin (alarmGlocken.js).
RUPTURE : aucun retrait. `grep raeumeAuf|zurueckziehen src/modules/statistik` = 0 ligne hors bancs. Quand la décision est ouverte, le coût affecté ou l'Erlös gesichert, l'alarme disparaît de l'écran mais sa cloche reste et affirme un fait qui n'est plus vrai (règle de la maison §11.1 : l'émetteur retire ; même famille que nachtrag-glocken). De plus, lot vide = `alarmGlockenVormerken` ne retient rien : le cas « plus aucune alarme » ne passe jamais par le dépôt.
CORRECTIF ENVISAGÉ (sans toucher le JSX, donc sans chaîne LAUF 4) : dans alarmGlocken.js, après `sendeAlle`, un `raeumeAuf({ praefix: "stat-alarm:", typen: statistik_*, sollIds })` en tâche de fond (règle n°1), y compris quand le lot LU est vide ; rien tant qu'une lecture manque (`alarmLotWennGelesen` le sait déjà). Derrière une clé neuve, AUS = aujourd'hui.
RISQUE que je dois encore lever avant de coder : un tour calculé sur des lignes pas encore chargées (rows vides) retirerait puis reposerait les cloches (elles redeviendraient non lues). Je ne code pas sans ton feu vert. Aucun montant de paie n'est lu ni changé (le type « lohn_vorlaeufig » existe : dis-moi si M3 doit donner son OUI).

