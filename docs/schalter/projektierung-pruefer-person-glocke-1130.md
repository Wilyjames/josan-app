# Schalter `projektierung:pruefer_person_glocke_1130` — die Glocke « wartet auf die Planprüfung » an die genannte Person

30.11.2026, Welle 3, Lot F3 (C19). Nur Client, keine Migration. Standard AUS (Schlüssel fehlt). Code : `src/modules/projektierung/schalter.js` (`prueferPersonAn`), `dossier.js` (`pruefPersonSetzen`, `pruefKandidaten`), `meldungen.js` (`pruefPersonAdresse`), `repository.js` (Indexzeile), `components/DossierAblauf.jsx` (Auswahl), `components/SchichtProjektierung.jsx` (Glocke). Bank : `src/__tests__/v3-f3/c19-pruefer-person-glocke.test.jsx`.

Befund : Die Erinnerung « Projektierung wartet auf die Planprüfung » ging an jedes Profil, das den Wochenplan schreibt (`dispo:<profil>`), also auch an den Planer selbst, und nie an eine bestimmte Person.

## Was der Schalter tut
- AUS : keine Auswahl, die Glocke geht an die Profile wie bisher. Ein Dossier ohne genannte Person bleibt Byte für Byte gleich.
- EIN (`"an"`) : bei « Zur Planprüfung geben » kann der Planer ein Konto als Planprüfer nennen (aktive Dispo-Konten eines Profils, das den Wochenplan schreibt, aus `dispo_team_konten` ; das eigene Konto nie). Das Dossier trägt dann `pruefPerson = { konto }` (die Kontokennung, nie ein Name), und die Glocke geht an `konto:<id>` allein. Ohne Nennung : an die Profile wie bisher. Eine Abgabe ohne Nennung löscht eine frühere Nennung. Die Vier-Augen-Regel bleibt beim Server (`projektierung:vier_augen_server_1130`) : die Nennung erlaubt niemandem etwas.

## Einschalten
```sql
update public.app_config set value = value || '{"projektierung:pruefer_person_glocke_1130": "an"}'::jsonb where key = 'read_from';
```

## Rücksprung
Eintrag entfernen. Die Glocke geht wieder an die Profile ; ein gesetztes `pruefPerson` bleibt im Dossier, wird aber nicht gelesen.
