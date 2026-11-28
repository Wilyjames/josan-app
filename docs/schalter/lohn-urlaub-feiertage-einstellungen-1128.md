# Interrupteur `lohn:urlaub_feiertage_einstellungen_1128` — congés et fériés des réglages (28.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:urlaub_feiertage_einstellungen_1128"`. Seule la valeur `"an"` allume ; absente ou autre = AUS.
Lu côté client par `urlaubFeiertageEinstellungenAn` (src/modules/abwesenheit/urlaubFeiertageQuelle.js : `urlaubGenehmigtWirkung`, `feiertageZeitraum` dans wirkung.js) et côté serveur par `public.urlaub_hausfeiertage_lesen()` (migration 20261128420000, à poser AVANT d'allumer).
Décision de la propriétaire (28.11) : « Les congés ou fériés suivent les réglages dans l'app. » Décision du coordinateur : la seule vérité est la liste Lohn › Konditionen (`state:lohnsaetze.zuschlaege.feiertage`, celle du 1004) ; A12 n'entre pas. **Seul le coordinateur allume.**

| AUS (aujourd'hui) | `"an"` | Bancs |
|---|---|---|
| Qui lit `state:lohnsaetze` (lohn.saetze_lesen) décompte selon la liste des réglages. Qui accorde sans la lire (Teamleiter, Verwaltung) décompte sur le calendrier codé (Hessen), **sans le dire**. La fonction SQL rend 42501 et n'est jamais appelée. | Sans `state:lohnsaetze`, le client lit la liste par `urlaub_hausfeiertage_lesen()` (dates seules ; droit existant `sonder.antrag_urlaub`, profil actif non Mitarbeiter ; 42501 sinon) et décompte selon elle. Si cette lecture échoue : calendrier codé, mais DIT (avertissement + `feiertageUngelesen: true`). | `src/__tests__/urlaub-land-vertrag-1128/urlaub-feiertage-einstellungen.test.js`, `…/hausfeiertage-lesen-pglite.test.js`, `…/regle-actuelle-hessen.test.js` |

Un congé déjà décompté garde `genommen` et `tageListe`. Hors de la clé : le « pris effectif » affiché (`urlaubGenommenEffektiv`) se recalcule avec la liste du jour (question posée à la propriétaire).
Retour en arrière : supprimer l'entrée (la fonction reste, 42501).
