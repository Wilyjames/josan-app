# Schalter `team:antwort_im_thema_1130` — die Antwort des Mitarbeiters kommt bei dem an, der gefragt hat

30.11.2026, Lot L7 (C47-CHAT). Nur Client, keine Migration. Standard AUS. Code : `src/modules/maTeamB1/antwortThema.js`, gelesen von `src/modules/maTeamB1/DispoFaden.jsx`. Bank : `src/__tests__/l7-1130/l7-antwort-im-thema.test.js`.

Befund : Die Lohnbuchhaltung (ebenso Kraftstoff, Material, LN) schreibt dem Mitarbeiter im Faden « Disposition » unter IHREM Thema (`ROLE_TOPICS.lohn = ["lohn"]` — sie liest nur dieses). « Antworten » beim Mitarbeiter übernahm das Thema nur, wenn es KEINE eigene Abteilung hat : die Antwort ging unter « Allgemein » hinaus, zur Einsatzleitung und den anderen Profilen von « allgemein », nie zur Lohnbuchhaltung. Wählte der Mitarbeiter « Lohn » von Hand, lief sie in den Abteilungs-Faden (CH-03) — ein anderer Stapel als der, in dem die Frage stand.

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie heute, Byte für Byte.
- EIN (`"an"`) : die Antwort auf eine Nachricht übernimmt deren Thema (auch Lohn, Kraftstoff, Material, LN) und bleibt im Faden « Disposition » (`state:msgs`) ; der Hinweis « Geht an die Abteilung … » erscheint dann nicht. Eine NEUE Nachricht unter einem Abteilungs-Thema geht weiter in den Abteilungs-Faden (CH-03). Kein neues Recht, kein neuer Speicher.

## Einschalten
```sql
update public.app_config set value = value || '{"team:antwort_im_thema_1130": "an"}'::jsonb where key = 'read_from';
```
Probe : Lohn-Konto schreibt einem Mitarbeiter unter « Lohn » ; der Mitarbeiter tippt « Antworten » und sendet ; die Antwort steht im Lohn-Faden der Lohnbuchhaltung, nicht bei der Einsatzleitung.

## Rücksprung
Eintrag entfernen.
