// ============================================================
//  LAUF 4 · APRÈS — KIT DE RECETTE des écrans MA (app Mitarbeiter) et KOMM (Kommunikation → Team).
//
//  DEV LOCAL SEULEMENT. Le script lance lui-même `vite` sur 127.0.0.1 (ou prend --base, qui doit être
//  http://127.0.0.1:<port> ou http://localhost:<port>) et coupe TOUTE requête vers un autre hôte :
//  une requête qui part ailleurs est bloquée avant de sortir ET rend la case ROUGE. Il n'ouvre jamais
//  le staging ni la production ; les variables VITE_SUPABASE_* sont vidées pour le vite qu'il lance.
//  Le harnais `?dev=` n'existe qu'en développement (lib/dev-harnisch.js) : un build servi par
//  `vite preview` n'ouvre aucun profil, le kit ne sert donc qu'avec `npm run dev`.
//
//  LES 16 PROFILS : les 15 profils Dispo de « Profil wählen » (master + DROLE_ORDER, src/lib/roles.js,
//  via HARNISCH_PROFILE, `?dev=dispo&welt=komm`) et le Mitarbeiter (`?dev=ma&welt=palette&mid=ma-13`).
//
//  LES ÉCRANS :
//    MA   — Heute, Plan, Stunden, Team, Tank, Material, Profil. Ouverts par le Mitarbeiter ; pour chaque
//           profil Dispo, on demande /ma/<écran> et on vérifie le REFUS (aucune barre MA, aucun écran MA).
//    KOMM — Team et ses rubriques (Chats, Mitteilungen, Postfach, Aufgaben, Anträge, Anforderungen,
//           Einstellungen, Profil), pour chaque profil Dispo. Le Mitarbeiter n'a pas de KOMM : refus vérifié.
//  LES GESTES : ouvrir, saisir, envoyer. Dans KOMM, trois fils (« Ganzes Team », « Alle Mitarbeiter »,
//  « Schwarzes Brett ») : si l'écran offre la saisie, on envoie et le texte doit paraître dans le fil ;
//  s'il dit « nur lesen » (ou ne montre pas de saisie), le bouton ➤ doit être absent ou désactivé.
//  Une saisie offerte qui ne donne rien, ou un refus affiché avec un ➤ actif, est ROUGE.
//
//  LES CONTRÔLES (chaque écran, chaque taille) :
//    console  — aucune erreur console ni exception de page ;
//    débord   — aucun débordement horizontal (document, et aucun élément visible au-delà de la fenêtre
//               hors d'un conteneur qui défile en x) ;
//    cibles   — au téléphone (plus petit côté < 600, contexte TACTILE : hasTouch + isMobile), tout bouton / lien / champ visible offre ≥ 44 px de haut ET de large :
//               sa boîte, ou à défaut sa zone de toucher sondée à ±21 px du centre (::after étendu compris) ;
//    natif    — aucun <select>, aucun <input type=date|time|datetime-local|month|week> visible,
//               aucune boîte confirm/alert/prompt du navigateur ;
//    réseau   — aucune requête (ni websocket) vers un autre hôte que 127.0.0.1 / localhost.
//
//  SORTIE : <sortie>/tableau.md (profil × écran × verdict), <sortie>/resultats.json, <sortie>/png/*.png.
//  <sortie> doit être HORS DU DÉPÔT (défaut : /tmp/recette-ecrans-ma-komm/<horodatage>).
//  Code 0 = tout vert (refus compris) ; 1 = au moins une case rouge ; 2 = usage / garde.
//
//  Usage : node scripts/recette/ecrans-ma-komm.mjs [--sortie <dossier>] [--base http://127.0.0.1:5173]
//            [--profils ma,master,qm] [--tailles 390x844,1440x900] [--port 5233]
//  C'est une MESURE : le kit ne corrige rien, n'écrit rien dans le dépôt.
// ============================================================
import { chromium } from "playwright";
import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { HARNISCH_PROFILE } from "../../src/lib/dev-harnisch.js";
import { DROLE_LABEL } from "../../src/lib/roles.js";

const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const args = process.argv.slice(2);
const opt = (k, d) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : d; };
const STAMP = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
const SORTIE = path.resolve(opt("--sortie", path.join("/tmp", "recette-ecrans-ma-komm", STAMP)));
const PORT = Number(opt("--port", 5233));
const BASE_ARG = opt("--base", "");
const TAILLES = opt("--tailles", "390x844,1440x900").split(",").map((t) => t.split("x").map(Number));
const ALLE_PROFILE = ["ma", ...HARNISCH_PROFILE];   // 16 = Mitarbeiter + master + les 14 de DROLE_ORDER
const PROFILE = opt("--profils", "") ? opt("--profils", "").split(",") : ALLE_PROFILE;
const JOUR = "2026-11-12T10:00:00+01:00";            // le jour des mondes palette / komm
const HOTES_OK = new Set(["127.0.0.1", "localhost"]);

