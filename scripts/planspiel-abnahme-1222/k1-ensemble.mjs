// K1 (compte 4) : essai d'ensemble, toutes les clés données AN ; à chaque lieu : les sections montées, leur ordre, les erreurs, ce qui déborde. argv : dossier, lieux ; WER=profil:largeur ; AN=clés.
import { bankStarten } from "./bank.mjs";
const [, , ziel, orte] = process.argv; const bank = await bankStarten({ karte: process.env.KARTE, an: (process.env.AN || "").split(",").filter(Boolean) });
const eine = async (drole, breite) => {
  const s = await bank.sitzung({ drole, breite }), W = `${drole}:${breite}`, sag = (...a) => console.log(W, ...a.map((x) => String(x).replace(/\s+/g, " "))); if (s.griff) return sag("GRIFF", s.griff);
  await s.page.waitForTimeout(9000); await s.bild(`${ziel}/${drole}-${breite}-stadt.jpg`); sag("ZEIT", JSON.stringify(s.zeiten));
  sag("PILLEN", await s.page.evaluate(() => { const T = [...document.querySelectorAll(".ps1215 svg [data-o]")].filter((g) => g.getBoundingClientRect().width).flatMap((g) => [...g.querySelectorAll("text")].map((t) => ({ o: g.dataset.o, t: t.textContent, r: t.getBoundingClientRect() }))).filter((x) => x.r.width > 2); const d = new Set(); for (const a of T) for (const b of T) if (a.o < b.o && Math.min(a.r.right, b.r.right) - Math.max(a.r.left, b.r.left) > 3 && Math.min(a.r.bottom, b.r.bottom) - Math.max(a.r.top, b.r.top) > 3) d.add(`${a.o}«${a.t}»×${b.o}«${b.t}»`); return `${d.size} Überdeckungen: ${[...d].slice(0, 8).join(" ; ")}`; }));
  for (const o of orte.split(",")) {
    const r = await s.klick(o); if (r !== true) { sag(o, "KLICK", r); await s.bild(`${ziel}/${drole}-${breite}-${o}-zu.jpg`); continue; }
    await s.page.waitForFunction(() => { const i = document.querySelector(".pl-innen, .pl-seite:not([hidden])"); return i && !/Wird gelesen/.test(i.textContent); }, null, { timeout: 9000 }).catch(() => sag(o, "nach 9 s noch « Wird gelesen »")); await s.page.waitForTimeout(900);
    const b = await s.page.evaluate(() => { const i = document.querySelector(".pl-innen") || document.querySelector(".pl-seite:not([hidden])"); if (!i) return null; const R = i.getBoundingClientRect(); const K = [...i.querySelectorAll("h2,h3,section[aria-label]")].filter((h) => h.getBoundingClientRect().width).map((h) => (h.matches("section") ? "§" + h.getAttribute("aria-label") : h.textContent).trim().slice(0, 44));
      return { art: i.className, hoehe: Math.round(i.scrollHeight), K, breit: [...i.querySelectorAll("p,h2,h3,button,text")].filter((t) => { const r = t.getBoundingClientRect(); return r.width && (r.right > R.right + 2 || r.left < R.left - 2); }).map((t) => t.textContent.trim().slice(0, 30)).slice(0, 5), module: i.querySelectorAll("[data-modul]").length }; });
    sag(o, b ? `${b.art} ${b.hoehe}px Module ${b.module} | ${b.K.join(" / ")} | RAUS ${b.breit.join(" ; ") || "—"}` : "NICHTS OFFEN"); await s.bild(`${ziel}/${drole}-${breite}-${o}.jpg`);
    await s.page.keyboard.press("Escape"); await s.page.waitForTimeout(100); const z = await s.page.$(".pli button:has-text('Stadt'), .pl-innen button:has-text('Stadt')"); if (z) await z.click({ timeout: 2000 }).catch(() => {}); await s.page.waitForTimeout(300);
  }
  sag("SEITENFEHLER", [...new Set(s.konsole.filter((x) => /pageerror|Error|error/.test(x) && !/Failed to load resource/.test(x)))].slice(0, 6).join(" || ") || "keine"); sag("HTTP4", [...new Set(s.http4)].slice(0, 6).join(" || ") || "keine");
  await s.zu(); };
await Promise.all((process.env.WER || "chefin:1440").split(",").map((w) => { const [d, b] = w.split(":"); return eine(d, +b).catch((e) => console.log(w, "FEHLER", String(e.message).slice(0, 200))); })); await bank.zu();
