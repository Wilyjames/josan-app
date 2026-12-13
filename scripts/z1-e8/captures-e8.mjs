// Z1 · E8 (13.12.2026) — captures : Regler, Übersicht, section « Erweitert » (zwilling:eine_seite_rueckbau_1213) et Netz-Cockpit.
// Banc local scripts/zero-pr-1111/gf-l-lib.mjs (build de prod, PGlite, double PostgREST ; toute requête étrangère coupée).
// Clés : les 1007 clés de prod (fichier passé en --keys, séparées par des virgules) ; AN = + zwilling:regler_eine_seite_1213
// + zwilling:eine_seite_rueckbau_1213 ; AUS = les clés de prod seules. 390, 1440, 2560×1080. Profil chefin. DONNÉES INVENTÉES.
// Usage : node scripts/z1-e8/captures-e8.mjs --keys <fichier> --out <dossier> [--dist <build>]
import fs from "node:fs";
import path from "node:path";
import { banc, arg, warten } from "../zero-pr-1111/gf-l-lib.mjs";

const VERBOTEN = ["notifications:kv", "verlauf:kv", "tagesbericht:datenschutz", "tagesbericht:aufbewahrung_loeschen", "netz:testmodus_1201", "netz:qe_saisie_1202",
  "planung:arbzg_streng", "planung:woche_archivieren", "plan:treffpunkt_nur_uk_kraft", "josan.arbzg_tor", "ui:responsive_gesamt", "gf:profil_v2", "auth:ma_sitzung_id",
  "zeit:zf_mineurs", "rechte:gesundheit_lesen_katalog_1122", "kvs:lohnsaetze"];
const OUT = path.resolve(arg("out", "docs/z1-rapports/captures-e8-1213"));
const PROD = fs.readFileSync(arg("keys"), "utf8").split(/[,\n]/).map((s) => s.trim()).filter(Boolean);
if (PROD.some((k) => VERBOTEN.includes(k))) throw new Error("clé interdite dans la liste");
const NEU = ["zwilling:regler_eine_seite_1213", "zwilling:eine_seite_rueckbau_1213"];
fs.mkdirSync(OUT, { recursive: true });

const bericht = [];
for (const modus of ["aus", "an"]) {
  const keys = modus === "an" ? [...new Set([...PROD, ...NEU])] : PROD;
  const karte = Object.fromEntries(keys.map((k) => [k, "an"]));
  const B = await banc({ vorDemStart: async (db) => {
    await db.query("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify(karte)]);
  } });
  for (const [w, h] of [[390, 844], [1440, 1080], [2560, 1080]]) {
    const s = await B.sitzung("chefin", { viewport: { width: w, height: h }, mobil: w < 600 });
    const fehler = [];
    s.page.on("pageerror", (e) => fehler.push(String(e).slice(0, 200)));
    // ① Regler › Übersicht (› Erweitert ouvert)
    const regler = await s.oeffnen("zwilling_regler");
    await s.ruhe(30000);
    await s.page.evaluate(() => { const t = document.querySelector('.zrg-tab[data-tab="uebersicht"]'); if (t) t.click(); });
    await s.ruhe(20000);
    const erw = await s.page.$('[data-anker="zwilling.regler.erweitert"]');
    if (erw) {
      await s.page.evaluate(() => { const b = document.querySelector('[data-geste="erweitert-umschalten"]'); if (b) b.click(); });
      await s.ruhe(30000);
      await s.page.evaluate(() => { const b = document.querySelector('[data-anker="tagesbericht.netz.steuerung"] .tb-ablauf-aktion button'); if (b) b.click(); });
      await s.ruhe(20000);
    }
    const mReg = await s.page.evaluate(() => ({ sw: document.documentElement.scrollWidth, iw: innerWidth,
      erweitert: !!document.querySelector('[data-anker="zwilling.regler.erweitert"]'),
      karten: ["tagesbericht.netz.steuerung", "tagesbericht.netz.verbindungen"].filter((a) => document.querySelector(`[data-anker="${a}"]`)).concat(
        ["pause_fragt", "funktion-regler", "signal-kanal"].filter((a) => document.querySelector(`[data-cockpit="${a}"]`))) }));
    const fReg = `${OUT}/regler-uebersicht-${modus}-${w}.png`;
    if (erw) { const el = await s.page.$('[data-anker="zwilling.regler.eine-seite"]'); if (el) await el.scrollIntoViewIfNeeded(); }
    await s.page.screenshot({ path: fReg, fullPage: true });
    let fErw = null;
    if (erw) { fErw = `${OUT}/regler-erweitert-${modus}-${w}.png`; await (await s.page.$('[data-anker="zwilling.regler.erweitert"]')).screenshot({ path: fErw }); }
    // ② Netz-Cockpit (Tagesberichte Team › Abläufe)
    await s.oeffnen("tagesberichte_team");
    await s.ruhe(30000);
    const ablauf = await s.page.evaluate(() => { const b = [...document.querySelectorAll("button, [role=tab], a, [data-reiter], [data-bereich]")].find((x) => (x.innerText || x.textContent || "").replace(/\s+/g, " ").trim() === "Abläufe"); if (b) b.click(); return !!b; });
    await s.ruhe(30000);
    await s.page.evaluate(() => { const b = document.querySelector('[data-cockpit-geste="experten"]'); if (b) b.click(); });   // l'Expertenansicht : Steuerung et Verbindungen y étaient
    await s.ruhe(30000);
    const mCock = await s.page.evaluate(() => { const t = document.body.innerText; return { sw: document.documentElement.scrollWidth, iw: innerWidth,
      cockpit: !!document.querySelector('[data-cockpit="steuerung"]'), hinweis: !!document.querySelector("[data-cockpit-erweitert]"), hinweis_experten: !!document.querySelector("[data-netz-erweitert]"),
      karten: ["Kanal und Ruhezeiten", "Funktion einstellen", "Automatik pausieren", "Steuerung des Netzes", "Verbindungen (Stufe)"].filter((x) => t.includes(x)) }; });
    const fCock = `${OUT}/cockpit-${modus}-${w}.png`;
    await s.page.screenshot({ path: fCock, fullPage: true });
    bericht.push({ modus, breite: w, regler_menue: regler, ablauf_reiter: ablauf, regler: mReg, cockpit: mCock, fremd: s.fremd.length, fehler, dateien: [fReg, fErw, fCock].filter(Boolean).map((f) => path.basename(f)) });
    await s.ctx.close();
    await warten(200);
  }
  await B.zu();
}
fs.writeFileSync(`${OUT}/bericht.json`, JSON.stringify(bericht, null, 1));
console.log(JSON.stringify(bericht, null, 1));
