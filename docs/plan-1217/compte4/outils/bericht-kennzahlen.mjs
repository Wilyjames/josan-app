import { bankStarten } from "./bank.mjs"; const [,, dist, karte, aus] = process.argv; const AN = (process.env.AN || "koordination:bericht_kennzahlen").split(",").filter(Boolean);
const bank = await bankStarten({ karte, dist, an: AN, ohne: (process.env.OHNE || "").split(",").filter(Boolean) });
for (const b of [390, 1440]) { const s = await bank.sitzung({ drole: "verwaltung", breite: b, planspiel: false }); await s.geh("/todos"); await s.ruhig(20000, 1500);
  const k = s.page.locator('[data-anker="einsatzleiter-todos-ziele-bericht"] button', { hasText: "Bericht" }); console.log(b, new URL(s.page.url()).pathname, "Knopf", await k.count()); if (await k.count()) { await k.first().scrollIntoViewIfNeeded(); await k.first().click(); await s.ruhig(15000, 1500); }
  const z = s.page.locator('[data-anker="bericht-form-kennzahlen"]'); console.log(await z.count(), (await z.allInnerTexts()).join(" | ")); if (await z.count()) await z.first().scrollIntoViewIfNeeded(); await s.page.screenshot({ path: `${aus}/kz-${b}.png` }); console.log("http4", s.http4.length, "konsole", s.konsole.length); }
await bank.zu(); process.exit(0);
