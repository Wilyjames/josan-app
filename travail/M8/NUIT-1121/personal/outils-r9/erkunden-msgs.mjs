export default async function ({ lauf, warten, OUT }) {
  const { page, zaehl, fehler } = await lauf({ breite: 1366, hoehe: 768, dunkel: false, faellt: false });
  const lage = async (t) => { console.log(t, "ANKER", JSON.stringify(await page.evaluate(() => [...new Set([...document.querySelectorAll("[data-anker='mitteilungen'] [data-anker], .mz-mod [data-anker]")].map((e) => e.getAttribute("data-anker")))].slice(0, 50))));
    console.log(t, "BTN", JSON.stringify(await page.evaluate(() => [...document.querySelectorAll(".mz-mod button, .mz-mod [role=tab]")].filter((b) => b.offsetParent).map((b) => (b.getAttribute("data-anker") || "") + ":" + b.innerText.trim().replace(/\n+/g, "|").slice(0, 28)).slice(0, 60))));
    console.log(t, "TXT", (await page.evaluate(() => (document.querySelector(".mz-mod") || {}).innerText || "(kein .mz-mod)")).replace(/\n+/g, " | ").slice(0, 500)); };
  await page.click("[data-anker='menue-eintrag-showroom']"); await warten(2500);
  await page.click("[data-anker='zentrale.kommunikation.showroom']"); await warten(3000);
  await page.evaluate(() => document.querySelector("[data-anker='team.rail.anfr']").click()); await warten(3000); await lage("ANFR:");
  await page.screenshot({ path: OUT + "/msgs-2.png" });
  const a = await page.evaluate(() => { const b = [...document.querySelectorAll(".mz-mod button, .mz-mod [role=tab]")].filter((x) => x.offsetParent && /Mitteilungen|Nachrichten|Mitarbeiter/.test(x.innerText)).shift(); if (b) { b.click(); return b.innerText.trim().slice(0, 60); } return null; });
  console.log("clic:", a); await warten(3000); await lage("APRES:"); await page.screenshot({ path: OUT + "/msgs-3.png" });
  console.log("chat-in:", await page.evaluate(() => [...document.querySelectorAll(".mz-mod textarea, .mz-mod input[type=text], .mz-mod .chat-in")].map((e) => e.tagName + "." + e.className + ":" + (e.placeholder || "")).slice(0, 6)));
  console.log(JSON.stringify(zaehl), fehler);
}
