# Runbook · Schalter `ma:meine_meldungen` — der MA liest seine eigenen Meldungen wieder

14.11.2026 (FZ-08, Zug 41, C6b ; Quellen a95340ab13, acc7f63d90, 3b8e8380f0, 88f77daa3e). Client:
`src/modules/fuhrpark/meineMeldungen.js` (`meineMeldungen`), `src/modules/fahrgemeinschaft/meineMeldungen.js`
(`meineFgMeldungen`), Anzeige in `src/legacy/App.jsx` (`MaFahrzeugPanel`, `MaFahrgemeinschaftPanel`).
Keine Migration: das Leserecht des Servers besteht schon (Projektor `fg_probleme`, Fuhrpark-Übersicht).
Bänke: `src/__tests__/m5-t41-fz08/fz08-meine-meldungen-schalter-aus.test.js`,
`src/__tests__/u-app3-h-1111/ab11-ab2-0-meine-meldungen-app.test.js`,
`src/modules/fuhrpark/__tests__/ba05-meine-meldungen-pglite.test.js`,
`src/modules/fahrgemeinschaft/__tests__/ba05-fg-probleme-eigene-pglite.test.js`.

## Was der Schalter tut
- AUS (Standard, kein Eintrag): wie bisher in Prod. MEIN FAHRZEUG und MEINE FAHRGEMEINSCHAFT zeigen keine
  Liste „Meine Meldungen“, und die zusätzliche Lesung der FG-Probleme startet nicht.
- EIN: der Mitarbeiter sieht unter „Meine Meldungen“ seine eigenen Pannen und Fahrzeuganfragen (MEIN FAHRZEUG)
  und seine eigenen Fahrgemeinschafts-Probleme (MEINE FAHRGEMEINSCHAFT), jeweils mit Status. Nur Lesen, kein Knopf.
  Bekannte Grenze: FG-Probleme werden am NAMEN erkannt, zwei Namensgleiche sehen sich gegenseitig.

## Einschalten
```sql
update public.app_config set value = value || '{"ma:meine_meldungen": "an"}'::jsonb where key = 'read_from';
```
Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Rücksprung
```sql
update public.app_config set value = value - 'ma:meine_meldungen' where key = 'read_from';
```
Keine Daten nachzuspielen: der Schalter löscht nichts und schreibt nichts.

## T44.9 (16.11.2026) — das Portieren in den LEBENDEN Schirm

Seit `MQ_PROFIL=true` (`src/legacy/App.jsx:654`) werden `MaFahrzeugPanel` und `MaFahrgemeinschaftPanel` **nicht mehr montiert**: beide Listen lagen in einer toten Zone, der Schalter hätte EIN sein können, ohne dass irgendwer etwas gesehen hätte. Sie sind jetzt in `src/modules/ma-profil/ProfilMaquette.jsx`, im Schirm, den der Mitarbeiter wirklich öffnet:

- **MEIN FAHRZEUG** → Abschnitt `sFz`, Anker `fuhrpark-meine-meldungen-ma`. Nichts, solange der Fuhrpark lädt oder die Lesung gescheitert ist (`!fp.laedt && !fp.fehler`).
- **MEINE FAHRGEMEINSCHAFT** → Abschnitt `sFg`, Anker `fg-meine-meldungen-ma`.

AUS bleibt AUS: die zusätzliche Lesung der FG-Probleme startet gar nicht (`enabled: meldAnMa && !!clean(nm)`), und beide Listen sind leer. Nur Lesen, kein Knopf — die Bank prüft das (`not.toMatch(/onClick|<button/)`).

**Derselbe Name auf beiden Seiten.** Das Melden schreibt unter `nm` (`fgProblemRepository.melden(…, nm)`), und die Lesung vergleicht `{ maName: nm }`. Sonst sähe der Mitarbeiter nie, was er gerade geschickt hat. Die bekannte Grenze (zwei Namensgleiche sehen sich) bleibt unverändert.

