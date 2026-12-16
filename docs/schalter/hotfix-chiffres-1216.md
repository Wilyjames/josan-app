# hotfix:chiffres_1216 — les chiffres justes, aucun faux 0 (FIX-CHIFFRES, audit 1 : B5, B4, G1, G2, G3, G5, G12, G13 — 16.12.2026)

**Clé** : `read_from["hotfix:chiffres_1216"] = "an"` — AUS par défaut (absente).
Module pur : `src/lib/hotfixChiffres1216.js` (`chiffres1216An`, `ausnahmenAnzeige`, `ausnahmenWeitere`, `bedingungenStundenEinmal`,
`nichtSollStatus`, `stundenSumme`, `bilanzWartet`). Affichage et calcul côté client seulement ; aucune migration, aucune écriture.

**Rückweg** : clé absente ou ≠ "an" → chaque appelant prend la branche d'hier, à l'octet (bancs
`src/__tests__/fix-chiffres-1216/`). Retour : retirer la clé de `read_from`.

## Ce que fait la clé

| # | Écran | AVANT | APRÈS | Fichier |
|---|---|---|---|---|
| B5 | Leitstand › tuile « Sonderfälle mit Handlungsbedarf » | heures et nombre des 6 premières règles | toutes les règles comptées et sommées ; la liste montre 6 et dit « und N weitere Regeln » | `leitstandPremium/modell.js`, `LeitstandPremium.jsx` |
| B4 | Kette der Stunde › carte Bedingungen | Σ des conditions (une Schicht de 8 Std. bloquée par Unterkunft et Material = 16 Std.) | union des Schichten : 8 Std. | `kettePremium/wahrheit.js` (`schichten` par condition), `KettePremium.jsx` |
| G1 | Kalender / Team-Cockpit / Übersicht | Urlaub, Krank, Frei comptés comme Soll-Tage ET comme « erfasst » | ni dus, ni comptés « erfasst » | `tagesbericht/logic.js` (`sollTage`, `periodenKennzahlen`) |
| G2 | Kalender, taux et couleur | le jour même dû dès 00:00 (23 % le 16.12 à 05:00) | taux sur les jours clos (+ aujourd'hui s'il est déjà saisi) ; « heute offen » à part ; couleur sur les jours clos | `logic.js`, `digzwLage.js` |
| G3 | Kalender « Stunden », Team-Cockpit « Gesamtstunden », Jahr, colonne KW | « mindestens 279,3 » / « 279,25 » / « 0 Std. » sans heure | une seule fonction : « mindestens 279,25 Std. » partout, « — » sans aucune heure | `stundenSumme` ; `digzwLage.js`, `TeamCockpit.jsx`, `JahrAnsicht.jsx`, `kalenderZustand.js` |
| G5 | Mein Regelkreis | « 0 h — nichts überfällig » en vert avec des objectifs non mesurés | « — · nicht gemessen » ; « Std. » | `premium/ProfilZieleVollPremium.jsx`, `leitstand/ProfilZieleVoll.jsx` |
| G12 | Bilanz schließt den Kreis | « Hält: 0 Std. von 1.200 Std. abgerufen » | « Noch keine abgerufenen Stunden — die Bilanz wartet auf den ersten LN » (nicht gemessen) | `q1Konzept/q1Konzept.js` |
| G13 | Vom Fakt zur Prognose | « 0 Std. » écrit en dur ; « Engpass: Bestätigt (− 24 Std.) » pour une semaine à venir | « — · nicht gemessen » ; « noch offen bei „Bestätigt“: 24 Std. (kein Verlust, die Woche kommt erst) » | `q6/FaktenPrognose.jsx` |

Paie : rien lu, rien écrit. App.jsx, AssistentFrage.jsx : intouchés. Fichiers existants : lignes complétées, aucune ajoutée.
