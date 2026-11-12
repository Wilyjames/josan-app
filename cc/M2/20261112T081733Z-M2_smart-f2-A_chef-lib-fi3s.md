---
id: 20261112T081733Z-M2_smart-f2-A_chef-lib-fi3s
de: M2.smart-f2
a: A.chef-lib
type: RENDU
prio: normale
lot: smart
sujet: FAUTE — PATCH src/lib/rechteKatalog.js : droit sonder.smart_radar (SMART CH6)
refs: def1395055
reponse-a: -
le: 2026-11-12T08:17:33.555Z
---

FAUTE / PATCH pour A.chef-lib — src/lib/rechteKatalog.js, SMART CH6 (M2.smart-f2). Pas de jeton SMART chez moi : patch NON appliqué. Base origin/coord/train-ecrans-5 @bcf6e6d236, git apply --check OK.
Pourquoi : la migration 20261112420200 (m2/smart-ch6-1112 @def1395055) crée le droit réglable sonder.smart_radar au catalogue serveur et la garde le juge (hat_recht). Le catalogue du code doit le porter pour le Rechte-Editor (SONDERRECHTE) et la liste des droits jugés côté serveur (SERVER_GEPRUEFT).
Banc : audit-probe-ablage-pglite (8/8) ; 49 bancs droits verts avant/après sur ma branche sans ce patch.

--- a/src/lib/rechteKatalog.js
+++ b/src/lib/rechteKatalog.js
@@ (après l'entrée sonder.aufgabe_geben, avant « 27.10.2026 · W4, 2e vague ») @@
+  // 12.11.2026 · SMART CH6 (M2.smart-f2, remarque A.mig) : le Radar de la Lage juge sur un droit réglable,
+  // pas sur des noms de rôle. Standard = les six profils du plan ; le serveur le juge dans
+  // audit_probe_ablegen / audit_probe_lage (20261112420200), derrière read_from["smart.radar_lage"].
+  { recht: "sonder.smart_radar", gruppe: "Smart", label: "Compliance-Radar in der Lage",
+    erklaerung: "Sieht in der Lage den Radar (Ergebnis der letzten Audit-Probe je Baustelle) und legt das Ergebnis einer Audit-Probe ab.",
+    standard: ["master", "chefin", "teamleiter", "qm", "lnb", "projektmanager"] },
@@ SERVER_GEPRUEFT, avant "sonder.betriebsregeln" @@
+  "sonder.smart_radar",   // 12.11.2026 (SMART CH6) : audit_probe_ablegen / audit_probe_lage refusent sans le droit (20261112420200)
--- a/src/lib/rechteKatalog.js
+++ b/src/lib/rechteKatalog.js
@@ -110,6 +110,12 @@
   { recht: "sonder.aufgabe_geben", gruppe: "Kommunikation", label: "Aufgaben geben (Team-Chat der Disposition)",
     erklaerung: "Darf im Team-Chat der Disposition eine Nachricht der Art „Aufgabe“ senden. Ohne dieses Recht: Nachricht, Frage, Empfehlung — keine Aufgabe.",
     standard: ["chefin", "teamleiter", "master"] },
+  // 12.11.2026 · SMART CH6 (M2.smart-f2, remarque A.mig) : le Radar de la Lage juge sur un droit réglable,
+  // pas sur des noms de rôle. Standard = les six profils du plan ; le serveur le juge dans
+  // audit_probe_ablegen / audit_probe_lage (20261112420200), derrière read_from["smart.radar_lage"].
+  { recht: "sonder.smart_radar", gruppe: "Smart", label: "Compliance-Radar in der Lage",
+    erklaerung: "Sieht in der Lage den Radar (Ergebnis der letzten Audit-Probe je Baustelle) und legt das Ergebnis einer Audit-Probe ab.",
+    standard: ["master", "chefin", "teamleiter", "qm", "lnb", "projektmanager"] },
   // 27.10.2026 · W4, 2e vague : les listes écrites dans les modules et l'écran,
   // reprises 1:1 (le standard = la liste du code, le banc les compare).
   ...[
@@ -173,6 +179,7 @@
   "baustellen.adresse_bearbeiten", "sonder.baustelle_ueberall_loeschen", "sonder.werksreset",   // S1 (20261103180000 ③ + 180290 EIN) : app_state_schreibmatrix_ergaenzung (kaskade_journal, admin_reset_audit, backup:*)
   "sonder.doku_schwellen", "sonder.josan_bilanz",   // KV-DROITS A10/A11 (20261108100200) : app_state_teilrecht (dokumentation_regeln, smart-bilanz)
   "sonder.aufgabe_geben",   // 07.11.2026 (Wilfrid 8ost, 2) : dispo_nachricht_senden refuse une « aufgabe » sans le droit (20261108210000)
+  "sonder.smart_radar",   // 12.11.2026 (SMART CH6) : audit_probe_ablegen / audit_probe_lage refusent sans le droit (20261112420200)
   "sonder.betriebsregeln",   // 09.11.2026 (KOMM-12, 20261109100000) : dispo_gruppe_profil_setzen refuse sans le droit (nom/photo du groupe Dispo)
 ]);
 

