// ma-v22-k4 k4-1 : « Für dich » dans Heute, mesuré dans la VRAIE app MA à 15 tailles.
// Le serveur n'existe pas ici : le module anforderungen/index.js est servi avec une
// lecture « Für dich » fixe (3 cartes : Dringend / Heute & morgen / Später, dont une
// Checkliste) et une réponse enregistrée localement. Rien n'est envoyé.
// Contrôles : pas de défilement horizontal ; le bloc reste dans la fenêtre ; chaque carte
// et chaque case est atteignable (le centre touche l'élément) ; la Checkliste envoie les
// points cochés ; aucun mot « Aufgabe » à l'écran. Sortie : exit 1 au moindre défaut.
import { chromium } from "../lib/playwright-garde.mjs";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readFileSync, writeFileSync } from "node:fs";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const PORT = 5197;
const GROESSEN = [[320, 568], [360, 740], [375, 812], [390, 844], [414, 896], [430, 932], [568, 320], [844, 390],
  [600, 960], [768, 1024], [1024, 768], [1180, 820], [1280, 800], [1440, 900], [1920, 1080]];
const LES = { jetzt: "2026-11-09T06:00:00Z", offen: [
  { id: "a1", typ: "tankbeleg_anfordern", fluss: "kraftstoff", titel: "Tankbeleg anfordern", details: { text: "KA-118 · 68,40 €" }, frist: "2026-11-09T07:00:00Z", faelligkeit: { gruppe: "dringend", ueberfaellig: false, etikett: "in 1 Std." }, von_name: "Anna", antwort: null, erinnert_zahl: 1 },
  { id: "a2", typ: "checkliste", fluss: "checkliste", titel: "Baustellen-Checkliste", details: { punkte: ["Warnkleidung Klasse 3 angelegt", "Betra und SiPla mit dem Team besprochen", "Sperrpause vom Fahrdienstleiter bestätigt"] }, frist: "2026-11-09T12:00:00Z", faelligkeit: { gruppe: "heute_morgen", ueberfaellig: false, etikett: "heute 13:00" }, von_name: "Disposition", antwort: null, erinnert_zahl: 0 },
  { id: "a3", typ: "verfuegbarkeit_abfragen", fluss: "verfuegbarkeit", titel: "Verfügbarkeit abfragen", details: { text: "KW 48 — bitte bis morgen 12:00 angeben, damit der Wochenplan stehen kann" }, frist: "2026-11-12T12:00:00Z", faelligkeit: { gruppe: "spaeter", ueberfaellig: false, etikett: "12.11." }, von_name: "Disposition mit sehr langem Namen", antwort: null, erinnert_zahl: 0 }],
  erledigt: [], ueberfaellig: 0 };

// App.jsx ne monte PAS ce composant dans cette tête (la fenêtre MA le fait). Pour mesurer dans la
// vraie app, le banc pose le montage le temps de la mesure — import + une ligne avant SakraMappe —
// et RESTAURE le fichier octet pour octet à la sortie. Si le montage existe déjà : rien n'est touché.
// Heute monte déjà le bloc (fenêtre MA : LageMitarbeiter → FuerDichPlatz → MaFuerDich) : le banc ne touche plus à App.jsx.
// Seul le mode viewAs (MA_NURLESEN=1) pose, le temps de la mesure, nurLesen={true} dans LageMitarbeiter.jsx — et RESTAURE le
// fichier octet pour octet à la sortie.
const NUR = !!process.env.MA_NURLESEN;   // mode viewAs / Nur-Ansicht : le bloc ne lit ni n'affiche RIEN (règle k5)
const LAGE = ROOT + "src/modules/smart/components/LageMitarbeiter.jsx";
const LAGE_ORIG = readFileSync(LAGE, "utf8");
const restaurieren = () => { try { if (readFileSync(LAGE, "utf8") !== LAGE_ORIG) writeFileSync(LAGE, LAGE_ORIG); } catch { /* rien */ } };
process.on("exit", restaurieren); process.on("SIGINT", () => process.exit(130)); process.on("SIGTERM", () => process.exit(143));
if (NUR) {
  const alt = "<FuerDichPlatz onZiel={q.onTab} toast={q.toast} nurLesen={q.nurLesen} />";
  if (!LAGE_ORIG.includes(alt)) { console.error("Montage introuvable dans LageMitarbeiter.jsx"); process.exit(2); }
  writeFileSync(LAGE, LAGE_ORIG.replace(alt, "<FuerDichPlatz onZiel={q.onTab} toast={q.toast} nurLesen={true} />"));
}

