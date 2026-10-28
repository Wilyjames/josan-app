// RETEST 3.5.4 · Punkt « Büro löschen und wiederherstellen » (EXT-15 b, 8c601ff8f) — NUR an der
// Test-Fiche : Löschen mit Pflicht-Grund (weich, Marke an der Fiche), weg aus der Liste, sichtbar
// unter « Gelöschte anzeigen » ; Wiederherstellen nur master/chefin (lohn : Knopf gesperrt) ; danach wiederhergestellt.
import { sitzung, ende, punkt, pruefe, melde, knopf, toasts, beleg, istHaupt, MARKE } from "./tuer.mjs";
import { bueroOeffnen, testFicheSicherstellen, testZeile, zeileKnopf, schalter, FORM } from "./buero.mjs";

const P = "Büro löschen/wiederherstellen (EXT-15)";

export async function lauf(rolle = "chefin") {   // rolle = wer löscht und wiederherstellt (master oder chefin)
  let geloescht = false;
  // ① chefin löscht die Test-Fiche
  await punkt(P, async () => {
    const s = await sitzung(rolle);
    const { page, netz } = s;
    try {
      await bueroOeffnen(page);
      const { zeile } = await testFicheSicherstellen(page);
      if (!zeile) throw new Error("Test-Fiche fehlt");
      if (zeile.geloescht) { melde("INFO", P, "Test-Fiche war schon gelöscht (Wiederholung)", rolle); geloescht = true; return; }
      await zeileKnopf(page, zeile.key, "Bearbeiten");
      await page.waitForSelector(FORM, { timeout: 10000 });
      if (!(await knopf(page, "Löschen", FORM))) { melde("NICHT OK", P, "Knopf « Löschen » an der Test-Fiche", rolle, "fehlt oder gesperrt"); return; }
      await page.waitForSelector("[data-anker='lohn.buero-personal.loeschen']", { timeout: 5000 });
      const ohneGrund = await page.evaluate(() => { const b = [...document.querySelectorAll("[data-anker='lohn.buero-personal.loeschen'] button")].find((x) => x.innerText.trim() === "Löschen bestätigen"); return b ? b.disabled : null; });
      pruefe(ohneGrund === true, P, "ohne Grund: « Löschen bestätigen » gesperrt", rolle);
      await page.locator("[data-anker='lohn.buero-personal.loeschen'] input").first().fill(`${MARKE} — Test Löschen`);
      const m = netz.marke();
      await knopf(page, "Löschen bestätigen", "[data-anker='lohn.buero-personal.loeschen']");
      const t = await toasts(page, 5000);
      await page.waitForTimeout(1500);
      const sichtbar = await testZeile(page);
      await schalter(page, "Gelöschte anzeigen", true);
      const z2 = await testZeile(page);
      geloescht = !!(z2 && z2.geloescht);
      pruefe(!sichtbar && geloescht, P, "gelöscht: weg aus der Liste, unter « Gelöschte anzeigen » mit Marke", rolle,
        `Toast: ${t.join(" / ") || "—"} · ${z2 ? z2.text.slice(0, 140) : "—"} · ${netz.text(m) || "HTTP ok"}`);
      await page.evaluate((k) => { const tr = document.querySelector(`tr[data-buero-key="${CSS.escape(k)}"]`); if (tr) tr.setAttribute("data-retest354", "bl"); }, zeile.key);
      await beleg(page, "01-buero-geloescht", "tr[data-retest354=bl]");
    } finally { await s.schliessen(); }
  });
  if (!geloescht) return;

  // ② lohn : Wiederherstellen gesperrt
  await punkt(P, async () => {
    const s = await sitzung("lohn");
    try {
      await bueroOeffnen(s.page);
      const schalterDa = await s.page.evaluate(() => [...document.querySelectorAll("[data-anker='lohn.buero-personal'] label")].some((l) => /^gelöschte anzeigen$/i.test(l.innerText.trim())));
      melde("INFO", P, "lohn: Schalter « Gelöschte anzeigen » sichtbar", "lohn", String(schalterDa));
      await schalter(s.page, "Gelöschte anzeigen", true);
      const z = await testZeile(s.page);
      const k = z && z.knoepfe.find((b) => b.t === "Wiederherstellen");
      if (!z) melde("NICHT GEPRÜFT", P, "lohn: Wiederherstellen gesperrt", "lohn", "Test-Fiche in der Liste von lohn nicht sichtbar");
      else pruefe(!k || k.aus, P, "lohn: Wiederherstellen gesperrt (nur master/chefin)", "lohn", k ? `disabled=${k.aus} · ${k.title}` : "kein Knopf");
    } finally { await s.schliessen(); }
  });

  // ③ chefin stellt wieder her
  await punkt(P, async () => {
    const s = await sitzung(rolle);
    const { page, netz } = s;
    try {
      await bueroOeffnen(page);
      await schalter(page, "Gelöschte anzeigen", true);
      const z = await testZeile(page);
      const m = netz.marke();
      if (!z || !(await zeileKnopf(page, z.key, "Wiederherstellen"))) { melde("NICHT OK", P, rolle + ": Wiederherstellen", rolle, "Knopf fehlt/gesperrt"); return; }
      const t = await toasts(page, 5000);
      await page.waitForTimeout(1500);
      await schalter(page, "Gelöschte anzeigen", false);
      const z2 = await testZeile(page);
      pruefe(!!z2 && !z2.geloescht, P, rolle + ": wiederhergestellt, wieder in der Liste", rolle, `Toast: ${t.join(" / ") || "—"} · ${netz.text(m) || "HTTP ok"}`);
      if (z2) { await page.evaluate((k) => { const tr = document.querySelector(`tr[data-buero-key="${CSS.escape(k)}"]`); if (tr) tr.setAttribute("data-retest354", "bw"); }, z2.key); await beleg(page, "01-buero-wiederhergestellt", "tr[data-retest354=bw]"); }   // nur die Test-Zeile : die Liste trägt echte Profilnamen
    } finally { await s.schliessen(); }
  });
}

if (istHaupt(import.meta.url)) { await lauf(process.argv[2] || "chefin"); await ende(); }