// ---------- gardes ----------
const rel = path.relative(ROOT, SORTIE);
if (!rel.startsWith("..") && !path.isAbsolute(rel)) { console.error(`GARDE : la sortie ${SORTIE} est dans le dépôt — choisis un dossier hors dépôt.`); process.exit(2); }
for (const p of PROFILE) if (!ALLE_PROFILE.includes(p)) { console.error(`profil inconnu : ${p} (connus : ${ALLE_PROFILE.join(",")})`); process.exit(2); }
let BASE = `http://127.0.0.1:${PORT}`;
if (BASE_ARG) {
  let u; try { u = new URL(BASE_ARG); } catch { console.error("--base invalide"); process.exit(2); }
  if (!HOTES_OK.has(u.hostname)) { console.error(`GARDE : --base doit viser 127.0.0.1 ou localhost, pas ${u.hostname}. Le kit n'ouvre jamais le staging ni la prod.`); process.exit(2); }
  BASE = u.origin;
}
fs.mkdirSync(path.join(SORTIE, "png"), { recursive: true });

// ---------- serveur de dev local ----------
let vite = null;
if (!BASE_ARG) {
  const env = { ...process.env };
  for (const k of Object.keys(env)) if (k.startsWith("VITE_SUPABASE")) delete env[k];
  for (const k of ["VITE_SUPABASE_URL", "VITE_SUPABASE_KEY", "VITE_SUPABASE_URL_STAGING", "VITE_SUPABASE_KEY_STAGING", "VITE_SUPABASE_URL_PRODUKTION", "VITE_SUPABASE_KEY_PRODUKTION"]) env[k] = "";
  // GARDE : un serveur qui répond déjà sur ce port servirait un AUTRE arbre (un vite orphelin d'une passe précédente) — on refuse.
  const occupe = await fetch(`${BASE}/`).then(() => true, () => false);
  if (occupe) { console.error(`GARDE : le port ${PORT} répond déjà (vite orphelin ?) — libère-le ou passe --port. Rien n'est mesuré.`); process.exit(2); }
  // Le binaire vite du dépôt, en groupe de processus à lui : l'arrêt tue tout le groupe (npx ne transmettait pas l'arrêt).
  vite = spawn(path.join(ROOT, "node_modules", ".bin", "vite"), ["--port", String(PORT), "--host", "127.0.0.1", "--strictPort"], { cwd: ROOT, stdio: "ignore", env, detached: true });
}
const viteStop = () => { if (!vite) return; try { process.kill(-vite.pid, "SIGTERM"); } catch { try { vite.kill(); } catch { /* déjà parti */ } } vite = null; };
process.on("exit", viteStop);
let pret = false;
for (let i = 0; i < 180; i++) { try { if ((await fetch(BASE + "/")).ok) { pret = true; break; } } catch { /* pas encore */ } await new Promise((r) => setTimeout(r, 500)); }
if (!pret) { console.error(`serveur local injoignable : ${BASE}`); viteStop(); process.exit(2); }

