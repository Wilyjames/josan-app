// FONCTIONS-1 · 25.12.2026 — wer ein Fahrzeug, ein Bett, eine Fahrt zuteilen darf (planung:nur_einsatzleitung_1225), in der montierten App, erfundene Welt :
// jeder Knopf von « Der Zwilling löst » je Profil, vorher (Schalter aus) und nachher ; ein Druck auf « Aufgabe an die Einsatzleitung », und die Aufgabe steht bei ihr mit dem Vorschlag.
//  KARTE=<cles.tsv> DIST=<dist> [BREITE=390] node scripts/alle-tueren-1225/zuteilen.mjs <dossier>
import fs from "node:fs"; import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs"; import { weltFaelle } from "../planspiel-abnahme-1222/welt-faelle.mjs";
const [aus = "zuteilen"] = process.argv.slice(2), B = Number(process.env.BREITE) || 1440, K = "planung:nur_einsatzleitung_1225"; fs.mkdirSync(aus, { recursive: true }); let rot = 0;
const gut = (k, ok) => { if (!ok) rot += 1; console.log(ok ? "ok  " : "ROT ", k); }, eng = (t) => String(t || "").replace(/\s+/g, " ").trim();
const ZU = /zuteilen(?! und)|Fahrzeug (?:selbst )?(?:geben|wählen|zuteilen)|Freies Fahrzeug|Ersatz (?:geben|einsetzen)|Anderes Auto|Freies Bett|Unterkunft buchen|anderes Haus|Fahrt eintragen|Fahrer (?:wählen|nehmen)/u;
const ORTE = ["/assistent", "/lage", "/mein_zwilling", "/fzzuord", "/fzliste", "/unterkunft", "/fahrgemeinschaft"], AN = ["zwilling:loest_alles_1224", "zwilling:dossier_1225", "josan:wily_plattform_1224"];
const lies = (p) => p.evaluate(() => [...document.querySelectorAll('[data-anker="loesen"], .loes')].filter((e) => e.offsetWidth).map((e) => ({ u: e.dataset.ursache || "", text: e.innerText.replace(/\s+/g, " ").trim(), knoepfe: [...e.querySelectorAll("[data-loesung]")].map((b) => b.innerText.replace(/\s+/g, " ").trim()) })));
for (const an of [false, true]) {
  const bank = await bankStarten({ karte: process.env.KARTE, dist: process.env.DIST, bauen: false, ohne: ["autopilot:geld_1214", ...(an ? [] : [K])], an: [...AN, ...(an ? [K] : [])], welt: weltFaelle() });
  try {
    for (const drole of ["fuhrpark", "unterkunft", "chefin", "einsatzleiter"]) {
      const s = await bank.sitzung({ drole, breite: B, planspiel: false, skala: 2 }), p = s.page, alle = []; let bild = false;
      for (const w of ORTE) {
        await s.geh(w).catch(() => {}); await s.ruhig(12000, 1500); if (w === "/assistent") { await p.evaluate(() => { const b = document.querySelector('[data-anker="assistent.reiter-smart"]'); if (b) b.click(); }); await s.ruhig(12000, 3000); }
        const l = await lies(p); alle.push(...l.map((x) => ({ ...x, w })));
        const e = p.locator('[data-anker="loesen"][data-ursache="fahrzeug"], [data-anker="loesen"][data-ursache="bett"], [data-anker="loesen"][data-ursache="haus"]').first();
        if (!bild && await e.isVisible().catch(() => false)) { await e.scrollIntoViewIfNeeded().catch(() => {}); await p.waitForTimeout(500); await s.bild(path.join(aus, `${B}-${an ? "nachher" : "vorher"}-${drole}.png`)); bild = true; }
      }
      const zu = alle.filter((x) => x.knoepfe.some((k) => ZU.test(k))); console.log(`== ${an ? "an" : "aus"} · ${drole} · ${alle.length} Fenster, ${zu.length} mit Zuteilen`); for (const x of alle.filter((y) => /fahrzeug|bett|haus|fahrt/.test(y.u)).slice(0, 6)) console.log(`     ${x.w} [${x.u}] ${x.knoepfe.join(" | ")} :: ${eng(x.text).slice(0, 200)}`);
      if (an && drole !== "einsatzleiter") gut(`${drole} : kein Knopf teilt etwas zu`, !zu.length);
      if (s.konsole.length) console.log("     Konsole:", s.konsole.slice(0, 3).join(" | ").slice(0, 300));
    }
  } finally { await bank.zu().catch(() => {}); }
}
console.log(rot ? `ROT : ${rot}` : "GRÜN"); process.exit(rot ? 1 : 0);
