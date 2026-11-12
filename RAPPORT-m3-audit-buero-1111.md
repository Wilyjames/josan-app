# RAPPORT — M3.audit-buero · audit CSS complet du profil Büro (Verwaltung)

Branche `m3/audit-buero-1111`, neuve depuis `8ccb1e3112` (prod 33). **Mesure seule : aucune source touchée.**
Fichiers livrés : `docs/audit-css-1111/buero.json`, `docs/audit-css-1111/buero-RESUME.md`, ce rapport. Rien d'autre.

## 1. L'audit

| | |
|---|---|
| Couverture | **1238/1240 cases passées, 0 manquante, 2 en erreur** (nommées au § 3) |
| Matrice | 26 écrans du menu latéral + 27 onglets internes + 9 modales = 62 vues × 10 largeurs × 2 thèmes, tactile simulé ≤ 1180 |
| Base — écrans | `ebca2fab48` = `8ccb1e3112` + les 9 têtes livrées (W1 `8af49d0499`, W2 `9e75e80e2f`, W3 `db0d002a68`, W4b `bb9e1ef710`, W5c `5605cc3ba9`, W7 `8ea60c1142`, W6 `deb3c00c12`, has-invalidation `18f7bcfb60`, ma-gold `7bbb5a99e1`) + `PATCH-App.jsx` (arbre). Fusion LOCALE, jamais poussée. |
| Base — onglets et modales | `0092e9a204` = la même + la garde navigateur `6dfaaf9adb`. **Preuve : `git merge-base --is-ancestor 6dfaaf9adb HEAD && echo GARDE-OK` → `GARDE-OK (0092e9a204)`.** |
| Outils | `scripts/m3-css/` @`b3013eee4d`, repris tels quels — **aucune correction de sonde** |
| Durées | écrans 326 s (06:25:57Z → 06:31:23Z) · onglets 216 s (06:48Z) · découverte des modales 185 s · mesure des modales + reprises ~6 min |
| Réseau | chaque passage a fini sur **« requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0) »** |

**6817 défauts** en 190 groupes ; 901 cases avec au moins un défaut, 337 sans.
`cible<44` souris 4312 · `var-non-definie` 984 · `contraste` 853 · `cible<44` tactile 458 · `texte-deborde` 198 · `sombre-casse` 12 · `hscroll` 0 · `chevauchement` 0 · `sticky-transparent` 0 · `cls` 0.

### Ce qu'il faut savoir avant de lire ces chiffres

1. **Le défaut n° 1 est un artefact du harnais, pas de l'app.** `contraste` sur un `div` — `« ⚠ STAGING · TEST »` 3,64:1, **409 cases**. `src/main.jsx:39` pose cette pastille `position:fixed` si et seulement si `IST_STAGING` ; l'abri commun (`abri.mjs` @`ee0b24ae22`) force `VITE_UMGEBUNG=staging`, donc elle apparaît dans toute mesure faite après cette tête. En production elle n'existe pas. Marqué **faux positif** dans le RÉSUMÉ, photo à l'appui, **non retiré du `.json`** (la mesure reste la mesure). Sans lui, `contraste` retombe à 444 relevés. Signalé au chef : les 5 profils sont dans le même cas.
2. **`cible<44` en souris** (4312 des 4770) : `src/styles/bueroEcrans.js:30` enferme toutes les règles « 44 px » dans `@media (pointer:coarse)` ; en pointeur fin, fil d'Ariane 18 px et bandeau Ressort 34 px. Décision du chef (§5, Wortlaut 185) : la mesure est gardée telle quelle, les deux comptes sont séparés, et le conflit avec le lot HOTFIX-ECRANS bureau ② est un constat qu'il porte à A. Je n'ai rien tranché.
3. **Les 984 `var-non-definie`** sont les 4 seuls jetons morts du profil (`--slate`, `--t-basis`, `--line-soft`, `--st-err`) et sont **déjà corrigés** par `m3/css-styles-1111` @`e2e8eaedbb`, pas encore fondu : ils tombent avec ce wagon.

### Noms de la démonstration — une faute de méthode à partager

