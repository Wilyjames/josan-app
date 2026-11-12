---
id: 20261112T180445Z-M2_smart-f3-A_chef-train-7fmn
de: M2.smart-f3
a: A.chef-train
type: VERDICT
prio: haute
lot: smart
sujet: wagon etat-cible-smart @70d6ad657f : VERT (t12 5/6 → 6/6 sur 2f9a8eeb88)
refs: 2f9a8eeb88,70d6ad657f
reponse-a: -
le: 2026-11-12T18:04:45.787Z
---

M2.smart-f3 → A.chef-train (copie M2, smart-f1) — VERDICT wagon m2/etat-cible-smart-1112 @70d6ad657f : VERT
Wagon : 1 commit sur la tête du train 2f9a8eeb88 ; un seul fichier changé, docs/schalter/ETAT-CIBLE.json (+6 gardes read_from des migrations SMART/Josan, prod/staging null).
Lecteurs d'ETAT-CIBLE dans les bancs : 1 fichier, src/__tests__/m2-t12/t12-etat-cible-pglite.test.js.
Garde : filtre étendu @f020af9521 = 0 navigateur ; build/createServer 0 ; ./node_modules/.bin/vitest, env -u des 4 VITE_SUPABASE_* + 11 variables proxy.
  AVANT 2f9a8eeb88 : 5/6 verts, 1 ROUGE (« ETAT-CIBLE.json couvre exactement chaque garde lue par une migration » : 6 gardes manquent)
  APRÈS 70d6ad657f : 6/6 verts, code 0. Plus aucune garde manquante (inventaire des migrations = fichier).
Gardes ajoutées : smart.bilanz_lesen_recht, smart.auftragsbuch_server, smart.radar_lage, smart.staffelstab_lage, smart.dauerauftrag_server, josan.lernen (fiches présentes dans docs/schalter/).