// ---------- sondes dans la page ----------
const SONDE = ({ racine, tel }) => {
  const vw = window.innerWidth;
  const root = (racine && document.querySelector(racine)) || document.body;
  const vis = (e) => { const r = e.getBoundingClientRect(); if (r.width < 1 || r.height < 1) return false; const s = getComputedStyle(e); return s.visibility !== "hidden" && s.display !== "none" && Number(s.opacity) > 0.01 && !e.closest("[aria-hidden=true],[inert]"); };
  const nom = (e) => ((e.getAttribute("data-anker") || e.getAttribute("aria-label") || e.textContent || e.getAttribute("placeholder") || e.tagName) + "").trim().replace(/\s+/g, " ").slice(0, 32);
  const defileX = (e) => { for (let p = e.parentElement; p && p !== document.documentElement; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (o === "auto" || o === "scroll" || o === "hidden" || o === "clip") return true; } return false; };
  const deb = [];
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth + 1) deb.push(`document ${document.documentElement.scrollWidth}>${document.documentElement.clientWidth}`);
  for (const e of root.querySelectorAll("*")) { if (deb.length > 6) break; const r = e.getBoundingClientRect(); if (r.width > 0 && r.right > vw + 1 && vis(e) && !defileX(e)) deb.push(`${nom(e)} → ${Math.round(r.right)}px`); }
  const petits = [];
  if (tel) for (const e of root.querySelectorAll("button,a[href],[role=button],input:not([type=hidden]),textarea,select,[role=tab],[role=checkbox],[role=switch]")) {
    if (!vis(e) || e.disabled) continue; let r = e.getBoundingClientRect();
    if (r.width >= 44 && r.height >= 44) continue;
    // LA ZONE DE TOUCHER peut dépasser la boîte : ::before/::after en position absolue, parfois décalés du texte.
    // On mesure la boîte de toucher = élément ∪ pseudo-éléments, puis on SONDE son centre à ±21 (une cible de 44 a
    // ses bords à ±22) par elementFromPoint : un toucher sur un pseudo-élément rend son élément.
    if (r.top < 60 || r.bottom > innerHeight - 60 || r.left < 0 || r.right > vw) { e.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" }); r = e.getBoundingClientRect(); }
    // Boîtes candidates : l'élément, puis chaque pseudo-élément en position absolue (left/top + translation du transform).
    const boites = [{ l: r.left, t: r.top, w: r.width, h: r.height }];
    if (getComputedStyle(e).position !== "static") for (const ps of ["::before", "::after"]) {
      const cs = getComputedStyle(e, ps);
      if (cs.content === "none" || cs.content === "normal" || cs.position !== "absolute" || cs.display === "none" || cs.pointerEvents === "none") continue;
      const w = parseFloat(cs.width), h = parseFloat(cs.height); if (!(w > 0 && h > 0)) continue;
      const L = parseFloat(cs.left), T = parseFloat(cs.top), R = parseFloat(cs.right), B = parseFloat(cs.bottom);
      let x0 = Number.isFinite(L) ? r.left + e.clientLeft + L : r.right - e.clientLeft - (Number.isFinite(R) ? R : 0) - w;
      let y0 = Number.isFinite(T) ? r.top + e.clientTop + T : r.bottom - e.clientTop - (Number.isFinite(B) ? B : 0) - h;
      const m = /matrix\(([^)]+)\)/.exec(cs.transform || ""); if (m) { const v = m[1].split(",").map(Number); x0 += v[4] || 0; y0 += v[5] || 0; }
      boites.push({ l: x0, t: y0, w, h });
    }
    const touche = (x, y) => { const t = document.elementFromPoint(x, y); return !!t && (t === e || e.contains(t)); };
    // Une boîte passe sur un axe si elle mesure ≥ 44 sur cet axe ET que ses deux sondes à ±21 du centre touchent l'élément.
    let hautOk = false, largeOk = false, best = boites[0];
    for (const b of boites) {
      const cx = b.l + b.w / 2, cy = b.t + b.h / 2;
      const h = b.h >= 43.5 && touche(cx, cy - 21) && touche(cx, cy + 21), w = b.w >= 43.5 && touche(cx - 21, cy) && touche(cx + 21, cy);
      if (h && w) { hautOk = largeOk = true; break; }
      if (b.w * b.h > best.w * best.h) best = b;
    }
    if (hautOk && largeOk) continue;
    // Le libellé : quel axe manque à la plus grande boîte ; si elle est assez grande, ses sondes ont raté (couverte ou décalée).
    const qui = () => { const cx = best.l + best.w / 2, cy = best.t + best.h / 2; for (const [x, y] of [[cx, cy - 21], [cx, cy + 21], [cx - 21, cy], [cx + 21, cy]]) { const t = document.elementFromPoint(x, y); if (!t || (t !== e && !e.contains(t))) return t ? nom(t.closest("button,a,[role=button],input,textarea") || t) : "hors fenêtre"; } return "?"; };
    const pourquoi = best.h >= 43.5 && best.w >= 43.5 ? ` (zone couverte : une sonde ±21 touche « ${qui()} »)` : `${best.h >= 43.5 ? "" : " (<44 en hauteur)"}${best.w >= 43.5 ? "" : " (<44 en largeur)"}`;
    petits.push(`${nom(e)} ${Math.round(best.w)}×${Math.round(best.h)}${pourquoi}`);
  }
  // L'input interne de DatumFeld (src/components/DatumFeld.jsx, span.datum-feld) est voulu : texte transparent sous le calque maison.
  const natifs = [...root.querySelectorAll("select,input[type=date],input[type=time],input[type=datetime-local],input[type=month],input[type=week]")].filter((e) => vis(e) && !e.closest(".datum-feld")).map((e) => `${e.tagName.toLowerCase()}${e.type ? "[" + e.type + "]" : ""} ${nom(e)}`);
  return { deb, petits, natifs };
};

const browser = await chromium.launch();
const lignes = [];   // { profil, ecran, taille, verdict, raisons[], gestes[], png }

