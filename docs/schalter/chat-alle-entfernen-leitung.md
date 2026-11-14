# Runbook · Schalter `chat:alle_entfernen_leitung` — die Leitung entfernt eine missbräuchliche Nachricht aus « Alle Mitarbeiter » (P101 Teil 1)

14.11.2026, Couloir RAPPELS (Client-Teil). Entscheidung : M4, 12:12Z — der Plan hat Vorrang gegen das
Verdikt des Loses t2-droits, mit VIER Bedingungen, und alle vier stehen hier : Schlüssel AUS ; das Entfernen
ist ein MARKIERTES VERDECKEN (Zustand + Urheber + Uhrzeit, im Journal), NIE ein DELETE ; nur die Leitung ;
SQL von A.mig, Client von RAPPELS, Vier-Augen von a2-droits.

Server : `supabase/migrations/20261113433745_p101_alle_entfernen_leitung.sql` (v2, Vier-Augen) —
`public.team_alle_entfernen(p_id text, p_grund text default null)` returns boolean, und zwei Spalten auf
`public.team_alle_nachrichten` : `entfernt_von uuid`, `entfernt_am timestamptz`.
Client : `src/modules/chat/alleEntfernen.js` (`ALLE_ENTFERNEN_SCHALTER`) und die Pforte
`src/modules/chat/teamRechte.js#teamServer.alleEntfernen`.
Bank : `src/__tests__/rappels-1114/p101-part1-alle-entfernen-leitung.test.js` (21 Klauseln).
Server-Bank : `src/__tests__/t42-sql/p101-alle-entfernen-leitung-pglite.test.js` (A.mig).

## Der Befund

Der Faden « Alle Mitarbeiter » hatte genau EINE Moderation : `team_alle_zurueckziehen(id)` — der URHEBER
nimmt SEINE Nachricht zurück. Niemand sonst konnte eine Nachricht entfernen, auch keine missbräuchliche.
Auf dem Schirm erscheint der Eintrag « Für alle löschen » von KommTeam nur auf `mein` : die Leitung hatte
also keine Geste auf der Nachricht eines anderen.

## Was der Schalter tut

AUS (Standard, und so fährt der Zug los; der Schlüssel fehlt heute in `read_from`) : die Geste wird NICHT
angeboten, und der Schirm ändert sich um kein Zeichen. Ruft sie jemand trotzdem (ein Skript, ein Rejeu),
antwortet der Server 42501.

EIN : auf der Nachricht eines ANDEREN, die noch nicht zurückgezogen ist, bietet KommTeam der Leitung
« Für alle entfernen » mit einem freiwilligen Grund. Der Server verdeckt sie dann :
`zurueckgezogen_am = coalesce(…, now())`, `entfernt_von = auth.uid()`, `entfernt_am = now()`.

## Das RECHT — und kein Rollenname

Gelesen wird `sonder.vollzugriff`, in der Matrix (`public.hat_recht` am Server, `hatRecht(recht, profil)`
am Client). KEIN Rollenname und KEINE Kopie einer Standardliste steht in `alleEntfernen.js` : ist die
lebende Tabelle noch nicht gelesen, nimmt `hatRecht` den `standard`, den der KATALOG des Hauses für dieses
Recht schon führt (`src/lib/rechteKatalog.js:85-87`). Das ist die einzige Quelle ; wer die Matrix ändert,
ändert damit auch diese Geste — das ist gewollt.

14.11., Korrektur (M4, 14:05Z) : der erste Wurf schrieb diesen Standard unter einem Namen ab
(`STANDARD = [...]`, Zeile 44). `rollen-inventar-wache` hat die Stelle beim Namen genannt, und sie ist
entfernt — eine Kopie, keine Quelle. Am Urteil ändert das nichts, Klausel ⑧ der Bank misst es.

## Was NIE passiert

* **Kein DELETE.** Der Text bleibt in der Datenbank : er ist der Beweis. Kein Leser rendet ihn mehr
  (`text: null`, `zurueckgezogen: true` — die bestehenden Leser `team_alle_lesen`,
  `team_alle_lesen_seite`, `team_alle_zitate` wissen das längst und wurden NICHT angefasst).
* **Nichts Heimliches.** Jedes Entfernen schreibt `team.alle.entfernt` ins Journal (`log_event`), mit
  `id`, `autor`, `entfernt_von`, `grund` und `schon_zurueckgezogen` ; `event_log` hält Akteur und Uhrzeit
  dazu. Eine von der Leitung entfernte Zeile trägt `entfernt_von` + `entfernt_am` ; eine vom Urheber
  zurückgezogene lässt beide null — die zwei Fälle sind also unterscheidbar.
* **Der Grund geht NUR ins Journal**, nie auf den Schirm eines Lesers. Er ist freiwillig ; 1–500 Zeichen
  nach btrim, sonst 22023. Der Client weist 501 Zeichen schon VOR dem Anruf ab, mit dem Wort des Servers.
* **Die eigene Nachricht** bekommt diese Geste nicht : dafür gibt es « Für alle löschen » wie bisher.
* **Zweimal entfernen** tut nichts : die Pforte rendet `false`, ohne zweites Journal (rejouable).

## Anzünden — der Client ZUERST, Staging voran

```sql
update public.app_config set value = value || '{"chat:alle_entfernen_leitung": "an"}'::jsonb where key = 'read_from';
```

## Löschen

```sql
update public.app_config set value = value - 'chat:alle_entfernen_leitung' where key = 'read_from';
```

Sofort : die Pforte verweigert wieder, die Geste verschwindet vom Schirm. **Die zwei Spalten bleiben** —
sie tragen die Spur der schon gemachten Entfernungen. Sie NICHT löschen. Schon verdeckte Nachrichten
bleiben verdeckt (`zurueckgezogen_am` ist gesetzt) ; das ist richtig, denn sie wurden absichtlich entfernt.

## Schirm zu prüfen

Kommunikation › Team › « Alle Mitarbeiter », mit einem Profil der Leitung : das Menü einer FREMDEN
Nachricht. Unter AUS : das Menü von heute, ohne neuen Eintrag. Mit einem Profil ohne das Recht : ebenfalls
nichts Neues, in beiden Zuständen.
