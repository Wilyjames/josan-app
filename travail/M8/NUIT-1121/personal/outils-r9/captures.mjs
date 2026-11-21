import fs from "node:fs";
export default async function ({ lauf, warten, OUT }) {
  const etat = process.env.R9_ETAT;   // aus | an | basis-an …
  const bilan = [];
  for (const [breite, hoehe] of [[1280, 800], [390, 844]]) for (const dunkel of [false, true]) {
    const { page, ctx, zaehl, fehler } = await lauf({ breite, hoehe, dunkel, faellt: process.env.R9_FAELLT !== "0" });
    const oeffnen = async () => {
      if (breite < 500) { const burger = await page.$("[data-anker='menue-oeffnen'], .burger, button[aria-label*='Menü']"); if (burger) await burger.click().catch(() => {}); await warten(300); }
      await page.evaluate(() => { const b = [...document.querySelectorAll(".side button")].find((x) => x.innerText.trim().split("\n")[0] === "Personal"); if (!b) throw new Error("Menü Personal fehlt"); b.click(); });
    };
    const t0 = Date.now(); await oeffnen();
    await page.waitForFunction(() => /WER IST NICHT PLANBAR/i.test(document.body.innerText), null, { timeout: 90000 }).catch(() => {});
    const bisRendu = Date.now() - t0; await warten(1500);
    const lire = () => page.evaluate(() => {
      const t = (document.querySelector(".main, main") || document.body).innerText;
      const m = /WER IST NICHT PLANBAR \((\d+)\)/i.exec(t);
      const el = [...document.querySelectorAll("*")].find((e) => e.children.length === 0 && /WER IST NICHT PLANBAR/i.test(e.textContent || ""));
      if (el) el.scrollIntoView({ block: "start" });
      const de = document.documentElement;
      return { nichtPlanbar: m ? +m[1] : null, pruefung: (t.match(/Prüfung nicht möglich/g) || []).length, alleplanbar: /Alle Mitarbeiter sind planbar/.test(t),
        band: (document.body.innerText.match(/Quelle fehlt[^\n]*/) || [""])[0].slice(0, 80), hscroll: de.scrollWidth - de.clientWidth,
        ersteZeile: (t.split(/WER IST NICHT PLANBAR[^\n]*\n/i)[1] || "").split("\n").filter(Boolean).slice(0, 3).join(" | ").slice(0, 240),
        dunkel: getComputedStyle(document.body).colorScheme || "" };
    });
    const eins = await lire(); await warten(400);
    const nom = `${etat}-${breite}-${dunkel ? "dunkel" : "hell"}.png`;
    await page.evaluate(() => { document.querySelectorAll(".toast, [class*=benachrichtigung-pop]").forEach((e) => { e.style.visibility = "hidden"; }); });
    await page.screenshot({ path: `${OUT}/${nom}`, clip: breite > 500 ? { x: 290, y: 0, width: 990, height: 560 } : { x: 0, y: 0, width: breite, height: 700 } });
    const req1 = { ...zaehl };
    // le geste fait 2 fois : rouvrir l'écran ne double rien
    await page.evaluate(() => { const b = [...document.querySelectorAll(".side button")].find((x) => x.innerText.trim().split("\n")[0] === "Cockpit" || x.innerText.trim().split("\n")[0] === "Koordination"); if (b) b.click(); });
    await warten(1500); await oeffnen(); await page.waitForFunction(() => /WER IST NICHT PLANBAR/i.test(document.body.innerText), null, { timeout: 90000 }).catch(() => {}); await warten(1500);
    const zwei = await lire();
    // cibles : boutons visibles de l'écran < 48 px (390 seulement)
    const klein = breite < 500 ? await page.evaluate(() => [...document.querySelectorAll(".main button, main button")].filter((b) => b.offsetParent && b.getBoundingClientRect().height < 44).length) : null;
    bilan.push({ etat, breite, dunkel, bisRendu, eins, zwei, requetes: req1, requetesApres2: { ...zaehl }, klein, fehler: fehler.slice(0, 3), ko: Math.round(fs.statSync(`${OUT}/${nom}`).size / 1024) });
    await ctx.close();
  }
  for (const b of bilan) console.log(JSON.stringify(b));
}
