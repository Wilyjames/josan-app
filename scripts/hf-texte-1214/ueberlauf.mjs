// ============================================================
//  HOTFIX 14.12 · HF-TEXTE — banc des débordements internes et des libellés (clé hotfix:texte_1214 AUS puis AN).
//  Profil chefin, largeurs 2560 / 1920 / 1440 / 390 (écran de bureau LG 34" 21:9 = 2560×1080), TOUTES les vues du menu.
//  Par vue : les éléments dont le texte sort de sa boîte (bouton, lien, carte, titre : scrollWidth > clientWidth sans
//  défilement voulu ; les volets <details> ouverts), les libellés tronqués « … » du menu, les durées encore en « h », les « Std.. », le défilement
//  horizontal de la page. DONNÉES INVENTÉES (scripts/zero-pr-1111/gf-l-lib.mjs).
//  Usage : node scripts/hf-texte-1214/ueberlauf.mjs [--neu-bauen] [--nur aus|an] [--breiten 2560,390]
//  Sortie : docs/releves/hf-texte-1214/ueberlauf-<aus|an>.json
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { banc, warten, arg } from "../zero-pr-1111/gf-l-lib.mjs";

const AUS_DIR = path.join(process.cwd(), "docs", "releves", "hf-texte-1214");
fs.mkdirSync(AUS_DIR, { recursive: true });
const PROD = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:cockpit_1202": "an", "zwilling:mein_zwilling_1205": "an",
  "ui:ressort_zwilling_1205": "an", "zwilling:regler_1213": "an", "ui:zwilling_menue_oben_1206": "an", "nav:ordnung_premium_1214": "an" };
const BREITEN = String(arg("breiten", "2560,1920,1440,390")).split(",").map(Number);
const MODI = arg("nur", "") === "aus" ? [false] : arg("nur", "") === "an" ? [true] : [false, true];
const H = /(?<![\p{L}\p{N}_.,:])\d(?:[\d.,:]*\d)?[   ]?h(?![\p{L}\p{N}_])/gu;

function sonde([hs]) {
  const H = new RegExp(hs, "gu");
  const sel = "button, a, label, h1, h2, h3, h4, h5, th, td, li, [role=tab], [class*=karte], [class*=card], [class*=kachel], [class*=chip], [class*=pill], [class*=badge]";
  const sichtbar = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== "hidden"; };
  const name = (e) => `${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? "." + e.className.trim().split(/\s+/).slice(0, 2).join(".") : ""}`;
  const raus = []; const gekuerzt = [];
  for (const e of document.querySelectorAll(sel)) {
    if (!sichtbar(e) || !e.textContent.trim() || e.closest("[data-hf-roh], svg") || e.clientWidth <= 1) continue;   // clientWidth ≤ 1 : titre réservé au lecteur d'écran
    const cs = getComputedStyle(e);
    const scrollt = /(auto|scroll)/.test(cs.overflowX);
    const dx = e.scrollWidth - e.clientWidth; const dy = e.scrollHeight - e.clientHeight;
    if (cs.textOverflow === "ellipsis" && dx > 1) { if (e.closest("nav, aside, .side-nav")) gekuerzt.push(`${name(e)} « ${e.textContent.trim().slice(0, 40)} »`); continue; }
    if (scrollt || /(hidden|clip)/.test(cs.overflowX) && cs.textOverflow === "ellipsis") continue;
    // texte qui sort : une boîte non défilante dont le contenu dépasse (≥ 2, l'arrondi du sous-pixel n'est pas un défaut)
    if (dx >= 2 && !/(auto|scroll)/.test(cs.overflowY)) {
      // seulement si c'est du TEXTE qui dépasse (un nœud texte enfant plus large que la boîte)
      const box = e.getBoundingClientRect(); let textRaus = false;
      const w = document.createTreeWalker(e, 4);
      for (let n = w.nextNode(); n && !textRaus; n = w.nextNode()) {
        if (!n.nodeValue.trim()) continue; const rg = document.createRange(); rg.selectNodeContents(n);
        for (const r of rg.getClientRects()) if (r.width && (r.right > box.right + 1 || r.left < box.left - 1)) { textRaus = true; break; }
      }
      if (textRaus) raus.push(`${name(e)} ${Math.round(e.clientWidth)}/${e.scrollWidth} « ${e.textContent.trim().replace(/\s+/g, " ").slice(0, 50)} »`);
    }
    void dy;
  }
  const t = document.body.innerText || "";
  const menu = [...document.querySelectorAll("nav.side-nav [data-view]")].map((b) => b.textContent.trim().replace(/\s+/g, " "));
  return { raus: [...new Set(raus)].slice(0, 30), rausN: new Set(raus).size, gekuerzt: [...new Set(gekuerzt)], h: (t.match(H) || []).slice(0, 6), hN: (t.match(H) || []).length,
    stdpp: (t.match(/.{0,20}Std\.\..{0,10}/g) || []).slice(0, 5), hscroll: document.documentElement.scrollWidth - document.documentElement.clientWidth, menu };
}

const B = await banc();
const ergebnis = { false: [], true: [] };
try {
  for (const an of MODI) {
    await B.db.query(`update public.app_config set value = (value - 'hotfix:texte_1214') || $1::jsonb where key = 'read_from'`, [JSON.stringify({ ...PROD, ...(an ? { "hotfix:texte_1214": "an" } : {}) })]);
    for (const breite of BREITEN) {
      const s = await B.sitzung("chefin", { viewport: { width: breite, height: breite === 2560 ? 1080 : breite === 390 ? 844 : 1000 }, mobil: breite === 390 });
      await s.ruhe(8000);
      const views = await s.page.evaluate(() => [...new Set([...document.querySelectorAll("nav.side-nav [data-view]")].map((b) => b.dataset.view))]);
      for (const v of views) {
        const ok = await s.oeffnen(v); await s.ruhe(4000); await warten(300);
        // les volets repliés (<details>) sont ouverts : leur contenu est mesuré tel que l'utilisateur le verra
        await s.page.evaluate(() => { for (const d of document.querySelectorAll("main details:not([open])")) d.open = true; }); await warten(500);
        const r = await s.page.evaluate(sonde, [H.source]);
        if (v !== views[0]) delete r.menu;
        // capture relue : les Dossiers de la Lage à 390
        const tag = an ? "an" : "aus";
        if (v === "lage" && breite === 390) { const d = s.page.locator(".lage-dossiers").first(); await d.scrollIntoViewIfNeeded().catch(() => {}); await d.screenshot({ path: path.join(AUS_DIR, `${tag}-390-dossiers.png`) }).catch(() => {}); }
        ergebnis[an].push({ breite, v, ok, ...r });
        if (r.rausN || r.gekuerzt.length || r.hscroll > 0 || r.stdpp.length) console.error(an ? "AN " : "AUS", breite, v, JSON.stringify({ raus: r.raus.slice(0, 4), g: r.gekuerzt.slice(0, 3), hs: r.hscroll, s: r.stdpp }));
      }
      await s.ctx.close();
    }
    fs.writeFileSync(path.join(AUS_DIR, `ueberlauf-${an ? "an" : "aus"}.json`), JSON.stringify(ergebnis[an], null, 1));
  }
} finally {
  await B.zu();
}