// Taille TÉLÉPHONE (décision de A, 08.11) : le plus petit côté < 600 — 320/360/390/414 en portrait ET leurs paysages.
// La règle des 44 vaut au toucher (pointer:coarse) : au téléphone le contexte est tactile (hasTouch + isMobile) ;
// au bureau il reste à la souris.
const istTel = ([w, h]) => Math.min(w, h) < 600;
async function neuerKontext([w, h]) {
  const tel = istTel([w, h]);
  const ctx = await browser.newContext({ viewport: { width: w, height: h }, timezoneId: "Europe/Berlin", locale: "de-DE", serviceWorkers: "block", hasTouch: tel, isMobile: tel });
  const etat = { console: [], reseau: [], dialogues: [] };
  // LE PARE-FEU : rien ne sort vers un autre hôte que 127.0.0.1 / localhost.
  await ctx.route("**/*", (route) => {
    const u = new URL(route.request().url());
    if (u.protocol === "data:" || u.protocol === "blob:" || HOTES_OK.has(u.hostname)) return route.continue();
    etat.reseau.push(`${u.protocol}//${u.hostname}${u.pathname.slice(0, 60)}`); return route.abort("blockedbyclient");   // jamais la query (elle peut porter une clé)
  });
  const pa = await ctx.newPage();
  pa.on("websocket", (ws) => { const u = new URL(ws.url()); if (!HOTES_OK.has(u.hostname)) etat.reseau.push(`ws ${u.hostname}`); });
  pa.on("console", (m) => { if (m.type() === "error") etat.console.push(m.text().replace(/\s+/g, " ").slice(0, 160)); });
  pa.on("pageerror", (e) => etat.console.push("exception : " + String(e && e.message || e).slice(0, 160)));
  pa.on("response", (r) => { if (r.status() >= 400) etat.console.push(`HTTP ${r.status()} ${new URL(r.url()).pathname.slice(0, 60)}`); });
  pa.on("dialog", (d) => { etat.dialogues.push(d.type()); d.dismiss().catch(() => {}); });
  await pa.clock.setFixedTime(new Date(JOUR));
  return { ctx, pa, etat };
}
const raz = (etat) => { etat.console.length = 0; etat.reseau.length = 0; etat.dialogues.length = 0; };
const klickAnker = async (pa, a) => { const t = await pa.$(`[data-anker="${a}"]`); if (!t) return false; await t.evaluate((e) => e.click()); await pa.waitForTimeout(700); return true; };
const toastsZu = (pa) => pa.evaluate(() => document.querySelectorAll('.toast button, .toasts button, [data-anker*="toast"] button').forEach((x) => { try { x.click(); } catch { /* rien */ } })).catch(() => {});

async function messen({ pa, etat }, profil, ecran, taille, racine, gestes, nurReseau = false, vorab = null) {
  const tel = istTel(taille);
  // Case de REFUS : l'écran mesuré n'est pas celui du kit (coque Dispo ou MA) — seuls réseau, console et boîtes natives comptent.
  const fehlt = !nurReseau && racine && !(await pa.$(racine));
  // `vorab` : la sonde prise sur l'écran tel qu'il s'ouvre, avant les gestes (une feuille laissée par un geste couvrirait les cibles).
  const s = nurReseau ? { deb: [], petits: [], natifs: [] } : vorab ? vorab : fehlt ? { deb: [], petits: [], natifs: [], err: `${racine} absent (écran quitté)` } : await pa.evaluate(SONDE, { racine, tel }).catch((e) => ({ deb: [], petits: [], natifs: [], err: String(e).slice(0, 120) }));
  const raisons = [];
  if (etat.reseau.length) raisons.push(`RÉSEAU hors 127.0.0.1 : ${[...new Set(etat.reseau)].join(", ")}`);
  if (etat.console.length) raisons.push(`console (${etat.console.length}) : ${[...new Set(etat.console)].slice(0, 3).join(" | ")}`);
  if (etat.dialogues.length) raisons.push(`boîte native : ${etat.dialogues.join(",")}`);
  if (s.err) raisons.push(`sonde : ${s.err}`);
  if (s.deb.length) raisons.push(`débord : ${s.deb.slice(0, 3).join(" ; ")}`);
  if (s.petits.length) raisons.push(`cibles <44 (${s.petits.length}) : ${s.petits.slice(0, 4).join(" ; ")}`);
  if (s.natifs.length) raisons.push(`natif : ${s.natifs.slice(0, 3).join(" ; ")}`);
  for (const g of gestes) if (!g.ok) raisons.push(`geste « ${g.geste} » : ${g.detail}`);
  const png = `${profil}__${ecran.replace(/[^\w.-]+/g, "_")}__${taille.join("x")}.png`;
  await pa.screenshot({ path: path.join(SORTIE, "png", png) }).catch(() => {});
  const verdict = raisons.length ? "ROUGE" : (gestes.some((g) => g.refus) ? "REFUS✓" : "VERT");
  lignes.push({ profil, ecran, taille: taille.join("x"), verdict, raisons, gestes, png });
  console.log(`${profil.padEnd(16)} ${ecran.padEnd(22)} ${taille.join("x").padEnd(9)} ${verdict}${raisons.length ? "  · " + raisons[0].slice(0, 110) : ""}`);
  raz(etat);
}

