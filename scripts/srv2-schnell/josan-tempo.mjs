// SRV2 (24.12.2026) — combien de secondes et de demandes pour la première question à Josan et les suivantes, par profil, dans l'app montée (base inventée, aucun réseau).
//   BANK_TMP=<d> node scripts/srv2-schnell/josan-tempo.mjs --karte <CLES.tsv> --fragen <dossier : n-<profil>.txt> [--profile chefin,…] [--breite 1440] [--cpu 1] [--weg 60] [--anzahl 5] [--ruhe 3000] [--dist d] [--an cles] [--kalt : la question part dès que le champ est là, app rechargée]
//  « erste » : la première vraie réponse ; « fertig » : le dernier changement de la réponse. « doppelt » : la même demande (adresse et corps) partie plus d'une fois pour cette question.
import fs from "node:fs"; import path from "node:path"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, warte = (ms) => new Promise((r) => setTimeout(r, ms)), liste = (n) => (arg(n, "") || "").split(",").filter(Boolean);
const WEG = Number(arg("weg", 60)), B = Number(arg("breite", 1440)), CPU = Number(arg("cpu", 1)), STILL = 2500, KALT = process.argv.includes("--kalt");
const VOR = /Ich schaue in den Zwilling|noch nicht gelesen\. Kommt|wird (gerade )?gelesen|werden (gerade |noch )?gelesen|^$/, KURZ = { einsatzleiter: "el", mitarbeiter: "ma" };
const bank = await bankStarten({ karte: arg("karte"), an: liste("an"), dist: arg("dist") });
const FELD = '[data-anker="assistent.feld"] textarea, [data-anker="assistent.feld"] input:not([type="checkbox"]):not([type="search"])';
for (const drole of arg("profile", "chefin").split(",")) {
  const ruf = []; try {
    const s = await bank.sitzung({ drole, breite: B, hoehe: B < 500 ? 780 : 900, planspiel: false, fremdRest: async ({ method, url, body }) => { ruf.push({ t: Date.now(), k: `${method} ${decodeURIComponent(url).replace(/^https?:\/\/[^/]+/, "")} ${body || ""}` }); await warte(WEG); return /\/notifications\?.*zurueck_grund/.test(decodeURIComponent(url)) ? { status: 200, body: "[]" } : null; } });
    const p = s.page; if (CPU > 1) await (await s.ctx.newCDPSession(p)).send("Emulation.setCPUThrottlingRate", { rate: CPU });
    if (KALT) { await bank.db.query("delete from public.planspiel_fassung"); await p.goto(bank.APP + "/", { waitUntil: "domcontentloaded" }); if (drole !== "mitarbeiter") { await p.waitForSelector("nav", { timeout: 60000 }); await p.evaluate(() => { history.pushState({ josanOrt: "/assistent" }, "", "/assistent"); dispatchEvent(new PopStateEvent("popstate", { state: { josanOrt: "/assistent" } })); }); } if (drole === "mitarbeiter") { await p.getByText("Heute", { exact: true }).first().click({ timeout: 60000 }); await p.locator('[data-anker="heute.josan"]').first().click({ timeout: 30000 }); } }
    else if (drole !== "mitarbeiter") await s.geh("/assistent"); else { await p.getByText("Heute", { exact: true }).first().click(); await s.ruhig(8000, 600); await p.locator('[data-anker="heute.josan"]').first().click(); }
    const feld = p.locator(FELD).first(); await feld.waitFor({ timeout: 30000 }); const auf = await p.evaluate(() => Math.round(performance.now())); if (KALT) console.log(`${drole.padEnd(13)} ${B} das Feld steht nach ${auf} ms`); if (KALT) await warte(Number(arg("ruhe", 0))); else { await s.ruhig(12000, 800); await warte(Number(arg("ruhe", 3000))); }
    await p.evaluate((sel) => { window.__sah = []; let alt = null; setInterval(() => { const n = document.querySelectorAll(".ja-antwort"), l = n[n.length - 1], t = l ? l.innerText.replace(/\s+/g, " ").trim() : ""; if (t !== alt) { alt = t; window.__sah.push([performance.now(), t]); } }, 30); }, FELD);
    const fragen = fs.readFileSync(path.join(arg("fragen"), `n-${KURZ[drole] || drole}.txt`), "utf8").split("\n").map((x) => x.trim()).filter(Boolean).slice(Number(arg("ab", 0)), Number(arg("ab", 0)) + Number(arg("anzahl", 5)));
    for (const [i, q] of fragen.entries()) {
      const n0 = ruf.length, t0 = await p.evaluate(() => { window.__sah.length = 0; return performance.now(); }), w0 = Date.now(), nichts = q.startsWith("~"); if (!nichts) { await feld.fill(q); await feld.press("Enter"); }   // « ~ » : niemand fragt, nur zählen, was ohnehin läuft
      let sah = [], j = 0; do { await warte(150); [sah, j] = await p.evaluate(() => [window.__sah, performance.now()]); } while (Date.now() - w0 < (nichts ? 4000 : 14000) && !(sah.length && !VOR.test(sah.at(-1)[1]) && j - sah.at(-1)[0] > STILL));
      const echt = sah.filter(([, x]) => !VOR.test(x)), r = ruf.slice(n0), je = {}; for (const x of r) je[x.k] = (je[x.k] || 0) + 1; const dop = Object.entries(je).filter(([, n]) => n > 1);
      console.log(`${drole.padEnd(13)} ${String(B).padStart(4)} ${i + 1} erste ${String(echt[0] ? Math.round(echt[0][0] - t0) : "—").padStart(5)} fertig ${String(echt.length ? Math.round(echt.at(-1)[0] - t0) : "—").padStart(5)} rufe ${String(r.length).padStart(3)} doppelt ${String(dop.reduce((a, [, n]) => a + n - 1, 0)).padStart(2)} · ${q}`);
      if (!nichts && !echt.length) console.log("         KEINE ANTWORT GESEHEN:", (await p.evaluate(() => { const l = [...document.querySelectorAll('[class*="ja-"]')].filter((e) => e.children.length < 12 && e.innerText).map((e) => e.className + ' = ' + e.innerText.replace(/\s+/g, ' ').slice(0, 140)); return l.slice(-14).join('\n           '); })));
      if (process.argv.includes("--worte")) for (const [t, x] of sah) console.log("        ", Math.round(t - t0), x.slice(0, 160));
      if (process.argv.includes("--rufe")) { for (const [k, n] of Object.entries(je).sort((a, b) => b[1] - a[1]).slice(0, 40)) console.log("        ", n + "x", k.slice(0, 190)); }
    }
    await s.zu();
  } catch (e) { console.log(`${drole} FEHLER ${String(e).slice(0, 300)}`); }
}
await bank.zu(); process.exit(0);
