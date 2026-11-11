// ============================================================
//  HOTFIX PLANSPERRE (11.11.2026) — sonde locale de l'écran
//  « PLANSPERRE — JE FUNKTION » (Verwaltung → Dokumente), au bureau (1440)
//  et au téléphone (390). Démo locale seulement (127.0.0.1).
//  Aufruf : node scripts/hotfix-plansperre/sonde.cjs <ausgabeordner> [port]
//  Mesure : ① AUS (défaut) — la section se lit, aucune liste de choix, le
//  bandeau « Schalter … AUS » ; Helfer sans filtre signalé. ② EIN (carte
//  read_from posée dans CE navigateur) — les cases deviennent des choix ;
//  « sperrt auch wenn fehlt » sur le Prüfungsschein Helfer → le compteur de
//  la puce 200 monte. ③ pas de défilement horizontal de la page au téléphone.
// ============================================================
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const OUT = process.argv[2] || "/tmp/plansperre-sonde";
const PORT = process.argv[3] || "5204";
fs.mkdirSync(OUT, { recursive: true });
const befund = [];
const pruefe = (name, ok, info = "") => { befund.push({ name, ok: !!ok, info }); console.log(ok ? "OK  " : "ROT ", name, info); };
(async () => {
  const br = await chromium.launch();
  for (const [w, h] of [[1440, 900], [390, 844]]) {
    const p = await br.newPage({ viewport: { width: w, height: h } });
    const fehler = [];
    p.on("pageerror", (e) => fehler.push(e.message.slice(0, 200)));
    p.on("dialog", (d) => d.accept());
    await p.goto(`http://127.0.0.1:${PORT}/?dev=dispo`);
    await p.waitForTimeout(9000);
    await p.getByText("Verwaltung", { exact: true }).first().click();
    await p.waitForTimeout(6000);
    const ok = await p.evaluate(() => { const el = document.querySelector('.side [data-view="dokumente"]'); if (!el) return false; el.click(); return true; });
    pruefe(`${w} : Ansicht Dokumente erreichbar`, ok);
    await p.waitForTimeout(4000);
    if (w < 600) await p.evaluate(() => { document.querySelector(".side")?.classList.remove("open"); document.body.classList.remove("nav-open"); });
    const sec = p.locator('[data-testid="plansperre-je-funktion"]');
    pruefe(`${w} : Abschnitt PLANSPERRE — JE FUNKTION da`, await sec.count() === 1);
    await sec.scrollIntoViewIfNeeded();
    await p.locator('[data-testid="plansperre-fn-200"]').click();
    await p.waitForTimeout(500);
    pruefe(`${w} : AUS — Hinweis Schalter AUS`, await p.locator('[data-testid="plansperre-schalter-aus"]').count() === 1);
    pruefe(`${w} : AUS — keine Auswahlliste`, await sec.locator("select").count() === 0);
    const lage = await p.locator('[data-testid="plansperre-lage"]').innerText();
    pruefe(`${w} : Lage 200 gelesen`, /200/.test(lage), lage);
    await sec.screenshot({ path: path.join(OUT, `aus-${w}.png`) });
    // ② EIN : la carte read_from de CE navigateur (le même module que l'app, servi par vite)
    await p.evaluate(async () => { const m = await import("/src/data/backendFlag.js"); m._readFromFuerBank({ "plansperre.je_funktion": "ein" }); });
    await p.locator('[data-testid="plansperre-fn-100"]').click(); await p.waitForTimeout(300);
    await p.locator('[data-testid="plansperre-fn-200"]').click(); await p.waitForTimeout(500);
    const selects = await sec.locator("select").count();
    pruefe(`${w} : EIN — Auswahllisten da`, selects > 0, String(selects));
    const chipVor = await p.locator('[data-testid="plansperre-fn-200"]').innerText();
    const zeile = sec.locator("tr", { hasText: "Prüfungsschein 200" }).first();
    if (await zeile.count()) {
      await zeile.locator("select").selectOption("streng");
      await p.waitForTimeout(1200);
      const conf = p.locator(".frage-ok, [data-testid=frage-ok], button:has-text('Sperre setzen')");
      if (await conf.count()) { await conf.first().click(); await p.waitForTimeout(1500); }
      const wert = await zeile.locator("select").inputValue().catch(() => "?");
      pruefe(`${w} : EIN — Prüfungsschein 200 auf « streng » gesetzt`, wert === "streng", `${chipVor.replace(/\s+/g, " ")} → ${wert}`);
      const lageEin = await p.locator('[data-testid="plansperre-lage"]').innerText();
      pruefe(`${w} : EIN — die Lage zählt die neu Gesperrten`, /: [1-9]\d* gesperrt/.test(lageEin), lageEin);
      await sec.screenshot({ path: path.join(OUT, `ein-streng-${w}.png`) });
      await zeile.locator("select").selectOption("sperrt"); await p.waitForTimeout(1200);
    } else pruefe(`${w} : Zeile Prüfungsschein 200`, false, "absente");
    await sec.screenshot({ path: path.join(OUT, `ein-${w}.png`) });
    const quer = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    pruefe(`${w} : kein horizontales Scrollen der Seite`, quer <= 1, `${quer}px`);
    pruefe(`${w} : keine Seitenfehler`, !fehler.length, fehler.join(" | "));
    await p.close();
  }
  fs.writeFileSync(path.join(OUT, "befund.json"), JSON.stringify(befund, null, 1));
  await br.close();
  process.exit(befund.every((b) => b.ok) ? 0 : 1);
})();
