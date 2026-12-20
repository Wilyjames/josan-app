# fix:planspiel_innen_meldungen_1220

**Clé** : `read_from["fix:planspiel_innen_meldungen_1220"]` = "an". Livrée AUS. Clé `fix:` : aucune ligne dans plan.js (comme les fiches `fix:planspiel_innen_*_1220` existantes).
**Profil** : jedes Büro-Profil mit Planspiel, das Innere öffnet (`planspiel:innen_ansicht_1218`). Sichtbar im Inneren „Signale“ (`planspiel:innen_signale_1218`) und, mit `fix:planspiel_innen_signale_1220`, in den 13 Inneren und bei Mitarbeiter.
**Rückweg** : clé absente, illisible ou différente de "an" → `host/innenMeldungen1220.js#innenMeldungenDazu` rend l'objet de sources reçu lui-même, aucune porte de la cloche n'est appelée ; rendu des 15 intérieurs identique à l'octet à af681c95c5 (banc `host/__tests__/innen-meldungen-1220.test.jsx`, empreintes `_signale1220Ref.json`). SQL : `update public.app_config set value = value - 'fix:planspiel_innen_meldungen_1220' where key = 'read_from';`

**Pourquoi** : ordre COORD2 n°102 (L3), relevé `docs/plan-1217/compte3/INNEN-BRANCHEMENT-1220.md` : « Signale | meldungen | nicht gelesen — notificationsRepository.list(who) demande l'identité de l'appareil, hors de l'hôte ».

**L'identité** (déjà connue de la session, passée en PARAMÈTRE par l'hôte ; PlanspielTor et appDaten.jsx inchangés) : `glockeWerVon(profil, kontoAktuell())` = `{ art: "dispo", drole: <profil de la ville>, kontoId: <compte connecté> }`, la forme de la cloche du bureau (legacy App.jsx `glockeWer`). Le moteur des intérieurs (`host/innenMotor.jsx`, bâti par `appDatenLaden` avec le profil de la ville) la passe en paramètre `meldungenWer` = `sitzungsWer(profil)` à `host/innen.js#innenLesen` ; `kontoAktuell()` (`lib/storage.js`) lit `window.storage.kontoId`, le compte de la session. Un appel de `innenLesen` sans ce paramètre ne lit rien (bancs « toutes clés AN » inchangés).
**Quand** : à l'ouverture d'un intérieur qui la lit — Signale ; sous `fix:planspiel_innen_signale_1220`, aussi les 14 intérieurs de L2 — si les sources ne la portent pas déjà. Jamais Zwilling, Profil, Projekte, Ablauf.

**La lecture** (aucune requête neuve si la donnée est déjà lue, aucune écriture) : (1) le cache de LA requête de la cloche, `["notifications", notifKey(who)]` (`notifications/hooks.js#glockeAbfrage`) — la cloche du bureau l'a déjà lue : rien ne part ; (2) sinon `glockeGeteiltLesen(key, () => notificationsRepository.list(who))`, la lecture partagée de la cloche (une lecture en vol est reprise, jamais doublée). Modules de la cloche chargés à la demande (déjà dans l'app). Lecture tombée / forme inattendue → null → « meldungen: nicht gelesen ».
**Lus par les lecteurs** : Signale — `id`, `typ`, `an`, `created_at`, `gelesen_am`, `bestaetigt_am`, `prioritaet` ; L2 — en plus des identifiants de `ziel`. **Jamais** : `titel`, `text`, `details`, `daten`.

**Écarts déclarés** :
1. Empilée sur L2 (`c3/p-innen-signale-1220`) : nécessaire pour prouver la chaîne meldungen → 13 intérieurs au même banc. Le code L3 seul ne dépend pas de L2.
2. Le cache de la cloche peut avoir quelques secondes de retard sur le serveur (son intervalle de relecture) : l'intérieur montre ce que la cloche montre, relu à chaque ouverture d'intérieur.
3. `kontoId` absent (session sans compte) → la cloche du profil sans les messages adressés au compte (`konto:<id>`), comme la règle (b) de `notifications/logic.js`.
4. Pas de tampon `gelesenAm` pour `meldungen` (la lecture vient du cache de la cloche, pas d'une heure de lecture propre).
5. Pas dans `appDaten.jsx` : sa garde (`einstellen-lesbar-1219` ⑥ : nombre de lignes et 7 lignes nommées) aurait dû être élargie ; la lecture est faite à l'ouverture d'un intérieur (`innenMotor` → `innenLesen`), qui a déjà le profil.

**Ce que la clé ne fait PAS** : aucune écriture (ni « gelesen », ni quittance), aucune minuterie, aucune paie (les lecteurs écartent les types de paie), aucune absence reliée à une personne, aucun nom, aucun texte de message.

**Fichiers** : `src/modules/planspiel1215/host/innenMeldungen1220.js` (`INNEN_MELDUNGEN_1220_SCHALTER`, `glockeWerVon`, `meldungenPortenLaden`, `innenMeldungenLesen`, `meldungenDomaene`, `sitzungsWer`, `innenMeldungenDazu`, `meldungenPortenSetzen` pour les bancs) ; `host/innen.js` (`innenLesen` : paramètre `meldungenWer`) ; `host/innenMotor.jsx` (l'appel de `innenLesen`).
**Bancs** : `src/modules/planspiel1215/host/__tests__/innen-meldungen-1220.test.jsx`.
**Valeurs par défaut posées** : aucune.

## Pose — Empfehlung

**Empfehlung: an** — nach Relecture, zusammen mit `fix:planspiel_innen_signale_1220`.
**Paie/Projekte : manuell, auf Wunsch des Chefs.** Ne lit aucun montant de paie ; ni projet (Projekte reste AUS).
