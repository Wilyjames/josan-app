# Runbook · Schalter `eigen_eintrag` — Tankanfragen und Anträge „eine Anfrage = eine Zeile“ (LOT B)

11.11.2026. Migration `20261111102000_lot_b_ma_eigen_schreiben_je_eintrag.sql`, Client `src/lib/kvEigenEintrag.js`
(aufgerufen aus `src/lib/kvEigen.js#eigenSchreiben`). Bänke: `src/__tests__/lot-b-1111/`.
Baut auf Los 1 auf (`eigen-zeile.md`, Migration `20261110120000`): dessen Gedächtnis „gelesener Teil“ liefert die Basis.

## Was der Schalter tut

Betroffen sind genau drei Schlüssel: `state:fuelreq`, `state:antraege`, `state:sonstige_antraege`.
Ein Mitarbeiter schreibt sie über `app_state_eigen_schreiben`; diese Tür lehnt ab (PT409), sobald die Version des
**ganzen Schlüssels** sich bewegt hat. Los 1 hebt das auf, wenn sein **ganzer Teil** gleich geblieben ist. Übrig blieb:
die Disposition bearbeitet eine **andere Anfrage desselben Mitarbeiters**, während er eine neue schickt.

Der Client ruft für diese drei Schlüssel, wenn er die Basis kennt, **zuerst** die neue Tür
`app_state_eigen_schreiben_eintrag(p_key, p_wert, p_version, p_basis)`.

- Schalter AUS (Standard, kein Eintrag): die neue Tür ruft die alte, unverändert. Nichts ändert sich.
- Schalter EIN: Der Server sperrt die Zeile (`for update`), liest den Teil des Kontos **jetzt** und schreibt nur, was das
  Konto gegenüber `p_basis` geändert hat — je Anfrage (Listeneintrag mit `id`):
  - eine von ihm angelegte, geänderte oder entfernte Anfrage muss jetzt so dastehen, wie er sie gelesen hat (der ganze
    Eintrag: Status, Betrag, Freigabe). Sonst PT409 mit `hint = eigen_eintrag`, `detail = <teil>/<id> (eintrag)`;
  - legt er eine Anfrage an und ist inzwischen in derselben Liste eine **eigene** Zeile entstanden (zweites Telefon,
    Erfassung der Dispo in seinem Namen): PT409, `detail … (geburt)` — die Regeln über seine Zeilen müssen neu lesen;
  - alles andere in seinem Teil bleibt, wie es jetzt ist (die Entscheidung der Dispo an seiner anderen Anfrage bleibt).
  Danach ruft sie die **alte Tür** mit der aktuellen Version: Rechte, Form, Mischen, Auslöser und alle Wachen
  (Status, Betrag, Freigabe bleiben dem Mitarbeiter verwehrt) sind die der alten Tür.
- Nur `state:antraege`, nur wenn `schreib_zeile.antraege` EIN ist: Die Marke `kv_zeilen_fremd`, die diese Schreibung
  setzt, wird zur Wächter-Zeile der berührten Personen (`p:<name>`, `ruf:<clientRequestId>`, wie `zeileA.js`) und die
  Marke geht auf ihren vorigen Wert zurück. Die Verwaltung, die die Anfrage eines **anderen** bearbeitet, wird nicht mehr
  abgelehnt; an derselben Person weiterhin. Name außerhalb Latin-1: die Marke bleibt (Verhalten von heute).

Die neue Tür enthält keine Rechte-Regel. Kein Recht wird entzogen oder vergeben.

## Einschalten

Reihenfolge: Code in Produktion → Migration `20261110120000` (Los 1) und `20261111102000` Staging → Produktion →
Schalter EIN → Beobachtung. Der Client verträgt jeden Zwischenstand (Tür fehlt: die alte Tür in derselben Geste, neuer
Versuch nach 10 Minuten; Tür AUS: die alte Tür).

Je Schlüssel (empfohlen, einer nach dem anderen):