// ---------- MA ----------
const MA_URL = (e) => `${BASE}/ma/${e}?dev=ma&welt=palette&mid=ma-13`;
const MA_ECRANS = ["heute", "plan", "stunden", "chat", "tank", "material", "profil"];
const MA_NOM = { heute: "MA Heute", plan: "MA Plan", stunden: "MA Stunden", chat: "MA Team", tank: "MA Tank", material: "MA Material", profil: "MA Profil" };
async function knopf(pa, re, scope = "body") {
  const l = pa.locator(`${scope} button, ${scope} [role=button]`).filter({ hasText: re });
  const n = await l.count(); for (let i = 0; i < n; i++) { const b = l.nth(i); if (await b.isVisible().catch(() => false)) return b; }
  return null;
}
async function versuche(gestes, geste, fn) {
  // fn rend : false (introuvable → rouge), { ok:false, detail } (échec dit → rouge), une chaîne (succès commenté), sinon succès.
  try { const r = await fn(); if (r && typeof r === "object" && r.ok === false) gestes.push({ geste, ok: false, detail: r.detail }); else gestes.push({ geste, ok: r !== false, detail: typeof r === "string" ? r : r === false ? "élément introuvable" : "ok" }); }
  catch (e) { gestes.push({ geste, ok: false, detail: String(e && e.message || e).split("\n")[0].slice(0, 100) }); }
}
const escape = async (pa) => { await pa.keyboard.press("Escape").catch(() => {}); await pa.waitForTimeout(400); };

async function maGestes(pa, ecran) {
  const g = [];
  if (ecran === "heute") {
    await versuche(g, "Abweichung melden ouvre", async () => { const b = await knopf(pa, /Abweichung melden/); if (!b) return false; await b.click(); await pa.waitForTimeout(800); await escape(pa); });
    // Le champ de l'assistant n'apparaît qu'après le clic sur « Frag Josan » (ma-design/josanOeffnen.js).
    await versuche(g, "Frag Josan : ouvrir", async () => { if (!(await klickAnker(pa, "heute.josan"))) return false; await pa.waitForTimeout(600); });
    await versuche(g, "Frag Josan : saisir", async () => { const f = pa.locator('[data-anker="assistent.eingabe"] textarea, [data-anker="assistent.eingabe"] input, textarea[data-anker="assistent.eingabe"], input[data-anker="assistent.eingabe"]').first(); if (!(await f.count())) return false; await f.fill("Recette : wann ist meine nächste Schicht?"); });
  } else if (ecran === "plan") {
    // Les flèches se trouvent par leur nom accessible (aria-label + texte masqué). Une flèche désactivée au bord du plan
    // (title « Keine spätere/frühere Woche im Plan ») est un état voulu, pas un échec.
    for (const nom of ["Nächste Woche", "Vorherige Woche"]) await versuche(g, nom, async () => {
      const b = pa.getByRole("button", { name: nom }).filter({ visible: true }).first(); if (!(await b.count())) return false;
      if (!(await b.isEnabled())) return `désactivé : ${(await b.getAttribute("title")) || "sans title"}`;
      await b.click(); await pa.waitForTimeout(600);
    });
  } else if (ecran === "stunden") {
    for (const t of ["Woche", "Monat", "Tag"]) await versuche(g, `vue ${t}`, async () => { const b = await knopf(pa, new RegExp(`^\\s*${t}\\s*$`)); if (!b) return false; await b.click(); await pa.waitForTimeout(500); });
    await versuche(g, "Urlaub beantragen ouvre", async () => { const b = await knopf(pa, /Urlaub beantragen/); if (!b) return false; await b.click(); await pa.waitForTimeout(800); await escape(pa); });
  } else if (ecran === "chat") {
    for (const t of ["Für dich", "Mitteilungen", "Chats"]) await versuche(g, `rubrique ${t}`, async () => { const b = await knopf(pa, new RegExp(`^\\s*${t}`)); if (!b) return false; await b.click(); await pa.waitForTimeout(600); });
    await versuche(g, "fil BS-014 : ouvrir", async () => { const b = await knopf(pa, /BS-014 Nordring/); if (!b) return false; await b.click(); await pa.waitForTimeout(900); });
    if (g[g.length - 1].ok) await versucheSenden(g, "envoyer fil BS-014", pa, "body", "MA BS-014");
  } else if (ecran === "tank") {
    await versuche(g, "Neue Anfrage ouvre", async () => { const b = await knopf(pa, /Neue Anfrage/); if (!b) return false; await b.click(); await pa.waitForTimeout(800); await escape(pa); });
  } else if (ecran === "material") {
    // « Nur teilweise » reste inerte tant que le Foto du lieu de dépôt n'est pas ouvert (MaterialMa.jsx, fotoGesehen) : d'abord le Foto.
    await versuche(g, "Foto des Ablageorts ouvert", async () => { const f = pa.locator('button[data-a="mtFoto"]').filter({ visible: true }).first(); if (!(await f.count())) return "aucun Foto à ouvrir (pas exigé)"; await f.click(); await pa.waitForTimeout(800); await escape(pa); });
    await versuche(g, "Nur teilweise ouvre", async () => {
      const b = await knopf(pa, /Nur teilweise/); if (!b) return false;
      if (!(await b.isEnabled())) return { ok: false, detail: `bouton inerte : ${(await b.getAttribute("title")) || "sans title"}` };
      await b.click(); await pa.waitForTimeout(800); await escape(pa);
    });
  } else if (ecran === "profil") {
    await versuche(g, "Profil ouvert", async () => ((await pa.locator('[data-anker="ma-avatar"], [data-anker^="ma-profil"], [data-anker^="profil"]').count()) > 0 || { ok: false, detail: "aucune ancre de profil" }));
  }
  return g;
}

