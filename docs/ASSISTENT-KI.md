# Josan-Assistent · KI (Cloudflare Workers AI)

Stand 27.10.2026. Entscheidung des Inhabers: **die KI läuft über den Server**, sie **antwortet und schlägt vor**, und der Nutzer bestätigt. Am 27.10.2026 hat der Inhaber den Anbieter gewechselt: **Cloudflare Workers AI** statt Mistral. Aufgabe, Vertrag und Schutzregeln bleiben gleich, nur der Anbieter ist ein anderer.

## Was die KI tut und was nicht

- Sie **formuliert um**. Versteht der lokale Assistent einen Satz nicht, macht die KI daraus einen Satz der Hauslogik, zum Beispiel „Wer arbeitet übermorgen?“ oder „Erinnere Jonas Weber an seine Bestätigung.“.
- Diesen Satz liest der **lokale Assistent** erneut, mit den Rechten des Nutzers. Die Antwort kommt aus den Daten der App, nie aus dem Modell.
- Das Gespräch zeigt „Verstanden als: …“, damit eine falsche Lesart sofort auffällt.
- Ein Auftrag (erinnern, planen, Nachricht …) wartet weiter auf das **„Ja“** des Nutzers. Die KI schreibt nichts.
- Findet weder der Assistent noch die KI etwas, werden die **Handbücher** zitiert (Handbuch und Abschnitt, nie abgeschrieben). Sonst kommt die bisherige Absage.

## Was das Haus verlässt

Es geht nur **der Satz** hinaus, den der lokale Assistent nicht verstanden hat, und zwar pseudonymisiert (`src/lib/ki/pseudonym.js`):

- Personen, Baustellen und Kunden werden zu `⟦P1⟧`, `⟦B1⟧`, `⟦K1⟧`.
- E-Mail, Telefon, IBAN und Beträge werden zu `⟦E1⟧`, `⟦T1⟧`, `⟦I1⟧`, `⟦G1⟧`.
- Die Zuordnungstabelle bleibt auf dem Gerät.

Dazu kommen die Sprache, das heutige Datum und die Beispielsätze (`src/lib/ki/kiVertrag.js`, nur Platzhalter).

**Keine** Plan-, Lohn- oder Personaldaten werden gesendet. Die Funktion protokolliert weder Frage noch Antwort.

Die Entscheidung 56 („keine Daten verlassen das Haus“) gilt weiter für alles andere.

## Einrichten (Inhaber)

1. Bei Cloudflare die **Account-ID** holen: Startseite des Kontos, rechte Spalte, 32 Zeichen.
2. Unter My Profile → API Tokens einen **eigenen** Token anlegen, Vorlage „Workers AI“, auf dieses eine Konto begrenzt. Der Deploy-Token `CLOUDFLARE_API_TOKEN` wird **nie** wiederverwendet.
3. Beides **selbst** als Secret setzen, nie in den Code und nie in einen Chat:
   `supabase secrets set CLOUDFLARE_ACCOUNT_ID=… CLOUDFLARE_AI_TOKEN=… --project-ref <projekt>`
   Optional: `KI_MODELL` (Standard `@cf/meta/llama-3.3-70b-instruct-fp8-fast`).
4. Die Edge Function `assistent-ki` ausrollen. Das übernimmt der Deploy-Agent nach grüner Suite.

Fehlt eines der beiden Secrets, oder hat die Account-ID nicht die Form von 32 Hex-Zeichen, antwortet die Funktion mit `503 KI nicht eingerichtet`. Die App schaltet die KI dann für die Sitzung ab, und der Assistent arbeitet wie bisher.

Hinaus geht ohnehin nur der pseudonymisierte Satz, unabhängig davon, was der Anbieter mit eingesandten Daten tun darf.

Warum der Wechsel: der kostenlose Mistral-Plan öffnet die API nicht mehr. Am 27.10.2026 stand in der Mistral-Konsole „Deine Organisation nutzt den Free-Plan. Upgrade, um deine API Keys zu aktivieren“, und der Plan „Experiment“ steht nicht mehr zur Wahl.

## Grenzen

- Höchstens 40 Anfragen je Nutzer in 10 Minuten (je Server-Instanz).
- Workers AI hat ein freies Tageskontingent (Angabe des Inhabers vom 27.10.2026: 10 000 Neurons je Tag; im Code nicht gemessen). Ist es aufgebraucht, antwortet die Funktion `502 KI nicht erreichbar` und der Assistent arbeitet lokal weiter. Abgerechnet wird nichts, solange kein kostenpflichtiger Workers-Plan aktiv ist.
- Zeitlimit 12 s auf dem Gerät, 10 s zum Modell. Danach kommt die lokale Antwort.
- Die KI kennt nur die Satzformen des Assistenten (`KI_BEISPIELE`). Was der Assistent nicht kann, kann sie auch nicht.

## Code

| Teil | Datei |
|---|---|
| Pseudonymisierung | `src/lib/ki/pseudonym.js` |
| Vertrag Gerät ↔ Server | `src/lib/ki/kiVertrag.js` |
| Aufruf (`supabase.functions.invoke`) | `src/modules/assistent/ki.js` |
| Ablauf im Gespräch, Handbuch-Rückfall | `src/modules/assistent/kiFluss.js` |
| Server | `supabase/functions/assistent-ki/index.ts` |
| Bank | `src/modules/assistent/__tests__/ki-umschreiben.test.js` |

Faktenraum, Formulierung und Gesten (`src/lib/assistent/`) bleiben ohne Netz (Bank s8).
