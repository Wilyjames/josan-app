# Interrupteur `lohn:freigabe_sperre_401_1122`. Une Freigabe tombée en 401 ne rouvre plus le verrou (22.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"lohn:freigabe_sperre_401_1122"`. Seule la valeur `"an"` allume ; absente ou autre (`""`, `"aus"`, `"ein"`, `true`, `"AN"`) = AUS.
Lu par `freigabeSperre` (`src/modules/lohn/repository.js`, constante `FREIGABE_401_SCHALTER`, via `schalterAn`). Interrupteur CLIENT, aucune migration.

## Pourquoi
n°678, cas ⑥ de l'audit E2 (source : fix/k3-sperre-failclosed @de6bf0a54f). `freigabeSperre` ne refusait une lecture tombée des Freigaben que si `leseFehlerFuer` répondait, sous S5 `lohn:freigabe_sperre_lesefehler`. Or un 401 (session morte) passe par `sitzungTotMelden` et ne pose aucun Lesefehler. Le repli `{}` donnait `null` : verrou OUVERT, même avec S5 à « an ». La fiche P27 et le banc t41-le-a disent ⑥ « tenu par S5 ». C'est vrai pour une panne réseau, pas pour le 401.

| AUS (aujourd'hui) | `"an"` | Banc |
|---|---|---|
| Lecture tombée en 401 : `null` (ou la phrase « freigegeben » si un miroir le dit). Le Büro peut écrire une heure sur un mois dont la paie est peut-être libérée. | Lecture tombée en 401 (`sGet` → `gefallen: "sitzung"`) : `freigabeSperre` rend la phrase du Lesefehler S5, mot pour mot : « Freigaben nicht lesbar (<mois>) — bitte neu laden ». L'écriture est refusée. | `src/__tests__/m8-nuit-1122/freigabe-401-failclosed.test.js` |

Inchangé, AUS ou AN : une lecture qui aboutit (vide → `null`, libérée → « Der Lohn ist freigegeben … ») ; une panne réseau classique reste l'affaire de S5 (refusée si S5 est à « an », `null` sinon). La clé neuve ne dépend pas de S5. Aucun montant n'est lu ni affiché.

## Réserve
- Le refus vient de la lecture faite par `freigabeSperre` elle-même. Si la session revit et que la lecture suivante aboutit, le verrou suit cette lecture.
- `freigaben()` prend un `aus` facultatif, passé tel quel à `sGet`. Sans argument (tous les autres appelants), la lecture ne change pas.

## Basculer
```sql
update public.app_config set value = value || '{"lohn:freigabe_sperre_401_1122": "an"}'::jsonb where key = 'read_from';
```
Retour en arrière : `value - 'lohn:freigabe_sperre_401_1122'`.
