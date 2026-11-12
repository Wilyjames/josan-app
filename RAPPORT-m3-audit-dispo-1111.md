# RAPPORT — M3.audit-dispo · audit CSS complet du profil Dispo (Einsatzleitung)

Poste : `M3.audit-dispo` · chef : `M3.chef-css` · branche `m3/audit-dispo-1111`, neuve depuis `origin/coord/train-ecrans-5` @8ccb1e3112.
**Mesure seule : aucune source de l'app n'est touchée.** Commits : seulement `docs/audit-css-1111/dispo.json`, `docs/audit-css-1111/dispo-RESUME.md` et ce rapport.

## POINT D'ARRÊT (12.11, 06:35Z)

**EN ATTENTE DU FEU VERT NAVIGATEUR** (garde `A.chef-lib` + feu vert `M3`, ordre A …bg3j relayé par `M3.chef-css`).
Plus aucun navigateur, aucun vite, aucun vitest, aucun Playwright ne tourne sur cette machine : vérifié deux fois à 06:29:58Z par
`ps -eo pid,args | grep -E "vitest|chrom|vite|playwright" | grep -v grep` → **aucune ligne**, et aucun processus `node` résiduel.

Ce qui est prêt et n'attend que le feu vert :
1. base d'audit montée (worktree local `@a9909c2fb9` + `PATCH-App.jsx-has-invalidation.diff` appliqué dans l'arbre) ;
2. sonde partagée reprise `@71a27ead9a` (avec l'abri commun) **et corrigée** (identité stable des onglets, § « Correction de sonde ») ;
3. pilote de modales écrit et vérifié syntaxiquement (§ « Pilote de modales ») ;
4. liste des écrans, des onglets et des modales candidates établie **depuis le code** (§ « Inventaire »).

Prochain pas dès le feu vert, dans l'ordre :
`sonde (35 écrans × 10 largeurs × 2 thèmes + onglets, .jsonl NEUF)` → `pilote --mode decouvrir` → `pilote --mode mesurer` →
`audit-json.mjs dispo docs/audit-css-1111/dispo.json` → masquage → vérification à l'œil des 10 défauts les plus répandus → RÉSUMÉ → RENDU.

Le `.jsonl` des essais arrêtés reste dans le scratchpad mais **ne sera pas réutilisé** : il mélange des noms d'onglets d'avant et d'après la
correction de sonde, et son premier essai a tourné sans clés bidon. La campagne repart d'un `.jsonl` neuf. Rien n'est perdu : la sonde
complète prend quelques minutes.

## Règles navigateur appliquées (ordre A …bg3j / règle M3 …1k45)

Cette machine porte les **vraies** clés Supabase dans son environnement — noms seuls, jamais les valeurs :
`VITE_SUPABASE_URL_PRODUKTION`, `VITE_SUPABASE_URL_STAGING`, `VITE_SUPABASE_KEY_PRODUKTION`, `VITE_SUPABASE_KEY_STAGING`,
`SUPABASE_ACCESS_TOKEN`. Ni `VITE_SUPABASE_URL`, ni `VITE_SUPABASE_KEY`, ni `VITE_SUPABASE_ANON_KEY` n'y sont posées : `src/supabase.js`
retombe donc sur l'adresse de prod cuite si on ne force rien. vite lit cet environnement.

0. **Abri commun** (ordre du chef, 06:29Z) : tous les instruments navigateur de `scripts/m3-css` passent désormais par
   `abri.mjs` (`origin/m3/css-balayage-1111` @71a27ead9a) — `pruefe(server)` après `listen()`, `abriter(ctx, fremd)`
   **avant** `newPage`. Mon pilote de modales l'importe (il ne recopie plus les gardes), et ma sonde est celle de
   @71a27ead9a **plus** la correction des onglets. `foto.mjs` durci repris aussi.
1. **Sonde** : reprise `@444a8ce680`, puis `@71a27ead9a`. Elle force les 7 variables Supabase à `http://127.0.0.1:9` / `bidon` AVANT `createServer`,
   retire `SUPABASE_ACCESS_TOKEN`, et s'arrête (code 3) si vite a lu une vraie adresse. Première ligne attendue :
   « clés bidon vérifiées » ; dernière ligne attendue : « requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0) ».
2. **Tout autre processus** (pilote de modales, `foto.mjs`, vitest, build) se lance sous :
   `env -u SUPABASE_ACCESS_TOKEN VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9 VITE_SUPABASE_URL_STAGING=http://127.0.0.1:9 VITE_SUPABASE_URL=http://127.0.0.1:9 VITE_SUPABASE_KEY_PRODUKTION=bidon VITE_SUPABASE_KEY_STAGING=bidon VITE_SUPABASE_KEY=bidon VITE_SUPABASE_ANON_KEY=bidon <commande>`.
   Dans Playwright : `page.route` qui `abort` tout ce qui n'est pas `127.0.0.1`/`localhost`/`data:`/`blob:`, **et** `ctx.routeWebSocket`
   qui ferme tout WebSocket hors `127.0.0.1`/`localhost`, posé **avant** `newPage`. Le pilote de modales fait les deux et pose
   lui aussi les clés bidon avec la même vérification d'arrêt.
