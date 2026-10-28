// RETEST 3.5.4 ln · nur lesen: Oktober-Wochen zurückblättern, VT2609-Boxen mit LN und ihre Knöpfe.
import { oeffnen, geh } from "./gemeinsam.mjs";
const rolle = process.argv[2] || "master"; const n = +(process.argv[3] || 5);
const { browser, page } = await oeffnen(rolle);
await geh(page, "Leistungsnachweise"); await page.waitForTimeout(4000);
const lese = () => page.evaluate(() => {
  const m = document.querySelector("main.main") || document.body;
  const kw = (document.body.innerText.match(/KW \d+ · [\d.\-]+/) || [""])[0];
  const karten = [...m.querySelectorAll(".ln-card")].filter((c) => /VT2609/.test(c.innerText) && /zuordnen|aufheben|zurücknehmen|akzeptieren/i.test(c.innerText)).map((c) => ({
    t: c.innerText.split("\n").slice(0, 3).join(" | ").slice(0, 160),
    k: [...c.querySelectorAll("button")].map((b) => b.innerText.trim()).filter((x) => x.length < 45) }));
  const hinweis = m.innerText.split("\n").filter((z) => /geschlossen|abgeschlossen|Lohnwirkung/i.test(z)).slice(0, 5);
  return { kw, karten, hinweis };
});
for (let i = 0; i <= n; i++) {
  console.log(JSON.stringify(await lese()));
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.innerText.trim() === "‹"); b && b.click(); });
  await page.waitForTimeout(3500);
}
await browser.close();
