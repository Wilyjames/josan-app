import { banc, warten } from "./fv-bank-lib.mjs";
const b = await banc({ dist: process.argv[2] });
try {
  const s = await b.sitzung("mitarbeiter", { mobil: process.env.MOBIL === "1" });
  await warten(5000); await s.page.evaluate(() => { const b = document.querySelector("[data-anker=ma-tab-heute]"); if (b) b.click(); }); await warten(20000);
  const r = await s.page.evaluate(() => ({
    anker: [...new Set([...document.querySelectorAll("[data-anker]")].map((e) => e.getAttribute("data-anker")).filter((a) => /heute|lage-ma|neu|saat|ma-tab|team/i.test(a)))].slice(0, 60), neu: [...document.querySelectorAll("[data-anker=\"heute.neu-in-team\"]")].map((e) => e.innerText.replace(/\s+/g, " ").slice(0, 200)),
    tabs: [...document.querySelectorAll("[data-anker^=ma-tab]")].map((e) => e.getAttribute("data-anker") + "=" + (e.textContent || "").trim().slice(0, 15)),
  }));
  console.log(JSON.stringify(r));
  const chat = s.pfade.filter((p) => /chat|konv|nachricht|abteil/i.test(p)).slice(0, 12);
  console.log("chat-lectures:", JSON.stringify(chat));
  await s.zu();
} finally { await b.zu(); }
