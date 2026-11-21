# Runbook · Schalter `projekte:nachtrag_glocken_1121` — die Glocken eines Nachtrags enden mit ihrem Sachverhalt

21.11.2026, M8.projektierung (Nacht 20→21.11, Kreis Projektierung ↔ Geschäftsführung / LN-Management), Los n°12. Nur Client, keine Migration. Standard AUS.

Befund : Projekte › Nachträge. Jeder Schritt eines Nachtrags läutet — « Nachtrag eingereicht: <Nr.> » bei Geschäftsführung und Statistik (`nt-ein:<Rolle>:<Nachtrag>`), « Nachtrag <Nr.> genehmigt » / « abgelehnt » beim Projektmanager (`nt-ent:<Nachtrag>`), « Nachtrag <Nr.> genehmigt — abrechenbar » bei LN-Management und Projektmanager (`nt-abr:<Rolle>:<Nachtrag>`). Keine dieser Glocken wurde je zurückgezogen : « eingereicht » blieb stehen, nachdem längst entschieden war ; « abrechenbar » blieb stehen, nachdem der Nachtrag abgerechnet oder storniert war. Die Büros lasen offene Aufgaben, die es nicht mehr gab.

Code : `src/modules/projekte/repository.js` — eine Zeile am Ende von `nachtragStatus` (Zeile 732, beide Stellungen in derselben Zeile) und die Hilfen `nachtragRetrait` / `mitFrist` in Zeile 289 (921 Zeilen wie vorher).
Bank : `src/modules/projekte/__tests__/nuit1121-nachtrag-glocken-enden.test.js` (11 Fälle : beide Stellungen, offline, Reihenfolge, Zeuge AUS an der Quelle).

## Was der Schalter tut
- AUS (Standard, kein Eintrag, jeder andere Wert als `"an"`) : wie vor dem Los, Wort für Wort — die Glocken des Schritts gehen in EINEM Los hinaus (`sendeAlle`), keine Glocke wird zurückgezogen, `nachtragRetrait` wird nie gelesen.
- EIN (`"an"`) : die Glocke endet mit ihrem Sachverhalt —
  - der Nachtrag verlässt « eingereicht » (genehmigt, abgelehnt, zurück in Prüfung) : « Nachtrag eingereicht » fällt bei Geschäftsführung und Statistik ;
  - « abgerechnet » oder « storniert » : « genehmigt — abrechenbar » fällt bei LN-Management und Projektmanager ;
  - « storniert » : zusätzlich fällt die Entscheidungs-Glocke « Nachtrag <Nr.> genehmigt » beim Projektmanager.
- Der Rückzug läuft im HINTERGRUND : der Schritt wartet nie auf die Glocken-Tür (offline, totes Netz) ; ein Rückzug, der nicht antwortet, gibt nach 15 s frei. Die neuen Glocken gehen sofort hinaus wie bisher — nur wenn ein Rückzug desselben Geräts noch läuft, gehen sie NACH ihm (ein erneut gespieltes « eingereicht » wird nicht mitgerissen).
- Kein neues Recht, kein neuer Text, kein Bildschirm ändert sich. Die Glocken eines ANDEREN Nachtrags bleiben unberührt.

## Grenzen (erklärt)
- Ein schon gesendeter Push wird nicht zurückgerufen.
- Glocken, die VOR dem Einschalten stehen geblieben sind, fallen nur, wenn ihr Nachtrag später einen Schritt macht, der sie zurückzieht ; es gibt kein Aufräumen des Bestands.
- Die Entscheidungs-Glocke « abgelehnt » bleibt beim Projektmanager stehen, bis er sie liest ; nur ein Storno zieht die Entscheidungs-Glocke zurück (Bank ③ und ⑥).
- Die Reihenfolge « erst Rückzug, dann Glocke » gilt je Gerät ; zwei Büros, die denselben Nachtrag gleichzeitig weiterschalten, sind nicht gegeneinander geordnet.

## Einschalten
```sql
update public.app_config set value = value || '{"projekte:nachtrag_glocken_1121": "an"}'::jsonb where key = 'read_from';
```
Lokal zuerst, dann Staging, dann Produktion (M6).

## Rücksprung
Eintrag entfernen (oder ein anderer Wert als `"an"`). Nichts ist zu reparieren : eine zurückgezogene Glocke gehörte zu einem Sachverhalt, der erledigt ist ; nach dem Rücksprung bleiben neue Glocken wieder stehen wie vor dem Los.
