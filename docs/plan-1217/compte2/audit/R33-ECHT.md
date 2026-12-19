# R33-ECHT — la recette R33 rejouée sur le chemin RÉEL (I160d, C2-R33-ECHT, 19.12.2026)

**Révision de base** : `reprise/pose-1218-n-essai` @ bb612c980c · **Branche** : `reprise/c2-seul-r33-echt-1219`
**Banc** : `src/modules/v2/szenario/__tests__/echt-r33-i160d-1219.test.js` — 32 tests, verts en `TZ=UTC` et en `TZ=Europe/Berlin` (`--maxWorkers=1`, grep `failed|skipped|:: *$` vide).
**Aucune ligne de code de l'app n'est modifiée.** Aucune migration. Aucun fichier de paie ouvert.

## Cadre de l'essai (concept §18.5)

| Élément | Valeur |
|---|---|
| Profils (anonymes) | einsatzleiter, fuhrpark, teamleiter, verwaltung — table des droits = le standard du code (`anschluss/__tests__/_rechte.js`) |
| Clés actives | `concept:v2_echte_daten_1217 = "an"` (toujours) ; selon le cas : `fix:v2_signal_domaenen_1219`, `fix:vertretung_ende_1219`, `fix:v2_geld_sicht_1218` (nommées dans chaque test) |
| Date simulée | `heute = 2026-12-16` (KW51/2026) ; écran : horloge figée au 16.12.2026 10:00 UTC |
| Fuseaux | UTC et Europe/Berlin |
| Jeu de données | inventé : Kästen Nord / Süd / Ost, MA-01…MA-06 (`e01`…`e06`), F1 « XX-1 », article A1 « Funkgerät », maison H1 à Ost |
| Outils des métiers | doublures de même forme (`materialVerlauf`, `artikelStand`) : le vrai `material/logic.js` importe `lib/woche.js` (l.29) et `lib/lohn.js` (l.30) — imports cités, cibles non ouvertes — il n'est pas chargé |

## La chaîne testée

`appStandMelden` / `appStandTeilMelden` (relais) → `anschluss/echt.js lauf(appStand(), { heute })` (anschlussLesen + `gesamtEcht.weltAusLesung` + `gesamtPruefen`) → `l.g.<domaine>.verdikte`, `l.pruef`, `l.buero` → pour les droits : `anschluss/sicht.js` (`verdikteSicht`, `bueroSicht`, `vergleichSicht`, `doppeltSicht`, `signalZeileSicht`) et `vertretungSicht1219.mitVertretung1219`. Les signaux : `anschluss/signale.js v2Signale` (même `lauf`).

Trois bancs par exigence :
- **ECHT** : la source est déposée → le prédicat réel `istEcht` (chaque verdict porte sur une Schicht du plan lu ET la source est jugée dans `l.pruef`) est vrai ;
- **FEHLT** : la source manque → `GRUND.FZ_NICHT_GELESEN` / `BETT_NICHT_GELESEN` / `MAT_NICHT_GELESEN` / `MAT_PLAN_FEHLT` / `BUERO_NICHT_GELESEN`, aucun verdict du domaine, l'écran réel (`EchtWochenplan`) dit « nicht gelesen » avec **0 `data-v2-kopie`** ;
- **KOPIE forcée** : un relais « gestern » qui rend l'exemple inventé de `recette.test.js` quand la source manque → le même prédicat est **ROUGE**.

## Écart du lecteur vérifié en premier

`gesamtEcht.js:88-90` confirmé : le besoin de lit réel vaut `{ naechte: [jour de la Schicht], ort: Baustelle }`, seulement s'il existe une Unterkunft active rattachée au chantier. **Le lecteur réel ne porte pas de séjour multi-nuits** (aucune arrivée, aucun départ). Banc : `E3 · R06 › CONSTAT (gesamtEcht.js:89)`.
De plus, `lauf` ne lit que la semaine montrée, J−1…J+1 (`echt.js:97`) : au plus 9 nuits.

## Verdict par exigence

