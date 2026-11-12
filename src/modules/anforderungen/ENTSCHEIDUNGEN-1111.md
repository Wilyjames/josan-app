# Anforderungen — Entscheidungen der Revue vom 11.11.2026 (Delegation von le propriétaire, 10.11)

Jede Entscheidung folgt der vorsichtigsten Empfehlung: sie ändert am wenigsten, was jedes Profil sieht und tun kann,
verliert keine Daten und lässt sich mit einem Commit zurücknehmen.

| | Entscheidung | verworfen | Commit / Banc |
|---|---|---|---|
| D1 | « Erinnerung » : Knopf « Gesehen » in Für dich (`team_anforderung_antworten(id, {})`, Regel aus 20261108260100). « Dokument senden » : Tipp öffnet Profil (Meine Nachweise), schließt nichts. | « Gesehen » auch für « Dokument senden » (schlösse ohne Dokument) | d1bca1719e · `__tests__/rev-tranche-1111.test.jsx` |
| D2 | Eine Anforderung « Tankbeleg senden » / « Leistungsnachweis senden » schließt NUR die Antwort mit `beleg` (Id der Kraftstoff-Anfrage bzw. LN-Datei). Kein « Erledigt »-Knopf ohne Beleg. Bis die Flüsse den Beleg melden (unten), bleibt die Anforderung offen und die Dispo sieht sie offen — wie heute. | Knopf « Erledigt melden » ohne Beleg (Dispo sähe « erledigt » ohne Dokument) ; automatisches Schließen beim nächsten Upload irgendeiner Art (riete, welche Anforderung gemeint ist) | nur dieses Dokument |
| D3 | Tausch : « Di, 03.11. » wenn der Wochenschlüssel « TT.MM-TT.MM.JJ » lesbar ist, sonst das alte Etikett (« KW45 · Mo (KW+1) »). | « KW+1 » überall streichen | 73668ef167 |
| D4 | Frist : 12:00 als Vorschlag ; heute nach 12:00 der nächste halbstündliche Termin (sonst 20:00 und der Server sagt « in der Vergangenheit »). | 20:00 als Vorschlag (verlängert jede Frist, die Mitarbeiter lesen) | 14aad7a7fc |

## Außerhalb des Perimeters — genaue Korrektur (nicht hier geändert)

1. **`src/modules/chat/maKanaele/todoKarten.js:56`** — `if (!a || !a.id || !ANFORDERUNG_TYP[a.typ]) return null;` wirft
   « erinnerung » und « dokument_anfordern » weg. Ersetzen durch : Karte auch für diese zwei Typen bauen, Titel = `s(a.titel)`
   (vom Server), `zeilen` mit `s(d.dokument)` ; Knöpfe : `erinnerung` → `[antwort("Gesehen", {}, true)]`,
   `dokument_anfordern` → `[ziel(KARTEN_TEXT.nachweise, "profil")]`. `HEIM_ABTEILUNG` : beide → `"einsatzleitung"`.
2. **`src/modules/maTeamB1/TeamFuerDich.jsx:43`** — `if (k.ziel) onZiel(k.ziel, k);` : die Karte kommt aus `fuerDichKarte`
   und trägt jetzt `gesehen` (D1). Neben dem Tipp einen Knopf « Gesehen » zeigen, wenn `k.gesehen && !nurLesen`, der
   `schreiber.anforderung.antworten(k.id, {})` ruft (gleiche Sperre wie `checkliste` in `useTeamFuerDich.js:33`).
3. **D2, die Flüsse** — `src/modules/kraftstoff/repository.js:702` (`belegEinreichen`) und `src/modules/ln/repository.js:71`
   (`einreichen`) : nach erfolgreichem Schreiben, best-effort und ohne den Fluss zu blockieren, die offene Anforderung
   gleichen Typs des Mitarbeiters (`team_fuer_dich_lesen().offen`, `typ` = `tankbeleg_anfordern` bzw. `ln_anfordern`,
   älteste Frist zuerst) mit `anforderungenRepository.antworten(id, { beleg: <transaktionId | fileId> })` beantworten.
   Hinter einem Schalter AUS (`app_config`, Muster docs/schalter/*.md) — POUR LE PROPRIÉTAIRE, wenn er ihn einschalten will.
