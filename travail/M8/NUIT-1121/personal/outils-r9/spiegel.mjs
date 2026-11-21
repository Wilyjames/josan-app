import fs from "node:fs";
export default async function ({ lauf, warten, OUT }) {
  const fall = process.env.R9_FALL;   // ohne-spiegel | mit-spiegel
  const bilan = [];
  const personal = (page) => page.evaluate(() => { const b = [...document.querySelectorAll(".side button")].find((x) => x.innerText.trim().split("\n")[0] === "Personal"); if (!b) throw new Error("Menü Personal fehlt"); b.click(); });
  const da = (page) => page.waitForFunction(() => /WER IST NICHT PLANBAR/i.test(document.body.innerText), null, { timeout: 90000 }).catch(() => {});
  for (const [breite, hoehe] of [[1280, 800], [390, 844]]) for (const dunkel of [false, true]) {
    const schalter = { faellt: fall === "ohne-spiegel" };
    const { page, ctx, zaehl, fehler } = await lauf({ breite, hoehe, dunkel, faellt: false, haken: async ({ url, methode, koerper }) => (schalter.faellt && methode !== "OPTIONS" && (decodeURIComponent(url) + koerper).includes("state:verwaltung") ? { status: 503, body: JSON.stringify({ message: "bank: Lesung gefallen" }) } : null) });
    if (fall === "mit-spiegel") {   // lecture saine d'abord (le miroir se remplit), puis la lecture tombe et la page est rechargée
      await personal(page); await da(page); await warten(1500);
      schalter.faellt = true; await page.reload({ waitUntil: "domcontentloaded" });
      await page.waitForSelector(".side button", { timeout: 120000, state: "attached" }); await warten(2500);
    }
    const t0 = Date.now(); await personal(page); await da(page); const bisRendu = Date.now() - t0; await warten(1500);
    const lage = await page.evaluate(() => { const t = (document.querySelector(".main, main") || document.body).innerText; const m = /WER IST NICHT PLANBAR \((\d+)\)/i.exec(t);
      const el = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && /WER IST NICHT PLANBAR/i.test(e.textContent || "")); if (el) el.scrollIntoView({ block: "start" });
      return { nichtPlanbar: m ? +m[1] : null, pruefung: (t.match(/Prüfung nicht möglich/g) || []).length, alleplanbar: /Alle Mitarbeiter sind planbar/.test(t), band: (document.body.innerText.match(/Quelle fehlt[^\n]*\n[^\n]*/) || [""])[0].replace(/\n/g, " — ").slice(0, 140), hscroll: document.documentElement.scrollWidth - document.documentElement.clientWidth }; });
    await warten(400);
    const nom = `an-${fall}-${breite}-${dunkel ? "dunkel" : "hell"}.png`;
    await page.evaluate(() => { document.querySelectorAll(".toast").forEach((e) => { e.style.visibility = "hidden"; }); });
    await page.screenshot({ path: `${OUT}/${nom}`, clip: breite > 500 ? { x: 290, y: 0, width: 990, height: 560 } : { x: 0, y: 0, width: breite, height: 700 } });
    bilan.push({ fall, breite, dunkel, bisRendu, ...lage, req: { ...zaehl }, fehler: fehler.slice(0, 2), ko: Math.round(fs.statSync(`${OUT}/${nom}`).size / 1024) });
    await ctx.close();
  }
  for (const b of bilan) console.log(JSON.stringify(b));
}