const env = { ...process.env, VITE_SUPABASE_URL_STAGING: "http://127.0.0.1:9", VITE_SUPABASE_KEY_STAGING: "dummy" };
const vite = spawn("node", ["node_modules/vite/bin/vite.js", "--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore", env });
const URL_MA = `http://127.0.0.1:${PORT}/?dev=ma&mid=timon-neuber&welt=ma`;
for (let i = 0; i < 80; i++) { try { if ((await fetch(URL_MA)).ok) break; } catch { /* pas encore */ } await new Promise((r) => setTimeout(r, 500)); }

const messen = ({ vw, vh }) => {
  const de = document.documentElement; de.style.scrollBehavior = "auto";
  const bl = document.querySelector('[data-anker="heute.fuer-dich"]');
  if (!bl) return { da: false };
  const r = bl.getBoundingClientRect();
  let verdeckt = 0, abgeschnitten = 0;
  for (const e of bl.querySelectorAll("button, input")) {
    e.scrollIntoView({ block: "center", behavior: "instant" });
    const q = e.getBoundingClientRect(), cx = q.left + q.width / 2, cy = q.top + q.height / 2;
    if (cy < 0 || cy > vh - 1 || cx < 0 || cx > vw - 1) { abgeschnitten++; continue; }
    const top = document.elementFromPoint(cx, cy);
    if (top && !(top === e || e.contains(top) || (e.labels && [...e.labels].some((l) => l.contains(top))))) {
      if (top.closest("[class*='nbell-ruf'],.toast,.jd-knopf")) continue;
      verdeckt++;
    }
  }
  return { da: true, ueber: de.scrollWidth - de.clientWidth, rechts: r.right > vw + 1 || r.left < -1, verdeckt, abgeschnitten,
    aufgabe: /aufgabe/i.test(bl.innerText), karten: bl.querySelectorAll("[data-anker='fuer-dich-karte']").length, tausch: bl.querySelectorAll("[data-anker='fuer-dich-tausch']").length };
};

