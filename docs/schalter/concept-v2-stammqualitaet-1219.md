# concept:v2_stammqualitaet_1219 — V2 · « Vom Büro zu erfassen » (Stammdaten-Qualität, plan 1217, compte 2, lot F14)

**Clé** : `read_from["concept:v2_stammqualitaet_1219"] = "an"` — livrée AUS (absente).
Lue par `src/modules/v2/stammqualitaet/schalter.js` (`stammQualitaetAn`) ; composant `src/modules/v2/ansicht/stammqualitaet/V2StammQualitaet.jsx`,
moteur pur `src/modules/v2/stammqualitaet/stammQualitaet.js`.

**Profil** : Büro (Disposition, Verwaltung, Geschäftsführung, Administrator) — Namen der Mitarbeiter nur mit `buero`; ohne: nur Zahlen. Mitarbeiter-Konten sehen die Liste nicht.

**Empfehlung: an** — montiert unter dem Lage-Kopf (C2-MONTAGES-C2, lot F33 : `v2/ansicht/stammqualitaet/stammHost.jsx`, `stammDazu` in der bestehenden Rückgabezeile von `V2LageKopf.jsx`, mit `onGehZu` des Hosts ; `buero` = das Konto hat ein Büro-Profil).

**Rückweg** : clé absente ou ≠ "an" → `V2StammQualitaet` rend `null` avant tout calcul, sans abonnement au relais : l'hôte est identique à l'octet (banc `stammqualitaet-1219.test.jsx`).
En base : rien n'est écrit, aucune migration ni table — après l'arrêt de la clé, rien ne reste et rien n'est à défaire.

**Lohn/Projekte : manuell, auf Wunsch des Chefs** — la liste ne lit ni paie ni projet, et n'écrit rien.

## Ce que fait la clé
Quatre familles, lues dans l'état DÉJÀ chargé par l'app (`anschluss/appStand.js`, lecture seule) :

| Famille | « à compléter » quand | Où on complète (vue existante) |
|---|---|---|
| Qualifikationen | Mitarbeiter actif du terrain (pas le bureau, `istBuero`) sans aucune Qualifikation dans `state:qualis` | `stamm` — Stammdaten › Mitarbeiter › Qualifikationen |
| Führerschein-Klassen | permis saisi (numéro) sans classe | `fzteam` — Fuhrpark › Führerscheine |
| Fahrzeug-Typen | véhicule (hors « stillgelegt ») sans type « auto » / « bus » | `fzteam` — Fuhrpark › Fahrzeug › Typ |
| Mindestbestand Material | article actif sans Mindestbestand (vide, absent ou 0 = valeur de création, `material/logic.js`) | `material` — Material › Artikel |

## Valeurs par défaut (aucune à régler)
- Aucun seuil : une fiche est complète ou ne l'est pas ; la règle est celle des modules eux-mêmes (types du Fuhrpark `auto`/`bus` — `fuhrpark/suche/quellen.js` ; Mindestbestand 0 = non posé — `material/logic.js` l. 265 ; fiche active — `stammdaten/ficheLuecken.js#ficheAktiv`).
- Source absente → « nicht gelesen », jamais « 0 offen » (clé AUS : le relais `zusatz.js` ne porte pas `fuehrerscheine` → la famille Führerschein dit « nicht gelesen » ; clé AN : `zusatzLesen` porte `fuhrpark.fuehrerscheine` — raccord C1 n° 27, K-RACCORDS-C1, banc `anschluss/__tests__/zusatz-fuehrerscheine-1219.test.js`, AUS à l'octet `raccords-c1-aus-octet-1219.test.js`).
- Constat de départ (FILE-LOTS F14) : 15 articles sur 16 sans Mindestbestand en prod — la liste les nommera, sans proposer de valeur.

## Signal
Type V2 « stammdaten_unvollstaendig » dans `signale1216/signalPlan.js` (patch C2-BESOINS 08, posé par C2-MONTAGES-C2), sous la MÊME clé : destinataires Verwaltung + Disposition (`verwaltung`, `einsatzleiter`), digest « Einmal am Tag », Frist 5 Werktage = 7 Tage. Clé AUS : aucune lecture ne le voit (banc `signalPlan-1216.test.js` ⑩).

Rien n'est écrit ni envoyé. Paie : rien lu. Aucune ville, aucun motif d'absence, aucun montant.