**Auffrischen nach einem Melden** läuft über `fgMeldQ.refetch()`, in einem `try`, NACH dem Schreiben und VOR der Bestätigung: fällt es aus, ist die Meldung trotzdem raus und der Mitarbeiter erfährt es. Bewusst **kein** `useQueryClient`: dieser Schirm wird von sieben Bänken ohne `QueryClientProvider` montiert, ein zusätzlicher Hook hätte sie alle rot gemacht.

Bank: die Klauseln `T44.9 P64 + FZ-08` in `src/__tests__/u-app3-h-1111/ab11-ab2-0-meine-meldungen-app.test.js`. Die Klauseln, die `App.jsx` lesen, sind weder entfernt noch entschärft: sie bleiben die Montagekontrolle der toten Zone.

## T44.9 — LA SECONDE CLÉ : `ma:meine_meldungen_profil` (décision M3 obmq, sur CTRL ik69)

`ma:meine_meldungen` est **posée en V5 ce soir**. Elle allume les deux listes telles que le train 41 les a écrites — dans l'écran mort (`MaFahrzeugPanel`, `MaFahrgemeinschaftPanel`), que plus personne ne monte depuis `MQ_PROFIL=true`. Le portage T44.9 branche les mêmes listes sur la carte que le MA ouvre vraiment. Livré derrière cette seule clé, il se serait allumé **tout seul** le soir de la pose.

L'écran vivant exige donc **les deux** clés à `"an"` :

- `ma:meine_meldungen` — celle du 41, posée en V5 ;
- `ma:meine_meldungen_profil` — **neuve, AUS**, celle de l'écran vivant.

Porte unique : `meineMeldungenProfilAn()` dans `src/modules/ma-profil/meineMeldungenSchalter.js`, les deux lues par `schalterAn(clé) === true` (M6 94ec). Le banc nomme le cas de ce soir — V5 posée, clé du profil pas posée → rien ne change — et le vérifie aussi dans l'autre sens.

## Une liste était dans la mauvaise carte

En relisant ma propre livraison : le bloc « MES signalements **Fahrzeug** » (pannes et demandes de véhicule) était posé dans la carte **MEINE UNTERKUNFT**, juste après le bouton « Problem in der Unterkunft melden ». Le banc d'origine épinglait l'**ancre**, pas la carte qui la contient — il restait donc vert avec les pannes de véhicule affichées sous « Unterkunft ». Le bloc est remis dans `sFz` (`id="pf-fz"`), et deux clauses épinglent désormais chaque liste **dans sa carte**, par l'identifiant de la section. Vérifié rouge sur l'ancien code avant correction.

## Où vivent les deux réductions, et pourquoi là

`meineMeld` et `meineFg` sont posées juste avant les cartes qui les consomment, **loin des requêtes**. Ce n'est pas une question de goût : `scripts/echtzeit-karte.mjs` lit les sources d'une requête dans une fenêtre de texte qui suit son `queryFn`. Posées juste sous `fgMeldQ`, elles changeaient ce que le relevé voyait, et la racine `fahrgemeinschaft` perdait quatre lecteurs — `app:stammdaten`, `state:qualis`, `state:verwaltung`, `foto:` — donc l'écran du MA pouvait rester périmé après une écriture des Stammdaten. Mesuré par bissection, pas supposé. À leur place actuelle, la carte se régénère à l'identique.

## Banc
`src/__tests__/t44-p64fz08/p64fz08-zwei-schalter.test.js` (12 clauses) et les clauses T44.9 de `ab11-ab2-0-meine-meldungen-app.test.js`.

**Profil** : nur Mitarbeiter — in der Mitarbeiter-App; Büro-Profile sehen es nur in der geliehenen Ansicht „als Mitarbeiter“ (Nur-Ansicht). Beleg: `src/legacy/App.jsx:3292` (`screen==="ma"`), `src/legacy/App.jsx:3275` (`viewAsMa`), `src/legacy/App.jsx:20057` (`MaFahrgemeinschaftPanel`).
