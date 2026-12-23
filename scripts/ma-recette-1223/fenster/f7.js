const s = S.m, p = s.page; await p.reload(); await p.waitForTimeout(5000); await s.geh("/ma/antr"); await p.locator(".macontent[data-ma-tab=antr]").waitFor(); await p.waitForTimeout(2500);
const t = p.locator(".macontent textarea").filter({ visible: true }); log("textes", await t.count()); await zeig(s, "antr-st-nk");
log("ANTR", await p.evaluate(() => document.querySelector(".macontent").innerText.replace(/\n+/g, " | ").slice(330, 1500)));
for (let i = await t.count() - 1; i >= 0; i--) await t.nth(i).fill("Zug kam später an (erfunden)");
await tippe(s, /Erklärung senden/).catch((e) => log("nk", e.message.slice(0, 200))); await p.waitForTimeout(1000); await zeig(s, "nk-nach"); await tippe(s, /Antwort senden|Stellungnahme|^Senden|Absenden/).catch((e) => log("st", e.message.slice(0, 200))); await p.waitForTimeout(1000); await zeig(s, "st-nach");
log("NACH", await p.evaluate(() => document.querySelector(".macontent").innerText.replace(/\n+/g, " | ").slice(330, 1300)));
log("base nk", (await kv("state:nichtkonformitaeten"))[0].erklaerungen, "st", (await kv("state:notation")).stellungnahmen[0].antworten);
log(s.http4, s.konsole.slice(-5));
