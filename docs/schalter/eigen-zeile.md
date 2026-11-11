# Runbook · Schalter `eigen_zeile` — die Teil-Schreibung „nur die eigene Zeile“ (SANS COLLISION 1)

10.11.2026. Migration `20261110120000_ma_eigen_schreiben_nur_eigene_zeile.sql`, Client `src/lib/kvEigenZeile.js`
(aufgerufen aus `src/lib/kvEigen.js#eigenSchreiben`). Bänke: `src/__tests__/sans-collision/`.

## Was der Schalter tut

Ein Konto, das einen Schlüssel „en part“ liest (`app_state_eigen_lesen`, alle Mitarbeiter, ~48 Schlüssel aus
`app_state_eigen_spec`), schreibt über `app_state_eigen_schreiben`. Diese Tür lehnt ab (PT409), sobald die Version des
**ganzen Schlüssels** sich bewegt hat. Der Client ruft nach einer solchen Ablehnung — und nur dann — die neue Tür
`app_state_eigen_schreiben_zeile(p_key, p_wert, p_version, p_basis)` mit dem Text des Teils, den er gelesen hat.

- Schalter AUS (Standard, kein Eintrag): die neue Tür antwortet wie die alte. Nichts ändert sich.
- Schalter EIN: Der Server sperrt die Zeile (`for update`), liest den Teil des Kontos **jetzt** und vergleicht ihn mit
  `p_basis`. Gleich → er ruft die alte Tür mit der **aktuellen** Version (Rechte, Form, Mischen, Auslöser bleiben die
  der alten Tür; der Teil wird in den aktuellen Wert eingeblendet, fremde Schreibungen bleiben). Ungleich → PT409 wie
  heute, mit `hint = eigen_teil`.

Die neue Tür enthält keine Rechte-Regel. Kein Recht wird entzogen oder vergeben.

## Einschalten

Reihenfolge: Code in Produktion → Migration Staging → Migration Produktion → Schalter EIN → Beobachtung.
Der Client verträgt jeden Zwischenstand (Tür fehlt oder AUS: die Kollision von heute, neuer Versuch nach 10 Minuten).

Die neun Schlüssel von Los 1 (durch Bänke belegt):

```sql
update public.app_config
   set value = value || '{"eigen_zeile.state:ist": "ein", "eigen_zeile.state:conf2": "ein", "eigen_zeile.state:conf": "ein",
                          "eigen_zeile.state:verf": "ein", "eigen_zeile.state:anwesen": "ein", "eigen_zeile.state:psaq": "ein",
                          "eigen_zeile.state:wa": "ein", "eigen_zeile.state:durchfuehrung": "ein", "eigen_zeile.state:msgs": "ein"}'::jsonb
 where key = 'read_from';
```

Alle Teil-Schlüssel auf einmal (die übrigen erben dieselbe Tür, ohne eigenen Bank):

```sql
update public.app_config set value = value || '{"eigen_zeile": "ein"}'::jsonb where key = 'read_from';
```

`"eigen_zeile.<schlüssel>": "aus"` nimmt einen Schlüssel aus, wenn der allgemeine Schalter EIN ist. Der Name ist der
`grundschluessel` der Zeile in `app_state_eigen_spec` (z. B. `plan:week:*`). Der Schalter wird bei jedem Aufruf gelesen:
er wirkt sofort, ohne Deploy.

## Rücksprung

```sql
update public.app_config
   set value = (select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) from jsonb_each(value) e(k, v) where k <> 'eigen_zeile' and k not like 'eigen_zeile.%')
 where key = 'read_from';
```

Keine Daten nachzuspielen: die neue Tür schreibt nur über die alte.

## Beobachtung (24 h)

- `kv_lese_paritaet` = 0 und `system.ausstand_*` = 0 für die eingeschalteten Schlüssel (wie `umzug-kern.md` §1);
- PostgREST-Protokoll: `app_state_eigen_schreiben_zeile` mit 200 = eine Kollision, die es nicht mehr gibt; mit 409 =
  der eigene Teil hatte sich geändert (bleibt).

## Was bleibt

- Derselbe Teil zweimal geändert (zweites Telefon, Dispo an der eigenen Zeile): Ablehnung, nichts überschrieben.
- Ein Konto, dessen Teil fremde Einträge **enthält** (Sakra: die Schicht ; Material: fremde Bewegungen ohne Person ;
  Fahrgemeinschaft: offene Fahrten): eine Änderung an diesen Einträgen ändert seinen Teil → Ablehnung wie heute.
- Gesten, die Einträge entfernen (`app_state_setzen_mit_entfernen`), und die erste Schreibung eines fehlenden
  Schlüssels: CAS des Schlüssels wie heute.
- Die Schreibung des Mitarbeiters erhöht weiter die Schlüssel-Version und setzt unter `schreib_zeile.<d>` die Marke
  `kv_zeilen_fremd`: eine Dispo-Geste als ganzer Wert (Rückfall, Geburt eines Eintrags mit Positions-Schlüssel) oder
  mit Prüfzeile `*blob` (Wächter-Domänen) wird danach einmal abgelehnt. Das ist Los 2 / Los 3 des Inventars.
