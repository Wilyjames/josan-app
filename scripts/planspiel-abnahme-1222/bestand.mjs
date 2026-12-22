// ============================================================
//  C2-PLAN-ABNAHME · 22.12.2026 — « LA VILLE RESTE » : rien de ce qui existe aujourd'hui n'a disparu.
//  Relève, app montée et par de vrais gestes, tous les lieux (data-o), les onglets et leurs boutons, puis la fiche de chaque lieu
//  (titres et boutons). Sans --gegen : écrit le relevé. Avec --gegen <relevé> : dit ce qui MANQUE par rapport à lui (sortie 1).
//  node scripts/planspiel-abnahme-1222/bestand.mjs --karte <tsv> [--dist <dir>] [--an clé,…] [--profil chefin] --json <f> [--gegen <f>]
//  Les nombres et les dates sont retirés des libellés : seul le nom compte. Un lieu hors écran est ouvert par un clic envoyé au lieu.
// ============================================================
import fs from "node:fs";
import { bankStarten } from "./bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const PROFILE = String(arg("profil", "chefin")).split(",");
/** Même libellé, sans tenir compte des majuscules : un style « uppercase » retiré n'est pas un titre disparu. */
const hat = (l, k) => { const g = String(k).toLowerCase(); return l.some((x) => String(x).toLowerCase() === g); };
const GEGEN = arg("gegen") ? JSON.parse(fs.readFileSync(arg("gegen"), "utf8")) : null;
const bank = await bankStarten({ karte: arg("karte"), an: String(arg("an", "")).split(",").filter(Boolean), dist: arg("dist"), bauen: !arg("dist") });
const LESEN = () => { const rein = (t) => (t || "").replace(/\d{1,2}[:.]\d{2}|\d[\d.,/]*/g, "#").replace(/\s+/g, " ").trim().slice(0, 70);
  const z = [...document.querySelectorAll(".pl-seite:not([hidden]), .pli")].filter((e) => e.getBoundingClientRect().width); const alle = (s) => [...new Set(z.flatMap((e) => [...e.querySelectorAll(s)]).map((e) => rein(e.innerText || e.getAttribute("aria-label"))).filter(Boolean))];
  return { titel: alle("h1,h2,h3,h4,summary"), knoepfe: alle("button,a[href],[role=button],[role=tab]") }; };
