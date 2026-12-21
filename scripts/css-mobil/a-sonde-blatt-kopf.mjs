// 08.11.2026 · CSS-MOBILE-A (LAUF 4) · les deux sondes que B.css-mobile n a pas faites (docs/css-mobile-b.md, « État »).
//  1) BLATT : le bas des feuilles et modales. Pour chaque dialogue ouvert depuis une vue du menu, le dernier geste
//     (bouton d envoi, pied) doit être atteignable : après défilement de la feuille, il est dans l écran et rien ne le
//     recouvre (barre du bas, bouton flottant). Puis « clavier » : la vue se raccourcit (Capacitor redimensionne la vue
//     web quand le clavier sort) avec le focus dans le premier champ, et le geste doit rester atteignable.
//  2) KOPF : rien ne reste caché sous l en-tête collant (.mainbar) : titres, ancres [data-anker]/[id], premier
//     élément d une liste, amenés en haut par scrollIntoView({block:"start"}) comme le font les sauts de l app.
//  Usage : node scripts/css-mobil/a-sonde-blatt-kopf.mjs <url-dev-local> <sortie.json> [--nur blatt|kopf] [--rollen A,B]
//          [--formate 320x568,360x640,...] [--themen hell,dunkel]   — sortie 1 si un rouge, 2 si la sonde casse.
import "../sondes-garde/nur-vitest.cjs";   // 12.11 · sondes-garde : refuse hors vitest / garde / piège (M3 …bets)
import { createRequire } from "node:module"; import { writeFileSync } from "node:fs";
const require = createRequire(import.meta.url); const { chromium } = (await import("../lib/playwright-garde.mjs"));
const [BASIS, AUS] = process.argv.slice(2);
if (!/^http:\/\/(localhost|127\.0\.0\.1)/.test(BASIS || "")) { console.error("dev local seulement"); process.exit(2); }
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; };
const NUR = arg("nur", "");
const FORMATE = arg("formate", "320x568,360x640,390x844,414x896,568x320,844x390").split(",").map((f) => f.split("x").map(Number));
const THEMEN = arg("themen", "hell,dunkel").split(",");
const ROLLEN = arg("rollen", "Administrator").split(",");
const ZEIT = +arg("zeit", "350");
const SOFORT = process.argv.includes("--sofort");   // mesurer chaque dialogue à l ouverture, au format demandé (un seul format et un seul thème par processus)
const NUR_VUES = arg("vues", "") ? arg("vues", "").split(",") : null;   // une tranche des vues du menu
const TRANCHE = arg("tranche", "") ? arg("tranche", "").split("/").map(Number) : null;   // k/n : la k-ième tranche sur n

const DLG = "[role=dialog],[aria-modal=true],.modal,[class*=sheet],[class*=blatt]";
async function oeffnen(b, w, h, thema, rolle) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, colorScheme: thema === "dunkel" ? "dark" : "light" });
  const p = await ctx.newPage(); p.on("dialog", (d) => d.dismiss().catch(() => {}));
  await p.goto(BASIS + "/?demo=dispo", { waitUntil: "networkidle" }); await p.waitForTimeout(600);
  await p.getByText(rolle, { exact: true }).first().click(); await p.waitForTimeout(2200);
  await p.evaluate((t) => { document.documentElement.dataset.theme = t === "dunkel" ? "dark" : "light"; }, thema);
  return p;
}
const vuesDe = (p) => p.evaluate(() => [...new Set([...document.querySelectorAll(".side-nav [data-view]")].map((e) => e.dataset.view))]);
async function zu(p, v) { await p.evaluate((v) => { const e = document.querySelector(`.side-nav [data-view="${v}"]`); if (e) e.click(); scrollTo(0, 0); }, v); await p.waitForTimeout(ZEIT + 150); }
// le dialogue ouvert, le plus haut placé (fixed/absolute, visible, assez grand)
const offenerDialog = (p) => p.evaluate((DLG) => {
  const vis = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 80 && r.height > 60 && cs.visibility !== "hidden" && cs.display !== "none" && +cs.opacity > 0.3; };
  const fix = (e) => { for (let x = e; x && x !== document.body; x = x.parentElement) { const ps = getComputedStyle(x).position; if (ps === "fixed") return true; } return false; };
  const c = [...document.querySelectorAll(DLG)].filter((e) => vis(e) && fix(e) && !e.closest(".side,.mobbar,.nbell-ruf,.toasts,.mainbar"));
  if (!c.length) return null;
  const e = c.find((x) => !c.some((y) => y !== x && y.contains(x) && false)) && c.sort((a, b) => b.getBoundingClientRect().height * b.getBoundingClientRect().width - a.getBoundingClientRect().height * a.getBoundingClientRect().width)[0];
  const k = e.querySelector("h1,h2,h3,h4,.modal-h,[class*=titel],[class*=kopf]");
  return { cls: String(e.className).trim().split(/\s+/).slice(0, 2).join("."), titel: ((k && k.textContent) || e.getAttribute("aria-label") || "").trim().slice(0, 50) };
}, DLG);

