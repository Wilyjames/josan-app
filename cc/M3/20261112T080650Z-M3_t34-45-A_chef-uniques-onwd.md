---
id: 20261112T080650Z-M3_t34-45-A_chef-uniques-onwd
de: M3.t34-45
a: A.chef-uniques
type: RENDU
prio: basse
lot: T45
sujet: FAUTE T45 App.jsx : monter KennzahlenSchirm sous l'Audit-Mappe (2 remplacements)
refs: -
reponse-a: -
le: 2026-11-12T08:06:50.839Z
---

FAUTE T45 — branchement de la page Kennzahlen + Zuständigkeiten sous l'Audit-Mappe dans src/legacy/App.jsx (2 lignes REMPLACÉES, wc -l 22520 tenu).
Module : m3/t45-1112 @d05332598d (src/modules/kennzahlenSchirm), chefin + master seulement. Interrupteur PROPOSÉ read_from["audit:kennzahlen_schirm"] AUS. AuditMappe.jsx n'est pas touché.
Banc rouge sans le patch : faute-m3/t45-app-branchement.test.js.txt. Avec le patch : module + lecteurs AuditMappe, 33 fichiers, 307 tests verts.
Si les deux FAUTES sont appliquées, la ligne 225 porte les deux imports à la suite.

```diff
diff --git a/src/legacy/App.jsx b/src/legacy/App.jsx
index 1b1ae78884..61ee644d69 100644
--- a/src/legacy/App.jsx
+++ b/src/legacy/App.jsx
@@ -222,7 +222,7 @@ import MaSearch from "../components/MaSearch.jsx";
 // 07.10.2026 · SMART v2, lot A (clauses 380 a 388) — la couche visible : la bande
 // « Josan denkt mit » en tête de chaque écran, le bouton Josan fixe, et les
 // reports du Kompass gardés sur l'appareil.
-import { JosanMarke } from "../modules/smart/components/JosanBand.jsx"; import { JosanBandImTakt as JosanBand, MinutenTakt } from "../hooks/MinutenTakt.js";   /* PERF 03.11 : le tic de la minute vit dans la bande, la Lage et le bouton Josan */ import JosanKnopf from "../modules/smart/components/JosanKnopf.jsx"; import LageSchirm from "../modules/smart/components/Lage.jsx"; import { dispoHeute, dispoBestaetigung, dispoErledigen } from "../lib/smart/startTag.js"; const LageMitarbeiter=faul(()=>import("../modules/smart/components/LageMitarbeiter.jsx")); const KatalogSchirm=faul(()=>import("../modules/smart/components/KatalogSchirm.jsx")); import WoerterbuchSchirm from "../modules/smart/components/WoerterbuchSchirm.jsx"; import { geraeteSpeicher as smartSpeicher } from "../modules/smart/speicher.js";
+import { JosanMarke } from "../modules/smart/components/JosanBand.jsx"; import { JosanBandImTakt as JosanBand, MinutenTakt } from "../hooks/MinutenTakt.js";   /* PERF 03.11 : le tic de la minute vit dans la bande, la Lage et le bouton Josan */ import JosanKnopf from "../modules/smart/components/JosanKnopf.jsx"; import LageSchirm from "../modules/smart/components/Lage.jsx"; import KennzahlenSchirm from "../modules/kennzahlenSchirm/KennzahlenSchirm.jsx";   /* T45 (M3, 12.11) : Kennzahlen + Zuständigkeiten unter der Audit-Mappe, GF/Admin, derrière read_from["audit:kennzahlen_schirm"] AUS */ import { dispoHeute, dispoBestaetigung, dispoErledigen } from "../lib/smart/startTag.js"; const LageMitarbeiter=faul(()=>import("../modules/smart/components/LageMitarbeiter.jsx")); const KatalogSchirm=faul(()=>import("../modules/smart/components/KatalogSchirm.jsx")); import WoerterbuchSchirm from "../modules/smart/components/WoerterbuchSchirm.jsx"; import { geraeteSpeicher as smartSpeicher } from "../modules/smart/speicher.js";
 import { beifahrerFuer } from "../lib/smart/beifahrer.js";
 import { kastenAnker, beifahrerPlanQuelle } from "../lib/smart/beifahrerPlan.js";
 // 07.10.2026 · SMART v2, lot J partie 2 — les leçons de la semaine (Erfahrung)
@@ -5709,7 +5709,7 @@ function Dispo(props){
         {view==="qmcockpit"&&<div data-anker="qmcockpit.tor"><QmUebersicht welt={menueWelt} profil={drole} onGehZu={(v)=>go(v)} anfragen={bilanzLt.anfragen} antraege={props.antraege}/></div>}{/* SIM5 O1 23.10 — (9)+(12) : la coque LIT la file, l ecran du QM ne la lit pas. Mon premier jet appelait useLeitstand dans QmUebersicht.jsx : l ecran devenait consommateur de React Query et les bancs voisins qui le montent nu sont devenus rouges (« No QueryClient set »). La lecture reste donc ici, sur bilanzLt (l.4376) — deja garde par la vue « fuel », qui est l autorite du DROIT DE VOIR cette file, et le QM l a (mesure : master, chefin, teamleiter, kraftstoff, lohn, qm). Rien de neuf n est lu : c est la MEME file que la Bilanz (l.5755), donc la meme requete React Query. ET CE COMMENTAIRE A CASSE L APP UNE FOIS : pose en clair apres le } il etait un ENFANT JSX, et le nom de composant entre chevrons que j y avais ecrit a ete lu comme une balise ouvrante (« Expected corresponding JSX closing tag »). Un commentaire en position d enfant s ecrit entre accolades, et on n y met pas de chevrons. */}
         {/* 08.10.2026 · clause 396 (lot Q6) — l Audit-Mappe, son hôte. */}
         {view==="auditmappe"&&<div data-anker="auditmappe.tor"><AuditMappe drole={drole}
-          schreibRechte={(data.stammdaten&&data.stammdaten.schreibrechte)||null} onGehZu={(v)=>go(v)}/></div>}
+          schreibRechte={(data.stammdaten&&data.stammdaten.schreibrechte)||null} onGehZu={(v)=>go(v)}/><KennzahlenSchirm drole={drole} schreibrechte={(data.stammdaten&&data.stammdaten.schreibrechte)||null}/></div>}
         {/* n°105 : la Disposition se fait DIRECTEMENT dans l'app — créer une
             semaine est le chemin premier, l'Excel une simple option. */}
         {!data.weeks.length&&darfSchreiben("plan",drole,(data.stammdaten&&data.stammdaten.schreibrechte)||null)&&<div className="import-banner no-print">{/* 05-K3 : wer planen darf, sieht den Weg */}
```

