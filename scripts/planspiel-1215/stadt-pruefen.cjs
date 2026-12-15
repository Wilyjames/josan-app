// Banc « rien ne manque » de la Stadt 3D (Planspiel 1215).
// Construit la page avec toutes les couches, la sert (port 8775), l'ouvre dans Playwright (WebGL swiftshader) et vérifie :
//  - zéro erreur de console ; chaque id cliquable a info().satz et une entrée de registre (element-motor.json construit) ;
//  - chaque élément / interaction / scénario / niveau / phase / mot de inventar/inventar.json est retrouvé dans la ville
//    (ids ZS.PLATZ / ZS.OBJ / étiquettes, info() et bezug() des couches, ZS.SZENARIEN) — table de correspondance ci-dessous ;
//  - les comptes (7 Glieder, 8 Bedingungen, 17 Funktionen, 53 Abläufe, 46 Signale, 15 Profile, 72 Module, 1535 Katalog …) ;
//  - aucun débordement horizontal à 390 et 1440, clair et sombre ; le plan 2D montre tous les ids ; FPS moyen à 1440.
// Sortie : docs/planspiel-1215/stadt/PRUEFUNG.md (français) + captures dans $PRUEFEN_AUS (défaut : os.tmpdir()/stadt-pruefen).
// Usage : NODE_PATH=$(npm root -g) node scripts/planspiel-1215/stadt-pruefen.cjs [dossierDeBuild]
const { chromium } = require("playwright");
const fs = require("fs"), path = require("path"), os = require("os"), http = require("http");
const { execFileSync } = require("child_process");

const ROOT = path.resolve(__dirname, "../..");
const D = path.join(ROOT, "docs/planspiel-1215");
const AUS = process.env.PRUEFEN_AUS || path.join(os.tmpdir(), "stadt-pruefen");
const BUILD = path.resolve(process.argv[2] || path.join(AUS, "build"));
const CDN = process.env.PRUEFEN_CDN || path.join(os.tmpdir(), "stadt-pruefen-cdn");
const PORT = 8775;
fs.mkdirSync(AUS, { recursive: true });

// ---------------------------------------------------------------- build + serveur
execFileSync("node", [path.join(__dirname, "bauen.mjs"), BUILD], { stdio: "inherit" });
const SCHICHT_DATEIEN = fs.readdirSync(path.join(D, "stadt")).filter((f) => /^schicht-.*\.js$/.test(f)).sort();
const THREE_DATEIEN = { "three.min.js": "build/three.min.js", "OrbitControls.js": "examples/js/controls/OrbitControls.js", "CSS2DRenderer.js": "examples/js/renderers/CSS2DRenderer.js", "CopyShader.js": "examples/js/shaders/CopyShader.js", "LuminosityHighPassShader.js": "examples/js/shaders/LuminosityHighPassShader.js", "EffectComposer.js": "examples/js/postprocessing/EffectComposer.js", "RenderPass.js": "examples/js/postprocessing/RenderPass.js", "ShaderPass.js": "examples/js/postprocessing/ShaderPass.js", "UnrealBloomPass.js": "examples/js/postprocessing/UnrealBloomPass.js" };
fs.mkdirSync(CDN, { recursive: true });
for (const [f, p] of Object.entries(THREE_DATEIEN)) if (!fs.existsSync(path.join(CDN, f))) execFileSync("curl", ["-sf", "-o", path.join(CDN, f), `https://cdn.jsdelivr.net/npm/three@0.128.0/${p}`]);
const MIME = { ".html": "text/html; charset=utf-8", ".json": "application/json", ".js": "text/javascript", ".css": "text/css", ".png": "image/png" };
const server = http.createServer((req, res) => {
  const p = path.join(BUILD, decodeURIComponent(req.url.split("?")[0]).replace(/^\/+/, "") || "index.html");
  if (!p.startsWith(BUILD) || !fs.existsSync(p) || fs.statSync(p).isDirectory()) { res.writeHead(404); return res.end(); }
  res.writeHead(200, { "content-type": MIME[path.extname(p)] || "application/octet-stream" }); fs.createReadStream(p).pipe(res);
});

// ---------------------------------------------------------------- inventaire
const INV = JSON.parse(fs.readFileSync(path.join(D, "inventar/inventar.json"), "utf8"));
const REG = JSON.parse(fs.readFileSync(path.join(BUILD, "element-motor.json"), "utf8")).elemente;
const L = JSON.parse(fs.readFileSync(path.join(D, "daten.json"), "utf8")).listen;

// famille de l'inventaire → couche responsable (pour la liste des manques)
const FAMILIE_SCHICHT = { "Regelkreis": "kern", "Ausnahmen/Optionen": "kern", "Katalog & Verteilung": "kern", "Autonomie": "kern", "Regler": "kern", "Organe/Anschlüsse/Assistenten": "kern",
  "Kette der Stunde": "kette", "Bedingungen": "kette", "Handlungsketten": "kette", "Profile": "kette", "Josan-Netz": "netz", "Module": "netz", "Schalter": "netz", "Ebenen/Dimensionen/Phasen": "zeit" };
// préfixe d'id → couche attendue (contrat AGENTEN.md) ; « zeit » : ce que la couche zeit déclare
const PRAEFIX_SCHICHT = [[/^(zw\.|rk\.|org\.|as\.|aus\.|kat|auto\.|sicht\.|plan\.|ans\.|fae\.|reg\.)/, "kern"], [/^(g\d|g5\.|bs\.|bed\.|kette\.|prof\.|ver\.|luecke|lv)/, "kette"], [/^(fn\.|abl\.|sig\.|start\.|esk|ber\.|mod\.|phase\.|schritt\.|korr\.|schutz\.|ev\.)/, "netz"], [/^ww\./, "wechsel"]];

// TABLE DE CORRESPONDANCE explicite (élément de l'inventaire → ids de la ville). Le reste est retrouvé par les règles
// automatiques : (1) l'id d'inventaire cité dans info() ; (2) un code du nom (snake_case, a.b, code d'assistant, Glied n,
// Korrektur n) = dernier segment d'un id de la ville ; (3) les mots du nom dans un même info()/étiquette.
const TABELLE = {
  // Regelkreis (contrat : rk.*)
  "Gesamt-Soll": ["rk.ziel"], "Σ": ["rk.vergleich"], "Vergleicher": ["rk.vergleich"], "Regler (": ["rk.hebel", "zw.tuerme"], "Stellglied": ["rk.hebel", "kat"],
  "Beobachter": ["rk.beobachter"], "Vorsteuerung": ["rk.vorsteuerung"], "Störung": ["rk.stoerung"], "Alarm": ["rk.alarm"], "langsame Schleife": ["rk.lernen"], "Engpass": ["g3"],
  "Lücke": ["luecke"], "LV-Hülle": ["lv"], "Leitstand": ["sicht.leitstand"], "Mein Zwilling": ["sicht.mein"], "Katalog": ["kat"],
};