/** Le contenu quand il ne bouge plus (0,6 s sans changement ; au plus `max`) ; avec un relevé à atteindre : on attend aussi ses libellés, au plus 8 s. */
let verpasst = 0;   // après 5 attentes vaines, on n'attend plus 8 s mais 1,5 s : beaucoup manque, l'attente n'y change rien
async function ruhigLesen(p, soll, max = 5000) {
  const t0 = Date.now(); let alt = "", seit = Date.now(), x = null;
  for (;;) { x = await p.evaluate(LESEN); const j = JSON.stringify(x); if (j !== alt) { alt = j; seit = Date.now(); }
    const voll = !soll || ["titel", "knoepfe"].every((f) => soll[f].every((k) => hat(x[f], k))); const still = Date.now() - seit > 600;
    const spaet = Date.now() - t0 > (verpasst > 5 ? 1500 : 8000); if (soll && !voll && spaet) verpasst++;
    if (soll ? voll || spaet : (still && (x.titel.length || x.knoepfe.length)) || Date.now() - t0 > max) return x; await p.waitForTimeout(120); }
}
async function profil(drole, teil, teile) {
  const s = await bank.sitzung({ drole, breite: 1440 }), p = s.page; if (s.griff) throw new Error(s.griff); const G = GEGEN && GEGEN[drole];
  const aus = { orte: {}, reiter: {}, leiste: [] };
  aus.leiste = await p.evaluate(() => [...new Set([...document.querySelectorAll(".ps1215 button, .pl-kopf button")].filter((e) => e.getBoundingClientRect().width && !e.closest(".pl-seite,.pli,.ps-pult")).map((e) => (e.innerText || e.getAttribute("aria-label") || "").replace(/\d[\d.,:–]*/g, "#").replace(/\s+/g, " ").trim().slice(0, 40)).filter(Boolean))]);
  if (teil === 0) for (const f of await p.evaluate(() => [...document.querySelectorAll("button[data-frage]")].map((b) => b.dataset.frage))) { await p.evaluate((x) => document.querySelector(`button[data-frage="${x}"]`).click(), f); /* « Einstellen » : la liste entière est repliée sous « Alle Einstellungen, nach Ort » */ await p.waitForTimeout(700); await p.evaluate(() => { const k = [...document.querySelectorAll(".pl-seite:not([hidden]) summary, .pl-seite:not([hidden]) button")].find((e) => /^Alle Einstellungen, nach Ort/.test(e.innerText.trim())); if (k && !(k.parentElement && k.parentElement.open)) k.click(); }); aus.reiter[f] = await ruhigLesen(p, G && G.reiter[f]); }
  await p.keyboard.press("Escape"); await p.waitForTimeout(200);
  // visible = dessiné quelque part sur la page (une ville cachée par display, visibility, opacité ou taille nulle ne compte pas)
  aus.sichtbar = await p.evaluate(() => [...new Set([...document.querySelectorAll(".ps1215 [data-o]")].filter((g) => { const r = g.getBoundingClientRect(); return r.width > 0 && r.height > 0 && g.checkVisibility({ opacityProperty: true, visibilityProperty: true }); }).map((g) => g.dataset.o))]);
  // la ville entière cachée ou remplacée : le verdict est là, inutile d'ouvrir chaque lieu
  const weg = G ? G.sichtbar.filter((x) => !aus.sichtbar.includes(x)) : []; if (weg.length > 10) { if (teil === 0) { console.log(`FEHLT ${drole} : ${weg.length} lieux sur ${G.sichtbar.length} ne se voient plus — ${weg.slice(0, 12).join(", ")} …`); process.exit(1); } return new Promise(() => {}); }
  const ids = await p.evaluate(() => [...new Set([...document.querySelectorAll(".ps1215 [data-o]")].map((g) => g.dataset.o))]);
  for (const id of ids.filter((_, i) => i % teile === teil)) {
    const da = await p.evaluate((i) => { const g = document.querySelector(`.ps1215 [data-o="${CSS.escape(i)}"]`); if (!g) return false; for (const t of ["pointerdown", "pointerup"]) g.dispatchEvent(new PointerEvent(t, { bubbles: true, isPrimary: true })); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); return true; }, id);
    // bâtiment dessiné (22.12.) : l'ancien contenu est derrière « Alle bisherigen Angaben zu diesem Ort » ; il compte, à un clic
    if (da) await p.waitForFunction(() => { const n = document.querySelector(".pli"); return !n || !/Wird gelesen/.test(n.innerText); }, null, { timeout: 25000 }).catch(() => {});
    if (da) await p.evaluate(() => { const k = [...document.querySelectorAll(".pli button, .pli summary")].find((e) => /Alle bisherigen Angaben/.test(e.innerText || e.getAttribute("aria-label") || "")); if (k) k.click(); });
    aus.orte[id] = da ? await ruhigLesen(p, G && G.orte[id]) : null; await p.keyboard.press("Escape"); await p.waitForTimeout(80);
  }
  await s.zu(); return aus;
}
const stand = {}; const TEILE = Number(arg("teile", 4)); for (const d of PROFILE) { const l = await Promise.all([...Array(TEILE).keys()].map((i) => profil(d, i, TEILE))); stand[d] = { orte: Object.assign({}, ...l.map((x) => x.orte)), reiter: l[0].reiter, leiste: l[0].leiste, sichtbar: l[0].sichtbar }; }
await bank.zu(); if (arg("json")) fs.writeFileSync(arg("json"), JSON.stringify(stand, null, 1));
let fehlt = 0;
for (const [d, a] of Object.entries(stand)) console.log(`${d}: ${Object.keys(a.orte).length} Orte, ${Object.values(a.orte).filter((x) => x && (x.titel.length || x.knoepfe.length)).length} mit Blatt, ${a.sichtbar.length} sichtbar, ${Object.keys(a.reiter).length} Reiter, ${a.leiste.length} Knöpfe in der Leiste`);
if (GEGEN) { const alt = GEGEN; const sag = (x) => { fehlt++; console.log("FEHLT " + x); };
  for (const [d, a] of Object.entries(alt)) { const n = stand[d]; if (!n) continue; for (const k of a.leiste) if (!n.leiste.includes(k)) sag(`${d} Leiste: ${k}`);
    for (const k of a.sichtbar || []) if (!n.sichtbar.includes(k)) sag(`${d} nicht mehr sichtbar: ${k}`);
    for (const art of ["reiter", "orte"]) for (const [id, b] of Object.entries(a[art])) { if (!n[art][id]) { if (b) sag(`${d} ${art}: ${id}`); continue; } for (const f of ["titel", "knoepfe"]) for (const k of (b ? b[f] : [])) if (!hat(n[art][id][f], k)) sag(`${d} ${id} ${f}: ${k}`); } }
  console.log(fehlt ? `${fehlt} fehlen` : "nichts fehlt"); }
process.exit(fehlt ? 1 : 0);
