// S5-LAGE · 23.12.2026 — l'app montée (base inventée, clés de la prod) : la Lage et la bande de Josan.
//  Ce qu'il mesure : lectures par fonction en une ouverture, hauteur de la bande, premier texte utile, captures.
//  KARTE=<cles.tsv> BANK_TMP=<dossier> [AN=cle1,cle2] [DUNKEL=1] node scripts/smart-lage-1223/mass.mjs <sortie> <largeur> <profil,…> <vue,…>
import fs from "node:fs";
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [aus, breite = "360", profile = "chefin", ansichten = "lage"] = process.argv.slice(2);
fs.mkdirSync(aus, { recursive: true });
const bank = await bankStarten({ karte: process.env.KARTE, an: (process.env.AN || "").split(",").filter(Boolean) });
const B = +breite, bericht = [];
for (const drole of profile.split(",")) {
  try {
    const s = await bank.sitzung({ drole, breite: B, hoehe: B === 360 ? 780 : B === 768 ? 1024 : 900, planspiel: false, dunkel: process.env.DUNKEL === "1" });
    const zahl = (liste) => { const m = {}; for (const [, p] of liste) { const n = p.replace("/rest/v1/", ""); m[n] = (m[n] || 0) + 1; } return Object.entries(m).filter(([, n]) => n > 1).sort((a, b) => b[1] - a[1]).slice(0, 12); };
    const start = s.page.url().replace(bank.APP, "");
    const smart = () => ({ gedaechtnis: s.rufe.filter(([, p]) => /josan_gedaechtnis_lesen/.test(p)).length, eins: s.rufe.filter(([, p]) => /josan_konto_lesen/.test(p)).length, konto: s.rufe.filter(([, p]) => /smart_konto_lesen/.test(p)).length, schreiben: s.rufe.filter(([, p]) => /smart_konto_schreiben|josan_gedaechtnis_schreiben/.test(p)).length });
    bericht.push({ drole, breite: B, start, app_ms: s.zeiten.app, nachOeffnen: smart(), doppelt: zahl(s.rufe) });
    for (const v of ansichten.split(",")) {
      const vor = s.rufe.length;
      if (drole !== "mitarbeiter") await s.geh("/" + v);
      await s.ruhig(15000, 900);
      if (process.env.DUNKEL === "1") await s.page.evaluate(() => { document.documentElement.dataset.theme = "dark"; });   // l'app règle le sombre par cet attribut
      const m = await s.page.evaluate(() => {
        const box = (sel) => { const e = document.querySelector(sel); if (!e) return null; const r = e.getBoundingClientRect(); return { oben: Math.round(r.top + scrollY), hoch: Math.round(r.height), text: e.innerText.replace(/\s+/g, " ").slice(0, 700) }; };
        return { ort: location.pathname, band: box('[data-anker="josan-band"]'), liste: box('[data-anker="lage.liegt"]'), lage: box('[data-anker="lage.neu"],[data-anker="lage.schirm"]'), knopf: box('[data-anker="josan-knopf"]'), mess: box('[data-anker="lage.messung"]'), seite: document.documentElement.scrollHeight, quer: document.documentElement.scrollWidth - innerWidth };
      });
      await s.bild(path.join(aus, `${drole}-${v}-${B}.jpg`));
      await s.bild(path.join(aus, `${drole}-${v}-${B}-ganz.jpg`), { fullPage: true });
      bericht.push({ drole, vue: v, ...m, rufe: s.rufe.length - vor, smart: smart(), konsole: s.konsole.splice(0).slice(0, 5), http4: s.http4.splice(0).slice(0, 5) });
    }
    await s.zu();
  } catch (e) { bericht.push({ drole, fehler: String(e).slice(0, 300) }); }
}
fs.writeFileSync(path.join(aus, `mass-${B}.json`), JSON.stringify(bericht, null, 1));
console.log(JSON.stringify(bericht, null, 1));
await bank.zu();
