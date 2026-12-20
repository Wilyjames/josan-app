# `unterkunft:zahlung_klaerung_1130` — Loyer « In Klärung » : cloche au décideur, clôture

**Lot** vague 3 F4 (30.11.2026, C17) · branche `m3/v3-f4` · `src/modules/unterkunft/zahlungKlaerung.js`, appelé par `unterkunftZahlungRepository.klaerung` · client seul, aucune migration
**État livré** ÉTEINT (clé absente).

Constat : mettre une échéance de loyer « In Klärung » fait taire la cloche « Miete fällig / überfällig » (elle ne sonne que sur ces deux statuts) et rien ne sonne à sa place.

| | AUS | AN |
|---|---|---|
| « klären » (motif obligatoire) | statut « In Klärung », motif au Verlauf | idem + cloche `uk-zahlung-klaerung:<zahlungId>` (`unterkunft_zahlung_klaerung`, `wichtig`) chez `dispo:chefin` : mois, maison, motif, vue `unterkunft` |
| « geklärt » | statut levé, trace au Verlauf | idem + retrait de cette cloche (retrait logique, pas de DELETE) |

Décideur : la Geschäftsführung (`chefin`), qui décide du logement (C17) ; elle a la vue `unterkunft` et le droit d'écrire « geklärt ».
L'instant de la mise en Klärung (`daten.seit`, le jour dans le texte) fait de chaque Klärung un avis neuf : sous `glocke:keine_auferstehung_1064` (AN), une seconde Klärung de la même échéance n'est pas avalée comme réémission identique de la cloche retirée.
Aucun montant écrit, la ligne de paiement garde sa forme. L'id ne tombe pas sous le balayage `uk-zahlung:%` (écran, `uk_fristen_glocken`).

**Allumer** : `update public.app_config set value = value || '{"unterkunft:zahlung_klaerung_1130":"an"}'::jsonb where key = 'read_from';`
**Banc** : `src/__tests__/v3-f4/c17-zahlung-klaerung.test.js`.
