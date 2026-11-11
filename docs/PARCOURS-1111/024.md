# PARCOURS 024 — Einsatzleiter · Material et Mietmaterial

**État : TERMINÉ.** Je m'arrête après le rapport final (8 fautes, 8 bancs rouges, correction vérifiée verte dans un worktree jetable).
**Prochaine étape :** la fenêtre du domaine `material` applique le diff ci-dessous (lignes remplacées une pour une) et rejoue `npx vitest run src/__tests__/parcours-024-1111/ --maxWorkers=2` (doit passer 8/8) puis `src/modules/material/__tests__`.

**Doublons connus (cités, bancs non refaits par d'autres) :** P024-01..04 (virgule avalée dans les quantités Material) recoupent les gestes Material du Teamleiter **P014-1..4** et le retour de 5,5 Stk **P004** — même cause (`<input type="number">`), même correction (`ZahlFeld`) ; mes bancs couvrent en plus le Gesamtbestand du Lager (App.jsx) et le transfert.

Profil `p-rolle-einsatzleiter@bank.test`. Monde de banc local (`scripts/r33/boot-bank`, PGlite + toutes les migrations + RLS), build de prod, Chromium, réseau coupé hors 127.0.0.1. Bureau 1366×768 et téléphone 390×844. Rien sur staging ni sur la prod.

## Fautes

| id | gravité | écran et geste | obtenu → attendu | cause fichier:ligne | correction proposée | domaine | banc |
|---|---|---|---|---|---|---|---|
| P024-01 | MAJEUR | QR-Verfolgung › Baustelle › ↗ Ausgabe, Menge « 5,5 » (FA Normal, 5,5 m prévus) | **55 m** bookés au Mitarbeiter, « ✓ 1 Ausgabe gebucht » → 5,5 m | `src/modules/material/components/MaterialBaustellen.jsx:217` `<input type="number">` (de-DE : la virgule tombe) | `<ZahlFeld className="inp sm w-menge" min="0" max=…>` + import de `ZahlFeld` collé à la l. 24 | material | `material-komma.rouge.test.js` |
| P024-02 | MAJEUR | même écran › ↩ Rückgabe, « ok » = « 2,5 » | **25 m** rendus → 2,5 m | `MaterialBaustellen.jsx:327`, `:329`, `:334` (ok / defekt / fehlt) | idem, `ZahlFeld` | material | idem |
| P024-03 | MAJEUR | Lager & Bestand › ✎ Artikel, Gesamtbestand « 5,5 » | Bestand **55** → 5,5 (le prix voisin est déjà corrigé, AUD-D09-301) | `src/legacy/App.jsx:15849` et `:15851` (Gesamt/Mindest `type="number"`) | `<ZahlFeld className="inp" min="0" value=… onChange=…/>` (1 pour 1, App.jsx reste 22520) | material (App.jsx) | idem |
| P024-04 | MAJEUR | QR-Verfolgung › ⇄ Transferieren, Menge « 2,5 » | **25 m** transférés → 2,5 m | `src/modules/material/components/MaterialVerfolgung.jsx:245` ; jumeau Sammel-Rückgabe `:947` | `ZahlFeld` + import collé à la l. 12 | material | idem |
| P024-05 | MAJEUR | Lager › ✎ dans deux fenêtres : A enregistre Gesamtbestand 12, B (ouvert avant) change seulement Mindest → 4 | base : Bestand **10**, Mindest 4, « ✓ Artikel gespeichert » ; A affiche encore 12 → Bestand 12 (ou refus « inzwischen geändert ») | `src/modules/material/repository.js:805` `{ ...alt, ...felder }` réécrit TOUS les champs du formulaire, gelés à l'ouverture par `App.jsx:15898` | `App.jsx:15898` : `setInvForm({…, _basis:a})` ; `repository.js:805` : n'appliquer que les champs différents de `artikel._basis` (`geaendert`, voir diff) | material | `material-zwei-fenster.rouge.test.js` |
| P024-06 | MAJEUR | Lage & Verbrauch › Schicht du jour : FA Normal sorti 10, rendu 4, transféré 4 | « Noch draußen **6** », « 3 Scans / 2 Ereignisse » → 2 (la fiche article dit 2). Ce bilan alimente aussi Checkliste et Leistungsnachweis | `src/modules/material/bewegung.js:407-409` (`ereignisSchluessel`) : le retour et la jambe « départ » du transfert (2 ids) ont la même empreinte → fusionnés comme double scan | nommer le geste : `bewegungLesen` (l. 345) pose `vorgang` (`transfer:<transferId>` / `storno:<stornoVon>`), l'empreinte (l. 409) l'inclut. La règle « même empreinte = un événement » du banc `f1-die-recette-des-acht-sh2.test.js:190` reste intacte | material | `material-schicht-bilanz.rouge.test.js` |
| P024-07 | MAJEUR | même écran : Erdungsgarnitur sortie 2, « ✕ Ganze Position stornieren », puis sortie 1 | « Noch draußen **0** », état « Zurückgegeben » alors qu'un Mitarbeiter en a 1 → 1 | `bewegung.js:678` : la sortie `storniert` est écartée, mais son retour de compensation (`stornoVon`) est compté en « Zurück » → retirée deux fois | l. 345 : lire `stornoVon` ; l. 645 : `annulliert` = ids stornierte ; l. 678 : `if (b.storniert \|\| (b.stornoVon && annulliert.has(b.stornoVon)))` | material | idem |
| P024-08 | mineur | QR-Verfolgung › « ↩ Zurücknehmen / Details » (fiche article), touche Échap | la fiche reste ouverte, focus resté derrière → se ferme (comme ×, fond, et Bestaetigen.jsx:58 / DateiVorschau.jsx:80) | `src/modules/material/components/MaterialAktionSheet.jsx:207` aucun écouteur clavier | l. 9 `useEffect` dans l'import ; l. 32 effet `keydown` Escape → `onClose()` | material | `material-blatt-escape.rouge.test.js` |

### Correction vérifiée
Le diff ci-dessous, appliqué dans un worktree jetable (jamais sur ma branche) : mes 8 bancs passent **8/8 verts** ; `src/modules/material/__tests__` + les bancs qui lisent `bewegung.js` : **1512/1512 verts** ; `aud-d10-301-die-virgule-tombe-plus.test.js` vert. Aucune ligne ajoutée ni retirée (n+/n−) : App.jsx 3/3, bewegung.js 4/4, MaterialBaustellen 5/5, MaterialVerfolgung 3/3, repository 1/1, MaterialAktionSheet 2/2.
Hors jeu mais même défaut que P024-01 : `MaterialMaBereich.jsx:259` (« Angenommen », écran Mitarbeiter) et `BaustellenQr.jsx:145` (step=1, à juger par le domaine).

```diff
diff --git a/src/legacy/App.jsx b/src/legacy/App.jsx
index 6f0719686d..bfca594439 100644
--- a/src/legacy/App.jsx
+++ b/src/legacy/App.jsx
@@ -15849 +15849 @@ function MaterialView({data,week,updateWeek,wocheFertig=null,msgs,setMsgs,toast,
-            <input className="inp" type="number" min="0" step="1" value={invForm.bestand} onChange={e=>setInvForm({...invForm,bestand:e.target.value})}/></label>
+            <ZahlFeld className="inp" min="0" value={invForm.bestand} onChange={e=>setInvForm({...invForm,bestand:e.target.value})}/></label>
@@ -15851 +15851 @@ function MaterialView({data,week,updateWeek,wocheFertig=null,msgs,setMsgs,toast,
-            <input className="inp" type="number" min="0" step="1" value={invForm.mindest} onChange={e=>setInvForm({...invForm,mindest:e.target.value})}/></label>
+            <ZahlFeld className="inp" min="0" value={invForm.mindest} onChange={e=>setInvForm({...invForm,mindest:e.target.value})}/></label>
@@ -15898 +15898 @@ function MaterialView({data,week,updateWeek,wocheFertig=null,msgs,setMsgs,toast,
-          <td className="no-print">{kannMaterial&&<><button className="linkbtn" onClick={()=>setInvForm({...a,bestand:a.bestand,mindest:a.mindest??"",preis:a.preis})}>✎</button> <button className="linkbtn" data-anker="material-artikel-supprimer" data-id={a.id} onClick={()=>invLoeschen(a)}>🗑</button></>}</td>
+          <td className="no-print">{kannMaterial&&<><button className="linkbtn" onClick={()=>setInvForm({...a,bestand:a.bestand,mindest:a.mindest??"",preis:a.preis,_basis:a})}>✎</button> <button className="linkbtn" data-anker="material-artikel-supprimer" data-id={a.id} onClick={()=>invLoeschen(a)}>🗑</button></>}</td>
diff --git a/src/modules/material/bewegung.js b/src/modules/material/bewegung.js
index eda6b2238a..669c56ee2e 100644
--- a/src/modules/material/bewegung.js
+++ b/src/modules/material/bewegung.js
@@ -345 +345 @@ export function bewegungLesen(roh) {
-    storniert: roh.storniert === true,
+    storniert: roh.storniert === true, stornoVon: txt(roh.stornoVon) || null, vorgang: txt(roh.transferId) ? "transfer:" + txt(roh.transferId) : (txt(roh.stornoVon) ? "storno:" + txt(roh.stornoVon) : null),   // P024-06/07 : la jambe d'un transfert et le retour d'un storno se nomment
@@ -409 +409 @@ export function ereignisSchluessel(b) {
-    norm(b.einheit), norm(b.akteur), b.storniert ? "s" : ""].join("|");
+    norm(b.einheit), norm(b.akteur), b.storniert ? "s" : "", b.vorgang || ""].join("|");   // P024-06 : un retour et la jambe d'un transfert ne sont pas deux scans du même geste
@@ -645 +645 @@ export function schichtBilanz({ bedarf = [], bewegungen = [], schicht = null,
-  const { bewegungen: eindeutig, zusammengefasst } = bewegungenEntdoppeln(bewegungen);
+  const { bewegungen: eindeutig, zusammengefasst } = bewegungenEntdoppeln(bewegungen); const annulliert = new Set(eindeutig.filter((b) => b.storniert && b.id).map((b) => b.id));
@@ -678 +678 @@ export function schichtBilanz({ bedarf = [], bewegungen = [], schicht = null,
-    if (b.storniert) {
+    if (b.storniert || (b.stornoVon && annulliert.has(b.stornoVon))) {   // P024-07 : la sortie annulée ET son retour de compensation ne comptent pas
diff --git a/src/modules/material/components/MaterialAktionSheet.jsx b/src/modules/material/components/MaterialAktionSheet.jsx
index 9f28531021..cb9382b295 100644
--- a/src/modules/material/components/MaterialAktionSheet.jsx
+++ b/src/modules/material/components/MaterialAktionSheet.jsx
@@ -9 +9 @@
-import { useMemo, useRef, useState } from "react";
+import { useEffect, useMemo, useRef, useState } from "react";
@@ -32 +32 @@ export default function MaterialAktionSheet({ artikel, bewegungen, baustellen =
-  const [busy, setBusy] = useState(false); const fondGeste = useRef(false);   // ABW-FUHRPARK-02, meme famille : les DEUX bouts du geste, l.199
+  const [busy, setBusy] = useState(false); const fondGeste = useRef(false); useEffect(() => { const taste = (e) => { if (e.key === "Escape" && !e.defaultPrevented && onClose) onClose(); }; window.addEventListener("keydown", taste); return () => window.removeEventListener("keydown", taste); }, [onClose]);   /* P024-08 : Échap ferme la fiche, comme × et le fond */   // ABW-FUHRPARK-02, meme famille : les DEUX bouts du geste, l.199
diff --git a/src/modules/material/components/MaterialBaustellen.jsx b/src/modules/material/components/MaterialBaustellen.jsx
index f863c61d71..d0bdbbf672 100644
--- a/src/modules/material/components/MaterialBaustellen.jsx
+++ b/src/modules/material/components/MaterialBaustellen.jsx
@@ -24 +24 @@ import { useEffect, useMemo, useRef, useState } from "react"; import { secIkone
-import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
+import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import ZahlFeld from "../../../components/ZahlFeld.jsx";
@@ -217 +217 @@ export default function MaterialBaustellen({ mat, inventar = [], bewegungen = []
-                  {z.imBestand && <input className="inp sm w-menge" type="number" min="0" max={z.imLager} value={aw[z.artikelId] ?? (z.vorschlag || "")}
+                  {z.imBestand && <ZahlFeld className="inp sm w-menge" min="0" max={z.imLager} value={aw[z.artikelId] ?? (z.vorschlag || "")}
@@ -327 +327 @@ export default function MaterialBaustellen({ mat, inventar = [], bewegungen = []
-                                <td className="r" data-l={tt("ok")}><input className="inp sm w-menge" type="number" min="0" max={p.frei}
+                                <td className="r" data-l={tt("ok")}><ZahlFeld className="inp sm w-menge" min="0" max={p.frei}
@@ -329 +329 @@ export default function MaterialBaustellen({ mat, inventar = [], bewegungen = []
-                                <td className="r" data-l={tt("defekt")}><input className="inp sm w-menge" type="number" min="0" max={p.frei}
+                                <td className="r" data-l={tt("defekt")}><ZahlFeld className="inp sm w-menge" min="0" max={p.frei}
@@ -334 +334 @@ export default function MaterialBaustellen({ mat, inventar = [], bewegungen = []
-                                <td className="r" data-l={tt("fehlt")}><input className="inp sm w-menge" type="number" min="0" max={p.frei}
+                                <td className="r" data-l={tt("fehlt")}><ZahlFeld className="inp sm w-menge" min="0" max={p.frei}
diff --git a/src/modules/material/components/MaterialVerfolgung.jsx b/src/modules/material/components/MaterialVerfolgung.jsx
index bb57759535..4f2b792a2b 100644
--- a/src/modules/material/components/MaterialVerfolgung.jsx
+++ b/src/modules/material/components/MaterialVerfolgung.jsx
@@ -12 +12 @@ import { useEffect, useMemo, useRef, useState } from "react"; import ModulKopf f
-import JosanWahl from "../../gemeinsam/JosanWahl.jsx";
+import JosanWahl from "../../gemeinsam/JosanWahl.jsx"; import ZahlFeld from "../../../components/ZahlFeld.jsx";
@@ -245 +245 @@ export default function MaterialVerfolgung({ mat, weeks = [], mitarbeiter = [],
-          <input className="inp w-menge" type="number" min="1" max={transfer.max}
+          <ZahlFeld className="inp w-menge" min="1" max={transfer.max}
@@ -947 +947 @@ export default function MaterialVerfolgung({ mat, weeks = [], mitarbeiter = [],
-                          <input className="inp sm w-menge" type="number" min="1" max={z.gesamt}
+                          <ZahlFeld className="inp sm w-menge" min="1" max={z.gesamt}
diff --git a/src/modules/material/repository.js b/src/modules/material/repository.js
index cb0cb04a65..3638b479ad 100644
--- a/src/modules/material/repository.js
+++ b/src/modules/material/repository.js
@@ -805 +805 @@ const kv = {
-    const neu = alt ? { ...alt, ...felder } : { id: artikelIdMitEindeutigemCode(artikel, S.inventar, !!(_o.altbestand || _a.altbestand)), ...felder, clientRequestId, createdAt: new Date().toISOString() };   // r35 M1 : le code de l'étiquette est unique (fin du fichier)
+    const geaendert = alt && artikel._basis ? Object.fromEntries(Object.entries(felder).filter(([f, v]) => String(v ?? "") !== String(artikel._basis[f] ?? ""))) : felder; const neu = alt ? { ...alt, ...geaendert } : { id: artikelIdMitEindeutigemCode(artikel, S.inventar, !!(_o.altbestand || _a.altbestand)), ...felder, clientRequestId, createdAt: new Date().toISOString() };   // r35 M1 : le code de l'étiquette est unique (fin du fichier)
```

## Gestes joués sans faute
Bureau : ouvrir Material (5 onglets) ; + Material dans la semaine, datalist, statut manuel ; Ausgabe sans Empfänger → « Empfänger ist Pflicht » ; Menge 0 / 99 / −1 → refus motivé ; double clic sur Ausgeben → une seule sortie ; storno « Ganze Position » (motif + mot STORNIEREN) ; fiche article (QR, 70 Lager / 30 draußen, cohérent) ; Lager ✎ / Speichern, Lagerwert ; avertissement M-MAGNET (connu, voulu, `logic.js:762`) ; hors ligne pendant une Ausgabe → « Kein Netz … später gesendet », bouton gelé, envoi unique au retour du réseau ; rechargement au milieu d'une saisie du plan → saisie conservée ; Mietmaterial : erfassen (emoji, 2,5, 120,50 €), retour prévu avant le début → bouton grisé + motif visible, Rückgabedatum futur / avant début → refus motivé, Rückgabe bestätigen (dialogue) → « Zurückgegeben », Endkosten justes.
Téléphone 390×844 : menu, Material, onglets défilants sans débordement de page, formulaire Ausgabe en cartes.

## Ce qui n'est pas une faute (vérifié)
- Rechargement → retour à l'accueil (`/lage`) : décision du propriétaire, `src/lib/startAnsicht.js`.
- « KW 45 · Mo 08.11.26 » : artefact du monde de banc — `scripts/r33/boot-bank/welt.mjs:103` ajoute 7×86 400 000 ms à travers le changement d'heure du 25.10, `monday` tombe un dimanche 23:00. À corriger dans le banc (pas dans l'app) : construire chaque lundi par `new Date(2026, 8, 7 + 7*i)`.
- Statut manuel « auf Baustelle » dans le plan sans mouvement : surcharge manuelle voulue (`logic.js` n°257).

