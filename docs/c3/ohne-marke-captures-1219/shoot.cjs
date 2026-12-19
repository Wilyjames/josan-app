const { chromium } = require("playwright"); const fs = require("fs");
const S = "/tmp/claude-0/s/234315816437/scratchpad/shots";
const VERBOTEN = [["Betrag", /\d+(?:[.,]\d{1,2})?\s?(?:€|EUR\b)/], ["Motiv", /\b(Krank|krankgeschrieben|Urlaub|Elternzeit|Sonderurlaub|Kur)\b/], ["UUID", /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i], ["Kennung", /v2·[0-9a-f]{4}/], ["paie", /lohn/i], ["Ort", /\b(Bf|Hbf|Gbf|Rbf|Musterweg)\b|\b\d{5}\b/], ["IdTech", /\b[a-z]{2,4}-[0-9a-f]{10,}\b/], ["Name", /Person |Enno|Sandmark|Tannreich|Brachfeld/], ["Planspiel", /Planspiel/]];
(async () => {
  const b = await chromium.launch(); const bericht = [];
  for (const z of ["AUS", "AN"]) for (const w of [390, 1280]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1, locale: "de-DE", timezoneId: "Europe/Berlin" });
    await ctx.route(/^https?:\/\//, (r) => r.abort());
    const p = await ctx.newPage(); await p.goto("file://" + S + "/seite-" + z + ".html");
    const text = await p.evaluate(() => document.body.innerText);
    const treffer = VERBOTEN.filter(([, re]) => re.test(text)).map(([n]) => n);
    if (z === "AN" && /neu · V2/.test(text)) treffer.push("marke-in-AN");
    const name = `ohne-marke-${z}-${w}.jpg`;
    const info = await p.evaluate(() => ({ karten: document.querySelectorAll(".v2e-karte.v2e-neu").length, marken: document.querySelectorAll("[data-v2-neu]").length, kontur: [...document.querySelectorAll(".v2e-karte.v2e-neu")].map((e) => getComputedStyle(e).outlineStyle + "/" + getComputedStyle(e).borderTopStyle).join(",") }));
    if (treffer.length) { bericht.push(`${name} : REFUSÉE (${treffer.join(",")})`); await ctx.close(); continue; }
    await p.screenshot({ path: S + "/" + name, type: "jpeg", quality: 70, fullPage: true });
    bericht.push(`${name} : ok · cartes « neu » ${info.karten} · marques ${info.marken} · contour/bord ${info.kontur}`);
    await ctx.close();
  }
  await b.close(); console.log(bericht.join("\n")); fs.writeFileSync(S + "/bericht.txt", bericht.join("\n") + "\n");
})();
