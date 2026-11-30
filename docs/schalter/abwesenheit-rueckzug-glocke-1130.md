# Runbook · Schalter `abwesenheit:rueckzug_glocke_1130` — der zurückgezogene Abwesenheitsantrag läutet bei den Entscheidern

30.11.2026, M9 (Los L5, Kreise C20 Urlaub / C21 Krank, Schritt 4). Nur Client, keine Migration. Neuer Schlüssel, Standard AUS.
Wirkt nur, wenn auch `abwesenheit:selbstrueckzug` an ist (sonst gibt es den Knopf « Antrag zurückziehen » nicht).

Befund : Der Mitarbeiter zieht einen noch nicht entschiedenen Abwesenheitsantrag zurück (`abwesenheitTor.zurueckziehen`, Status `storniert`). Danach geschah nichts : die Glocke « Neu: Urlaubsantrag » (`antrag:<id>…`, App.jsx) blieb bei jedem Büro bis zum manuellen Aufräumen stehen, und kein Büro erfuhr, dass seine Liste eine Zeile verloren hatte. Bei den sonstigen Anträgen (Tausch, Vorschuss) tut `entfallenFolgen` (antraege/repository.js) genau das schon : Glocken des Zyklus zurück, eine Glocke `antrag_entfallen` je Entscheider. Im Netz (Zwilling) beendet B05 « urlaub_antrag » auf `glocke:antrag_entfallen` — für einen Urlaub gab es dafür keinen Sender.

Code : `src/modules/abwesenheit/rueckzugGlocke.js` (`RUECKZUG_GLOCKE`, `rueckzugGlockeAn`, `rueckzugGlocken`, `rueckzugMelden`) ; in `src/modules/abwesenheit/components/MaAntragZurueckziehen.jsx` ein Aufruf am Ende der bestehenden Erfolgszeile und zwei Importe am Ende einer bestehenden Importzeile (Zeilenzahl unverändert).
Bank : `src/__tests__/l5/rueckzug-glocke.test.jsx`.

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`, Lesefehler) : wie heute, Byte für Byte.
- EIN (`"an"`) : nach einem GELUNGENEN Rückzug (nicht beim zweiten Klick ohne Wirkung, nicht bei einer Ablehnung durch die Tür) im Hintergrund :
  1. die Glocken des Zyklus (`antragGlockenIds(<id>)`, alle Profile) werden zurückgezogen — der Mitarbeiter ist ihr Absender, `glocke_zurueckziehen` erlaubt das ;
  2. jeder Entscheider (`antragGlockenEmpfaenger(typ)`) bekommt `antrag_entfallen` (info, Ziel `antr`, id `antrag-entfallen:<id>:dispo:p:<profil>`), Titel « Urlaubsantrag / Krankmeldung / … zurückgezogen », Text : Person und Zeitraum.
- Der Rückzugsgrund steht NIE in der Glocke (eine zurückgezogene Krankmeldung kann einen Gesundheitsgrund tragen) ; er bleibt im Verlauf.
- Kein neues Recht.

## Warum nicht in ETAT-CIBLE.json
Wie `verwaltung:nachweis_eingang_glocke_1130` : ETAT-CIBLE.json deckt genau die Wächter, die eine Migration liest (t12) ; dieser Schlüssel wird nur im Client gelesen.

## Einschalten
```sql
update public.app_config set value = value || '{"abwesenheit:rueckzug_glocke_1130": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
Eintrag entfernen. Zurückgezogene Glocken kommen nicht wieder (sie gehörten zu einem Antrag, der zurückgezogen ist) ; gesendete `antrag_entfallen` bleiben stehen.
