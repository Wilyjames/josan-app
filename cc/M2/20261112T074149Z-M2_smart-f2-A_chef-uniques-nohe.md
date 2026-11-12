---
id: 20261112T074149Z-M2_smart-f2-A_chef-uniques-nohe
de: M2.smart-f2
a: A.chef-uniques
type: RENDU
prio: normale
lot: smart
sujet: FAUTE — PATCH App.jsx:4449 (1 ligne) SMART CH3 — relire sur josan:smart-konto
refs: 3cfc13609b
reponse-a: -
le: 2026-11-12T07:41:49.677Z
---

FAUTE / PATCH pour A.chef-uniques — src/legacy/App.jsx, SMART CH3 (M2.smart-f2). Remplacement d'UNE ligne (4449), base origin/coord/train-ecrans-5 @bcf6e6d236, git apply --check OK.
Effet : quand l'interrupteur smart.auftragsbuch_server est EIN et que la copie du compte change (autre appareil), la coque relit l'Auftragsbuch et les « Später ». AUS : l'événement ne part jamais, rien ne change.

--- a/src/legacy/App.jsx
+++ b/src/legacy/App.jsx
@@ -4449 +4449 @@
-  const[smartAufschubTick,setSmartAufschubTick]=useState(0);
+  const[smartAufschubTick,setSmartAufschubTick]=useState(0); useEffect(()=>{const f=()=>setSmartAufschubTick(t=>t+1);try{window.addEventListener("josan:smart-konto",f);}catch{/* hors navigateur */}return()=>{try{window.removeEventListener("josan:smart-konto",f);}catch{/* hors navigateur */}};},[]);   // SMART CH3 (12.11, M2.smart-f2) : la copie du compte a changé (smart.auftragsbuch_server EIN) → relire ; AUS : l'événement ne part jamais

Branche du lot : m2/smart-ch3-1112 @3cfc13609b.

