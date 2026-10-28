import { oeffnen, text, SHOTS } from "./lib.mjs";
const [rolle, geraet, ziel] = process.argv.slice(2);
const s = await oeffnen(rolle, geraet);
console.log("offen", s.offen, "err", s.err);
if (s.offen) {
  if (ziel) { const l = s.page.getByText(ziel, { exact: false }).first(); await l.click().catch((e) => console.log("klick", e.message.slice(0, 80))); await s.page.waitForTimeout(3000); }
  console.log(await text(s.page, 2500));
  await s.page.screenshot({ path: `${SHOTS}/erkunden-${rolle}-${geraet}.png` });
}
console.log("pageerror", s.fehler.length, "schreib", JSON.stringify(s.schreib.map((x) => [x.m, x.pfad, x.status])));
await s.browser.close();
