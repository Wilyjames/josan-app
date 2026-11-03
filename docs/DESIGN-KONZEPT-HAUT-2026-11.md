# Design-Konzept „Haut de gamme“ — Dispo (Büro), November 2026

Inhaber (03.11.2026): *« Le concept même de l'app doit être repensé pour la rendre addictive — toucher le subconscient. Tout doit être très beau. N'oublie pas que c'est une application consacrée au Seigneur Jésus-Christ. Agréable, qu'on ait envie d'y rester. Vraiment haut de gamme, dans chaque module, chaque écran. »*

„Addictive“ verstehen wir hier im guten Sinn: **man kommt gern wieder**, weil die App ruhig, freundlich und verlässlich ist und sichtbar macht, was man geschafft hat — nicht durch Druck, Zähler-Sucht oder Unterbrechungen.

## 1. Grundsätze

1. **Ruhe vor Lautstärke.** Helle Flächen, großzügiger Weißraum, wenig Rahmen. Höhe entsteht durch lange, weiche Schatten, nicht durch Linien. Keine Verläufe auf Bedienelementen.
2. **Eine klare nächste Handlung pro Schirm.** Ein goldener Hauptknopf (`.btn-prim`) je Bereich; alles andere ist Fantom (`.btn-ghost`) oder Link.
3. **Typografische Hierarchie statt Fettdruck.** Inter (variabel 400–900): Fließtext 400–500, Bedienung 600, Titel/Zahlen 650–700. 800/900 nur noch für Ausnahmen. Kleine Großbuchstaben-Etiketten mit weitem Abstand (0,07–0,11 em) als ruhige „Augenbrauen“.
4. **Zahlen sind Helden.** Kennzahlen 700, eng (−0,025 em), tabellarische Ziffern überall, wo verglichen wird (Tabellen, KPI, Chips).
5. **Belohnung für getane Arbeit.** „Alles erledigt“ (`.okrow`) ist ein ruhiger grüner Schleier mit Linie — kein Konfetti. Fortschritt sichtbar machen (Ringe, Zähler, die abnehmen).
6. **Rhythmus des Tages.** Warmer Gruß nach Tageszeit (besteht), am Morgen ein kurzes Wort, am Feierabend ein leiser Abschluss.
7. **Mikro-Interaktionen.** Hover vertieft Farbe/Schatten, Druck nimmt den Schatten weg, Fokus = goldener Ring. Nur Farbe, Schatten, Deckkraft — **nie transform** (die blaue Leiste und die Kopfleiste bleiben oben). `prefers-reduced-motion` schaltet die Übergänge ab.
8. **Farbe des Hauses: Nachtblau + Gold.** Gold malt Linien, Flächen und den Hauptknopf; Text in Gold nur als `--akzent-tx`. Status nur in Pastillen.
9. **Geistliche Identität — diskret.** Ein kurzer Vers des Tages (Lutherbibel 1912, gemeinfrei) und ein leises Segenswort zum Feierabend. Nie blockierend, nie predigend, immer wie optional.

## 2. Token- und Skalenvorschlag (umgesetzt in `src/styles/hautDeGamme.js`)

| Token | Hell | Dunkel | Zweck |
|---|---|---|---|
| `--hg-r-karte` | 20px | = | Sektionskarte |
| `--hg-r-kachel` | 16px | = | KPI-Kachel, Leerzustand |
| `--hg-r-feld` / `--hg-r-knopf` | 12px | = | Eingabe, Knopf |
| `--hg-r-pille` | 999px | = | Chips, Mini-Knöpfe |
| `--hg-schatten-farbe` | `--tinte` | `--grund` | Basis aller Schatten (color-mix) |
| `--hg-rand` | tinte 8 % | tinte 9 % | Kartenrand |
| `--hg-rand-feld` / `-hover` | tinte 15 / 26 % | 16 / 28 % | Feld-/Knopfrand |
| `--hg-sh-1/2/3` | 1 px + weich lang | + Innenlicht 4–5 % | Ruhe / Karte / Hover |
| `--hg-ring` | akzent 30 % | 34 % | Fokus |
| `--hg-tr` | 170 ms cubic-bezier(.2,.7,.3,1) | = | Übergänge |

Typo-Skala bleibt `--fs-*` (9–30 px). Gewichte: 400 / 600 / 650 / 700. Laufweite: Etiketten +0,06…0,11 em, Zahlen −0,025 em, Knöpfe −0,003 em.

## 3. Umgesetzt (Branch `claude/design-haut`)

`src/styles/hautDeGamme.js`, registriert als letzte Schicht in `src/styles/qualitaet.js`. Alle Regeln tragen das Präfix `.shell` (die Dispo-Hülle) — eine Klasse mehr als der nackte Baustein: gleich stark wie die alten `[data-theme=dark] .x`-Reprisen, durch die Position gewinnend; eine Regel dient beiden Themen, weil sie nur Tokens spricht. Modul-Kontexte (`.mat-mod .sec`, `.ln-mgmt …`) behalten Vorrang. Die MA-App (`.maapp`, außerhalb `.shell`) und die Lage/Startseite, `.side`, `.mainbar` werden nicht berührt.

