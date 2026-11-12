# Schalter `read_from["lohn.ma_uuid_eindeutig"] = "ein"` — Teil App (toggleAb)

A.u-app3, Wagen c (a/u-app3-c-1111), 12.11.2026. Server-Teil, Werte, Umlegen und Zurück :
**docs/schalter/lohn-ma-uuid-eindeutig.md** (M2.chef-serveur-2, m2/zero-l28-lohn-ma-uuid-1111 @2c91bf52c7).
Derselbe Schlüssel, derselbe Wert `"ein"` : App und Server schalten ZUSAMMEN.

Faute : L28 (audit Lohn 1111). `toggleAb` (`src/legacy/App.jsx`, Lohnliste « abgerechnet ») schrieb `maByName(sd,name)?.id||name`
in `state:lohnabschluss` : bei zwei gleichnamigen Akten die erste, ohne Akte den NAMEN als Schlüssel.

| Wert | Verhalten der Case « abgerechnet » |
|---|---|
| fehlt / alles ausser `"ein"` (**Standard: AUS**) | wie bisher. |
| `"ein"` | die Akte wird stufenweise gesucht, wie am Server : aktive, dann inaktive, dann gelöschte. Genau eine → ihre ID. Keine → « Kein Stammdatensatz — Lohn nicht freigebbar ». Mehrere → « Name nicht eindeutig — Lohn nicht freigebbar ». Es wird nichts geschrieben. |

Warum hinter dem Schalter : es ist Lohn, und ein Klick, der vorher ging, wird bei Homonymen verweigert.

Bank : `src/__tests__/u-app3-c-1111/l28-toggleab-ma-uuid-schalter.test.js` (AUS = wie bisher ; EIN : zwei Aktive → Verweigerung,
keine Akte → Verweigerung, Aktiver vor Ausgetretenem, nur Ausgetretener → er).
