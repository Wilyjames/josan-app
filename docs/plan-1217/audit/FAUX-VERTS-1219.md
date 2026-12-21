# Audit « faux verts » (V2-MZ, ordre COORD 19.12) — base essai 1872d2782d

Question : un texte « tout bon » (« 100 % », « alle bereit », « alle bestätigt », « 0 offen », « keine Lücken », « OK », coche verte)
apparaît-il alors que rien n'a été lu ? Cas de départ (compte 2) : « 68,5 von 68,5 Std. bestätigt · 100 % » sur une semaine sans confirmation.

## 1. Sonde dynamique (Chromium, sans réseau)

`scripts/faux-verts-1219/sonde.vitest.mjs` — scène de C2-SANS-KOPIE (compte 2) : les 18 écrans V2 (Lage, Lage complète, Wochenplan,
Dossier, Vergleich, Krise, Selbst, Überwachung, Stadt, Terrain MA, Ergebniskontrolle, Mein Zwilling bureau et MA, Pilot ×2, Steuerung,
Szenarien, Modi) × 3 profils (Büro, Disponent, Mitarbeiter) × 390/1280. Carte : toutes les clés `concept:v2_…` lues par src/ (⊃ R0+R1+R2
+ écrans), `concept:v2_echte_daten_1217` et `fix:v2_sans_kopie_1219` AN. Chaque porte — appStand, client de base (porte appTor
`supabase`), portes des écrans (Selbst, Überwachung) — jouée :
`null` (absente) · `vide` (semaine lue sans Kasten, données vides, base qui rend `[]`) · `vide0` (aucune semaine) · `leve` (semaine
illisible, base qui lève, portes qui lèvent) · `voll` (contre-épreuve : semaine inventée _echtWelt.js, un poste ouvert Ost/SAKRA).
Lancer : copier en `src/__tests__/faux-verts-1219/sonde.test.js`, puis `FV_SONDE=<fichier> npx vitest run <ce fichier> --maxWorkers=1`.

