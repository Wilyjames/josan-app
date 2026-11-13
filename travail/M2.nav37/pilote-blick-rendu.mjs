// ============================================================
//  M1.allumage (13.11.2026, ordre M1 ~10:25Z) — RENDU NAVIGATEUR DE LA CARTE « JOSAN WARNT VOR » (hotfix 1f28c6c796),
//  avant son rallumage en prod. Base 1f28c6c796 = le code de prod. Téléphone 390×844, profil chefin (Geschäftsführung).
//  Gabarit : src/modules/ln/__tests__/hotfix-1113-register-v5/erloes-mehrfach.mjs (build de prod local, monde PGlite
//  scripts/r33/boot-bank/welt.mjs, double PostgREST). Tout ce qui n'est ni l'app locale ni le double est abandonné et compté.
//  DONNÉES INVENTÉES : cinq personnes « … Muster » à 13 h le lundi de la semaine courante (> 10 h : ArbZG).
//
//    node src/__tests__/rendu-vorwarnung/vorwarnung-rendu.mjs --dist <dir> [--ein] [--neu-bauen] [--bilder <dir>]
//
//  EIN = read_from["josan.vorwarnen"] = "ein" dans la base du monde : c'est la carte que readFromKarte() lit, celle que
//  _readFromFuerBank() remplace dans les bancs node. Un build de prod ne sert pas /src : la ligne read_from est le même
//  levier, par le chemin réel. Valeur exacte : josanSchalterAn compare === "ein" (josanSchalter.js:36).
//  E9 (M1 ~10:34Z) : le même passage couvre les 16 clés allumées à 05:xxZ qui n'avaient aucun banc de rendu :
//    Lage chefin (heute-zuerst, ketten, fristketten, relais, radar ; ziele_44 en tactile), Assistent chefin
//    (feld, woher, Heute/dauer.server, essai d'un ordre tapé → befehl.entwurf), Plan chefin (zwilling.woche),
//    MA heute (josan-knopf, assistent.vers). --ohne-lernen-rpc : EIN, et les 3 fonctions josan_rueckmeldung_*
//    supprimées du monde (prod sans la migration 20261112420500) : l'Assistent s'ouvre-t-il pareil ?
//  Rend une ligne « ERGEBNIS {json} ».
// ============================================================
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { chromium } from "playwright";
import { weltBauen, KONTEN, PASSWORT } from "../../../scripts/r33/boot-bank/welt.mjs";
import { PgRest } from "../../../scripts/r33/boot-bank/pgrest.mjs";
import { packWeek } from "../../lib/woche.js";
import { FRAGEN } from "../../lib/assistent/faktenraum.js";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const OHNE_LERNEN = process.argv.includes("--ohne-lernen-rpc");
const LERNEN = process.argv.includes("--lernen");
const LOT2 = process.argv.includes("--lot2");   // M1 12:39Z : woher, handeln, zustaendig, deutsch_zuerst (EIN avec --ein, sinon AUS)   // M1 12:24Z : 3× « Nein » → « Weniger davon » → Rückgängig
const OHNE_MORGEN = process.argv.includes("--ein-ohne-morgen");   // 10:36Z : vorwarnen EIN, smart.morgen_abend AUS
const EIN = process.argv.includes("--ein") || OHNE_LERNEN || OHNE_MORGEN || LERNEN;
const LAUF = LOT2 ? (EIN ? "lot2-ein" : "lot2-aus") : LERNEN ? "lernen" : OHNE_LERNEN ? "ohne-lernen" : OHNE_MORGEN ? "ohne-morgen" : EIN ? "ein" : "aus";
const FAKE = "https://bank.supabase.co";
const HOST = "bank.staging.localhost";
const DIST = path.resolve(arg("dist", path.join(process.env.BANK_TMP || "/tmp", "vorwarnung-dist")));
const BILDER = arg("bilder", "");
let BB = Number(process.env.BLICK_BREITE || 390); let BS = process.env.BLICK_SCHEMA || "light"; let BT = `${BB}-${BS}`;
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
export const NAMEN = ["Anna Muster", "Bert Muster", "Cem Muster", "Dora Muster", "Emil Muster"];