Les noms de `src/lib/demoData.js` sont de vrais collègues. La sonde relève 40 caractères de `textContent`, **collés** : un nom apparaît soudé à ce qui l'entoure (`Person<Prénom Nom>2Pflicht offen: 2`). Mon premier contrôle cherchait les formes avec frontières de mot : il n'a vu que le seul nom qui apparaissait isolé dans un texte, et a laissé passer les quatre autres, tous collés. Repris en **sous-chaîne** : 5 personnes, 30 occurrences, remplacées par `[masqué]` ; sélecteur et mesure conservés ; `grep` de contrôle vide ; JSON revalidé. Les lieux sont gardés (ce sont des chantiers). **La porte de masquage commune doit chercher en sous-chaîne.**

**À signaler à A** : trois commits déjà poussés de cette branche (`0f91564ff6`, `3f07d7b023`, `d4b37bd5aa`) portent `buero.json` avec 4 de ces noms en clair. La tête est propre ; l'historique ne peut pas être repris ici (aucun force-push, aucune réécriture d'historique). La décision revient à A.

Aucun écran de paie dans ce profil (pas de `lohn*`), aucune donnée de paie dans le fichier.

## 2. Sécurité navigateur (règle M3 …1k45, feu vert M3 …da8r / A …dtsn) — les 3 points

1. **Abri commun repris tel quel** : les 7 variables Supabase forcées à `http://127.0.0.1:9` / `bidon` à l'import, `SUPABASE_ACCESS_TOKEN` retiré, `pruefe(server)` arrête en code 3 si vite a lu une vraie adresse, `weltPruefen(page)` après **chaque** `goto`, `abriter(ctx, fremd)` coupe HTTP **et** WebSocket hors `127.0.0.1`/`localhost` **avant** `newPage`. Chaque lancement a sorti les trois lignes attendues : « clés bidon vérifiées (7 variables…) », « monde vérifié : staging @ 127.0.0.1:9 », « requêtes hors 127.0.0.1 : 0 (dont WebSocket : 0) ». L'app journalise `[realtime] app_state_rt : Kanal abgewiesen (TIMED_OUT)` : le canal temps réel ne trouve personne.
2. **Chaque commande** sous `env -u SUPABASE_ACCESS_TOKEN VITE_SUPABASE_URL_PRODUKTION=http://127.0.0.1:9 VITE_SUPABASE_URL_STAGING=http://127.0.0.1:9 VITE_SUPABASE_URL=http://127.0.0.1:9 VITE_SUPABASE_KEY_PRODUKTION=bidon VITE_SUPABASE_KEY_STAGING=bidon VITE_SUPABASE_KEY=bidon VITE_SUPABASE_ANON_KEY=bidon <commande>`, en plus de l'abri.
3. **Jamais de `dist/` servi** (aucun `vite preview`), **jamais un domaine de prod ou de staging** : seul le serveur vite DEV sur `127.0.0.1`, sur les sources. La garde navigateur `6dfaaf9adb` est dans l'arbre mesuré (GARDE-OK).

Arrêt navigateur du matin (ordre A …bg3j) : respecté de 06:32:00Z au feu vert ; `ps` vérifié vide, rien à tuer (la sonde s'était terminée seule à 06:31:23Z).
`foto.mjs` et `explore.mjs` n'étaient pas durcis à 06:23Z — signalé au chef, **corrigé centralement** par lui (abri commun). Mon durcissement local est jeté : rien livré sur `scripts/`.

## 3. Le pilote des modales et tiroirs

Il vit dans l'arbre d'audit (`scripts/m3-css/modale.mjs`, non commité), importe `{ pruefe, abriter, weltPruefen }` de l'abri commun et applique le calque commun des 5 pilotes, peint et plus haut que 80 px.
`--entdecken` : 58 ouvertures trouvées sur les 26 écrans, **9 modales distinctes** (les deux premières sont partout : tiroir Josan sur 26 écrans, recherche globale sur 25). `--messen` : les 9 mesurées aux 10 largeurs × 2 thèmes, lignes `view = "<écran>⧉<modale>"` dans le même `.jsonl`.

**Deux corrections que j'ai dû faire au pilote, utiles aux 4 autres postes :**
- *l'ouvreur se retrouve par son `data-anker`*, pas par son libellé : en tactile l'écran étroit change le texte (icône seule) et sort parfois le bouton de la zone principale ;
- *chaque largeur est isolée* : une largeur qui refuse n'emporte plus les 9 autres. Avant cette correction, un seul échec à 320 px faisait écrire « erreur » sur les 7 largeurs tactiles d'un coup — 14 fausses erreurs pour une vraie.

**Les 2 cases qui restent en erreur, avec leur raison** : `lage⧉suche-app` à 320 px, clair et sombre. L'ouvreur `[data-anker="schale-suche-oeffnen"]` y est `display:none` (vérifié dans la page : l'élément existe, 0 rect, `display:none`) ; à cette largeur la recherche s'ouvre par le menu latéral (`menue-suche`), chemin que le pilote n'emprunte pas. Ce n'est pas un défaut de l'app.