```sql
update public.app_config set value = value || '{"eigen_eintrag.state:fuelreq": "ein"}'::jsonb where key = 'read_from';
update public.app_config set value = value || '{"eigen_eintrag.state:antraege": "ein"}'::jsonb where key = 'read_from';
update public.app_config set value = value || '{"eigen_eintrag.state:sonstige_antraege": "ein"}'::jsonb where key = 'read_from';
```

Alle drei auf einmal:

```sql
update public.app_config set value = value || '{"eigen_eintrag": "ein"}'::jsonb where key = 'read_from';
```

`"eigen_eintrag.<schlüssel>": "aus"` nimmt einen Schlüssel aus, wenn der allgemeine Schalter EIN ist. Der Schalter wird
bei jedem Aufruf gelesen: er wirkt sofort, ohne Deploy. Er ist unabhängig von `eigen_zeile` (Los 1).

## Rücksprung

```sql
update public.app_config
   set value = (select coalesce(jsonb_object_agg(k, v), '{}'::jsonb) from jsonb_each(value) e(k, v) where k <> 'eigen_eintrag' and k not like 'eigen_eintrag.%')
 where key = 'read_from';
```

Keine Daten nachzuspielen: die neue Tür schreibt nur über die alte. Ein Browser, dessen letzte Schreibung „eingeblendet“
war (Antwort `eintrag: true`), hält die **gelesene** Version: seine nächste Schreibung über die alte Tür wird mit PT409
abgelehnt und er liest neu — ein veralteter Stand wird nie als ganzer Teil angenommen (Bank `lb-client-pglite` ②bis).
Wächter-Zeilen, die die Tür gebucht hat, bleiben stehen (sie verfallen von selbst: jede neuere Basis ist größer).

## Beobachtung (24 h)

- `kv_lese_paritaet` = 0 und `system.ausstand_*` = 0 für die drei Schlüssel (wie `umzug-kern.md` §1);
- PostgREST-Protokoll `app_state_eigen_schreiben_eintrag`: 200 = geschrieben; 409 = dieselbe Anfrage zweimal geändert
  (bleibt, gewollt); 403 = eine Wache der alten Tür (wie heute).

## Was bleibt

- **Dieselbe Anfrage, zwei Schreibungen**: die zweite wird abgelehnt, nichts überschrieben (gewollt: Betrag, Status).
- **Die Disposition an `state:fuelreq`**: die Geld-Teile (anfragen, transaktionen, belege, bewegungen, konten, …) bleiben
  beim CAS des Schlüssels (Migration `20261031190300`, Write-Skew). Schreibt ein Mitarbeiter zwischen Lesen und Schreiben
  der Dispo, liest das Repository einmal neu und spielt die Geste einmal nach (`versuche: 2`) — unsichtbar; erst zwei
  Kollisionen in Folge werden sichtbar. Zurück auf Zeilen braucht je Regel eine Wächter-Zeile (Saldo je Person,
  ein „vorgeschlagen“ je Person, eine offene Rückzahlung je Anfrage, Storno je refId, Doppelbeleg über alle Belege):
  eigenes Los, Geste für Geste zu prüfen.
- **Die Verwaltung an `state:antraege` mit `schreib_zeile.antraege` AUS**: CAS des Schlüssels wie heute — jede Schreibung
  eines Mitarbeiters lässt ihre Geste einmal fallen (Setter in `legacy/App.jsx`, ohne Nachspielen). Abhilfe ist der
  Schalter `schreib_zeile.antraege` (seit 01.11. vorhanden) zusammen mit `eigen_eintrag.state:antraege`.
- **Alte Clients** (PWA im Cache) schreiben weiter über die alte Tür: ihre Kollisionen von heute, und ihre Marke
  `kv_zeilen_fremd` bleibt (die neue Tür nimmt nie eine fremde Marke zurück).
- Gesten, die Einträge entfernen (`app_state_setzen_mit_entfernen`), und die erste Schreibung eines fehlenden Schlüssels:
  die alte Tür wie heute.
