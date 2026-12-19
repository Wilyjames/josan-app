# AUDIT-11 — concept §11 « Le travail des équipes et des quinze profils »

Fenêtre C2-AUDIT-11 (lot F24, compte 2) · 18.12.2026 · branche `reprise/c2-audit-11-1219` (depuis `origin/reprise/pose-1217-l`).
Source : `docs/v2-1216/concept/JOSAN-Jumeau-numerique-V2.md` l. 829–875. Branches lues : `pose-1217-l`, `c2-equipes-1219`
(v2/arbeit), toutes les `reprise/c2-*-1219` et `reprise/v2-*` (aucune autre implémentation du §11 trouvée).
Registre : 11.1, 11.2, 11.3 = **codiert** (`szenario/__tests__/profile.test.js`, `resilienz/__tests__/buero.test.js`, `ansicht/mz/__tests__/mz-1218.test.jsx`).
Aucun banc existant relancé (§0bis) ; preuve par lecture + un banc ciblé sur les écarts.

Verdicts : **OK** · **OUBLI** (rien n'existe) · **ERREUR** (le code fait autre chose) · **MANQUE** (partiel) · **LANGUE**.

## §11 — introduction et tableau des quinze profils

| # | Exigence | Preuve (fichier:ligne) | Verdict |
|---|---|---|---|
| 1 | Le catalogue d'attribution et la suppléance du jour restent les références | `szenario/profile.js:9-12` (catalogue lu dans sa forme), `resilienz/buero.js:7-9` (règle `traegerAm` injectée) | OK |
| 2 | Le tableau propose des responsabilités à **rapprocher des droits réellement configurés** | `c2-equipes-1219:src/modules/v2/arbeit/__tests__/_profilBank.js` ne compare que les ids à `DROLE_LABEL` ; aucun rapprochement avec la matrice `DISPO_ALLOW` | MANQUE → **corrigé** `szenario/arbeit11.js` `rechteAbgleich` (matrice réelle `roles.js` `istProfil`/`ansichtenVon`, injectée) |
| 3 | Il ne crée aucune permission | `arbeit/profile15.js:110` (`rechteZusaetzlich: []`), `propagation/sichtbarkeit.js:3`, `szenario/profile.js:135` | OK |
| 4 | 15 lignes : question / première action / résultat suivi, pour chaque profil | `c2-equipes-1219:src/modules/v2/arbeit/profile15.js:20-84`, 15 bancs `arbeit/__tests__/profil-<id>.test.js` | OK (branche non encore posée) |
| 5 | Lohnbuchhaltung : état de traitement seulement | `arbeit/profile15.js:54-58` (unités « Anzahl », `manuell: true`) | OK |
| 6 | Verwaltung : motif privé masqué | `arbeit/profile15.js:49-53` (aucun motif lu) | OK |
| 7 | Textes de l'interface en allemand | `arbeit/profile15.js:21-83`, `szenario/profile.js` (tous les `text`/`grund`) — aucun mot français trouvé | OK (0 LANGUE) |
| 8 | Le tableau est visible par les profils (écran) | aucun hôte n'importe `v2/arbeit` (fiche `concept-v2-arbeit-1219.md` : « kein Bildschirm ») | MANQUE — non corrigé ici (montage = hôte V2 gardé, voir BESOIN COMPTE 1) |

## §11.1 Une responsabilité par résultat

| # | Exigence | Preuve | Verdict |
|---|---|---|---|
| 9 | Un dossier : un pilote, des contributeurs, un habilité par décision | `szenario/profile.js:117-139` (`pilot`, `beitragende`, `berechtigt` par pas) | OK |
| 10 | Le pilote **voit les dépendances et les délais** | `szenario/profile.js:135` : `sieht: "Abhängigkeiten und Fristen"` est une **chaîne** ; les `beitraege` ne portent aucun délai (la `frist` de `schrittFinden`, l. 49, est perdue par `verantwortlich`, l. 66-77) | MANQUE → **corrigé** `arbeit11.js` `pilotSicht` (délai du catalogue « 4 Std. » / « 3 Werktage », engagement dont dépend chaque résultat, résultats ouverts par engagement) |
| 11 | Le pilote n'acquiert aucun droit | `szenario/profile.js:135` ; `pilotSicht` → `rechteZusaetzlich: []` | OK |
| 12 | Terminé seulement quand le métier atteste ; « lu » conservé à part | `szenario/profile.js:104-111` (`aufgabeStand`) ; `arbeit/profile15.js:106-109` | OK |
| 13 | Ch. 09 : parc confirme V-R, Disposition l'équipe, hébergement le lit, chef de projet décide | `szenario/profile.js:81-87` (`ERGEBNIS_SCHRITT`), banc `profile.test.js:19` | OK |
| 14 | Le cockpit reçoit les statuts, les dossiers restent chez les métiers | `szenario/profile.js:131-132` (`cockpit` = ergebnis, profil, status, verantwortung) | OK |

## §11.2 Le jumeau des fonctions de bureau

| # | Exigence | Preuve | Verdict |
|---|---|---|---|
| 15 | Séparer fonction, profil, compte, personne ; plusieurs comptes par profil | `szenario/profile.js:25-31` (`traegerKarte`), `resilienz/buero.js:7` (`funktion_id` ≠ `profil_id`) | OK |
| 16 | **Une personne peut exercer plusieurs fonctions** | `abwesend` = ids de **comptes** (`profile.js:148`) ; rien ne relie une personne à ses comptes | MANQUE → **corrigé** `arbeit11.js` `abwesendeKonten` (une personne absente retire tous ses comptes, et seulement eux) |
| 17 | L'absence d'un titulaire ne fait pas disparaître la fonction | `profile.js:62-63,162` (`restKonten`), banc `profile.test.js:59` | OK |
| 18 | Liste 1 : tâches dues, délai, dépendance à un chantier | `profile.js:158-160` (`frist`, `engagementId`), `resilienz/buero.js:39-44` (`baustelle`) | OK |
| 19 | Liste 2 : reprises par titulaire restant ou relais habilité | `profile.js:162,169`, `resilienz/buero.js:68` | OK |
| 20 | Liste 3 : relais autorisé, capacité insuffisante ou inconnue | `profile.js:166-167`, `resilienz/buero.js:57-65` | OK |
| 21 | Liste 4 : sans destinataire + **première échéance à risque** | `profile.js:174` ne regarde que la liste ④ ; `resilienz/buero.js:70` regarde ④ **et** ③ → deux moteurs, deux réponses (cas du banc : `ersteFrist` = null alors qu'une tâche à 8 Std. n'a pas de capacité connue) | ERREUR (doublon divergent) → **corrigé** `arbeit11.js` `ersteRisikoFrist` (même règle que resilienz) ; `profile.js` non modifié |
| 22 | La capacité **se déduit des plages de travail** et durées disponibles, **dans les limites autorisées** | `profile.js:143` et `resilienz/buero.js:30` : capacité = donnée fournie « lue ailleurs » ; aucun appelant ne la calcule (`anschluss/gesamtEcht.js:121-129` `bueroVerdikte` ne passe que par `bueroPruefen`) | MANQUE → **corrigé** `arbeit11.js` `kapazitaetAusPlagen` (plages lues, plafond 10 Std./jour ArbZG §3, non lu → null) ; le **branchement** sur la lecture réelle reste à faire (anschluss, zone interdite) |
| 23 | Si seules des lignes du catalogue sont connues, les afficher comme telles | `profile.js:159` « nur Katalogzeile bekannt », `resilienz/buero.js:59,77` | OK |
| 24 | Une durée ne se déduit pas d'un nombre de règles | `profile.js:146`, `resilienz/buero.js:11-13` | OK |
| 25 | Les quatre listes sur les données réelles | lecture réelle `anschluss/echt.js:83` → `bueroVerdikte` (présence d'un porteur par jour), pas les quatre listes | MANQUE — BESOIN COMPTE 1 |

## §11.3 Passation et retour

| # | Exigence | Preuve | Verdict |
|---|---|---|---|
| 26 | Début, fin, domaine, droits, liste de dossiers | `profile.js:186-198` (`passationAnlegen`, droits hors domaine refusés) | OK |
| 27 | Cas transférables, exclus, délais | `profile.js:194-196` | OK |
| 28 | Au retour : résumé des décisions et des points ouverts | moteur `profile.js:212-225` OK ; mais l'écran `ansicht/mz/modell.js:196` appelle `rueckkehr(pass, [])` avec un **protocole vide** : le résumé n'a jamais de décision | MANQUE — BESOIN COMPTE 1 (`ansicht/mz`, zone V2-MZ) |
| 29 | Le relais perd la vue à l'échéance, **y compris ancien lien et assistant** | moteurs `profile.js:201-209` et `propagation/sichtbarkeit.js:40-45` (même fonction pour les canaux) ; mais **aucun appelant** : `anschluss/sicht.js` n'utilise que `verdiktFuer` sans `zugriff`, et `src/lib/assistent/**` ne lit aucune suppléance | MANQUE — BESOIN COMPTE 1 (anschluss + assistant ; AssistentFrage.jsx épinglé) |
| 30 | Retrait de la vue mesuré à l'heure de fin (`ende`) | `ansicht/mz/modell.js:193` : fin fixée à 24 Uhr du jour, pas la fin réelle de la suppléance | MANQUE — BESOIN COMPTE 1 (`ansicht/mz`) |

## Bilan

| Catégorie | Nombre | Corrigés ici |
|---|---|---|
| OUBLI | 0 | — |
| ERREUR | 1 (#21) | 1 |
| MANQUE | 8 (#2, #8, #10, #16, #22, #25, #28, #29/#30 comptés ensemble) | 4 (#2, #10, #16, #22 moteur) |
| LANGUE | 0 | — |

Corrections : `src/modules/v2/szenario/arbeit11.js` + porte `arbeit11Tor.js`, clé `concept:v2_audit11_1219` (AUS, fiche
`docs/schalter/concept-v2-audit11-1219.md`, **Empfehlung: an**), banc `szenario/__tests__/arbeit11.test.js` (10 cas, UTC + Berlin).
`profile.js` et `resilienz/buero.js` (aktiviert) ne sont pas modifiés. Aucune migration (le concept n'en exige pas).

## BESOIN COMPTE 1

1. `src/modules/v2/anschluss/echt.js` / `gesamtEcht.js` — appeler les quatre listes (`szenario.buero` / `resilienz/buero.js`)
   sur la lecture réelle, avec `kapazitaetAusPlagen` (plages de travail du bureau) et `ersteRisikoFrist` (#22, #25).
2. `src/modules/v2/ansicht/mz/modell.js:193-196` — passer le protocole réel des décisions prises pendant la suppléance à
   `rueckkehr`, et la fin réelle de la suppléance au lieu de 24 Uhr (#28, #30).
3. `src/modules/v2/anschluss/sicht.js` + assistant (`src/lib/assistent/**`, sans toucher AssistentFrage.jsx) — passer
   chaque lecture déléguée par `zugriff` (propagation/sichtbarkeit.js:40) : lien enregistré et assistant compris (#29).
4. Monter le tableau des 15 profils (`v2/arbeit`, branche c2-equipes-1219) et `pilotSicht` dans un hôte V2 bureau (#8, #10).
5. Allumer `concept:v2_audit11_1219` (et `concept:v2_arbeit_1219`) après la pose. Aucun signal créé : rien à ajouter dans `signalPlan.js`.