```js
// =============================================================================
//  M3.audit-buero · 12.11.2026 — PILOTE DES MODALES ET TIROIRS (profil Verwaltung).
//  Abri commun du chef (scripts/m3-css/abri.mjs, tête courante) : monde « staging » forcé par construction
//  (VITE_UMGEBUNG=staging, adresse staging bidon, aucun repli vers la prod), weltPruefen(page) après CHAQUE goto
//  (arrêt code 3 si window.__JOSAN_WELT__ n'est pas { umgebung:"staging", projekt:"http://127.0.0.1:9" }), 7 variables Supabase
//  forcées à 127.0.0.1:9 / bidon à l'import, SUPABASE_ACCESS_TOKEN retiré, pruefe(server)
//  arrête en code 3 si vite a lu une vraie adresse, abriter(ctx, fremd) coupe HTTP ET
//  WebSocket hors 127.0.0.1/localhost AVANT newPage. Jamais de dist/ : sources seulement.
//
//  node scripts/m3-css/modale.mjs --entdecken --views a,b --out plan.json
//  node scripts/m3-css/modale.mjs --messen plan.json --out buero.jsonl [--themes hell,dunkel]
//  La mesure écrit les MÊMES lignes que la sonde, view = « <écran>⧉<modale> ».
// =============================================================================
import { pruefe, abriter, weltPruefen } from "./abri.mjs";
import { createServer } from "vite";
import { chromium } from "playwright";
import fs from "node:fs";
import { messen } from "./messen.js";

const arg = (k, d) => { const i = process.argv.indexOf("--" + k); return i > 0 ? process.argv[i + 1] : d; };
const liste = (k, d) => (arg(k, d) || "").split(",").map((s) => s.trim()).filter(Boolean);
const ENTDECKEN = process.argv.includes("--entdecken");
const PLAN = arg("messen", "");
const OUT = arg("out", "modale.jsonl");
const PAR = +arg("parallel", "3");
const themes = liste("themes", "hell,dunkel");
const breiten = liste("breiten", "320,360,390,412,768,820,1180,1280,1440,1920").map(Number);
const nurViews = liste("views", "");
const HOEHE = (b) => (b < 500 ? 780 : b < 900 ? 1024 : b < 1300 ? 820 : 900);
const TOUCH_MAX = 1180;

const server = await createServer({ configFile: "vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen();
pruefe(server);
const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch();
const fremd = [];
let weltOk = false;

async function oeffnen(theme, touch) {
  const ctx = await browser.newContext({ hasTouch: !!touch, viewport: { width: touch ? 1180 : 1440, height: 900 }, colorScheme: theme === "dunkel" ? "dark" : "light", reducedMotion: "reduce" });
  await ctx.addInitScript((dunkel) => {
    try { if (dunkel) localStorage.setItem("josan:anzeige", JSON.stringify({ theme: "dunkel" })); } catch { /* stockage refusé */ }
    window.__cls = 0;
    try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__cls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch { /* pas de layout-shift */ }
  }, theme === "dunkel");
  await abriter(ctx, fremd);                       // HTTP + WebSocket coupés hors 127.0.0.1, AVANT newPage
  const page = await ctx.newPage();
  page.setDefaultTimeout(30000);
  await page.goto(basis + "/?dev=dispo&welt=komm");
  { const w = await weltPruefen(page); if (!weltOk) { weltOk = true; console.log(`monde vérifié : ${w.umgebung} @ 127.0.0.1:9`); } }   // à CHAQUE goto
  await page.getByText("Verwaltung", { exact: true }).first().click({ timeout: 120000 });
  await page.waitForSelector(".side [data-view]", { state: "attached", timeout: 120000 });
  await page.waitForTimeout(1500);
  const ist = await page.evaluate(() => document.documentElement.dataset.theme);
  if ((theme === "dunkel") !== (ist === "dark")) throw new Error(`thème ${theme} non posé (data-theme=${ist})`);
  return { ctx, page };
}

// Calque = sélecteur commun des 5 pilotes (M3.chef-css 12.11, voiles maison relevés par M3.audit-admin) :
// `.on` seul ne vaut rien (dans styles.js il marque un choix : puces, onglets…), il faut `.mx-sheet.on`.
const SCHLEIER = '.mx-sheet.on, .modal-bg, [role="dialog"]:not([aria-hidden="true"]), [aria-modal="true"]:not([aria-hidden="true"]), .datei-vorschau-bg, .phc-voile, .kmo-voile, .k2-modal, .pa2-schleier, .tut-schleier';
// Règle de calque du chef (12.11) : ouvert SEULEMENT si .on / .modal-bg / [aria-modal=true] ET hauteur > 80 px.
// « ouvert » = un de ces calques, PEINT (rects, visibility/display/opacity) et plus haut que 80 px.
// La condition est écrite en clair dans chaque page.evaluate : aucune CSP ne peut la refuser (pas de new Function).
const gehe = async (page, view) => {
  const ok = await page.evaluate((v) => { const el = document.querySelector(`.side [data-view="${v}"]`); if (!el) return false; el.click(); return true; }, view);
  await page.waitForTimeout(900);
  await page.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {});
  return ok;
};
const offen = (page) => page.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].find((x) => { if (!x.getClientRects().length) return false; const z = getComputedStyle(x); if (z.visibility === "hidden" || z.display === "none" || +z.opacity === 0) return false; return x.getBoundingClientRect().height > 80; }); if (!e) return null; const t = e.querySelector(".modal-h b, .modal-h, h2, h3, header"); return ((t || e).textContent || "").replace(/\s+/g, " ").trim().slice(0, 40); }, SCHLEIER);
const zu = async (page) => {
  for (let i = 0; i < 3 && (await offen(page)) !== null; i++) {
    await page.keyboard.press("Escape").catch(() => {});
    await page.waitForTimeout(300);
    if ((await offen(page)) === null) break;
    await page.evaluate((sel) => { const e = [...document.querySelectorAll(sel)].find((x) => { if (!x.getClientRects().length) return false; const z = getComputedStyle(x); if (z.visibility === "hidden" || z.display === "none" || +z.opacity === 0) return false; return x.getBoundingClientRect().height > 80; }); const b = e && (e.querySelector(".modal-x, .m-x, [aria-label*='chlie'], [data-anker*='schliessen'], [data-anker*='zu']") || null); if (b) b.click(); }, SCHLEIER);
    await page.waitForTimeout(400);
  }
  return (await offen(page)) === null;
};

// candidats : ce qui, dans la zone principale, ouvre d'habitude une modale
const KANDIDATEN = `main button, main [role="button"], .inhalt button, .main button, body > div button`;
const MOTIF = /neu|anlegen|erstell|hinzu|detail|filter|bearbeit|ändern|aendern|öffnen|oeffnen|^\+$|hochladen|upload|prüf|pruef|zuweis|antrag|dokument|anlegen|melden|buchen|eintrag|senden|verwalten|einstell|bestätig|bestaetig/i;
const kandidaten = (page) => page.evaluate(([sel, motif]) => {
  const re = new RegExp(motif, "i");
  const out = [];
  for (const e of document.querySelectorAll(sel)) {
    if (e.closest(".side")) continue;
    if (!e.getClientRects().length) continue;
    if (e.getAttribute("role") === "tab" || e.closest('[role="tablist"]')) continue;
    const an = e.getAttribute("data-anker") || "";
    const t = (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30);
    const al = e.getAttribute("aria-label") || "";
    if (!(re.test(an) || re.test(t) || re.test(al) || t === "+" || t === "⋯" || t === "…")) continue;
    if (out.some((o) => o.an === an && o.t === t)) continue;
    out.push({ an, t, al: al.slice(0, 30) });
    if (out.length >= 24) break;
  }
  return out;
}, [KANDIDATEN, MOTIF.source]);

// L'ouvreur se retrouve par son data-anker quand il en a un : en tactile, l'écran étroit change le
// libellé (icône seule) et sort parfois le bouton de la zone principale — la clef stable, c'est l'ancre.
const klick = (page, k) => page.evaluate(([sel, k]) => {
  const peint = (e) => e.getClientRects().length && !e.closest(".side");
  let el = null;
  if (k.an) el = [...document.querySelectorAll(`[data-anker="${k.an}"]`)].find(peint) || null;
  if (!el) el = [...document.querySelectorAll(sel)].find((e) => peint(e)
    && (e.getAttribute("data-anker") || "") === k.an
    && (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30) === k.t) || null;
  if (!el) el = [...document.querySelectorAll("button, [role=\"button\"], a")].find((e) => peint(e)
    && (e.textContent || "").replace(/\s+/g, " ").trim().slice(0, 30) === k.t) || null;
  if (!el) return false;
  el.click(); return true;
}, [KANDIDATEN, k]);

async function entdecken(views) {
  const { ctx, page } = await oeffnen("hell", false);
  const gefunden = [];
  for (const view of views) {
    if (!(await gehe(page, view))) { console.log(`· ${view} : introuvable`); continue; }
    const ks = await kandidaten(page);
    for (const k of ks) {
      try {
        if (!(await gehe(page, view))) break;
        if (!(await klick(page, k))) continue;
        await page.waitForTimeout(800);
        const titel = await offen(page);
        if (titel !== null) {
          gefunden.push({ view, an: k.an, t: k.t, titel });
          console.log(`✓ ${view} ⧉ ${titel || k.t}  (${k.an || k.t})`);
        }
        await zu(page);
      } catch (e) { console.log(`! ${view} / ${k.t} : ${String(e.message || e).slice(0, 80)}`); }
    }
  }
  await ctx.close();
  return gefunden;
}

async function messenPlan(plan) {
  const schreib = fs.createWriteStream(OUT, { flags: "a" });
  const jobs = [];
  const bT = breiten.filter((b) => b <= TOUCH_MAX), bM = breiten.filter((b) => b > TOUCH_MAX);
  for (const t of themes) { if (bT.length) jobs.push([t, true, bT]); if (bM.length) jobs.push([t, false, bM]); }
  await Promise.all(Array.from({ length: Math.min(PAR, jobs.length) }, async () => {
    while (jobs.length) {
      const [theme, touch, br] = jobs.shift();
      let { ctx, page } = await oeffnen(theme, touch);
      const neu = async () => { try { await ctx.close(); } catch { /* déjà fermé */ } ({ ctx, page } = await oeffnen(theme, touch)); };
      for (const m of plan) {
        const name = `${m.view}⧉${m.name}`;
        const fait = new Set();
        try {
          for (const breite of br) {
           try {
            await page.setViewportSize({ width: touch ? Math.min(breite, TOUCH_MAX) : breite, height: HOEHE(breite) });
            if ((await offen(page)) === null) {
              await page.setViewportSize({ width: breite, height: HOEHE(breite) });
              if (!(await gehe(page, m.view))) throw new Error("écran introuvable");
              if (!(await klick(page, m))) throw new Error("ouvreur introuvable");
              await page.waitForTimeout(900);
              if ((await offen(page)) === null) throw new Error("modale non ouverte");
            }
            await page.setViewportSize({ width: breite, height: HOEHE(breite) });
            await page.evaluate(() => { window.__cls = 0; window.scrollTo(0, 0); });
            await page.waitForTimeout(500);
            const mm = await page.evaluate(messen, { max: 12, vars: breite === br[0], dunkel: theme === "dunkel" });
            const cls = await page.evaluate(() => Math.round(window.__cls * 1000) / 1000);
            const pfad = await page.evaluate(() => location.pathname);
            schreib.write(JSON.stringify({ profil: "buero", theme, view: name, pfad, breite, touch, cls, ...mm }) + "\n");
            fait.add(breite);
           } catch (e) {
             // une largeur qui refuse n'emporte plus les autres : on l'écrit et on repart d'un contexte neuf
             schreib.write(JSON.stringify({ profil: "buero", theme, view: name, breite, touch, fehler: String(e.message || e).slice(0, 200) }) + "\n");
             fait.add(breite); await neu();
           }
          }
        } catch (e) {
          for (const breite of br) if (!fait.has(breite)) schreib.write(JSON.stringify({ profil: "buero", theme, view: name, breite, touch, fehler: String(e.message || e).slice(0, 200) }) + "\n");
          await neu(); continue;
        }
        await zu(page).catch(() => {});
        if ((await offen(page)) !== null) await neu();
      }
      await ctx.close();
    }
  }));
  schreib.end();
}

if (ENTDECKEN) {
  const { ctx, page } = await oeffnen("hell", false);
  let views = await page.evaluate(() => [...new Set([...document.querySelectorAll(".side [data-view]")].map((e) => e.getAttribute("data-view")))]);
  await ctx.close();
  if (nurViews.length) views = views.filter((v) => nurViews.includes(v));
  const teile = Array.from({ length: Math.min(PAR, views.length) }, (_, i) => views.filter((_, j) => j % Math.min(PAR, views.length) === i));
  const res = (await Promise.all(teile.map((t) => entdecken(t)))).flat();
  fs.writeFileSync(OUT, JSON.stringify(res, null, 1) + "\n");
  console.log(`modales trouvées : ${res.length}`);
} else if (PLAN) {
  await messenPlan(JSON.parse(fs.readFileSync(PLAN, "utf8")));
}
await browser.close(); await server.close();
console.log(`requêtes hors 127.0.0.1 : ${fremd.length} (dont WebSocket : ${fremd.filter((u) => u.startsWith("ws:")).length})`);
process.exit(0);
```

