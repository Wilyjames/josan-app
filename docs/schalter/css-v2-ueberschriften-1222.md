# css:v2_ueberschriften_1222 — Kleine Überschriften der V2-Seiten in normaler Schreibweise (keine Großbuchstaben mehr)

**Clé** : `read_from["css:v2_ueberschriften_1222"] = "an"` — livrée **AUS**. Client seulement : aucune migration, aucune écriture,
aucune lecture en base. STYLE ET SCHREIBWEISE SEULS : `src/lib/v2Revue1222.js` (<style> in <head>, gesetzt über `hfTexteMelden`) und
`src/lib/titelV2_1222.js` (« PRÜFUNG » → « Prüfung »). Lot C2-CSS-RESSOURCEN mission 4 (compte 2, 22.12.2026).

**Profil** : alle Büro-Profile (Lage, Wochenplan, Zwilling-Steuerung, Mein Zwilling, Datencenter). Planspiel ausgenommen
(C2-PLAN-DESIGN). App MA nicht berührt (siehe `css:v2_titel_normal_ma_1222`). Kein neues Recht, kein Lohn.

**Empfehlung: an**

## Was die Clé AN ändert
Die kleinen Überschriften über den Karten (« Zwilling-Steuerung », « Selbstständigkeit », « Fakt · diese Woche »…),
die Spaltenköpfe der V2-Tabellen, die Gruppen der Lage (« blockiert »…) und die Plan-Marken (« Heute », « Mo–So · 5 Tage »)
erscheinen so, wie sie geschrieben sind, ohne gesperrte Großbuchstaben. Datencenter : « PRÜFUNG » → « Prüfung ».
Menü links (« Mitarbeiter-Ansicht ») und allgemeine Tabellenköpfe außerhalb der V2 bleiben (Hausstil der ganzen App).

## Rückweg
**Rückweg** : remettre la clé à « aus » (ou la retirer) : à la page suivante, les règles sont retirées ; aucune donnée à défaire.

## À allumer avec
Seule. Va bien avec `css:v2_lesbar_1222` et `css:v2_titel_normal_ma_1222`.

## Bancs
- `src/lib/__tests__/v2-revue-1222.test.js` ④. Vraie app (releve.mjs `--audit`, données inventées), 390 / 1440.

**Lohn/Projekte : manuell, auf Wunsch des Chefs.** Cette clé ne lit, n'affiche ni n'automatise la paie ou les projets.
