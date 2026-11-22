# Interrupteur `bestaetigung:gehalten_sie_1122`. Les textes de la porte de la réponse vouvoient le travailleur (n°256, 22.11.2026)

Lieu : `public.app_config`, ligne `key = 'read_from'`, entrée `"bestaetigung:gehalten_sie_1122"`. Seule la valeur `"an"` allume ; absente ou autre (`""`, `"aus"`, `"ein"`, `true`, `"AN"`), ou carte illisible = AUS.
Lecture : `gehaltenSieAn()` = `schalterAn(GEHALTEN_SIE_SCHALTER) === true` (`src/lib/schalterKarte.js`), dans un try/catch, repli `false`.
Code : `src/modules/bestaetigung/kollisionGehalten.js` (`antwortFehlerText`, donc aussi `antwortFehlerMeldung` et `wocheFehlerMeldung`).
Banc : `src/__tests__/m3-n256-gehalten-sie/gehalten-sie.test.js`.

## Le défaut

Aux points d'appel du travailleur (carte du plan, « Ganze Woche bestätigen », cloche), les 4 textes d'erreur de la porte de la réponse tutoyaient (« Deine Antwort », « dein Eintrag », « zu dir »). Règle du propriétaire : on vouvoie. Le fond du message ne change pas.

## AUS / AN

| Erreur de la porte | AUS (défaut, textes d'avant au caractère près) | AN |
|---|---|---|
| `Kollision: …` / `Kollision (veraltet): …` | Deine Antwort wurde nicht übernommen, weil der Plan inzwischen geändert wurde — bitte neu ansehen. | Ihre Antwort wurde nicht übernommen, weil der Plan inzwischen geändert wurde — bitte neu ansehen. |
| `Kollision (mehrdeutig): …` | Deine Antwort wurde nicht übernommen, weil dein Eintrag gerade von jemand anderem geändert wurde — bitte neu ansehen. | Ihre Antwort wurde nicht übernommen, weil Ihr Eintrag gerade von jemand anderem geändert wurde — bitte neu ansehen. |
| `Keine Berechtigung — … fremder Eintrag …` | Keine Berechtigung — diese Schicht gehört nicht zu dir. Bitte die Einsatzplanung fragen. | Keine Berechtigung — diese Schicht gehört nicht zu Ihnen. Bitte die Einsatzplanung fragen. |
| `Nicht gespeichert: … — der Server hat die Änderung nicht übernommen.` | Deine Antwort wurde nicht gespeichert — bitte neu ansehen und noch einmal antworten. | Ihre Antwort wurde nicht gespeichert — bitte neu ansehen und noch einmal antworten. |

Toute autre erreur garde son texte (AUS et AN). Les 4 constantes `ANTWORT_*` restent les textes d'avant ; les textes AN sont les constantes `ANTWORT_*_SIE`.

## Umlegen (staging d'abord)

```sql
update public.app_config set value = value || '{"bestaetigung:gehalten_sie_1122":"an"}'::jsonb where key = 'read_from';
```

## Retour (immédiat)

```sql
update public.app_config set value = value - 'bestaetigung:gehalten_sie_1122' where key = 'read_from';
```

Purement côté client : pas d'entrée dans `docs/schalter/ETAT-CIBLE.json` (seuls les interrupteurs lus par une migration y figurent), pas de migration, pas de SQL.

## Textes du module `bestaetigung` qui tutoient encore (relevés, NON changés)

- `src/modules/bestaetigung/kollisionGehalten.js` : plus aucun texte servi en « du » sous AN (`WARTET_TEXT` est neutre ; le repli `tt(err.message)` rend le texte de l'erreur tel quel).
- `src/modules/bestaetigung/absenz.js` l.132-133 : « Deine Zusage ist aufgehoben » ; « … — du musst diese Schicht nicht antreten. Die Einsatzleitung plant neu. »
- `src/modules/bestaetigung/conf2RejeuTor.js` l.135 : « Woche …: Deine Antwort von unterwegs wurde nicht übernommen (…). »
