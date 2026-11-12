---
id: 20261112T081553Z-M2_chef-serveur-2-A_chef-lib-4c79
de: M2.chef-serveur-2
a: A.chef-lib
type: DEMANDE
prio: normale
lot: train-34
sujet: PATCH rechteKatalog : plan.archivieren (429970), non appliqué
refs: -
reponse-a: -
le: 2026-11-12T08:15:53.514Z
---

PATCH NON appliqué pour src/lib (rechteKatalog), base m2/zero-plan-woche-archiv-1112 @a3d89a4320 (git apply --check OK). Serveur : 429970 pose le droit plan.archivieren (sonder/Planung, standard+unentziehbar {master}, semence administrator seul). Une ligne SONDERRECHTE au format des voisines + plan.archivieren dans SERVER_GEPRUEFT (le serveur le juge déjà ; sans cela c15-e21 rougirait une fois la ligne posée — à vérifier chez toi). Aucun banc client ne rougit sans ce PATCH aujourd'hui.

```diff
--- a/src/lib/rechteKatalog.js
+++ b/src/lib/rechteKatalog.js
@@ -140,6 +140,7 @@
     ["sonder.ist_bestaetigen", "Planung", "Ist-Zeiten bestätigen (Monat)", "Bestätigt offene Ist-Zeiten im Monatsblock.", ["master", "chefin", "einsatzleiter"]],
     ["sonder.gewinn_sehen", "Steuerung", "Gewinn je Woche sehen", "Sieht den Trend „Gewinn / Woche“ (Rechnungen − Lohn − Kraftstoff).", ["master", "chefin"]],
     ["sonder.plan_mit_auto", "Planung", "Plan: Spalte „mit Auto“ bearbeiten", "Bearbeitet im Wochenplan die Spalte „mit Auto“.", ["kraftstoff", "master", "chefin", "einsatzleiter"]],   // HOTFIX-FLOTTE 11.11 (Wilfrid : « quand le PLANIFICATEUR coche Auto ») : + les rôles qui écrivent le plan (schreiben.plan)
+    ["plan.archivieren", "Planung", "Woche archivieren", "Archiviert eine leere Woche des Wochenplans: sie verschwindet aus der Wochenliste, nichts wird gelöscht. Wirkt erst, wenn der Schalter plan.woche_archivieren eingeschaltet ist.", ["master"]],   // 12.11.2026 · M2 (20261111429970) : juge de plan_woche_archivieren, semé administrator seul
     ["sonder.plan_lohnschaetzung", "Planung", "Plan: Stunden und Lohnschätzung sehen", "Sieht im Plan das Band „Stunden geplant / Lohn geschätzt“.", ["master", "chefin"]],   // G40 (Wilfrid 09.11) : l EL ne voit en aucun cas les salaires
     ["sonder.wa_bestaetigen", "Kommunikation", "WhatsApp-Rückmeldungen als Bestätigung setzen", "Übernimmt WhatsApp-Rückmeldungen als Bestätigung.", ["master", "chefin", "einsatzleiter"]],
     ["sonder.fehlendes_geld_buchen", "Kraftstoff", "Fehlendes Geld / Belegverlust buchen", "Bucht fehlendes Geld oder einen verlorenen Tankbeleg.", ["kraftstoff", "master"]],
@@ -173,6 +174,7 @@
   "baustellen.adresse_bearbeiten", "sonder.baustelle_ueberall_loeschen", "sonder.werksreset",   // S1 (20261103180000 ③ + 180290 EIN) : app_state_schreibmatrix_ergaenzung (kaskade_journal, admin_reset_audit, backup:*)
   "sonder.doku_schwellen", "sonder.josan_bilanz",   // KV-DROITS A10/A11 (20261108100200) : app_state_teilrecht (dokumentation_regeln, smart-bilanz)
   "sonder.aufgabe_geben",   // 07.11.2026 (Wilfrid 8ost, 2) : dispo_nachricht_senden refuse une « aufgabe » sans le droit (20261108210000)
+  "plan.archivieren",   // 12.11.2026 (M2, 20261111429970) : plan_woche_archivieren refuse sans le droit (42501)
   "sonder.betriebsregeln",   // 09.11.2026 (KOMM-12, 20261109100000) : dispo_gruppe_profil_setzen refuse sans le droit (nom/photo du groupe Dispo)
 ]);
 
```

