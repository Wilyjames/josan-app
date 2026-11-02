# Übergabe Deploy — 02.11.2026 (Hotfix EMPFANG)

Für die Deploy-Sitzung. Berichte an den Inhaber kurz und auf Französisch.

## Auftrag des Inhabers (wörtlich, 02.11. gegen 09:45 Paris)
« Ok les mitarbeiter de la disposition et du baustelle doivent ouvrir l app sur l acceuil..deploie ca en hotfix sur la bonne branche »

Dieser Auftrag **hebt die Rücknahme von 08:20Z auf** (#20 6572430541, « ZURÜCKGEZOGEN (Inhaber 02.11.) »). Der Hotfix `ma-start-heute` soll jetzt live — jetzt für BEIDE Häuser benannt: Disposition und Baustelle.

## Was zu deployen ist
- **Branch `hotfix/ma-start-heute` @ `463a90e20`**, Basis **Prod `971380f7b`** (= der Stand, der heute live ist, Client `index-C9b6UIdN`).
- **Kein Rückschritt:** `971380f7b` ist Vorfahr von `463a90e20` (`git merge-base --is-ancestor` geprüft). Es geht nichts verloren, und keine ältere Sitzung kommt zurück.
- Diff gegen Prod: **6 Dateien, +93 / −10**. Keine Migration, keine Löschung, kein Schalter, keine Datenbank-Berührung.
- Zeilen-Invarianten geprüft: App.jsx **22520**, styles.js **21440**, roles.js **1901**, DokumentAnsicht.jsx **1824** — unverändert.

## Inhalt
1. **Baustelle** (der Mitarbeiter, auch der Sakra: seine Sitzung trägt `drole: "mitarbeiter"`):
   `MA_START_REITER` geht von « plan » auf « **heute** » — seinen Empfang, auf dem `LageMitarbeiter` steht.
   Eine Quelle, zwei Träger: `lib/maStartPlan.js` und `ma/maSchale.js`; `adresse.js MA_START_TAB` und `App.jsx useState(MA_START_TAB)` folgen ohne weitere Änderung.
   Deep-Links `/ma/<reiter>` gewinnen weiterhin; ② (aktuelle KW) und ③ (Baustelle des Tages in den Blick rollen) bleiben unberührt und wirken, sobald er den Plan öffnet.
2. **Disposition** (die Profile der Matrix): **nichts geändert**. `startAnsicht` gibt bereits `LAGE_ANSICHT` für jedes Profil — gemessen, nicht angefasst.
3. **Neue Bank** `src/__tests__/hotfix-0211-empfang-fuer-alle.test.js` hält beide Hälften an EINEM Ort, mit dem Auftrag im Klartext: ① jedes Profil → `lage` ; ② « heute » eine Quelle, drei Träger, vorn in der Leiste ; ③ Kaltstart « / » → `/ma/heute` vor dem ersten Rendu ; ④ der Reiter « heute » trägt `LageMitarbeiter` (Anker `lage-ma.tor`).

## Proben (vor der Übergabe gelaufen)
- Gezielte Bänke: **112/112 grün** (empfang-fuer-alle, k3-ma-start-plan, r3637-ma-plan-schirm, r355-ma-schlank-einstieg, smart-b-die-lage, n156-eigener-startbildschirm, qm1-das-fuenfzehnte-profil).
- Volle Bank: läuft zum Zeitpunkt dieser Übergabe noch; das Ergebnis kommt als Nachtrag in diese Datei und auf #20. Bereits gemessen: die Roten von `gate-sweep.test.js` (3/39) sind auf der Basis `971380f7b` IDENTISCH rot (im Worktree gegengeprüft), und `lauf4/kontrollen.test.js` steht in der Übergabe vom 01.11. als « datumsabhängig rot (vorbestehend) ».
- `eslint` auf der neuen Datei: 0.
- Build: `vite build` + OCR + SW-Stempel, ohne Fehler.

## Vor dem Veröffentlichen zu wissen
`node scripts/deploy-guard.mjs produktion` **weist zurück**: das Staging trägt gerade `index-CrDM9Q95.js`, die Produktion bekäme einen anderen Build. Zwei erlaubte Wege, beide in den Händen von Deploy:
- `npm run deploy:beide` (Staging und Produktion mit demselben Build) — der vorgesehene Weg;
- oder, wenn die Produktion allein wirklich gewollt ist, VORHER das Motiv schreiben:
  `node scripts/deploy-guard.mjs produktion --nur-produktion "<Motiv>"` und dann `npx wrangler deploy`.

## Proben nach Staging (bitte)
1. MA-Konto am Handy, App kalt öffnen → Empfang « heute » (« Schön, dass du da bist »), nicht der Plan.
2. Deep-Link `/ma/plan` → bleibt auf dem Plan.
3. Token-Refresh mitten in der Arbeit → kein Sprung, der Reiter bleibt stehen.
4. Dispo-Konto öffnen → die Lage (« Guten Morgen »), wie heute.

## Rückweg
`971380f7b` ohne diesen Hotfix neu bauen und veröffentlichen — das ist genau der Stand, der jetzt live ist. Nichts an der Datenbank, keine Migration, kein Schalter zurückzudrehen.

## Hinweis für den nächsten Zug
Der nächste Zug MUSS `463a90e20` enthalten (oder darauf aufsetzen), sonst überschreibt der nächste Deploy den Empfang wieder — wie beim Rot-Hotfix `a128bd9da` am 01.11.
