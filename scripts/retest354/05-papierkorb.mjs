// RETEST 3.5.4 · Punkt « Papierkorb Stufe 2 » (EXT-21, 20261030300000) — die Ansicht (Dokumente &
// Befähigungen) zeigt die Spalte « Domäne » und die Einträge der Listen-Wache-Domänen ;
// Wiederherstellen nur master/chefin. Zurückgeholt wird NUR der eigene Test-Antrag (aus 06).
import { sitzung, ende, punkt, pruefe, melde, geh, toasts, beleg, kvLesen, istHaupt } from "./tuer.mjs";
import { ANTRAG_ID } from "./07-buero-urlaub.mjs";

const P = "Papierkorb Stufe 2 (EXT-21)";
const PK = "[data-testid=papierkorb]";

async function ansicht(page) {
  await geh(page, "dokumente");
  await page.waitForSelector(PK, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(1500);
  return page.evaluate((pk) => {
    const w = document.querySelector(pk);
    if (!w) return null;
    return { kopf: [...w.querySelectorAll("thead th")].map((t) => t.innerText.trim()),
      zeilen: [...w.querySelectorAll("[data-testid=papierkorb-zeile]")].map((tr) => ({ id: tr.dataset.id, domaene: (tr.querySelector("[data-testid=papierkorb-domaene]") || {}).innerText || "",
        zurueck: !!tr.querySelector("[data-testid=papierkorb-wiederherstellen]"), schon: !!tr.querySelector("[data-testid=papierkorb-zurueck]") })) };
  }, PK);
}

export async function lauf() {
  // ① Lohnbuchhaltung : kein Wiederherstellen (liest den Papierkorb gar nicht)
  await punkt(P, async () => {
    const s = await sitzung("lohn");
    try {
      const a = await ansicht(s.page);
      const knoepfe = a ? a.zeilen.filter((z) => z.zurueck).length : 0;
      pruefe(knoepfe === 0, P, "Wiederherstellen nicht angeboten (nur master/chefin)", "lohn", a ? `Ansicht sichtbar, ${a.zeilen.length} Zeilen, ${knoepfe} Knöpfe` : "keine Papierkorb-Ansicht (kein Leserecht)");
    } finally { await s.schliessen(); }
  });

  // ② Geschäftsführung : Spalte Domäne, Test-Antrag unter « Anträge », Wiederherstellen
  await punkt(P, async () => {
    const s = await sitzung("chefin");
    const { page, netz } = s;
    try {
      const a = await ansicht(page);
      if (!a) { melde("NICHT OK", P, "Ansicht sichtbar", "chefin", "kein [data-testid=papierkorb] unter Dokumente & Befähigungen"); return; }
      pruefe(/^domäne$/i.test(a.kopf[0] || ""), P, "Spalte « Domäne »", "chefin", a.kopf.join(" | "));
      const domaenen = [...new Set(a.zeilen.map((z) => z.domaene.split("\n")[0]))];
      melde("INFO", P, "Domänen in der Liste", "chefin", domaenen.join(", ") || "—");
      const z = a.zeilen.filter((x) => x.id === ANTRAG_ID && !x.schon)[0];
      if (!z) { melde("NICHT GEPRÜFT", P, "Test-Antrag (Domäne Anträge) im Papierkorb", "chefin", "kein offener Eintrag retest354-buero-urlaub (erst 06 laufen lassen)"); return; }
      pruefe(/^Anträge/.test(z.domaene), P, "Test-Antrag mit Domäne « Anträge » gelistet", "chefin", z.domaene.replace(/\n/g, " "));
      await page.evaluate((id) => { const tr = [...document.querySelectorAll("[data-testid=papierkorb-zeile]")].find((x) => x.dataset.id === id && x.querySelector("[data-testid=papierkorb-wiederherstellen]")); if (tr) tr.setAttribute("data-retest354", "pk"); }, ANTRAG_ID);
      await beleg(page, "05-papierkorb-testzeile", "tr[data-retest354=pk]");
      pruefe(z.zurueck, P, "Wiederherstellen angeboten (chefin)", "chefin");
      const m = netz.marke();
      await page.click("tr[data-retest354=pk] [data-testid=papierkorb-wiederherstellen]");
      const t = await toasts(page, 6000);
      await page.waitForTimeout(1500);
      const st = await kvLesen(page, "state:antraege");
      const zurueck = (st && Array.isArray(st.value) ? st.value : []).some((x) => x && x.id === ANTRAG_ID);
      pruefe(zurueck && t.some((x) => /Wiederhergestellt/.test(x)), P, "Wiederherstellen → Test-Antrag wieder in state:antraege", "chefin",
        `Toast: ${t.join(" / ") || "—"} · ${netz.text(m) || "HTTP ok"}`);
    } finally { await s.schliessen(); }
  });
}

if (istHaupt(import.meta.url)) { await lauf(); await ende(); }
