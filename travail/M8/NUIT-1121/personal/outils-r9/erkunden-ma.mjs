export default async function ({ lauf, warten, OUT }) {
  const { page, zaehl, fehler } = await lauf({ breite: 390, hoehe: 844, dunkel: false, faellt: false });
  await page.click("[data-anker='ma-tab-chat']"); await warten(2500);
  await page.evaluate(() => { const b = [...document.querySelectorAll("button")].filter((x) => /Antrag wartet auf Antwort/.test(x.innerText) && x.offsetParent).pop(); if (b) b.click(); });
  await warten(1500);
  await page.click("[data-a='w-seg2'][data-v='sent']"); await warten(1500);
  console.log("GESENDET:", (await page.evaluate(() => document.body.innerText)).slice(150, 600).replace(/\n+/g, " | "));
  const z2 = await page.evaluate(() => { const b = [...document.querySelectorAll("button, [role=button], .mx-trow")].filter((x) => /Urlaub/.test(x.innerText) && x.offsetParent && x.innerText.length < 200).pop(); if (b) { b.click(); return b.tagName + ":" + b.innerText.trim().replace(/\n+/g, "|").slice(0, 120); } return null; });
  console.log("clic 2:", z2); await warten(2000);
  console.log("APRES:", (await page.evaluate(() => document.body.innerText)).slice(0, 900).replace(/\n+/g, " | "));
  console.log("boutons:", JSON.stringify(await page.evaluate(() => [...document.querySelectorAll("button")].filter((b) => b.offsetParent).map((b) => (b.getAttribute("data-anker") || b.getAttribute("data-a") || "") + ":" + b.innerText.trim().replace(/\n+/g, "|").slice(0, 40)).slice(0, 40))));
  await page.screenshot({ path: OUT + "/ma-4.png" });
  console.log("bouton:", !!(await page.$("[data-anker='ma-antrag-zurueckziehen']")));
  console.log(JSON.stringify(zaehl), fehler);
}
