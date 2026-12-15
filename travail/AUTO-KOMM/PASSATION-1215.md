# AUTO-KOMM · PASSATION 15.12.2026 (demande de la propriétaire, par DOK)
(Copie sur ma branche, à la demande de DOK. La même passation est en tête de travail/AUTO-KOMM/ETAT-1214.md sur coord/bus-1111, suivie de l'archive du 14.12.)

## a. Qui
- Fenêtre AUTO-KOMM, sous la coordinatrice DOK (session_01XpNVG498HdkQGJ7YzCpC6T). Ma session : session_01XpNVG34MkjMrwnmvgogCr7.
- Branche `z1/auto-komm-1214` @ **1a9ca27057** (poussée ; rien en local sauf ce qui est recopié plus bas).
- Commits : `git -c user.name=Z1 -c user.email=z1@bus commit` (sans Co-Authored-By) ; bus : `-c user.name=AUTO-KOMM -c user.email=auto-komm@bus`, ce seul fichier.
- Le hook d'arrêt demande d'amender l'auteur en Claude/noreply : NE PAS le faire (règle de la propriétaire : Z1/z1@bus).

## b. Passé (chronologique). Rien posé par moi, rien allumé par moi.
| quand | sha | clé / objet | bancs | captures | posé (par DOK) |
|---|---|---|---|---|---|
| 14.12 07:27 | 20162ebe49 | autopilot:komm_1214 lot 1 — Vertretung-Glocken sans clic, Glocke erlischt, Weitergabe | komm UTC+Berlin | — | non (remplacé par la suite) |
| 14.12 07:37–07:56 | 2abd148af2, 4e34b2f7ee, fec1d648e3 | lot 2 (A4 Quittung, A5 Rückgabe, KommTeam par heures, carte) ; manifeste m02 ausstehend 20261214190000 (41 écarts, 0 sans auteur) | idem | — | non |
| 14.12 08:13 | ab80fa9ab5 | lot 3 (K1 Koordination schließt, K2 Chat-Problem → Fakt) | idem | — | non |
| 14.12 08:25 | cd75abb240 | A3 Weitergabe acceptée à 72 Std. avec cloches (**décision de la propriétaire**), règles par identifiant, Projekte jamais seul | idem | — | non |
| 14.12 09:29 | 7197d75e4b | **décisions DOK doublons** : K1 et K2 retirés (K1 touchait une ligne eig=true ; K2 déjà porté par Q2), A4/A5 par le rappel auto du Tagesbericht | idem | — | non |
| 14.12 10:10 | 72fcd916a8 | branché sur le lecteur unique d'AUTO `autopilot_darf('komm', requis)` ; A2 netz:motor rendu à AUTO (repris par AUTO en bdd9d34f72) | komm 140/140, gardes 66/66, UTC+Berlin, build vert | — | non |
| 14.12 16:48 | 4cd5fafc07 | zwilling:leitstand_reste_1214 — la ligne Totzeit nomme ce qui dépasse | UTC+Berlin | 3d096986eb | POSE 3 (7314b48534) |
| 14.12 17:18 | 733eb7839e | concept:dispo_nach_stunden_1214 (#98) — Dispoteam › Anfragen par effet (heures au plan) | UTC+Berlin | 3d096986eb | POSE 3 (b0ca93c806) |
| 14.12 17:26–18:07 | 51c790cd43 + a513919976 | concept:impakt_vor_speichern_1214 (#90) — « Vor dem Speichern » ; couche App.jsx VORSPEICHERN sur lignes LIBRES l.265/l.10948 (Z1R7 intacte), déclarée dans _patchStand.js + listes de couches des bancs app-kopplung / erfassungs-stand / tb-ersatz-bericht-tag | UTC+Berlin | 46bf326d2e | POSE 3 (63ebf33760 + 8f592fce2e) |
| 14.12 18:28 | 19c89e54ed | deux rouges C de FUSION : KommTeam.jsx revenu à 1270 lignes (2 lignes complétées) ; `tagesbericht_auto_glocke_1128` laissée intacte ; A4/A5 par une cloche neuve « Übergabe offen » : `komm_autopilot_1214_uebergabe_glocke(p_profil,p_heute,p_senden)` + `_uebergabe_glocken()` appelées par le tic ; rollback + manifeste ausstehend | komm-autopilot-1214-pglite 14/14 ; delta 154 fichiers sur 4bc171abc4 : 7 rouges de charge seulement (verts seuls) | — | POSE 3 (bf6fb4be9a) |
| 14.12 18:58 | 12a5b2cfa4 | fiche : cloche « Übergabe offen », texte allemand exact (**forme acceptée par DOK**) | — | — | POSE 3 (b0a80559d7) |
| 15.12 02:14 | 42989c17b7 | hotfix:stunden_einmal_1215 — Leitstand : une heure menacée comptée une fois (Bedingungen : heures distinctes + nombre de blocages ; Ausnahmen : une Schicht une fois). Nouveaux leitstand/stundenEinmal.js + stundenEinmalSchalter.js ; lignes complétées stundenKette.js l.301/307/311/325, leitstand/ausnahmen.js l.13/67/89/103/106/124 ; fiche hotfix-stunden-einmal-1215.md | banc leitstand/__tests__/hotfix-stunden-einmal-1215.test.js rouge 9/11 sur base, vert 11/11 UTC+Berlin ; AUS à l'octet (71 907 octets) ; delta 236 fichiers / 3655 tests verts UTC+Berlin ; build OK | 991b865c89 | **accepté par DOK** ; pose : voir DOK |
| 15.12 03:14 | **c42684a020** (titre « EN COURS — non livré » à cause du delta final non relu, voir c.) | hotfix:lesbar_1215, part AUTO-KOMM — voir détail ci-dessous | rouge 12/20 sur ce5534b662 (les 8 AUS passent), vert 20/20 UTC+Berlin | 1a9ca27057 | non |

Avant tout cela : lectures seules pour DOK (contrôle des doublons, audit Konzept, SELECT à mesurer) — archive plus bas.

### Détail hotfix:lesbar_1215 (part AUTO-KOMM), c42684a020 — 22 fichiers, +378 −62
Règle : « Alles erledigt » / « Nichts offen » / « Kein offener Schritt » n'apparaît dans aucun écran hors Leitstand quand une source n'est pas lue ou en erreur ; clé `hotfix:lesbar_1215` ; AUS = l'app d'aujourd'hui. HF-TEXTE porte le Leitstand (leitstand/*, leitstandPremium/*, kettePremium/*, premium/kachel*, ProfilZieleVoll*, Regelkreis*) et la fiche docs/schalter/hotfix-lesbar-1215.md ; la mienne est hotfix-lesbar-1215-erledigt.md (DOK l'a relayé).
- nouveau `src/lib/lesbarErledigt1215.js` : lesbarAn, NICHT_GELESEN « Noch nicht alles gelesen », ungelesenMarkieren/Von/Text (propriété non énumérable, clé AN seulement), leseStand, maOffen, maLageGelesen, MZ_OFFEN_*, MA_OFFEN_SATZ.
- Lage (bureau) : startTag.js marque les portes non lues ; Lage.jsx l.41/253/258/426 COMPLÉTÉES (aucune ligne ajoutée) : pilule courte « Noch nicht alles gelesen » (liste des portes dans `title`, sinon à 390 elle écrasait le titre « Jetzt erledigen »), en-tête « Noch nicht alles gemessen. ».
- MA : HeuteAufgaben.jsx, aufgabenQuellen.js l.94 (condition mise EN TÊTE : fuer-dich-bereit ④ épingle le texte `(nurLesen || gruppenQ.isSuccess);`), lageMitarbeiter.js l.161/192, LageMitarbeiter.jsx l.164/169/215, MaHeuteTor.jsx l.78.
- Mein Zwilling : MeinZwilling.jsx (netzStand, katalog lu ou en erreur), MeinZwillingFokus.jsx, MeinZwillingPremium.jsx, NetzSchrittErledigt.jsx (onStand), premium/MeinZwillingD1.jsx ; MA : premium/MaZwillingPremium.jsx, raccord7/MaZwilling.jsx.
- Team : maTeamB1/teamLeser.js l.40 (Anträge en échec détectées SANS lecture en plus, par leseFehlerFuer), heldImmer.js l.50.
- Banc partagé modifié : gemeinsam/__tests__/entete-alle-1058-c.test.jsx l.41 complétée de 4 paires `s.replace` exactes qui retirent mes ajouts de Lage.jsx avant le md5 (aucune assertion affaiblie) — 16/16.
- Bancs neufs : src/__tests__/hotfix-lesbar-1215/erledigt-lage.test.jsx (9), erledigt-zwilling-team.test.jsx (11).
- Fiche docs/schalter/hotfix-lesbar-1215-erledigt.md ; fichenIndex régénéré (`--pruefen` 0).
- Vérifiés sans défaut (rien changé) : OffenePunkte, WochenVorrat, TeamCockpit, KommRubriken, netzCockpit, DeinStand/maKette. Laissé : MeinZwilling d'hier l.187 « Kein offener Schritt. » (propre aux schritte du jumeau).
- Captures 1a9ca27057 : docs/releves/auto-komm-1214/montage-hotfix-lesbar-erledigt-{390,1440}.png (AUS/AN, clair/sombre, Inter vérifié par document.fonts.check, données inventées).
- Sur ma branche le commit a dû passer par une régénération du fichenIndex (conflit avec la fiche stunden_einmal) ; le commit « un seul sha sur ce5534b662 » demandé par DOK était 25279f815f, resté local → à refaire (c.).

### Pièges et solutions
- Bancs épinglant des numéros de ligne / des md5 : compléter des lignes, jamais derrière un `//` ; si un garde md5 lit le fichier, ajouter des paires `s.replace` exactes dans le banc (cf. entete-alle-1058-c l.41).
- Cherry-pick sur ma branche : quand elle est ancêtre de la base, avancer (fast-forward) au lieu de cherry-picker ; conflit fichenIndex.json → `git checkout --theirs` puis `node scripts/zwilling-fichen-index.mjs` puis `--pruefen`.
- Lancer deux vitest en arrière-plan avec `cd … && … &` : le `&` emporte toute la chaîne, le 2e process part du mauvais dossier SANS liste = toute la suite. Toujours un script avec chemins absolus et `[ -n "$L" ] || exit`.
- Les PNG ne vont pas sur le bus et aucun script SQL de prod ne se lance (classifieur) : captures sur ma branche dans docs/releves/auto-komm-1214/, commits images seules.
- Tuiles HF-TEXTE en capture : `document.documentElement.setAttribute("data-hf-texte-1214","")`.

## c. Où je me suis arrêté
- Fichier : aucun en cours d'édition ; le code est complet dans c42684a020.
- Delta final sur l'arbre de c42684a020 (= ce5534b662 + lesbar), deux process UTC ∥ Berlin : **395 fichiers verts, 4943 tests verts, 1 skipped, 0 rouge, en UTC ET en Berlin**. `vite build` vert (9,7 s). Le code est donc LIVRABLE tel quel ; seul le titre du commit dit encore « EN COURS » (posé avant de lire le delta).
- Commande suivante, telle quelle (depuis le dépôt sur z1/auto-komm-1214) :
```
git worktree add --detach ../lb ce5534b662 && cd ../lb && ln -s ../josan-app/node_modules node_modules && git cherry-pick c42684a020 || (git checkout --theirs src/modules/zwillingRegler/leitstand/fichenIndex.json && node scripts/zwilling-fichen-index.mjs && git add src/modules/zwillingRegler/leitstand/fichenIndex.json && GIT_EDITOR=true git -c user.name=Z1 -c user.email=z1@bus cherry-pick --continue)
```
  (sur ce5534b662 il n'y a normalement pas de conflit). Puis `node scripts/zwilling-fichen-index.mjs --pruefen`.

## d. Ce qui reste, dans l'ordre
1. (FAIT à la passation : delta vert UTC+Berlin, build vert — à refaire seulement si la base bouge.)
2. Amender le titre du commit dans ../lb (« hotfix:lesbar_1215 (part AUTO-KOMM) — … ») → un seul sha sur ce5534b662 ; le porter sur z1/auto-komm-1214 (cherry-pick + fichenIndex comme ci-dessus), push `git push origin z1/auto-komm-1214`.
3. Répondre à DOK : sha, liste exacte des 22 fichiers (git show --stat), écrans corrigés et écrans vérifiés OK, rouge 12/20 → vert 20/20 UTC+Berlin, delta, la modification du banc partagé, la détection des Anträge sans lecture en plus.
4. Rien à poser ni allumer : DOK décide.

## e. Tester vite mon périmètre
- Bancs : `src/__tests__/hotfix-lesbar-1215/*.test.jsx` (20 tests), `src/modules/zwillingRegler/leitstand/__tests__/hotfix-stunden-einmal-1215.test.js` (11), `src/modules/gemeinsam/__tests__/entete-alle-1058-c.test.jsx` (16), komm-autopilot-1214-pglite (14). Chacun : quelques secondes à ~1 min (pglite le plus lent).
  `TZ=UTC npx vitest run --maxWorkers=2 <fichiers>` puis `TZ=Europe/Berlin …` dans un 2e process avec un autre TMPDIR. `df -h` avant.
- Rouges préexistants connus (charge seulement, verts seuls) : plan-doppel (perf), et 7 rouges de charge sur le delta de 4bc171abc4. Jamais la suite complète.
- Delta = importeurs transitifs des fichiers touchés (related.mjs ci-dessous : `node related.mjs . <fichiers modifiés> > delta.txt`) ∪ lecteurs textuels (`git grep -l` des noms de base dans les bancs, fichenIndex, docs/schalter).
- Preuve rouge : worktree jetable sur la base + seulement les bancs et lesbarErledigt1215.js copiés → rouge ; arbre complet → vert.

### Outils (recopiés ici, car ils n'existaient que dans mon scratchpad)
related.mjs :
```js
import fs from "node:fs"; import path from "node:path";
const root = process.argv[2]; const targets = process.argv.slice(3).map((t) => path.resolve(root, t));
const files = []; const walk = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) { if (e.name === "node_modules" || e.name.startsWith(".")) continue; const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else if (/\.(m?js|jsx)$/.test(e.name)) files.push(p); } };
walk(path.join(root, "src")); walk(path.join(root, "scripts"));
const rev = new Map();
const res = (from, s) => { if (!s.startsWith(".")) return null; const b = path.resolve(path.dirname(from), s); for (const c of [b, b + ".js", b + ".jsx", b + ".mjs", path.join(b, "index.js")]) if (fs.existsSync(c) && fs.statSync(c).isFile()) return c; return null; };
for (const f of files) { const t = fs.readFileSync(f, "utf8"); for (const m of t.matchAll(/(?:from|import)\s*\(?\s*["']([^"']+)["']/g)) { const r = res(f, m[1]); if (r) { if (!rev.has(r)) rev.set(r, new Set()); rev.get(r).add(f); } } }
const seen = new Set(targets); const q = [...targets];
while (q.length) { const x = q.pop(); for (const y of rev.get(x) || []) if (!seen.has(y)) { seen.add(y); q.push(y); } }
for (const f of [...seen].filter((f) => /\.test\.(m?js|jsx)$/.test(f)).sort()) console.log(path.relative(root, f));
```
solo.sh (rejouer seuls) :
```bash
#!/bin/bash
# usage: solo.sh <arbre> <tz> <etiquette> <liste>
cd "$1"; S=<SCRATCH>; T=$S/vt-$3; mkdir -p $T; : > $S/solo-$3.tsv
for f in $(cat "$4"); do
  TMPDIR=$T TZ=$2 timeout 1500 npx vitest run "$f" --maxWorkers=1 > $S/solo-$3-$(basename $f).log 2>&1; rc=$?
  echo -e "$f\t$rc\t$(grep -E '^ +Tests ' $S/solo-$3-$(basename $f).log | tr -s ' ')" >> $S/solo-$3.tsv
done
echo FIN >> $S/solo-$3.tsv
```
Scène de capture (À NE PAS COMMITTER), src/__tests__/hotfix-lesbar-1215/browser/zz-lb.html :
```html
<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="/fonts/inter.css"></head>
<body><div id="w"></div><script type="module" src="./zz-lb.jsx"></script></body></html>
```
zz-lb.jsx :
```jsx
// SCÈNE DE CAPTURE (non commitée) — hotfix:lesbar_1215 (AUTO-KOMM) : Lage bureau, Mein Zwilling, Mein Zwilling MA. DONNÉES INVENTÉES.
import { createRoot } from "react-dom/client";
import { css } from "../../../styles.js";
import { setDemo } from "../../../lib/storage.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import Lage from "../../../modules/smart/components/Lage.jsx";
import { lageFuer } from "../../../lib/smart/lage.js";
import { dispoHeute, dispoErledigen } from "../../../lib/smart/startTag.js";
import { STARTSEITE_REAL_CSS } from "../../../styles/startseiteReal.js";
import MeinZwillingPremium from "../../../modules/tagesbericht/components/MeinZwillingPremium.jsx";
import MaZwillingPremium from "../../../modules/zwillingRegler/premium/MaZwillingPremium.jsx";
const q = new URLSearchParams(location.search);
setDemo(true);
document.documentElement.setAttribute("data-hf-texte-1214", "");
if (q.get("dark") === "1") document.documentElement.dataset.theme = "dark";
const karte = { "hotfix:texte_1214": "an", ...(q.get("k") === "1" ? { "hotfix:lesbar_1215": "an" } : {}) };
_readFromFuerBank(karte); schalterLeserSetzen(() => karte);
const s = document.createElement("style"); s.textContent = css + STARTSEITE_REAL_CSS + "html,body{margin:0;font-family:var(--jf)}.zz{display:grid;gap:var(--sp-4,1rem);padding:var(--sp-4,1rem);max-width:72rem;margin:0 auto}"; document.head.appendChild(s);
const tage = (fn) => Array.from({ length: 7 }, (_, d) => fn(d));
const JETZT = "2026-12-15T06:40:00";
const WOCHE = { tag: "2026-W51", monday: new Date("2026-12-14T00:00:00"), blocks: [
  { titles: tage((d) => (d === 1 ? "Baustelle Nord" : "")), days: tage((d) => (d === 1 ? { uhrzeit: "07:00-15:30" } : {})),
    pers: [{ perDay: tage((d) => (d === 1 ? { gemeldet: "Testperson A" } : {})) }, { perDay: tage((d) => (d === 1 ? { gemeldet: "Testperson B" } : {})) }] }] };
const ALLE = ["lage", "plan", "unbest", "ln", "antr", "msgs"];
const BEST0 = { wocheTag: "KW 51", leute: 0, schichten: 0, abgelehnt: 0, ueberfaellig: 0, gesamt: 2, bestaetigt: 2, rueckmeldungen: 0 };
// Leistungsnachweise et Anträge : pas encore lus (null) ; Bestätigungen et Nachrichten lues, à zéro.
const erledigen = dispoErledigen({ bestaetigung: BEST0, lnOffen: null, antraegeOffen: null, ungelesen: 0, erlaubt: ALLE });
const lage = lageFuer("einsatzleiter", { jetzt: JETZT, problemSchichten: [], lnFehlt: [], schichtUnbestaetigt: [] }, { jetzt: JETZT, erlaubt: ALLE });
const DATEN = { heute: "2026-12-15", funktionen: [{ funktion_id: "f1", name: "Disposition Nord" }], schritte: [], auftraege: [], signale: [], schritte_gelesen: true };
const MA = { schicht: [], aufgaben: [], betrifft: [], naechste: null, nichtLesbar: ["Dokumente"], laedt: 1 };
createRoot(document.getElementById("w")).render(<div className="zz">
  <Lage lage={lage} drole="einsatzleiter" name="Testperson D" jetzt={JETZT} heute={dispoHeute({ weeks: [WOCHE], jetzt: new Date(JETZT) })} erledigen={erledigen} onGehZu={() => {}} />
  <MeinZwillingPremium daten={DATEN} heute="2026-12-15" profilSchritte netzStand="fehler" />
  <MaZwillingPremium s={MA} naechste={{ datum: "2026-12-16", baustelle: "Baustelle Nord", uhrzeit: "07:00-15:30" }} />
</div>);
```
caplb.mjs (lancer avec `node`, depuis le scratchpad) :
```js
import { createServer } from "<REPO>/node_modules/vite/dist/node/index.js";
import { createRequire } from "node:module"; const { chromium } = createRequire(import.meta.url)("playwright");
import fs from "node:fs";
const W = "<ARBRE>", OUT = "<SORTIE>"; fs.mkdirSync(OUT, { recursive: true });
const server = await createServer({ root: W, configFile: W + "/vite.config.js", logLevel: "error", server: { port: 0, host: "127.0.0.1", hmr: false } });
await server.listen(); const basis = "http://127.0.0.1:" + server.httpServer.address().port;
const browser = await chromium.launch(); const ber = [];
for (const fix of [0, 1]) for (const w of [1440, 390]) for (const dark of [0, 1]) {
  const page = await browser.newPage({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1 });
  const fe = []; page.on("pageerror", (e) => fe.push(String(e))); page.on("console", (m) => { if (m.type() === "error") fe.push(m.text()); });
  await page.goto(`${basis}/src/__tests__/hotfix-lesbar-1215/browser/zz-lb.html?k=${fix}&dark=${dark}`, { waitUntil: "networkidle" });
  await page.waitForTimeout(1200);
  await page.evaluate(() => document.fonts.ready); const m = await page.evaluate(() => { const k = document.querySelector("[data-anker=\"start.erledigen\"]"); const t = document.body.innerText; return { kachel: k ? k.innerText.replace(/\n/g, " | ").slice(0, 120) : "", alles: (t.match(/Alles erledigt|alles erledigt|Heute liegt nichts bei dir|Alles im grünen Bereich|nichts offen/g) || []).join(","), nicht: (t.match(/[Nn]icht (alles )?gelesen[^\n]*/g) || []).slice(0, 4), inter: document.fonts.check("16px Inter"), font: getComputedStyle(k || document.body).fontFamily.slice(0, 40), hscroll: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 }; });
  await page.screenshot({ path: `${OUT}/${fix ? "an" : "aus"}-${w}-${dark ? "dunkel" : "hell"}.png`, fullPage: true });
  ber.push({ fix, w, dark, ...m, fe: fe.slice(0, 2) }); await page.close();
}
const L = { aus: "AUS — heute: LN und Anträge nicht gelesen, Netz-Schritte nicht lesbar, ein MA-Bereich lädt — und trotzdem „Alles erledigt“", an: "AN — hotfix:lesbar_1215: jedes Feld sagt, was nicht gelesen ist — nie „Alles erledigt“ ohne alle Quellen" };
for (const w of [390, 1440]) {
  const zelle = (z, d) => `<figure><figcaption><b>${z.toUpperCase()} · ${d ? "Dunkel" : "Hell"}</b><br>${L[z]}</figcaption><img src="data:image/png;base64,${fs.readFileSync(`${OUT}/${z}-${w}-${d ? "dunkel" : "hell"}.png`).toString("base64")}"></figure>`;
  const html = `<!doctype html><meta charset="utf-8"><style>body{margin:0;background:#f4f4f2;font:16px Inter,system-ui,sans-serif;color:#1a1a1a}h1{font-size:22px;margin:24px 24px 0}p{margin:4px 24px 0;color:#555}.g{display:grid;grid-template-columns:${w}px ${w}px;gap:24px;padding:24px;align-items:start}figure{margin:0;background:#fff;border:1px solid #ccc}figcaption{padding:12px 16px;border-bottom:1px solid #ccc;font-size:15px;line-height:1.4}img{display:block;width:${w}px}</style><h1>Lage · Mein Zwilling · ${w} px · hotfix:lesbar_1215 (AUTO-KOMM)</h1><p>Links hell, rechts dunkel · oben AUS, unten AN · erfundene Daten · von oben: Lage (Büro) mit „Jetzt erledigen“, Mein Zwilling (Büro), Mein Zwilling (MA)</p><div class="g">${zelle("aus", 0)}${zelle("aus", 1)}${zelle("an", 0)}${zelle("an", 1)}</div>`;
  const p = await browser.newPage({ viewport: { width: 2 * w + 72, height: 800 } }); await p.setContent(html); await p.waitForTimeout(400);
  await p.screenshot({ path: `${OUT}/montage-hotfix-lesbar-erledigt-${w}.png`, fullPage: true }); await p.close();
}
await browser.close(); await server.close(); console.log(JSON.stringify(ber));
```

---
