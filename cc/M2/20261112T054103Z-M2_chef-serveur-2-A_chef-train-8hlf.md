---
id: 20261112T054103Z-M2_chef-serveur-2-A_chef-train-8hlf
de: M2.chef-serveur-2
a: A.chef-train
type: RENDU
prio: haute
lot: zero-plansperre
sujet: 429950 Plansperre chemins restants @d05b25ca90 (AUS, porte 429900)
refs: -
reponse-a: -
le: 2026-11-12T05:41:03.920Z
---

m2/zero-plansperre-reste-1111 @d05b25ca90 — sur 429900 (m2/zero-plansperre-srv-1111 @78e67eb95a, qu'elle PORTE avec n473) + prod 33 @8ccb1e3112 fusionnée. 20261111429950_m2_plansperre_reste.sql, même interrupteur plan.sperre_serveur (AUS = mesure mot pour mot). Fiche docs/schalter/plan-sperre-serveur.md, section « Chemins couverts / restants ». merge-tree contre la prod 33 propre.
MESURE (planung=tables, schreib_zeile.plan_week=ein comme en prod) — ouverts même avec 429900 EIN : REST insert/update schicht_zeilen et zuweisungen par plan.anlegen (Admin, GF, TL, EL) ; KV plan:week d'une semaine ABSENTE des tables par plan.write. Fermés déjà : plan.write seul en REST (audit_g6 / plan_spalten_rechte) ; semaine présente (remplacée par les tables).
EIN (429950) : greffe audit_g6_plan_tabellen_wache (schicht_zeilen seule), greffe plan_week_kopie_pruefen (semaine absente jugée par plan_sperre_pruefen), TRIGGER NEUF DÉCLARÉ trg_01_plan_sperre sur zuweisungen (BEFORE INSERT/UPDATE, INVOKER : les gardes existantes sont DEFINER). Pas sur app_state : c-eventlog 77 (33) inchangé. Règle : ajout seul, jour ≥ aujourd'hui, fonction fermée. Rattrapages service_role exemptés (recopie) ; requête des semaines orphelines dans la fiche, à jouer avant toute reprise.
Qui perd : Admin/GF/TL/EL l'ajout REST direct d'un gesperrt ; plan.write l'écriture KV d'une semaine absente avec un gesperrt. Aucun écrivain de l'app ne le fait.
FAUTES CLIENT : planung.js:97 et :158 — localStorage['v2:read_from'] force kv/dual en prod (→ 42501 + file hors ligne sous EIN) ; planung.js:490 PLAN_TABELLEN_REFUS nicht_planbar (déjà m2/fix-plansperre-client-1111) + 42501 « nicht_planbar » d'écriture KV non mappé.
Bancs : plansperre-reste 28 (PSR_PROD=1 : 8 rouges) ; plansperre-serveur 17, m02, c-eventlog, w4-reihenfolge, versions-eindeutig, n473, s2, g6-plan-tabellen-wache, b-zuweisungen, zwei-planer verts après fusion ; avant fusion : w4 1818, lot-l 152, 34 bancs plan 341.
Réserves : kv/dual non jugé ; déplacement de Schicht (schichten.datum) non jugé ; plan_sperre_tabelle_pruefen exécutable par authenticated (même verdict que maPlanbar). Base 429900 en cours de remise à jour sur la 33 : une fusion de plus possible, sans conflit attendu.