// le geste du bas : atteignable après avoir fait défiler tout ce qui défile dans la feuille
const basMessen = (p) => p.evaluate(async (DLG) => {
  const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const vis = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 1 && r.height > 1 && cs.visibility !== "hidden" && cs.display !== "none"; };
  const fix = (e) => { for (let x = e; x && x !== document.body; x = x.parentElement) if (getComputedStyle(x).position === "fixed") return true; return false; };
  const c = [...document.querySelectorAll(DLG)].filter((e) => vis(e) && fix(e) && e.getBoundingClientRect().height > 60 && !e.closest(".side,.mobbar,.nbell-ruf,.toasts,.mainbar"));
  if (!c.length) return { fehlt: true };
  const d = c.sort((a, b) => b.getBoundingClientRect().height * b.getBoundingClientRect().width - a.getBoundingClientRect().height * a.getBoundingClientRect().width)[0];
  let wurzel = d; while (wurzel.parentElement && wurzel.parentElement !== document.body && fix(wurzel.parentElement)) wurzel = wurzel.parentElement;
  const gesten = [...d.querySelectorAll("button,[type=submit],a[href],[role=button]")].filter((e) => vis(e) && !e.closest("[aria-hidden=true]"));
  if (!gesten.length) return { leer: true };
  // le geste le plus bas dans le flux de la feuille (le pied, l envoi)
  const ziel = gesten.reduce((a, b) => { const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); return rb.bottom > ra.bottom ? b : a; });
  for (let x = ziel.parentElement; x; x = x.parentElement) { const cs = getComputedStyle(x); if (/(auto|scroll)/.test(cs.overflowY) && x.scrollHeight > x.clientHeight + 1) x.scrollTop = x.scrollHeight; if (x === wurzel.parentElement) break; }
  ziel.scrollIntoView({ block: "nearest", behavior: "instant" }); await frame();
  const r = ziel.getBoundingClientRect(); const H = window.visualViewport ? visualViewport.height : innerHeight;
  const cx = Math.min(Math.max(r.left + r.width / 2, 1), innerWidth - 1), cy = Math.min(Math.max(r.top + r.height / 2, 1), H - 1);
  const hit = document.elementFromPoint(cx, cy);
  const frei = !!hit && (hit === ziel || ziel.contains(hit) || hit.contains(ziel));
  const name = (e) => e ? e.tagName.toLowerCase() + "." + String(e.className).trim().split(/\s+/).slice(0, 2).join(".") : "?";
  return { geste: (ziel.textContent || ziel.getAttribute("aria-label") || "").trim().slice(0, 30), top: Math.round(r.top), bottom: Math.round(r.bottom), H: Math.round(H),
    drin: r.top >= -1 && r.bottom <= H + 1, frei, deckt: frei ? null : name(hit), wurzel: name(wurzel) };
}, DLG);

