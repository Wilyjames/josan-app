// ============================================================
//  HOTFIX 14.12 · HF-TEXTE — les quatre preuves demandées par DOK (14.12) pour l'observateur de hotfix:texte_1214.
//   ① PAIE   : chaque vue de paie et chaque zone de paie (PAIE_ZONE, aussi dans Stammdaten / Monat) : texte AN = AUS à l'octet.
//   ② SAISIE : input, textarea, contenteditable, option, role=textbox gardent « 7,5 h » sous AN ; à l'impression
//              (beforeprint) chaque texte réécrit reprend son texte d'origine, et le retrouve après (afterprint).
//   ③ MOTIF  : couvert par vitest (src/__tests__/hf-texte-1214, liste des faux positifs) ; ici : « Std.. » et « h » restants.
//   ④ COÛT   : AUS → aucun observateur (body, subtree+childList+characterData) créé, aucun attribut ; AN → un seul ;
//              ses propres écritures ne le réveillent pas (rappels pendant 3 s de calme) ; temps de ses rappels et
//              tâches longues AUS/AN sur la vue la plus lourde à 2560.
//  Chefin, 2560×1080, toutes les vues du menu, volets <details> ouverts. DONNÉES INVENTÉES (gf-l-lib.mjs).
//  Usage : TZ=UTC|Europe/Berlin node scripts/hf-texte-1214/preuves.mjs [--neu-bauen]
//  Sortie : docs/releves/hf-texte-1214/preuves-<tz>.json
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { banc, warten } from "../zero-pr-1111/gf-l-lib.mjs";

const AUS_DIR = path.join(process.cwd(), "docs", "releves", "hf-texte-1214");
const TZ = (process.env.TZ || "lokal").replace("/", "-");
const PROD = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:cockpit_1202": "an", "zwilling:mein_zwilling_1205": "an",
  "ui:ressort_zwilling_1205": "an", "zwilling:regler_1213": "an", "ui:zwilling_menue_oben_1206": "an", "nav:ordnung_premium_1214": "an" };
const PAIE_VIEWS = ["lohnauto", "lohnmonat", "lohn", "loehne", "abwesenheiten"];
// copie de PAIE_ZONE (src/modules/gemeinsam/hfTexte1214.js) — le banc vérifie aussi qu'elle n'a pas divergé
const src = fs.readFileSync("src/modules/gemeinsam/hfTexte1214.js", "utf8");
const PAIE_ZONE = eval(src.slice(src.indexOf("export const PAIE_ZONE = ") + 25, src.indexOf('].join(",");') + 12));

function sonde() {   // installé avant la page : compte l'observateur du hotfix (signature unique) et les tâches longues
  const w = (window.__hf = { obs: 0, rufe: 0, recs: 0, ms: 0, lang: 0 });
  const Orig = window.MutationObserver;
  window.MutationObserver = class extends Orig {
    constructor(cb) { let ich = false; super((l, o) => { if (!ich) return cb(l, o); const t = performance.now(); w.rufe++; w.recs += l.length; try { return cb(l, o); } finally { w.ms += performance.now() - t; } });
      this.__markieren = () => { ich = true; }; }
    observe(z, o) { if (z === document.body && o && o.subtree && o.childList && o.characterData && !o.attributes) { w.obs++; this.__markieren(); } return super.observe(z, o); }
  };
  try { new PerformanceObserver((l) => { for (const e of l.getEntries()) w.lang += Math.max(0, e.duration - 50); }).observe({ type: "longtask", buffered: true }); } catch { /* sans longtask */ }
}

