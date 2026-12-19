# `notation:dispo_ohne_stellungnahme` — B15 · K26.7c : la vue Dispo de la Notation sans le texte de la Stellungnahme (fiche rattrapée, C · AUDIT-CLÉS 19.12.2026)

**Clé** : `read_from["notation:dispo_ohne_stellungnahme"]` = « an ». Absente = aujourd'hui ; indépendante de `notation:dispo_zusammenfassung` (K26.7d). Serveur : `supabase/migrations/20261113433620_b15_notation_dispo_ohne_stellungnahme.sql` (table b15_433620_zusatz, déclencheur trg_96_b15_notation_stellungnahme, greffe de `e7_notation_dispo_schalten`).

**Profil** : Disposition-Profile ohne Notation-Menü (lesen die Notation nur zusammengefasst).

**Ce que fait la clé** : AN : ajoute `stellungnahmen.*.text` et `stellungnahmen.*.schuldfrage.*.begruendung` à la règle « ohne » de spec.dispo (projection de state:notation) — le rapport et la justification de faute ne sont plus servis à ces profils ; le détail des bewertungEreignisse reste (pas de « 0/N »).

**État prod (relevé COORD 19.12 05:32Z)** : an.

**Rückweg** : Immédiat : `update public.app_config set value = value - 'notation:dispo_ohne_stellungnahme' where key = 'read_from';` — le déclencheur retire exactement les chemins qu'il a ajoutés (sauf si K26.7d est AN : ils lui sont confiés). Complet : rejouer 20261113432970.

**Banc** : `src/__tests__/t42-sql/b15-notation-ohne-stellungnahme-pglite.test.js`.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Aucun calcul de paie lu ni modifié par cette clé.

_Fiche écrite après coup à partir du code lecteur et de son en-tête (sources citées ci-dessus) ; elle décrit, elle ne change rien._