// ---------------------------------------------------------------- outils texte
const STOP = new Set("der die das und oder mit von für fuer ein eine einer eines einem einen nicht noch auf aus im in zu zum zur den dem des ist wird werden je als bei nach vor über ueber unter ohne sowie alle jede jeder jeden wenn dann auch nur wie was wer sich sie es er man kein keine pro bis seit durch gegen um am an so da dass hier dort wo the and les des une pour dans avec sur par aux est sont pas plus ne qui que".split(" "));
const norm = (s) => String(s || "").toLowerCase().replace(/[‚‘’'„“"«»()\[\]{}:;,!?·…→←↔⟷/|=+*<>]/g, " ").replace(/\s+/g, " ").trim();
const stamm = (w) => w.slice(0, Math.min(w.length, 6));
function woerter(name) {
  let n = String(name || "").split(/ — | – /)[0]; if (n.length < 8) n = String(name);
  return [...new Set(norm(n).split(" ").filter((w) => w.length >= 4 && !STOP.has(w) && !/^\d+$/.test(w)))].slice(0, 5);
}
function codes(name) {
  const s = String(name || ""), out = new Set();
  (s.match(/\b[a-z][a-z0-9]*(?:_[a-z0-9]+)+\b/g) || []).forEach((x) => out.add(x));
  (s.match(/\b[a-z]+\.[a-z_]+\b/g) || []).forEach((x) => { out.add(x); out.add(x.split(".").pop()); });
  const g = s.match(/\bGlied (\d)\b/); if (g) out.add(`g${g[1]}`);
  const k = s.match(/^Korrektur (\d+)\b/); if (k) out.add(`korr.${k[1]}`);
  return [...out];
}

// ---------------------------------------------------------------- navigateur
async function seiteOeffnen(browser, { width, height, dunkel, zweiD }) {
  const ctx = await browser.newContext({ viewport: { width, height }, colorScheme: dunkel ? "dark" : "light", deviceScaleFactor: 1 });
  const page = await ctx.newPage(); page.setDefaultTimeout(180000); const fehler = [];
  page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); });
  page.on("pageerror", (e) => fehler.push("pageerror: " + e.message + " @ " + String(e.stack || "").split("\n").slice(1, 4).join(" | ")));
  await page.route("https://cdn.jsdelivr.net/**", (r) => { const f = Object.keys(THREE_DATEIEN).find((x) => r.request().url().endsWith(x)); return f ? r.fulfill({ path: path.join(CDN, f), contentType: "text/javascript" }) : r.abort(); });
  await page.route(/fonts\.(googleapis|gstatic)\.com/, (r) => r.fulfill({ body: "", contentType: "text/css" }));
  await page.goto(`http://localhost:${PORT}/index.html`, { waitUntil: "load" });
  await page.waitForFunction(() => document.querySelector(".zw-kopf") || document.querySelector(".zs-fehler"), null, { timeout: 30000 });
  // V11 : la vue d'ouverture est le dessin 2D ; le banc mesure la ville entière, on y bascule donc d'abord
  if (zweiD) { await page.waitForFunction(() => window.ZS && document.querySelector(".es-ui"), null, { timeout: 20000 }); return { ctx, page, fehler }; }
  try { await page.waitForFunction(() => window.ZS && window.ZS.ganzeStadt && document.querySelector(".es-ui"), null, { timeout: 20000 }); await page.evaluate(() => window.ZS.ganzeStadt(true)); await page.waitForTimeout(800); } catch (e) { /* pas de vue 2D : rien à basculer */ }
  return { ctx, page, fehler };
}
async function ueberlauf(page) {
  return page.evaluate(() => {
    const vw = document.documentElement.clientWidth, raus = [];
    const geklippt = (el) => { for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o !== "visible") return true; } return false; };
    for (const el of document.body.querySelectorAll("*")) { const r = el.getBoundingClientRect(); if (r.width && r.right > vw + 1 && getComputedStyle(el).visibility !== "hidden" && !geklippt(el)) raus.push(`${el.tagName.toLowerCase()}.${String(el.className).slice(0, 40)} → ${Math.round(r.right)}`); }
    return { vw, scroll: document.documentElement.scrollWidth, raus: raus.slice(0, 8), n: raus.length };
  });
}

// la vue 2D, par ses boutons seulement : « Alles » (domaines → familles → éléments), le schéma de chaque élément et sa liste « Alle Verbindungen », les Szenarien joués
async function zweiDSammeln(page) {
  return page.evaluate(() => {
    const q = (s, r) => (r || document).querySelector(s), qa = (s, r) => [...(r || document).querySelectorAll(s)];
    const out = { wo: {}, lohn: [], offen: {}, links: {}, szen: [], familien: 0, bereiche: 0, zu: 0 };
    q(".es-bw button[data-bw=alles]").click();
    const nb = qa("#es-al-l button[data-bn]").length; out.bereiche = nb;
    for (let b = 0; b < nb; b += 1) {
      qa("#es-al-l button[data-bn]")[b].click(); const nf = qa("#es-al-l button[data-fam2]").length;
      for (let f = 0; f < nf; f += 1) {
        qa("#es-al-l button[data-fam2]")[f].click(); out.familien += 1;
        qa("#es-al-l button[data-lohn]").forEach((x) => { out.lohn.push(x.dataset.lohn); out.wo[x.dataset.lohn] = [b, f]; });
        const ids = qa("#es-al-l button[data-innen]").map((x) => x.dataset.innen);
        for (const id of ids) {
          out.wo[id] = [b, f]; const kn = qa("#es-al-l button[data-innen]").find((x) => x.dataset.innen === id); if (!kn) { out.offen[id] = false; continue; }
          kn.click(); const bild = q(".e2-innen .e2-i-svg"); out.offen[id] = !!bild && !!q(".e2-innen button[data-k]");
          const lk = q(".e2-innen button[data-links]");
          if (lk) { lk.click(); out.links[id] = qa(".e2-liste .e2-l-rolle button").map((x) => x.dataset.innen || x.dataset.lohn).filter(Boolean); const z = q(".e2-liste .e2-i-kopf button"); if (z) z.click(); } else out.links[id] = [];
          const zu = q(".e2-innen button[data-innen-zu]"); if (zu) zu.click(); if (!q(".e2-innen")) out.zu += 1;
        }
        q(".es-zur").click();
      }
      q(".es-zur").click();
    }
    // recherche : un mot donne des résultats et un résultat s'ouvre
    { const s = q("#es-al-q"); s.value = "ersatz"; s.dispatchEvent(new Event("input", { bubbles: true })); out.suche = qa("#es-al-l button[data-innen]").length; s.value = ""; s.dispatchEvent(new Event("input", { bubbles: true })); }
    q(".es-bw button[data-bw=szenario]").click();
    const ns = qa(".es-liste button[data-szen2]").length;
    for (let i = 0; i < ns; i += 1) {
      const kn = qa(".es-liste button[data-szen2]")[i], id = kn.dataset.szen2, titel = kn.textContent; kn.click(); const schritte = [];
      for (let k = 0; k < 80; k += 1) { schritte.push({ t: (q(".es-spiel") || {}).innerText || "", ids: qa(".es-spiel .es-bet button").map((x) => x.dataset.innen || x.dataset.lohn).filter(Boolean) }); const j = q(".es-spiel button[data-sp=ja]"); if (j) { j.click(); continue; } const w = q(".es-spiel button[data-sp=weiter]"); if (w && !w.disabled) w.click(); else break; }
      out.szen.push({ id, titel, schritte }); const z = q(".es-spiel button[data-sp=zu]"); if (z) z.click();
    }
    // « Einstellen » : chaque thème, chaque groupe, chaque réglage s'ouvre ; chaque réglage modifiable est essayé, enregistré, puis annulé (le moteur de l'exercice revient à zéro)
    { const o = { soll: (window.ZS_STELL || []).length, themen: 0, gruppen: 0, offen: 0, gespeichert: 0, abgelehnt: 0, schloss: 0, zurueck: 0, rest: -1 }; out.stell = o; const tab = q(".es-bw button[data-bw=einstellen]");
      if (tab) { try { localStorage.removeItem("planspiel-motor-1215b"); } catch (e) { /* */ } window.ZS.MOTOR.w = {}; window.ZS.MOTOR.v = []; tab.click(); o.fragen = qa("#es-st-l button[data-sthema], #es-st-l button[data-bw]").length; { const al = q("#es-st-l button[data-salle]"); if (al) al.click(); } const nt = qa("#es-st-l button[data-sthema]").length; o.themen = nt;
        for (let t = 0; t < nt; t += 1) { qa("#es-st-l button[data-sthema]")[t].click(); const ng = qa("#es-st-l button[data-sg]").length;
          for (let g = 0; g < ng; g += 1) { qa("#es-st-l button[data-sg]")[g].click(); o.gruppen += 1; const ks = qa("#es-st-l button[data-st]").map((x) => x.dataset.st);
            for (const k of ks) { const kn = qa("#es-st-l button[data-st]").find((x) => x.dataset.st === k); if (!kn) continue; kn.click(); if (!q(".es-al-t")) continue; o.offen += 1;
              const plus = q(".es-liste button[data-sv='1']"), sw = qa(".es-liste button[data-sw]").find((x) => x.getAttribute("aria-pressed") !== "true"), sd = q(".es-liste button[data-sd]");
              if (!sd) o.schloss += 1; else { if (plus) plus.click(); else if (sw) sw.click(); const gr = q("#es-st-w"); if (gr) gr.value = "Prüfung der Übung"; const d2 = q(".es-liste button[data-sd]"); if (d2) d2.click(); const ss = q(".es-liste button[data-ss]"); if (ss && !ss.disabled) { ss.click(); if (q(".es-st-nein")) o.abgelehnt += 1; else o.gespeichert += 1; } else o.abgelehnt += 1; }
              const z = qa(".es-liste button[data-st]").find((x) => x.dataset.st === ""); if (z) z.click(); }
            q(".es-zur").click(); }
          q(".es-zur").click(); }
        const vl = q(".es-liste button[data-sverlauf]"); if (vl) vl.click(); for (let i = 0; i < 5000; i += 1) { const z = q(".es-liste button[data-stz]"); if (!z) break; z.click(); o.zurueck += 1; }
        o.rest = Object.keys(window.ZS.MOTOR.w).length + window.ZS.MOTOR.v.length; } }
    // « Läuft allein » : la jauge des 5 niveaux, les Bereiche, les deux clés, les dossiers ; un niveau réglé sur le dessin puis annulé
    { const o = { stufen: 0, bereiche: 0, schluessel: 0, zuege: 0, gestellt: false, nein5: "", bereich: false, rest: -1 }; out.selbst = o; const tab = q(".es-bw button[data-bw=selbst]");
      if (tab) { window.ZS.MOTOR.w = {}; window.ZS.MOTOR.v = []; tab.click(); const kl = (sel) => { const e = q(sel); if (e) e.dispatchEvent(new MouseEvent("click", { bubbles: true })); return !!e; };
        o.stufen = qa('#e2-sl-skala [data-sl^="g:"]').length; o.bereiche = qa("#e2-sl-ber [data-e2b]").length; o.schluessel = qa('#e2-sl-skala [data-sl^="s:"]').length; o.zuege = qa("#e2-sl-zug [data-zug]").length;
        kl('[data-sl="g:3"]'); kl('[data-sl="ja"]'); o.gestellt = window.ZS.MOTOR.w["selbst.global"] === 3;
        kl('[data-sl="g:5"]'); o.nein5 = (q("#e2-sl-skala").textContent.match(/Stufe 5 ist[^.]*\./) || [""])[0];
        kl('[data-sl="b:planung:2"]'); kl('[data-sl="ja"]'); o.bereich = window.ZS.MOTOR.w["selbst.bereich.planung"] === 2;
        kl('.e2n[data-e="prof.verwaltung"]'); o.ort = !!q(".es-ui [data-slabl]"); const ab = q(".es-ui [data-slabl]"); if (ab) ab.click(); o.ablauf = !!q(".es-ui .es-sl-s");
        window.ZS.MOTOR.w = {}; window.ZS.MOTOR.v = []; try { localStorage.removeItem("planspiel-motor-1215b"); } catch (e) { /* */ } o.rest = 0; } }
    out.tabs = qa(".es-bw button[data-bw]").map((x) => x.dataset.bw);
    return out;
  });
}