const B = await banc();
const mess = { aus: {}, an: {} };
const ergebnis = { tz: TZ, paie: [], saisie: null, druck: null, kosten: {} };
try {
  for (const an of [false, true]) {
    const tag = an ? "an" : "aus";
    await B.db.query(`update public.app_config set value = (value - 'hotfix:texte_1214') || $1::jsonb where key = 'read_from'`, [JSON.stringify({ ...PROD, ...(an ? { "hotfix:texte_1214": "an" } : {}) })]);
    const s = await B.sitzung("chefin", { viewport: { width: 2560, height: 1080 }, vorSeite: (page) => page.addInitScript(sonde) });
    await s.ruhe(8000);
    const views = await s.page.evaluate(() => [...new Set([...document.querySelectorAll("nav.side-nav [data-view]")].map((b) => b.dataset.view))]);
    for (const v of views) {
      const vor = await s.page.evaluate(() => ({ ...window.__hf }));
      const ok = await s.oeffnen(v); await s.ruhe(4000); await warten(300);
      await s.page.evaluate(() => { for (const d of document.querySelectorAll("main details:not([open])")) d.open = true; }); await warten(600);
      const nach = await s.page.evaluate(() => ({ ...window.__hf }));
      await warten(3000);   // calme : un observateur qui se réveille lui-même compterait ici
      const ruhig = await s.page.evaluate(() => ({ ...window.__hf }));
      const r = await s.page.evaluate((Z) => {
        const m = document.querySelector("main");
        return { attr: document.documentElement.hasAttribute("data-hf-texte-1214"), knoten: document.getElementsByTagName("*").length,
          haupt: m ? m.innerText : "", zonen: [...document.querySelectorAll(Z)].filter((e) => !e.parentElement.closest(Z)).map((e) => e.innerText),
          stdpp: ((m && m.innerText) || "").match(/Std\.\./g)?.length || 0 };
      }, PAIE_ZONE);
      mess[tag][v] = { ok, ...r, obs: ruhig.obs, rufe: nach.rufe - vor.rufe, ms: nach.ms - vor.ms, lang: nach.lang - vor.lang, ruheRufe: ruhig.rufe - nach.rufe };
      console.error(tag, v, ok, "obs", ruhig.obs, "attr", r.attr, "rufe", mess[tag][v].rufe, "ruhe", mess[tag][v].ruheRufe, "ms", mess[tag][v].ms.toFixed(1), "zonen", r.zonen.length);
    }
    // ④ la vue la plus lourde, trois allers-retours (Lage → vue) : médiane des tâches longues et du temps des rappels
    const schwerV = Object.entries(mess[tag]).sort((x, y) => y[1].knoten - x[1].knoten)[0][0];
    const runden = [];
    for (let i = 0; i < 3; i++) {
      await s.oeffnen("lage"); await s.ruhe(3000);
      const vor = await s.page.evaluate(() => ({ ...window.__hf }));
      await s.oeffnen(schwerV); await s.ruhe(4000); await warten(500);
      const nach = await s.page.evaluate(() => ({ ...window.__hf }));
      runden.push({ lang: nach.lang - vor.lang, ms: nach.ms - vor.ms });
    }
    const med = (k) => runden.map((r) => r[k]).sort((a, b) => a - b)[1];
    mess[tag].__schwer = { v: schwerV, lang: med("lang"), ms: med("ms"), runden };
    if (an) {
      // ② la saisie et l'impression, sur la Lage
      await s.oeffnen("lage"); await s.ruhe(4000);
      ergebnis.saisie = await s.page.evaluate(async () => {
        const m = document.querySelector("main"); const box = document.createElement("div"); box.id = "hf-saisie";
        box.innerHTML = '<input id="a" value="7,5 h"><textarea id="b">7,5 h</textarea><div id="c" contenteditable="true">7,5 h</div><select id="d"><option>7,5 h</option></select><div id="e" role="textbox">7,5 h</div><span id="f">7,5 h</span>';
        m.append(box); await new Promise((r) => setTimeout(r, 200));
        const q = (id) => box.querySelector("#" + id); const res = { input: q("a").value, textarea: q("b").value, contenteditable: q("c").textContent, option: q("d").options[0].text, textbox: q("e").textContent, temoin: q("f").textContent };
        // l'utilisateur tape dans le champ éditable : jamais réécrit
        q("c").textContent = "neu 8 h"; await new Promise((r) => setTimeout(r, 150)); res.getippt = q("c").textContent;
        return res;
      });
      ergebnis.druck = await s.page.evaluate(async () => {
        const f = document.querySelector("#hf-saisie #f"); const zaehl = () => (document.querySelector("main").innerText.match(/\d Std\./g) || []).length;
        const vor = { temoin: f.textContent, std: zaehl() };
        window.dispatchEvent(new Event("beforeprint")); await new Promise((r) => setTimeout(r, 100));
        const druck = { temoin: f.textContent, std: zaehl() };
        window.dispatchEvent(new Event("afterprint")); await new Promise((r) => setTimeout(r, 200));
        const nach = { temoin: f.textContent, std: zaehl() };
        document.querySelector("#hf-saisie").remove();
        return { vor, druck, nach };
      });
    }
    await s.ctx.close();
  }
  // ① paie : vues de paie (tout le contenu) et zones de paie (partout)
  const SA = mess.aus.__schwer, SN = mess.an.__schwer; delete mess.aus.__schwer; delete mess.an.__schwer;
  for (const v of Object.keys(mess.aus)) {
    const a = mess.aus[v], n = mess.an[v]; if (!n) continue;
    const istPaie = PAIE_VIEWS.includes(v);
    const zonenGleich = a.zonen.length === n.zonen.length && a.zonen.every((t, i) => t === n.zonen[i]);
    if (istPaie || a.zonen.length) ergebnis.paie.push({ v, istPaie, haupt: istPaie ? a.haupt === n.haupt : null, zonen: a.zonen.length, zonenGleich, hInZonen: a.zonen.join("\n").match(/\d ?h\b/g)?.length || 0 });
  }
  // ④ coût
  const schwer = Object.entries(mess.an).sort((x, y) => y[1].knoten - x[1].knoten)[0][0];
  ergebnis.kosten = {
    ausObs: Math.max(...Object.values(mess.aus).map((x) => x.obs)), ausAttr: Object.values(mess.aus).some((x) => x.attr),
    anObs: Math.max(...Object.values(mess.an).map((x) => x.obs)), anRuheRufe: Object.values(mess.an).reduce((s, x) => s + x.ruheRufe, 0),
    anMsSumme: Object.values(mess.an).reduce((s, x) => s + x.ms, 0), anMsMax: Math.max(...Object.values(mess.an).map((x) => x.ms)),
    schwer, schwerKnoten: mess.an[schwer].knoten, schwerMs: mess.an[schwer].ms, schwerLangAus: mess.aus[schwer].lang, schwerLangAn: mess.an[schwer].lang,
    stdpp: Object.values(mess.an).reduce((s, x) => s + x.stdpp, 0), views: Object.keys(mess.an).length,
    median3: { aus: SA, an: SN },
  };
} finally {
  fs.writeFileSync(path.join(AUS_DIR, `preuves-${TZ}.json`), JSON.stringify(ergebnis, null, 1));
  console.error(JSON.stringify(ergebnis.kosten), JSON.stringify(ergebnis.saisie), JSON.stringify(ergebnis.druck));
  await B.zu();
}
