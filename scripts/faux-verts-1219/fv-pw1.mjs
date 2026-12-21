import { banc, warten } from "./fv-bank-lib.mjs";
const b = await banc({ dist: process.argv[2] });
try {
  const s = await b.sitzung(process.env.ROLLE || "chefin", process.env.SCHNITT ? { schneiden: (k) => !k.startsWith("GET ") && !/auth|token|_lesen/.test(k) } : {});
  const m = await s.menue(); console.log("menu plan:", JSON.stringify(m.filter((v) => /plan|woche|einsatz/i.test(v))));
  console.log("oeffnen", await s.oeffnen("plan")); await warten(15000); console.log("titel", await s.page.evaluate(() => [...document.querySelectorAll("[data-anker=schale-schirm-titel], h1, h2")].map((e) => e.innerText.trim()).filter(Boolean).slice(0, 6).join(" | ")));
  const r = await s.page.evaluate(() => ({
    felder: [...document.querySelectorAll("input, textarea, [contenteditable=true]")].filter((e) => e.offsetParent).slice(0, 15).map((e) => (e.getAttribute("data-anker") || e.getAttribute("aria-label") || e.getAttribute("placeholder") || e.tagName).slice(0, 40)),
    anker: [...new Set([...document.querySelectorAll("[data-anker]")].map((e) => e.getAttribute("data-anker")).filter((a) => /^plan|wochen|kasten|einsatz|dispo/i.test(a)))].slice(0, 40), aktiv: [...document.querySelectorAll("nav.side-nav [data-view]")].filter((b) => /aktiv|active|current/.test(b.className) || b.getAttribute("aria-current")).map((b) => b.getAttribute("data-view")), tabs: [...document.querySelectorAll("[role=tab], .seg button, [data-anker*=reiter], [data-anker*=tab]")].filter((e) => e.offsetParent).map((e) => (e.getAttribute("data-anker") || "") + "=" + (e.textContent || "").trim().slice(0, 25)).slice(0, 30),
  }));
  console.log(JSON.stringify(r));
  await s.zu();
} finally { await b.zu(); }
