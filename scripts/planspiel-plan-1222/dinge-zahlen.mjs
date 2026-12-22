// PLAN 1222 · DINGE — chaque nombre des panneaux « Dinge » contre l'état commun (app.stunde) et la liste de la ville, app montée, base INVENTÉE.
//  node scripts/planspiel-plan-1222/dinge-zahlen.mjs <CLES-PROD….tsv> <dossier de sortie> [--skala 2]   → sortie 1 au premier écart
import fs from "node:fs"; import path from "node:path"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const [karte, aus] = process.argv.slice(2), arg = (n) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : undefined; }; fs.mkdirSync(aus, { recursive: true });
const bank = await bankStarten({ karte: path.resolve(karte), an: ["planspiel:plan_konzept_1222"], dist: arg("dist") }), erg = [], falsch = [];
const zahlen = (t) => { const m = /(\d+) (?:Einsätzen?|Einsatz|Schichten) · ([\d.,]+) Std/.exec(t || ""); return m ? [Number(m[1]), Number(m[2].replace(/\./g, "").replace(",", "."))] : null; }, h = (t, wort) => { const m = new RegExp(`\\(([\\d.,]+) Std\\.\\) ${wort}`).exec(t); return m ? Number(m[1].replace(/\./g, "").replace(",", ".")) : 0; };
for (const breite of [390, 1440]) {
  const s = await bank.sitzung({ drole: "chefin", breite, skala: Number(arg("skala") || 1) }), p = s.page, was = { breite }, P = "[data-p22-dinge]", soll = (n, a, b) => { was[n] = [a, b]; if (JSON.stringify(a) !== JSON.stringify(b)) falsch.push(`${breite} ${n}: ${JSON.stringify(a)} ≠ ${JSON.stringify(b)}`); };
  const text = (sel) => p.locator(sel).first().innerText().then((t) => t.replace(/\s+/g, " ")), bild = (n) => s.bild(path.join(aus, `dinge-zahlen-${n}-${breite}.png`));
  try {
    if (s.griff) throw new Error(s.griff);
    await p.waitForFunction(() => window.PL && window.PL.p22Dinge, null, { timeout: 90000 }); await p.evaluate(() => window.PL_SEITE.frage("baustellen", true)); await p.waitForSelector(`${P} .pdg-arten`, { timeout: 90000 }); await p.waitForTimeout(1500);
    const kopf = await text(`${P} .pdg-kopf`), liste = await p.evaluate(() => [...document.querySelectorAll(".pl-satz")].map((e) => e.innerText).find((t) => /Baustellen? mit Schichten/.test(t))); was.kopf = kopf; was.liste = liste; soll("Woche: oben = Liste", zahlen(kopf), zahlen(liste)); await bild("woche");
    const st = await p.evaluate(() => { const S = window.PL_APP.stunde; return { text: S.fenster.text, g: S.glieder.map((g) => [g.nr, g.verlustStunden, g.offenStunden]), zahl: S.schichten.filter((x) => x.stufen[2] !== "nein").length, std: Math.round(S.schichten.filter((x) => x.stufen[2] !== "nein").reduce((n, x) => n + x.stunden, 0) * 10) / 10 }; });
    soll("Woche: oben = app.stunde", zahlen(kopf), [st.zahl, st.std]);
    for (const [nr, verl, offen] of st.g.filter((x) => x[0] >= 2 && x[0] <= 5)) {
      await p.evaluate((n) => window.PL_SEITE.oeffne(`g${n}`, "was"), nr); await p.waitForSelector('[data-p22-dinge="ort"] .psd-satz', { timeout: 90000 }); await p.waitForTimeout(700); const t = await text('[data-p22-dinge="ort"]'); was[`g${nr} Text`] = t.slice(0, 230);
      soll(`g${nr} gelesen`, !/nicht gelesen/.test(t), offen != null); if (offen != null) { soll(`g${nr} verloren`, h(t, nr === 3 ? "noch nicht bestätigt" : "verloren"), verl); soll(`g${nr} offen`, h(t, "offen"), offen); } if (nr === 3) { await p.locator('[data-p22-dinge="ort"]').scrollIntoViewIfNeeded(); await bild("gare"); }
    }
    for (const b of await p.evaluate(() => window.PL.bauHaeuser().filter((x) => x.art === "mit").map((x) => x.id))) {
      await p.evaluate((id) => window.PL_SEITE.oeffne(id, "was"), b); await p.waitForSelector('[data-p22-dinge="baustelle"] .pdg-kachel', { timeout: 90000 }); await p.waitForTimeout(400);
      const oben = await text('[data-p22-dinge="baustelle"]'), dl = await p.evaluate(() => { const e = document.querySelector('[data-p22-dinge="baustelle"]').parentElement.innerText.replace(/\s+/g, " "); const a = /Einsätze \(geplant\) (\d+) Einsätz?e?n?/.exec(e), c = /Stunden \(geplant\) ([\d.,]+)/.exec(e); return a && c ? [Number(a[1]), Number(c[1].replace(/\./g, "").replace(",", "."))] : e.slice(0, 200); }); soll(`Baustelle ${b}`, zahlen(oben), dl);
    }
    await bild("baustelle");
    const pr = await p.evaluate(() => [...window.PL.p22Dinge.graph().dinge.values()].find((d) => d.art === "projekt" && !d.roh.ohneProjekt).id); await p.evaluate((id) => { window.PL.p22Dinge.zustand.zoom = { stufe: "projekt", id }; window.PL_SEITE.frage(null); window.PL_SEITE.frage("baustellen", true); }, pr); await p.waitForSelector(`${P} .pdg-kette`, { timeout: 90000 }); await p.waitForTimeout(500); was.projekt = (await text(P)).slice(0, 900); await p.locator(`${P} .pdg-kette`).first().scrollIntoViewIfNeeded(); await bild("projekt");
  } catch (e) { falsch.push(`${breite} Abbruch: ${String(e).slice(0, 300)}`); await bild("abbruch").catch(() => {}); }
  erg.push(was);
}
for (const drole of ["fuhrpark", "einsatzleiter"]) {   // sans droit sur les projets : dit, jamais compté
  const s = await bank.sitzung({ drole, breite: 390 }), p = s.page;
  try {
    if (s.griff) throw new Error(s.griff);
    await p.waitForFunction(() => window.PL && window.PL.p22Dinge, null, { timeout: 90000 }); await p.evaluate(() => window.PL_SEITE.frage("baustellen", true)); await p.waitForSelector("[data-p22-dinge] .pdg-arten", { timeout: 90000 }); await p.waitForTimeout(1200);
    const t = (await p.locator("[data-p22-dinge] .pdg-arten li").first().innerText()).replace(/\s+/g, " "); erg.push({ drole, projekte: t }); if (!/nicht für dein Profil/.test(t)) falsch.push(`${drole}: ${t}`); await s.bild(path.join(aus, `dinge-zahlen-${drole}-390.png`));
  } catch (e) { falsch.push(`${drole} Abbruch: ${String(e).slice(0, 300)}`); }
}
await bank.zu(); console.log("ERGEBNIS", JSON.stringify(erg, null, 1)); console.log(falsch.length ? `FALSCH\n${falsch.join("\n")}` : "ALLE ZAHLEN GLEICH"); process.exit(falsch.length ? 1 : 0);