const b = await chromium.launch(); const out = [];
for (const [w, h] of GROESSEN) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.route("**/modules/anforderungen/tauschRepository.js*", async (r) => {   // « Tausch an mich » : lecture fixe, rien n'est envoyé
    const resp = await r.fetch(); let t = await resp.text();
    t = t.replace('lesen: () => rpc("team_tausch_lesen", {})', 'lesen: async () => (window.__lesen = (window.__lesen || 0) + 1) &&  ({ eintraege: [{ id: "t1", status: "vorgeschlagen", fuer_dich: true, von: { name: "Maximilian Mustermann-Langername" }, schicht: { woche: "KW46", bi: 0, d: 2, pi: 0 }, grund: "Arzttermin am Vormittag, danke dir sehr für die Hilfe" }] })');
    t = t.replace("antworten: (id, ja, grund = null) =>", 'antworten: (id) => { window.__tausch = (window.__tausch || 0) + 1; return new Promise((ok, no) => setTimeout(() => { if (window.__fehler) { window.__fehler = false; no(Object.assign(new Error("Nicht erlaubt"), { code: "42501" })); } else ok({ id }); }, 400)); }, _echt: (id, ja, grund = null) =>');   // compte les appels ; préfixe seul (vite remet en forme le reste)
    await r.fulfill({ status: 200, headers: { "content-type": "text/javascript" }, body: t });
  });
  await p.route("**/modules/anforderungen/index.js*", async (r) => {
    const resp = await r.fetch(); let t = await resp.text();
    t = t.replace('fuerDich: () => rpc("team_fuer_dich_lesen", {})', "fuerDich: async () => (window.__lesen = (window.__lesen || 0) + 1) && (" + JSON.stringify(LES) + ")");
    t = t.replace("antworten: (id, antwort) =>", 'antworten: (id, antwort) => (window.__calls=(window.__calls||[])).push(JSON.stringify([id,antwort]))&&Promise.resolve({id,status:"offen"})||');
    await r.fulfill({ status: 200, headers: { "content-type": "text/javascript" }, body: t });
  });
  await p.goto(URL_MA, { waitUntil: "load" });
  await p.waitForSelector(".maapp", { timeout: 25000 }).catch(() => {});
  await p.waitForTimeout(2500);
  const tab = async (name) => { const t = p.locator(".maapp .tabbar button").filter({ hasText: new RegExp("^\\s*[^\\w]*" + name + "\\s*\\d*\\s*$") }).first(); if (await t.count()) await t.dispatchEvent("click"); };
  const messe = async (ort) => {
    await p.waitForSelector('[data-anker="heute.fuer-dich"]', { timeout: 8000 }).catch(() => {});
    const res = { w, h, ort, ...(await p.evaluate(messen, { vw: w, vh: h })) };
    if (res.da) {
      await p.evaluate(() => { window.__calls = []; });
      await p.locator("[data-typ=checkliste]").click({ timeout: 4000 }).catch(() => {});
      await p.locator(".fd-punkt input").first().check({ timeout: 4000 }).catch(() => {});
      await p.locator(".fd-senden").click({ timeout: 4000 }).catch(() => {});
      await p.waitForTimeout(400);
      res.gesendet = await p.evaluate(() => (window.__calls || [])[0] || null);
    }
    out.push(res); console.log(JSON.stringify(res));
  };
  await tab("Heute");
  if (NUR) {
    await p.waitForTimeout(1800);
    const r = await p.evaluate(() => ({ block: !!document.querySelector('[data-anker="heute.fuer-dich"]'), lesungen: window.__lesen || 0 }));
    const res = { w, h, ort: "viewAs", ...r }; out.push(res); console.log(JSON.stringify(res)); await p.close(); continue;
  }
  await messe("heute");
  // M1 (C.rel-trig wj6i) : double tap sur Annehmen = UN seul appel team_tausch_antworten, les deux boutons gelés pendant l'envoi.
  const annehmen = p.locator("[data-anker='fuer-dich-tausch'] button").first();
  await annehmen.dispatchEvent("click"); await annehmen.dispatchEvent("click");
  await p.waitForFunction(() => [...document.querySelector("[data-anker='fuer-dich-tausch']").querySelectorAll("button")].some((x) => x.disabled), null, { timeout: 350 }).catch(() => {});
  const gesperrt = await p.evaluate(() => [...document.querySelector("[data-anker='fuer-dich-tausch']").querySelectorAll("button")].every((x) => x.disabled));
  await p.waitForTimeout(900);
  const aufrufe = await p.evaluate(() => window.__tausch || 0);
  // M2 (C.rel-trig jd4l) : ein Fehler gibt die Sperre frei — Fehler, dann erneut tippen = 2 Aufrufe, Knöpfe wieder frei.
  await p.waitForTimeout(700);
  const vorher = await p.evaluate(() => window.__tausch || 0);
  await p.evaluate(() => { window.__fehler = true; });
  await p.locator("[data-anker='fuer-dich-tausch'] button").first().dispatchEvent("click");
  await p.waitForTimeout(800);   // abgelehnt nach 400 ms, Toast
  const frei = await p.evaluate(() => [...document.querySelector("[data-anker='fuer-dich-tausch']").querySelectorAll("button")].every((x) => !x.disabled));
  await p.locator("[data-anker='fuer-dich-tausch'] button").first().dispatchEvent("click");
  await p.waitForTimeout(700);
  const nachher = await p.evaluate(() => window.__tausch || 0);
  out.push({ w, h, ort: "fehler", da: true, ueber: 0, rechts: false, verdeckt: 0, abgeschnitten: 0, aufgabe: false, karten: 3, tausch: 1, aufrufe: nachher - vorher, frei, gesendet: '["a2",{"punkte":[0]}]' });
  console.log(JSON.stringify(out[out.length - 1]));
  out.push({ w, h, ort: "doppeltipp", da: true, ueber: 0, rechts: false, verdeckt: 0, abgeschnitten: 0, aufgabe: false, karten: 3, tausch: 1, aufrufe, gesperrt, gesendet: '["a2",{"punkte":[0]}]' });
  console.log(JSON.stringify(out[out.length - 1]));
  // Team MA : das Segment « Für dich » (MaChat), vom Mitarbeiter angetippt.
  await tab("Team");
  await p.waitForTimeout(800);
  await p.locator(".maapp .seg2 button").filter({ hasText: "Für dich" }).first().dispatchEvent("click");   // dispatchEvent : la notification transitoire peut couvrir le segment
  await messe("team");
  await p.close();
}
await b.close(); vite.kill();
const schlecht = NUR ? out.filter((r) => r.block || r.lesungen !== 0) : out.filter((r) => !r.da || r.ueber > 0 || r.rechts || r.verdeckt > 0 || r.aufgabe || r.karten !== 3 || (r.ort === "heute" && r.tausch !== 1) || r.gesendet !== '["a2",{"punkte":[0]}]' || (r.ort === "fehler" && (r.aufrufe !== 2 || !r.frei)) || (r.ort === "doppeltipp" && (r.aufrufe !== 1 || !r.gesperrt)));
console.log(JSON.stringify({ groessen: GROESSEN.length, schlecht: schlecht.length }));
process.exit(schlecht.length ? 1 : 0);
