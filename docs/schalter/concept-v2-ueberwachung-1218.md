# concept:v2_ueberwachung_1218 — V2 · la surveillance sans navigateur ouvert ; « nicht mehr gemeldet » ≠ « geschlossen » (concept 13.3, 14.7 ; plan 1217, V2-TERRAIN LOT R8)

**Clé** : `read_from["concept:v2_ueberwachung_1218"] = "an"` — AUS par défaut. Lue par le client (`src/modules/v2/ansicht/ueberwachung/schalter.js`)
ET par le serveur (`public.v2_ueberwachung_an()`, migration `20261218200000_v2_ueberwachung.sql`).

**Rückweg** : clé ≠ "an" → aucun écran, aucune lecture ; la file `zwilling_fakten` se ferme comme hier (colonne `ende` jamais écrite, aucun pouls) ;
`zwilling_ueberwachung_stand()` répond 55000. Inverse serveur : `supabase/rollback/20261218200000_v2_ueberwachung_inverse.sql` (corps d'avant
recopiés, colonne et pouls retirés, faits gardés).

**Profil** : Geschäftsführung (`tagesbericht_ablauf_konto() = 'leitung'`) ; onglet « Autonomie » de la Zwilling-Steuerung, sous la Selbstständigkeit
(`src/modules/v2/ansicht/V2Selbst.jsx` : seule la ligne de signature est complétée — `V2Selbst` enveloppe le noyau d’hier ; les lignes de V2-SELBST restent intactes).

## Serveur (migration additive)
- `zwilling_fakten.ende` : `nicht_mehr_gemeldet` (plus aucun témoin ne redit le fait — ce n'est PAS une résolution, 13.3 / R23 / E2-073) ou
  `geschlossen` (toute autre fermeture : une personne par `zwilling_fakt_schliessen`, la source relue — Netz, miroir), posée par le déclencheur
  `zwilling_fakten_ende` ; rouvert → fin effacée. Aucune porte de droits n'est redéfinie.
- `zwilling_melde_puls` : le dernier passage de chaque groupe mesuré par un navigateur (RLS, aucune politique).
- `zwilling_fakten_melden` : corps de 20261213730000 recopié à l'identique (banc), lignes « V2-TERRAIN R8 » seulement ; inverse gardé par md5.
- `zwilling_ueberwachung_stand()` : par source et groupe — dernier passage, ouverts, nicht mehr gemeldet, geschlossen, fermés avant la clé ;
  faits protégés exclus ; jobs `cron.job` + dernière exécution si lisibles (sinon « nicht gelesen »).

## Écran « Was läuft ohne offenen Browser? »
- Par Bereich (lu dans le nom du job) : les 53 jobs pg_cron des migrations (« am Server » : eingeplant / ausgeschaltet / nicht eingeplant, dernière
  exécution, statut) et les 3 producteurs qui ne tournent qu'avec un navigateur (Kompass, assistants, ordres « fällig » de la Vernetzung exécutés
  à l'ouverture de « Mein Zwilling »), chacun avec sa ligne de code.
- Bandeau : « Letzte Meldung eines Browsers: … Ob seither ein Browser offen war, ist nicht gemessen. » (le Kompass ne publie qu'en cas de
  changement : ce n'est pas un battement de présence).
- Befunde : « n nicht mehr gemeldet · n von einer Person geschlossen · n offen » ; « Nicht mehr gemeldet heißt nicht erledigt ».
- Hors ligne, refus, fonction absente : dits tels quels, jamais un 0.

**Hors lot (décision)** : exécuter les ordres « fällig » par une fonction serveur au lieu de l'ouverture de « Mein Zwilling » (sécurité, à trancher).
Aucune paie lue, aucun envoi, aucune donnée effacée.
