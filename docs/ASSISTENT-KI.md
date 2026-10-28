# Josan-Assistent · KI (Cloudflare Workers AI)

Stand 27.10.2026. Entscheidung des Inhabers: **Cloudflare Workers AI** (kostenlos, auf dem vorhandenen Cloudflare-Konto). Die KI **antwortet und schlägt vor**, der Nutzer bestätigt.

Mistral war zuerst gewählt, hatte für den Inhaber aber keinen kostenlosen Plan. Gemessen am 27.10.2026 in der Mistral-Konsole: „Deine Organisation nutzt den Free-Plan. Upgrade, um deine API Keys zu aktivieren“, und der Plan „Experiment“ stand nicht mehr zur Wahl.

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

1. Im Cloudflare-Dashboard die **Account-ID** ablesen (Übersicht des Kontos, rechte Spalte „Account ID“, 32 Zeichen).
2. Unter *My Profile → API Tokens → Create Token* einen **eigenen** Token anlegen:
   - Vorlage „Workers AI“ oder benutzerdefiniert;
   - Berechtigung **Account → Workers AI → Read** (und, falls angeboten, **Edit**);
   - nur dieses eine Konto.

   **Nie** den Deploy-Token (`CLOUDFLARE_API_TOKEN`) dafür nehmen.
3. Beide Werte **selbst** als Secrets setzen, nie in den Code oder in den Chat. Die Eingabe ist verdeckt und landet nicht im Verlauf:

   ```sh
   read -rs -p "Cloudflare Account-ID: " CF_ID && echo
   read -rs -p "Workers-AI-Token: " CF_AI && echo
   supabase secrets set CLOUDFLARE_ACCOUNT_ID="$CF_ID" CLOUDFLARE_AI_TOKEN="$CF_AI" --project-ref <projekt>
   unset CF_ID CF_AI
   ```

   Optional: `KI_MODELL` (Standard `@cf/meta/llama-3.3-70b-instruct-fp8-fast`).
4. Die Edge Function `assistent-ki` ausrollen. Das übernimmt der Deploy-Agent nach grüner Suite.

Fehlt eines der beiden Secrets, oder hat die Account-ID nicht die Form von 32 Hex-Zeichen, antwortet die Funktion mit `503 KI nicht eingerichtet`. Die App schaltet die KI dann für die Sitzung ab, und der Assistent arbeitet wie bisher.

## Kosten und Grenzen

- **Kostenlos**: 10 000 „Neurons“ pro Tag auf dem Workers-Free-Plan. Ist das Tageskontingent aufgebraucht, antwortet Cloudflare mit einem Fehler, und der Assistent antwortet ohne KI. Es wird nichts berechnet, solange kein bezahlter Workers-Plan aktiv ist.
- Ein größeres Modell verbraucht mehr Neurons je Frage. Wird es knapp, `KI_MODELL` auf ein kleineres Modell aus dem Katalog setzen (`GET /accounts/<id>/ai/models/search`).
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
| Server (Workers AI, OpenAI-kompatibler Endpunkt `/ai/v1/chat/completions`) | `supabase/functions/assistent-ki/index.ts` |
| Bank | `src/modules/assistent/__tests__/ki-umschreiben.test.js` |

Faktenraum, Formulierung und Gesten (`src/lib/assistent/`) bleiben ohne Netz (Bank s8).
