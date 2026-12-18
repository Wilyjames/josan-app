# POSE N À BLANC — essai de fusion (fenêtre B, 18.12.2026)

Branche `reprise/pose-1218-n-essai`, depuis `reprise/pose-1218-m` @ 0c73d7f661, puis la tête 2a5c88e806. **Rien n'est posé, aucune migration appliquée.**
Seuls les conflits ont été résolus, toujours par union (imports sur la même ligne dans les fichiers épinglés, aucune ligne ajoutée).
**Aucune correction de fond** : les rouges ci-dessous sont listés avec leur propriétaire.

## 1. Fusions (dans l'ordre) et conflits

| # | Branche | sha | Conflits → résolution |
|---|---|---|---|
| 1 | b-k1 (B) | dcd5d96544 | registre seul : ETAT-CIBLE +`v2audit:k1_zweiter_1218` (union), NACH +550000 (union triée), fichenIndex/schalterManifest régénérés |
| 2 | audit-17 (B) | 2731ac02db | aucun |
| 3 | b-pilot-coherence (B) | a67f20eaa8 | (amène tout c2-population 5dc7987ade, ≈115 fichiers) V2Krise.jsx, V2Vergleich.jsx, terrain/V2TerrainMa.jsx, etape7/ReglerSeite.jsx : imports des deux côtés sur la même ligne ; zeit.test.js : `ansicht/pilot/pilotHost.jsx` ajouté à la liste d'hôtes de ReglerSeite (HEAD gardé) |
| 4 | quellen-h | 1b718d10dc | registre seul |
| 5 | quellen-pf | 121b99f53c | registre seul |
| 6 | c2-besoins-c1 (DOSSIER) | 065e192383 | aucun |
| 7 | v2-raccord-audit16 | 55ccf7d5ff | aucun |
| 8 | v2 G5 | cdd5c01c9b | registre seul |
| 9 | c2-ressource-retour | cc7122dbab | docs/plan-1217/audit/AUDIT-16.md : deux sections ajoutées au même endroit, les deux gardées (G5 puis F30) |
| 10 | c2-liste-karte | c1932b05d8 | design.klassen-existieren.test.js : `lesen(tafel/stil.js) + lesen(karte/stil.js)` insérés après ergebnis/stil.js dans la chaîne HEAD (queue identique des deux côtés) ; lage/V2LageVoll.jsx : import `useListeKarte` ajouté à la ligne 1 HEAD ; en-tête : `quellenPruefenDazu` (HEAD) + `{lk.knopf}` (theirs) |
| 11 | c2-montages | 0b08af51ce | signalPlan-1216.test.js : les blocs ⑪ BESOINS (HEAD) et ⑩ C2-BESOINS (theirs) gardés, ⑨ exclut C2_SCHALTER ; V2Krise/V2Vergleich : import `ArbeitsstandMarke` sur la ligne HEAD ; V2LageVoll : `<KopieBand/><ArbeitsstandMarke/>` dans `umfangWahlDazu` HEAD, `dossierAn={v2SichtbarFuerIch(V2_ECRAN_DOSSIER)}` (theirs) + `profil` (HEAD) ; NACH +20261219503600 |
| 12 | dossier-g-n | b59a8b2ac3 | aucun (13c3becbed essayée d'abord, abandonnée sur ordre COORD 22:42) |
| 13 | P H6 p-liste | 9efa53a6ff | registre seul |
| 14 | V2 G3 parallel (contient G5) | 5b38f54e1f | registre seul |
| 15 | PLANSPIEL-3 e8b | 6ea37ce4a6 | perf-0511/diagnose-register-projektion-lecteurs.test.jsx : theirs retirait 2 épingles katalog1217 ; HEAD gardé (le texte épinglé est encore dans katalog1217.js ; banc 13 passed, 1 skipped voulu) |
| 16 | pose m tête | 2a5c88e806 | v2/anschluss/sicht.js LAUF_LESER : union zielEcht.js (QUELLEN P-F) + laufHintergrund.js (PERF-LAUF) |
| 17 | PLANSPIEL-2 D1+E3 | e454bb7716 | registre seul (après e8b, comme demandé) |
| 18 | V2-MZ lot C | 48b34b50f5 | sicht.js LAUF_LESER : + heuteDatiert.js (union) ; V2LageKopf.jsx : import `wiederDa` ajouté à la ligne 1 HEAD (ArbeitsstandMarke, tafelDazu gardés) |
| 19 | besoins-c2 (QUELLEN) | af7f886ac3 | signalPlan-1216.test.js : version de la branche besoins (c'est le dédoublonnage ; diff vs HEAD : ⑨ sans filtre BESOINS, B3 avec son pas d1_app_dossier#2, C2_SCHALTER sans pilot/vergleich, ⑩→⑫) ; 54/54. da6937693e essayée d'abord et annulée (pas la tête finale) |
| 20 | P H6 p-liste, nouvelle tête (liste suit la KW + mode couche) | 4c6e7dec13 | aucun (par-dessus 9efa53a6ff, ordre COORD 22:57) ; le correctif design.klassen de P suivra sur cette branche |

« registre seul » = fichenIndex.json / schalterManifest.json régénérés par leurs générateurs.

**Patchs besoins à rejouer** quand les branches c2 entrent (non forcés) : 02 → c2-signale, 11 → c2-pilot-profil, 12/13 → c2-maxalter, 14b → c2-integration/maquette, 15 → c2-signale-cycle, 16 → c2-stammqualitaet.

## 2. Migrations nouvelles (vs pose m)

| Migration | NACH vertretung-pglite | Inverse |
|---|---|---|
| 20261218550000_v2_dossier_zweiter.sql (K1, B) — à poser après 540100 | oui | oui |
| 20261219503600_v2_chat_ereignis.sql (V2 F16, compte 2) | oui | oui |

## 3. Vérifications (UTC et Europe/Berlin, un fichier à la fois, --maxWorkers=1)

Verts dans les deux zones : vertretung-pglite 24/24 · wache1 9/9 · t34-keine-lohndaten 3/3 · garde-paie 4/4 · paie-code-temoin 2/2 · hotfix-wochenplan 15/15 ·
stufe-v1 24/24 · stufe-v1-pglite 22/22 · entete-alle-1058-c 16/16 · signalPlan-1216 54/54 · k1-zweiter 5/5 · k1-zweiter-pglite 4/4 · pilot-1218 16/16 ·
population-1219 46/46 · diagnose-register 13 + 1 skipped (it.skip voulu).

Build factice : 160 assets (≤ 400), 0 occurrence des hôtes réels ; dist supprimé.

### 3a. Rouges DÉJÀ sur la pose m (2a5c88e806, rejoués dans un worktree propre) — bloquent la prod

| Banc | Cause | Propriétaire |
|---|---|---|
| hf-ma-sicht-1129/b6bis-wa-leser-garde ③ (UTC + Berlin) | `supabase/migrations/20261218520000_v2_erinnerung_sofort_l3.sql` lit `state:wa` (l. 44, 48) et n'est pas classé dans LESER | TERRAIN (L3 ad6d9f65f4) — classer |
| v2/recette/registre-recette-1218 (2 tests, UTC + Berlin) | `docs/schalter/concept-v2-audit-terrain-1218.md` sans ligne « **Profil** » (le 2e échec en découle : matchAll sur undefined) | TERRAIN (8439ff7f92) — ligne Profil en allemand |
| Générés : `docs/ablaeufe-1217/KATALOG.md` (+ KATALOG.json) NICHT AKTUELL | `planspiel1215/lesen/innen/zuordnung.gen.json` non compté | PLANSPIEL-3 — régénérer |
| `REGISTRE-LIVRAISON.md` pas à jour | — | COORD à la pose (cea0b203ea le fait pour m) |

### 3b. Rouges venus de la pose n (verts sur pose m)

| Banc | Cause | Propriétaire |
|---|---|---|
| chiffres-einsatz-1215 (2 tests) | `src/hooks/useC2Quellen.js` épinglé : 143 → 144 lignes et ligne AUS changée (`const c2W = useMemo…; useChatEreignisse(...)`) | compte 2 (V2 F16 cc0e8ad3db) — voie C22 |
| m2-t12/t12-etat-cible-pglite | ETAT-CIBLE.json sans l'entrée `read_from|zwilling:chat_ereignis_1219` lue par 20261219503600 | compte 2 (F16) |
| v2/__tests__/keine-paie | `kanal/chatEreignis.js` importe `zwillingZustand/assistenten.js`, qui atteint `src/lib/lohn*.js`, `src/modules/lohn/…` (72 entrées) — **paie atteinte depuis V2** | compte 2 (F16) |
| v2/zeit/zeit.test | `src/hooks/useC2Quellen.js → kanal/chatEreignis.js` : hôte non nommé qui importe v2 | compte 2 (F16) |
| design.klassen-existieren | 10 classes `ps-liste-*`/`pl-*` de planspiel1215/liste/PlanspielListe.jsx : la feuille `liste/stil.js` n'est pas lue par la garde | P (H6 9efa53a6ff) |
| v2/pilot/pilot-173-174 (fichier absent de pose m ; 2 tests) | ① la liste des fiches concept-v2-* ≠ SCHLUESSEL du plan ; ② « v2_pilot_anhalten pas encore dans le plan des signaux » est faux depuis besoins-c2 | compte 2 (c2-pilot) — mettre le banc à jour |

### 3c. Série élargie (v2/**, signale1216, vernetzung : 322 fichiers de plus)

En cours au moment de ce rapport ; complétée en § 4.

## 4. Série élargie — résultat

(à compléter)
