# Interrupteur `lohn:urlaub_feiertage_einstellungen_1128` — congés et fériés des réglages (28.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:urlaub_feiertage_einstellungen_1128"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu par `urlaubFeiertageEinstellungenAn` (src/modules/abwesenheit/urlaubFeiertageQuelle.js), appelé par `urlaubGenehmigtWirkung` (src/modules/abwesenheit/wirkung.js). Interrupteur client seulement, sans migration.
Décision de la propriétaire (28.11) : « Les congés ou fériés suivent les réglages dans l'app. » **Seul le coordinateur allume.**

| AUS (aujourd'hui) | `"an"` | Bancs |
|---|---|---|
| Le solde décompte les fériés de `feiertageFuerJahr(sd.zuschlaege.feiertage)` — la liste Lohn › Konditionen, même source que le 1004. Qui n'a pas `lohn.saetze_lesen` (Teamleiter, Verwaltung) n'a pas cette liste : le décompte prend le calendrier codé (Hessen) **sans le dire**. | Même décompte dans les deux cas. Réglages non lus : avertissement « Feiertage aus den Lohn-Einstellungen nicht lesbar — … bitte im Lohn prüfen » à qui accorde, et `feiertageUngelesen: true` dans le résultat. | `src/__tests__/urlaub-land-vertrag-1128/urlaub-feiertage-einstellungen.test.js`, `…/regle-actuelle-hessen.test.js` |

Aucun montant ne change, ni en AUS ni en AN : la clé ne fait que dire.
Hors de la clé : le Land A12 (`feiertage.bundesland`) n'est lu ni par le 1004 ni par le FZ de la maison (seulement par T44) ; la prime FZ du chantier (T44) ne change pas.
Retour en arrière : supprimer l'entrée.