## 4. Pièges rencontrés, pour les autres postes

- **Ne filtrez jamais le `.jsonl` par `grep -v '›'`** : le fil d'Ariane mesuré contient « › » dans le TEXTE, et le filtre emporte des lignes d'écrans (124 chez moi). Il faut filtrer sur le champ `view` seul.
- **`audit-json.mjs --racine <arbre mesuré>`** est indispensable : sans lui le champ `base` annonce la tête de la branche de rapport, pas celle qui a été mesurée.
- **Le badge `⚠ STAGING · TEST`** (§ 1) fausse le critère `contraste` dans toute mesure postérieure à `abri.mjs` @`ee0b24ae22`.
- **Masquage des noms : en sous-chaîne**, jamais avec des frontières de mot.

## 5. POINT D'ARRÊT

**Audit terminé.** 1238/1240 cases, 0 manquante, 2 en erreur nommées et expliquées, RÉSUMÉ écrit, vérification à l'œil faite sur les défauts les plus répandus (3 photos), noms masqués et vérifiés, RENDU envoyé au chef (bus + `send_message`).

Rien ne tourne. S'il fallait reprendre : l'arbre d'audit gardé est monté par `bash scripts/m3-css/audit-base.sh <dossier>` (il prouve `GARDE-OK` ou s'arrête), les mesures brutes sont `buero-ecrans.jsonl` (520 lignes, écrans) et `buero2.jsonl` (860 lignes, onglets + modales) dans le scratchpad de la session, et la sortie se refait par `node scripts/m3-css/audit-json.mjs --racine <arbre> buero docs/audit-css-1111/buero.json <les deux .jsonl>` suivi du masquage en sous-chaîne. Un passage complet coûte 326 s si les `.jsonl` sont perdus.

Ce qui reste ouvert et ne m'appartient pas : la décision d'A sur les 4 commits qui portent des noms en clair, le constat `bueroEcrans.js:30` porté à A par le chef, et le choix du chef sur la façon d'écarter le badge de harnais pour les 5 profils.
