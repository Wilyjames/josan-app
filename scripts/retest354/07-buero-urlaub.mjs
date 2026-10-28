// RETEST 3.5.4 · Punkt « Büro-Urlaub » (EXT-15 F0, 880bb1fe6) — Büro im Stundenlohn : 5 Tage genehmigter
// Urlaub × Soll/Tag 8 h × 20 €/h = 800 € in Lohn › Büro, ohne Zuschlag.
// Testdaten : die Test-Fiche (20 €/h, 8 h/Tag) und EIN genehmigter Urlaubsantrag mit der Marke, 02.–06.11.2026
// (Mo–Fr, kein Feiertag), geschrieben über den Speicher der App in der Sitzung der Oberfläche (CAS auf die Version).
import { sitzung, ende, punkt, pruefe, melde, beleg, kvLesen, knopf, istHaupt, MARKE } from "./tuer.mjs";
import { bueroOeffnen, testFicheSicherstellen, testZeile, zeileKnopf, fuellen, modusWaehlen, FORM } from "./buero.mjs";

const P = "Büro-Urlaub 800 € (EXT-15 F0)";
export const ANTRAG_ID = "retest354-buero-urlaub";
export const MONAT = "2026-11";

/** Der Test-Antrag liegt in state:antraege (legt ihn an, wenn er fehlt). */
export async function antragSicherstellen(page, maId, name) {
  const st = await kvLesen(page, "state:antraege");
  const liste = Array.isArray(st && st.value) ? st.value : [];
  const da = liste.find((a) => a && a.id === ANTRAG_ID);
  if (da && da.name === name && da.maId === maId) return { neu: false, antrag: da };
  const antrag = { id: ANTRAG_ID, typ: "urlaub", status: "genehmigt", maId, name, von: "2026-11-02", bis: "2026-11-06",
    grund: `${MARKE} — Testantrag (Büro-Urlaub F0)`, notiz: MARKE, erstellt: new Date().toISOString() };
  const neu = [...liste.filter((a) => !a || a.id !== ANTRAG_ID), antrag];
  await page.evaluate(async ({ v, j }) => window.storage.set("state:antraege", j, v == null ? { da: false } : { da: true, v }), { v: st ? st.version : null, j: JSON.stringify(neu) });
  return { neu: true, antrag };
}

export async function lauf(rolle = "chefin") {
  const s = await sitzung(rolle);
  const { page, netz } = s;
  try {
    await punkt(P, async () => {
      await bueroOeffnen(page);
      let { zeile } = await testFicheSicherstellen(page);
      if (!zeile || !zeile.key.startsWith("fiche:")) throw new Error("Test-Fiche fehlt");
      let m0 = netz.marke();
      if (!/Stundenlohn\s*20,00/.test(zeile.text)) {
        // Konditionen über das Formular nachziehen (wie ein Mensch : Bearbeiten → Stundenlohn 20 → Speichern)
        await zeileKnopf(page, zeile.key, "Bearbeiten");
        await page.waitForSelector(FORM, { timeout: 10000 });
        await modusWaehlen(page, "stunden");
        await fuellen(page, "Stundenlohn (€/h)", "20");
        await fuellen(page, "Soll Tag (h)", "8");
        await knopf(page, "Speichern", FORM);
        await page.waitForTimeout(2500);
        zeile = await testZeile(page);
      }
      const k = zeile.text;
      pruefe(/Stundenlohn\s*20,00/.test(k) && /8 h\/Tag/.test(k), P, "Test-Fiche: Stundenlohn 20 €/h, Soll 8 h/Tag", rolle, k.slice(0, 160) + " · " + (netz.text(m0) || "HTTP ok"));
      let m = netz.marke();
      const a = await antragSicherstellen(page, zeile.key.slice(6), zeile.name);
      pruefe(!netz.seit(m).length, P, a.neu ? "Urlaubsantrag 02.–06.11. angelegt (genehmigt, Marke)" : "Urlaubsantrag vorhanden", rolle, netz.text(m) || "HTTP ok");

      // Neu laden : die Tafel liest state:antraege frisch
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.waitForSelector("[data-view]", { timeout: 90000 });
      await page.waitForTimeout(2000);
      await bueroOeffnen(page);
      const monat = page.locator("input[type=month]").first();
      await monat.fill(MONAT);
      await page.waitForTimeout(3000);
      const r = await page.evaluate((name) => {
        const tr = [...document.querySelectorAll("tr")].filter((x) => x.innerText.includes(name) && !x.closest("[data-anker='lohn.buero-personal']"));
        return tr.map((x) => x.innerText.replace(/\s+/g, " ").trim());
      }, zeile.name);
      const treffer = r.find((t) => /800,00/.test(t));
      pruefe(!!treffer, P, `Lohn › Büro ${MONAT}: Zeile der Test-Fiche zeigt 800,00 €`, rolle, (treffer || r.join(" || ") || "keine Zeile der Test-Fiche in der Büro-Lohn-Tabelle").slice(0, 280));
      if (treffer) {
        const betraege = (treffer.match(/\d{1,3}(?:\.\d{3})*,\d{2}/g) || []).map((x) => +x.replace(/\./g, "").replace(",", "."));
        pruefe(!betraege.some((b) => b > 800), P, "kein Zuschlag (kein Betrag über 800 € in der Zeile)", rolle, betraege.join(" · "));
        await page.evaluate((name) => { const tr = [...document.querySelectorAll("tr")].find((x) => x.innerText.includes(name) && /800,00/.test(x.innerText) && !x.closest("[data-anker='lohn.buero-personal']")); if (tr) tr.setAttribute("data-retest354", "urlaub"); }, zeile.name);
        await beleg(page, "07-buero-urlaub-zeile", "tr[data-retest354=urlaub]");
      } else melde("NICHT GEPRÜFT", P, "kein Zuschlag", rolle, "Zeile fehlt");
    });
  } finally { await s.schliessen(); }
}

if (istHaupt(import.meta.url)) { await lauf(process.argv[2] || "chefin"); await ende(); }
