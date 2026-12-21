# planspiel:spiegel_1217

**Clé** : `read_from["planspiel:spiegel_1217"]` = "an". AUS par défaut. Elle est lue côté client seulement (hôte du Planspiel, carte `read_from` déjà lue).
Retour : clé absente ou différente de "an" → l'hôte ne pose rien : les ponts restent gris « nicht gemessen », la fiche est celle d'hier, à l'octet. Aucune migration, rien à défaire côté serveur.
N'agit que là où `concept:planspiel_1215` est « an ».

**Profil** : Nur Geschäftsführung (`chefin`) und Administrator (`master`) im Planspiel — Spiegel der Signale und des Kompass, nur lesend; andere Profile sehen nichts Neues. Rechte unverändert.

**Pourquoi** : plan de travail 17.12, lot A5 (après B4) — la ville lit les envois de signaux et la file du Kompass, en miroir de lecture seule ; les ponts deviennent réels.

**Ce que fait la clé** (aucune lecture neuve, aucune fonction serveur — garde-serveur : le Planspiel n'en ajoute aucune) :
- Les envois : le Verlauf du Netz déjà lu par l'hôte (`netz_zwilling_verlauf(28)`, `q.netzVerlauf`) — les Vorgänge que le Netz a ouverts sur un signal dans les 7 derniers jours (nombre, dernier). Le signal « glocke:<typ> » ou « ereignis:<x> » se lit sur la fiche `sig.<typ>`.
- La file du Kompass : l'état unique déjà tenu par le navigateur (`zustandStand()`, servi par `zwilling_fakten_lesen` au compte connecté, clé `zwilling:ein_zustand_1213`) — faits ouverts par règle (nombre, le plus ancien). La ville ne le relit pas : aucune sonnette de plus.
- Les ponts (Bedingungen) : ouverts tant que la file a un fait ouvert dans l'une de leurs règles (`BEDINGUNGEN.regeln`, stundenKette.js) ; « System » n'a pas de règle : reste « nicht gemessen ».
- La fiche d'un signal (`sig.<x>`) : « Vom Netz gesendet in 7 Tagen » et « Offen in der Liste (Kompass) » ; celle d'un pont : ses faits ouverts. Pas lu → « nicht gemessen », jamais 0.
- Geschäftsführung et Administrator seulement (`PLANSPIEL_LEITUNG`) ; ailleurs, rien n'est posé.

**Ce que la clé ne fait PAS** : aucun geste, aucune écriture, aucune lecture neuve, aucune sonnette, aucune donnée de personne ni de paie (profils protégés et règles lohn/abwesen/krank/urlaub/vorschuss exclus).

**Bancs** : `src/modules/planspiel1215/__tests__/spiegel/spiegel-a5-1217-pglite.test.js` (PGlite, arbre entier des migrations, les deux lectures réelles) et `spiegel-a5-1217-stadt.test.js` (la ville réelle chargée telle quelle), en `TZ=UTC` et `TZ=Europe/Berlin`.

## Pose N — Empfehlung (DOSSIER, 19.12.2026, ordre COORD 08:38Z)

**Empfehlung: an** — miroir en lecture seule de ce que l'hôte a DÉJÀ lu : aucune lecture neuve, aucune sonnette. Pas lu → « nicht gemessen », jamais 0 ; Leitung seule ; règles lohn/abwesen/krank/urlaub/vorschuss exclues ; hors R3.
**À allumer avec** : rien (la file du Kompass vient de `zwilling:ein_zustand_1213`). N'agit que sous `concept:planspiel_1215` (déjà « an » en prod).
**Rückweg** : `update public.app_config set value = value - 'planspiel:spiegel_1217' where key = 'read_from';`
**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucune donnée de paie, aucun projet.
