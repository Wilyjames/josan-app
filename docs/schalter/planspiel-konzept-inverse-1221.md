# planspiel:konzept_inverse_1221 — Planspiel : le jumeau inversé et la résilience (concept ch. 8) lancés depuis la ville

**Clé** : `read_from["planspiel:konzept_inverse_1221"] = "an"` — **livrée AUS** (absente). Lue par le client seulement : `src/modules/planspiel1215/host/konzeptInverse1221.js` (`konzeptInverseAn`), par le pied `host/pied1221/konzeptInverse.js` (registre `host/innenPied1221.js`, lu par `host/innenMotor.jsx#oeffnen`).
**Retour** : « aus » ou absente → l'intérieur de « Der Zwilling » ne reçoit aucun pied, `host/KonzeptInverse1221.jsx` n'est jamais chargé : Planspiel identique à l'octet. Aucune donnée écrite.

**Pourquoi** : ordre du Chef (21.12) : tout le concept doit se FAIRE dans le Planspiel. Le ch. 8 (partir du résultat, ordre d'arbitrage, fragilité, options qui expirent, stratégie) n'était lançable que dans la Zwilling-Steuerung › Vergleich, et la ville ne montrait rien.

**Profil** : wer heute das Innere von « Der Zwilling » öffnen darf. Montants (8.1, 8.5) : Geschäftsführung seulement (`ziel/rahmen.js#betraegeFuer`). Noms (8.3) : règle des noms (`anschluss/namenSicht.js` : bureau = le nom, sinon « eine Person »). Fristen (8.4) : un Mitarbeiter ne voit que lui-même (`fristenEcht.js`).

## Ce que fait la clé AN

Planspiel › Karte › clic sur « Der Zwilling » (zw.tuerme) › l'intérieur d'hier, puis dessous **« Vom Ziel her rechnen · Widerstandskraft »**, cinq parties, chacune avec son geste, sur une COPIE de la semaine lue (`appStand`) :
- **1 · Ziel suchen** (§8.1) : le mandat dit (feste Zusagen, la nuit la plus tendue comme Störung, leviers, montants) ; gestes « mit Absage in der engsten Nacht » / « ohne diese Störung » (`reelWelt.js#zielEcht`) ;
- **2 · Reihenfolge beim Abwägen** (§8.2) : l'ordre ① … ⑥ et les plans classés dans cet ordre (`rang: true` → `abwaegungRang.js#rangReihenfolge`), « hält die Absage aus » ou non ;
- **3 · Wie zerbrechlich ist die Woche?** (§8.3) : chaque personne de la semaine retirée à son tour (`resilienz/fragilitaet.js#einzelpunkte`, 40 au plus) ; les Einzelpunkte et leurs Schichten ; **sur la ville** : « Der Zwilling » et les Baustellen concernées marqués « Einzelpunkte · Probe » ; gestes « Auf der Karte zeigen » et « Markierung entfernen » ;
- **4 · Was bald abläuft** (§8.4) : les échéances lues (`fristenEcht.js#fristenEchtLesen`), la plus proche d'abord, TT.MM.JJJJ ;
- **5 · Strategie in 30 oder 90 Tagen** (§8.5) : `reelWelt.js#strategieReal` (Einstellung, Schulung ; location et réorganisation « nicht gelesen »).
- Aucun montant inventé : « 0 € bekannt · n Betrag nicht gemessen » est dit « nicht gemessen (n Beträge ohne Preis) ». Sans plan lu : « nicht gelesen ».

## Empfehlung

**Empfehlung: an** — avec `planspiel:innen_ansicht_1218`, `planspiel:innen_zwilling_1218`, `concept:v2_echte_daten_1217` (AN en prod). La marque de la ville est celle de `planspiel:konzept_krise_1221` (host/krisenStadt1221.js) : une seule simulation marquée à la fois.

## Rückweg

Clé à « aus » : effet immédiat. Retrait complet : supprimer `host/konzeptInverse1221.js`, `host/konzeptInverseModell1221.js`, `host/KonzeptInverse1221.jsx`, `host/pied1221/konzeptInverse.js`, les options `ort`/`bauEtikett` de `host/krisenStadt1221.js`, le banc, la ligne de `src/modules/v2/pilot/plan.js`, cette fiche.

## Fichiers

`src/modules/planspiel1215/host/{konzeptInverse1221.js,konzeptInverseModell1221.js,KonzeptInverse1221.jsx,krisenStadt1221.js,pied1221/konzeptInverse.js}` ; `src/modules/v2/pilot/plan.js` (1 ligne) ; cette fiche. Aucun moteur modifié.

## Bancs

`src/modules/planspiel1215/host/__tests__/konzept-inverse-1221.test.jsx` (UTC et Europe/Berlin). Banc sur l'app montée : `node scripts/planspiel-konzept-1221/krise-app.mjs --karte <CLES-PROD-1330.tsv> --inverse`.

## Standardwerte

40 personnes au plus dans la recherche des Einzelpunkte (temps de calcul) ; horizons 30 et 90 jours (ceux de l'écran Strategie).
