// SIM5 — meme creneau relais, suite (2e passe, meme connexion logique) :
// sonde geometrique PURE (aucune ecriture) pour savoir si ABW-FUHRPARK-02
// est servi (le volet laisse-t-il desormais le canevas + bouton visibles,
// ou le defilement est-il maintenant respecte par le stopPropagation ?).
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { chromium } from "@playwright/test";
import { ouvrirCompte, fermerCompte, resoudreCheminChromium } from "./comptes.mjs";
import { navigieren, wiederholtPruefen } from "../../../../../../scripts/v10/lauf4/ecran/seite.mjs";

const RUN_DIR = join(new URL(".", import.meta.url).pathname.replace(/^\/([A-Za-z]):/, "$1:"), "..", "..");
const pfadJournal = join(RUN_DIR, "evidence", "chap11-journal", "creneau-relais-2-sonde-abw02.json");
const journal = [];
const noter = (etape, ok, detail) => { journal.push({ etape, ok, detail, t: new Date().toISOString() }); console.log(`${ok ? "OK  " : "ECH "} ${etape} :: ${String(detail || "").slice(0, 300)}`); };

async function main() {
  const executablePath = resoudreCheminChromium();
  const browser = await chromium.launch(executablePath ? { headless: true, executablePath } : { headless: true, channel: "chrome" });
  const c = await ouvrirCompte(browser, "p-rolle-fuhrpark");
  const { page } = c;
  try {
    const build_servi = await page.evaluate(() => {
      const s = Array.from(document.querySelectorAll("script[src]")).map((x) => x.src);
      const idx = s.find((x) => /index-.*\.js/.test(x || ""));
      return idx ? idx.split("/").pop() : null;
    });
    noter("build_servi", build_servi === "index-6_SYAMZ3.js", build_servi);
    if (build_servi !== "index-6_SYAMZ3.js") { noter("ARRET", false, "build inattendu"); return; }

    await navigieren(page, "/fzprotokoll");
    await wiederholtPruefen(async () => {
      const t = await page.evaluate(() => document.body.innerText);
      return { ok: t.length > 500 && !/Wird geladen/i.test(t) };
    }, { timeoutMs: 20000, taktMs: 1000 });

    const carteVC = page.locator('[data-anker="fzprotokoll"]', { hasText: "SIM5-VC" }).first();
    const btnOuvrir = carteVC.locator("button", { hasText: /Protokoll|Rückgabe|Übernahme/i }).first();
    const btnCount = await btnOuvrir.count();
    noter("bouton-protokoll-VC-trouve", btnCount > 0, `count=${btnCount}`);
    if (btnCount > 0) {
      await btnOuvrir.click({ timeout: 8000 }).catch((e) => noter("clic-ouvrir", false, e.message));
      const sheet = page.locator(".modal.ma-mat-sheet").first();
      await sheet.waitFor({ state: "visible", timeout: 8000 }).catch(() => {});
      const geo = await page.evaluate(() => {
        const s = document.querySelector(".modal.ma-mat-sheet");
        if (!s) return null;
        const canvas = document.querySelector("canvas.signatur-pad");
        const btn = Array.from(s.querySelectorAll("button")).find((b) => /unterschreiben|verbindlich/i.test(b.textContent || ""));
        return {
          clientHeight: s.clientHeight,
          scrollHeight: s.scrollHeight,
          overflowRisk: s.scrollHeight - s.clientHeight,
          canvasBox: canvas ? canvas.getBoundingClientRect().toJSON() : null,
          btnBox: btn ? btn.getBoundingClientRect().toJSON() : null,
          innerHeight: window.innerHeight,
        };
      });
      noter("geometrie-volet", !!geo, JSON.stringify(geo));
      if (geo) {
        const risqueToujoursLa = geo.overflowRisk > 50;
        noter("ABW-FUHRPARK-02-toujours-reproductible", risqueToujoursLa, `overflowRisk=${geo.overflowRisk}px (seuil 50px) — ${risqueToujoursLa ? "RISQUE GEOMETRIQUE TOUJOURS PRESENT, ne pas signer" : "volet tient desormais dans la fenetre visible, ou defile correctement"}`);
      }
      await page.keyboard.press("Escape").catch(() => {});
    }
  } finally {
    writeFileSync(pfadJournal, JSON.stringify({ journal }, null, 2));
    await fermerCompte(c);
    await browser.close();
  }
}
main().catch((e) => { console.error(e); process.exit(1); });
