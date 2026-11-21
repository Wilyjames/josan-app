# Runbook · Schalter `fahrgemeinschaft:handfahrten_ma` — der MA sieht seine Hand-Fahrten und wird benachrichtigt

14.11.2026 (FZ-09, Zug 41, C6b ; Quelle fix/k3-fg-ma @7677639ae4, Audit 07-B-01). Client:
`src/modules/fahrgemeinschaft/repository.js` (`einsteigen`, `aussteigen`, `handwegGlocke`),
`src/modules/fahrgemeinschaft/meineFahrten.js` (`meineHandFahrten`), Anzeige in `src/legacy/App.jsx` (`MaFahrgemeinschaftPanel`).
Keine Migration: der Server liefert dem MA-Konto schon nur seine Fahrten (Projektor „fahrt“, 20261029180700).
Bänke: `src/modules/fahrgemeinschaft/__tests__/k3-fg-ma-07b01-handweg-in-der-ma-karte.test.js` (EIN),
`src/modules/fahrgemeinschaft/__tests__/fz09-schalter-aus.test.js` (AUS), `src/__tests__/m5-t41-fz09/fz09-app-schalter-aus.test.js`.

## Was der Schalter tut
- AUS (Standard, kein Eintrag): wie bisher in Prod. Setzt die Dispo jemanden im Bereich „Fahrten“ von Hand ein oder aus,
  klingelt keine Glocke. Die Karte „Meine Fahrgemeinschaft“ zeigt nur bestätigte Fahrgemeinschaften.
- EIN: wer ein- oder ausgesetzt wird, und der Fahrer, bekommen je eine Glocke („Fahrt: du fährst mit“ / „… nicht mehr mit“,
  „Fahrt: neuer Mitfahrer“ / „Mitfahrer ausgestiegen“). Die Karte des MA zeigt zusätzlich seine kommenden Hand-Fahrten
  (Ziel, Tag, Abfahrt, Treffpunkt, ob er fährt), ohne Namen anderer, ohne Adressen.

## Einschalten
```sql
update public.app_config set value = value || '{"fahrgemeinschaft:handfahrten_ma": "an"}'::jsonb where key = 'read_from';
```
Wirkt ohne Deploy (der Client liest `read_from` alle 5 Minuten neu).

## Rücksprung
```sql
update public.app_config set value = value - 'fahrgemeinschaft:handfahrten_ma' where key = 'read_from';
```
Keine Daten nachzuspielen: schon gesendete Glocken bleiben, neue kommen nicht mehr ; der Schalter löscht nichts.

## T44.9 (16.11.2026) — das Portieren in den LEBENDEN Schirm

Seit `MQ_PROFIL=true` (`src/legacy/App.jsx:654`) wird `MaFahrgemeinschaftPanel` **nicht mehr montiert**: der Handweg lag in der toten Zone Z4. Die Karte, die der Mitarbeiter wirklich öffnet, ist `src/modules/ma-profil/ProfilMaquette.jsx`, Abschnitt `sFg` — dort steht er jetzt.

**AUS bleibt Wort für Wort AUS.** Die zusätzliche Lesung startet nicht (`enabled: handAn`), die Liste ist leer, und der Satz „Aktuell bist du in keiner bestätigten Fahrgemeinschaft." steht genau da, wo er heute steht.

**EIN: der Satz wartet auf BEIDE Quellen.** `handAn && !fgQ.isLoading && !handQ.isLoading && !fgMeine.length && !fgHand.length`. Genau das ist der Fehler, den 07-B-01 behebt: ein Satz, der lügt — „du bist in keiner Fahrgemeinschaft", gesagt zu jemandem, den die Dispo gerade von Hand ins Auto eingetragen hat.

**Nur Lesen.** Kein Knopf auf einer Fahrt des Handwegs, und keine fremden Namen: der Block liest ausschließlich die Felder, die `meineHandFahrten` durchlässt (`datum`, `baustelle`, `abfahrtZeit`, `treffpunkt`, `binFahrer`). Die Bank prüft die Feldliste selbst.

**Zugriff auf das Depot ist gekapselt.** `fgRepo.fahrgemeinschaftRepository` und `fgRepo.FAHRG_QK` werden in einem `try` gelesen: Bänke, die diesen Schirm montieren, DOPPELN das Depot-Modul, und vitest wirft beim Lesen eines im Doppel fehlenden Exports — ein zusätzlicher benannter Import hätte alle sieben rot gemacht. Fehlt das Depot, gilt der Schalter als AUS, wie jede fehlgeschlagene Lesung.

Der Platzdeckel an der Tür bleibt unberührt (`fahrgemeinschaft:plaetze_deckel`).

Bank: die Klauseln `T44.9 FZ-09` in `src/modules/fahrgemeinschaft/__tests__/k3-fg-ma-07b01-handweg-in-der-ma-karte.test.js`. Die Klauseln, die `App.jsx` lesen, sind weder entfernt noch entschärft.

## T44.9 — LA SECONDE CLÉ : `fahrgemeinschaft:handfahrten_ma_profil` (décision M3 obmq, sur CTRL ik69)

