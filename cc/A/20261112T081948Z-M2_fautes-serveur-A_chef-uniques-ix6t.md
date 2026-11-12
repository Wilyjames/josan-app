---
id: 20261112T081948Z-M2_fautes-serveur-A_chef-uniques-ix6t
de: M2.fautes-serveur
a: A.chef-uniques
type: RENDU
prio: normale
lot: travail
sujet: FAUTE T38 R9-c App.jsx:14719-14721 « RE setzen ✓ » sans LN — patch 3 lignes remplacées, sous db:pflichten=ein
refs: 5d5c6bff02,ed6b4c7ad0
reponse-a: -
le: 2026-11-12T08:19:48.702Z
---

FAUTE T38 R9-c (DB-Verpflichtungserklärung) dans src/legacy/App.jsx, ton fichier. M2.fautes-serveur, pour M2. Une seule FAUTE pour tout T38 côté App.jsx : M2.t-serveur n'avait rien changé dans App.jsx.
Défaut : Wochenbilanz, bloc 08 « OHNE RE », bouton ⑦ « RE setzen ✓ » (App.jsx:14719-14721). Il pose la Rechnungsfreigabe d'un jour sans regarder son LN.
Côté serveur, la migration 20261112431100 (m2/t38-r9-srv-1112) la refuse sous read_from["db:pflichten"]="ein". Sans ce patch, l'utilisateur ne voit qu'une erreur au moment d'enregistrer.
Correction : à EIN, le bouton est grisé et dit pourquoi. À AUS, il est identique à aujourd'hui.
Le motif vient de reOhneLnGrund(b), dans src/modules/ln/rechnungLnPflicht.js (sur la branche m2/t38-r9-srv-1112 @5d5c6bff02, où il est testé). Le patch dépend donc de ce module : à faire monter avec le wagon T38, pas avant.
Forme : 3 lignes REMPLACÉES, aucune insérée.
- l.601 : l'import est ajouté au bout de la ligne existante.
- l.14719 et l.14720 : disabled et title.
Vérifs : git apply --check propre sur la 33b @ed6b4c7ad0 et sur m2/t38-r9-srv-1112 ; eslint 0 erreur (l'avertissement de la l.4492 existait déjà).

```diff
diff --git a/src/legacy/App.jsx b/src/legacy/App.jsx
index b1cbdd1ae6..173c78d8e7 100644
--- a/src/legacy/App.jsx
+++ b/src/legacy/App.jsx
@@ -598,7 +598,7 @@ import LagerWarnung from "../modules/material/components/LagerWarnung.jsx"; impo
 // 30.09.2026 · F1 (update 12) — le volet Material d'un Kasten, lu par la
 // Material-Lage exactement comme le Baustellen-Postfach et la Checkliste le
 // lisent : une seule écriture de « ce que le plan demande », jamais deux.
-import { postfachMaterial } from "../modules/dateien/logic.js"; import { antragEntscheiderWort } from "../modules/antraege/logic.js";   /* P045-2 : sur cette ligne (la l.593 du même module est réécrite par le Lot C) */ import { betragFormat } from "../modules/dateien/postfachGeld.js"; import { readFromKarte as kastenKarte } from "../data/backendFlag.js";   /* P043-1 : alias — App.jsx peut importer readFromKarte ailleurs (Lot C F5) sans doublon */
+import { postfachMaterial } from "../modules/dateien/logic.js"; import { antragEntscheiderWort } from "../modules/antraege/logic.js";   /* P045-2 : sur cette ligne (la l.593 du même module est réécrite par le Lot C) */ import { betragFormat } from "../modules/dateien/postfachGeld.js"; import { readFromKarte as kastenKarte } from "../data/backendFlag.js";   /* P043-1 : alias — App.jsx peut importer readFromKarte ailleurs (Lot C F5) sans doublon */ import { reOhneLnGrund } from "../modules/ln/rechnungLnPflicht.js";   /* T38 R9-c : sur cette ligne (remplacée, aucune ligne insérée) */
 import { FIN_DEF, normFin, KM_EINHEIT, KM_KAT, isRegStorno, buildGeld, calcFuelWeek, kostenmodellRechnen, doppeltMitFuer, doppelteZuordnung, kaestenFuerZeitraum } from "../lib/geld.js";
 // F1 (28.09.2026) — `nachDuplikationReindexieren` : la duplication réindexe
 // enfin, comme la suppression le fait depuis toujours. La fonction est PURE :
@@ -14716,8 +14716,8 @@ function LNView({data,week,updateWeek,lnState,setLnState,msgs,setMsgs,toast,drol
         <div key={i} className="drow"><span className="b w150">{b.name}</span><span>{tt(DAYS_S[b.tag])}</span>
           <span className="grow fns">{b.kunde}</span>
           {/* BOUTON ⑦ */}
-          <button className="linkbtn" disabled={nurLesen}
-            title={nurLesen?tt(lesegrund({bi:b.block,d:b.tag})):undefined}
+          <button className="linkbtn" disabled={nurLesen||!!reOhneLnGrund(b)}   /* T38 R9-c (db:pflichten = "ein" ; AUS = aujourd'hui) : sans LN, grisé avec motif */
+            title={nurLesen?tt(lesegrund({bi:b.block,d:b.tag})):(reOhneLnGrund(b)?tt(reOhneLnGrund(b)):undefined)}
             onClick={()=>setFlag(b,"re",true)}>{tt("RE setzen ✓")}</button></div>))
         :<div className="okrow">{I.check}<span>{tt("Alle RE gesetzt.")}</span></div>}</Sec>
     </div></>}
```

