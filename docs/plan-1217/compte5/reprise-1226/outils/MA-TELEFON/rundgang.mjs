// Rundgang Mitarbeiter: node rundgang.mjs <arbre> <dist> <karte> <breite> <seiten,…> <ausordner> [tiefe]
import fs from "node:fs"; import path from "node:path"; import { pathToFileURL } from "node:url";
const [arbre, dist, karte, B, seiten, aus, tiefe = "2"] = process.argv.slice(2).map((x, i) => ([0, 1, 2, 5].includes(i) ? path.resolve(x) : x));
fs.mkdirSync(aus, { recursive: true });
const { bankStarten } = await import(pathToFileURL(path.join(arbre, "scripts/planspiel-abnahme-1222/bank.mjs")));
const bank = await bankStarten({ karte, dist }); const T0 = Date.now(), log = (...x) => console.log(Math.round((Date.now() - T0) / 1000) + "s", ...x);
let s, q, n0 = 0; const fehler = [];
const neu = async () => { if (s) await s.zu().catch(() => {}); s = await bank.sitzung({ drole: "mitarbeiter", breite: +B, hoehe: 780, planspiel: false, skala: 1, ruhig: 250, uhr: new Date("2026-12-24T09:15:00Z") }); q = s.page; n0 = 0; q.on("pageerror", (e) => fehler.push(e.message.slice(0, 200)));
  await q.waitForSelector(".maapp", { timeout: 60000 }); await q.addScriptTag({ content: `window.__R=(${(() => {
    const vis = (e) => { const r = e.getBoundingClientRect(); return r.width > 2 && r.height > 2 && e.checkVisibility({ opacityProperty: true, visibilityProperty: true }); };
    const t = (e) => (e.innerText || e.getAttribute("aria-label") || e.placeholder || "").replace(/\s+/g, " ").trim();
    const blatt = () => { const l = [...document.querySelectorAll(".mx-sheet.on,.modal-bg,.frage-bg,.mc-sheet,[role=dialog],dialog[open]")].filter((e) => { const r = e.getBoundingClientRect(); return vis(e) && t(e).length > 5 && r.top < innerHeight - 8 && r.bottom > 8 && r.left < innerWidth - 8 && r.right > 8; }); return l.pop() || null; };
    const R = () => blatt() || document.querySelector(".maapp");
    const tipp = () => [...R().querySelectorAll("button,a[href],[role=button],summary,[role=tab]")].filter((e) => vis(e) && !e.disabled && (blatt() || !e.closest("nav,.mx-tabbar,.mobbar")));
    const n = (e) => `${e.tagName.toLowerCase()}.${String(e.className.baseVal ?? e.className).split(" ").slice(0, 2).join(".")}«${t(e).slice(0, 40)}»`;
    const rollt = (e) => { for (let x = e.parentElement; x && x !== document.body; x = x.parentElement) if (/auto|scroll/.test(getComputedStyle(x).overflowX) && x.scrollWidth > x.clientWidth + 1) return true; return false; };
    const mess = () => { const W = innerWidth, r = { ueber: document.scrollingElement.scrollWidth > W + 1 ? [document.scrollingElement.scrollWidth] : [], raus: [], cut: [], klein: [], schrift: [], englisch: [] };
      for (const e of R().querySelectorAll("*")) { if (!vis(e)) continue; const b = e.getBoundingClientRect(), c = getComputedStyle(e), txt = !e.children.length && e.textContent.trim();
        if (txt && (b.right > W + 1 || b.left < -1) && !rollt(e)) r.raus.push(`${Math.round(b.right)} ${n(e)}`);
        if (txt && e.scrollWidth > e.clientWidth + 2 && e.clientWidth > 0 && /hidden|clip/.test(c.overflowX)) r.cut.push(n(e));
        if (e.matches("button,select,[role=tab],[role=button],summary,input:not([type=checkbox]):not([type=radio])") && !e.disabled && (b.height < 43.5 || b.width < 43.5)) { const v = getComputedStyle(e, "::after"), v2 = getComputedStyle(e, "::before"); const gross = [v, v2].some((k) => k.position === "absolute" && k.content !== "none" && parseFloat(k.height) >= 43.5 && parseFloat(k.width) >= 43.5); if (!gross) r.klein.push(`${Math.round(b.width)}x${Math.round(b.height)} ${n(e)}`); }
        if (txt && parseFloat(c.fontSize) < 12) r.schrift.push(`${c.fontSize} ${n(e)}`);
        if (txt && /undefined|NaN|null\b|\[object|Invalid|—/.test(txt)) r.englisch.push(n(e)); }
      for (const k in r) r[k] = [...new Set(r[k])].slice(0, 12); return r; };
    return { t, blatt, tipp, mess, sig: () => location.pathname + "§" + (blatt() ? "B" : "S") + "§" + tipp().map((e) => t(e).slice(0, 30)).join("|").replace(/\d+/g, "#").slice(0, 600) + "§" + t(R()).replace(/\d+/g, "#").slice(0, 160) };
  }).toString()})()` }); };
