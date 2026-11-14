# GfCockpit.jsx — lignes du couloir C2a remises à C1a (M5 …sslz). Source seulement, rien n'est posé.
Prod @86cba9abef ; candidat gel 39 @e80fdb44ef : les deux commits conflictent sur ce fichier.

## e897795485 (feat(statistik, cockpit): Rest K1-QUARTAL — Periodenwahl im GF-Cockpit, 27-5/2)
```diff
diff --git a/src/modules/koordination/components/GfCockpit.jsx b/src/modules/koordination/components/GfCockpit.jsx
index 8ff7124035..b47988ab5a 100644
--- a/src/modules/koordination/components/GfCockpit.jsx
+++ b/src/modules/koordination/components/GfCockpit.jsx
@@ -10,7 +10,7 @@
 //                  Mitarbeiter-Dashboard, Aufgabe zuweisen)
 //    · berichte  — Berichte, die die Abteilungen hochmelden
 // ============================================================
-import { useLayoutEffect, useMemo, useRef, useState } from "react";
+import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
 import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
 import { scrollMerken, scrollSetzen, scrollWiederherstellen } from "../../../lib/scrollRueckkehr.js";
 import { useQuery } from "@tanstack/react-query";
@@ -19,7 +19,7 @@ import { useQuery } from "@tanstack/react-query";
 // règle que personne n'alimente dirait « nicht gemessen » pour toujours, et ce
 // serait le défaut qu'elle vient de fermer, une marche plus haut.
 import { nichtkonformitaetenRepository, NK_QK, nkOffeneSchritte } from "../../../lib/audit/nichtkonformitaeten.js";
-import { tt, activeLocale } from "../../../i18n.js"; import { berlinZeit } from "../../../lib/dates.js";
+import { tt, activeLocale } from "../../../i18n.js"; import { berlinZeit } from "../../../lib/dates.js"; import { archivAbrufen } from "../../../lib/archivAbruf.js"; import { periodeLabel, periodenKey, periodenTitel, periodeSchritt } from "../../statistik/logic.js";   // K4 · Audit 27-5 : l'année du cockpit ne se compte pas sans l'archive
 import { euro, clean } from "../../../lib/format.js";
 import { frage } from "../../../lib/frage.js";
 import { DROLE_LABEL } from "../../../lib/roles.js";
@@ -171,7 +171,7 @@ export function KraftstoffModusPastille({ fuelModus, wochen = null }) {
 }
 
 // ---------- Agrégation entreprise (source unique : buildGeld) ----------
-function useGfZahlen({ data, fin, fuelwk, week, lnState, waState, mitarbeiter, qualis = null, rechnreg = undefined, ist = undefined }) {
+function useGfZahlen({ data, fin, fuelwk, week, lnState, waState, mitarbeiter, qualis = null, rechnreg = undefined, ist = undefined, periode = "jahr", anker = null }) {
   const fp = useFuhrpark();
   const vw = useVerwaltung();
   const mat = useMaterial();
@@ -203,7 +203,7 @@ function useGfZahlen({ data, fin, fuelwk, week, lnState, waState, mitarbeiter, q
     let geldFehler = false, jahr = null;
     try {
       if (data && data.weeks && data.weeks.length) {
-        jahr = firmenErgebnis({ data, fin, fuelwk, rechnreg, ist, st, quellen: fkQ.data, lohnAgregate: lkQ.data, periode: "jahr", anker: new Date() }); const G = jahr.geld; const S = jahr.res.summe;   // 26.10.2026 · DÉCISION DE WILFRID : l'ANNÉE EN COURS, par la fonction de la Statistik « Jahr » (firmenkosten.js)
+        jahr = firmenErgebnis({ data, fin, fuelwk, rechnreg, ist, st, quellen: fkQ.data, lohnAgregate: lkQ.data, periode, anker: anker || new Date() }); const G = jahr.geld; const S = jahr.res.summe;   // 26.10.2026 · DÉCISION DE WILFRID : l'ANNÉE EN COURS (30.10 · K4 Audit 27 : par défaut ; Monat / Quartal / Jahr au choix du cockpit), par la fonction de la Statistik « Jahr » (firmenkosten.js)
         erloese = +S.erloes || 0;
         lohn = +S.lohn || 0;   // les chantiers + les seaux de paie « ohne Baustelle » (plancher 8 h, absences payées, Büro)
         kraftstoff = +S.kraftstoff || 0;   // payé, sinon estimation (echterKraftstoff)
@@ -354,7 +354,7 @@ function useGfZahlen({ data, fin, fuelwk, week, lnState, waState, mitarbeiter, q
       },
     };
     // eslint-disable-next-line react-hooks/exhaustive-deps
-  }, [data, fin, fuelwk, rechnreg, ist, st.alleKosten, st.zuordnungen, st.einstellungen, st.echterKraftstoff, fkQ.data, lkQ.data, week, lnState, waState, mitarbeiter, dokVeille, fp.kfzKosten, fp.fahrzeuge,
+  }, [data, fin, fuelwk, rechnreg, ist, periode, anker, st.alleKosten, st.zuordnungen, st.einstellungen, st.echterKraftstoff, fkQ.data, lkQ.data, week, lnState, waState, mitarbeiter, dokVeille, fp.kfzKosten, fp.fahrzeuge,
       vw.kostenPositionen, vw.maDokumente, vw.dokumentTypen, vw.maFunktionen, lt.anfragen, ub.badge, ub.laedt, mat.inventar, mat.bewegungen, mat.rueckgaben,
       qualis]);
 }
@@ -431,7 +431,7 @@ export function ZahlenCockpit({ zahlen, mitarbeiter, noten, ko, akteur, benutzer
   // MANQUER : un banc qui rend ce cockpit pour mesurer autre chose n'a pas à
   // fabriquer un monde. Absent, la file n'est pas « vide », elle est NON LUE,
   // et le digest l'écrit au lieu d'annoncer le calme plat.
-  welt = null, istErreichbar = () => true }) {
+  welt = null, istErreichbar = () => true, periode = null, onPeriode = null }) {   // K4 · Audit 27 : la période choisie (`{ periode, anker }`) et son setter ; absents = l'année en cours, comme avant
   const k = zahlen.kennzahlen;
   // ------------------------------------------------------------
   //  BUGS-947 S140-6 (suite) — ET L'ECRAN LE DIT. Le drapeau
@@ -507,14 +507,14 @@ export function ZahlenCockpit({ zahlen, mitarbeiter, noten, ko, akteur, benutzer
       <section className="sec" data-anker="gf.gesamtlage">
         <div className="sec-h"><span className="sec-n">💼</span>
           <span className="sec-t">{tt("ZAHLEN-COCKPIT — GESAMTLAGE")}</span>
-          <span className="grow" />
+          <span className="grow" />{onPeriode && periode && (() => { const p = periode.periode; const titel = (a) => periodenTitel(periodenKey(a, p), p); const zurueck = periodeSchritt(periode.anker, p, -1), vor = periodeSchritt(periode.anker, p, 1); return (<span className="seg gf-periode" data-anker="koordination.gf.periode">{["monat", "quartal", "jahr"].map((x) => <button key={x} type="button" className={p === x ? "on" : ""} aria-pressed={p === x} onClick={() => onPeriode({ periode: x, anker: periode.anker })}>{tt(periodeLabel(x))}</button>)}<button type="button" title={titel(zurueck)} aria-label={titel(zurueck)} onClick={() => onPeriode({ periode: p, anker: zurueck })}>‹</button><b className="tnum">{titel(periode.anker)}</b><button type="button" title={titel(vor)} aria-label={titel(vor)} onClick={() => onPeriode({ periode: p, anker: vor })}>›</button></span>); })()}
           {/* Une marge calculee sur des zeros non mesures est un chiffre faux :
               la pastille se tait au lieu d'annoncer 0 %. */}
           {!lohnStumm && k.marge != null && <span className={"kf-chip " + (k.gewinn >= 0 ? "gruen" : "rot")}>{tt("Marge")} {String(k.marge).replace(".", ",")}%</span>}{!lohnStumm && zahlen.ohneSatz > 0 && <span className="kf-chip orange" data-anker="koordination.gf.ohne-lohnsatz" title={tt("Ihre Stunden zählen mit 0 € — Kosten zu niedrig, Gewinn und Marge zu hoch.")}>{zahlen.ohneSatz} {tt("MA ohne Lohnsatz")}</span>}
           {lohnStumm && <span className="kf-chip" data-anker="koordination.gf.geld-nicht-gemessen">{tt(geldStumm ? "nicht gemessen" : "Lohn nicht gemessen")}</span>}
         </div>
         <div className="sec-b">
-          <div className="hint">{tt("Alle Abteilungen auf einen Blick. Geld: laufendes Jahr, dieselbe Rechnung wie die Statistik (Jahr) — Gewinn = Erlöse − alle Kosten.")}</div>
+          <div className="hint">{periode && !(periode.periode === "jahr" && periodenKey(periode.anker, "jahr") === periodenKey(new Date(), "jahr")) ? `${tt("Alle Abteilungen auf einen Blick.")} ${tt("Geld")}: ${periodenTitel(periodenKey(periode.anker, periode.periode), periode.periode)} — ${tt("dieselbe Rechnung wie die Statistik")} (${tt(periodeLabel(periode.periode))}). ${tt("Gewinn = Erlöse − alle Kosten.")}` : tt("Alle Abteilungen auf einen Blick. Geld: laufendes Jahr, dieselbe Rechnung wie die Statistik (Jahr) — Gewinn = Erlöse − alle Kosten.")}</div>
           {/* 05.09.2026 — LES MONTANTS S'ALIGNENT (tabular-nums, langue de
               design §5.3) : deux euros l'un sous l'autre se comparent à l'œil.
               `var(--gruen,#2F6B33)` / `var(--rot,#b3261e)` : deux variables
@@ -1123,7 +1123,7 @@ export default function GfCockpit({ view, toast, akteur = "chefin", benutzerVorn
   // boîte à la porte, pas seulement au menu (App.jsx passe le profil sous le
   // nom `akteur`). Un profil sans le droit n'y reçoit que ses propres rapports.
   const ko = useKoordination({ drole: akteur, akteur });
-  const zahlen = useGfZahlen({ data, fin, fuelwk, week, lnState, waState, mitarbeiter: mitarbeiter || [], qualis, rechnreg, ist });
+  const [gfPeriode, setGfPeriode] = useState(() => ({ periode: "jahr", anker: new Date() })); useEffect(() => { archivAbrufen(); }, []); const zahlen = useGfZahlen({ data, fin, fuelwk, week, lnState, waState, mitarbeiter: mitarbeiter || [], qualis, rechnreg, ist, periode: gfPeriode.periode, anker: gfPeriode.anker });   // K4 · Audit 27 : la période du cockpit ; 27-5 l'archive se lit à l'ouverture (sinon jusqu'à 20 s d'année trop courte)
   // ============================================================
   //  29.09.2026 · D4 — LES TÂCHES ENTRENT DANS LE MONDE ICI, ET PAS AVANT.
   //
@@ -1232,6 +1232,6 @@ export default function GfCockpit({ view, toast, akteur = "chefin", benutzerVorn
       onFadenEroeffnen={ko.fadenEroeffnen} onDossier={onDossier}
       toast={toast} />;
     case "gfcockpit":
-    default:         return <ZahlenCockpit zahlen={zahlen} mitarbeiter={mitarbeiter || []} noten={(data && data.stammdaten && data.stammdaten.noten) || {}} ko={ko} akteur={akteur} benutzerVorname={benutzerVorname} toast={toast} oeffne={goto} welt={welt} istErreichbar={istErreichbar} />;
+    default:         return <ZahlenCockpit zahlen={zahlen} mitarbeiter={mitarbeiter || []} noten={(data && data.stammdaten && data.stammdaten.noten) || {}} ko={ko} akteur={akteur} benutzerVorname={benutzerVorname} toast={toast} oeffne={goto} welt={welt} istErreichbar={istErreichbar} periode={gfPeriode} onPeriode={setGfPeriode} />;
   }
 }
```

## d59681812b (fix(statistik, projekte): K4-Lücken G15/G16/G22/G23/G26 (Lohn unbekannt, Quarta)
```diff
diff --git a/src/modules/koordination/components/GfCockpit.jsx b/src/modules/koordination/components/GfCockpit.jsx
index 01a6a30df9..8ff7124035 100644
--- a/src/modules/koordination/components/GfCockpit.jsx
+++ b/src/modules/koordination/components/GfCockpit.jsx
@@ -19,7 +19,7 @@ import { useQuery } from "@tanstack/react-query";
 // règle que personne n'alimente dirait « nicht gemessen » pour toujours, et ce
 // serait le défaut qu'elle vient de fermer, une marche plus haut.
 import { nichtkonformitaetenRepository, NK_QK, nkOffeneSchritte } from "../../../lib/audit/nichtkonformitaeten.js";
-import { tt, activeLocale } from "../../../i18n.js";
+import { tt, activeLocale } from "../../../i18n.js"; import { berlinZeit } from "../../../lib/dates.js";
 import { euro, clean } from "../../../lib/format.js";
 import { frage } from "../../../lib/frage.js";
 import { DROLE_LABEL } from "../../../lib/roles.js";
@@ -302,7 +302,7 @@ function useGfZahlen({ data, fin, fuelwk, week, lnState, waState, mitarbeiter, q
       lohn: { summe: lohn, mitarbeiter: (mitarbeiter || []).length, stunden: [...stundenJeName.values()].reduce((s, m) => s + m, 0) / 60 },
       ln: { offen: lnBil.ohneLn, gesamt: lnBil.gesamt, abgelehnt: lnBil.abgelehnt },
       material: { positionen: matK.positionen, radar: matK.radar, nachbestellen: matK.nachbestellen },
-      statistiker: { gewinn: kennzahlen.gewinn, plus, minus, ohneErloes },
+      statistiker: { gewinn: jahr && jahr.lohnFehlt ? null : kennzahlen.gewinn, plus, minus, ohneErloes },   // K4-Lücke G15 : sans Lohn, pas de Gewinn
     });
 
     // ============================================================
@@ -344,7 +344,7 @@ function useGfZahlen({ data, fin, fuelwk, week, lnState, waState, mitarbeiter, q
     });
 
     return {
-      kennzahlen, kacheln, stundenJeName, fuelModus, welt, geldFehler, lohnFehlt: !!(jahr && jahr.lohnFehlt),
+      kennzahlen, kacheln, stundenJeName, fuelModus, welt, geldFehler, lohnFehlt: !!(jahr && jahr.lohnFehlt), ohneSatz: (jahr && jahr.ohneSatz) || 0, lohnStand: jahr && jahr.ausAgregat ? jahr.agregatTs || null : null,
       digest: {
         unbestaetigt: ub.badge || 0, belegeFehlen, dokAb: dokAb.length,
         // n°334 : un seul nom pour ce fait, dans les DEUX cockpits — c'est
@@ -445,7 +445,7 @@ export function ZahlenCockpit({ zahlen, mitarbeiter, noten, ko, akteur, benutzer
   //  c'est qu'elles ne chiffrent plus ce qui n'a pas ete lu.
   // ------------------------------------------------------------
   const geldStumm = !!zahlen.geldFehler;
-  const geld = (wert) => (geldStumm ? tt("nicht gemessen") : euro(wert));
+  const geld = (wert) => (geldStumm ? tt("nicht gemessen") : euro(wert)); const lohnStumm = geldStumm || !!zahlen.lohnFehlt; const geldMitLohn = (wert) => (lohnStumm ? tt("nicht gemessen") : euro(wert));   // K4-Lücke G15 (Audit 27 #2) : Kosten, Gewinn, Marge sans Lohn ne sont pas mesurés
   // Audit 23.07 : la Note vit dans stammdaten.noten (id → note) — le champ
   // m.note n'existe pas sur les Mitarbeiter, la colonne restait toujours vide.
   const dash = useMemo(() => mitarbeiterDashboard({
@@ -510,8 +510,8 @@ export function ZahlenCockpit({ zahlen, mitarbeiter, noten, ko, akteur, benutzer
           <span className="grow" />
           {/* Une marge calculee sur des zeros non mesures est un chiffre faux :
               la pastille se tait au lieu d'annoncer 0 %. */}
-          {!geldStumm && k.marge != null && <span className={"kf-chip " + (k.gewinn >= 0 ? "gruen" : "rot")}>{tt("Marge")} {String(k.marge).replace(".", ",")}%</span>}
-          {geldStumm && <span className="kf-chip" data-anker="koordination.gf.geld-nicht-gemessen">{tt("nicht gemessen")}</span>}
+          {!lohnStumm && k.marge != null && <span className={"kf-chip " + (k.gewinn >= 0 ? "gruen" : "rot")}>{tt("Marge")} {String(k.marge).replace(".", ",")}%</span>}{!lohnStumm && zahlen.ohneSatz > 0 && <span className="kf-chip orange" data-anker="koordination.gf.ohne-lohnsatz" title={tt("Ihre Stunden zählen mit 0 € — Kosten zu niedrig, Gewinn und Marge zu hoch.")}>{zahlen.ohneSatz} {tt("MA ohne Lohnsatz")}</span>}
+          {lohnStumm && <span className="kf-chip" data-anker="koordination.gf.geld-nicht-gemessen">{tt(geldStumm ? "nicht gemessen" : "Lohn nicht gemessen")}</span>}
         </div>
         <div className="sec-b">
           <div className="hint">{tt("Alle Abteilungen auf einen Blick. Geld: laufendes Jahr, dieselbe Rechnung wie die Statistik (Jahr) — Gewinn = Erlöse − alle Kosten.")}</div>
@@ -523,16 +523,16 @@ export function ZahlenCockpit({ zahlen, mitarbeiter, noten, ko, akteur, benutzer
               et C.red, et elles ont leur pendant sombre. */}
           <div className="kf-lt-betraege koo-betraege">
             <div className="kf-lt-b frei"><span className="lbl">{tt("Erlöse")}</span><b>{geld(k.erloese)}</b></div>
-            <div className="kf-lt-b"><span className="lbl">{tt("Kosten gesamt")}</span><b>{geld(k.kostenGesamt)}</b></div>
+            <div className="kf-lt-b"><span className="lbl">{tt("Kosten gesamt")}</span><b>{geldMitLohn(k.kostenGesamt)}</b></div>
             <div className="kf-lt-b"><span className="lbl">{tt("Gewinn")}</span>
-              <b className={"koo-zahl" + (geldStumm ? "" : (k.gewinn >= 0 ? " pos" : " neg"))}>{geld(k.gewinn)}</b></div>
+              <b className={"koo-zahl" + (lohnStumm ? "" : (k.gewinn >= 0 ? " pos" : " neg"))}>{geldMitLohn(k.gewinn)}</b></div>
           </div>
           {k.posten.length > 0 && (
             <div className="kf-lt-betraege koo-betraege">
               {/* 03.09.2026 · K-1677 — la pastille est COLLÉE au poste
                   Kraftstoff, le seul des quatre qui soit une estimation
                   répartie dans le temps par une règle qu'on peut nommer. */}
-              {k.posten.map((p) => <div key={p.key} className="kf-lt-b"><span className="lbl">{tt(p.label)}</span><b>{p.key === "lohn" && zahlen.lohnFehlt ? tt("nicht gemessen") : geld(p.betrag)}</b>
+              {k.posten.map((p) => <div key={p.key} className="kf-lt-b"><span className="lbl">{tt(p.label)}</span><b>{p.key === "lohn" && zahlen.lohnFehlt ? tt("nicht gemessen") : geld(p.betrag)}</b>{p.key === "lohn" && zahlen.lohnStand && <span className="fns" data-anker="koordination.gf.lohn-stand">{tt("abgelegt")} {berlinZeit(zahlen.lohnStand)}</span>}
                 {p.key === "kraftstoff" && <KraftstoffModusPastille fuelModus={zahlen.fuelModus} />}</div>)}
             </div>
           )}
```