3. **Jamais de `dist/` servi** (`vite preview` interdit), **jamais** un domaine de prod ou de staging. Local seulement.

## Journal des lancements (tous arrêtés)

| # | début → fin (UTC) | durée | sonde | clés bidon | fin |
|---|---|---|---|---|---|
| 1 | 06:22:50 → 06:23:52 | 62 s | `@65da4a581d` | **non** | arrêt sur ordre (règle M3 …1k45) |
| 2 | 06:24:52 → 06:29:18 | 266 s | `@444a8ce680` | oui, vérifiées | arrêt par moi, pour corriger la sonde |
| 3 | 06:29:24 → 06:29:53 | 29 s | corrigée | oui, vérifiées | arrêt sur ordre A …bg3j |

Lancement 1 signalé au chef dès réception de l'ordre (commande exacte + heures). Aucun vitest, aucun build, aucun `foto.mjs`,
aucun `vite preview`, aucun `dist/` servi, aucun domaine de prod ni de staging, sur aucun des trois.
Pendant le lancement 2 le journal de vite montre `[realtime] app_state_rt : Kanal abgewiesen (TIMED_OUT)` — c'est exactement l'effet
voulu : le canal temps réel tape sur `127.0.0.1:9`, port fermé, et meurt.

## Correction de sonde (à répercuter aux 4 autres profils)

**Défaut.** `--onglets` identifiait un onglet par son TEXTE PEINT. Or beaucoup d'onglets portent un **compteur vivant** dans un `<span>`
(`sm-chip` dans `src/modules/smart/components/Lage.jsx` et `DossierListe.jsx`, `dc-zahl` dans
`src/modules/datencenter/components/DatencenterView.jsx`). Le chiffre arrive **après** le premier rendu.

**Effet mesuré au premier essai** : la case se dédouble — `lage›Heute5` *et* `lage›Heute6`, `lage›Ohne Datum4` *et* `lage›Ohne Datum5`,
chacune à moitié mesurée — et l'onglet devient introuvable à la reprise : **34 cases perdues sur « onglet introuvable »** pour les seuls
`lage›Heute` et `lage›Ohne Datum`. Les noms `datencenter›Dossiers14` et `datencenter›Zu klären1` montrent le même défaut.

