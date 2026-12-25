# Der Zwilling löst jedes Problem mit einem Knopf (ordre du Chef, 24.12.2026, 23:08) — PRIORITÉ n° 1

> **PREMIER LOT COMPLET (JUMEAU-1, 25.12., 00:04) : app `c4/jumeau1-loesen-1224` @ aaf858e7986, page `c4/jumeau1-ruhe-1224` @ 52654c472af.** Clé `zwilling:loest_alles_1224`. Avec la migration de Z1 (20261224016000).
> Vu et fait dans l'app montée (1440 et 390), base du banc relue : `beleg` et `ln`, tous ensemble, une ligne seule, « Rückgängig » ; et « Aufgabe an … » pour toutes les autres causes.
> - Un domaine = deux fichiers, trouvés tout seuls, personne n'écrit dans `register.js` : `u-<domaine>.js` → `export const LOESUNGEN = […]` (pur) ; `u-<domaine>-tueren.js` → `export const TUEREN = { nom: async (args, wer) => ({ getan, nicht, text, namen?, hinweis?, zurueck: { porte, args } | null }) }`.
> - Une solution : `{ id, ursache, haupt, einzeln, nurEinzeln?, kurz?, knopf(n, dinge), wirkung(n, dinge), recht: ['kraftstoff'] | null, passt?(ding), porte: 'nom', args(dinge, { eingabe }), eingabe?, bestaetigen?, aufgabe? }`. `kurz` = le mot sur une ligne (« Erinnern »). `aufgabe: true` : cette solution est déjà une tâche, la tâche générale ne s'ajoute pas.
> - Un Ding : `{ id, name?, leute?, namen? }`, `id` = l'identifiant du moteur (`anfrage:…`, `ln:<Montag>:<Kasten>-<Tag>`, `ln-woche:<Montag>:<Kasten>:…`, `schicht:…`).
> - Rappeler des personnes : ne refaites pas l'envoi. `erinnern.js#erinnern({ ursache, zeilen: [{ ding, an: 'ma:<id>', name, text, glocke? }], meldung, nicht }, wer)` rend directement le résultat du contrat ; retour : porte `erinnernZurueck`.
> - Wily et la Lage : `register.js#knoepfeFuer(ursache, dinge, wer)` ; l'appui `ausfuehren.js#ausfuehren({ ursache, loesung, dinge, eingabe })` ; le retour `zuruecknehmen(zurueck, getan)`.
> - La page : `LOESEN.zone(ursache, [numéros OBJ])` et `LOESEN.zeile(ursache, d, html, liste)` (seite/loesen.js), déjà posés dans la fenêtre d'une cause et dans la liste d'un cas. À LOTS-VILLE : la carte d'une chose, le Gebäude, « Das brennt ».
> - `data-do` : `loesung:<Zone>:<id>` · `loesungZ:<Zone>:<Nr>:<id>` · `loesungZurueck:<nr>`.

Ses mots : « le jumeau numérique doit avoir pour chaque cas tous les boutons nécessaires pour pouvoir résoudre les problèmes. À chaque problème posé, le jumeau devrait avoir des alternatives proposées de telle sorte qu'il faut seulement qu'il appuie sur un bouton et ça va … on doit pouvoir tout régler du digital Zwilling … appuyer sur un bouton et tous ceux qui n'ont pas encore envoyé leur Tankbeleg reçoivent un rappel. » Puis : « pareil pour les Leistungsnachweise et pour tous les autres profils, modules et Abteilungen ».

L'exemple qu'il montre : la fenêtre « Tankbeleg fehlt: 19 » (Dran: 6 Personen) n'a que « Alle 58 nach Ursache » et « Schließen ». Aucun bouton n'agit.

## Ce qu'on doit voir
1. **En haut de chaque fenêtre de cause**, juste sous « Dran: … » : le bouton principal dit son effet entier, avec le nombre : « 6 Personen jetzt erinnern ». À côté, deux ou trois **alternatives** qui sont de vraies autres solutions (Tankbeleg : « Beleg selbst eintragen », « Als verloren melden », « Aufgabe an Kraftstoff »).
2. **Sur chaque ligne** : son propre bouton (« Erinnern »), sans ouvrir la carte.
3. **Le même jeu de boutons** sur la carte d'une chose, au Gebäude, à « Das brennt », dans la fenêtre de Wily et sur la Lage : une seule source, partout les mêmes mots.
4. **Un appui suffit.** Le bouton dit l'effet, l'appui l'exécute. Ensuite, à la même place : « 6 Personen erinnert, 23:12 », les noms, et « Rückgängig » quand la porte le sait. Les lignes réglées quittent la liste ou disent « erinnert, 23:12 ».
5. Une petite carte de confirmation seulement là où l'app l'a déjà aujourd'hui (argent, suppression définitive). Lexoffice : jamais envoyé d'ici.
6. Le profil n'a pas le droit d'écrire : le bouton donne la tâche au service qui peut (« Aufgabe an die Lohnbuchhaltung »). Jamais un bouton mort, jamais une fenêtre sans bouton.

