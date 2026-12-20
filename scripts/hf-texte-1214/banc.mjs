// ============================================================
//  HOTFIX 14.12 · HF-TEXTE — banc navigateur, clé hotfix:texte_1214 AUS puis AN, chefin, 1440 et 2560.
//  Pour chaque écran cité : les durées encore en « h » et déjà en « Std. » (texte visible de la page), les débordements
//  de div.side-foot / button.fs-btn / button.ui-ic, et dans Abläufe les titres (emoji ou icône), « im Regler », « Testbetrieb ».
//  La paie (lohnauto, lohnmonat, abwesenheiten) doit garder ses « h ».
//  Banc : scripts/zero-pr-1111/gf-l-lib.mjs (DONNÉES INVENTÉES). Usage : node scripts/hf-texte-1214/banc.mjs [--neu-bauen]
//  Sortie : docs/releves/hf-texte-1214/banc.json (+ captures Abläufe).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { banc, warten } from "../zero-pr-1111/gf-l-lib.mjs";

const AUS_DIR = path.join(process.cwd(), "docs", "releves", "hf-texte-1214");
fs.mkdirSync(AUS_DIR, { recursive: true });
const PROD = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:cockpit_1202": "an", "zwilling:mein_zwilling_1205": "an",
  "ui:ressort_zwilling_1205": "an", "zwilling:regler_1213": "an", "ui:zwilling_menue_oben_1206": "an", "nav:ordnung_premium_1214": "an" };
const VIEWS = ["lage", "assistent", "plan", "quartal", "monat", "unterkunft", "stamm", "tagesberichte_team", "lohnauto", "lohnmonat", "abwesenheiten"];
const H = /(?<![\p{L}\p{N}_.,:])\d(?:[\d.,:]*\d)?[   ]?h(?![\p{L}\p{N}_])/gu;
const STD = /\d[   ]Std\./g;
const B = await banc();
const liste = [];
try {
  for (const an of [false, true]) {
    await B.db.query(`update public.app_config set value = (value - 'hotfix:texte_1214') || $1::jsonb where key = 'read_from'`, [JSON.stringify({ ...PROD, ...(an ? { "hotfix:texte_1214": "an" } : {}) })]);
    for (const breite of [1440, 2560]) {
      const s = await B.sitzung("chefin", { viewport: { width: breite, height: 1300 } });
      await s.ruhe(8000);
      for (const v of VIEWS) {
        const ok = await s.oeffnen(v); await s.ruhe(6000); await warten(400);
        if (v === "tagesberichte_team") {
          await s.page.evaluate(() => { const b = [...document.querySelectorAll("button,[role=tab]")].find((x) => /^\s*Abläufe\s*$/.test(x.textContent)); if (b) b.click(); });
          await s.ruhe(6000); await warten(800);
        }
        const r = await s.page.evaluate(([hs, ss]) => {
          const H = new RegExp(hs, "gu"); const S = new RegExp(ss, "g"); const t = document.querySelector("main")?.innerText || "";
          const ueber = [...document.querySelectorAll("div.side-foot, button.fs-btn, button.ui-ic")].filter((e) => e.scrollWidth > e.clientWidth || e.scrollHeight > e.clientHeight).map((e) => `${e.tagName.toLowerCase()}.${e.className.split(" ")[0]} ${e.clientWidth}/${e.scrollWidth}x${e.clientHeight}/${e.scrollHeight}`);
          const titel = [...document.querySelectorAll("main h3")].filter((x) => /Was ist das hier|Steuern|So entscheidet|So läuft es/.test(x.textContent)).map((x) => (x.querySelector("svg") ? "[icône] " : "") + x.textContent.trim());
          return { h: (t.match(H) || []).slice(0, 8), hN: (t.match(H) || []).length, stdN: (t.match(S) || []).length, ueber, titel,
            regler: (t.match(/.{0,30}\b[Ii]m Regler\b.{0,10}/g) || []), steuerung: (t.match(/in der Zwilling-Steuerung/g) || []).length, testbetrieb: /Gerade ist Testbetrieb/.test(t) };
        }, [H.source, STD.source]);
        // sonde : un texte de durée posé dans la page (entier, et coupé en deux nœuds comme React le fait), lu 150 ms après
        r.sonde = await s.page.evaluate(async () => { const m = document.querySelector("main"); const d = document.createElement("div"); d.id = "hf-sonde";
          d.append("7,5 h · 07:30 Uhr · im Regler"); const b = document.createElement("b"); b.append("24", " h"); d.append(b); m.append(d);
          await new Promise((r) => setTimeout(r, 150)); const t = d.textContent; d.remove(); return t; });
        if (v === "tagesberichte_team") await s.page.screenshot({ path: path.join(AUS_DIR, `${an ? "an" : "aus"}-${breite}-ablaeufe.png`) });
        liste.push({ an, breite, v, ok, ...r });
        console.error(an ? "AN " : "AUS", breite, v, ok, JSON.stringify(r));
      }
      await s.ctx.close();
    }
  }
} finally {
  fs.writeFileSync(path.join(AUS_DIR, "banc.json"), JSON.stringify(liste, null, 1));
  await B.zu();
}