| Exig. | Verdict | Attendu (concept) | Obtenu sur le chemin réel | Banc |
|---|---|---|---|---|
| §18.5 | ECHT (dossier) | révision, profil, clés, date, fuseau, données, attendu/obtenu/réserves | ce rapport + l'en-tête du banc | — |
| E3 | **ECHT** (5 Schichten) | 4 occupants, 1 nuitée prouvée → 19/20 | 5 Schichten-jours × 4 : Σ soll 20, nachgewiesen 1, offen 19, jamais « bereit ». Réserve : 5 verdicts d'une nuit, pas un séjour | `E3 · R06` |
| R06 | **ECHT** (5 Schichten) | 20 nécessaires, 1 couverte, 19 à traiter | idem E3 | `E3 · R06` |
| H2 | **CAUSE** | 90 nuits toutes vérifiées | non rejouable : « le lecteur réel ne porte pas de séjour multi-nuits » + `lauf` lit 1 semaine (≤ 9 nuits) | `essais H 2, R 07, R 60` |
| R07 | **CAUSE** | 90 nuits, total 4 500 € ou limite visible | idem H2 ; aucun prix dans les données lues → aucun montant inventé (vérifié). La limite n'est pas dite à l'écran | idem |
| R60 | **CAUSE** | prix du lit, plafond, annulation | aucun prix ni plafond dans les données réelles lues ; aucun montant ne sort (vérifié) | idem |
| R01 | **ECHT partiel** | 1 ressource, 1 poste non couvert, 2 arbitrages | MA-01 sur Nord et Süd la même nuit : `DOPPELT_EINGEPLANT` sur les deux, un dossier « zweimal eingeplant » (Nord und Süd). Écart : `fehlend` vide — le poste perdu n'est compté nulle part | `R01` |
| R02 | **ECHT** | même résultat, ordre inversé | Kästen et véhicules inversés : même verdict par Baustelle (Nord zu_bestaetigen, Süd nicht_moeglich), 1 véhicule attribué | `R02` |
| R08 | **ECHT** (article) / **ECHT partiel** (véhicule) | usage simultané refusé | article : stock 1 → une prête, une nicht_moeglich. Véhicule : 0 double attribution, mais les deux Zuordnungen de F1 se bloquent (`FZ_BELEGT`) : **aucune** équipe ne le reçoit, pas d'arbitrage | `R08` |
| R09 | **ROUGE (écart)** | tous les passagers retrouvés | le besoin véhicule réel naît de la Zuordnung d'UNE personne (`gesamtEcht.js:69-87`) : le conducteur part → plus de besoin (`FZ_KEIN_BEDARF`), passagers non retrouvés. Et le permis n'est jamais lu (`echt.js:62` FELDER sans `fuehrerscheine`) → toujours « Führerschein nicht geprüft » | `recette R 09` |
| E6 | **ECHT** | demande 4, dispo 2, manque 2 ; doublon à confirmer | deux lignes de 2 radios, stock 2 : manque 2, `MAT_DOPPELT` + `MAT_FEHLT` | `E6 · R48 · R49` |
| R48 | **ECHT** | 2 lignes : manque 2 ; retransmission : aucun manque | idem E6 ; même ligne (même `zeilenId` = `tag|bi|mi`) retransmise : bereit | idem |
| R49 | **ECHT partiel** | réemploi si en état et livrable à temps | radios sur place à Nord le lendemain : Nord bereit, Süd zu_bestaetigen (`MAT_ANDERE_BAUSTELLE`). Restitution, contrôle et durée du transfert : non lus par le chemin réel | idem |
| R22 | **ROUGE (écart)** | 1 dossier commun, notifications dédupliquées | F1 en panne touche Mo et Di : clé `fix:v2_signal_domaenen_1219` AUS (standard) → **aucun** dossier ni signal ; clé AN → **2 dossiers** (objektRef `fahrzeug|<engagementId>`, `propagation/ereignisse.js:156`), le profil fuhrpark reçoit **2 signaux** au même libellé « Schicht ohne Besetzung » | `recette R 22` |
| R26 | **ECHT partiel** | état précis, pas de « tout est fini » | sur les signaux réels : einsatzleiter « Keine eigene Aufgabe offen · 2 im Blick behalten ». Écarts : fuhrpark « 2 eigene Aufgaben » (le doublon R22) ; sans source, « Keine eigene Aufgabe offen » si l'appelant ne passe pas `vollstaendigGelesen: false` (rien ne le calcule sur le chemin réel) | `R26` |
| R29 | **ECHT partiel** | distribution, charge, droits, tâches sans relais, échéances séparés | Vertretungsplan déposé : 15.12 nicht_moeglich « Niemand hält die Funktion », vu du seul profil Verwaltung, jamais le motif ni le titulaire. « Kapazität der Vertretung nicht gemessen » : la charge n'est pas mesurée | `R29` |
| R30 | **ECHT** (clé AN) | droits retirés au prochain accès | `mitVertretung1219` sur le Büro réel : ouvert le 15.12, retiré le 16.12 (le lecteur redevient celui du profil). RPC : `revoke all … from public, anon` + `grant execute … to authenticated, service_role`, `security definer set search_path = ''` | `R30` |
| R31 | **ECHT** | seule la conséquence | absence « krank / Grippe » : einsatzleiter lit « in diesem Zeitraum nicht einsetzbar », fuhrpark « nicht einsetzbar » ; l'assistant (`v2Antworten`, même `lauf`) ne dit aucun motif | `R31` |
| R32 | **ECHT** | aucun montant reconstituable | Vergleich réel, clé `fix:v2_geld_sicht_1218` AN, einsatzleiter : aucune clé ni texte d'argent. Le chemin réel ne lit aucune paie | `R32` |
| R33 | **ECHT** | parcours historique préservé, aucun geste non autorisé | clé echte_daten AUS : `appStandMelden` et `appStandTeilMelden` → false, `appStand()` null, `lauf` : `gelesen: false`, aucune valeur de la Kopie. « Opérations déjà parties encore vérifiables » : non couvert par ce banc (aucune écriture V2 sur ce chemin) | `R33` |