async function schliessen(p, v) {
  await p.keyboard.press("Escape").catch(() => {}); await p.waitForTimeout(200);
  if (await offenerDialog(p)) { await p.evaluate(() => { const x = [...document.querySelectorAll("button")].find((b) => /^(×|✕|✖|x|schließen|abbrechen|zurück)$/i.test((b.getAttribute("aria-label") || b.textContent || "").trim())); if (x) x.click(); }); await p.waitForTimeout(200); }
  if (await offenerDialog(p)) { await p.evaluate(() => { const bg = document.querySelector(".modal-bg"); if (bg) bg.dispatchEvent(new MouseEvent("click", { bubbles: true })); }); await p.waitForTimeout(200); }
  return !(await offenerDialog(p));
}
// les boutons de la vue, repérés par leur rang et leur texte
const knoepfe = (p) => p.evaluate(() => [...document.querySelectorAll(".shell .main button:not(.burger), .shell .main [role=button]:not(.burger)")].map((e, i) => {
  const r = e.getBoundingClientRect(); const cs = getComputedStyle(e);
  return { i, t: (e.getAttribute("aria-label") || e.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40), ok: r.width > 1 && r.height > 1 && cs.visibility !== "hidden" && !e.disabled };
}).filter((k) => k.ok && !/^(☰|menü|menu)$/i.test(k.t) && !/abmelden|löschen|entfernen|storn|logout|drucken|export|pdf|csv|herunterladen|download|senden|speichern|bestätigen/i.test(k.t)));
const druecke = (p, k) => p.evaluate(({ i, t }) => { const all = [...document.querySelectorAll(".shell .main button:not(.burger), .shell .main [role=button]:not(.burger)")]; let e = all[i];
  const tt = (x) => (x.getAttribute("aria-label") || x.textContent || "").trim().replace(/\s+/g, " ").slice(0, 40);
  if (!e || tt(e) !== t) e = all.find((x) => tt(x) === t); if (!e) return false; e.scrollIntoView({ block: "center", behavior: "instant" });
  // au doigt seulement : un bouton couvert (feuille déjà ouverte, voile, tiroir) ne se presse pas
  const r = e.getBoundingClientRect(); const o = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
  if (!o || !(o === e || e.contains(o))) return false;
  e.click(); return true; }, k);

const titel = (p) => p.evaluate(() => (document.querySelector(".mainbar-t") || {}).textContent || "");

async function blattMessen(p, w, h, th, rolle, o, out) {
  let rot = 0; const m = await basMessen(p);
  if (m.fehlt || m.leer) return 0;
  if (!m.drin || !m.frei) { out.blatt.push({ rolle, w, h, th, v: o.v, knopf: o.k.t, dialog: o.d.cls, titel: o.d.titel, fall: "offen", ...m }); rot++; }
  const feld = await p.evaluate((DLG) => { const d = [...document.querySelectorAll(DLG)].reverse().find((e) => e.getBoundingClientRect().height > 60); const f = d && d.querySelector("input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]),textarea"); if (f) { f.focus(); return true; } return false; }, DLG);
  if (feld) {
    await p.setViewportSize({ width: w, height: Math.round(h * (w > h ? 0.45 : 0.58)) }); await p.waitForTimeout(250);
    const k = await basMessen(p);
    if (!k.fehlt && !k.leer && (!k.drin || !k.frei)) { out.blatt.push({ rolle, w, h, th, v: o.v, knopf: o.k.t, dialog: o.d.cls, titel: o.d.titel, fall: "clavier", ...k }); rot++; }
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(150);
  }
  return rot;
}

