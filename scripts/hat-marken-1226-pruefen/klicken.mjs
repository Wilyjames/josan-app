// K7 · 26.12.2026 — pendant qu'on s'en sert : chaque attribut `data-hat-…` dit-il toujours ce que `:has()` dirait ? Build AVEC la clé. Le script visite chaque écran, ouvre des boutons au hasard
// (graine fixe), écrit dans les champs, ferme, et compare après chaque geste, avant le dessin suivant. Base inventée, rien ne part.
// node scripts/hat-marken-1226-pruefen/klicken.mjs --karte <cles.tsv> --dist <build AVEC la clé> [--profile chefin,mitarbeiter] [--breiten 390,1440] [--klicks 12] [--seiten ma/plan,ma/heute]
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs"; import { HAT_MARKEN } from "../../src/lib/hatMarken1226.gen.js";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false }); let falsch = 0, proben = 0, gesten = 0; const gesehen = new Set();
for (const drole of arg("profile", "chefin,mitarbeiter").split(",")) for (const breite of arg("breiten", "390,1440").split(",").map(Number)) {
  const s = await bank.sitzung({ drole, breite, planspiel: false }), p = s.page; await s.ruhig(60000, 1500);
  await p.evaluate((M) => {
    window.__pr = { n: 0, falsch: [], gesehen: new Set() };
    window.__hatPruefen = () => { for (const [name, r, arg] of M) { const f = r[0] === "*" ? r.slice(1) + `:has(${arg})` : `:has(${arg})`, l = r[0] === "*" ? document.querySelectorAll(`[${name}],${f}`) : document.querySelectorAll(r); for (const e of l) { const ist = e.hasAttribute(name), soll = e.matches(f); window.__pr.n++; if (soll) window.__pr.gesehen.add(name); if (ist !== soll) window.__pr.falsch.push(`${e.tagName}.${String(e.className).slice(0, 40)} ${arg} ist ${ist}`); } } };
    let voll = false; const f = () => { if (!voll) { voll = true; setTimeout(() => { voll = false; }, 60); window.__hatPruefen(); } requestAnimationFrame(f); }; requestAnimationFrame(f);
  }, HAT_MARKEN);
  const ziele = arg("seiten") ? arg("seiten").split(",") : await p.evaluate(() => [...new Set([...document.querySelectorAll('[data-anker^="menue-eintrag-"]')].map((e) => e.getAttribute("data-anker").slice(14)))]); let z = 7; const zufall = () => (z = (z * 48271) % 2147483647) / 2147483647;
  for (const seite of ["", ...ziele]) { await s.geh("/" + seite).catch(() => {});
    for (let k = 0; k < Number(arg("klicks", "12")); k++) {
      await p.evaluate((x) => { const b = [...document.querySelectorAll("button,summary,[role=tab],[role=button]")].filter((e) => e.getClientRects().length && !e.disabled && !/abmelden|senden|löschen|entfernen/i.test(e.textContent + (e.getAttribute("aria-label") || ""))); if (b.length) b[Math.floor(x * b.length)].click(); }, zufall()).catch(() => {});
      await p.waitForTimeout(90); gesten++; if (k % 4 === 3) await p.keyboard.press("Escape").catch(() => {});
    } }
  const r = await p.evaluate(() => { window.__hatPruefen(); return { n: window.__pr.n, falsch: window.__pr.falsch, gesehen: [...window.__pr.gesehen] }; }).catch((e) => ({ n: 0, falsch: ["Seite neu geladen : " + e.message.slice(0, 80)], gesehen: [] }));
  proben += r.n; falsch += r.falsch.length; r.gesehen.forEach((x) => gesehen.add(x)); console.log(`${drole} ${breite}: ${ziele.length + 1} Seiten, ${r.n} Vergleiche, falsch ${r.falsch.length}`, [...new Set(r.falsch)].slice(0, 6)); await s.ctx.close();
}
console.log(falsch ? "FALSCH " + falsch : "GLEICH", proben, "Vergleiche,", gesten, "Gesten,", gesehen.size, "von", HAT_MARKEN.length, "Marken wirklich gesehen; nie gesehen:", HAT_MARKEN.filter((m) => !gesehen.has(m[0])).map((m) => m[2]).join(" | ")); process.exit(falsch ? 1 : 0);
