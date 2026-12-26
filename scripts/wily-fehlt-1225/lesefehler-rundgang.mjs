// K7 · 26.12.2026 — ALLE LESUNGEN DER FACHDATEN FALLEN : was behauptet jeder Schirm ? Vergleich mit derselben Runde ohne Störung.
//   BANK_TMP=<d> node scripts/wily-fehlt-1225/lesefehler-rundgang.mjs --karte <CLES.tsv> --dist <d> --drole qm [--an <Schlüssel,…>] [--gesund] [--fenster 2] --aus <Datei.json>
//   Mitarbeiter am Telefon : --drole mitarbeiter --person <Name> --breite 390 --ziele tab:Plan,tab:Team (die Leiste unten).
//   Der Plan und die Stammdaten bleiben lesbar (sonst sagt die App es schon überall) ; jede andere `state:`-Zeile antwortet 503.
import fs from "node:fs"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, gesund = process.argv.includes("--gesund");
const FACH = /state:(?!notif|eventlog|conf|conf2|sentinelle|push|akteur|hinweise)[a-z]/;
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), an: (arg("an") || "").split(",").filter(Boolean) });
const stoerung = gesund ? null : (pfad, m, text) => /\/rest\/v1\//.test(pfad) && FACH.test(text);
const alle = arg("ziele") ? arg("ziele").split(",") : fs.readFileSync(new URL("./ziele.txt", import.meta.url), "utf8").split("\n").filter(Boolean), aus = {}, F = Number(arg("fenster", "2"));
await Promise.all(Array.from({ length: F }, async (_, i) => {
  const ziele = alle.filter((__, k) => k % F === i); if (!ziele.length) return;
  let s = null; for (const z of ziele) try {
    s ||= await bank.sitzung({ drole: arg("drole", "qm"), person: arg("person", null), breite: Number(arg("breite", "1440")), planspiel: false, stoerung }); const p = s.page;
    const vor = s.konsole.length; if (z.startsWith("tab:")) await p.locator("nav button, nav a").filter({ visible: true, hasText: new RegExp("^\\W*" + z.slice(4), "i") }).last().click({ timeout: 8000 }); else await s.geh("/" + z); await s.ruhig(6000, 900); await p.waitForTimeout(gesund ? 300 : 3600); await s.ruhig(4000, 700);
    const t = await p.evaluate(() => (document.querySelector("main") || document.body).innerText).catch(() => ""), ort = await p.evaluate(() => location.pathname).catch(() => "?");
    const l = t.split("\n").map((x) => x.trim()).filter(Boolean);
    aus[z] = { ort, zeichen: t.length, leer: [...new Set(l.filter((x) => /(^|[\s·(])(noch )?keine?[nmrs]?\b|^nichts\b|noch nichts|\b0 (offen|von)|alles (erledigt|da|gelesen|in ordnung)/i.test(x) && x.length < 220))], gesagt: l.filter((x) => /nicht geladen|nicht gelesen|nicht gemessen|konnte(n)? (gerade )?nicht/i.test(x)).length, laedt: l.filter((x) => /wird geladen|lädt/i.test(x)).length, pageerror: s.konsole.slice(vor).filter((x) => x.startsWith("pageerror")), text: l.join("\n").slice(0, 6000) };
  } catch (e) { aus[z] = { panne: String(e.message || e).slice(0, 120) }; await s?.zu().catch(() => {}); s = null; }
}));
fs.writeFileSync(arg("aus"), JSON.stringify(aus, null, 1)); console.log(arg("drole"), Object.keys(aus).length, "Schirme"); process.exit(0);
