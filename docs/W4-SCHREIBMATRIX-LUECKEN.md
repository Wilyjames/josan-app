# Release 3.1 · Befund A1 — Schreibmatrix-Lücken (27.10.2026)

**Befund:** `app_state_schreibbar` fällt für jeden Schlüssel ohne Zeile in
`app_state_schreibmatrix` auf `app_state_lesbar` zurück („wer liest, schreibt“).
Die Matrix wird aus dem Code abgeleitet (`_matrix-aus-dem-code.js`). Sie lässt
absichtlich jeden Schlüssel weg, den eine Methode ohne Tür schreibt
(`ohneWache`, Kaskaden). Sonst würde der Server mehr verweigern als die Tür.
Dadurch fielen auch Domänenschlüssel wie `state:material` auf `lesbar`
zurück: `kraftstoff` konnte `state:material` schreiben.

**Lösung:** Migration `20261027110000_w4_schreibmatrix_luecken.sql`.
- `app_state_luecken_rechte(key)` hält die feste Tabelle Schlüssel →
  benannte Rechte.
- `app_state_luecken_urteil(key)` urteilt über die Mehrrollen-Union
  (`authorize`).
- Der Zweig in `app_state_schreibbar` steht nach der Matrix und vor dem
  `lesbar`-Rückfall.
- Die Rechte heißen `schreiben.<bereich>`. Ihre Saat folgt
  `SCHREIB_BEREICHE[b].standard` aus `src/lib/roles.js`; die Bank prüft das.
  Der Administrator ist immer dabei.
- Außerhalb einer Dispo-Sitzung (Mitarbeiter, `drole` leer oder unbekannt)
  äußert sich das Urteil nicht, wie bei `app_state_matrix_urteil`. Der
  Mitarbeiter behält seine Wege (RPC `app_state_eigen_*`, `trg_15`).
- Rollback: `update public.app_state_matrix_schalter set scharf = false;` —
  derselbe Schalter wie die Matrix.

## Inventar → Zeilen

| Schlüssel | Bereiche (Recht `schreiben.<b>`) | Gemessene Wege außerhalb der eigenen Tür |
|---|---|---|
| `state:notation` | notation, durchfuehrung, plan | Durchführung → `bewertungEinmalig` / `bewertungZuruecknehmen`; Anträge `checkinKorrigieren` (zusätzlich `darfSchreiben("durchfuehrung")`); Baustellen-Kaskade (plan). MA: `stellungnahmeAntworten`, `checkinBuchen` (RPC eigen) |
| `state:fuhrpark` | fuhrpark, verwaltung, plan | Verwaltung `mitarbeiterEntfernt`; Kaskade. MA: Panne, Fahrzeug-Anfrage, Protokoll |
| `state:material` | material, verwaltung, plan | Verwaltung `mitarbeiterEntfernt`; Kaskade `materialUmbau`; `uebersicht` speichert nur unter `darfSchreiben("material")`. MA: Übergabe, Bewegung, Rückgabe, nicht erhalten |
| `state:anschlaege` | anschlaege | Boot-Migration `migriereVomLegacy` (jede Sitzung; eine Ablehnung wird in App.jsx:1517 geschluckt, die nächste berechtigte Sitzung migriert) |
| `state:anschlag_lesungen` | lesequittung, anschlaege | `alsGelesen` / `lesungZuruecknehmen` (alle 15 + MA), Retention in `erstellen` |
| `state:koordination` | koordination | alle 15 Profile; ziele / berichte_lesen sind Teilmengen |

## Default für unbekannte Schlüssel: bleibt `lesbar`

„Verweigern“ als Default ist für 3.1 **nicht** machbar. Ohne Zeile, beim
Rückfall `lesbar`, bleiben:
- die Familien `plan:week:*`, `file:*`, `foto:*` und `chat:konv:*`;
- die Legacy-Schlüssel aus App.jsx (`state:msgs`, `state:dispomsgs`,
  `state:brett`, `state:brettack`, `state:conf`, `state:conf2`,
  `state:hinweise`, `state:anwesen`, `state:wa`, `state:psaq`,
  `state:rechnreg`, `state:fuelwk`, `state:ist`, `state:verf`,
  `state:abschluss`, `state:showroom`, `state:dispoprofiles`);
- die Systemschlüssel (`state:eventlog*`, `state:kaskade_journal`,
  `state:sentinelle`, `state:fileindex`, `state:admin_reset_audit`,
  `app:demoglobal`).

Diese Schlüssel schreiben viele Rollen ohne Tür.

Die Liste der Schlüssel, die weiter auf `lesbar` zurückfallen, steht in der
Bank (`REST_LESBAR`, `r31-schreibmatrix-luecken-pglite.test.js` ⑤). Jeder
Schlüssel, den die Ableitung weglässt, braucht dort ein Urteil.

## Hinweise

- **„Demo laden“ (App.jsx:3393)** ist in Produktion erreichbar. Es schreibt
  roh `state:material`, `state:koordination`, `state:notation`,
  `state:anschlaege` und `state:fuhrpark`. Für ein Konto ohne diese Rechte
  verweigert die Base das jetzt. Fachfrage: Soll der Knopf ganz hinter `DEMO`?
- **OfflineLeiste** spielt das Kaskaden-Journal in jeder Sitzung nach. Ein
  Profil ohne plan-Recht bekommt dabei für diese Schlüssel jetzt eine
  Ablehnung. Das ist dasselbe Verhalten wie für die Matrix-Schlüssel.
- **Ungegatete Hooks** in `useNotation` (`bewertungEinmalig`,
  `puenktlichkeitBuchen`, `puenktlichkeitStornieren`) haben keinen
  UI-Aufrufer. Der Server deckt sie jetzt ab.
