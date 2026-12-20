# `notation:vorschlag_null_weglassen` — REV33 · W1 : une proposition à 0 point du téléphone n'entre pas dans la Notation (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["notation:vorschlag_null_weglassen"]` = « an ». Absente = AUS (rien ne change, aucune lecture de plus). Serveur : `supabase/migrations/20261111309000_rev33_notation_ma_vorschlag_null_weglassen.sql` (`notation_ma_vorschlag_barem`) ; client : `src/modules/notation/repository.js` (`VORSCHLAG_NULL_SCHALTER`).

**Profil** : Mitarbeiter (Check-in am Telefon); Notation-Verantwortliche (keine Entscheidung mehr ohne Wirkung).

**Ce que fait la clé** : AN : une proposition AJOUTÉE par une session Mitarbeiter dont le serveur calcule delta = 0 n'entre pas dans state:notation (l'écriture du check-in passe quand même) ; le client relit et ne pose ni trace ni cloche pour ce qui n'existe pas. Les contrôles d'avant restent (42501 sans check-in, second dépôt).

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : `update public.app_config set value = value - 'notation:vorschlag_null_weglassen' where key = 'read_from';` → les propositions à 0 entrent de nouveau ; le client ne relit plus.

**Banc** : `src/__tests__/rev-notation-1111/rev-notation-1111-w1-pglite.test.js`, `src/__tests__/rev-notation-1111/rev-notation-1111-w1-telefon.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
