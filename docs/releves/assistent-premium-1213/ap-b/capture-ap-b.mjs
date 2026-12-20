// Captures AP-B : node cap.mjs --dist <dir> [--an] [--css <file>] --out <dir> [--w 390,1440,2560]
import fs from "node:fs";
import path from "node:path";
import { banc, arg, flag, warten } from "../../../../scripts/zero-pr-1111/gf-l-lib.mjs";

const AN = flag("an");
const OUT = arg("out", "captures");
const CSSF = arg("css", null);
const BREITEN = arg("w", "390,1440,2560").split(",").map(Number);
const keys = fs.readFileSync("process.env.PRODKEYS || "prodkeys-an-1213.txt"", "utf8").split(/[,\n]/).map((s) => s.trim()).filter(Boolean);
if (keys.length !== 1007) throw new Error("clés: " + keys.length);
const rf = Object.fromEntries(keys.map((k) => [k, "an"]));
if (AN) rf["josan:assistent_premium_1213"] = "an";
fs.mkdirSync(OUT, { recursive: true });

let css = null;
if (CSSF) { const m = await import(path.resolve(CSSF) + "?t=" + Date.now()); css = m.default; }

const b = await banc({ vorDemStart: async (db) => {
  await db.query(`insert into public.app_config(key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || $1::jsonb`, [JSON.stringify(rf)]);
} });
const tag = AN ? "an" : "aus";
try {
  for (const w of BREITEN) {
    const mobil = w < 600;
    const seed = async (page) => { await page.addInitScript(() => { try { if (localStorage.getItem("josan:assistent:auftraege")) return;
      const t = (h) => new Date(Date.now() - h * 3600e3).toISOString();
      localStorage.setItem("josan:assistent:auftraege", JSON.stringify([
        { id: "a1", titel: "Wochenplan KW 51 als Entwurf vorbereiten", stufe: "ausfuehren", stand: "offen", person: "Büro", zeit: t(26) },
        { id: "a2", titel: "Nachweise der Baustelle Musterbahn prüfen", stufe: "vorbereiten", stand: "offen", person: "Büro", zeit: t(3) },
        { id: "a3", titel: "Offene Abwesenheiten zeigen", stufe: "zeigen", stand: "erledigt", person: "Büro", zeit: t(5) },
        { id: "a4", titel: "Erinnerung an fehlende Stundenzettel senden", stufe: "ausfuehren", stand: "verworfen", grund: "Du hast Nein gesagt.", person: "Büro", zeit: t(30) },
        { id: "a5", titel: "Fahrzeug für die Nachtschicht reservieren", stufe: "ausfuehren", stand: "gescheitert", grund: "Für diesen Tag ist kein Fahrzeug frei.", person: "Büro", zeit: t(50) },
      ])); } catch { /* */ } }); };
    const s = await b.sitzung("chefin", { viewport: { width: w, height: mobil ? 844 : 1080 }, mobil, vorSeite: flag("leer") ? null : seed });
    const p = s.page;
    p.on("pageerror", (e) => console.error("PAGEERR", e.message));
    const prep = async () => {
      await p.evaluate(() => { document.body.dataset.ap = "1213"; });
      if (css) await p.addStyleTag({ content: css });
    };
    if (mobil) {
      // menu mobile : chercher l'entrée
      const ok = await s.oeffnen("assistent");
      if (!ok) { await p.evaluate(() => { const b = document.querySelector('[data-view="assistent"]'); if (b) b.click(); }); }
    } else await s.oeffnen("assistent");
    await s.ruhe(20000);
    if (!(await p.$('[data-anker="assistent.reiter"]'))) {
      // essai par la tabbar / plus
      await p.evaluate(() => { const b = [...document.querySelectorAll('[data-view="assistent"]')][0]; if (b) b.click(); });
      await s.ruhe(20000);
    }
    await prep();
    const tab = async (txt) => { await p.locator('[data-anker="assistent.reiter"] button', { hasText: txt }).first().click(); await s.ruhe(8000, 300); await prep(); };
    const shot = async (n) => {
      const ov = await p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      if (ov) console.error("DEBORDEMENT", w, n);
      await p.evaluate(() => {
        const namen = new Set([...document.querySelectorAll(".ja-name,.ja-nam,.jaa-wer")].map((e) => e.textContent.trim()).filter((t) => t.length > 2));
        const liste = [...namen]; const w = document.createTreeWalker(document.querySelector('[data-anker="assistent.feld"]') || document.body, NodeFilter.SHOW_TEXT);
        const fix = [["Adel Muster", "Person X"]]; liste.push(...[]);
        let n; while ((n = w.nextNode())) { let t = n.nodeValue; liste.forEach((x, i) => { t = t.split(x).join("Person " + String.fromCharCode(65 + (i % 26))); }); fix.forEach(([a, b]) => { t = t.split(a).join(b); }); if (t !== n.nodeValue) n.nodeValue = t; }
      });
      const el = p.locator('[data-anker="assistent.feld"]').first();
      const vp = p.viewportSize(); const h = await p.evaluate(() => document.documentElement.scrollHeight);
      await p.setViewportSize({ width: vp.width, height: Math.max(vp.height, h) }); await warten(300);
      await el.screenshot({ path: path.join(OUT, `${tag}-${w}-${n}.png`) });
      await p.setViewportSize(vp);
    };
    // Unterhaltung, vide
    await tab("Unterhaltung"); await shot("1-unterhaltung-leer");
    // question par exemple
    const q = arg("frage", "Wer ist heute krank?");
    await p.fill("#assistent-eingabe", q);
    await p.click('[data-anker="assistent.fragen"]');
    await s.ruhe(15000, 600); await warten(800); await prep();
    // étoile → favori
    const st = flag("leer") ? null : await p.$('[data-anker="assistent.stern"]'); if (st) { await st.click(); await warten(200); }
    await p.fill("#assistent-eingabe", arg("frage2", "Wie viele Stunden hat das Team diese Woche?"));
    await p.click('[data-anker="assistent.fragen"]');
    await s.ruhe(15000, 600); await warten(800); await prep();
    await shot("2-unterhaltung-antwort");
    await p.fill("#assistent-eingabe", arg("frage3", "Bereite den LN der KW 40 für Musterbahn vor"));
    await p.click('[data-anker="assistent.fragen"]');
    await s.ruhe(15000, 600); await warten(800); await prep();
    await p.evaluate(() => { const f = [...document.querySelectorAll(".ja-wechsel")]; f.slice(0, -1).forEach((x) => { x.style.display = "none"; }); const b = document.querySelector(".ja-briefing"); });
    await shot("2b-unterhaltung-auftrag");
    await p.evaluate(() => { document.querySelectorAll(".ja-wechsel").forEach((x) => { x.style.display = ""; }); });
    await tab("Aufträge"); await shot("3-auftraege");
    await tab("Favoriten"); await shot("4-favoriten");
    if (flag("alle")) { await tab("Heute"); await shot("5-heute"); await tab("Verlauf"); await shot("6-verlauf"); }
    await s.ctx.close();
  }
} finally { await b.zu(); }
console.log("OK", tag);
