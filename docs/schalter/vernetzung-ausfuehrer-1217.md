# vernetzung:ausfuehrer_1217

**Clé** : `read_from["vernetzung:ausfuehrer_1217"]` = "an", **avec** la maîtresse `concept:vernetzung_1217` = "an". La clé est AUS par défaut. Lot V5 de la VERNETZUNG (`docs/ablaeufe-1217/VERNETZUNG.md` ④).

**Profil** : Büro mit Zwilling-Regler — „Mein Zwilling“, Karte „Aufträge des Zwillings“ (Ja, Nein, Einspruch, Rückgängig); die Aufträge-RPC nur fürs Büro, kein Mitarbeiter-Konto. Rechte unverändert.

**Ce que fait la clé** : les exécuteurs communs des niveaux 2, 3 et 4.

- **Registre des gestes** (`src/lib/vernetzung/gesten.js`). Les lots V6.* y enregistrent chaque geste : `entwurf`, `ausfuehren` (la fonction de dépôt citée par la dissection), `rueckgaengig`.
  - Le plafond est dit, jamais silencieux : sans `ausfuehren`, « Kein Ausführer: höchstens Stufe 2 (Vorschlag) » ; sans `rueckgaengig`, « Kein Rückgängig: höchstens Stufe 3 (nach Ja) ».
- **`stufeHandeln`** (`src/lib/vernetzung/ausfuehren.js`) agit selon le niveau `wirksam` du lecteur unique, plafonné par le geste :
  - **0** : rien ;
  - **1** : signal (l'appelant garde sa cloche) ;
  - **2** : brouillon, ordre `vorschlag`, aucune écriture métier ;
  - **3** : brouillon et « Ja » ; l'écriture vient seulement après le Ja ;
  - **4** : ordre exécuté après le délai d'Einspruch (24 Std. par défaut, 1 à 168), avec Rückgängig ;
  - **5** : V12 seulement (plafonné à 4 ici).
- **Serveur** : migration ÉCRITE `20261217120400_vernetzung_auftraege.sql`, avec son inverse.
  - Table `zwilling_auftraege`. Le serveur **revérifie le niveau** par `vernetzung_stufe` (22023 si trop haut). Une clé d'unicité par fait.
  - RPC réservées au Büro : anlegen, lesen, Ja, Nein (vaut Einspruch pendant le délai), erledigt, Rückgängig.
  - `vernetzung_tick()` (service_role) passe les ordres échus à `faellig`. Le job pg_cron « vernetzung-tick » (toutes les 15 min) est **écrit sous garde** dans la migration : sans pg_cron, rien n'est posé et un avis le dit. La coordination l'applique.
- **« Aufträge des Zwillings »** : carte dans « Mein Zwilling » (MeinZwillingD1). À l'ouverture, les ordres échus s'exécutent ; boutons Ja / Nein / Einspruch / Verwerfen / Rückgängig ; heures en heure de Berlin.

**Ce que la clé ne fait PAS** :
- aucun geste réel n'est enregistré par V5 : c'est le travail de V6.* ;
- clé AUS : `stufeHandeln` ne lit rien, n'appelle rien et rend `{ lief: false, grund: "aus" }`. Chaque appelant fait alors comme hier.

**Choix notés** :
- l'exécution d'un ordre échu se fait côté client, à l'ouverture de « Mein Zwilling » : le geste est une fonction de dépôt client. Le serveur ne fait que garder l'ordre, le délai et l'état ;
- le niveau 4 exige un `rueckgaengig`, sinon le geste est plafonné à 3.

**Retour en arrière** :
- clé absente → rien ;
- l'inverse retire le job pg_cron (s'il existe) et les fonctions. La table reste (nie löschen).

**Bancs** (UTC et Europe/Berlin) :
- `src/lib/vernetzung/__tests__/ausfuehrer-v5.test.jsx` (11), avec un geste témoin ;
- `ausfuehrer-v5-pglite.test.js` (4) : états, niveau revérifié, tick, droits, garde pg_cron, inverse.