await neu(); const erg = [], ges = new Set();
const los = async (seite, weg) => { if (++n0 > 14) await neu(); await s.geh(seite === "/ma/stunden" ? "/ma/plan" : "/ma/stunden"); for (let i = 0; i < 3 && await q.evaluate(() => !!__R.blatt()); i++) { await q.keyboard.press("Escape"); await q.waitForTimeout(250); }
  await s.geh(seite); await q.waitForTimeout(300); for (const w of weg) { const ok = await q.evaluate((w) => { const e = __R.tipp().find((e) => __R.t(e).slice(0, 40) === w); if (!e) return false; e.scrollIntoView({ block: "nearest" }); e.click(); return true; }, w); if (!ok) return false; await q.waitForTimeout(450); await s.ruhig(1500, 150); } return true; };
for (const seite of seiten.split(",")) { const sch = [[]], get = new Set();
  while (sch.length) { const weg = sch.shift(); try { if (!(await los(seite, weg))) continue; const z = await q.evaluate(() => ({ sig: __R.sig(), blatt: !!__R.blatt(), l: [...new Set(__R.tipp().map((e) => __R.t(e).slice(0, 40)))].filter(Boolean), pfad: location.pathname }));
      if (ges.has(z.sig)) continue; ges.add(z.sig); const m = await q.evaluate(() => __R.mess()); const name = `${seite.split("/").pop()}-${String(erg.length).padStart(2, "0")}`;
      let H = 780; if (!z.blatt) { H = await q.evaluate(() => Math.max(document.scrollingElement.scrollHeight, ...[...document.querySelectorAll(".maapp *")].filter((e) => /auto|scroll/.test(getComputedStyle(e).overflowY) && e.clientHeight > 300).map((e) => e.scrollHeight + innerHeight - e.clientHeight))); H = Math.min(3600, Math.max(780, H)); }
      if (H > 780) { await q.setViewportSize({ width: +B, height: H }); await q.waitForTimeout(350); }
      const start = await q.evaluate(() => document.documentElement.dataset.theme || "");
      for (const d of weg.length && !z.blatt ? ["light"] : ["light", "dark"]) { await q.evaluate((d) => { document.documentElement.dataset.theme = d; if (!__R.blatt()) scrollTo(0, 0); }, d); await q.waitForTimeout(200); await q.screenshot({ path: path.join(aus, `${name}-${d}.png`) }); }
      await q.evaluate((d) => { document.documentElement.dataset.theme = d; }, start); if (H > 780) await q.setViewportSize({ width: +B, height: 780 });
      erg.push({ name, seite, weg, pfad: z.pfad, blatt: z.blatt, H, ...m }); log(name, weg.join(" > ") || "(Seite)", z.blatt ? "BLATT" : "", z.pfad);
      if (weg.length < +tiefe && (z.blatt || z.pfad.startsWith(seite))) for (const w of z.l) { if ((seite !== '/ma/heute' && /^(ES|Benachrichtigungen)/.test(w)) || /^(Tutorial|Facebook|Instagram|TikTok)/.test(w)) continue; if (/abmelden|schrift|dunkel|hell|112|anrufen|zurück|schließ|abbrech|^✕|^×|senden|speichern|löschen/i.test(w)) continue; const k = (z.blatt ? z.sig.slice(0, 80) : "") + w.replace(/\d+/g, "#"); if (get.has(k)) continue; get.add(k); sch.push([...weg, w]); }
    } catch (e) { log("xx", seite, weg.join(" > "), e.message.split("\n")[0].slice(0, 140)); await neu(); } fs.writeFileSync(path.join(aus, `liste-${seite.split("/").pop()}.json`), JSON.stringify({ erg: erg.filter((e) => e.seite === seite), fehler }, null, 1)); } }
log("fertig", erg.length, "Fehler", [...new Set(fehler)].length, [...new Set(fehler)].join(" ; ")); await bank.zu(); process.exit(0);
