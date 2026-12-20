# C2-REPLI-22 (I166, compte 2, 19.12.2026) — les « REPLI KOPIE » du rapport ECHT-R-SERIE, source par source

Branche `reprise/c2-seul-repli-22-1219`, partie de `reprise/pose-1218-n-essai` @ 1872d2782d.
Partage COORD2 (06:52) : I166 prend **E4, E5, R10, R12, R13, R15, R16, R17, R19, R27, R28, R35, R36** (13). Les 9 autres
(R44, R45, R46, R47, R51, R53, R54, R57, R58) sont à I161 (session_013TyqLHTUpJrmeqwPyzxHPj) : non traitées ici.

Méthode : migrations lues seulement (aucune écrite) ; pour chaque table, la policy ET les GRANT/REVOKE (leçon d'I161 :
`rechnung_register_zeilen` a une policy mais est REVOKE ALL). Les tables relationnelles `unterkuenfte`, `unterkunft_vertraege`,
`unterkunft_zahlungen`, `unterkunft_zuordnungen` sont **mortes** (20261104100000_audit_q7_tote_kopien_revoke.sql, REVOKE
anon/authenticated) ; `fahrzeug_zuordnungen` n'est qu'un miroir « à la bascule » (fuhrpark/repository.js:1778) : la vérité est
le KV `app_state` (`state:fuhrpark`, `state:unterkunft`), lisible sous `app_state_lesbar` (20261103180000:198). Fichiers de paie :
jamais ouverts, exclus de chaque grep.

## 1. Tableau (13 exigences)

