# AUDIT PROFOND du concept V2 — §10.4 *Mein digitaler Zwilling* pour le bureau

Fenêtre **C2-AUDIT-10-4** (compte 2, lot F35), 18.12.2026 ~23:30 UTC. Branche `reprise/c2-audit-10-4-1219`, depuis `origin/reprise/pose-1217-l` @ `975579de5c`.
Concept : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md`, lignes 787–800 (§10.4), lus avec la ligne *Mein digitaler Zwilling* de 10.1 (l. 729) et du tableau des libellés 10.2 (l. 768), qui décrivent le même écran.
Code audité : la tête la plus récente des branches V2-MZ, **`reprise/v2-mz-lotc-1218` @ `b9dfe05d60`** (22:54 Berlin), et la pose l. Les deux diffèrent, pour `src/modules/v2/ansicht/mz/**`, seulement par le Lot C·B (`ModulKnopf.jsx`, `modulWeg.js`, banc `mz-modul-1218.test.jsx`, +2 lignes complétées dans `modell.js:19,151` et `V2MeinZwilling.jsx:18,60,79`) : ce lot n'est **pas encore dans la pose l**.
Les numéros de ligne `mz/…` ci-dessous sont ceux de `b9dfe05d60`.

## Méthode (§0bis : rien refait, rien retesté)
- État des lieux : `git grep "10.4"` dans `src/modules/v2` ; registre (`REGISTRE-LIVRAISON.md:109` : 10.4 **codiert**, banc `ansicht/mz/__tests__/mz-1218.test.jsx`) ; rapports `docs/v2-1216/rapports/` (rien sur 10.4) ; `git log` des branches `reprise/v2-mz*`.
- Chaque phrase du §10.4 relue contre `mz/modell.js`, `mz/V2MeinZwilling.jsx`, `mz/host.jsx`, `mz/modulWeg.js`, `mz/ModulKnopf.jsx`, et l'écran V1 `tagesbericht/components/MeinZwilling.jsx` (épinglé, lu seulement). Les bancs V2-MZ (`mz-1218.test.jsx` 30 tests, `mz-modul-1218.test.jsx`, `mz-1218-chromium.test.js`) **lus, pas relancés**.
- `src/modules/v2/ansicht/mz/**` est une zone interdite (V2-MZ) : les écarts qui s'y trouvent sont **listés**. Les corrections sont dans un module voisin neuf, `src/modules/v2/audit104/`, sous la clé **`concept:v2_audit_10_4_1219`** (AUS).
- Classement : OUBLI (rien n'existe), ERREUR (le code fait autre chose), MANQUE (partiel), LANGUE (texte non allemand dans l'UI).

## Synthèse

| Classe | Nombre | Corrigés ici (voisin, clé AUS) | Listés (zone V2-MZ ou compte 1) |
|---|---|---|---|
| OUBLI | 1 | 1 (E-1 objectif du jour) | — |
| ERREUR | 3 | 2 (E-3 ligne §10.2, E-4 « Wo werde ich gebraucht? ») | 1 (E-5 verbe « Bestätigung nachfassen ») |
| MANQUE | 5 | 1 (E-2 trois actions sans étapes ni ordres) | 4 (E-6 alertes obligatoires, E-7 nuitée / unités, E-8 Vertretung sans « réessayer », E-9 liste commune non filtrée) |
| LANGUE | 0 | — | — |

Corrections : clé **`concept:v2_audit_10_4_1219`** (AUS, fiche `docs/schalter/concept-v2-audit-10-4-1219.md`, Empfehlung: an), module neuf `src/modules/v2/audit104/` (`erster.js` pur, `zielPur.js` copie sans import de `zieleDerPeriode`/`zielStatusInfo` de `koordination/logic.js` qui tire la paie, `HeuteZuerst.jsx` bloc + relais `mitAudit104`, `schalter.js`), banc `src/modules/v2/audit104/__tests__/audit-10-4.test.jsx` (21 tests, dont copie = original sur 400 tirages, UTC + Berlin verts, dont « clé AUS = app identique »). **Non monté** : le montage complète une ligne de `tagesbericht/index.js` gardée par deux bancs d'autres fenêtres (BESOIN COMPTE 1). Aucune migration. Fichiers générés `schalterManifest.json` et `fichenIndex.json` régénérés par leurs scripts (+1 clé).

## Exigence par exigence

| # | Exigence du concept (§10.4) | Preuve (fichier:ligne) | Verdict |
|---|---|---|---|
| 1 | Premier écran : **le rôle exercé aujourd'hui** | `mz/V2MeinZwilling.jsx:137-140` (« Deine Rolle heute » + « in Vertretung ») ; profils lus `:112` (`meineProfile`) | OK |
| 2 | **les délégations reçues** | `mz/modell.js:185-201` (`ich_vertrete` du jour → fonction, titulaire, périmètre, retour) ; rendu `V2MeinZwilling.jsx:169-181` | OK |
| 3 | **l'objectif du jour** | **fehlt** : aucun Ziel dans `mz/**` ni dans `MeinZwilling.jsx` ; les Tagesziele n'existent que dans `koordination/components/MeineZiele.jsx:75` (vue « todos ») | **OUBLI** → E-1 |
| 4 | **jusqu'à trois actions prioritaires** | `mz/modell.js:37` (`PRIO_MAX = 3`), `:205-207` ; mais seulement les actions tirées des verdicts V2 : les étapes et ordres attribués (« Meine Schritte », « Meine Aufträge », `MeinZwilling.jsx:187-228`) n'entrent pas dans les trois | **MANQUE** → E-2 |
| 5 | **La liste complète reste consultable** | `V2MeinZwilling.jsx:154-159` (« Alle anzeigen ») ; V1 en dessous | OK |
| 6 | **Une alerte obligatoire urgente conserve sa priorité** indépendamment de la limite | actions V2 : `mz/modell.js:150` (`dringend` : limite passée, ou < 6 Std. et « nicht möglich ») + `:206` (gardée au-delà des trois) — OK ; **alertes obligatoires** (« Meine Signale », `MeinZwilling.jsx:229`) : la lecture serveur (`tagesbericht_mein_zwilling_lesen`, `supabase/migrations/20261208021500_zwilling_mein_profil_schritte.sql:312`) ne porte ni urgence ni caractère obligatoire, rien ne les classe | **MANQUE** → E-6 |
| 7 | *Meine Aufgaben heute* — étapes et ordres attribués, **avec échéance et résultat attendu** | actions V2 : `mz/modell.js:149` (`fristText`), `:148` (`ergebnis`) — OK ; étapes et ordres attribués : hors du bloc (cf. 4) | MANQUE → E-2 |
| 8 | *Heute in Vertretung* — mission, durée, périmètre, voie de restitution | `mz/modell.js:199-200` (funktion, dauer, umfang), `:192-197` (`passationAnlegen`/`rueckkehr`, « Rückgabe heute um 24 Uhr an … », paie exclue) | OK |
| 9 | *Im Blick behalten* — sans action personnelle | `mz/modell.js:177-182` (jamais pour un verdict où j'agis) ; rendu `:183-197` | OK |
| 10 | *Keine eigene Aufgabe offen* — préciser le périmètre, alertes partagées séparées | `mz/modell.js:217-221` (« Geprüft: N Einsätze … für … », Lohn : `UMFANG.lohn` `:81`) ; `V2MeinZwilling.jsx:164` | OK |
| 11 | *Noch nicht vollständig geprüft* — source indisponible et moyen de réessayer | verdicts : `mz/modell.js:209-212`, bouton « Erneut prüfen » `V2MeinZwilling.jsx:148` — OK ; **suppléance** : « Vertretung: nicht gelesen. » `V2MeinZwilling.jsx:178`, sans bouton, et `mz/host.jsx:14-19` ne relit jamais | **MANQUE** → E-8 |
| 12 | *16 Std. betroffen, weitere Bedingung offen* — les heures avant un gain | `mz/modell.js:116-121` (`unsicherText`), rendu `V2MeinZwilling.jsx:72` | OK |
| 13 | Le bouton principal utilise **un verbe métier précis** | `mz/modell.js:48-77` (un verbe par règle) ; bouton `V2MeinZwilling.jsx:75` | OK |
| 14 | *Bestätigung nachfassen* **ouvre la réponse à relancer** | le cas « zu_bestaetigen » porte « Besetzung bestätigen » (`mz/modell.js:50`) → vue « Bestätigungen » (`mz/modulWeg.js:21`) : l'Einsatzleitung semble confirmer elle-même ; la réponse du Mitarbeiter à relancer n'est pas ouverte | **ERREUR** → E-5 |
| 15 | *Bett prüfen* **ouvre la nuitée concernée** ; *Material bereitstellen* **ouvre les unités requises** | `mz/modulWeg.js:27-28` + `:56` : le module Unterkunft / Material s'ouvre à la **semaine** du cas ; ni la nuit ni les unités ne sont sélectionnées (seul le Wochenplan V2 lit `?v2fall=`) | **MANQUE** → E-7 |
| 16 | **Une navigation vers le module conserve le cas d'origine** | `mz/modulWeg.js:47-57` (`?v2fall=` posé avant de partir, Retour = cas rouvert), `V2MeinZwilling.jsx:60` ; banc `mz-modul-1218.test.jsx:75-110` | OK sur `v2-mz-lotc-1218` (clé `concept:v2_warum_1218`) — **pas encore dans la pose l** |
| 17 | 10.2 · *Mein digitaler Zwilling* : « **Heute keine eigenen Schritte oder Aufträge offen** · 356 Punkte in der gemeinsamen Liste » | `V2MeinZwilling.jsx:125` : `eigene: m.eigene` = les seules actions V2 ; un profil avec une étape ou un ordre ouvert (V1, juste en dessous) lit « Heute keine eigenen Schritte oder Aufträge offen » | **ERREUR** → E-3 |
| 18 | 10.2 · *Wo werde ich gebraucht?* **ouvre uniquement les points qui exigent une intervention du profil** | `V2MeinZwilling.jsx:126-128` : la cible est « Im Blick behalten » (`v2.mz.blick`, par définition **sans** action personnelle), sinon la liste commune entière | **ERREUR** → E-4 (+ E-9) |
| 19 | 10.2 · lecture incomplète → *Eigene Aufgaben noch nicht vollständig geprüft* | `libellen/modell.js:71` + `V2MeinZwilling.jsx:125` | OK |
| 20 | Textes de l'UI en allemand, « Std. », pas de `<select>`, pas de px | `mz/**` relu : aucun texte français à l'écran ; garde `mz-1218.test.jsx:284-293` | OK (LANGUE : 0) |

Remarques sans écart :
- « Meine Aufgaben heute » liste les actions de **toute la semaine** dont la limite utile (début de la Schicht) n'est pas passée (`mz/modell.js:143,173-179`) : c'est aujourd'hui qu'on agit pour une Schicht de jeudi ; cohérent avec « heure limite utile », non classé.
- Une action « zu_bestaetigen » à 2 Std. de la Schicht n'est pas « dringend » (`mz/modell.js:150` exige « nicht möglich » sous 6 Std.) ; elle le devient à l'échéance. Choix de V2-MZ, signalé pour information.
- 10.1 (« Objectifs, actions, délégations, impacts et suivi des réponses » au deuxième niveau) : objectifs → E-1 ; suivi des réponses → E-5.

## Écarts

| # | Exigence | Preuve | Verdict | Suite |
|---|---|---|---|---|
| E-1 | §10.4 « le premier écran contient … **l'objectif du jour** » | aucun Ziel dans `mz/**` ni `MeinZwilling.jsx` (épinglé) ; Tagesziele seulement dans `koordination/components/MeineZiele.jsx:75` | **OUBLI** | **Corrigé** : `src/modules/v2/audit104/erster.js:27` (`tagesziel` via `zielPur.js` : Ziel « tag » du jour de Berlin, pour le profil ou tout le Dispo ; aucun → « Kein Tagesziel für dich gesetzt » ; lecture tombée → « Tagesziel: nicht gelesen »), rendu `HeuteZuerst.jsx:40`. Banc `audit-10-4.test.jsx:47-62`. |
| E-2 | §10.4 « jusqu'à **trois actions prioritaires** » ; *Meine Aufgaben heute* = « **étapes et ordres attribués** » | `mz/modell.js:205-207` : seulement les actions V2 ; « Meine Schritte » / « Meine Aufträge » (`MeinZwilling.jsx:187-228`) hors du classement | **MANQUE** | **Corrigé** : `erster.js:67` (`ersterSchirm` : actions V2 + étapes + ordres non übernommen, chacun avec échéance et résultat attendu ; 3 en tête, l'urgente — échéance passée ou du jour — gardée au-delà), rendu `HeuteZuerst.jsx:44-53`. Banc `audit-10-4.test.jsx:64-87`. |
| E-3 | §10.2 « **Heute keine eigenen Schritte oder Aufträge offen** » | `mz/V2MeinZwilling.jsx:125` (`eigene: m.eigene`, actions V2 seules) | **ERREUR** | **Corrigé** (voisin) : `erster.js` `satz` compte V2 + Schritte + Aufträge ; une source non lue → « Eigene Aufgaben noch nicht vollständig geprüft », jamais « keine » ; liste commune toujours à part. Banc `audit-10-4.test.jsx:89-109`. La ligne de V2-MZ reste à aligner (BESOIN 3). |
| E-4 | §10.2 *Wo werde ich gebraucht?* « ouvre **uniquement** les points qui exigent une intervention du profil » | `mz/V2MeinZwilling.jsx:126-128` → `v2.mz.blick` | **ERREUR** | **Corrigé** (voisin) : `erster.js` `gebraucht` : jamais « Im Blick » ; des tâches → la 1re liste où le profil agit (« Meine Aufgaben öffnen ») ; zéro → la liste commune. Banc `audit-10-4.test.jsx:111-124`. |
| E-5 | §10.4 « *Bestätigung nachfassen* ouvre **la réponse à relancer** » | `mz/modell.js:50` « Besetzung bestätigen » ; `mz/modulWeg.js:21` → « Bestätigungen » | **ERREUR** | **Listé** (zone V2-MZ) : verbe « Bestätigung nachfassen », cible = la réponse du Mitarbeiter à relancer (vue « unbest » sur la Schicht du cas). |
| E-6 | §10.4 « une **alerte obligatoire urgente** conserve sa priorité » | « Meine Signale » : la lecture serveur (`20261208021500_zwilling_mein_profil_schritte.sql:312`) ne porte que `typ`, `funktion_id`, `funktion` | **MANQUE** | **Listé** (compte 1 : V2-RACCORD `signale1216`, et la porte serveur) : porter l'échéance et le caractère obligatoire du signal pour qu'il entre dans les trois. `ersterSchirm` l'accepte dès qu'il a une `frist`. |
| E-7 | §10.4 « *Bett prüfen* ouvre **la nuitée concernée** ; *Material bereitstellen* ouvre **les unités requises** » | `mz/modulWeg.js:27-28,56` : module ouvert à la semaine seulement | **MANQUE** | **Listé** (V2-MZ + modules Unterkunft / Material, zone C) : lire `?v2fall=` et sélectionner la nuit / les unités. |
| E-8 | §10.4 *Noch nicht vollständig geprüft* : « source indisponible **et moyen de réessayer** » | `mz/V2MeinZwilling.jsx:178` « Vertretung: nicht gelesen. » sans bouton ; `mz/host.jsx:14-19` lit une fois | **MANQUE** | **Listé** (zone V2-MZ). Le bloc voisin relit, lui, à « Erneut prüfen » (`HeuteZuerst.jsx:72,81`). |
| E-9 | §10.2 *Wo werde ich gebraucht?* : « **uniquement** » les points du profil, dans la liste commune | la liste commune (`zwillingRegler/conceptReste/EinZustand.jsx`, ancre `zwilling.gemeinsame-liste`) n'a pas de filtre par profil | **MANQUE** | **Listé** (compte 1) : un filtre « für mein Profil » sur la liste commune ; `erster.js` y mène déjà. |

## BESOIN COMPTE 1
1. Fusionner `reprise/c2-audit-10-4-1219`.
2. **Monter** le bloc : `src/modules/tagesbericht/index.js` ligne 19, compléter (sans ligne ajoutée) `mitV2Mz(MeinZwillingSchirm, …)` en `mitAudit104(mitV2Mz(MeinZwillingSchirm, …), { lesen: () => tagesberichtRepository.meinZwillingLesen(), zieleLesen: (drole) => koordinationRepository.uebersicht({ drole }), gemeinsamQuelle: …, useVerdikte: useV2Verdikte })` (hook réel injecté : `audit104/` n'importe ni `anschluss/` ni `koordination/logic.js`, qui tirent la paie ; sans lui, la copie) ; ajouter `"v2/audit104/HeuteZuerst.jsx"` aux cibles de `tagesbericht/index.js` dans `V2_HOSTS` (`src/modules/v2/zeit/__tests__/zeit.test.js:304`) et le `zurueck()` de la garde `mz-1218.test.jsx:274-278` (zone V2-MZ).
3. V2-MZ (zone interdite ici) : aligner la ligne §10.2 sur `ersterSchirm` (E-3, E-4), verbe « Bestätigung nachfassen » (E-5), bouton « Erneut prüfen » pour la suppléance (E-8) ; poser le Lot C·B (`v2-mz-lotc-1218`) dans la pose (exigence 16).
4. Signale (E-6) : échéance et caractère obligatoire des signaux dans `tagesbericht_mein_zwilling_lesen` ; Unterkunft / Material (E-7) : ouvrir la nuit / les unités du cas ; liste commune (E-9) : filtre par profil.
5. Allumer `concept:v2_audit_10_4_1219` après la pose et le montage (Empfehlung: an ; n'agit qu'avec `concept:v2_ecran_mz_1217`).