**Correction.** On sépare l'identité du nom :
- **CLEF** (sert à retrouver l'onglet) = `data-anker` \| `data-testid` \| `data-a`, puis
  `data-horizont` \| `data-stapel` \| `data-v` \| `data-gruppe` \| `data-periode` \| `data-woche` \| `data-code` ; le texte **seulement à défaut** ;
- **ÉTIQUETTE** (sert à le nommer) = le texte dont on a retiré les puces de compteur
  (`[class*=chip|badge|zaehler|zahl|pill|count]`, `sup`).

Aucun chiffre n'est retiré d'un libellé **sans** puce de compteur : « KW 45 » (`bilanz.woche`, `data-woche`) reste « KW 45 », et ces
onglets-là gardent une clef distincte par semaine. Deux onglets de même étiquette reçoivent un suffixe « #2 ».

**Preuve** : au lancement 3 la sonde corrigée écrit `lage›Heute` et `lage›Diese Woche` — sans compteur, sans doublon.

Diff COMPLET, tel que `diff -u` le rend, de `scripts/m3-css/sonde.mjs` **contre @444a8ce680** :

```diff
--- a/scripts/m3-css/sonde.mjs   (origin/m3/css-balayage-1111 @444a8ce680)
+++ b/scripts/m3-css/sonde.mjs   (correction M3.audit-dispo)
@@ -127,22 +127,43 @@
   const neu = async () => { try { await ctx.close(); } catch { /* déjà fermé */ } ({ ctx, page } = await oeffnen(profil, theme, touch)); };
   // --onglets : les onglets internes de l'écran ([role=tab] hors menu latéral et barre MA), un par un → case « écran›onglet »
   const ONGLETS_SEL = '[role="tab"]:not(.side *):not([data-anker^="ma-tab-"])';
+  // 12.11 (M3.audit-dispo) — L'IDENTITÉ D'UN ONGLET N'EST PAS SON TEXTE PEINT. Beaucoup d'onglets portent un
+  // COMPTEUR VIVANT dans un <span> (sm-chip, dc-zahl…) : « Heute5 » devient « Heute6 » dès que les données
+  // arrivent. Pris dans le nom, ce chiffre DÉDOUBLE la case (lage›Heute5 ET lage›Heute6, chacune à moitié
+  // mesurée) et rend l'onglet introuvable à la reprise (« onglet introuvable », 34 cases perdues au 1er essai).
+  // On sépare donc : la CLEF (data-anker + clef de données, le texte seulement à défaut) sert à le retrouver,
+  // l'ÉTIQUETTE (texte sans le compteur) sert à le nommer. Aucun chiffre n'est retiré d'un libellé qui n'a pas
+  // de puce de compteur (« KW 45 » reste « KW 45 »).
   for (const view of views) {
     const fait = new Set();
     let onglets = [];
     try {
       await page.setViewportSize({ width: basisB, height: 900 });
       if (!(await gehe(page, profil, view))) { for (const breite of breiten) schreib.write(JSON.stringify({ profil, theme, view, breite, touch, fehler: "introuvable" }) + "\n"); continue; }
-      if (ONGLETS) onglets = await page.evaluate((sel) => [...new Set([...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length).map((e) => (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30)).filter(Boolean))], ONGLETS_SEL);
+      if (ONGLETS) onglets = await page.evaluate((sel) => {
+        const CHIP = "[class*='chip'],[class*='badge'],[class*='zaehler'],[class*='zahl'],[class*='pill'],[class*='count'],sup";
+        const etikett = (e) => { const voll = (e.textContent || "").replace(/\s+/g, " ").trim(); const c = e.cloneNode(true); let ote = false; for (const x of c.querySelectorAll(CHIP)) { x.remove(); ote = true; } const t = ote ? (c.textContent || "").replace(/\s+/g, " ").trim() : voll; return (t || e.getAttribute("aria-label") || voll).replace(/\s+/g, " ").trim().slice(0, 30); };
+        const clef = (e) => { const a = e.getAttribute("data-anker") || e.getAttribute("data-testid") || e.getAttribute("data-a") || ""; const d = e.getAttribute("data-horizont") || e.getAttribute("data-stapel") || e.getAttribute("data-v") || e.getAttribute("data-gruppe") || e.getAttribute("data-periode") || e.getAttribute("data-woche") || e.getAttribute("data-code") || ""; return (a || d) ? a + "|" + d : "txt|" + etikett(e); };
+        const vu = new Set(), out = [];
+        for (const e of document.querySelectorAll(sel)) { if (!e.getClientRects().length) continue; const k = clef(e), n = etikett(e); if (!n || vu.has(k)) continue; vu.add(k); out.push({ k, n }); }
+        const zahl = {}; for (const o of out) { zahl[o.n] = (zahl[o.n] || 0) + 1; if (zahl[o.n] > 1) o.n += " #" + zahl[o.n]; }
+        return out;
+      }, ONGLETS_SEL);
       await messeAlle(view, fait);
     } catch (e) { fehlt(view, fait, e); await neu(); }
     for (const o of onglets) {
-      const name = `${view}›${o}`;
+      const name = `${view}›${o.n}`;
       const f2 = new Set();
       try {
         await page.setViewportSize({ width: basisB, height: 900 });
         if (!(await gehe(page, profil, view))) throw new Error("écran introuvable");
-        const ok = await page.evaluate(([sel, o]) => { const el = [...document.querySelectorAll(sel)].find((e) => e.getClientRects().length && (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30) === o); if (!el) return false; el.click(); return true; }, [ONGLETS_SEL, o]);
+        const ok = await page.evaluate(([sel, k]) => {
+          const CHIP = "[class*='chip'],[class*='badge'],[class*='zaehler'],[class*='zahl'],[class*='pill'],[class*='count'],sup";
+          const etikett = (e) => { const voll = (e.textContent || "").replace(/\s+/g, " ").trim(); const c = e.cloneNode(true); let ote = false; for (const x of c.querySelectorAll(CHIP)) { x.remove(); ote = true; } const t = ote ? (c.textContent || "").replace(/\s+/g, " ").trim() : voll; return (t || e.getAttribute("aria-label") || voll).replace(/\s+/g, " ").trim().slice(0, 30); };
+          const clef = (e) => { const a = e.getAttribute("data-anker") || e.getAttribute("data-testid") || e.getAttribute("data-a") || ""; const d = e.getAttribute("data-horizont") || e.getAttribute("data-stapel") || e.getAttribute("data-v") || e.getAttribute("data-gruppe") || e.getAttribute("data-periode") || e.getAttribute("data-woche") || e.getAttribute("data-code") || ""; return (a || d) ? a + "|" + d : "txt|" + etikett(e); };
+          const el = [...document.querySelectorAll(sel)].find((e) => e.getClientRects().length && clef(e) === k);
+          if (!el) return false; el.click(); return true;
+        }, [ONGLETS_SEL, o.k]);
         if (!ok) throw new Error("onglet introuvable");
         await page.waitForTimeout(700);
         await messeAlle(name, f2);
```

Le bloc des onglets n'a pas bougé dans l'abri commun : contre **@71a27ead9a** le diff est le même au caractère
près, seul l'en-tête de position change (`@@ -113,22 +113,43 @@` au lieu de `@@ -127,22 +127,43 @@` — les
14 lignes que `abri.mjs` a retirées du haut du fichier). Il s'applique donc tel quel sur la tête courante :