async function maOeffnen(pa, ecran) {
  await pa.goto(MA_URL(ecran === "profil" ? "heute" : ecran), { waitUntil: "domcontentloaded", timeout: 120000 });
  await pa.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 90000 });
  await pa.waitForTimeout(1500); await toastsZu(pa);
  if (ecran === "profil") {
    if (!(await klickAnker(pa, "ma-kopf-menu"))) return false;
    const b = await knopf(pa, /^\s*M?\s*Profil\s*$/); if (!b) return false; await b.click(); await pa.waitForTimeout(1500);
  } else { await klickAnker(pa, `ma-tab-${ecran}`); await pa.waitForTimeout(1200); }
  return true;
}

// ---------- envoi (KOMM et fil MA) ----------
async function senden(pa, scope, marque) {
  // KOMM : textarea#text + #go ; MA (Team) : <input aria-label="Nachricht"> + <button aria-label="Senden">.
  const ta = pa.locator(`${scope} textarea#text, ${scope} textarea, ${scope} input[aria-label="Nachricht"], ${scope} input[placeholder^="Nachricht"]`).filter({ visible: true }).first();
  const go = pa.locator(`${scope} #go, ${scope} button[aria-label="Senden"]`).filter({ visible: true }).first();
  const sperre = await pa.locator(scope).filter({ hasText: /Nur lesen|nur lesen|Nur-Ansicht|nicht lesbar/ }).count().catch(() => 0);
  const hatTa = (await ta.count()) > 0 && (await ta.isEnabled().catch(() => false));
  if (!hatTa) {
    const goAktiv = (await go.count()) > 0 && (await go.isVisible().catch(() => false)) && (await go.isEnabled().catch(() => false));
    return goAktiv ? "aucune saisie mais ➤ actif" : { refus: true };
  }
  const text = `Recette ${marque} ${Date.now().toString(36)}`;
  await ta.fill(text); await pa.waitForTimeout(300);
  if (!(await go.count()) || !(await go.isEnabled().catch(() => false))) return sperre ? { refus: true } : "saisie offerte, ➤ inactif après saisie";
  await go.click(); await pa.waitForTimeout(1500);
  const da = await pa.locator(scope).getByText(text, { exact: false }).count().catch(() => 0);
  return da > 0 ? "envoyé, visible dans le fil" : (sperre ? "« nur lesen » affiché mais l'envoi a été tenté" : "envoi sans effet (texte absent du fil)");
}
async function versucheSenden(g, geste, pa, scope, marque) {
  try {
    const r = await senden(pa, scope, marque);
    if (r && typeof r === "object" && r.refus) g.push({ geste, ok: true, refus: true, detail: "refus vérifié (pas de saisie / ➤ inactif)" });
    else if (typeof r === "string") g.push({ geste, ok: r.startsWith("envoyé"), detail: r });
    else g.push({ geste, ok: false, detail: "élément introuvable" });
  } catch (e) { g.push({ geste, ok: false, detail: String(e && e.message || e).split("\n")[0].slice(0, 100) }); }
}

