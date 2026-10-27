# Josan-Assistent · KI (Mistral)

Stand 27.10.2026. Entscheidung des Inhabers: **Mistral über den Server**, die KI **antwortet und schlägt vor**, und der Nutzer bestätigt.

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

1. Bei Mistral (console.mistral.ai) einen API-Schlüssel anlegen. Der kostenlose Plan „Experiment“ reicht und ist mengenbegrenzt.
2. Den Schlüssel **selbst** als Secret setzen, nie in den Code oder in den Chat:
   `supabase secrets set MISTRAL_API_KEY=… --project-ref <projekt>`
   Optional: `MISTRAL_MODEL` (Standard `mistral-small-latest`).
3. Die Edge Function `assistent-ki` ausrollen. Das übernimmt der Deploy-Agent nach grüner Suite.

Ohne Schlüssel antwortet die Funktion mit `503 KI nicht eingerichtet`. Die App schaltet die KI dann für die Sitzung ab, und der Assistent arbeitet wie bisher.

Beim kostenlosen Mistral-Plan können eingesandte Daten zum Training verwendet werden. Deshalb geht nur der pseudonymisierte Satz hinaus.

## Grenzen

- Höchstens 40 Anfragen je Nutzer in 10 Minuten (je Server-Instanz).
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
| Bank | `src/modules/assistent/__tests__/ki-mistral-umschreiben.test.js` |

Faktenraum, Formulierung und Gesten (`src/lib/assistent/`) bleiben ohne Netz (Bank s8).