| exigence | donnée attendue | table / colonne réelle | droit (authorize) | faisable |
|---|---|---|---|---|
| E4 | lit + matériel manquants sur la même Schicht | lit : `state:unterkunft` (belegungen) ; matériel : `state:material` (reservierungen par engagement) ; le lien Schicht ↔ personne n'existe que dans la semaine compactée (`src/lib/woche.js`, paie, non ouvert) | app_state_lesbar | **NON** (lien Schicht ↔ personne par un fichier de paie) |
| E5 | séries hebdomadaires Q6 (maillons de la chaîne) | `zwilling_kette_woche` (REVOKE ALL ; RPC `zwilling_kette_woche_lesen`) : heures par maillon, jusqu'aux heures confirmées/exécutées | Büro (garde zwilling) | **PAIE** (séries d'heures de la chaîne ; heures payées) |
| R10 | 16 Std. exposées, gain conjoint lit + matériel | comme E4 + heures de la Schicht | — | **NON** (comme E4) / heures → paie |
| R12 | P0/P1/P2 : 320 € / 465 € / 545 € | coût de renfort = coût de personnel ; aucun prix de renfort hors paie | — | **PAIE** |
| R13 | renforts 720 € / 865 € | idem | — | **PAIE** |
| R15 | V-L retiré → actions dépendantes invalides, le reste gardé | `app_state` `state:fuhrpark` : fahrzeuge (id, kennzeichen, tuevBis), zuordnungen (fahrzeugId, mitarbeiterId/-Name, von, bis) | fuhrpark.select (app_state_lesbar) | **OUI — fait** |
| R16 | même unité, même instant → une seule réservation valide, conflit expliqué | `state:fuhrpark` zuordnungen (Fahrzeug) + `state:unterkunft` belegungen (lit nommé) | fuhrpark.select + unterkunft.select | **OUI — fait** |
| R17 | véhicule obtenu, lit échoue → dossier partiel, véhicule gardé, pas de double location | `state:fuhrpark` + `state:unterkunft` (même personne, mêmes jours) | fuhrpark.select + unterkunft.select | **OUI — fait** (le *besoin* d'un lit : « nicht gelesen ») |
| R19 | lit 55 € → 70 €, surcoût 15 €, mandat | prix dans `state:unterkunft` (Verträge) ; aucun « mandat » en base ; le loyer peut être retenu sur la paie (`unterkunft:miete_anteilig`) | unterkunft.select | **NON** (mandat absent) — montant à trancher par C1 (lien Mietabzug/paie) |
| R27 | confirmations connues, exécution inconnue | la confirmation d'une Schicht vit dans la semaine compactée (`woche.js`, paie) ; l'exécution = Ist-Zeiten (heures payées) | — | **PAIE** |
| R28 | changer de période pendant le calcul : aucun résultat tardif | rien en base : comportement du client | — | **NON** (pas de donnée ; banc d'écran, pas de lecteur) |
| R35 | navigateurs fermés : les contrôles permanents continuent ou leur arrêt est signalé ; pas de doublon | `public.waechter_uhr_stand()` (20261031122000:…, stable, security definer, lecture seule ; déjà lue par notifications/waechterUhr.js) : aktiv, uebernommen, letzter_tick_alter_s, letzter_lauf_* ; les tables *_uhr sont REVOKE ALL | execute → authenticated (grant 20261031122000) ; écran : sonder.vollzugriff | **OUI — fait** (doublon à la reconnexion : « nicht gemessen ») |
| R36 | recherche longue interrompue : meilleure variante qualifiée | rien en base : moteur client | — | **NON** |

Totaux (13) : **4 OUI faits** (R15, R16, R17, R35) · **5 PAIE** (E5, R12, R13, R27, + R10 pour ses heures) · **4 NON** (E4, R19, R28, R36).
Il n'y a pas de 5e exigence faisable sans porte neuve ni fichier de paie : je n'en invente pas.

## 2. Les quatre lecteurs (SELECT seul, aucune migration, chacun derrière SA clé AUS + `concept:v2_echte_daten_1217`)

Fichiers : `src/modules/v2/gedaechtnis/lesen/repli22/` (`gemeinsam.js` + un lecteur par exigence), écran
`src/modules/v2/ansicht/repli22/Repli22Echt.jsx` (même forme que RechnungenEcht, R25). **Aucun hôte ne monte l'écran** : app
identique à l'octet ; aucun fichier de l'app n'importe `repli22` (banc). Pas de zone interdite touchée : pas de patch C1 nécessaire.

| exigence | clé (AUS) · fiche | lecture | ce que dit l'écran (données réelles) |
|---|---|---|---|
| R15 | `concept:v2_fahrzeug_weg_echt_1219` · docs/schalter/concept-v2-fahrzeug-weg-echt-1219.md | `app_state` `state:fuhrpark` | « Zuordnungen ab 19.12.2026: 2 ungültig (Fahrzeug entfernt oder gesperrt) · 3 bleiben gültig » ; par ligne : véhicule retiré de la liste, ou TÜV fini avant la fin de la Zuordnung → « Abhängige Zuordnung ungültig: neu planen » |
| R16 | `concept:v2_einheit_doppelt_echt_1219` · …-einheit-doppelt-echt-1219.md | `state:fuhrpark` + `state:unterkunft` | « B-JS 101: zwei Zuordnungen am selben Fahrzeug 22.12.2026–23.12.2026 (A · B). Nur eine kann gelten: Konflikt, zu klären. » ; même chose pour un lit nommé (casse ignorée) ; le lecteur ne choisit pas laquelle gagne |
| R17 | `concept:v2_teil_dossier_echt_1219` · …-teil-dossier-echt-1219.md | `state:fuhrpark` + `state:unterkunft` | « Fahrzeug und Bett 19.12.2026–25.12.2026: 1 vollständig · 3 Teil-Dossier(s) · 1 doppelte Miete(n) » ; « Fahrzeug … gehalten, kein Bett belegt. Teil-Dossier: das Fahrzeug bleibt, das Bett ist offen (Bettbedarf: nicht gelesen) » ; deux véhicules à la fois → « doppelte Miete » |
| R35 | `concept:v2_server_uhr_echt_1219` · …-server-uhr-echt-1219.md | `rpc waechter_uhr_stand()` | « laufen weiter, auch ohne Browser (letzter Takt vor 3 Min., …) » ; aktiv=false → « nur, solange ein Browser offen ist » (Hinweis) ; Takt > 15 Min. → « unterbrochen » (Hinweis) ; « Doppelte Meldung nach Wiederverbindung: nicht gemessen » |

Profils : R15 fuhrpark.select (repli master, chefin, einsatzleiter, fuhrpark) ; R16/R17 fuhrpark.select ET unterkunft.select
(repli master, chefin, einsatzleiter) ; R35 sonder.vollzugriff (repli chefin, master). **Mitarbeiter et sans profil : rien n'est lu**,
seulement « Keine Berechtigung für diese Ansicht ». Jamais : €, motif (`grund` de la Zuordnung jamais lu à l'écran), adresse ou ville
(`adresse` de l'Unterkunft jamais rendue).

## 3. Banc — `src/__tests__/c2-repli-22-1219/repli-22-echt-1219.test.jsx` (24 tests)

Porte A61 (import de `_buehne.jsx` d'I161 : `import * as` FaulerBildschirm.jsx, rechte.js, fixProfileSicht1216.js ; « faul est une
fonction » ; écran monté non vide). Pour chacune des 4 : **ECHT** (valeur réelle, 0 marque Kopie, ni €/motif/ville, seuls appels :
`app_state` par clé ou la RPC) · **FEHLT** (absente, erreur, JSON cassé, pas un objet, une des deux sources → « nicht gelesen »,
`data-v2-nicht-gelesen`, 0 `data-v2-kopie`) · **KOPIE forcée** (echte_daten absente → rien lu, contrôle ROUGE) · **AUS** (absente,
« aus », « AN », `true` → client jamais appelé, rien rendu) · **MA** (mitarbeiter, lohn, sans profil : 0 appel, aucun nom d'autrui,
aucun €, motif, ville). Plus : R35 aus/unterbrochen signalés ; personne n'importe `repli22` ; graphe d'import des 5 fichiers parcouru,
aucun fichier de paie atteint (jamais ouvert).

Mutations (code restauré après chacune) : chevauchement toujours nul → 2 rouges ; seuil du Takt ×100 → 1 rouge.

## 4. Codes nus (chaque fichier seul, `--maxWorkers=1`, grep `failed|skipped|:: *$`)

| banc | UTC | Berlin |
|---|---|---|
| c2-repli-22-1219/repli-22-echt-1219 (24) | 0 (grep vide) | 0 (grep vide) |
| scripts/c2-fichen/__tests__/pruefen (8) | 0 | 0 |
| v2/__tests__/c2-cles-2bis-1219 (154) | 1 | 1 |
| v2/ansicht/…/ecrans-172-1217 · v2/recette/…/registre-recette-1218 · zwillingRegler/messung/…/messung-alles-1213 · zwillingRegler/leitstand/…/f2b-leitstand-1213 | 0 · 0 · 0 · 0 | — |

**c2-cles-2bis : le seul rouge est DÉJÀ sur l'essai nu 1872d2782d** (joué dans un arbre jetable : 1 failed | 145 passed) — la fiche c2
`fix-assistent-ma-abwesend-1219.md` (déjà sur la tête) n'est pas dans l'inventaire. Ma version = celle de la tête + mes 4 clés (65 → 69),
rien d'autre. `fichenIndex.json` régénéré par `scripts/zwilling-fichen-index.mjs` : +4 clés, 0 retirée, 0 changée.

Build factice (11 `VITE_SUPABASE_*` = https://faux.supabase.co) : code 0, **170 assets**, hôtes supabase dans dist : faux.supabase.co et
`bank.supabase.co` (sentinelle déjà présente dans la liste « tot » de src/supabase.js, pas un hôte réel) → 0 hôte réel.

## 5. BESOIN COMPTE 1

1. **Hôte de l'écran** : `Repli22Echt` (et ses 4 lecteurs) n'est monté nulle part. Si C1 veut le voir dans l'app : un hôte à choisir
   (zone épinglée ou interdite → patch C1), avec `supabase` comme client et le profil courant.
2. **R19** : le prix du lit est lisible (`state:unterkunft`), mais aucun « mandat » n'existe en base, et le loyer peut être retenu sur la
   paie (`unterkunft:miete_anteilig`). À trancher : un montant de lit est-il « montant de paie » ? Tant que non tranché : non fait.
3. **R35 « pas de doublon à la reconnexion »** : aucune source réelle des envois n'est lisible sans porte ; dit « nicht gemessen ».
4. **R17 « besoin d'un lit »** : la règle de besoin (`unterkunft/ukBedarf.js`, `planBedarf.js`) dépend du plan ; non lue → « Bettbedarf:
   nicht gelesen ». Un MA logé chez lui apparaît donc en « Teil-Dossier » : à confirmer par la Dispo, jamais affirmé comme manque.