if (process.argv.includes("--neu-bauen") || !fs.existsSync(path.join(DIST, "index.html"))) {
  console.error("vite build → " + DIST);
  execFileSync(process.execPath, ["node_modules/vite/bin/vite.js", "build", "--outDir", DIST, "--emptyOutDir"], { stdio: ["ignore", "ignore", "inherit"],
    env: { ...process.env, VITE_SUPABASE_URL_STAGING: FAKE, VITE_SUPABASE_KEY_STAGING: "sb_publishable_bank",
      // jamais les vraies clés PROD de la machine dans ce build.
      VITE_SUPABASE_URL_PRODUKTION: "http://127.0.0.1:9", VITE_SUPABASE_KEY_PRODUKTION: "bidon", VITE_SUPABASE_URL: "http://127.0.0.1:9", VITE_SUPABASE_ANON_KEY: "bidon" } });
}
const MIME = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".webmanifest": "application/manifest+json", ".wasm": "application/wasm" };
const server = http.createServer((req, res) => {
  const p = decodeURIComponent(new URL(req.url, "http://x").pathname);
  let f = path.join(DIST, p);
  if (!f.startsWith(DIST) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(DIST, "index.html");
  res.writeHead(200, { "content-type": MIME[path.extname(f)] || "application/octet-stream" });
  fs.createReadStream(f).pipe(res);
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const APP = `http://${HOST}:${server.address().port}/`;
const { db } = await weltBauen({ log: (s) => console.error("[welt] " + s) });

// ---- la semaine courante : cinq blocs inventés, une personne chacun, lundi 05:00-18:00 (13 h > 10 h) ----
const pad = (n) => String(n).padStart(2, "0");
const heute = new Date(); const montag = new Date(heute.getFullYear(), heute.getMonth(), heute.getDate() - ((heute.getDay() + 6) % 7));
const so = new Date(montag.getTime() + 6 * 86400000);
const TAG = `${pad(montag.getDate())}.${pad(montag.getMonth() + 1)}-${pad(so.getDate())}.${pad(so.getMonth() + 1)}.${String(so.getFullYear()).slice(2)}`;
const leer7 = () => Array.from({ length: 7 }, () => ({}));
const block = (titel, name) => {
  const titles = Array(7).fill(""); const days = leer7(); titles[0] = titel; days[0] = { uhrzeit: "05:00-18:00", kunde: "Musterbahn" };
  return { titles, days, pers: [{ perDay: leer7().map((x, d) => (d === 0 ? { gemeldet: name, funktion: "150 SA", abgerechnet: "", maId: "" } : x)) }] };
};
const neu = packWeek({ tag: TAG, monday: montag, blocks: NAMEN.map((n, i) => block(`Baustelle Muster ${i + 1}`, n)) });
const roh = (await db.query("select value from public.app_state where key = $1", ["plan:week:" + TAG])).rows[0];
const alt = roh ? JSON.parse(roh.value) : null;
const woche = alt ? { ...alt, blocks: [...(alt.blocks || []), ...neu.blocks] } : neu;
await db.query(`insert into public.app_state (key, value, version) values ($1, $2, 900001)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, ["plan:week:" + TAG, JSON.stringify(woche)]);
const master = KONTEN.find((k) => k.drole === "master");
await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: master.id, role: "authenticated" })]);
await db.exec("set role authenticated");
// passe 98 (nav37) : écrire sans empreintes sur une semaine déjà posée → refus CAS « erst_lesen » (voulu, wortlaut-532 ⑤).
// On LIT d'abord par plan_woche_lesen (comme l'app), on ajoute les cinq blocs à la semaine LUE, et on écrit avec ses empreintes.
let tabelle = null, gelesenAus = null;
try {
  const lu = (await db.query("select public.plan_woche_lesen($1) as r", [TAG])).rows[0].r;
  const basis = lu && lu.woche ? lu.woche : woche;
  gelesenAus = lu && lu.gelesen ? "plan_woche_lesen" : null;
  const ziel = lu && lu.woche ? { ...basis, blocks: [...(basis.blocks || []), ...neu.blocks] } : woche;
  tabelle = (await db.query("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) as r", [TAG, JSON.stringify(ziel), lu && lu.gelesen ? JSON.stringify(lu.gelesen) : null])).rows[0].r;
} catch (e) { tabelle = { fehler: String(e.message).slice(0, 200) }; }
await db.exec("reset role");
// Les valeurs EIN exactes (LOTS.json v4 ; lecteurs : smartSchalterAn/josanSchalterAn === "ein", trois lecteurs === "an").
export const SCHLUESSEL = { "josan.vorwarnen": "ein",
  "smart.ma_pastille": "ein", "smart.morgen_abend": "ein", "smart.ziele_44": "ein", "smart.kette_kompass": "an", "smart.vorschau_kette": "an",
  "smart.zwilling_woche": "an", "smart.staffelstab_lage": "ein", "smart.dauerauftrag_server": "ein", "smart.radar_lage": "ein",
  "josan.ma_heute": "ein", "josan.deutsch_zuerst": "ein", "josan.woher": "ein", "josan.zustaendig": "ein", "josan.handeln": "ein",
  "josan.lernen": "ein", "josan.arbzg_tor": "ein" };
const GESETZT = OHNE_MORGEN ? Object.fromEntries(Object.entries(SCHLUESSEL).filter(([k]) => k !== "smart.morgen_abend")) : SCHLUESSEL;
if (EIN) await db.query(`update public.app_config set value = value || $1::jsonb where key = 'read_from'`, [JSON.stringify(GESETZT)]);
if (process.env.BLICK_STATE) for (const [k, v] of Object.entries(JSON.parse(process.env.BLICK_STATE))) await db.query(`insert into public.app_state (key, value, version) values ($1, $2, 900002) on conflict (key) do update set value = excluded.value, version = excluded.version`, [k, JSON.stringify(v)]);
if (process.env.BLICK_EXTRA) await db.query(`update public.app_config set value = value || $1::jsonb where key = 'read_from'`, [process.env.BLICK_EXTRA]);
let lernenFunktionen = null;
if (OHNE_LERNEN) {
  for (const f of (await db.query("select p.oid::regprocedure::text as sig from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'josan_rueckmeldung_%'")).rows)
    await db.exec(`drop function ${f.sig}`);
  lernenFunktionen = Number((await db.query("select count(*)::int as n from pg_proc where proname like 'josan_rueckmeldung_%'")).rows[0].n);
}
const rfAlle = (await db.query("select value from public.app_config where key = 'read_from'")).rows[0];
const rf = (await db.query("select value ->> 'josan.vorwarnen' as v from public.app_config where key = 'read_from'")).rows[0];

// ---- mesures dans la page ----
function karteMessen() {
  const k = document.querySelector('[data-anker="lage.josan-vorwarnung"]');
  if (!k) return { da: false };
  const sichtbar = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
  const ks = getComputedStyle(k); const kr = k.getBoundingClientRect();
  const innenL = kr.left + parseFloat(ks.borderLeftWidth); const innenR = kr.right - parseFloat(ks.borderRightWidth);
  // polster : le plus petit écart entre un texte (ou un bouton) visible et le bord intérieur de la carte, à gauche et à droite.
  let minL = Infinity, minR = Infinity; const nah = [];
  const w = document.createTreeWalker(k, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) {
    if (!n.textContent.trim() || !n.parentElement || !sichtbar(n.parentElement)) continue;
    const rg = document.createRange(); rg.selectNodeContents(n); const t = rg.getBoundingClientRect(); if (!t.width) continue;
    const l = t.left - innenL, r = innenR - t.right; minL = Math.min(minL, l); minR = Math.min(minR, r);
    if (l < 16 || r < 16) nah.push(`${n.textContent.trim().slice(0, 30)} (${Math.round(l)}/${Math.round(r)} px)`);
  }
  for (const b of k.querySelectorAll("button, summary")) {
    if (!sichtbar(b)) continue; const r = b.getBoundingClientRect();
    const l = r.left - innenL, rr = innenR - r.right; minL = Math.min(minL, l); minR = Math.min(minR, rr);
    if (l < 16 || rr < 16) nah.push(`[${b.tagName.toLowerCase()}] ${(b.textContent || "").trim().slice(0, 30)} (${Math.round(l)}/${Math.round(rr)} px)`);
  }
  const UA_FOND = new Set(["rgb(239, 239, 239)", "rgb(240, 240, 240)", "rgb(233, 233, 237)", "rgb(221, 221, 221)", "buttonface"]);
  const knoepfe = [...k.querySelectorAll("button")].filter(sichtbar).map((b) => { const s = getComputedStyle(b);
    return { text: (b.textContent || "").trim().slice(0, 30), anker: b.getAttribute("data-anker"), fond: s.backgroundColor, rand: s.borderTopStyle + " " + s.borderTopWidth,
      nativ: s.borderTopStyle === "outset" || UA_FOND.has(s.backgroundColor) }; /* appearance reste « auto » sur un bouton stylé : on juge le fond et le bord */ });
  const arbzg = k.querySelector('[data-anker="lage.josan-vorwarnung.gruppe"][data-art="arbzg"]');
  const ausserhalb = arbzg ? [...arbzg.querySelectorAll('[data-anker="lage.josan-vorwarnung.satz"]')].filter((z) => !z.closest("details")) : [];
  const mehr = arbzg ? arbzg.querySelector('[data-anker="lage.josan-vorwarnung.mehr"]') : null;
  const text = k.innerText;
  return { da: true, polsterL: Math.round(minL), polsterR: Math.round(minR), nah: nah.slice(0, 20), knoepfe,
    satzArbzg: (text.match(/Arbeitszeitgesetz: diese Schicht verletzt eine Grenze/g) || []).length,
    gruppenArbzg: k.querySelectorAll('[data-anker="lage.josan-vorwarnung.gruppe"][data-art="arbzg"]').length,
    oeffnenArbzg: arbzg ? arbzg.querySelectorAll('[data-anker="lage.josan-vorwarnung.oeffnen"]').length : 0,
    oeffnenKarte: k.querySelectorAll('[data-anker="lage.josan-vorwarnung.oeffnen"]').length,
    zeilenSichtbar: ausserhalb.filter(sichtbar).length, zeilenAlle: arbzg ? arbzg.querySelectorAll('[data-anker="lage.josan-vorwarnung.satz"]').length : 0,
    mehrDa: !!mehr, mehrText: mehr ? (mehr.querySelector("summary") || {}).textContent || "" : "", mehrOffen: mehr ? mehr.open : null,
    namen: [...k.querySelectorAll(".jv-namen")].map((x) => x.textContent), breite: Math.round(kr.width),
    queren: document.documentElement.scrollWidth - document.documentElement.clientWidth };
}
// 10:36Z (prod 5e92b454df) : plus de carte. UNE ligne par nature dans « Heute zuerst ». On la mesure, et on la compare à
// la ligne « Pflicht nicht gedeckt » (même dessin attendu : hauteur, polster) quand la Lage en porte une.
function warnMessen() {
  const sichtbar = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
  const zeilen = [...document.querySelectorAll('[data-anker="lage.heute-zuerst.warnung"]')];
  const arbzg = zeilen.filter((z) => z.getAttribute("data-art") === "arbzg");
  const box = (li) => { const z = li.querySelector(".sx-tun-zeile") || li; const s = getComputedStyle(z); const r = z.getBoundingClientRect();
    const v = li.querySelector(".sx-tun-verb"); const vs = v ? getComputedStyle(v) : null;
    const ic = li.querySelector(".sx-tun-ic"); const ir = ic ? ic.getBoundingClientRect() : null;
    return { pastille: ir ? `${Math.round(ir.width)}x${Math.round(ir.height)}` : null, zeilenhoehe: vs ? vs.lineHeight : null, schrift: vs ? vs.fontSize : null, minHoehe: s.minHeight, hoehe: Math.round(r.height), pl: s.paddingLeft, pr: s.paddingRight, pt: s.paddingTop, pb: s.paddingBottom, links: Math.round(r.left), breite: Math.round(r.width), text: (li.innerText || "").replace(/\s+/g, " ").trim().slice(0, 120) }; };
  // Référence (M1 10:38Z) : la ligne « zuerst » de la même carte ; à défaut, une ligne « Pflicht nicht gedeckt » de la Lage (M1 10:36Z).
  const zuerst = document.querySelector('[data-anker="lage.heute-zuerst"] [data-anker="lage.heute-zuerst.zeile"]');
  const ref = zuerst || [...document.querySelectorAll('[data-anker="lage.tor"] li.sx-tun-li')].find((li) => /Pflicht nicht gedeckt/.test(li.textContent || "") && !li.matches('[data-anker="lage.heute-zuerst.warnung"]'));
  const refArt = zuerst ? "zuerst" : ref ? "pflicht" : null;
  const w = arbzg[0] || null;
  const abgeschnitten = w ? [...w.querySelectorAll(".sx-tun-verb, .sx-tun-sub, .sx-tun-sub span, .sx-tun-n")].filter(sichtbar)
    .filter((el) => el.scrollWidth > el.clientWidth + 1 || getComputedStyle(el).textOverflow === "ellipsis" && el.scrollWidth > el.clientWidth).map((el) => el.className + " «" + el.textContent.slice(0, 40) + "»") : [];
  return { zeilen: zeilen.length, arbzg: arbzg.length, imHeuteZuerst: arbzg.filter((z) => !!z.closest('[data-anker="lage.heute-zuerst"]')).length,
    altKarte: document.querySelectorAll(".josan-vorwarnung").length, heuteZuerst: document.querySelectorAll('[data-anker="lage.heute-zuerst"]').length,
    warn: w ? { ...box(w), verb: (w.querySelector(".sx-tun-verb") || {}).textContent || "", namen: (w.querySelector(".sx-tun-sub") || {}).textContent || "",
      n: Number((w.querySelector(".sx-tun-n") || {}).textContent || NaN), punkt: !!w.querySelector(".sx-tun-ic.sx-ton-rot .sx-dot"), chevron: !!w.querySelector(".sx-chevron"),
      oeffnen: w.querySelectorAll('[data-anker="lage.josan-vorwarnung.oeffnen"]').length } : null,
    ref: ref ? { ...box(ref), art: refArt } : null, abgeschnitten };
}
function fokusMessen(sel) {
  const k = document.querySelector(sel || '[data-anker="lage.josan-vorwarnung"]'); if (!k) return [];
  const out = [];
  for (const b of [...k.querySelectorAll("button:not([disabled]), summary")].slice(0, 8)) {
    if (!b.getBoundingClientRect().width) continue;
    b.focus();
    const s = getComputedStyle(b);
    const ok = document.activeElement === b && ((s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== "none"));
    out.push({ text: (b.textContent || "").trim().slice(0, 30), sichtbar: !!ok, outline: s.outlineStyle + " " + s.outlineWidth, schatten: s.boxShadow });
    b.blur();
  }
  return out;
}
// Mesure générique d'une carte / d'un écran : polster (texte et boutons vs bord intérieur), textes collés (< 4 px du bord
// d'un ancêtre encadré), boutons natifs, blocs répétés (même phrase ≥ 25 caractères dans deux feuilles distinctes).
function allgemeinMessen(sel) {
  const k = document.querySelector(sel);
  if (!k) return { da: false };
  const sichtbar = (el) => { const r = el.getBoundingClientRect(); const s = getComputedStyle(el); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
  if (!sichtbar(k)) return { da: true, sichtbar: false };
  const ks = getComputedStyle(k); const kr = k.getBoundingClientRect();
  const innenL = kr.left + parseFloat(ks.borderLeftWidth); const innenR = kr.right - parseFloat(ks.borderRightWidth);
  const karte = (el) => { const s = getComputedStyle(el); return (parseFloat(s.borderLeftWidth) > 0 && s.borderLeftStyle !== "none") || (s.boxShadow && s.boxShadow !== "none"); };
  const name = (el) => el.tagName.toLowerCase() + (el.getAttribute("data-anker") ? `[${el.getAttribute("data-anker")}]` : "") + (typeof el.className === "string" && el.className ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
  let minL = Infinity, minR = Infinity; const nah = []; const kleber = []; const saetze = new Map(); const jeElement = new Map(); const ids = new Map();
  const elementVon = (el) => { let a = el.parentElement; while (a && a !== k) { if (a.tagName === "LI" || karte(a)) break; a = a.parentElement; } return a || k; };
  const w = document.createTreeWalker(k, NodeFilter.SHOW_TEXT); let n;
  while ((n = w.nextNode())) {
    const t0 = n.textContent.trim(); const el = n.parentElement;
    if (!t0 || !el || !sichtbar(el) || el.closest("svg")) continue;
    const rg = document.createRange(); rg.selectNodeContents(n); const t = rg.getBoundingClientRect(); if (!t.width) continue;
    const l = t.left - innenL, r = innenR - t.right; minL = Math.min(minL, l); minR = Math.min(minR, r);
    if (l < 16 || r < 16) nah.push(`${t0.slice(0, 30)} (${Math.round(l)}/${Math.round(r)} px)`);
    if (!el.closest("button,input,select,textarea")) {
      let a = el; while (a && a !== k.parentElement && !karte(a)) a = a.parentElement;
      if (a && a !== k.parentElement) { const ar = a.getBoundingClientRect(); const as = getComputedStyle(a);
        if (t.left - (ar.left + parseFloat(as.borderLeftWidth)) < 4 || (ar.right - parseFloat(as.borderRightWidth)) - t.right < 0) kleber.push(`${t0.slice(0, 30)} ⊂ ${name(a)}`); }
    }
    // M1 13:01Z : on juge par élément ; les bulles de l'utilisateur (assistent.frage) et les puces de suggestion
    // (assistent.beispiel / assistent.vorschlag) ne comptent pas dans « répété » ni « plus de 2 fois ».
    if (t0.length >= 25 && !el.closest('[data-anker="assistent.frage"],[data-anker="assistent.beispiel"],[data-anker="assistent.vorschlag"]')) { saetze.set(t0, (saetze.get(t0) || 0) + 1);
      const e = elementVon(el); if (!ids.has(e)) ids.set(e, ids.size); const key = ids.get(e) + "\u0000" + t0; jeElement.set(key, (jeElement.get(key) || 0) + 1); }
  }
  const UA_FOND = new Set(["rgb(239, 239, 239)", "rgb(240, 240, 240)", "rgb(233, 233, 237)", "rgb(221, 221, 221)", "buttonface"]);
  const knoepfe = [...k.querySelectorAll("button")].filter(sichtbar);
  const nativ = knoepfe.filter((b) => { const s = getComputedStyle(b); return s.borderTopStyle === "outset" || UA_FOND.has(s.backgroundColor); }).map((b) => name(b) + " «" + (b.textContent || "").trim().slice(0, 25) + "»");
  return { da: true, sichtbar: true, polsterL: Math.round(minL), polsterR: Math.round(minR), nah: nah.slice(0, 20), kleber: kleber.slice(0, 20), nativ,
    knoepfe: knoepfe.length,
    // M1 12:16Z : répété = le même texte deux fois DANS UN MÊME élément (li ou carte) ; la même note dans deux documents
    // différents est permise. Limite globale : pas plus de 2 fois le même texte sur l'écran.
    wiederholt: [...jeElement].filter(([, c]) => c > 1).map(([key, c]) => `${c}× ${key.split("\u0000")[1].slice(0, 50)}`),
    zuOft: [...saetze].filter(([, c]) => c > 2).map(([t, c]) => `${c}× ${t.slice(0, 50)}`),
    gleicheNoten: [...saetze].filter(([, c]) => c > 1).map(([t, c]) => `${c}× ${t.slice(0, 50)}`), klassen: k.className || "", breite: Math.round(kr.width) };
}

const nutzer = new Map(KONTEN.map((k) => [k.email, k]));
const browser = await chromium.launch({ args: ["--no-sandbox", `--host-resolver-rules=MAP ${HOST} 127.0.0.1`] });
const fremd = []; const konsole = []; const lernenRufe = [];
async function sitzung(drole) {
  const konto = KONTEN.find((k) => k.drole === drole);
  const rest = new PgRest(db, nutzer);
  const ctx = await browser.newContext({ viewport: { width: BB, height: BB < 760 ? 844 : 900 }, deviceScaleFactor: BB < 760 ? 2 : 1, isMobile: BB < 760, hasTouch: BB < 760, colorScheme: BS, serviceWorkers: "block" });
  if (BS === "dark") await ctx.addInitScript(() => { const f = () => { if (document.documentElement.getAttribute("data-theme") !== "dark") document.documentElement.setAttribute("data-theme", "dark"); }; new MutationObserver(f).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] }); f(); });
  const page = await ctx.newPage();
  if (Number(process.env.BLICK_CPU || 0) > 1) { const cdp = await ctx.newCDPSession(page); await cdp.send("Emulation.setCPUThrottlingRate", { rate: Number(process.env.BLICK_CPU) }); }
  page.on("console", (m) => { if (m.type() === "error") konsole.push(drole + ": " + m.text().slice(0, 200)); });
  page.on("pageerror", (e) => konsole.push(drole + ": pageerror: " + String(e).slice(0, 200)));
  await ctx.routeWebSocket(/.*/, (ws) => {
    ws.onMessage((r0) => {
      let m; try { m = JSON.parse(String(r0)); } catch { return; }
      const arr = Array.isArray(m); const [jr, ref, topic, event, payload] = arr ? m : [m.join_ref, m.ref, m.topic, m.event, m.payload];
      const antwort = (resp) => ws.send(JSON.stringify(arr ? [jr, ref, topic, "phx_reply", { status: "ok", response: resp }] : { join_ref: jr, ref, topic, event: "phx_reply", payload: { status: "ok", response: resp } }));
      if (event === "phx_join") antwort({ postgres_changes: ((payload && payload.config && payload.config.postgres_changes) || []).map((c, i) => ({ ...c, id: i + 1 })) });
      else if (event === "heartbeat" || event === "access_token" || event === "phx_leave") antwort({});
    });
  });
  await ctx.route("**/*", async (route) => {
    const r = route.request(); const url = r.url();
    if (url.startsWith(APP.slice(0, -1))) return route.continue();
    if (!url.startsWith(FAKE)) { fremd.push(url.slice(0, 120)); return route.abort(); }
    let antwort;
    globalThis.__R && globalThis.__R.push({ t: Date.now(), m: r.method(), u: url.replace(FAKE, "").split("?")[0], q: (url.split("?")[1] || "").slice(0, 80) });
    if (Number(process.env.BLICK_LATENZ || 0) > 0) await warten(Number(process.env.BLICK_LATENZ));
    try { antwort = await rest.behandeln({ method: r.method(), url, headers: r.headers(), body: r.postData() }); }
    catch (e) { antwort = { status: 500, body: JSON.stringify({ message: String(e) }) }; }
    if (/rpc\/josan_rueckmeldung_/.test(url)) lernenRufe.push({ rpc: url.split("rpc/")[1].split("?")[0], status: antwort.status });
    await route.fulfill({ status: antwort.status, headers: { "content-type": "application/json", "access-control-allow-origin": "*", ...(antwort.headers || {}) }, body: antwort.body });
  });
  globalThis.__T = { t0: Date.now() }; globalThis.__R = [];
  await ctx.addInitScript(() => { window.__lt = []; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) window.__lt.push({ s: Math.round(e.startTime), d: Math.round(e.duration) }); }).observe({ type: "longtask", buffered: true }); } catch {} });
  await page.goto(APP, { waitUntil: "domcontentloaded" });
  globalThis.__T.dom = Date.now();
  await page.waitForSelector("input[type=email]", { timeout: 120000 });
  globalThis.__T.form = Date.now();
  if (drole !== "mitarbeiter") await page.getByText("Disposition", { exact: true }).first().click().catch(() => {});
  await page.fill("input[type=email]", konto.email);
  await page.fill("input[type=password]", PASSWORT);
  globalThis.__T.submit = Date.now();
  await page.evaluate(() => document.querySelector("form button[type=submit]").click());
  const fertig = drole === "mitarbeiter" ? '[data-anker="ma-tabbar"]' : "[data-view]";
  await page.waitForFunction((f) => !document.querySelector("input[type=email]") && !document.querySelector(".boot") && !!document.querySelector(f), fertig, { timeout: 120000 });
  globalThis.__T.fertig = Date.now();
  await warten(5000);
  return { ctx, page };
}

const dunkel = async (pg) => { if (BS !== "dark") return; const v = await pg.evaluate(() => { document.documentElement.dataset.theme = "dark"; return document.documentElement.dataset.theme; }); await warten(400); if (v !== "dark") console.error("BLICK theme non posé"); };
const klick = (page, sel) => page.evaluate((s) => { const el = document.querySelector(s); if (el) el.click(); return !!el; }, sel);
const gehZu = async (page, view) => { const ok = (await klick(page, `[data-anker="menue-eintrag-${view}"]`)) || (await klick(page, `[data-view="${view}"]`));
  await page.evaluate(() => { document.querySelector(".side")?.classList.remove("open"); document.body.classList.remove("nav-open"); }); await warten(2500); return ok; };
const da = (page, sel, ms = 15000) => page.waitForSelector(sel, { timeout: ms, state: "attached" }).then(() => true).catch(() => false);
async function karte(page, name, sel, { bild = true } = {}) {
  const loc = page.locator(sel).first();
  if (await loc.count()) await loc.scrollIntoViewIfNeeded().catch(() => {});
  await warten(300);
  const m = await page.evaluate(allgemeinMessen, sel);
  await page.keyboard.press("Tab");
  m.fokus = m.da ? await page.evaluate(fokusMessen, sel) : [];
  if (BILDER && bild && m.da && EIN) { fs.mkdirSync(BILDER, { recursive: true }); await dunkel(page); await loc.screenshot({ path: path.join(BILDER, `${LAUF}-${BT}-${name}.png`) }).catch(() => {}); }
  return m;
}

const out = { ein: EIN, ohneLernen: OHNE_LERNEN, tag: TAG, tabelle, gelesenAus, readFrom: rf ? rf.v : null, lernenFunktionen,
  lauf: LAUF, morgenAbend: (typeof rfAlle.value === "string" ? JSON.parse(rfAlle.value) : rfAlle.value)["smart.morgen_abend"] || null,
  schluessel: rfAlle ? Object.keys(SCHLUESSEL).filter((k) => (typeof rfAlle.value === "string" ? JSON.parse(rfAlle.value) : rfAlle.value)[k] === SCHLUESSEL[k]).length : 0, karten: {} };
try {
  // ---------- chefin : Lage ----------


  if (process.env.BLICK_AUSGABE) {
    const res = []; const rollen = (process.env.BLICK_ROLLEN || "master,material").split(",");
    const combos = (process.env.BLICK_COMBOS || "1440-light,1440-dark,390-light,390-dark").split(",").map((c) => c.split("-"));
    const png = fs.readFileSync(process.env.BLICK_FOTO);
    const klickText = async (pg, re, sel = "button, a, [role=tab], [role=button], summary, .tab, li") => pg.locator(sel).filter({ hasText: re }).first().click({ timeout: 4000 }).then(() => true).catch(() => false);
    const wahl = async (pg, scope, platz, idx = 1) => { const k = pg.locator(`${scope} .jw-knopf`).filter({ hasText: platz }).first(); if (!(await k.count())) return "kein-knopf"; await k.click({ timeout: 4000 }).catch(() => {}); await warten(500);
      const opts = pg.locator(".jw-blatt [role=option]"); const n = await opts.count(); if (idx instanceof RegExp) { let j = -1; for (let q = 0; q < n; q++) if (idx.test(await opts.nth(q).innerText())) { j = q; break; } idx = j < 0 ? 1 : j; } if (n <= idx) { await pg.keyboard.press("Escape").catch(() => {}); return "optionen:" + n; } const t = (await opts.nth(idx).innerText()).trim(); await opts.nth(idx).click({ timeout: 4000 }).catch(() => {}); await warten(800); return t; };
    for (const rolle of rollen) for (const [b0, s] of combos) {
      const b = Number(b0); BB = b; BS = s; BT = `${b}-${s}`; const e = { rolle, combo: BT, schritte: [] };
      const log = (k, v) => e.schritte.push([k, v]);
      const bild = async (pg, name, loc = null) => { await dunkel(pg); const d = path.join(BILDER, `${rolle}-${BT}-${name}.png`); fs.mkdirSync(BILDER, { recursive: true });
        if (loc && (await loc.count())) { await loc.first().scrollIntoViewIfNeeded().catch(() => {}); await warten(300); }
        await pg.screenshot({ path: d }).catch(() => {}); if (loc && (await loc.count())) await loc.first().screenshot({ path: d.replace(".png", "-block.png") }).catch(() => {});
        const m = await pg.evaluate(() => { const el = document.querySelector('[data-anker="material-ausgabe-art"]'); const r = el && el.getBoundingClientRect();
          return { scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth, art: r ? { x: Math.round(r.x), w: Math.round(r.width), sw: el.scrollWidth, cw: el.clientWidth } : null,
            knoepfe: el ? [...el.querySelectorAll("button")].map((x) => { const q = x.getBoundingClientRect(); return { t: (x.innerText || "").trim().slice(0, 40), w: Math.round(q.width), h: Math.round(q.height), r: Math.round(q.right), dis: x.disabled }; }) : [],
            toast: [...document.querySelectorAll('[class*="toast"]')].map((x) => (x.innerText || "").trim().slice(0, 100)).filter(Boolean).slice(0, 3) }; });
        log("bild:" + name, m); };
      const z = await sitzung(rolle); const pg = z.page;
      try {
        log("menue", await pg.evaluate(() => { const el = [...document.querySelectorAll('.side [data-anker^="menue-eintrag-"]')].find((x) => /^Material/.test((x.innerText || "").trim())); if (el) { el.click(); return el.getAttribute("data-anker"); } return null; }));
        await pg.evaluate(() => { document.querySelector(".side")?.classList.remove("open"); document.body.classList.remove("nav-open"); }); await warten(2500);
        await bild(pg, "00-material");
        log("tabs", await pg.evaluate(() => [...document.querySelectorAll("nav a, nav button, [role=tab], .mainbar ~ * a, .mainbar ~ * button")].map((x) => (x.innerText || "").trim()).filter(Boolean).slice(0, 40)));
        log("tab-je-baustelle", await klickText(pg, /^\s*(Material )?je Baustelle\s*$/)); await warten(2000);
        if (!(await pg.locator(".jw-knopf").filter({ hasText: /Ausgabe: Baustelle wählen/ }).count())) { log("tab-qr0", await pg.getByText("QR-Verfolgung & Verlauf", { exact: true }).first().click({ timeout: 4000 }).then(() => "qr-verfolgung").catch(() => pg.getByText("Material-QR", { exact: true }).first().click({ timeout: 4000 }).then(() => "material-qr").catch(() => false))); await warten(2500); await bild(pg, "01-je-baustelle"); }
        log("baustelle", await wahl(pg, "", /Ausgabe: Baustelle wählen/)); await warten(1500);
        const F = '[data-anker="material-sammel-ausgabe-formular"]';
        log("formular", await pg.locator(F).count());
        log("empfaenger", await wahl(pg, F, /Empfänger/, /nicht eingeplant/)); await warten(800);
        const grund = pg.locator(`${F} label:has-text("Warum NICHT") input`); if (await grund.count()) { await grund.first().fill("Bank-Test"); log("grund", true); }
        let zeilen = await pg.locator(`${F} [data-anker="material-artikel-ausgeben"]:not([disabled])`).count(); log("zeilen", zeilen);
        if (!zeilen) { log("zusatz", await wahl(pg, F, /Weiteren Artikel/)); await warten(1000); zeilen = await pg.locator(`${F} [data-anker="material-artikel-ausgeben"]:not([disabled])`).count(); log("zeilen2", zeilen); }
        await bild(pg, "0-formular", pg.locator(F));
        await pg.locator(`${F} [data-anker="material-artikel-ausgeben"]:not([disabled])`).first().click({ timeout: 4000 }).catch((x) => log("klick-ausgeben", String(x).slice(0, 80))); await warten(1500);
        const A = pg.locator('[data-anker="material-ausgabe-art"]'); log("wahl-da", await A.count());
        await bild(pg, "1-wahl", A);
        if (await A.count()) {
          await pg.locator('[data-anker="material-ausgabe-abgelegt"]').click({ timeout: 4000 }).catch(() => {}); await warten(800);
          await bild(pg, "2-abgelegt-leer", A);
          await pg.locator('[data-anker="material-ausgabe-ablageort"]').fill("Container Gleis 3").catch(() => {});
          await pg.locator('[data-anker="material-ausgabe-ablagefoto"]').setInputFiles({ name: "ablage.jpg", mimeType: "image/png", buffer: png }).catch((x) => log("foto", String(x).slice(0, 80))); await warten(800);
          await bild(pg, "3-abgelegt-voll", A);
          await pg.locator('[data-anker="material-ausgabe-ablage-buchen"]').click({ timeout: 4000 }).catch((x) => log("buchen", String(x).slice(0, 80))); await warten(3500);
          await bild(pg, "3b-nach-buchen", pg.locator(F));
          await bild(pg, "3c-seite");
          log("verlauf-texte", await pg.evaluate(() => [...document.querySelectorAll("button, a, [role=tab], summary")].map((x) => (x.innerText || "").trim()).filter((x) => /Verlauf|QR/.test(x)).slice(0, 20)));
          await pg.evaluate(() => window.scrollTo(0, 0)); await warten(500);
          log("nav:QR-Verfolgung&Verlauf", await pg.getByText("QR-Verfolgung & Verlauf", { exact: true }).first().click({ timeout: 4000 }).then(() => true).catch(() => false)); await warten(1500);
          log("nav:Journal", await pg.locator(":is(button,a,[role=tab]):visible").filter({ hasText: /^\s*Journal/ }).first().click({ timeout: 3000 }).then(() => true).catch(() => false)); await warten(1500);
          for (const nm of ["Verlauf"]) { log("nav:" + nm, await pg.locator(":is(button,a,[role=tab]):visible").filter({ hasText: new RegExp("^\\s*" + nm + "\\s*\\d*\\s*$") }).first().click({ timeout: 4000 }).then(() => true).catch((x) => String(x).slice(0, 60))); await warten(2000); }
          const zeile = pg.locator("tr").filter({ hasText: /Leitkegel/ }).filter({ hasText: /Foto/ });
          log("verlauf-zeile", await zeile.first().innerText().catch(() => null));
          await bild(pg, "4-verlauf", zeile);
          const chip = pg.locator('[data-anker="material-verlauf-uebergabe"], :text("📍 Abgelegt")'); log("chip", await chip.count()); log("chip-texte", await pg.locator(':text("Abgelegt:")').allInnerTexts().catch(() => []));
          if (!(await chip.count())) { log("nav:QR-Verfolgung", await pg.locator(":is(button,a,[role=tab]):visible").filter({ hasText: /^\s*📷\s*QR-Verfolgung\s*$/ }).first().click({ timeout: 4000 }).then(() => true).catch(() => false)); await warten(2500);
            const j = pg.locator("text=/JOURNAL — MATERIALBEWEGUNGEN/"); log("journal", await j.count()); if (await j.count()) { await j.first().click().catch(() => {}); await warten(1500); } log("chip2", await chip.count()); }
          if (await chip.count()) { log("chip-text", await chip.first().innerText()); await bild(pg, "4b-journal", pg.locator("tr").filter({ has: chip }).first()); }
        }
      } catch (x) { log("fehler", String(x).slice(0, 200)); }
      res.push(e); await z.ctx.close();
    }
    const matRows = (await db.query("select key, (value::jsonb -> 'bewegungen' -> -1)::text as v from public.app_state where key ilike '%material%'")).rows;
    console.log("ERGEBNIS " + JSON.stringify({ ausgabe: res, matRows, fremd: fremd.length, konsole: konsole.slice(0, 30) }));
    await browser.close(); process.exit(0);
  }
  if (process.env.BLICK_PERF) {
    const res = []; const N = Number(process.env.BLICK_N || 3);
    const mess = async (pg) => pg.evaluate(() => { const r = performance.getEntriesByType("resource"); const js = r.filter((x) => /\.js(\?|$)/.test(x.name));
      const nav = performance.getEntriesByType("navigation")[0] || {};
      return { jsAnzahl: js.length, jsKB: Math.round(js.reduce((s, x) => s + (x.decodedBodySize || 0), 0) / 1024), jsNamen: js.map((x) => x.name.split("/").pop()),
        cssKB: Math.round(r.filter((x) => /\.css(\?|$)/.test(x.name)).reduce((s, x) => s + (x.decodedBodySize || 0), 0) / 1024),
        lt: (window.__lt || []).slice(), domContentLoaded: Math.round(nav.domContentLoadedEventEnd || 0), heapMB: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1048576) : null }; });
    const ltStat = (lt) => ({ lt200: lt.filter((x) => x.d > 200).length, ltMax: Math.max(0, ...lt.map((x) => x.d)), ltSumme: lt.reduce((s, x) => s + x.d, 0) });
    const ziele = (process.env.BLICK_ZIELE || "einsatzleiter|1440|@Disposition:Wochenplan;mitarbeiter|390|heute,plan").split(";").map((z) => { const [r, b, v] = z.split("|"); return [r, Number(b), v ? v.split(",") : []]; });
    for (const [rolle, b, views] of ziele) for (let i = 0; i < N; i++) {
      BB = b; BS = "light"; BT = `${b}-light`;
      const z = await sitzung(rolle); const T = { ...globalThis.__T }; const R0 = globalThis.__R.slice();
      const m0 = await mess(z.page);
      const imFenster = R0.filter((x) => x.t <= T.fertig + 5000);
      const e = { rolle, breite: b, lauf: i, loginBisFertig: T.fertig - T.submit, gotoBisDom: T.dom - T.t0, gotoBisForm: T.form - T.t0,
        loginBisRuhe: imFenster.length ? Math.max(...imFenster.map((x) => x.t)) - T.submit : null,
        restBisFertig: R0.filter((x) => x.t <= T.fertig).length, restBisRuhe: imFenster.length,
        restTabellen: Object.entries(imFenster.reduce((o, x) => { const k = x.m + " " + x.u; o[k] = (o[k] || 0) + 1; return o; }, {})).sort((a, c) => c[1] - a[1]),
        start: { jsAnzahl: m0.jsAnzahl, jsKB: m0.jsKB, cssKB: m0.cssKB, heapMB: m0.heapMB, jsNamen: m0.jsNamen, ...ltStat(m0.lt), lt: m0.lt.filter((x) => x.d > 100) }, views: [] };
      for (const v of views) {
        const n0 = globalThis.__R.length; const lt0 = await z.page.evaluate(() => (window.__lt || []).length); const t1 = Date.now();
        let ok;
        if (rolle === "mitarbeiter") ok = await z.page.evaluate((v) => { const el = document.querySelector(`[data-anker="ma-tab-${v}"]`) || [...document.querySelectorAll('[data-anker^="ma-tab-"]')].find((x) => new RegExp(v, "i").test(x.innerText || "")); if (el) { el.click(); return el.getAttribute("data-anker"); } return null; }, v);
        else { const [vv, label] = v.split(":"); ok = await z.page.evaluate((txt) => { const el = [...document.querySelectorAll('.side [data-anker^="menue-eintrag-"]')].find((x) => (x.innerText || "").trim().startsWith(txt)); if (el) { el.click(); return el.getAttribute("data-anker"); } return null; }, vv.slice(1)); await warten(500);
          if (label) ok = ok + ":" + await z.page.locator(".mainbar ~ * a, .mainbar ~ * button, nav a, nav button, [role=tab]").filter({ hasText: new RegExp("^\\s*" + label + "\\s*$") }).first().click({ timeout: 4000 }).then(() => "tab").catch(() => "ohne-tab"); }
        await warten(6000);
        const neu = globalThis.__R.slice(n0); const m1 = await mess(z.page); const lt = m1.lt.slice(lt0);
        e.views.push({ v, ok, rest: neu.length, restRuheMs: neu.length ? Math.max(...neu.map((x) => x.t)) - t1 : 0, restTabellen: Object.entries(neu.reduce((o, x) => { const k = x.m + " " + x.u; o[k] = (o[k] || 0) + 1; return o; }, {})).sort((a, c) => c[1] - a[1]),
          jsAnzahl: m1.jsAnzahl, jsKB: m1.jsKB, heapMB: m1.heapMB, ...ltStat(lt), lt: lt.filter((x) => x.d > 100),
          titel: await z.page.evaluate(() => (document.querySelector(".shell .main>.mainbar") || document.querySelector("main h1, main h2") || {}).innerText?.replace(/\s+/g, " ").slice(0, 60) || null) });
      }
      if (BILDER && i === 0) { fs.mkdirSync(BILDER, { recursive: true }); await z.page.screenshot({ path: path.join(BILDER, `perf-${rolle}-${b}.png`) }).catch(() => {}); }
      res.push(e); await z.ctx.close();
    }
    console.log("ERGEBNIS " + JSON.stringify({ perf: res, fremd: fremd.length, konsole: konsole.slice(0, 20) }));
    await browser.close(); process.exit(0);
  }
  if (process.env.BLICK_VIEWS) {
    const res = []; const liste = process.env.BLICK_VIEWS.split(",");
    const combos = (process.env.BLICK_COMBOS || "1440-light,1440-dark,390-light,390-dark").split(",").map((c) => c.split("-"));
    for (const [b0, s] of combos) {
      const b = Number(b0); BB = b; BS = s; BT = `${b}-${s}`;
      const z = await sitzung(process.env.BLICK_ROLLE || "chefin");
      for (const spec of liste) {
        const [view, label] = spec.split(":");
        const ok = view.startsWith("@") ? await z.page.evaluate((txt) => { const e = [...document.querySelectorAll('.side [data-anker^="menue-eintrag-"]')].find((x) => (x.innerText || x.textContent || "").trim().startsWith(txt)); if (e) { e.click(); return e.getAttribute("data-anker"); } return null; }, view.slice(1)).then(async (r) => { await z.page.evaluate(() => { document.querySelector(".side")?.classList.remove("open"); document.body.classList.remove("nav-open"); }); await warten(2500); return r; }) : await gehZu(z.page, view);
        let tab = null;
        if (label) { tab = await z.page.locator(".mainbar ~ * a, .mainbar ~ * button, nav a, nav button, [role=tab]").filter({ hasText: new RegExp("^\\s*" + label + "\\s*$") }).first().click({ timeout: 4000 }).then(() => true).catch(() => false); await warten(2000); }
        const schritte = []; for (const sel of (process.env.BLICK_SCHRITTE || "").split("|").filter(Boolean)) { schritte.push([sel, sel.startsWith("text=") ? await z.page.getByText(sel.slice(5), { exact: true }).locator("visible=true").first().click({ timeout: 4000 }).then(() => true).catch(() => false) : await klick(z.page, sel)]); await warten(1500); }
        await dunkel(z.page);
        if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await z.page.screenshot({ path: path.join(BILDER, `${view.replace("@","").replace(/[^A-Za-z0-9]+/g,"_")}-${BT}-ecran.png`) }).catch(() => {}); }
        if (BILDER && process.env.BLICK_WURZEL) { const w = z.page.locator(process.env.BLICK_WURZEL).first(); if (await w.count()) { fs.mkdirSync(BILDER, { recursive: true }); await w.screenshot({ path: path.join(BILDER, `${view.replace("@","").replace(/[^A-Za-z0-9]+/g,"_")}${label ? "-" + label.replace(/[^A-Za-z0-9]+/g, "_") : ""}-${BT}-panel.png`) }).catch(() => {}); } }
        const m = await z.page.evaluate(() => ({ titel: (document.querySelector(".shell .main>.mainbar") || {}).innerText?.replace(/\s+/g, " ").slice(0, 120) || null, scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth,
          band: !!document.querySelector('[data-anker*="band"],[class*="band-sieben"],[class*="denkt"]'), verbunden: [...document.querySelectorAll("button")].some((x) => /Verbunden/.test(x.innerText || "")) }));
        const datei = `${view.replace("@","").replace(/[^A-Za-z0-9]+/g,"_")}${label ? "-" + label.replace(/[^A-Za-z0-9]+/g, "_") : ""}-${BT}.png`;
        if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await z.page.screenshot({ path: path.join(BILDER, datei), fullPage: true }).catch(() => {}); }
        const wm = process.env.BLICK_WURZEL ? await z.page.evaluate((sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), w: Math.round(r.width), sw: e.scrollWidth, cw: e.clientWidth }; }, process.env.BLICK_WURZEL) : null;
        res.push({ spec, breite: b, schema: s, navigiert: ok, tab, datei, schritte, wurzel: wm, ...m });
      }
      await z.ctx.close();
    }
    console.log("ERGEBNIS " + JSON.stringify({ views: res, fremd: fremd.length, konsole: konsole.slice(0, 20) }));
    await browser.close(); process.exit(0);
  }
  if (process.env.BLICK_LN) {
    const res = [];
    const messenLn = () => {
      const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.display !== "none" && cs.visibility !== "hidden"; };
      const faden = document.querySelector(".shell .main>.nav-faden") || document.querySelector(".nav-faden");
      const lis = faden ? [...faden.querySelectorAll(".nav-faden-liste>li")].filter(vis) : [];
      const fadenText = lis.map((l) => (l.innerText || "").replace(/\s+/g, " ").trim()).filter(Boolean);
      const bar = document.querySelector(".shell .main>.mainbar");
      const wp = bar && bar.querySelector(":scope>.wp");
      const titel = bar && [...bar.querySelectorAll("h1,h2,.mainbar-titel,.titel,[class*=titel]")].find(vis);
      const box = (e) => { if (!e) return null; const r = e.getBoundingClientRect(); return { x: Math.round(r.x), y: Math.round(r.y), w: Math.round(r.width), h: Math.round(r.height), cy: Math.round(r.y + r.height / 2) }; };
      const pfeile = wp ? [...wp.querySelectorAll(":scope>button")].filter(vis).map((b) => ({ ...box(b), t: (b.innerText || "").trim() })) : [];
      const wpcs = wp ? getComputedStyle(wp) : null;
      return { fadenText, fadenRoh: faden ? (faden.innerText || "").replace(/\s+/g, " ").trim() : null, titel: titel ? { text: (titel.innerText || "").trim().slice(0, 60), ...box(titel) } : null, wp: wp ? { ...box(wp), rand: wpcs.borderTopWidth + " " + wpcs.borderTopStyle, grund: wpcs.backgroundColor } : null, pfeile,
        ueberlauf: { scrollW: document.documentElement.scrollWidth, innerW: window.innerWidth } };
    };
    for (const [b, s] of [[1440, "light"], [1440, "dark"], [1100, "light"], [1100, "dark"], [390, "light"], [390, "dark"]]) {
      BB = b; BS = s; BT = `${b}-${s}`;
      const z = await sitzung("chefin");
      for (const view of ["ln", "plan"]) {
        if (view === "plan" && b !== 1440) continue;
        const ok = await gehZu(z.page, view); await warten(1500); await dunkel(z.page);
        const m = await z.page.evaluate(messenLn);
        if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await z.page.screenshot({ path: path.join(BILDER, `${view}-${BT}.png`) }).catch(() => {}); }
        res.push({ view, breite: b, schema: s, navigiert: ok, ...m });
      }
      await z.ctx.close();
    }
    console.log("ERGEBNIS " + JSON.stringify({ ln: res, fremd: fremd.length, konsole: konsole.slice(0, 10) }));
    await browser.close(); process.exit(0);
  }
  const { ctx, page } = await sitzung("chefin");
  if (LOT2) {
    const frage = async (pg, text) => { await klick(pg, '[data-anker="assistent.reiter-gespraech"]'); await warten(300);
      const ok = await pg.fill('[data-anker="assistent.eingabe"]', text).then(() => true).catch(() => false);
      if (ok) { await klick(pg, '[data-anker="assistent.fragen"]'); await warten(3500); } return ok; };
    const zahl = (pg, sel) => pg.evaluate((x) => document.querySelectorAll(x).length, sel);
    out.assistentNavigiert = await gehZu(page, "assistent");
    out.assistent = await da(page, '[data-anker="assistent.feld"]', 30000);
    await warten(3000);
    // josan.woher : on pose les exemples de l'écran un à un, jusqu'à une réponse chiffrée qui porte [assistent.woher].
    const chips = await page.evaluate(() => [...document.querySelectorAll('[data-anker="assistent.beispiel"]')].map((b) => (b.textContent || "").trim()));
    out.woherVersuche = [];
    for (const t of chips.slice(0, 9)) {
      await frage(page, t);
      const n = await zahl(page, '[data-anker="assistent.woher"]');
      out.woherVersuche.push({ frage: t.slice(0, 60), woher: n });
      if (n) { out.woherFrage = t; break; }
    }
    out.woher = await zahl(page, '[data-anker="assistent.woher"]');
    if (out.woher) out.karten.woher = await karte(page, "woher", '[data-anker="assistent.woher"]');
    // josan.handeln : un ordre tapé → brouillon + contrôles AVANT le oui. On ne clique JAMAIS « Ja ».
    out.handelnGetippt = await frage(page, "Erinnere Anna Muster an den Leistungsnachweis");
    out.befehlEntwurf = await zahl(page, '[data-anker="assistent.befehl.entwurf"]');
    out.befehlPruefungen = await zahl(page, '[data-anker="assistent.befehl.pruefungen"]');
    if (out.befehlEntwurf) out.karten["befehl-entwurf"] = await karte(page, "befehl-entwurf", '[data-anker="assistent.befehl.entwurf"]');
    // josan.deutsch_zuerst : une question du manuel que le Faktenraum ne reconnaît pas ; la réponse et sa source sont relevées.
    out.handbuchGetippt = await frage(page, "Wie weise ich ein Fahrzeug zu?");
    out.handbuch = await page.evaluate(() => { const q = [...document.querySelectorAll('[data-anker="assistent.quelle"]')].map((x) => (x.textContent || "").trim().slice(0, 160));
      return { quellen: q.slice(-3), saetze: [...document.querySelectorAll('[data-anker="assistent.satz"]')].slice(-3).map((x) => (x.textContent || "").trim().slice(0, 160)) }; });
    out.karten["assistent-nach"] = await karte(page, "assistent-nach", '[data-anker="assistent.feld"]');
    await ctx.close();
    // josan.zustaendig : un profil SANS le droit du plan pose la question « Wer kann … » → relais + « zuständig ».
    const uk = await sitzung("unterkunft");
    out.ukAssistent = (await gehZu(uk.page, "assistent")) && (await da(uk.page, '[data-anker="assistent.feld"]', 30000));
    await warten(2500);
    const wk = Object.values(FRAGEN).find((q) => q.id === "wer_kann");
    out.zustaendigGetippt = await frage(uk.page, wk ? wk.beispiel : "Wer kann am 2. Oktober von 22 bis 6 Uhr in Musterstadt die SA machen?");
    out.relais = await zahl(uk.page, '[data-anker="assistent.relais"]');
    out.zustaendig = await zahl(uk.page, '[data-anker="assistent.niemand-zustaendig"], [data-anker="assistent.zustaendig-person"]');
    if (out.relais) out.karten.relais = await karte(uk.page, "relais", '[data-anker="assistent.relais"]');
    await uk.ctx.close();
    // M1 12:41Z (PRIORITÉ 1) : les 4 clés sont DÉJÀ allumées en prod → le même parcours sur les 3 profils, 390 px :
    // chefin (Geschäftsführung), einsatzleiter (plan.write), unterkunft (sans le plan). Mêmes questions, on relève et on mesure.
    out.profile = {};
    for (const drole of ["chefin", "einsatzleiter", "unterkunft"]) {
      const p = { };
      const sz = await sitzung(drole);
      p.assistent = (await gehZu(sz.page, "assistent")) && (await da(sz.page, '[data-anker="assistent.feld"]', 30000));
      await warten(2500);
      if (p.assistent) {
        const wk2 = Object.values(FRAGEN).find((q) => q.id === "wer_kann");
        p.fragen = [];
        // nav37 12:59Z : woherFrage peut être la question wer_kann elle-même → chaque question une seule fois (sinon 3× = puce + 2 bulles).
        for (const t of [...new Set([out.woherFrage, "Erinnere Anna Muster an den Leistungsnachweis", "Wie weise ich ein Fahrzeug zu?", wk2 ? wk2.beispiel : null].filter(Boolean))]) {
          p.fragen.push({ frage: t.slice(0, 60), ok: await frage(sz.page, t) });
        }
        p.woher = await zahl(sz.page, '[data-anker="assistent.woher"]');
        p.befehlEntwurf = await zahl(sz.page, '[data-anker="assistent.befehl.entwurf"]');
        p.relais = await zahl(sz.page, '[data-anker="assistent.relais"]');
        p.zustaendig = await zahl(sz.page, '[data-anker="assistent.niemand-zustaendig"], [data-anker="assistent.zustaendig-person"]');
        p.breite = await sz.page.evaluate(() => ({ scroll: document.documentElement.scrollWidth, sicht: window.innerWidth }));
        p.karte = await karte(sz.page, "profil-" + drole, '[data-anker="assistent.feld"]');
        for (const [n, sel] of [["woher", '[data-anker="assistent.woher"]'], ["befehl-entwurf", '[data-anker="assistent.befehl.entwurf"]'], ["relais", '[data-anker="assistent.relais"]']]) {
          if (p[n === "befehl-entwurf" ? "befehlEntwurf" : n]) p["karte_" + n] = await karte(sz.page, `profil-${drole}-${n}`, sel);
        }
      }
      await sz.ctx.close();
      out.profile[drole] = p;
    }
    throw "fertig";
  }
  if (LERNEN) {
    // ① l'Assistent de chefin, ses exemples (chaque puce = la phrase-exemple d'une famille de FRAGEN)
    out.assistentNavigiert = await gehZu(page, "assistent");
    out.assistent = await da(page, '[data-anker="assistent.feld"]', 30000);
    await warten(3000);
    const chips = await page.evaluate(() => [...document.querySelectorAll('[data-anker="assistent.beispiel"]')].map((b) => (b.textContent || "").trim()));
    out.beispieleVorher = chips;
    const proBeispiel = new Map(Object.values(FRAGEN).map((q) => [String(q.beispiel || "").trim(), q.id]));
    const treffer = chips.map((t) => [t, proBeispiel.get(t)]).find(([, id]) => !!id);
    out.familie = treffer ? treffer[1] : null; out.familieBeispiel = treffer ? treffer[0] : null;
    // ② 3× « Nein » sur 3 questions distinctes, par la fonction même que le bouton « Nein » appelle (lernenMerken →
    //    josan_rueckmeldung_setzen), sous le JWT du compte chefin. Le banc ne fabrique pas de ligne à la main.
    const chefin = KONTEN.find((k) => k.drole === "chefin");
    const alsChefin = async (sql, args) => { await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: chefin.id, role: "authenticated" })]);
      await db.exec("set role authenticated"); try { return (await db.query(sql, args)).rows[0]; } finally { await db.exec("reset role"); } };
    out.setzen = [];
    if (out.familie) for (const f of ["Banc Frage 1?", "Banc Frage 2?", "Banc Frage 3?"]) {
      try { out.setzen.push(!!(await alsChefin("select public.josan_rueckmeldung_setzen($1, $2, $3, $4) as r", ["chefin", out.familie, f, "nicht_hilfreich"])).r); }
      catch (e) { out.setzen.push("fehler: " + String(e.message).slice(0, 120)); } }
    out.standNachNein = out.familie ? (await alsChefin("select public.josan_rueckmeldung_lesen($1) as r", ["chefin"])).r : null;
    // ③ l'Assistent relit le stand à son montage : on sort et on revient
    await gehZu(page, "lage"); await gehZu(page, "assistent"); await da(page, '[data-anker="assistent.feld"]', 30000);
    out.wenigerDa = await da(page, '[data-anker="assistent.lernen.weniger"]', 20000);
    await warten(800);
    out.weniger = await page.evaluate(() => { const p = document.querySelector('[data-anker="assistent.lernen.weniger"]');
      return p ? { text: (p.textContent || "").replace(/\s+/g, " ").trim(), familien: [...p.querySelectorAll("[data-familie]")].map((x) => x.getAttribute("data-familie")),
        knoepfe: p.querySelectorAll('[data-anker="assistent.lernen.rueckgaengig"]').length } : null; });
    out.beispieleNachNein = await page.evaluate(() => [...document.querySelectorAll('[data-anker="assistent.beispiel"]')].map((b) => (b.textContent || "").trim()));
    if (out.wenigerDa) out.karten["lernen-weniger"] = await karte(page, "lernen-weniger", '[data-anker="assistent.lernen.weniger"]');
    // ④ « Rückgängig » : l'indice disparaît, le serveur recompte de zéro
    out.rueckgaengig = await klick(page, '[data-anker="assistent.lernen.rueckgaengig"]');
    out.wenigerWeg = await page.waitForFunction(() => !document.querySelector('[data-anker="assistent.lernen.weniger"]'), null, { timeout: 15000 }).then(() => true).catch(() => false);
    out.standNachRueck = out.familie ? (await alsChefin("select public.josan_rueckmeldung_lesen($1) as r", ["chefin"])).r : null;
    if (BILDER) { fs.mkdirSync(BILDER, { recursive: true }); await page.screenshot({ path: path.join(BILDER, `lernen-${BT}-nach-rueckgaengig.png`) }).catch(() => {}); }
    await ctx.close(); throw "fertig";
  }
  if (!OHNE_LERNEN) {
    out.navigiert = await gehZu(page, "lage");
    out.lage = await da(page, '[data-anker="lage.tor"]', 30000);
    if (EIN) await da(page, '[data-anker="lage.heute-zuerst.warnung"]', 20000); else await warten(6000);
    await warten(2000);
    const hz = page.locator('[data-anker="lage.heute-zuerst"]');
    if (await hz.count()) await hz.first().scrollIntoViewIfNeeded().catch(() => {});
    out.warnung = await page.evaluate(warnMessen);
    await page.keyboard.press("Tab");   // passe 99 : :focus-visible suit une interaction CLAVIER (sans Tab, Chromium ne le montre pas)
    out.fokus = await page.evaluate(() => { const b = document.querySelector('[data-anker="lage.heute-zuerst.warnung"][data-art="arbzg"] [data-anker="lage.josan-vorwarnung.oeffnen"]');
      if (!b) return null; b.focus(); const s = getComputedStyle(b);
      return { aktiv: document.activeElement === b, sichtbar: document.activeElement === b && ((s.outlineStyle !== "none" && parseFloat(s.outlineWidth) > 0) || (s.boxShadow && s.boxShadow !== "none")), outline: s.outlineStyle + " " + s.outlineWidth, schatten: s.boxShadow }; });
    await page.evaluate(() => document.activeElement && document.activeElement.blur && document.activeElement.blur());
    if (BILDER) {
      fs.mkdirSync(BILDER, { recursive: true });
      await dunkel(page); await page.screenshot({ path: path.join(BILDER, `${LAUF}-${BT}-seite.png`), fullPage: true }).catch(() => {});
      if (await hz.count()) await hz.first().screenshot({ path: path.join(BILDER, `${LAUF}-${BT}-heute-zuerst.png`) }).catch(() => {});
    }
    out.ziele44Stil = await page.evaluate(() => !!document.querySelector("style#smart-ziele-44"));
    await da(page, '[data-anker="lage.relais"]:not(.stumm), [data-anker="lage.radar"]:not(.stumm)', 10000);
    await warten(2500);
    for (const [name, sel] of [["heute-zuerst", '[data-anker="lage.heute-zuerst"]'], ["ketten", '[data-anker="lage.ketten"]'], ["fristketten", '[data-anker="lage.fristketten"]'],
      ["relais", '[data-anker="lage.relais"]'], ["radar", '[data-anker="lage.radar"]']]) out.karten[name] = await karte(page, name, sel);
    out.menueAuditmappe = await page.evaluate(() => !!document.querySelector('[data-anker="menue-eintrag-auditmappe"]'));
  }
  if (OHNE_MORGEN) { await ctx.close(); throw "fertig"; }
  // ---------- chefin : Assistent ----------
  out.assistentNavigiert = await gehZu(page, "assistent");
  out.assistent = await da(page, '[data-anker="assistent.feld"]', 30000);
  await warten(3000);
  out.karten["assistent"] = await karte(page, "assistent", '[data-anker="assistent.feld"]');
  out.beispiele = await page.evaluate(() => [...document.querySelectorAll('[data-anker="assistent.beispiel"]')].map((b) => (b.textContent || "").trim()));
  out.woherDa = await page.evaluate(() => document.querySelectorAll('[data-anker="assistent.woher"]').length);
  out.quelleFehlt = await page.evaluate(() => /Quelle fehlt/.test(document.body.innerText));
  out.lernenWeniger = await page.evaluate(() => document.querySelectorAll('[data-anker="assistent.lernen.weniger"]').length);
  out.ziele44StilAssistent = await page.evaluate(() => !!document.querySelector("style#smart-ziele-44"));
  if (!OHNE_LERNEN) {
    out.heuteReiter = await klick(page, '[data-anker="assistent.reiter-heute"]');
    out.dauerServer = await da(page, '[data-anker="assistent.dauer.server"]', 15000);
    await warten(1500);
    out.karten["dauer-server"] = await karte(page, "dauer-server", '[data-anker="assistent.dauer.server"]');
    // Essai (présence relevée, pas jugée) : un ordre tapé → [assistent.befehl.entwurf] (josan.handeln).
    await klick(page, '[data-anker="assistent.reiter-gespraech"]');
    await warten(800);
    out.befehlGetippt = await page.fill('[data-anker="assistent.eingabe"]', "Erinnere Anna Muster an den Leistungsnachweis").then(() => true).catch(() => false);
    if (out.befehlGetippt) { await klick(page, '[data-anker="assistent.fragen"]'); await warten(3500); }
    out.befehlEntwurf = await page.evaluate(() => document.querySelectorAll('[data-anker="assistent.befehl.entwurf"]').length);
    if (out.befehlEntwurf) out.karten["befehl-entwurf"] = await karte(page, "befehl-entwurf", '[data-anker="assistent.befehl.entwurf"]');
    out.woherNachFrage = await page.evaluate(() => document.querySelectorAll('[data-anker="assistent.woher"]').length);
    out.zustaendig = await page.evaluate(() => document.querySelectorAll('[data-anker="assistent.niemand-zustaendig"], [data-anker="assistent.zustaendig-person"]').length);
    // ---------- chefin : Plan (zwilling.woche) ----------
    out.planNavigiert = await gehZu(page, "plan");
    // passe 99 : l'entrée « plan » est la TÊTE de la Zentrale Disposition (compteur) : son clic ouvre le 1er écran qui compte
    // (zentralen.js:294, règle AUDIT-2 G1). Comme pour 326, on note le menu tel quel, puis on passe par l'onglet de la bande.
    out.planTitel = [await page.evaluate(() => ((document.querySelector('[data-anker="schale-schirm-titel"]') || {}).textContent || "").trim())];
    out.planMenueOk = await da(page, '[data-anker="zwilling.woche"]', 15000);
    if (!out.planMenueOk) { out.planZentrale = await klick(page, '[data-anker^="zentrale."][data-anker$=".plan"]'); await warten(3000);
      out.planTitel.push(await page.evaluate(() => ((document.querySelector('[data-anker="schale-schirm-titel"]') || {}).textContent || "").trim())); }
    out.zwillingDa = await da(page, '[data-anker="zwilling.woche"]', 30000);
    await page.evaluate(() => { const d = document.querySelector('details[data-falte="zwilling"]'); if (d) d.open = true; });
    await warten(600);
    out.zwillingGeklickt = await klick(page, '[data-anker="zwilling.woche.pruefen"]');
    out.zwillingErgebnis = await da(page, '[data-anker="zwilling.woche.ergebnis"], [data-anker="zwilling.woche.leer"]', 20000);
    await warten(800);
    out.karten["zwilling"] = await karte(page, "zwilling", '[data-anker="zwilling.woche"]');
  }
  await ctx.close();
  // ---------- mitarbeiter : heute (ma_pastille, ma_heute) ----------
  if (!OHNE_LERNEN) {
    const ma = await sitzung("mitarbeiter");
    await klick(ma.page, '[data-anker="ma-tab-heute"]'); await warten(3000);
    out.maHeute = await da(ma.page, '.macontent[data-ma-tab="heute"]', 20000);
    out.josanKnopf = await ma.page.evaluate(() => { const b = document.querySelector('[data-anker="josan-knopf"]'); return b ? { da: true, stumm: b.classList.contains("jd-knopf-stumm"), zahl: !!document.querySelector('[data-anker="josan-knopf-zahl"]') } : { da: false }; });
    out.maVers = await ma.page.evaluate(() => document.querySelectorAll('[data-anker="assistent.vers"]').length);
    out.karten["ma-heute"] = await karte(ma.page, "ma-heute", '.macontent[data-ma-tab="heute"]');
    if (BILDER && EIN) { await dunkel(ma.page); } if (BILDER && EIN) await ma.page.screenshot({ path: path.join(BILDER, `ein-${BT}-ma-heute-seite.png`) }).catch(() => {});
    await ma.ctx.close();
  }
} catch (e) { if (e !== "fertig") out.fehler = String(e).slice(0, 300); }
out.fremd = fremd; out.konsole = konsole; out.lernenRufe = lernenRufe;
await browser.close(); server.close();
console.log("ERGEBNIS " + JSON.stringify(out));
process.exit(0);