// ---------- KOMM ----------
const KOMM_RUBRIKEN = [["chats", "Chats"], ["bell", "Mitteilungen"], ["post", "Postfach"], ["aufg", "Aufgaben"], ["antr", "Anträge"], ["outbox", "Anforderungen"], ["set", "Einstellungen"], ["me", "Profil"]];
// Trois fils où l'on écrit. Le Schwarzes Brett n'est pas un fil de Team : sa ligne mène à l'écran Mitteilungen
// (KommTeam.jsx, FIX.brett → go("msgs")) ; il est vérifié à part (« KOMM → Schwarzes Brett »).
const KOMM_FAEDEN = [["team", "Ganzes Team"], ["alle", "Alle Mitarbeiter"], ["g:komm-dispo", "Gruppe Disposition"]];
const stockageVider = (pa) => pa.evaluate(() => { try { localStorage.clear(); sessionStorage.clear(); } catch { /* rien */ } }).catch(() => {});
async function dispoProfil(pa, profil, pfad = "/") {
  if (pa.url().startsWith(BASE)) await stockageVider(pa);   // le profil choisi reste en mémoire : on repart de « Profil wählen »
  await pa.goto(`${BASE}${pfad}?dev=dispo&welt=komm`, { waitUntil: "domcontentloaded", timeout: 120000 });
  await pa.waitForSelector(".pw-tile, .side-grp-items", { timeout: 120000 });
  const label = DROLE_LABEL[profil] || profil;
  const tile = pa.locator(".pw-tile").filter({ has: pa.locator(".pw-role", { hasText: new RegExp(`^${label.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`) }) }).first();
  if (await tile.count()) { await tile.click(); await pa.waitForTimeout(2500); return true; }
  return false;
}
async function kommOeffnen(pa, profil) {
  if (!(await dispoProfil(pa, profil))) return "tuile de profil introuvable";
  await pa.addInitScript(() => { try { localStorage.setItem("komm.team.kopf", "auf"); } catch { /* sans stockage */ } });
  const s = await pa.$('[data-view="showroom"]'); if (!s) return { refus: true };
  await s.evaluate((e) => e.click()); await pa.waitForTimeout(700);
  for (const a of ["zentrale.kommunikation.showroom", "zentrale.kommunikation.team.showroom"]) await klickAnker(pa, a);
  try { await pa.waitForSelector("#komm-maquette.teamapp", { timeout: 30000 }); } catch { return "#komm-maquette absent après Kommunikation → Team"; }
  await pa.waitForTimeout(1200); await toastsZu(pa);
  // bloc du haut (rail) montré, pour atteindre les rubriques
  const kopf = await pa.$('[data-anker="team.kopf.umschalten.liste"]');
  if (kopf && !(await pa.$('[data-anker="team.rail.bell"]').then((e) => e && e.isVisible()).catch(() => false))) { await kopf.evaluate((e) => e.click()); await pa.waitForTimeout(500); }
  return true;
}

