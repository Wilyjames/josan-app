const { chromium } = require("playwright"); const fs = require("fs");
const S = "/tmp/claude-0/s/234315816437/scratchpad/shots";
const VERBOTEN = [["Betrag", /\d+(?:[.,]\d{1,2})?\s?(?:€|EUR\b)/], ["Motiv", /\b(Krank|krankgeschrieben|Urlaub|Elternzeit|Sonderurlaub|Kur)\b/], ["UUID", /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i], ["Kennung", /v2·[0-9a-f]{4}/], ["paie", /lohn/i], ["Ort", /\b(Bf|Hbf|Gbf|Rbf|Musterweg)\b|\b\d{5}\b/], ["IdTech", /\b[a-z]{2,4}-[0-9a-f]{10,}\b/], ["Name", /Person |Enno|Sandmark|Tannreich|Brachfeld/], ["Planspiel", /Planspiel/], ["Stadt", /\b(Frankfurt|Mainz|Wiesbaden|Darmstadt|Offenbach|Köln|Berlin|Hamburg|München)\b/]];
(async () => {
  const b = await chromium.launch(); const bericht = [];
  for (const ec of ["lage", "mz"]) for (const z of ["AUS", "AN"]) for (const w of [390, 1280]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, deviceScaleFactor: 1, locale: "de-DE", timezoneId: "Europe/Berlin" });
    await ctx.route(/^https?:\/\//, (r) => r.abort());
    const p = await ctx.newPage(); await p.goto("file://" + S + "/" + ec + "-" + z + ".html");
    const maske = await p.evaluate(() => { let n = 0; const re = /v2·[0-9a-f]{4}|lohn|[0-9a-f]{8}-[0-9a-f]{4}-/i;
      for (const e of document.querySelectorAll("body *")) { const own = [...e.childNodes].filter((x) => x.nodeType === 3).map((x) => x.textContent).join(" "); if (re.test(own)) { e.style.color = "transparent"; n += 1; } }
      return n; });
    const text = await p.evaluate(() => { const raus = []; for (const e of document.querySelectorAll("body *")) { const own = [...e.childNodes].filter((x) => x.nodeType === 3).map((x) => x.textContent).join(" ").trim(); if (!own) continue; const r = e.getBoundingClientRect(); if (!r.width || !r.height) continue; const st = getComputedStyle(e); if (st.visibility === "hidden" || st.display === "none" || st.color === "transparent" || /,\s*0\)$/.test(st.color)) continue; raus.push(own); } return raus.join(" \n"); });
    const treffer = VERBOTEN.filter(([, re]) => re.test(text)).map(([n]) => n);
    if (z === "AN" && /neu · V2/.test(text)) treffer.push("marke-in-AN");
    const name = `ohne-marke-${ec}-${z}-${w}.jpg`;
    const info = await p.evaluate(() => ({ karten: document.querySelectorAll(".v2e-karte.v2e-neu").length, marken: document.querySelectorAll("[data-v2-neu]").length, kontur: [...document.querySelectorAll(".v2e-karte.v2e-neu")].map((e) => getComputedStyle(e).outlineStyle + "/" + getComputedStyle(e).borderTopStyle).join(",") }));
    if (treffer.length) { bericht.push(`${name} : REFUSÉE (${treffer.join(",")})`); await ctx.close(); continue; }
    await p.screenshot({ path: S + "/" + name, type: "jpeg", quality: 70, fullPage: true });
    bericht.push(`${name} : masqué ${maske} · textlen ${text.length} · ok · cartes « neu » ${info.karten} · marques ${info.marken} · contour/bord ${info.kontur}`);
    await ctx.close();
  }
  await b.close(); console.log(bericht.join("\n")); fs.writeFileSync(S + "/bericht.txt", bericht.join("\n") + "\n");
})();