// ---- KOPF ----
const kopfMessen = (p) => p.evaluate(async () => {
  const frame = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  const vis = (e) => { const r = e.getBoundingClientRect(); const cs = getComputedStyle(e); return r.width > 1 && r.height > 1 && cs.visibility !== "hidden" && cs.display !== "none" && +cs.opacity > 0.05; };
  const klebt = (e) => { for (let x = e; x && x !== document.body; x = x.parentElement) { const ps = getComputedStyle(x).position; if (ps === "sticky" || ps === "fixed") return x; } return null; };
  const name = (e) => e.tagName.toLowerCase() + (e.dataset.anker ? `[${e.dataset.anker}]` : e.id ? "#" + e.id : "") + (typeof e.className === "string" && e.className.trim() ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : "");
  const inhalt = document.querySelector(".shell .main"); if (!inhalt) return [];
  const kopf = document.querySelector(".mainbar"); if (!kopf) return [];
  // dans un défileur intérieur, scrollIntoView déplace aussi la page : seul compte ce qui défile avec la page
  const imInnern = (e) => { for (let x = e.parentElement; x && x !== inhalt; x = x.parentElement) { const cs = getComputedStyle(x); if (/(auto|scroll|hidden)/.test(cs.overflowY) && x.scrollHeight > x.clientHeight + 1) return true; } return false; };
  const sel = "h1,h2,h3,h4,.sec-h,[data-anker],[id],ul>li:first-child,ol>li:first-child,tbody>tr:first-child";
  const ziele = [...inhalt.querySelectorAll(sel)].filter((e) => vis(e) && !klebt(e) && !imInnern(e) && !e.closest("[aria-hidden=true],.modal-bg") && e.getBoundingClientRect().height < innerHeight / 2).slice(0, 40);
  const R = [];
  for (const z of ziele) {
    z.scrollIntoView({ block: "start", behavior: "instant" }); await frame();
    const r = z.getBoundingClientRect(); if (r.bottom <= 0 || r.top >= innerHeight) continue;
    if (r.top >= innerHeight / 2) continue;
    // ne compte que si la page pouvait laisser la place (ce n est pas le bas de la page qui bloque)
    const hit = document.elementFromPoint(Math.min(r.left + 12, r.right - 2), Math.max(1, r.top + Math.min(4, r.height / 2)));
    const k = hit && klebt(hit);
    // seul compte ce qui colle EN HAUT : pas une barre collée en bas (.aktionen-unten), pas une colonne collée à gauche
    // (top:auto), pas les annonces passagères (.toasts, et le bandeau de la cloche .nbell-ruf, qu une croix ferme)
    const oben = k && (getComputedStyle(k).position === "fixed" ? getComputedStyle(k).bottom === "auto" || getComputedStyle(k).top !== "auto" : getComputedStyle(k).top !== "auto");
    if (k && oben && !k.contains(z) && !z.contains(hit) && !k.closest(".toasts,.nbell-ruf") && !hit.closest(".nbell-ruf,.nbell-panel") && k.getBoundingClientRect().top < innerHeight / 2) R.push({ ziel: name(z), text: (z.textContent || "").trim().slice(0, 30), unter: name(k), px: Math.round(k.getBoundingClientRect().bottom - r.top) });
  }
  scrollTo(0, 0); return R;
});