```diff
--- a/scripts/m3-css/sonde.mjs   (origin/m3/css-balayage-1111 @71a27ead9a)
+++ b/scripts/m3-css/sonde.mjs   (correction M3.audit-dispo)
@@ -113,22 +113,43 @@
   const neu = async () => { try { await ctx.close(); } catch { /* déjà fermé */ } ({ ctx, page } = await oeffnen(profil, theme, touch)); };
   // --onglets : les onglets internes de l'écran ([role=tab] hors menu latéral et barre MA), un par un → case « écran›onglet »
   const ONGLETS_SEL = '[role="tab"]:not(.side *):not([data-anker^="ma-tab-"])';
+  // 12.11 (M3.audit-dispo) — L'IDENTITÉ D'UN ONGLET N'EST PAS SON TEXTE PEINT. Beaucoup d'onglets portent un
+  // COMPTEUR VIVANT dans un <span> (sm-chip, dc-zahl…) : « Heute5 » devient « Heute6 » dès que les données
+  // arrivent. Pris dans le nom, ce chiffre DÉDOUBLE la case (lage›Heute5 ET lage›Heute6, chacune à moitié
+  // mesurée) et rend l'onglet introuvable à la reprise (« onglet introuvable », 34 cases perdues au 1er essai).
+  // On sépare donc : la CLEF (data-anker + clef de données, le texte seulement à défaut) sert à le retrouver,
+  // l'ÉTIQUETTE (texte sans le compteur) sert à le nommer. Aucun chiffre n'est retiré d'un libellé qui n'a pas
+  // de puce de compteur (« KW 45 » reste « KW 45 »).
   for (const view of views) {
     const fait = new Set();
     let onglets = [];
     try {
       await page.setViewportSize({ width: basisB, height: 900 });
       if (!(await gehe(page, profil, view))) { for (const breite of breiten) schreib.write(JSON.stringify({ profil, theme, view, breite, touch, fehler: "introuvable" }) + "\n"); continue; }
-      if (ONGLETS) onglets = await page.evaluate((sel) => [...new Set([...document.querySelectorAll(sel)].filter((e) => e.getClientRects().length).map((e) => (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30)).filter(Boolean))], ONGLETS_SEL);
+      if (ONGLETS) onglets = await page.evaluate((sel) => {
+        const CHIP = "[class*='chip'],[class*='badge'],[class*='zaehler'],[class*='zahl'],[class*='pill'],[class*='count'],sup";
+        const etikett = (e) => { const voll = (e.textContent || "").replace(/\s+/g, " ").trim(); const c = e.cloneNode(true); let ote = false; for (const x of c.querySelectorAll(CHIP)) { x.remove(); ote = true; } const t = ote ? (c.textContent || "").replace(/\s+/g, " ").trim() : voll; return (t || e.getAttribute("aria-label") || voll).replace(/\s+/g, " ").trim().slice(0, 30); };
+        const clef = (e) => { const a = e.getAttribute("data-anker") || e.getAttribute("data-testid") || e.getAttribute("data-a") || ""; const d = e.getAttribute("data-horizont") || e.getAttribute("data-stapel") || e.getAttribute("data-v") || e.getAttribute("data-gruppe") || e.getAttribute("data-periode") || e.getAttribute("data-woche") || e.getAttribute("data-code") || ""; return (a || d) ? a + "|" + d : "txt|" + etikett(e); };
+        const vu = new Set(), out = [];
+        for (const e of document.querySelectorAll(sel)) { if (!e.getClientRects().length) continue; const k = clef(e), n = etikett(e); if (!n || vu.has(k)) continue; vu.add(k); out.push({ k, n }); }
+        const zahl = {}; for (const o of out) { zahl[o.n] = (zahl[o.n] || 0) + 1; if (zahl[o.n] > 1) o.n += " #" + zahl[o.n]; }
+        return out;
+      }, ONGLETS_SEL);
       await messeAlle(view, fait);
     } catch (e) { fehlt(view, fait, e); await neu(); }
     for (const o of onglets) {
-      const name = `${view}›${o}`;
+      const name = `${view}›${o.n}`;
       const f2 = new Set();
       try {
         await page.setViewportSize({ width: basisB, height: 900 });
         if (!(await gehe(page, profil, view))) throw new Error("écran introuvable");
-        const ok = await page.evaluate(([sel, o]) => { const el = [...document.querySelectorAll(sel)].find((e) => e.getClientRects().length && (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30) === o); if (!el) return false; el.click(); return true; }, [ONGLETS_SEL, o]);
+        const ok = await page.evaluate(([sel, k]) => {
+          const CHIP = "[class*='chip'],[class*='badge'],[class*='zaehler'],[class*='zahl'],[class*='pill'],[class*='count'],sup";
+          const etikett = (e) => { const voll = (e.textContent || "").replace(/\s+/g, " ").trim(); const c = e.cloneNode(true); let ote = false; for (const x of c.querySelectorAll(CHIP)) { x.remove(); ote = true; } const t = ote ? (c.textContent || "").replace(/\s+/g, " ").trim() : voll; return (t || e.getAttribute("aria-label") || voll).replace(/\s+/g, " ").trim().slice(0, 30); };
+          const clef = (e) => { const a = e.getAttribute("data-anker") || e.getAttribute("data-testid") || e.getAttribute("data-a") || ""; const d = e.getAttribute("data-horizont") || e.getAttribute("data-stapel") || e.getAttribute("data-v") || e.getAttribute("data-gruppe") || e.getAttribute("data-periode") || e.getAttribute("data-woche") || e.getAttribute("data-code") || ""; return (a || d) ? a + "|" + d : "txt|" + etikett(e); };
+          const el = [...document.querySelectorAll(sel)].find((e) => e.getClientRects().length && clef(e) === k);
+          if (!el) return false; el.click(); return true;
+        }, [ONGLETS_SEL, o.k]);
         if (!ok) throw new Error("onglet introuvable");
         await page.waitForTimeout(700);
         await messeAlle(name, f2);
```

