# Schalter `read_from["planung:ersetzt_hinweis_1121"]` — « Zuvor bestätigt von <Name> » im Wochenplan

M8, Nacht 21.11.2026 (Entscheid M6 56dn). Bank: `src/lib/planung/__tests__/m8-nuit-1121-ersetzt-hinweis.test.jsx`.

## Was der Schalter tut

| Wert | Verhalten |
|---|---|
| fehlt / alles ausser `"an"` (**Standard: AUS**) | wie heute: nichts. |
| `"an"` | Wochenplan der Disposition, Zeile im Kasten: Y steht in einem Feld, dessen Schicht eine ANDERE Person X bestätigt hatte → Marke « Zuvor bestätigt von X ». |

Quelle: `state:conf2` allein (schon im Plan geladen) — ein Eintrag « bestaetigt » einer anderen Person unter derselben Schicht-Kennung der Woche, dessen Abdruck (Tag + Baustelle) der des Feldes ist.
Die Marke fällt, sobald Y bestätigt hat oder X wieder in diesem Kasten an diesem Tag steht. Mehrere frühere Bestätigte, oder ein Name, der nicht in den Stammdaten steht: keine Marke.
Nur Anzeige: kein Schreiben, keine Abfrage, kein Recht, keine Glocke. Nur die Tabelle im Kasten, nicht das Wochenraster (gleich grosse Karten, HF8).

## Umlegen (Staging zuerst)

```sql
update public.app_config set value = value || '{"planung:ersetzt_hinweis_1121":"an"}'::jsonb where key = 'read_from';
```

## Zurück (sofort)

```sql
update public.app_config set value = value - 'planung:ersetzt_hinweis_1121' where key = 'read_from';
```

**Profil** : Sichtbar für: jedes Profil mit der Ansicht „plan“ (Standard: alle Büro-Profile; die Rechte-Matrix kann sie öffnen oder schließen); Mitarbeiter sehen nichts. Beleg: `src/legacy/App.jsx:5724` (`view==="plan"`), `src/lib/roles.js:198` (`DISPO_ALLOW`).