// collecte de tout ce que la ville sait d'elle-même
async function sammeln(page) {
  return page.evaluate(() => {
    const Z = window.ZS, A = window.PlanspielAdapter, ctx = { A, S: {}, ZS: Z };
    if (!Z.PLATZ.size) Z.plaetzeSammeln(ctx);
    const ids = new Set([...Z.PLATZ.keys(), ...Z.OBJ.keys()].filter((x) => !String(x).startsWith("_")));
    const labK = {}; document.querySelectorAll(".zs-lab").forEach((l) => { const k = l.dataset.k; if (k) { ids.add(k); labK[k] = (labK[k] || "") + " " + l.textContent; } });
    const lohnIds = new Set(); for (const [id, objs] of Z.OBJ) if (objs.some((o) => o.userData.lohn)) lohnIds.add(id);
    document.querySelectorAll(".zs-lab.lohn[data-k]").forEach((l) => lohnIds.add(l.dataset.k));
    const R = {};
    for (const id of ids) {
      let info = null, von = null; const bez = new Set(), fremd = new Set();
      for (const s of Z.SCHICHTEN) {
        if (!info && s.info) { try { const r = s.info(id, ctx); if (r) { info = r; von = s.name; } } catch (e) { /* */ } }
        if (s.bezug) { try { (s.bezug(id, ctx) || []).forEach((x) => { bez.add(x); if (s.name !== "wechsel") fremd.add(x); }); } catch (e) { /* */ } }
      }
      const i = info || {};
      const text = [i.name, i.art, i.gruppe, i.satz, i.zustandText, i.schluessel, i.datei, i.funktion, ...(i.fakten || []).flat(), labK[id] || ""].filter(Boolean).join(" | ");
      R[id] = { schicht: von, name: i.name || null, satz: i.satz || null, text, bezug: [...bez].filter((x) => x !== id), fremd: [...fremd].filter((x) => x !== id), klick: Z.OBJ.has(id) || !!labK[id], lohn: lohnIds.has(id) || !!i.lohn, register: i.register || [], zustand: i.zustand || null };
    }
    const lauf = (Z.SZENARIEN || []).map((s) => ({ id: s.id, titel: s.titel, schritte: s.schritte.map((x) => ({ t: x.t, text: x.text, licht: x.licht || [], effekte: x.effekte || [] })) }));
    const wechsel = (Z.WECHSEL || []).map((w) => ({ id: w.id, inv: w.inv, name: w.name, status: w.status, bei: w.bei || null, fehlt: w.fehlt || null, von: w.vonId, nach: w.nachIds }));
    return { R, lauf, wechsel, schichten: Z.SCHICHTEN.map((s) => s.name), seitentext: document.body.innerText, zoom: document.querySelectorAll("[data-zoom]").length, sicht: ["leitstand", "mein", "regler"].filter((b) => window.ZS && ZS.BLICKE && ZS.BLICKE[b]).length, ketten: (window.PlanspielAdapter && PlanspielAdapter.ketten ? PlanspielAdapter.ketten() : []).map((k) => k.code || k.id || k.key), plaene: document.querySelectorAll("[data-plan]").length, ansicht: document.querySelectorAll("[data-ansicht]").length };
  });
}