Vérifié : `node --check` passe sur les deux sondes corrigées. Celle que je lancerai au feu vert est
**@71a27ead9a + cette correction**.

## Inventaire (établi depuis le code et depuis les essais déjà mesurés)

### Écrans du profil Dispo (Einsatzleitung) — 35, lus dans son menu latéral `.side [data-view]`

`abweichungen`, `abwesenheiten`, `antr`, `assistent`, `bilanz`, `cockpit`, `datencenter`, `dokumentation`, `durchfuehrung`,
`fahrgemeinschaft`, `fzadac`, `fzereignis`, `fzfahrten`, `fzfuehrerschein`, `fzliste`, `fzpostfach`, `fzprotokoll`, `fzwartung`,
`fzzuord`, `konto`, `lage`, `material`, `matverfolgung`, `monat`, `notation`, `plan`, `postfach`, `quartal`, `showroom`, `stamm`,
`todos`, `todosall`, `unbest`, `unterkunft`, `wa`.

Aucun écran de paie (`lohn*`, `loehne`, `lohnauto`, `lohnmonat`) n'est dans ce menu. Le masquage reste appliqué (noms de personnes).

### Onglets internes déjà relevés (noms d'après la sonde corrigée)

| écran | onglets | porteur |
|---|---|---|
| `lage` | Heute · Diese Woche · Dieser Monat · Später · Ohne Datum | `src/modules/smart/components/Lage.jsx` (`lage.horizont`, `data-horizont`) |
| `postfach` | Zu tun · Nach Zeitraum · Deckung · Eingang | `src/modules/ln/components/LnPostfach.jsx` (`data-testid="ln-postfach.sicht-*"`) |
| `datencenter` | Dokumente · Dossiers · Zu klären | `src/modules/datencenter/components/DatencenterView.jsx` (`BlickTab`, `data-anker`) |
| `durchfuehrung` | ✅ Durchführungs-Board · 🕐 Zeiterfassung | `src/modules/zeitbefund/components/Zeiterfassung.jsx` |
| `abwesenheiten` | 👥 Übersicht · 🕐 Zeiterfassung | idem |
| `fzzuord` | Bedarf · Wochenrückblick | `src/modules/fuhrpark/components/FahrzeugBedarf.jsx` |
| `bilanz` | KW nn (une par semaine) | `src/modules/smart/components/BilanzWoche.jsx` (`bilanz.woche`, `data-woche`) |

La liste définitive des onglets sort de la sonde (`--onglets`), écran par écran : les écrans non encore atteints au moment de l'arrêt
(`material`, `matverfolgung`, `stamm`, `fzliste`…) peuvent en porter d'autres.

### Modales et tiroirs candidats (lus dans le code, à confirmer par `--mode decouvrir`)

Le vocabulaire du dépôt est `.modal-bg` (le fond) + `.modal` (la fenêtre) : 60 occurrences, dont 35 dans `src/legacy/App.jsx`.