// ---------- déroulé ----------
try {
  for (const taille of TAILLES) {
    for (const profil of PROFILE) {
      const k = await neuerKontext(taille);
      const { pa, etat } = k;
      try {
        if (profil === "ma") {
          for (const e of MA_ECRANS) {
            raz(etat);
            let g = [];
            let vorab = null;
            try {
              const ok = await maOeffnen(pa, e);
              if (ok) vorab = await pa.evaluate(SONDE, { racine: null, tel: istTel(taille) }).catch(() => null);
              g = ok ? await maGestes(pa, e) : [{ geste: "ouvrir", ok: false, detail: "écran introuvable" }];
            } catch (err) { g = [{ geste: "ouvrir", ok: false, detail: String(err.message || err).split("\n")[0].slice(0, 100) }]; }
            await messen(k, profil, MA_NOM[e], taille, null, g, false, vorab);
          }
          // KOMM : le Mitarbeiter n'y a pas accès (pas de Dispo, pas de #komm-maquette)
          raz(etat);
          await pa.goto(`${BASE}/?dev=ma&welt=palette&mid=ma-13`, { waitUntil: "domcontentloaded", timeout: 120000 });
          await pa.waitForSelector('[data-anker="ma-tabbar"]', { timeout: 90000 }); await pa.waitForTimeout(1200);
          const fuite = (await pa.$("#komm-maquette.teamapp")) || (await pa.$('[data-view="showroom"]'));
          await messen(k, profil, "KOMM Team", taille, null, [{ geste: "KOMM refusé", ok: !fuite, refus: true, detail: fuite ? "KOMM visible pour un Mitarbeiter" : "refus vérifié" }], true);
        } else {
          // MA : refus vérifié pour un profil Dispo (demande directe de /ma/heute)
          raz(etat);
          const okP = await dispoProfil(pa, profil, "/ma/heute");
          await pa.waitForTimeout(1200);
          const fuite = await pa.$('[data-anker="ma-tabbar"]');
          await messen(k, profil, "MA (7 écrans)", taille, null, [{ geste: "MA refusé", ok: okP && !fuite, refus: true, detail: !okP ? "tuile introuvable" : fuite ? "barre MA visible pour un profil Dispo" : "refus vérifié" }], true);
          // KOMM Team + rubriques
          raz(etat);
          const o = await kommOeffnen(pa, profil);
          if (o !== true) { await messen(k, profil, "KOMM Team", taille, null, [typeof o === "object" ? { geste: "KOMM", ok: true, refus: true, detail: "Kommunikation absente du profil" } : { geste: "ouvrir", ok: false, detail: o }], typeof o === "object"); continue; }
          await messen(k, profil, "KOMM Team", taille, "#komm-maquette", []);
          for (const [r, nom] of KOMM_RUBRIKEN) {
            const g = [];
            await versuche(g, `rubrique ${nom}`, () => klickAnker(pa, `team.rail.${r}`));
            await pa.waitForTimeout(500);
            await messen(k, profil, `KOMM ${nom}`, taille, "#komm-maquette", g);
          }
          for (const [z, nom] of KOMM_FAEDEN) {
            const g = [];
            await klickAnker(pa, "team.rail.chats");
            await versuche(g, `ouvrir ${nom}`, () => klickAnker(pa, `team.zeile.${z}`));
            if (g[0].ok) await versucheSenden(g, `envoyer ${nom}`, pa, "#komm-maquette", `${profil} ${z}`);
            await messen(k, profil, `KOMM fil ${nom}`, taille, "#komm-maquette", g);
            if (istTel(taille)) { const o2 = await kommOeffnen(pa, profil); if (o2 !== true) break; raz(etat); }   // téléphone : retour à la liste
          }
          {
            const g = [];
            await klickAnker(pa, "team.rail.chats");
            await versuche(g, "ligne Schwarzes Brett → Mitteilungen", async () => { if (!(await klickAnker(pa, "team.zeile.brett"))) return false; await pa.waitForTimeout(1200); return (await pa.$("#komm-maquette.teamapp")) ? "Team toujours affiché" : true; });
            await messen(k, profil, "KOMM → Schwarzes Brett", taille, null, g, true);
          }
        }
      } catch (e) {
        lignes.push({ profil, ecran: "(déroulé)", taille: taille.join("x"), verdict: "ROUGE", raisons: [String(e.message || e).split("\n")[0].slice(0, 160)], gestes: [], png: "" });
        console.log(`${profil} ${taille.join("x")} ROUGE déroulé : ${String(e.message || e).split("\n")[0].slice(0, 120)}`);
      } finally { await k.ctx.close(); }
    }
  }
} finally { await browser.close(); viteStop(); }

// ---------- tableau ----------
const ecrans = [...new Set(lignes.map((l) => l.ecran))];
const tailles = [...new Set(lignes.map((l) => l.taille))];
const court = (v) => (v === "VERT" ? "✅" : v === "REFUS✓" ? "⛔✓" : "🔴");
let md = `# Recette écrans MA × KOMM — ${STAMP}\n\nBase : ${BASE} · jour figé ${JOUR} · ✅ vert · ⛔✓ refus vérifié · 🔴 rouge (raisons plus bas)\n`;
for (const t of tailles) {
  md += `\n## ${t}\n\n| profil | ${ecrans.join(" | ")} |\n|---|${ecrans.map(() => "---").join("|")}|\n`;
  for (const p of PROFILE) md += `| ${p} | ${ecrans.map((e) => { const l = lignes.find((x) => x.profil === p && x.ecran === e && x.taille === t); return l ? court(l.verdict) : "·"; }).join(" | ")} |\n`;
}
const rouges = lignes.filter((l) => l.verdict === "ROUGE");
md += `\n## Rouges (${rouges.length} / ${lignes.length})\n\n`;
for (const l of rouges) md += `- **${l.profil} · ${l.ecran} · ${l.taille}** — ${l.raisons.join(" · ")} (png/${l.png})\n`;
const envois = lignes.flatMap((l) => l.gestes.filter((g) => /^envoyer/.test(g.geste)).map((g) => `${l.profil} · ${l.taille} · ${g.geste} : ${g.detail}`));
if (envois.length) md += `\n## Envois (droits observés)\n\n${envois.map((e) => "- " + e).join("\n")}\n`;
fs.writeFileSync(path.join(SORTIE, "tableau.md"), md);
fs.writeFileSync(path.join(SORTIE, "resultats.json"), JSON.stringify({ base: BASE, jour: JOUR, lignes }, null, 1));
console.log(`\n${lignes.length} cases · ${rouges.length} rouges · tableau : ${path.join(SORTIE, "tableau.md")}`);
process.exit(rouges.length ? 1 : 0);