Résultat :
- `null`, `vide`, `vide0`, `leve` : **0 texte « tout bon »** sur 108 vues par état. Seule touche : le Pilot, « … ÷ alle bestätigten »
  (formule du plan d'introduction, `src/modules/v2/gedaechtnis/nutzen.js:20`) — faux positif du détecteur.
- `leve` : 9 écrans tombent entiers (erreur de page « Woche unlesbar », rien affiché) — Dossier, Ergebniskontrolle, Krise, Modi,
  Mein Zwilling (bureau et MA), Steuerung, Vergleich, Wochenplan (Büro, Disponent ; MA : Modi, Vergleich). Pas vert, mais vide sans
  « nicht gelesen ». Info.
- `voll` (une semaine LUE avec un poste ouvert) : **ROUGE** — Lage et Lage complète disent « Posten offen: 0 · Teams vollständig:
  5 von 5 » et « Bedarfsdeckung 100 % · Basis Plan », alors que le Wochenplan porte Ost/SAKRA sans personne (`wer: null`, poste
  obligatoire). Voir F2.

## 2. Constats (fichier:ligne · clé)

| # | Où | Schéma | Clé | Zone |
|---|----|--------|-----|------|
| F1 | `src/modules/zwillingRegler/leitstand/kette.js:120` (`bestaetigt = geplant && !e.unbestaetigt`), maillon 3 l. 139 | absence de marque = confirmé : le maillon 3 n'a AUCUNE condition « lu », contrairement aux maillons 4 (`durchGelesen`, l. 109/163), 5 (`lnGelesen`), 6 (`istGelesen`). Porte des Zusagen non chargée → toutes les heures planifiées « bestätigt » → « x von x Std. bestätigt · 100 % » | lu par V2 via `V2LageKopf.jsx:20` → `leitstandRechnen` → `lageKopf.js:23-31` (`concept:v2_ecran_lage_1217`, `concept:v2_ecran_lage_voll_1218`) ; et le Leitstand legacy | Leitstand (pas MZ) — c'est le cas de compte 2 |
| F1b | même schéma : `src/modules/zwillingRegler/stundenKette.js:213`, `src/modules/zwillingRegler/kettePremium/wahrheit.js:91`, `src/modules/zwillingRegler/conceptReste/plan.js:64`, `src/lib/assistent/wissen/gruppe-kaufmaennisch.js:357` (`geleistet` si `!e.unbestaetigt`) | absence de marque = confirmé / geleistet | Kette der Stunde, Wahrheit, Concept-Reste, assistant | hors MZ |
| F2 | `src/modules/v2/ansicht/lage/modell.js:81-82,87` (`Posten offen`, `Teams vollständig`) et `:122-126` (`zugeteilt` → Bedarfsdeckung) | `verdikt.fehlend` lu comme « postes non pourvus du plan ». Or `fehlend` = ce que le moteur NE PEUT PAS pourvoir (`src/modules/v2/personal/motor.js:406-419` : le moteur remplit lui-même le poste vide avec un candidat). Plan avec poste vide → « 0 offen », « 5 von 5 », « 100 % » | `concept:v2_ecran_lage_1217`, `concept:v2_ecran_lage_voll_1218` | V2 Lage (pas MZ) — à arbitrer : le chiffre doit dire le plan, pas la faisabilité |
| F3 | `src/modules/v2/anschluss/sicht.js:110` (`texte`) appelé l. 140 pour `fehlend` | `fehlend` inconnu (`null`/absent) → `[]` = « équipe complète » ; une entrée filtrée (NIE) disparaît au lieu de compter | toute vue filtrée par profil (`fix:v2_namen_verdikt_1219` / leser) | latent (le moteur rend toujours une liste) ; V2 anschluss |
| F4 | `src/modules/v2/propagation/sichtbarkeit.js:69-70, 76` (`verdiktFuer`) | verdict non visible ou profil sans détail → `fehlend: []`, `quellen: {}` → compterait « complet » et « bestimmbar » (Dokumentdeckung) | canal export/assistant ; non utilisé par les écrans (ils passent par sicht.js) | latent |
| F5 | `src/modules/zwillingRegler/r36/klassement.js:193` (`lueckeInStunden`), `premium/R36Premium.jsx:49-50`, `r36/VorschlagWirkung.jsx:25` | liste des postes non lue → `[]` → « 0 Std. · keine Lücke » ton ok / « Kein Posten bleibt offen. » | `zwilling:premium_ueberall_1213` (Planungsassistent) | hors périmètre (même schéma) |
| F6 | `src/modules/zwillingRegler/premium/VorausblickPremium.jsx:28,32` | `ab.fehlend` absent → `[]` → « ✓ alle Wochen gedeckt » (gardé par `gemessen` et `wochen.length`, mais pas par la lecture de `fehlend`) | `zwilling:premium_ueberall_1213` | Vorausblick — faible |
| I1 | Mein Zwilling (legacy) `src/modules/tagesbericht/components/MeinZwillingFokus.jsx:293-294` | « Alles erledigt » + coche : la lecture tombée du catalogue n'est prise en compte que sous `hotfix:lesbar_1215` | AN en prod (relevé 19.12 00:50) → **pas de faux vert en prod** | MZ legacy — rien à faire sous la carte prod |
| I2 | `src/modules/zwillingRegler/q3/vorausO2.js:69`, `hotfixMaMindestens1216.js`, `hotfixChiffresZwilling1215.js` | « ✓ nichts offen » / compteurs : gardés par `w.gelesen` et « mind. N » | `hotfix:ma_mindestens_1216`, `hotfix:chiffres_zwilling_1215` AN en prod | OK |

## 3. Ma zone (V2 Mein Zwilling, `src/modules/v2/ansicht/mz`)

0 faux vert : V2MeinZwilling (bureau et MA) dit « nicht gelesen » dans les 3 états vides (14 à 20 « nicht gelesen », 10 à 15 « nicht gemessen ») et n’a aucun texte « tout bon »
dans l'état rempli. Rien à corriger. Sous `leve`, l'écran tombe entier (erreur de page) — signalé en §1.

Aucun fichier de paie lu ni importé ; `woche.js` (import de `leitstand/kette.js:21`) non ouvert.