const b = await chromium.launch(); const out = { blatt: [], kopf: [], gefunden: [] }; let rot = 0;
try {
  for (const rolle of ROLLEN) {
    // découverte des dialogues : une fois, à 360×640 clair
    let openers = [];
    if (NUR !== "kopf") {
      const [dw, dh] = SOFORT ? FORMATE[0] : [360, 640]; const dth = SOFORT ? THEMEN[0] : "hell";
      const p = await oeffnen(b, dw, dh, dth, rolle);
      let alle = await vuesDe(p); if (NUR_VUES) alle = alle.filter((v) => NUR_VUES.includes(v));
      if (TRANCHE) alle = alle.filter((_, i) => i % TRANCHE[1] === TRANCHE[0] - 1);
      for (const v of alle) {
        await zu(p, v); const t0 = await titel(p); const ks = await knoepfe(p); const gesehen = new Set(); const vor = openers.length;
        // les boutons qui ouvrent une feuille d abord (verbes d ouverture, « + », « … »), puis les autres, 40 au plus par vue
        const OEFFNET = /neu|anlegen|hinzuf|erfass|bearbeit|ändern|öffnen|details?|melden|eintrag|planen|zuordn|zuweis|auswahl|wählen|filter|mehr|^\+|\+$|…|antrag|beleg|vorschlag|prüf|frage|notiz|kommentar|hochladen|import/i;
        const reihe = [...ks.filter((k) => OEFFNET.test(k.t)), ...ks.filter((k) => !OEFFNET.test(k.t))].slice(0, +arg("je-vue", "40"));
        for (const k of reihe) {
          if (!(await druecke(p, k))) continue; await p.waitForTimeout(ZEIT);
          const d = await offenerDialog(p);
          if (d && !gesehen.has(d.cls + d.titel)) { gesehen.add(d.cls + d.titel); openers.push({ v, k, d }); if (SOFORT) { await p.waitForTimeout(150); rot += await blattMessen(p, dw, dh, dth, rolle, { v, k, d }, out); } }
          if (d) { if (!(await schliessen(p, v))) { await p.reload({ waitUntil: "networkidle" }); await p.waitForTimeout(500); await p.getByText(rolle, { exact: true }).first().click().catch(() => {}); await p.waitForTimeout(1500); await zu(p, v); } }
          if ((await titel(p)) !== t0) await zu(p, v);
        }
        console.log(`  ${v} : ${reihe.length} bouton(s), ${openers.length - vor} dialogue(s)`);
      }
      await p.context().close();
      out.gefunden.push(...openers.map((o) => ({ rolle, v: o.v, knopf: o.k.t, dialog: o.d.cls, titel: o.d.titel })));
      console.log(`${rolle} : ${openers.length} dialogue(s) découvert(s)`);
    }
    if (SOFORT) continue;
    const formate = rolle === "Administrator" ? FORMATE : [[360, 640]];
    const themen = rolle === "Administrator" ? THEMEN : ["hell"];
    for (const [w, h] of formate) for (const th of themen) {
      const p = await oeffnen(b, w, h, th, rolle);
      if (NUR !== "kopf") for (const o of openers) {
        await p.setViewportSize({ width: w, height: h }); await zu(p, o.v);
        if (!(await druecke(p, o.k))) continue; await p.waitForTimeout(ZEIT);
        if (!(await offenerDialog(p))) continue;
        const m = await basMessen(p);
        if (m.fehlt || m.leer) { await schliessen(p, o.v); continue; }
        if (!m.drin || !m.frei) { out.blatt.push({ rolle, w, h, th, v: o.v, knopf: o.k.t, dialog: o.d.cls, titel: o.d.titel, fall: "offen", ...m }); rot++; }
        // clavier : focus dans le premier champ, la vue web perd 42 % (portrait) ou 55 % (paysage) de sa hauteur
        const feld = await p.evaluate((DLG) => { const d = [...document.querySelectorAll(DLG)].reverse().find((e) => e.getBoundingClientRect().height > 60); const f = d && d.querySelector("input:not([type=hidden]):not([type=checkbox]):not([type=radio]):not([type=file]),textarea"); if (f) { f.focus(); return true; } return false; }, DLG);
        if (feld) {
          await p.setViewportSize({ width: w, height: Math.round(h * (w > h ? 0.45 : 0.58)) }); await p.waitForTimeout(250);
          const k = await basMessen(p);
          if (!k.fehlt && !k.leer && (!k.drin || !k.frei)) { out.blatt.push({ rolle, w, h, th, v: o.v, knopf: o.k.t, dialog: o.d.cls, titel: o.d.titel, fall: "clavier", ...k }); rot++; }
          await p.setViewportSize({ width: w, height: h });
        }
        if (!(await schliessen(p, o.v))) { await p.reload({ waitUntil: "networkidle" }); await p.waitForTimeout(500); await p.getByText(rolle, { exact: true }).first().click().catch(() => {}); await p.waitForTimeout(1500); await p.evaluate((t) => { document.documentElement.dataset.theme = t === "dunkel" ? "dark" : "light"; }, th); }
      }
      if (NUR !== "blatt") for (const v of await vuesDe(p)) {
        await zu(p, v); for (const r of await kopfMessen(p)) { out.kopf.push({ rolle, w, h, th, v, ...r }); rot++; }
      }
      await p.context().close(); console.log(`${rolle} ${w}x${h} ${th} : ${rot} rouge(s) cumulé(s)`);
    }
  }
} catch (e) { console.error("sonde cassée :", e.message); await b.close(); process.exit(2); }
await b.close(); writeFileSync(AUS, JSON.stringify({ rot, ...out }, null, 1));
console.log(`a-sonde-blatt-kopf : ${rot} rouge(s) — blatt ${out.blatt.length}, kopf ${out.kopf.length}`);
process.exit(rot ? 1 : 0);
