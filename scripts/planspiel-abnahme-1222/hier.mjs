// C2-PLAN-EINSTELLEN P3 · 22.12.2026 — le bloc « sur place » joué par de vrais clics dans l'APP MONTÉE (base inventée) :
// un intérieur, un Ablauf, un résultat « Wenn? ». Un réglage est touché, « Übernehmen » apparaît, rien n'est écrit, puis « Verwerfen ».
// node scripts/planspiel-abnahme-1222/hier.mjs <CLES-PROD….tsv> <dossier captures>      rc 1 si un lieu manque
import { bankStarten } from "./bank.mjs";
import { SCHLUESSEL_1222 } from "./schluessel.mjs";
const [karte, aus] = process.argv.slice(2), bank = await bankStarten({ karte, an: SCHLUESSEL_1222 }); let schlecht = 0;
for (const breite of [1440, 390]) {
  const s = await bank.sitzung({ drole: "chefin", breite }), p = s.page, sag = (...x) => console.log(breite, ...x);
  if (s.griff) { sag("GRIFF", s.griff); schlecht++; continue; }
  const k = async (l) => { await (breite < 600 ? l.tap({ timeout: 8000 }) : l.click({ timeout: 8000 })); };
  const gesetzt = () => s.schreiben.map((x) => `${x.methode} ${x.pfad}`).filter((x) => (/setzen|speichern|anwenden|uebernehmen/.test(x) && !/zwilling_messung_stunden_setzen/.test(x)) || !/\/(rpc|functions)\//.test(x));   // la mesure et les compteurs de fond de l'app ne sont pas des réglages
  const block = async (name, wurzel) => {
    const b = p.locator(wurzel).locator(".e22-ort").first(); await b.waitFor({ timeout: 15000 }); await s.ruhig(10000); s.schreiben.length = 0;
    await b.evaluate((e) => e.scrollIntoView({ block: "center" })); await p.waitForTimeout(1200); const text = (await b.innerText()).replace(/\n+/g, " | ").slice(0, 420);
    const plus = b.locator('.e22-pm[aria-label="mehr"]:enabled'), wahl = b.locator(".e22-wahl");
    if (await plus.count()) await k(plus.first()); else { await k(wahl.first()); await k(b.locator('.e22-option:not([aria-pressed="true"]):not([aria-checked="true"])').first()); }
    await p.waitForTimeout(500); const u = p.locator(wurzel).locator("[data-e22-uebernehmen]"), da = await u.count(); if (da) await u.first().evaluate((e) => e.scrollIntoView({ block: "center" })); await p.waitForTimeout(1200);
    const frei = da ? await u.first().evaluate((e) => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!t && (e.contains(t) || t.contains(e)); }) : false;
    const breit = await b.evaluate((e) => { let r = e; while (r.parentElement && !["auto", "scroll"].includes(getComputedStyle(r).overflowY)) r = r.parentElement; return r.scrollWidth <= r.clientWidth + 1; }); await s.bild(`${aus}/hier-${name}-${breite}.jpg`);
    if (process.env.SPUR) sag(name, "MASS", JSON.stringify(await b.evaluate((e) => { let r = e; while (r.parentElement && !["auto", "scroll"].includes(getComputedStyle(r).overflowY)) r = r.parentElement; const R = r.getBoundingClientRect(), c = getComputedStyle(r); return { r: r.className, pad: c.padding, sw: r.scrollWidth, cw: r.clientWidth, sheets: r.closest(".pl-frage,.pl-blatt,.pli")?.className, leiste: (() => { const l = e.querySelector(".e22-leiste"), b = l && l.getBoundingClientRect(); return b && [R.left, R.right, R.bottom, b.left, b.right, b.bottom, getComputedStyle(l).marginInline].join(" "); })(), breit: [...r.querySelectorAll("*")].filter((x) => x.getBoundingClientRect().right > R.left + r.clientWidth + 1).slice(0, 6).map((x) => `${x.tagName}.${x.className}`) }; })));
    sag(name, "Block:", text); sag(name, "Übernehmen da:", !!da, "erreichbar:", frei, "passt in die Breite:", breit, "Einstellung geschrieben:", JSON.stringify(gesetzt()), "sonst gerufen:", s.schreiben.map((x) => x.pfad.split("/").pop()).join(", ")); if (!da || !frei || !breit || gesetzt().length) schlecht++;
    await k(p.locator(wurzel).getByText("Verwerfen", { exact: true }).first()); await p.waitForTimeout(400);
  };
  await s.ruhig(20000); await p.waitForTimeout(4000);   // la ville ouvre d'elle-même « Mein Platz » au démarrage
  await p.evaluate(() => document.querySelector(".ps1215").scrollIntoView({ block: "start" })); await p.waitForTimeout(1200);
  if (process.env.SPUR) await p.evaluate(() => { new MutationObserver((l) => { for (const m of l) for (const n of m.removedNodes) if (n.nodeType === 1 && (n.matches(".pab-wurzel,[data-pab-platz]") || n.querySelector(".pab-wurzel,[data-pab-platz],.e22-ort"))) console.error("WEG", n.className || n.tagName, (n.textContent || "").slice(0, 80), "Läuft-Hülle:", !!window.PL.app.frage.pab); }).observe(document.querySelector(".ps1215"), { childList: true, subtree: true }); });
  const versuch = async (name, f) => { try { await f(); } catch (e) { schlecht++; sag(name, "FEHLER", String(e.message).slice(0, 2500)); await s.bild(`${aus}/hier-${name}-${breite}-fehler.jpg`).catch(() => {}); } };
  await versuch("ablauf", async () => { await k(p.locator('.pl-fragen button[data-frage="laeuft"]')); await k(p.locator(".pab-vorgang").first()); await block("ablauf", ".pl-seite"); });
  await versuch("fahrplan", async () => { const L = p.locator('.pl-fragen button[data-frage="laeuft"]'); if (await L.getAttribute("aria-pressed") !== "true") await k(L);   // un second clic fermerait le panneau
    await p.waitForTimeout(1200); const z = p.locator(".pab-zurueck"); if (await z.count()) await k(z.first()); await k(p.locator(".pab-mehr > summary").first()); await p.waitForTimeout(500);
    await k(p.getByRole("tab", { name: /Vorlagen$/ }).first()); await block("fahrplan", ".pab-plan-blatt"); });
  await versuch("katalog", async () => { const L = p.locator('.pl-fragen button[data-frage="laeuft"]'); if (await L.getAttribute("aria-pressed") !== "true") await k(L); if (!await p.locator(".pab-mehr[open]").count()) await k(p.locator(".pab-mehr > summary").first()); await k(p.getByRole("tab", { name: /Abläufe$/ }).first());
    let da = false; for (let n = 0; n < 8 && !da; n++) { await p.locator(".pab-suche").first().fill("Mitarbeiter"); await k(p.locator(".pab-heute .pab-wahl").nth(n)); await p.waitForTimeout(700); da = await p.locator(".pab-heute .e22-ort").count() > 0; if (!da) await k(p.locator(".pab-heute > .pab-verweis").first()); } if (!da) throw new Error("kein Ablauf mit Regler unter den ersten acht"); await block("katalog", ".pab-heute"); });
  await versuch("wenn", async () => { await k(p.locator('.pl-fragen button[data-frage="wenn"]')); await p.waitForTimeout(600); const we = p.locator("[data-wenn-eins]"); await we.waitFor({ timeout: 15000 });
    await k(we.locator("[data-we-frage]").first()); await k(we.locator(".we-liste .we-z").first()); const los = we.locator("button", { hasText: /durchspielen|rechnen/i }); if (await los.count()) await k(los.first()); await we.locator("[data-we-ergebnis]").waitFor({ timeout: 40000 }); await block("wenn", "[data-wenn-eins]"); });
  await versuch("innen", async () => { await p.evaluate(() => window.PL_SEITE.innen("g5")); await p.locator(".pli").first().waitFor({ timeout: 15000 }); await p.locator("[data-e22-hier]").first().waitFor({ timeout: 60000 }); await s.ruhig(8000); await p.waitForTimeout(800);
    const da = await p.locator("[data-e22-hier]").first().evaluate((e) => { const L = e.closest(".pi-leiste, .pli-kopf"), R = L.getBoundingClientRect(), k = [...L.querySelectorAll("button, .pi-kw, .pi-krumel")].filter((x) => x.offsetWidth).map((x) => x.getBoundingClientRect()); return [Math.round(Math.min(...k.map((x) => x.left)) - R.left), Math.round(Math.max(...k.map((x) => x.right)) - R.left), Math.round(R.width)]; }); sag("Knopf Einstellen im Inneren", da.join(" ")); if (da[0] < 0 || da[1] > da[2]) schlecht++; await s.bild(`${aus}/hier-innen-zu-${breite}.jpg`); await k(p.locator("[data-e22-hier]").first()); await block("innen", ".pli"); });
  sag("Konsole", JSON.stringify(s.konsole.filter((x) => !/Failed to load/.test(x)).map((x) => String(x).slice(0, 700))), "4xx", [...new Set(s.http4)].slice(0, 6)); await s.zu();
}
await bank.zu(); process.exit(schlecht ? 1 : 0);