| # | écran | modale | ancre / porteur |
|---|---|---|---|
| 1 | `plan` | Schicht-Detail (le détail d'une vacation) | `plan.schicht-detail` — `App.jsx:12237` |
| 2 | `plan` | Tag duplizieren | `wochenplan.duplizieren-bogen` — `App.jsx:12096` |
| 3 | `plan` | Sollbesetzung | `wochenplan.soll-bogen` — `App.jsx:11960` |
| 4 | `plan` | Schichten der Baustelle | `wochenplan.schichten-bogen` — `App.jsx:11987` |
| 5 | `plan` | Änderungen übertragen | `kasten.uebertragen-bogen` — `App.jsx:12028` |
| 6 | `plan` | Ersatzkette | `kette.fenster` — `App.jsx:12228` |
| 7 | `antr` | la fiche de demande (Urlaub, Vorschuss…) | `App.jsx:21984` (`role="dialog"`, `aria-modal`) |
| 8 | `postfach` | Prüfdialog d'un LN | `ln-postfach.pruef-dialog` — `src/modules/ln/components/LnPruefDialog.jsx` |
| 9 | `datencenter` | Dokument prüfen · Dokument wählen | `src/modules/datencenter/components/DokumentPruefDialog.jsx`, `DokumentWaehler.jsx` |
| 10 | `material` | Aktion-Sheet · Baustellen-QR | `src/modules/material/components/MaterialAktionSheet.jsx`, `BaustellenQr.jsx` (`material.baustellen-ausgabe`) |
| 11 | `fzprotokoll` | Fahrzeug-Protokoll-Sheet | `src/modules/fuhrpark/components/FahrzeugProtokollSheet.jsx` |
| 12 | `lage` | tiroir Josan | `josan-tiroir` — `src/modules/smart/components/JosanTiroir.jsx` |
| 13 | partout | recherche globale | `src/components/GlobalSearch.jsx` |
| 14 | partout | confirmation | `src/components/Bestaetigen.jsx` |

Le poste en mesure les 5 à 10 plus utilisés ; la découverte en navigateur tranchera lesquels s'ouvrent vraiment depuis le profil Dispo,
et par quel bouton.

## Pilote de modales (non commité ; son code, intégralement)

Lancement (toujours sous l'enveloppe `env -u …` du point 2) :

```
node scripts/m3-css/pilote-modales.mjs --mode decouvrir --out $S/plan-modales.json
node scripts/m3-css/pilote-modales.mjs --mode mesurer --plan $S/plan-modales.json --out $S/dispo.jsonl --parallel 4
```

Il appelle la **même** fonction `messen` que la sonde (`scripts/m3-css/messen.js`), aux **mêmes** 10 largeurs × 2 thèmes, tactile simulé
≤ 1180, et écrit **dans le même `.jsonl`** des lignes de même forme, avec `view = "<écran>⧉<modale>"`.

```js
// =============================================================================
//  M3.audit-dispo · 12.11.2026 — PILOTE DES MODALES ET TIROIRS (profil dispo).
//  Même mesure que la sonde (scripts/m3-css/messen.js), mêmes 10 largeurs × 2 thèmes,
//  tactile simulé ≤ 1180. Une ligne par mesure, view = « <écran>⧉<modale> ».
//
//  node pilote-modales.mjs --mode decouvrir [--views a,b] [--out plan.json]
//  node pilote-modales.mjs --mode mesurer --plan plan.json --out dispo.jsonl [--parallel 4]
//
//  SÉCURITÉ (règle M3 …1k45, alerte A du 12.11 : vraies clés Supabase dans l'environnement) : tout passe par
//  L'ABRI COMMUN scripts/m3-css/abri.mjs (@71a27ead9a) — importé AVANT vite, il force les 7 variables Supabase
//  à 127.0.0.1:9 / bidon et retire SUPABASE_ACCESS_TOKEN dès l'import ; pruefe(server) arrête (code 3) si vite
//  a lu une vraie adresse ; abriter(ctx, fremd) coupe HTTP ET WebSocket hors 127.0.0.1/localhost sur TOUT le
//  contexte, avant newPage. Jamais de dist/ servi (vite preview interdit), jamais un domaine prod ou staging.
// =============================================================================
import { pruefe, abriter } from "./abri.mjs";   // AVANT vite : il pose les clés bidon à l'import
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import path from "node:path";
import { messen } from "./messen.js";

const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const liste = (k, d) => (arg(k, d) || "").split(",").map((s) => s.trim()).filter(Boolean);
const MODE = arg("mode", "decouvrir");
const OUT = arg("out", MODE === "decouvrir" ? "plan-modales.json" : "modales.jsonl");
const PLAN = arg("plan", "plan-modales.json");
const PAR = +arg("parallel", "4");
const breiten = liste("breiten", "320,360,390,412,768,820,1180,1280,1440,1920").map(Number);
const themes = liste("themes", "hell,dunkel");
const HOEHE = (b) => (b < 500 ? 780 : b < 900 ? 1024 : b < 1300 ? 820 : 900);
const TOUCH_MAX = 1180;
const URL_DISPO = "/?dev=dispo&welt=komm";
const WAHL = "Einsatzleitung";

const server = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
pruefe(server);
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const fremd = [];

async function oeffnen(theme, touch) {
  const ctx = await browser.newContext({ hasTouch: !!touch, viewport: { width: touch ? TOUCH_MAX : 1440, height: 900 }, colorScheme: theme === "dunkel" ? "dark" : "light", reducedMotion: "reduce" });
  await ctx.addInitScript((dunkel) => {
    try { if (dunkel) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ }
    window.__cls = 0;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch { /* pas de layout-shift */ }
  }, theme === "dunkel");
  await abriter(ctx, fremd);                     // HTTP + WebSocket coupés hors 127.0.0.1, AVANT newPage
  const page = await ctx.newPage();
  page.setDefaultTimeout(30000);
  await page.goto(basis + URL_DISPO);
  await page.getByText(WAHL, { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1500);
  const ist = await page.evaluate(() => document.documentElement.dataset.theme);
  if ((theme === "dunkel") !== (ist === "dark")) throw new Error(`thème ${theme} non posé (data-theme=${ist})`);
  return { ctx, page };
}

async function gehe(page, view) {
  const ok = await page.evaluate((v) => { const el = document.querySelector(`.side [data-view="${v}"]`); if (!el) return false; el.click(); return true; }, view);
  await page.waitForTimeout(900);
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
  return ok;
}

// une couche posée par-dessus : dialogue déclaré, modale maison (.modal / .modal-bg, le vocabulaire du dépôt :
// 60 .modal-bg, 35 dans App.jsx seul), ou bloc fixed/absolute à fort z-index qui couvre l'écran.
const COUCHE = () => {
  const vw = innerWidth, vh = innerHeight;
  const cand = [...document.querySelectorAll('[role="dialog"],[aria-modal="true"],dialog[open],.modal,.modal-bg,.sheet,[class*="tiroir"],[class*="blatt"]')].filter((e) => e.getClientRects().length && getComputedStyle(e).visibility !== "hidden");
  if (cand.length) {
    // la plus intérieure qui porte du texte : .modal-bg est le fond, .modal la fenêtre
    const e = cand.filter((x) => (x.textContent || "").trim()).sort((a, b) => (b.compareDocumentPosition(a) & 8 ? 1 : -1)).pop() || cand[cand.length - 1];
    const r = e.getBoundingClientRect();
    return { kind: "dialog", s: (e.getAttribute("data-anker") || (typeof e.className === "string" ? e.className : "") || e.tagName).toString().slice(0, 60), wh: Math.round(r.width) + "x" + Math.round(r.height) };
  }
  let best = null;
  for (const e of document.body.querySelectorAll("*")) {
    const st = getComputedStyle(e);
    if (st.position !== "fixed" && st.position !== "absolute") continue;
    if (st.visibility === "hidden" || st.display === "none" || +st.opacity < 0.5) continue;
    const z = parseInt(st.zIndex, 10); if (!(z >= 50)) continue;
    const r = e.getBoundingClientRect();
    const flaeche = Math.max(0, Math.min(r.right, vw) - Math.max(r.left, 0)) * Math.max(0, Math.min(r.bottom, vh) - Math.max(r.top, 0));
    if (flaeche < vw * vh * 0.18) continue;
    if (!(e.textContent || "").trim()) continue;
    if (!best || flaeche > best.f) best = { f: flaeche, kind: "couche", s: (e.getAttribute("data-anker") || (typeof e.className === "string" ? e.className : "") || e.tagName).toString().slice(0, 60), wh: Math.round(r.width) + "x" + Math.round(r.height) };
  }
  return best ? { kind: best.kind, s: best.s, wh: best.wh } : null;
};

const OUVREURS = () => {
  const mots = /^(\+|neu|neue|neuer|neues|anlegen|erstellen|hinzuf|filter|details|detail|bearbeiten|öffnen|oeffnen|melden|buchen|zuweisen|planen|einladen|hochladen|export|drucken|senden|schreiben|eintragen|erfassen)/i;
  const ank = /(neu|anlegen|erstell|hinzu|filter|detail|bearbeit|oeffn|dialog|modal|sheet|tiroir|drawer|blatt|melden|buchen|zuweis|plan-|export|upload)/i;
  const out = [];
  const sel = 'button,[role="button"],a[href],summary,[tabindex]:not([tabindex="-1"])';
  for (const e of document.querySelectorAll(sel)) {
    if (e.closest(".side") || e.closest('[role="dialog"]')) continue;
    const r = e.getBoundingClientRect(); if (r.width < 8 || r.height < 8) continue;
    const st = getComputedStyle(e); if (st.visibility === "hidden" || st.display === "none" || +st.opacity === 0) continue;
    if (e.disabled || e.getAttribute("aria-disabled") === "true") continue;
    const a = e.getAttribute("data-anker") || "";
    const t = (e.textContent || "").replace(/\s+/g, " ").trim();
    const lab = e.getAttribute("aria-label") || e.getAttribute("title") || "";
    const nom = (t || lab).slice(0, 40);
    if (!(mots.test(t) || mots.test(lab) || ank.test(a))) continue;
    if (!nom && !a) continue;
    out.push({ a, nom, i: out.length });
  }
  // un ouvreur par (ancre|nom)
  const vu = new Set(), r2 = [];
  for (const o of out) { const k = o.a || o.nom; if (vu.has(k)) continue; vu.add(k); r2.push(o); }
  return r2.slice(0, 8);
};

const KLICK = ([a, nom]) => {
  const sel = 'button,[role="button"],a[href],summary,[tabindex]:not([tabindex="-1"])';
  const cands = [...document.querySelectorAll(sel)].filter((e) => !e.closest(".side") && e.getClientRects().length);
  const el = cands.find((e) => (a ? e.getAttribute("data-anker") === a : ((e.textContent || "").replace(/\s+/g, " ").trim() || e.getAttribute("aria-label") || e.getAttribute("title") || "").slice(0, 40) === nom));
  if (!el) return false;
  el.click(); return true;
};

const ZU = async (page) => { await page.keyboard.press("Escape").catch(() => {}); await page.waitForTimeout(300); };

// ------------------------------------------------------------------ découverte
if (MODE === "decouvrir") {
  const { ctx, page } = await oeffnen("hell", true);
  let views = await page.evaluate(() => [...new Set([...document.querySelectorAll(".side [data-view]")].map((e) => e.getAttribute("data-view")))]);
  const nur = liste("views", ""); if (nur.length) views = views.filter((v) => nur.includes(v));
  const trouve = [];
  for (const view of views) {
    try {
      if (!(await gehe(page, view))) { console.log(`- ${view} : introuvable`); continue; }
      const ouvreurs = await page.evaluate(OUVREURS);
      for (const o of ouvreurs) {
        try {
          if (!(await gehe(page, view))) break;
          await ZU(page);
          const avant = await page.evaluate(COUCHE);
          if (avant) continue;                                  // une couche est déjà là : pas net
          const ok = await page.evaluate(KLICK, [o.a, o.nom]);
          if (!ok) continue;
          await page.waitForTimeout(900);
          const apres = await page.evaluate(COUCHE);
          if (apres) { trouve.push({ view, ouvreur: o, couche: apres }); console.log(`+ ${view} ⧉ ${o.nom || o.a} → ${apres.kind} ${apres.s} ${apres.wh}`); }
          await ZU(page);
        } catch { /* un ouvreur qui casse : on passe */ }
      }
    } catch (e) { console.log(`! ${view} : ${String(e.message || e).slice(0, 80)}`); }
  }
  fs.writeFileSync(OUT, JSON.stringify(trouve, null, 1) + "\n");
  console.log(`découverte : ${trouve.length} couches sur ${views.length} écrans → ${OUT}`);
  await ctx.close();
}

// -------------------------------------------------------------------- mesure
if (MODE === "mesurer") {
  const plan = JSON.parse(fs.readFileSync(PLAN, "utf8"));
  fs.mkdirSync(path.dirname(OUT) || ".", { recursive: true });
  const schreib = fs.createWriteStream(OUT, { flags: "a" });
  const bT = breiten.filter((b) => b <= TOUCH_MAX), bM = breiten.filter((b) => b > TOUCH_MAX);
  const jobs = [];
  for (const t of themes) { if (bT.length) jobs.push([t, true, bT]); if (bM.length) jobs.push([t, false, bM]); }

  const lauf = async (theme, touch, br) => {
    let { ctx, page } = await oeffnen(theme, touch);
    const neu = async () => { try { await ctx.close(); } catch { /* déjà fermé */ } ({ ctx, page } = await oeffnen(theme, touch)); };
    for (const p of plan) {
      const name = `${p.view}⧉${p.nom}`;
      const fait = new Set();
      try {
        await page.setViewportSize({ width: touch ? TOUCH_MAX : 1440, height: 900 });
        if (!(await gehe(page, p.view))) throw new Error("écran introuvable");
        await ZU(page);
        if (!(await page.evaluate(KLICK, [p.ouvreur.a, p.ouvreur.nom]))) throw new Error("ouvreur introuvable");
        await page.waitForTimeout(900);
        if (!(await page.evaluate(COUCHE))) throw new Error("couche non ouverte");
        for (const breite of br) {
          await page.setViewportSize({ width: breite, height: HOEHE(breite) });
          await page.waitForTimeout(450);
          // la couche peut se refermer au redimensionnement : on la rouvre
          if (!(await page.evaluate(COUCHE))) {
            if (!(await gehe(page, p.view))) throw new Error("écran introuvable (reprise)");
            await ZU(page);
            if (!(await page.evaluate(KLICK, [p.ouvreur.a, p.ouvreur.nom]))) throw new Error("ouvreur introuvable (reprise)");
            await page.waitForTimeout(900);
            if (!(await page.evaluate(COUCHE))) throw new Error("couche refermée au redimensionnement");
          }
          await page.evaluate(() => { window.__cls = 0; });
          await page.waitForTimeout(250);
          const m = await page.evaluate(messen, { max: 12, vars: breite === br[0], dunkel: theme === "dunkel" });
          const cls = await page.evaluate(() => Math.round(window.__cls * 1000) / 1000);
          const pfad = await page.evaluate(() => location.pathname);
          schreib.write(JSON.stringify({ profil: "dispo", theme, view: name, pfad, breite, touch, cls, ...m }) + "\n");
          fait.add(breite);
        }
      } catch (e) {
        for (const breite of br) if (!fait.has(breite)) schreib.write(JSON.stringify({ profil: "dispo", theme, view: name, breite, touch, fehler: String(e.message || e).slice(0, 200) }) + "\n");
        await neu();
      }
    }
    await ctx.close();
  };
  const t0 = Date.now();
  await Promise.all(Array.from({ length: Math.min(PAR, jobs.length) }, async () => { while (jobs.length) { const [t, tc, br] = jobs.shift(); await lauf(t, tc, br); } }));
  schreib.end();
  console.log(`modales : ${plan.length} couches, fini en ${Math.round((Date.now() - t0) / 1000)} s`);
}

await browser.close(); await server.close();
console.log(`requêtes hors 127.0.0.1 : ${fremd.length} (dont WebSocket : ${fremd.filter((u) => u.startsWith("ws:")).length})`);
process.exit(0);
```

## Masquage avant commit (règle permanente)

Avant tout commit de `docs/audit-css-1111/dispo.json` : tout texte « t » d'un écran de paie (`lohn*`, `loehne`, `lohnauto`, `lohnmonat`)
et tout nom propre de personne sont remplacés par `[masqué]` ; le sélecteur et la mesure sont gardés. La liste des noms de personne est
tirée des données de démonstration (`src/lib/demoData.js`, `src/lib/demo/*.js`). Vérification par `grep` avant `git push`.

## Bancs, migrations

Aucun banc joué (poste de mesure seule, et navigateur gelé). Aucune migration. Aucune source de l'app touchée.