## Pas joué
Retours soumis par un Mitarbeiter puis décidés par l'Einsatzleiter (accepter / refuser) — il faut le compte mitarbeiter en parallèle, non fait faute de temps ; scan QR à la caméra ; minuit / fin de mois sur Mietmaterial (horloge simulée seulement fixée au 11.11) ; le compteur « Disposition » qui monte (3→9) pendant les écritures Material, non analysé.

## Notes
- Les bancs tournent en vrai navigateur (`welt-bank.js` : build de prod dans un dossier temporaire, PGlite, horloge du navigateur partant du 11.11.2026 09:30) : ~45–90 s par fichier.
- Le commit `ac101f2d82` porte par erreur l'URL de ma propre session dans son pied ; non réécrit (pas de force-push).

## Recommandations (aucune décision laissée ouverte — la voie la plus prudente)
- P024-05 : appliquer la fusion « n'écrire que ce que ce formulaire a changé » (diff ci-dessus) ; aucune donnée d'autrui n'est plus écrasée, rien n'est refusé à l'utilisateur. Si le domaine préfère un refus (« inzwischen geändert, bitte neu öffnen »), le banc l'accepte aussi.
- P024-06 : corriger seulement ce qui est prouvé (transfert et storno se nomment dans l'empreinte) ; la règle d'empreinte du propriétaire (`f1-die-recette-des-acht-sh2.test.js:190`) reste inchangée.
- Rechargement → accueil : inchangé (décision du propriétaire) ; « Link kopieren » inchangé.