## Contrat (une seule source : l'app)
- Dossier `src/lib/zwilling/loesen/` : `vertrag.js`, `register.js`, `ausfuehren.js` (JUMEAU-1) ; un fichier par domaine `u-<domaine>.js`.
- Une solution : `{ id, ursache, knopf(n, dinge), wirkung(n, dinge), haupt: true|false, einzeln: true|false, satz(dinge) | porte + args(dinge), zurueck }`. `satz` = l'ordre que Wily exécute déjà (voll1224/…) ; sinon la porte de l'écran (repository). Aucune écriture neuve si une porte existe. SMART-1 a déjà des phrases dans `loesung1224.js` (DIREKT) : les reprendre, pas les copier.
- **Elle agit sur exactement les lignes montrées** (leurs identifiants), jamais sur « tout ce qui manque » ; une personne avec cinq Belege reçoit UN rappel qui les nomme tous.
- Page → app : `{ art: 'loesung-tun', nr, ursache, loesung, dinge }` ; app → page : `{ art: 'loesung-stand', nr, getan, nicht: [[ding, grund]], text, zurueck }`. L'app refait ses contrôles et ses droits. L'état « déjà rappelé » se lit au retour (qui, quand), pour toutes les personnes du bureau.
- Causes = la table `U` de `seite/stau.js` (45), plus les sortes `SO` de `teile/c7-zahlen.js` (17).
- Clé : `zwilling:loest_alles_1224`. Elle s'allume à la pose.

## Qui fait quoi
| Fenêtre | Part |
|---|---|
| JUMEAU-1 | contrat, `ausfuehren.js`, registre, canal ; et les deux premières de bout en bout : `beleg` (Tankbeleg) et `ln` (Leistungsnachweis) — **premier sha le plus vite possible** |
| LOTS-VILLE | la page : boutons dans `ursachen()`, `fallListe()`, la carte d'une chose, le Gebäude, « Das brennt » ; l'état après l'appui |
| A4 | `beleg` (alternatives), `pruefen` (Kraftstoff), `fahrzeug`, `uebernahme`, `bestand`, `material`, `rueckgabe`, `defekt`, `lager` |
| S2 | `ln` (alternatives), `bericht`, `projekt`, Durchführung `durch` |
| FONCTIONS-1 | `rechnung`, `zahlung`, `zuordnung` (Kosten ohne Baustelle) |
| A1 | `uhrzeit`, `plan`, `zusage`, `sakra` |
| SMART-2 | `person`, `absage`, `doppelt` (avec le meilleur Ersatz et ses suites) |
| A5 | `bett`, `aufenthalt`, `fahrt`, `adresse` |
| A6 | `nachweis`, `abwesend`, `antwort`, `ja` |
| Z4 | `lohn`, `stunden` |
| Z3 | `abweichung`, `unfall`, Qualität, Schulungen |
| JUMEAU-3 | `recht`, `konto`, `niemand`, Büro |
| SMART-4 | `ablauf`, `spaet`, `offen`, `alt`, `nachricht`, `anders`, `kenntnis` |
| SMART-1 | les mêmes boutons dans Wily et sur la Lage (Fälle), depuis le même registre |
| JUMEAU-2 | le compte : 15 profils × Gebäude × causes, combien de fenêtres sans bouton ; ouvre l'app, appuie, vérifie la base du banc. But : 0 sans bouton |
| CSS-BUERO, MA-TELEFON | l'écran : 1440 et 390, clair et sombre |

Base : `c4/zug40-stand-2306`. Un sha par domaine dès qu'il marche. Preuve : l'appui dans l'app montée et la base du banc relue.

## Appuyé / pas encore (JUMEAU-1, 25.12.2026, app montée, profil Administrator, base du banc relue)

**Écrit, et revient avec « Rückgängig »** : beleg-erinnern, -nachricht, -verloren ; zahlung-nachfassen, -bezahlt ; zuordnung-annehmen, -ort, -alle ; rechnung-loesen ; ln-erinnern, ln-plan ; durch-ja, -nein ; zusage-bestaetigen, -ersatz ; person- et anders-beste-loesung ; anders-erinnern, -aufgabe-dran ; fahrzeug-tuev, -werkstatt ; uebernahme-erinnern, -weg ; nachweis-anfordern, -datum, -stueck-datum ; termin-tuev-aufgabe, -tuev, -schein-fragen, -schein, -anfordern, -datum ; ja-nachfragen, -ersatz, -ablehnen, -genehmigen, -wahl-ablehnen, -tankgeld-fragen, -tankgeld-ablehnen ; antwort-tankgeld-fragen, -betrag ; abwesend-wahl-genehmigen, -wahl-ablehnen ; bestand-bestellen, -lieferung, -gezaehlt, -mindest ; material-bestellen ; rueckgabe-buchen, -verloren ; spaet (3), offen (3) ; kenntnis-aufgabe ; lohn-satz, -freigeben ; aufgabe-* (adresse, bett, bau, recht, lager).

**Écrit, sans retour** : bericht-erinnern, projekt-nachtrag, zusage-erinnern (le bouton dit 2, une seule est écrite), pruefen-rueckgabe-ablehnen. **Retour refusé** : fahrzeug-tauschen (l'ancien véhicule n'a plus de TÜV).

**Répond avec une raison, n'écrit rien** : rechnung-nummer, projekt-ergaenzen, fahrzeug-bereit, nachweis- et termin-geprueft, ja-wahl-genehmigen, material-umbuchen, material-rest, rueckgabe-erinnern, konto-einladen, konto-einladen-mail (le banc n'a pas cette fonction), antwort-tankgeld-freigeben. **beleg-selbst** : la carte s'ouvre devant la ville, pas remplie.

**Pas encore appuyé** : uhrzeit, sakra, plan, absage, ablauf (sauf la tâche), alt, nachricht, defizit ; recht, konto-akte, konto-doppelt, niemand ; lohn-schritt, -ist, -klaerung, stunden ; defekt, lager-ausgeben ; fahrzeug-reparatur-geben, ja-tankgeld-freigeben ; Z3 (pas arrivé). Les autres profils : JUMEAU-2.

**Rejoué sur le train 43 (01:48)** : zusage-erinnern dit 4, en écrit 4, et revient ; projekt-nachtrag et pruefen-rueckgabe-ablehnen reviennent. Reste sans retour : bericht-erinnern (le message est parti ; le bouton le dit avant l'appui).
