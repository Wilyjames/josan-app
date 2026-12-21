# fix:planspiel_innen_signale_1220

**Clé** : `read_from["fix:planspiel_innen_signale_1220"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js (comme les fiches `fix:planspiel_innen_*_1220` existantes).
**Profil** : jedes Büro-Profil mit Planspiel, das ein Inneres öffnet (Anträge, Baustelle, Berichte, Fahrgemeinschaft, Finanzen, Fuhrpark, Kommunikation, Kraftstoff, Material, Mitarbeiter, QM, Unterkunft, Verwaltung, Wochenplan). Wirkt nur mit `planspiel:innen_ansicht_1218` und der Clé des Inneren ; sichtbar nur, wenn die Quelle `meldungen` (Glocke) gelesen ist (siehe `fix:planspiel_innen_meldungen_1220`).
**Rückweg** : clé absente, illisible ou différente de "an" → `host/innenSignale1220.js#innenSignaleQuellen` rend l'objet de sources reçu lui-même et `#innenSignaleSektion` le modèle lui-même (rendu identique à l'octet à la prod af681c95c5 : banc `host/__tests__/innen-signale-1220.test.jsx`, empreintes sha256 de `_signale1220Ref.json` produites sur af681c95c5 par `scripts/c3-innen-signale-1220/ref.test.jsx`). SQL : `update public.app_config set value = value - 'fix:planspiel_innen_signale_1220' where key = 'read_from';`

**Pourquoi** : ordre COORD2 n°102 (L2), relevé `docs/plan-1217/compte3/INNEN-BRANCHEMENT-1220.md` (branche c3/innen-releve-1220) : 13 intérieurs disaient « signale: nicht gelesen », Mitarbeiter n'avait pas de section Signale lue. Le Chef : « Pourquoi les intérieurs ne sont pas bien branchés ? »

**La lecture** (aucune requête neuve, aucune écriture) : DÉRIVÉE de ce que lit l'intérieur Signale (`lesen/innen/signale.js`) — le catalogue V2 des signaux (`signale1216/signalPlan.js`, du code) et les messages en attente de la Glocke de la personne connectée (`quellen.meldungen`). Un message → son type V2 (`signalVon(typ) || neuVon("glocke:"+typ)`), la même règle que l'intérieur Signale. Filtre par domaine : un lecteur à liste `SIGNALE` reçoit les messages dont le type V2, le typ de la Glocke ou une source d'avant du type (`vorher` « regel:/glocke:<code> ») est l'un de SES codes ; Mitarbeiter : les messages qui visent la personne par identifiant (`an` = « ma:<id> », `ziel.maId`, `ziel.objekt` { art: "person", id }) ; Baustelle : par `ziel.baustelleKey` ou `ziel.objekt` { art: "baustelle", id }, ramené à l'id de l'hôte par la norme des maisons (`baustellenIndex`), dans la KW montrée. Sortie Mitarbeiter/Baustelle : `[{ code, titel, anzahl, objekte: [] }]` (aucun nom, aucun id de personne).
**Lus** : `id`, `typ`, `an`, `created_at`, `bestaetigt_am`, et dans `ziel` seulement des identifiants (`art`, `id`, `maId`, `baustelleKey`). **Jamais** : `titel`, `text`, `details`, `daten` (piège FALLE au banc).

**Écarts déclarés** :
1. « La carte Signale » est lue ici comme la source de l'intérieur Signale (catalogue + `meldungen`) : la carte des clés (`karte`) ne porte aucun signal en attente ; en dériver une file serait inventer. Sans `meldungen` lue → rien n'est posé → « signale: nicht gelesen » comme la prod (jamais 0). En prod af681c95c5 `meldungen` n'est pas lue (NICHT_HIER.meldungen) : l'effet visible de cette clé vient avec `fix:planspiel_innen_meldungen_1220` (L3).
2. La Glocke du bureau ne porte des messages « ma:<id> » que rarement ; une personne n'est reliée que par un identifiant du message, jamais par son texte. Baustelle sans `ziel` (aperçu de toutes les Baustellen) : la section reste celle d'avant.
3. Les liens objet (`objektId`, `anfrageId`, `fahrzeugId`…) ne sont pas dans un message de la Glocke : les compteurs sont justes, les signaux ne pointent pas encore vers un objet.

**Ce que la clé ne fait PAS** : aucune écriture, aucune minuterie, aucune requête au serveur, aucune paie (types lohn/vorschuss/gehalt ou destinés à lohn seul : jamais), aucune absence reliée (types abwesen/krank/urlaub : hors de cette lecture), aucun nom de salarié, aucun motif.

**Fichiers** : `src/modules/planspiel1215/host/innenSignale1220.js` (`INNEN_SIGNALE_1220_SCHALTER`, `signaleAusMeldungen`, `innenSignaleQuellen`, `innenSignaleSektion`) ; `host/innen.js` (une ligne dans `innenLesen`).
**Bancs** : `src/modules/planspiel1215/host/__tests__/innen-signale-1220.test.jsx` (+ `_signale1220Szene.js`, `_signale1220Ref.json`).
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an** — nach Relecture, zusammen mit `fix:planspiel_innen_meldungen_1220`.
**Paie/Projekte : manuell, auf Wunsch des Chefs.** Ne lit aucun montant de paie ; ni projet (Projekte reste AUS).
