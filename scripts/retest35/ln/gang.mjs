// Ein Gang: Rolle, Breite, dann Klicks auf sichtbaren Text ("t:..."), Selektor ("s:...") oder Pause ("w:ms"), Screenshot ("p:name"), Text ("x").
import { oeffnen, shot, text, warte } from "./lib.mjs";
const [rolle, breite, ...schritte] = process.argv.slice(2);
const { browser, page } = await oeffnen(rolle, { breite: Number(breite) });
for (const s of schritte) {
  const [art, ...r] = s.split(":"); const arg = r.join(":");
  try {
    if (art === "t") { await page.getByText(arg, { exact: false }).filter({ visible: true }).first().click({ timeout: 8000 }); await warte(1500); }
    else if (art === "s") { await page.locator(arg).filter({ visible: true }).first().click({ timeout: 8000 }); await warte(1500); }
    else if (art === "w") await warte(Number(arg));
    else if (art === "p") console.log("SHOT", await shot(page, arg));
    else if (art === "x") console.log("TEXT", (await text(page)).replace(/\n+/g, " ⏎ ").slice(Number(arg || 0), Number(arg || 0) + 3000));
    else if (art === "h") console.log("HTML", (await page.locator(arg).first().evaluate((e) => e.outerHTML)).slice(0, 3000));
  } catch (e) { console.log("FEHLER", s, String(e.message).split("\n")[0]); }
}
await browser.close();