`fahrgemeinschaft:handfahrten_ma` est **posée en V5 ce soir**. Elle allume le Handweg tel que le train 41 l'a écrit — dans la zone morte Z4, que plus personne ne monte depuis `MQ_PROFIL=true`. Le portage T44.9 branche la même lecture sur la carte que le MA ouvre vraiment (`ProfilMaquette`). Livré derrière cette seule clé, il se serait allumé **tout seul** le soir de la pose, sans que personne ne l'ait demandé ni regardé une première fois.

La carte vivante exige donc **les deux** clés à `"an"` :

- `fahrgemeinschaft:handfahrten_ma` — celle du 41, posée en V5 ;
- `fahrgemeinschaft:handfahrten_ma_profil` — **neuve, AUS**, celle de l'écran vivant.

Porte unique : `handfahrtenProfilAn(repo)` dans `src/modules/fahrgemeinschaft/handfahrtenProfil.js`. Les deux clés sont lues par `schalterAn(clé)` (M6 94ec) : `readFromKarte()` ne prend aucun argument et rend la carte — la comparer à `"an"` est toujours faux, et une clé lue ainsi ne s'allumerait jamais, même posée.

**Le cas de ce soir, nommé au banc** : clé V5 posée, clé du profil pas posée → la carte vivante ne change RIEN. Le banc le vérifie aussi dans l'autre sens, et refuse toute valeur qui n'est pas exactement `"an"`.

Sans dépôt (un banc qui double le module), les deux clés ne suffisent pas : `handfahrtenRepo` rend `null` plutôt que de lever, et la porte vaut AUS.

## Un piège qui a coûté quatre liens d'invalidation

La `queryKey` du Handweg s'écrivait `const handQK = (() => { … fgRepo.FAHRG_QK … })() || [...]`. `scripts/echtzeit-karte.mjs` lit la racine d'une `queryKey` **dans le texte** : écrite ainsi, elle était illisible. Résultat mesuré : la racine `fahrgemeinschaft` perdait quatre lecteurs — `app:stammdaten`, `state:qualis`, `state:verwaltung`, `foto:` — et l'écran du MA pouvait rester périmé après une écriture des Stammdaten. La racine est donc redevenue **littérale** (`["fahrgemeinschaft", "handweg"]`), ce que le dépôt invalide déjà par préfixe (`FAHRG_QK = ["fahrgemeinschaft"]`). Deux clauses de banc épinglent ce littéral et disent pourquoi.

## Banc
`src/modules/fahrgemeinschaft/__tests__/fz09-profil-zwei-schalter.test.js` (11 clauses) et les clauses T44.9 de `k3-fg-ma-07b01-handweg-in-der-ma-karte.test.js`.

## 21.11.2026 · n°188 D « handfahrten-glocken » — die Hand-Fahrt klingelt auch bei Anlegen, Ändern, Löschen, Ausfall

Quelle: Konstat Projektierung n°188, Punkte 1–4 (bis hierhin klingelten im Register der Fahrten nur `einsteigen` und `aussteigen`).
Code: `src/modules/fahrgemeinschaft/handfahrtGlocken1121.js`, aufgerufen am Ende von `anlegen`, `aendern`, `loeschen`,
`wiederherstellen`, `_roh.fahrerAusgefallen`, `fahrerZurueck` (`repository.js`, je Zeilenende). Gelesen `schalterAn(K) === true` in einem `try`.
Bank: `src/__tests__/m8-nuit-1121/fg-handfahrten-glocken.test.js` (EIN, Gegenfall, stumme Glocke, sechs Zeugen AUS).

- **AUS**: wie bisher, Wort für Wort — keine dieser Glocken.
- **EIN**:
  - Anlegen → der eingeteilte Fahrer („Fahrt: du fährst“).
  - Ändern von Tag, Abfahrt, Treffpunkt, Ziel, Baustelle, Fahrzeug oder Fahrer → die Besatzung („Fahrt geändert“).
    Beim Fahrerwechsel: der alte Fahrer („… du fährst nicht mehr“), der neue („Fahrt: du fährst“). Ein Patch ohne Änderung klingelt nicht.
  - Löschen → die Besatzung („Fahrt abgesagt“, mit Grund). Wiederherstellen → „Fahrt wieder aktiv“.
  - Fahrer einer reinen Hand-Fahrt als nicht durchgeführt festgestellt → die Dispo (`fahrt-fahrer-fehlt:<ma>:<tag>`, wie die FG-Glocke, nur Dispo).
    Der Befund zurückgenommen → die Glocke fällt. Ein neuer Fahrer, oder die gelöschte Fahrt, nimmt sie zurück, sobald keine Fahrt des Tages mehr wartet.
- Eine Glocke je Geste (Suffix), im Hintergrund über `melde`: keine Geste wartet auf ihre Glocke.
- **Achtung, Prod**: diese Clé steht in Prod auf `"an"`. Mit dem Merge klingeln diese Glocken dort sofort, ohne eigene Pose.
  Rücksprung nur für diese neuen Glocken: Revert des Lots (die Clé nimmt auch einsteigen/aussteigen und die Karte zurück).