(async () => {
  await new Promise((r) => server.listen(PORT, r));
  const browser = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] });
  const fehler = [], captures = [];
  const cap = async (page, name) => { const p = path.join(AUS, name); await page.screenshot({ path: p, timeout: 180000 }); captures.push(p); };

  // --- 1440 sombre : données, FPS, vue Abhängigkeiten
  // V16 : la preuve porte sur la vue 2D ; la ville 3D n'est plus mesurée que sur demande (--3d). Son code reste dans le dépôt.
  const DREI = process.argv.includes("--3d");
  const H = await seiteOeffnen(browser, { width: 1440, height: 900, dunkel: true, zweiD: !DREI });
  await H.page.waitForTimeout(DREI ? 6000 : 2500);
  const fps = !DREI ? 0 : await H.page.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(); const f = () => { n += 1; if (performance.now() - t0 < 3000) requestAnimationFrame(f); else res(n / ((performance.now() - t0) / 1000)); }; requestAnimationFrame(f); }));
  const gedrosselt = !DREI ? null : await H.page.evaluate(() => window.ZS.gedrosselt());
  const meshes = !DREI ? { m: 0, je: {}, stat: null } : await H.page.evaluate(() => { let m = 0; const e = [...window.ZS.OBJ.values()][0]; let s = e && e[0]; while (s && s.parent) s = s.parent; const je = {}; if (s) s.traverse((o) => { if (o.isMesh || o.isLine || o.isInstancedMesh) { m += 1; let g = o; while (g.parent && g.parent.parent && g.parent.parent.parent) g = g.parent; const n = g.name || "?"; je[n] = (je[n] || 0) + 1; } }); return { m, je, stat: window.ZS.STAT ? JSON.stringify({ vorher: window.ZS.STAT.vorher, meshes: window.ZS.STAT.nachher, zeichnungen: window.ZS.STAT.zeichnungen }) : null }; });
  await cap(H.page, "stadt-1440-dunkel.png");
  const daten = await sammeln(H.page);
  if (DREI) { await H.page.evaluate(() => document.querySelector('[data-ansicht="abh"]').click()); await H.page.waitForTimeout(1500); await cap(H.page, "stadt-1440-abhaengigkeiten.png"); }
  // un clic sur une Wechselwirkung (si dessinée) : le panneau s'ouvre
  const wwKlick = !DREI ? null : await H.page.evaluate(() => { const l = document.querySelector('.zs-lab[data-k^="ww."]'); if (!l) return null; l.click(); return l.dataset.k; });
  let wwPanel = null; if (wwKlick) { await H.page.waitForTimeout(800); wwPanel = await H.page.evaluate(() => (document.querySelector("#zs-karte:not([hidden])") || document.querySelector("#zs-panel.offen") || {}).innerText || null); await cap(H.page, "stadt-1440-wechsel-panel.png"); }
  // plan 2D
  if (DREI) { await H.page.keyboard.press("Escape"); await H.page.evaluate(() => document.querySelector('[data-modus="plan"]').click()); await H.page.waitForTimeout(800); }
  const plan = !DREI ? { k: [], lohn: 0, platz: 0 } : await H.page.evaluate(() => ({ k: [...document.querySelectorAll(".pp[data-k]")].map((x) => x.dataset.k), lohn: document.querySelectorAll(".pp[aria-disabled]").length, platz: [...window.ZS.PLATZ.keys()].filter((x) => !x.startsWith("_")).length }));
  if (DREI) await cap(H.page, "stadt-1440-plan.png");
  fehler.push(...H.fehler.map((f) => "1440 dunkel: " + f));
  const ueb = {}; ueb["1440 dunkel"] = await ueberlauf(H.page); await H.ctx.close();

  for (const [w, h, dunkel] of DREI ? [[1440, 900, false], [390, 844, false], [390, 844, true]] : []) {
    const S = await seiteOeffnen(browser, { width: w, height: h, dunkel }); await S.page.waitForTimeout(3500);
    const key = `${w} ${dunkel ? "dunkel" : "hell"}`; ueb[key] = await ueberlauf(S.page);
    await cap(S.page, `stadt-${w}-${dunkel ? "dunkel" : "hell"}.png`); fehler.push(...S.fehler.map((f) => key + ": " + f)); await S.ctx.close();
  }
  // --- la vue 2D (celle que la Chefin voit) : tout ce qui est listé dans « Alles », chaque schéma ouvert, chaque Szenario joué
  const ZD = {};
  for (const [w, h] of [[1440, 900], [390, 844]]) { const S = await seiteOeffnen(browser, { width: w, height: h, dunkel: true, zweiD: true }); await S.page.waitForTimeout(2500); ZD[w] = await zweiDSammeln(S.page); ZD[w].ueb = await ueberlauf(S.page); ZD[w].fehler = S.fehler.slice(); if (w === 1440) await cap(S.page, "zweid-1440.png"); await S.ctx.close(); }
  await browser.close(); server.close();

  // ---------------------------------------------------------------- évaluation
  const R = daten.R, IDS = Object.keys(R);
  const letzte = new Map(); for (const id of IDS) { const k = id.toLowerCase().split(".").pop(); if (!letzte.has(k)) letzte.set(k, []); letzte.get(k).push(id); letzte.set(id.toLowerCase(), [id]); }
  const TXT = IDS.map((id) => ({ id, t: norm(R[id].text), n: norm(R[id].name) }));
  const ALLES = norm(daten.seitentext + " " + TXT.map((x) => x.t).join(" ") + " " + daten.lauf.map((s) => s.titel + " " + s.schritte.map((x) => x.text).join(" ")).join(" "));
  const schichtVon = (id) => (R[id] && R[id].schicht) || (PRAEFIX_SCHICHT.find(([re]) => re.test(id)) || [0, "?"])[1];

  function textTreffer(name) {
    const w = woerter(name); if (!w.length) return [];
    const st = w.map(stamm), need = w.length === 1 ? 1 : w.length === 2 ? 2 : Math.ceil(w.length * 0.67);
    const hits = [];
    for (const x of TXT) { const quelle = w.length === 1 ? x.n : x.t; const n = st.filter((s) => quelle.includes(s)).length; if (n >= need) hits.push([x.id, n]); }
    return hits.sort((a, b) => b[1] - a[1]).slice(0, 12).map((h) => h[0]);
  }
  const EL = new Map();
  for (const e of INV.elemente) {
    let wie = null, ids = [];
    const ref = TXT.filter((x) => x.t.includes(e.id.toLowerCase())).map((x) => x.id);
    if (ref.length) { wie = "id"; ids = ref; }
    if (!wie) { for (const [k, v] of Object.entries(TABELLE)) if (e.name.includes(k)) { const da = v.filter((x) => R[x]); if (da.length) { wie = "table"; ids = da; break; } } }
    if (!wie) { const c = codes(e.name).flatMap((k) => letzte.get(k.toLowerCase()) || []); const asc = (e.name.match(/^([A-Z]{1,3}\d+[a-z]?) · /) || [])[1];
      if (asc) IDS.filter((id) => id.toLowerCase() === `as.${asc.toLowerCase()}` || norm(R[id].name).startsWith(asc.toLowerCase() + " ")).forEach((id) => c.push(id));
      if (!c.length) codes(e.name).filter((k) => k.length >= 6 && k.includes("_")).forEach((k) => TXT.filter((x) => x.t.includes(k)).slice(0, 6).forEach((x) => c.push(x.id)));
      if (c.length) { wie = "code"; ids = [...new Set(c)]; } }
    if (!wie) { const t = textTreffer(e.name); if (t.length) { wie = "texte"; ids = t; } }
    EL.set(e.id, { e, wie, ids });
  }
  const bez = (a, b) => (R[a] && R[a].bezug.includes(b)) || (R[b] && R[b].bezug.includes(a));
  const lauf = daten.lauf;
  const WW = [];
  for (const w of INV.wechselwirkungen) {
    const V = w.von.flatMap((x) => (EL.get(x) || {}).ids || []), N = w.nach.flatMap((x) => (EL.get(x) || {}).ids || []);
    let wie = null;
    if (TXT.some((x) => x.t.includes(w.id.toLowerCase()))) wie = "id";
    if (!wie && V.length && N.length) {
      outer: for (const a of V) for (const b of N) { if (a === b || bez(a, b)) { wie = "bezug"; break outer; } }
      if (!wie) for (const s of lauf) for (const st of s.schritte) { const l = new Set([...st.licht, ...st.effekte.flatMap((f) => [f.von, f.nach])]); if (V.some((a) => l.has(a)) && N.some((b) => l.has(b))) { wie = "scénario"; break; } }
    }
    if (!wie && (w.draht ? IDS.some((id) => id.toLowerCase().endsWith("." + w.draht.toLowerCase())) : false)) wie = "code";
    if (!wie) { const t = textTreffer(w.was); if (t.length && V.length + N.length > 0 && t.some((x) => V.includes(x) || N.includes(x) || x.startsWith("ww."))) wie = "texte"; }
    const fam = [...new Set([...w.von, ...w.nach].map((x) => FAMILIE_SCHICHT[((EL.get(x) || {}).e || {}).familie] || "?"))];
    WW.push({ w, wie, V, N, schicht: fam.length > 1 ? "wechsel" : fam[0], fehltEnde: [...w.von, ...w.nach].filter((x) => !(EL.get(x) || {}).wie) });
  }
  // candidats pour la couche wechsel : interactions entre deux couches, que les AUTRES couches ne relient pas
  const stark = (eid) => { const x = EL.get(eid); return x && x.wie && x.wie !== "texte" ? x.ids.filter((i) => R[i] && R[i].schicht !== "wechsel") : x && x.wie === "texte" ? x.ids.filter((i) => R[i] && R[i].schicht === FAMILIE_SCHICHT[x.e.familie]).slice(0, 1) : []; };
  const fremdBez = (a, b) => (R[a] && R[a].fremd.includes(b)) || (R[b] && R[b].fremd.includes(a));
  const KAND = [];
  for (const x of WW) {
    if (x.w.draht) continue;
    const V = x.w.von.flatMap(stark), N = x.w.nach.flatMap(stark); if (!V.length || !N.length) continue;
    const v = V[0], n = [...new Set(N.filter((b) => schichtVon(b) !== schichtVon(v)))].slice(0, 3); if (!n.length) continue;
    if (n.every((b) => fremdBez(v, b))) continue;
    let imLauf = false; for (const s of lauf) for (const st of s.schritte) { const l = new Set([...st.licht, ...st.effekte.flatMap((f) => [f.von, f.nach])]); if (l.has(v) && n.some((b) => l.has(b))) imLauf = true; }
    if (imLauf) continue;
    KAND.push({ i: x.w.id, g: x.w.gruppe, von: v, nach: n, was: x.w.was, aus: x.w.ausloeser, st: x.w.status, z: x.w.zeichnung, q: x.w.quelle });
  }
  fs.writeFileSync(path.join(AUS, "wechsel-kandidaten.json"), JSON.stringify(KAND, null, 1));
  // interactions dont les deux bouts sont dans la ville mais pas reliés : la liste exacte, pour la couche « verbindung »
  const OFFEN = WW.filter((x) => !x.wie && !x.w.draht && x.V.length && x.N.length).map((x) => {
    const v = x.w.von.flatMap(stark), n = x.w.nach.flatMap(stark); const a = (v[0] || x.V[0]), b = (n.find((y) => y !== a) || x.N.find((y) => y !== a));
    return { inv: x.w.id, gruppe: x.w.gruppe, was: String(x.w.was), von: a, nach: b };
  }).filter((x) => x.von && x.nach);
  fs.writeFileSync(path.join(AUS, "verbinden.json"), JSON.stringify(OFFEN, null, 1));
  const SZ = INV.szenarien.map((s) => { const w = woerter(s.name.replace(/^Propagation \d+ — /, "")); const st = w.map(stamm); const need = Math.max(1, Math.ceil(st.length * 0.6));
    const t = lauf.find((x) => st.filter((k) => norm(x.titel).includes(k)).length >= need || x.schritte.some((y) => st.length && st.every((k) => norm(y.t + " " + y.text).includes(k)))); return { s, ok: !!t, wo: t ? t.titel : null }; });
  const EB = INV.ebenen.map((x) => ({ x, ok: textTreffer(x.name).length > 0 || (x.id === "EB-01" && daten.zoom === 4) || (x.id === "EB-11" && daten.sicht === 3 && daten.plaene === 3) }));
  const PH = INV.phasen.map((p) => { const c = codes(p.name).concat(p.art === "umsetzung" ? [`schritt.${(p.name.match(/\d+/) || [])[0]}`] : []); const id = c.find((k) => R[k] || letzte.has(k)); return { p, ok: !!id || textTreffer(p.name + " " + p.text).length > 0, wo: id || null }; });
  const WO = INV.woerter.map((x) => { if (x.art !== "pflicht") return { x, ok: null }; const kern = norm(String(x.wort).split(/ ; | \(|—/)[0]).replace(/\bx von y\b|\bn\b/g, "").trim(); const st = kern.split(" ").filter((y) => y.length > 2).map(stamm); return { x, ok: st.length ? st.every((k) => ALLES.includes(k)) : null }; });

  // ---- la même preuve, mais par la vue 2D : un élément compte s'il est listé dans « Alles » et que son schéma s'ouvre ; une interaction si le dessin 2D la montre
  const zweiD = {};
  for (const [w, z] of Object.entries(ZD)) {
    const da = (id) => !!z.wo[id], auf = (id) => z.offen[id] === true || z.lohn.includes(id), L = (a, b) => (z.links[a] || []).includes(b);
    const el2 = new Map(); for (const [k, x] of EL) el2.set(k, x.wie ? x.ids.filter((id) => da(id) && auf(id)) : []);
    const ww2 = WW.map((x) => {
      const V = x.w.von.flatMap((k) => el2.get(k) || []), N = x.w.nach.flatMap((k) => el2.get(k) || []);
      if (TXT.some((t) => t.t.includes(x.w.id.toLowerCase()) && da(t.id) && auf(t.id))) return "id";
      for (const a of V) for (const b of N) if (a === b || L(a, b) || L(b, a)) return "schéma";
      for (const s of z.szen) for (const st of s.schritte) if (V.some((a) => st.ids.includes(a)) && N.some((b) => st.ids.includes(b))) return "szenario";
      if (x.w.draht && IDS.some((id) => id.toLowerCase().endsWith("." + x.w.draht.toLowerCase()) && da(id) && auf(id))) return "code";
      const t = textTreffer(x.w.was).filter((id) => da(id) && auf(id)); if (t.length && V.length + N.length > 0 && t.some((id) => V.includes(id) || N.includes(id) || id.startsWith("ww."))) return "texte";
      return null; });
    const sz2 = SZ.map((x) => { const st = woerter(x.s.name.replace(/^Propagation \d+ — /, "")).map(stamm), need = Math.max(1, Math.ceil(st.length * 0.6)); return z.szen.some((y) => st.filter((k) => norm(y.titel).includes(k)).length >= need || y.schritte.some((q) => st.length && st.every((k) => norm(q.t).includes(k)))); });
    const fehltIds = IDS.filter((id) => !da(id)), nichtAuf = Object.keys(z.wo).filter((id) => !auf(id));
    zweiD[w] = { el: [...el2.values()].filter((l) => l.length).length, elFehlt: [...EL.values()].filter((x) => !(el2.get(x.e.id) || []).length).map((x) => `${x.e.id} (${x.wie}: ${x.ids.slice(0, 3).join(", ")})`), ww: ww2.filter(Boolean).length, wwFehlt: WW.filter((x, i) => !ww2[i]).map((x) => `${x.w.id} (${x.wie})`), wie: ww2.reduce((o, k) => { if (k) o[k] = (o[k] || 0) + 1; return o; }, {}),
      sz: sz2.filter(Boolean).length, gelistet: Object.keys(z.wo).length, lohn: z.lohn.length, geoeffnet: Object.values(z.offen).filter(Boolean).length, nichtAuf, zu: z.zu, fehltIds, familien: z.familien, bereiche: z.bereiche, suche: z.suche, szen: z.szen.length, fehler: z.fehler, ueb: z.ueb, tabs: z.tabs, stell: z.stell, selbst: z.selbst };
  }
  for (const [w, z] of Object.entries(ZD)) { fehler.push(...z.fehler.map((f) => `2D ${w}: ${f}`)); ueb[`2D ${w}`] = z.ueb; }
  fs.writeFileSync(path.join(AUS, "zweid.json"), JSON.stringify(zweiD, null, 1));

  // comptes
  const zaehl = (re) => IDS.filter((id) => re.test(id)).length;
  const hat = (re, s) => TXT.some((x) => re.test(x.id) && x.t.includes(s));
  const COUNTS = [
    ["Glieder g1…g7", 7, zaehl(/^g[1-7]$/), "kette"], ["Bedingungen bed.*", 8, zaehl(/^bed\.(?!gleis$)[a-z_]+$/), "kette"], ["Funktionen fn.*", 17, zaehl(/^fn\.[a-z_]+$/), "netz"], ["Abläufe abl.*", 53, zaehl(/^abl\.[a-z_0-9]+$/), "netz"],
    ["Signale sig.*", 46, zaehl(/^sig\.(?!ohne$|licht$)[a-z_0-9:]+$/), "netz"], ["Starter start.*", 8, zaehl(/^start\./), "netz"], ["Profile prof.* (15)", 15, IDS.filter((id) => /^prof\./.test(id) && !/^prof\.(mitarbeiter|sakra|cockpit)$/.test(id)).length, "kette"],
    ["Module mod.* (+ mod.konzept)", 72, zaehl(/^mod\.(?!konzept$)/), "netz"], ["Bereiche ber.*", 9, zaehl(/^ber\./), "netz"], ["Katalog 1535 (kat)", 1535, hat(/^kat/, "1535") || hat(/^kat/, "1.535") ? 1535 : 0, "kern"], ["Organe org.*", 7, zaehl(/^org\.[a-z_]+$/), "kern"],
    ["Anschlüsse anschl.*", 7, zaehl(/^anschl\.\d+$/), "kern"], ["Fähigkeiten faehig.*", 12, zaehl(/^faehig\.[a-z0-9_]+$/), "kern"],
    ["Assistenten as.*", 184, zaehl(/^as\./), "kern"], ["Handlungsketten kette.<code>", 10, (daten.ketten || []).filter((c) => IDS.includes(`kette.${c}`)).length, "kette"], ["Ereignisse ev.*", 8, zaehl(/^ev\./), "netz"], ["Umsetzungsschritte schritt.*", 8, zaehl(/^schritt\.\d+$/), "netz"],
    ["Korrekturen korr.*", 15, zaehl(/^korr\.\d+$/), "netz"], ["Zoomstufen = 4 Geschwindigkeiten [data-zoom]", 4, daten.zoom, "seite"], ["Blicke (ZS.BLICKE)", 3, daten.sicht, "seite"], ["Pläne", 3, daten.plaene, "seite"], ["Ausnahmen aus.<n>", null, zaehl(/^aus\.\d+$/), "kern"],
    ["Verteilregeln kat.regel.*", 11, zaehl(/^kat\.regel\./), "kern"], ["Autonomie auto.*", 5, zaehl(/^auto\.\d$/), "kern"], ["Phasen phase.*", null, zaehl(/^phase\./), "netz"], ["Schutz schutz.*", null, zaehl(/^schutz\./), "netz"], ["Wechselwirkungen ww.*", null, zaehl(/^ww\./), "wechsel"],
  ];

  // clic : satz + registre
  const klick = IDS.filter((id) => R[id].klick);
  const ohneSatz = klick.filter((id) => !R[id].satz), ohneReg = klick.filter((id) => !REG[id]);
  const planFehlt = !DREI ? [] : IDS.filter((id) => daten.R[id] && !plan.k.includes(id) && !R[id].lohn).filter((id) => id && !id.startsWith("_"));
  const proSchicht = (liste) => { const o = {}; liste.forEach((id) => { const s = schichtVon(id); (o[s] = o[s] || []).push(id); }); return o; };

  // ---------------------------------------------------------------- PRUEFUNG.md
  const ok = (b) => (b === null ? "à vérifier" : b ? "OK" : "MANQUE");
  const zeilen = [];
  const gruppen = (liste, key) => { const g = new Map(); liste.forEach((x) => { const k = key(x); if (!g.has(k)) g.set(k, []); g.get(k).push(x); }); return g; };
  const elG = gruppen([...EL.values()], (x) => `${x.e.familie} · ${x.e.gruppe}`);
  const wwG = gruppen(WW, (x) => x.w.gruppe);
  const eOK = [...EL.values()].filter((x) => x.wie).length, wOK = WW.filter((x) => x.wie).length;
  const sOK = SZ.filter((x) => x.ok).length, ebOK = EB.filter((x) => x.ok).length, phOK = PH.filter((x) => x.ok).length;
  const woP = WO.filter((x) => x.ok !== null), woOK = woP.filter((x) => x.ok).length;
  const cOK = COUNTS.filter(([, s, f]) => s == null || f === s).length;
  const ubOK = Object.values(ueb).every((u) => u.n === 0 && u.scroll <= u.vw);
  const gez = daten.wechsel.filter((w) => w.status === "gezeichnet");

  zeilen.push(`# Planspiel-Maquette — banc « rien ne manque » (PRUEFUNG)`, ``,
    `Généré par \`scripts/planspiel-1215/stadt-pruefen.cjs\` le ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC. Base : \`inventar/inventar.json\` (${INV.elemente.length} éléments, ${INV.wechselwirkungen.length} interactions dont ${INV.draehte.length} Drähte, ${INV.szenarien.length} scénarios, ${INV.ebenen.length} hiérarchies, ${INV.phasen.length} phases, ${INV.woerter.length} mots).`,
    `Couches présentes : ${daten.schichten.join(", ")} (fichiers : ${SCHICHT_DATEIEN.join(", ")}). Ids dans la ville : ${IDS.length} (cliquables : ${klick.length}).`, ``,
    `## Résumé`, ``,
    `**Éléments ${eOK}/${INV.elemente.length} · interactions ${wOK}/${INV.wechselwirkungen.length} · scénarios ${sOK}/${SZ.length} · hiérarchies ${ebOK}/${EB.length} · phases ${phOK}/${PH.length} · mots obligatoires ${woOK}/${woP.length} · comptes ${cOK}/${COUNTS.length} · erreurs console ${fehler.length} · débordement ${ubOK ? "aucun" : "OUI"} · plan 2D ${planFehlt.length ? planFehlt.length + " ids absents" : "complet"} · FPS 1440 ${fps.toFixed(1)}${gedrosselt ? " (animations coupées : < 30 img/s)" : ""}.**`, ``,
    `Comment un élément est « trouvé » : (id) l'id d'inventaire est cité dans un info() ; (table) table de correspondance du banc ; (code) un code du nom (snake_case, Glied n, Korrektur n, code d'assistant) est le dernier segment d'un id ; (texte) les mots du nom se lisent dans un même info() ou une même étiquette. Une interaction est trouvée si ses deux bouts sont trouvés et reliés (bezug d'une couche, ou un même pas de scénario), ou si son id / son texte est dans une Wechselwirkung. « texte » est une preuve faible : à confirmer à l'œil.`, ``);

  zeilen.push(`## 0. La preuve par la vue 2D (celle que la Chefin voit)`, ``,
    `**Passage de la preuve de la 3D à la 2D (15.12., décision REPRISE).** Jusqu'à la V15, l'inventaire était prouvé sur la ville 3D. La Chefin a écarté la 3D ; elle n'est plus montrée. Le banc a mesuré les deux vues côte à côte une dernière fois (3D : 914/914 · 706/706 ; 2D : 914/914 · 706/706 en 390 et en 1440), puis la 3D a été retirée du banc. Son code reste dans le dépôt, sans bouton ; \`--3d\` la mesure encore si besoin.`, ``,
    `Depuis la V16, la preuve d'inventaire porte sur le dessin 2D (décision REPRISE) : un élément compte s'il est listé dans « Alles » (domaine → famille) et que son schéma s'ouvre par un clic ; une interaction compte si le dessin 2D la montre (id cité dans un élément ouvrable, lien dans « Alle Verbindungen » d'un schéma, étape d'un Szenario joué, code du Draht, ou texte). Les éléments de paie sont listés, grisés, sans lien (règle).`, ``,
    `| Mesure | ${Object.keys(zweiD).join(" | ")} | Attendu |`, `|---|${Object.keys(zweiD).map(() => "---|").join("")}---|`,
    ...[["Éléments de l'inventaire atteints et ouvrables", (z) => z.el, INV.elemente.length], ["Interactions de l'inventaire montrées", (z) => z.ww, INV.wechselwirkungen.length], ["… dont par : " , (z) => Object.entries(z.wie).map(([k, v]) => `${k} ${v}`).join(" · "), "—"], ["Scénarios jouables (Blickwinkel « Szenarien »)", (z) => `${z.sz} (${z.szen} listés)`, SZ.length],
      ["Ids listés dans « Alles »", (z) => `${z.gelistet} (${z.bereiche} domaines, ${z.familien} familles)`, IDS.length], ["Schémas ouverts par clic, puis refermés", (z) => `${z.geoeffnet} · refermés ${z.zu}`, "tous sauf paie"], ["Paie : listée, grisée, sans lien", (z) => z.lohn, "—"], ["Recherche « ersatz » : résultats", (z) => z.suche, "> 0"],
      ["Réglages et gestes (« Einstellen ») ouverts par clic", (z) => `${z.stell.offen} (${z.stell.themen} thèmes, ${z.stell.gruppen} groupes)`, Object.values(zweiD)[0].stell.soll], ["… réglés puis enregistrés · refusés par une règle · sous cadenas", (z) => `${z.stell.gespeichert} · ${z.stell.abgelehnt} · ${z.stell.schloss}`, "somme = tous"], ["… annulés un par un (« Rückgängig ») ; reste dans le moteur de l'exercice", (z) => `${z.stell.zurueck} ; reste ${z.stell.rest}`, "reste 0"],
      ["Erreurs de console", (z) => z.fehler.length, 0], ["Débordement horizontal", (z) => z.ueb.n, 0]].map(([n, f, s]) => `| ${n} | ${Object.values(zweiD).map(f).join(" | ")} | ${s} |`), ``);
  for (const [w, z] of Object.entries(zweiD)) { if (z.elFehlt.length) zeilen.push(`Éléments non atteints en 2D (${w}) : ${z.elFehlt.slice(0, 40).join(" ; ")}`, ``); if (z.wwFehlt.length) zeilen.push(`Interactions non montrées en 2D (${w}) : ${z.wwFehlt.slice(0, 60).join(" ; ")}`, ``); if (z.fehltIds.length) zeilen.push(`Ids de la ville absents de « Alles » (${w}) : ${z.fehltIds.length} — ${z.fehltIds.slice(0, 40).join(", ")}`, ``); if (z.nichtAuf.length) zeilen.push(`Ids listés dont le schéma ne s'ouvre pas (${w}) : ${z.nichtAuf.slice(0, 40).join(", ")}`, ``); if (z.fehler.length) zeilen.push(`Erreurs (${w}) : ${z.fehler.slice(0, 5).map((f) => "`" + f.slice(0, 200).replace(/`/g, "'") + "`").join(" ; ")}`, ``); }

  zeilen.push(`## 1. Contrôles techniques`, ``, `| Contrôle | Attendu | Trouvé | État |`, `|---|---|---|---|`,
    `| Erreurs de console (5 pages) | 0 | ${fehler.length} | ${ok(!fehler.length)} |`,
    `| Ids cliquables avec info().satz | ${klick.length} | ${klick.length - ohneSatz.length} | ${ok(!ohneSatz.length)} |`,
    `| Ids cliquables dans le registre (element-motor.json construit, ${Object.keys(REG).length} entrées) | ${klick.length} | ${klick.length - ohneReg.length} | ${ok(!ohneReg.length)} |`,
    ...(DREI ? [`| Plan 2D : tous les ids placés | ${plan.platz} | ${plan.k.length + plan.lohn} (dont ${plan.lohn} paie sans lien) | ${ok(plan.k.length + plan.lohn >= plan.platz)} |`] : []),
    ...Object.entries(ueb).map(([k, u]) => `| Débordement horizontal ${k} | 0 | ${u.n}${u.raus.length ? " : " + u.raus.slice(0, 3).join(" ; ").replace(/\|/g, "/") : ""} | ${ok(u.n === 0 && u.scroll <= u.vw)} |`),
    ...(DREI ? [`| FPS moyen 1440 (après 6 s, sur 3 s, swiftshader logiciel) | ≥ 30 visé | ${fps.toFixed(1)} | ${fps >= 30 ? "OK" : "LENT (rendu logiciel)"} |`] : []),
    `| fps à mesurer sur machine réelle (GPU) — vérifié à l'intégration (décision REPRISE) ; ici, une animation fautive s'arrête seule, sans erreur | ≥ 30 à 1440 | à mesurer | OUVERT |`,
    ...(DREI ? [`| Meshes et lignes dans la scène | < 3000 visé | ${meshes.m} (${Object.entries(meshes.je).map(([k, v]) => k + " " + v).join(" · ")}) | ${meshes.m < 3000 ? "OK" : "LOURD"} |`] : []),
    ...(DREI ? [`| ZS.STAT (fusion des maillages immobiles par kern.js) | — | ${meshes.stat || "—"} | info |`] : []),
    ...(DREI ? [`| Clic sur une Wechselwirkung → panneau | ouvert | ${wwKlick ? (wwPanel ? wwKlick + " ouvert" : wwKlick + " fermé") : "aucune ww dessinée"} | ${ok(!!wwPanel)} |`] : [`| Ville 3D | — | plus montrée ni mesurée (code conservé ; option --3d pour la mesurer) | info |`]), ``);
  if (fehler.length) zeilen.push("Erreurs :", "", ...[...new Set(fehler)].slice(0, 15).map((f) => "- `" + f.slice(0, 220).replace(/`/g, "'") + "`"), "");

  zeilen.push(`## 2. Comptes`, ``, `| Élément | Attendu | Trouvé | État |`, `|---|---|---|---|`, ...COUNTS.map(([n, s, f]) => `| ${n} | ${s == null ? "—" : s} | ${f} | ${s == null ? "info" : ok(f === s)} |`), ``);

  zeilen.push(`## 3. Éléments de l'inventaire, par famille`, ``, `| Famille · groupe | Attendu | Trouvé | id/table/code | texte | État |`, `|---|---|---|---|---|---|`);
  for (const [k, l] of elG) { const f = l.filter((x) => x.wie).length, s = l.filter((x) => x.wie && x.wie !== "texte").length; zeilen.push(`| ${k} | ${l.length} | ${f} | ${s} | ${f - s} | ${f === l.length ? "OK" : "MANQUE " + (l.length - f)} |`); }
  zeilen.push(``, `## 4. Interactions de l'inventaire, par groupe (Drähte regroupés)`, ``, `| Groupe | Attendu | Trouvé | État |`, `|---|---|---|---|`);
  for (const [k, l] of wwG) { const f = l.filter((x) => x.wie).length; zeilen.push(`| ${k} | ${l.length} | ${f} | ${f === l.length ? "OK" : "MANQUE " + (l.length - f)} |`); }
  zeilen.push(``, `## 5. Scénarios, hiérarchies, phases, mots`, ``, `| Item | Attendu | Trouvé | État |`, `|---|---|---|---|`,
    ...SZ.map((x) => `| ${x.s.id} ${x.s.name.slice(0, 70).replace(/\|/g, "/")} | 1 | ${x.wo ? "« " + x.wo + " »" : "—"} | ${ok(x.ok)} |`),
    ...EB.map((x) => `| ${x.x.id} ${x.x.name.replace(/\|/g, "/")} | 1 | ${x.ok ? 1 : 0} | ${ok(x.ok)} |`),
    ...[...gruppen(PH, (x) => x.p.art)].map(([k, l]) => `| Phasen · ${k} | ${l.length} | ${l.filter((x) => x.ok).length} | ${l.every((x) => x.ok) ? "OK" : "MANQUE " + l.filter((x) => !x.ok).length} |`),
    `| Mots obligatoires (pflicht) dans la page ou un info() | ${woP.length} | ${woOK} | ${woOK === woP.length ? "OK" : "MANQUE " + (woP.length - woOK)} |`,
    `| Interdits / forme / règles (${WO.length - woP.length}) | — | — | à vérifier à l'œil |`, ``);

  zeilen.push(`## 6. Couche wechsel — interactions entre quartiers`, ``, `${W_TXT()}`, ``);
  function W_TXT() {
    const bei = daten.wechsel.filter((w) => w.status === "bei"), feh = daten.wechsel.filter((w) => w.status === "fehlt");
    return [`Candidats : ${daten.wechsel.length} · dessinés ici : ${gez.length} · déjà reliés par une autre couche (non redessinés) : ${bei.length} · un bout absent de la ville : ${feh.length}.`, ``,
      `| ww | Inventaire | Wechselwirkung | De → vers | État |`, `|---|---|---|---|---|`,
      ...daten.wechsel.map((w) => `| ${w.id} | ${w.inv} | ${w.name.replace(/\|/g, "/")} | ${w.von || "?"} → ${(w.nach || []).join(", ") || "?"} | ${w.status === "gezeichnet" ? "dessinée" : w.status === "bei" ? "chez " + w.bei : "bout absent : " + (w.fehlt || []).join(" ; ")} |`)].join("\n");
  }

  // manques par couche
  zeilen.push(`## 7. Manques, par couche (avec suggestion)`, ``);
  const manq = {}; const push = (s, t) => (manq[s] = manq[s] || []).push(t);
  for (const x of EL.values()) if (!x.wie) push(FAMILIE_SCHICHT[x.e.familie] || "?", `élément ${x.e.id} « ${x.e.name.slice(0, 90)} » (${x.e.gruppe}${x.e.zeichnung ? " ; dessin prévu : " + String(x.e.zeichnung).slice(0, 70) : ""})`);
  for (const x of WW) if (!x.wie && !x.w.draht) push(x.schicht, `interaction ${x.w.id} « ${String(x.w.was).slice(0, 80)} » (${x.w.gruppe}) ${x.fehltEnde.length ? "— bout(s) introuvable(s) : " + x.fehltEnde.join(", ") : "— bouts trouvés mais non reliés : ajouter l'id d'en face dans bezug()"}`);
  const drFehlt = WW.filter((x) => x.w.draht && !x.wie); if (drFehlt.length) push("netz", `Drähte non retrouvés : ${drFehlt.length}/${INV.draehte.length} (ex. ${drFehlt.slice(0, 8).map((x) => x.w.draht).join(", ")}) — suggestion : citer l'id de l'interaction (I-xxxx) ou le code du Draht dans info() de l'aiguillage, ou relier signal ↔ Ablauf dans bezug()`);
  for (const [s, l] of Object.entries(proSchicht(ohneSatz))) push(s, `ids cliquables sans info().satz (${l.length}) : ${l.slice(0, 20).join(", ")}${l.length > 20 ? " …" : ""}`);
  for (const [s, l] of Object.entries(proSchicht(ohneReg))) push(s, `ids cliquables sans entrée de registre stadt/motor-${s}.json (${l.length}) : ${l.slice(0, 20).join(", ")}${l.length > 20 ? " …" : ""}`);
  for (const [n, s, f, sch] of COUNTS) if (s != null && f !== s) push(sch, `compte « ${n} » : attendu ${s}, trouvé ${f}`);
  for (const x of SZ) if (!x.ok) push(/Propagation|Kaskade|Netz|Eskalation|Was wäre/.test(x.s.name) ? "netz" : /Montag|Vertretung|LN fehlt|Wochenplan/.test(x.s.name) ? "kette" : "zeit", `scénario ${x.s.id} « ${x.s.name.slice(0, 80)} » absent de ZS.SZENARIEN — suggestion : ZS.szenario({ titel: … })`);
  for (const x of PH) if (!x.ok) push("zeit", `phase ${x.p.id} « ${x.p.name} » (${x.p.art}) — suggestion : borne phase.* / korr.* / schritt.* avec info()`);
  for (const x of EB) if (!x.ok) push("zeit", `hiérarchie ${x.x.id} « ${x.x.name} » non lisible dans la ville`);
  for (const x of woP) if (!x.ok) push("toutes", `mot obligatoire « ${x.x.wort.slice(0, 70)} » introuvable (${x.x.wann})`);
  for (const [sch, l] of Object.entries(proSchicht(planFehlt))) push(sch, `ids sans place dans le plan 2D (ZS.platz manquant) : ${l.join(", ")}`);
  if (fehler.length) push("toutes", `${fehler.length} erreurs de console (voir §1)`);
  for (const s of ["kern", "kette", "netz", "zeit", "wechsel", "toutes", "?"]) if (manq[s]) { const l = [...manq[s].filter((t) => !/^(élément|interaction)/.test(t)), ...manq[s].filter((t) => /^(élément|interaction)/.test(t))]; zeilen.push(`### ${s} — ${l.length} point(s)${daten.schichten.includes(s) || s === "toutes" || s === "?" ? "" : " (couche absente du build)"}`, ``, ...l.slice(0, 120).map((t) => `- ${t.replace(/\|/g, "/")}`), l.length > 120 ? `- … et ${l.length - 120} de plus (voir pruefung.json)` : "", ``); }
  zeilen.push(`## 8. Captures`, ``, ...captures.map((c) => `- \`${c}\``), ``);
  // §8 : couverture chapitre par chapitre contre le concept v3 (PLANSPIEL-GRAPHIQUE-VIVANT-1215.md), d'après les fichiers kapitel-A..E.md des dessinateurs
  {
    const KAP = [["1", "B"], ["2", "B (anneau, Beobachter, anticipation) · A (règles 1–4 sur la Kette)"], ["3", "A"], ["4", "A"], ["5", "B (capacités) · E (gestes)"], ["6", "C"], ["7", "B"], ["8", "B — Vorbilder, nicht dargestellt (décision REPRISE)"], ["9", "C"], ["10", "A (cartes, règles, Vertretung) · D (4 mécanismes, moteur unique en pointillé)"], ["11", "A"], ["12", "D"], ["13", "C"], ["14", "B"], ["15", "D (Blicke, matrice) · E (caméra, boutons)"], ["16", "D"], ["17", "C"], ["Annexe", "B"], ["§A, §C, §F", "E (et chaque couche pour ses éléments)"]];
    const z = (t, w) => (t.match(new RegExp(`\\b${w}\\b`, "gi")) || []).length;
    zeilen.push("", "## 9. Couverture par chapitre du concept v3", "", "Source : `travail/DOK/REPRISE-1215/concepts/PLANSPIEL-GRAPHIQUE-VIVANT-1215.md` (coord/bus-1111). Statuts : **bewegt** = programmé, plein et animé ; **gestrichelt** = prévu, « noch nicht programmiert » ; **fehlt** = absent, avec la raison.", "", "| Chapitre | Dessiné par |", "|---|---|", ...KAP.map(([k, a]) => `| ${k} | ${a} |`), "", "| Fichier | bewegt | gestrichelt | fehlt |", "|---|---|---|---|");
    const teile = [];
    for (const x of ["A", "B", "C", "D", "E"]) { const f = path.join(D, `stadt/kapitel-${x}.md`); if (!fs.existsSync(f)) { zeilen.push(`| kapitel-${x}.md | — | — | absent |`); continue; } const t = fs.readFileSync(f, "utf8"); zeilen.push(`| kapitel-${x}.md | ${z(t, "bewegt")} | ${z(t, "gestrichelt")} | ${z(t, "fehlt")} |`); teile.push("", `### 9.${x}`, "", t.replace(/^# /m, "#### ").replace(/^## /gm, "#### ")); }
    zeilen.push("", "(Les nombres comptent les mentions dans chaque fichier ; le détail point par point suit.)", ...teile);
  }
  zeilen.push("", "## 10. Abweichungen — le code fait foi (décision REPRISE), avec un repère « Konzept: … » sur l'élément", "",
    "| Élément | Concept v3 | Code (dessiné) |", "|---|---|---|",
    "| `anschl.1` · raccordement 1 (les deux mondes) | en pointillé | en plein : relié (zustand.js, `zwilling:ein_zustand_1213`) |",
    "| `zeit.montag` · lundi 05:43 | une seule carte vers l'Einsatzleitung | une exception avec 2 à 3 options (ausnahmen.js) |",
    "| `sicht.leitstand` · Blick Leitstand | une alerte sans action n'est pas montrée | elle reste visible, avec « In die Aufgabenliste » (ausnahmen.js:82) |",
    "| `ber.*` « Leitung » et « Zwilling » | Bereiche « Wochenplan & Zentrale » et « Terrain » | Bereiche du code (MODUL_KARTE) ; le Terrain est un quartier à part (`ter`) |",
    "| ch. 8 | les grands groupes (références) | Vorbilder, nicht dargestellt — aucun nom ni logo de marque |",
    "| `A.gewicht` · poids d'un profil | une épaisseur de fil | lu par le même moteur (profilSollAusGesamt), mais sans valeur d'or au registre Z : affiché « nicht gelesen » |");
  // §11 (vue d'ouverture 2D) : écrite par essenz-pruefen.cjs / à la main ; le banc la reprend telle quelle pour ne pas la perdre
  { const ziel = path.join(D, "stadt/PRUEFUNG.md"); let p11 = ""; try { const alt = fs.readFileSync(ziel, "utf8"), i = alt.indexOf("\n## 11. "); if (i >= 0) p11 = alt.slice(i).replace(/\s+$/, ""); } catch (e) { /* premier passage */ }
    fs.writeFileSync(ziel, zeilen.join("\n").replace(/\s+$/, "") + (p11 ? "\n" + p11 : "") + "\n"); }
  fs.writeFileSync(path.join(AUS, "pruefung.json"), JSON.stringify({ fps, fehler, ueb, COUNTS, elemente: [...EL.values()].map((x) => ({ id: x.e.id, wie: x.wie, ids: x.ids.slice(0, 5) })), ww: WW.map((x) => ({ id: x.w.id, wie: x.wie })), manq }, null, 1));
  console.log(`éléments ${eOK}/${INV.elemente.length} · interactions ${wOK}/${INV.wechselwirkungen.length} · scénarios ${sOK}/${SZ.length} · comptes ${cOK}/${COUNTS.length} · console ${fehler.length} · débordement ${ubOK ? "non" : "OUI"} · ${DREI ? "FPS " + fps.toFixed(1) : "3D non mesurée"} · ww ${gez.length}/${daten.wechsel.length}`);
  for (const [w, z] of Object.entries(zweiD)) console.log(`2D ${w} : éléments ${z.el}/${INV.elemente.length} · interactions ${z.ww}/${INV.wechselwirkungen.length} (${JSON.stringify(z.wie)}) · scénarios ${z.sz}/${SZ.length} · listés ${z.gelistet}/${IDS.length} · ouverts ${z.geoeffnet} · paie ${z.lohn} · console ${z.fehler.length} · débordement ${z.ueb.n} · réglages ${z.stell.offen}/${z.stell.soll} (enregistrés ${z.stell.gespeichert}, refusés ${z.stell.abgelehnt}, cadenas ${z.stell.schloss}, reste ${z.stell.rest})`);
  console.log("PRUEFUNG.md écrit ; captures :", AUS);
  if (Object.values(zweiD).some((z) => z.el < INV.elemente.length || z.ww < INV.wechselwirkungen.length || z.sz < SZ.length || z.fehler.length || z.ueb.n || z.stell.offen < z.stell.soll || z.stell.rest !== 0 || z.stell.gespeichert + z.stell.abgelehnt + z.stell.schloss !== z.stell.offen || !z.selbst || z.selbst.stufen !== 5 || z.selbst.bereiche !== 10 || z.selbst.zuege !== 53 || !z.selbst.gestellt || !z.selbst.bereich || !z.selbst.nein5 || !z.selbst.ort || !z.selbst.ablauf)) process.exitCode = 2;
})().catch((e) => { console.error(e); server.close(); process.exit(1); });