## GRANT / REVOKE (pas seulement les policies)

- `public.verlauf_domaene_recht` (lue par `sicht.js` via `VERLAUF_RECHT`) : `revoke all … from public, anon, authenticated` puis `grant select … to authenticated`, `grant all … to service_role` (20261029180400). **Aucune autre** ligne GRANT/REVOKE sur elle ni sur `role_permissions` dans toutes les migrations (banc : liste exacte).
- `public.role_permissions` : policy `role_permissions_select … to authenticated using (true)` (20260717000005) ; aucun GRANT/REVOKE propre — table créée le 17.07 (20260717000002), donc avant `alter default privileges … revoke all on tables from authenticated` (20260912070000, sans effet sur l'existant) : les droits par défaut de Supabase restent. `anon` : `revoke all on all tables in schema public from anon` (20260827120000).
- `public.zwilling_vertretung_bis_lesen()` : voir R30.

## BESOIN COMPTE 1

1. **R22** : la clé d'un événement véhicule doit être le véhicule, pas la Schicht (`propagation/ereignisse.js:156` `fahrzeug|${v.engagementId}`). Le verdict véhicule réel doit porter l'id du véhicule en panne (dans `fehlend` ou un champ). Sinon : 1 panne = N dossiers, N signaux.
2. **R09** : le besoin véhicule réel ne doit pas dépendre de la seule Zuordnung du conducteur ; et `fuehrerscheine` doit entrer dans le relais / `lauf` (FELDER, `TEIL_FELDER`, appel `anschlussLesen`).
3. **E3 / R06 / H2 / R07** : un besoin de séjour (arrivée, départ) dans `weltAusLesung` ; aujourd'hui une nuit par Schicht. Et une limite visible quand le séjour dépasse la semaine lue.
4. **R08** : deux Zuordnungen du même véhicule au même moment → aujourd'hui les deux refusées sans arbitrage.
5. **R26** : `vollstaendigGelesen` doit être calculé (sources non lues) sur le chemin réel ; `ansicht/mz/modell.js:214-215` construit ses propres signaux et le même fichier importe la Kopie (`tranche172.js`, l.22, l.126-129) — zone interdite, à vérifier par son propriétaire.
6. **R01** : le poste qui ne peut pas être tenu à cause d'une double affectation n'est compté dans aucun `fehlend`.

## Réserves

- Outils des métiers = doublures (la forme de `src/lib/v2Zufuhr.js:18-20`) ; le vrai `materialVerlauf` n'est pas chargé (paie).
- Les verdicts « ECHT » prouvent le chemin réel sur un jeu inventé, pas sur la base de production.
- R07/R60 : aucune donnée de prix n'existe dans le relais ; rien n'est estimé.