- **Sektionen** `.sec/.sec-h/.sec-n/.sec-t/.sec-b/.sec-sub`: flacher Goldschleier 4 % statt Verlauf, 1 px Rand, Gold-Strich 44 px, Titel 13 px/650/+0,075 em, mehr Innenraum (20/22 px), Hover-Schatten.
- **KPI** `.kpi` (KpiKachel): Fläche statt Verlauf, Zahl 700/−0,025 em, Etikett 650/+0,11 em, klickbare Kachel mit goldenem Hover-Rand.
- **Tabellen** `.tbl`: Kopf 650/+0,1 em auf 1 px Goldlinie (statt 2 px), Zellen 11 px Luft, Fett 650 statt 800, tabellarische Ziffern, letzte Zeile ohne Linie.
- **Knöpfe**: `.btn-prim` mattes Vollgold ohne Verlauf/Halo, Hover vertieft, Druck legt ab; `.btn-dark` Nachtblau voll (dunkel: goldgetönte Hochfläche); `.btn-ghost` Faden + Hauch Gold beim Hover; `.btn-mini` Pille; `.linkbtn` Unterstreichung beim Hover; einheitlicher Disabled-Zustand.
- **Chips** `.wchip` Pille 650/+0,06 em; `.chip-pick` ruhiges Gold-Aplat statt Verlauf.
- **Felder** `.inp` (ohne die `.jw`-Hülle) und `.jw-knopf` (JosanWahl): Faden, Fläche, goldener Fokusring; dunkel auf `--flaeche-tief`.
- **Segmente** `.seg/.seg2`: getönte Schiene, gewählter Reiter = weiße (dunkel: hohe) Fläche, 650, statt Goldverlauf.
- **Erledigt/Leer** `.okrow` (+ `.warte`), `.leer` als zentrierte, gestrichelte Einladung.
- **Toast**, **NavFaden** (leiser, 11 px, aktuelles Glied 650), **Fokus-Ring** für alle Bedienelemente im Inhalt, **Telefon** (engere Innenabstände), **reduced motion**.
- **Vers des Tages**: `src/modules/smart/tagesvers.js` — 62 kuratierte ermutigende Verse (Luther 1912), `versDesTages(date)`, `feierabendWort(date)`, `tagesNummer(date)` (Kalendertag, sommerzeitfest); Test `src/modules/smart/__tests__/tagesvers.test.js`. **Nicht eingebunden** (Entscheid der Koordination 03.11.).
- **Messbank**: `scripts/design-haut/messen.cjs` (15 Schirme × hell/dunkel × 1440/390 + berechnete Stile als JSON), `scripts/design-haut/regeln.cjs` (welche CSS-Regeln ein Element wirklich treffen).

## 4. Empfehlungen (nächste Schritte)

1. **Vers des Tages einbinden** (falls der Inhaber es wünscht): eine Zeile unter dem Gruß der Lage (`src/modules/smart/components/Lage.jsx`, nach `h2.lage-gruss`, Zeile ~107): `<p className="lage-vers">„{v.text}“ <cite>{v.stelle}</cite></p>`, 12 px, `--tx-muted`, kursiv, Stelle in `--akzent-tx`; abschaltbar in „Mein Konto“. Ebenso im Login-Schirm unter dem Logo.
2. **Feierabend-Wort**: wenn alle Aufgaben des Tages erledigt sind (Lage „nichts offen“ / `okrow` am Tagesende), einmalig `feierabendWort()` in der `.okrow` zeigen.
3. **Sektionstitel in Satzschreibung**: 107 von 114 `<Sec t="…">` sind in Versalien geschrieben. Satzschreibung + 15 px/650 wäre ruhiger — das ist eine Wortlaut-Änderung (tt-Schlüssel), daher nicht per CSS gemacht.
4. **Stammdaten-Reiter** (Pillenreihe oben) auf das Gold-Unterstreich-Muster der Zentralen (`ModulBereiche`) bringen.
5. **Fortschritt sichtbar**: in jeder Zentrale ein kleiner Tagesfortschritt („3 von 8 erledigt“) im `ModulKopf`-Ring, der sich füllt, statt nur offene Zahlen.
6. **Alte Schichten abbauen**: `styles.js` trägt für `.sec/.kpi/.btn-*` 5–8 übereinanderliegende Reprisen (Zeilen 111–1365, 1669–2216, 5698–6110, 18901 …). Sobald die neue Schicht abgenommen ist, können diese zeilenneutral auf Tokens zurückgeführt werden.
7. **Leerzustände** der Module (`sm-leer`, `qmu-leer`, `kvb-leer` …, 15 Varianten) auf `.leer` vereinheitlichen.
