---
id: 20261112T083049Z-M2_smart-f2-A_chef-lib-fn7w
de: M2.smart-f2
a: A.chef-lib
type: RENDU
prio: normale
lot: smart
sujet: FAUTE v2 — PATCH rechteKatalog.js sonder.smart_radar (l.112 fin, l.174 début ; 2/2), compagnon scripts/w4 dans ch6 @a948661ec4
refs: a948661ec4
reponse-a: -
le: 2026-11-12T08:30:49.880Z
---

PATCH v2 — src/lib/rechteKatalog.js, SMART CH6 (sonder.smart_radar), base 33b @ed6b4c7ad0. Forme demandée (c84k) : modifications SUR la l.112 (fin) et la l.174 (début), aucune insertion ; git diff --numstat = 2 2 src/lib/rechteKatalog.js.
Compagnon dans le wagon : m2/smart-ch6-1112 @a948661ec4 déclare le droit dans scripts/w4/rechte-saat.mjs (NACH_W4 + SERVER_VORHANDEN, comme sonder.aufgabe_geben ; 2 lignes modifiées sur place). Sans lui, le patch rougit w4-rechte-einheit-pglite (« die Saat der Migration ist genau der Katalog des Codes ») — mesuré.
Bancs (33b + merge ch6 @a948661ec4 + patch v2, env -u VITE_SUPABASE_*, sans navigateur, liste = grep -rl rechteKatalog src --include=*.test.* + c15-e21* + audit-probe-ablage-pglite + radar-lage, 30 fichiers, 0 banc navigateur par grep fichiers+imports) : avec patch 30/30, 282 tests ; sans patch 30/30, 282.

--- a/src/lib/rechteKatalog.js
+++ b/src/lib/rechteKatalog.js
@@ -109,7 +109,7 @@
   // sa liste fixe tant que la Dispo est en pause (décision de B, 07.11).
   { recht: "sonder.aufgabe_geben", gruppe: "Kommunikation", label: "Aufgaben geben (Team-Chat der Disposition)",
     erklaerung: "Darf im Team-Chat der Disposition eine Nachricht der Art „Aufgabe“ senden. Ohne dieses Recht: Nachricht, Frage, Empfehlung — keine Aufgabe.",
-    standard: ["chefin", "teamleiter", "master"] },
+    standard: ["chefin", "teamleiter", "master"] }, { recht: "sonder.smart_radar", gruppe: "Smart", label: "Compliance-Radar in der Lage", erklaerung: "Sieht in der Lage den Radar (Ergebnis der letzten Audit-Probe je Baustelle) und legt das Ergebnis einer Audit-Probe ab.", standard: ["master", "chefin", "teamleiter", "qm", "lnb", "projektmanager"] },   // SMART CH6 (12.11.2026, M2.smart-f2, remarque A.mig) : le Radar de la Lage juge sur ce droit réglable (audit_probe_ablegen / audit_probe_lage, 20261112420200, derrière read_from["smart.radar_lage"])
   // 27.10.2026 · W4, 2e vague : les listes écrites dans les modules et l'écran,
   // reprises 1:1 (le standard = la liste du code, le banc les compare).
   ...[
@@ -171,7 +171,7 @@
   "rechte.write", "sonder.vollzugriff", "mitarbeiter.write", "sonder.mitarbeiter_einladen",
   "sonder.fuehrerschein_pflegen", "sonder.zeit_abrechnen", "lohn.zuschlaege_bearbeiten", "sonder.papierkorb_lesen", "sonder.lohnsperren_baustelle",   // DROITS-FUITES B2 : planbar_medizinisch_berechtigt
   "baustellen.adresse_bearbeiten", "sonder.baustelle_ueberall_loeschen", "sonder.werksreset",   // S1 (20261103180000 ③ + 180290 EIN) : app_state_schreibmatrix_ergaenzung (kaskade_journal, admin_reset_audit, backup:*)
-  "sonder.doku_schwellen", "sonder.josan_bilanz",   // KV-DROITS A10/A11 (20261108100200) : app_state_teilrecht (dokumentation_regeln, smart-bilanz)
+  "sonder.smart_radar", "sonder.doku_schwellen", "sonder.josan_bilanz",   // KV-DROITS A10/A11 (20261108100200) : app_state_teilrecht (dokumentation_regeln, smart-bilanz) ; SMART CH6 (20261112420200) : audit_probe_ablegen/lage refusent sans le droit
   "sonder.aufgabe_geben",   // 07.11.2026 (Wilfrid 8ost, 2) : dispo_nachricht_senden refuse une « aufgabe » sans le droit (20261108210000)
   "sonder.betriebsregeln",   // 09.11.2026 (KOMM-12, 20261109100000) : dispo_gruppe_profil_setzen refuse sans le droit (nom/photo du groupe Dispo)
 ]);

