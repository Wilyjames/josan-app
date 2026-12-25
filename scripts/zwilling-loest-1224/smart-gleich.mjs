// LOTS-VILLE (25.12.2026) — Dieselbe Liste im Reiter Smart und in der Stadt, für jedes Profil : Titel, Fälle, Reihenfolge, Knopf. Erfundene Welt.
//   BANK_TMP=<dossier> node scripts/zwilling-loest-1224/smart-gleich.mjs --karte <CLES.tsv> --dist <d> [--bilder d] [--drole a,b]     rc 0 = tout vert.
import fs from "node:fs"; import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), { stadtFinden } = await import("../planspiel-direkt-abnahme-1223/stadt.mjs"), { weltFaelle } = await import("../planspiel-abnahme-1222/welt-faelle.mjs");
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false, welt: weltFaelle({}), an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", "zwilling:loest_alles_1224", "josan:wily_plattform_1224", "zwilling:dossier_1225"] });
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${String(d).replace(/\s+/g, " ").slice(0, 500)}` : ""}`); if (!w) rot++; }, warte = (ms) => new Promise((r) => setTimeout(r, ms));
for (const drole of arg("drole", "chefin,projektmanager,einsatzleiter,verwaltung,lohn,fuhrpark,unterkunft,material,lnb,mitarbeiter").split(",")) {
  const s = await bank.sitzung({ drole, breite: 1440, planspiel: false }), p = s.page, bild = async (n) => { if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.screenshot({ path: path.join(arg("bilder"), `gleich-${drole}-${n}.png`) }); } };
  try {
    await s.geh("/assistent"); await s.ruhig(12000, 2500); await p.evaluate(() => { const b = document.querySelector('[data-anker="assistent.reiter-smart"]'); if (b) b.click(); }); await s.ruhig(15000, 2500); await warte(4000);
    const A = await p.evaluate(() => { const e = document.querySelector('[data-anker="wily.smart"]'); return e ? e.innerText.replace(/\s+/g, " ") : ""; }); await bild("app");
    await s.geh("/mein_zwilling"); const K = ':is([data-anker="zentrale.zwilling.mein_zwilling.stadt"], [data-geste="planspiel-reiter-planspiel"]):visible'; if (!(await p.waitForSelector(K, { timeout: 30000 }).catch(() => null))) { console.log(`--   ${drole} hat keine Stadt`); continue; } await s.ruhig(8000); await p.click(K);
    let f = await stadtFinden(p, 240000), z = null; for (let i = 0; i < 60; i++) { try { f = await stadtFinden(p, 20000); z = await f.evaluate(() => ({ s: S.smart && { stand: S.smart.stand, titel: S.smart.titel, neben: S.smart.neben, dann: S.smart.dann, noch: S.smart.noch, f: S.smart.faelle.map((x) => [x.titel, x.ort]) }, t: (document.querySelector("#tafelR>.smart") || {}).innerText, k: document.querySelectorAll("#tafelR>.smart .loes-ja").length, h: S.smart && S.smart.faelle.map((x) => (x.dossier ? x.dossier.dinge : []).map((d) => DOSSIER.nrVon(d.id))) })); if (z.s && z.s.stand !== "laedt" && z.t) break; } catch { /* der Rahmen lädt */ } await warte(1000); } await warte(1500); await bild("stadt");
    ok(`${drole} die Stadt zeigt die Liste`, !!(z && z.s && z.t), JSON.stringify(z)); if (!z || !z.s) continue;
    ok(`${drole} derselbe Titel wie Smart`, A.includes(z.s.titel), `${z.s.titel} ⟂ ${A.slice(0, 260)}`); const fehlt = z.s.f.slice(0, 1).filter((x) => !A.includes(x[0])); ok(`${drole} derselbe erste Fall`, !fehlt.length, fehlt.join()); if (z.s.f.length) ok(`${drole} Knöpfe da`, z.k > 0, `${z.k}`);
  } catch (e) { ok(`${drole} läuft durch`, false, e.message); } finally { await s.zu?.(); }
}
await bank.zu?.(); console.log(rot ? "ROT: " + rot : "GRÜN"); process.exit(rot ? 1 : 0);
