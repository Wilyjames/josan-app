// ============================================================
//  C2 22.12 · KONZEPT-DATEN (planspiel:konzept_auftrag_daten_1222) — ce que l'app montée montre (banc
//  scripts/planspiel-konzept-1221/echt.mjs --seed scripts/konzept-daten-1222/seed.sql). DONNÉES INVENTÉES.
//   Planspiel : PilotPult « Stand » des Lose (Geschäftsführung) ; fiche g3 « Vertragspriorität ».
//   Hors Planspiel (planspielVerlassen) : Lage › Fünf Fragen 1 « Art des Auftrags » ; Projekte › détail › Art + priorité
//   (Geschäftsführung : un geste « Hypothese » puis retour à « feste Bestellung », relu à l'écran).
//   Clé AUS : les textes d'hier (« nicht gelesen »), aucun panneau, aucune requête vers les deux tables.
// ============================================================
const LESEN = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(s)].map((e) => (e.innerText || e.textContent || "").replace(/\s+/g, " ").trim()), sel);
const geh = async (page, pfad, ruhig) => {
  await page.evaluate((p) => { window.history.pushState({}, "", p); window.dispatchEvent(new PopStateEvent("popstate", { state: {} })); }, pfad);
  await page.waitForTimeout(600); await ruhig();
};
export async function pruefen(page, { an, drole, planspielVerlassen, planspielZurueck, ruhig }) {
  const Z = []; let ok = true;
  const anfragen = [];
  const mithoeren = (r) => { const u = r.url(); if (/projekt_auftrag|v2_los_stand|konzept_auftrag_je_baustelle/.test(u)) anfragen.push(`${r.method()} ${new URL(u).pathname}`); };
  page.on("request", mithoeren);
  const gf = drole === "chefin";
  // ① Planspiel : PilotPult (Steuerpult sous la ville)
  await page.waitForTimeout(2500);
  const lose = await LESEN(page, '[data-anker="planspiel-pilot-pult"] [data-los]');
  if (gf) {
    const l0 = lose.find((t) => t.startsWith("L0")) || "", l2 = lose.find((t) => t.startsWith("L2")) || "";
    const okP = lose.length === 8 && (an ? /Stand: geliefert · Sechs Versuche/.test(l0) && /Stand: nicht hinterlegt/.test(l2) : lose.every((t) => /Stand: nicht gelesen/.test(t)));
    Z.push(`PilotPult : ${lose.length} Lose · L0 « ${l0.slice(0, 80)} » · L2 « ${l2.slice(0, 60)} » → ${okP}`); ok = ok && okP;
  } else { Z.push(`PilotPult : ${lose.length} Lose (profil sans Pilot) → ${lose.length === 0}`); ok = ok && lose.length === 0; }
  // ② Planspiel : fiche g3, ligne « Vertragspriorität »
  const fiche = await page.evaluate(async () => {
    const ruhe = () => new Promise((r) => requestAnimationFrame(() => setTimeout(r, 0)));
    window.PL_SEITE.oeffne("g3"); await ruhe(); await new Promise((r) => setTimeout(r, 2500)); await ruhe();
    const t = [...document.querySelectorAll(".pl-seite:not([hidden])")].map((e) => e.innerText || e.textContent || "").join(" ").replace(/\s+/g, " ");
    const i = t.indexOf("Vertragspriorität"); return i < 0 ? "(keine Zeile)" : t.slice(i, i + 140);
  });
  const okF = an ? (drole === "verwaltung" ? /Vertragspriorität\s*:?\s*nicht gelesen/.test(fiche) : /im Kundenvertrag \(Projekte\) für (alle|einen Teil der) Projekte hinterlegt/.test(fiche))
    : /steht im Kundenvertrag \(Projekte\): nicht gelesen/.test(fiche);
  Z.push(`fiche g3 : « ${fiche.slice(0, 130)} » → ${okF}`); ok = ok && okF;
  await page.evaluate(() => { const f = document.querySelector(".pl-seite:not([hidden]) .pl-zu"); if (f) f.click(); });
  // ③ hors Planspiel : Lage › Fünf Fragen 1
  planspielVerlassen();
  await geh(page, "/lage", ruhig); await page.waitForTimeout(2500); await ruhig();
  const f1 = (await LESEN(page, '[data-v2l-fragen] dd[data-frage]'))[0] || "(keine Fünf Fragen)";
  const okL = an ? (drole === "verwaltung" ? /Art des Auftrags: nicht gelesen|keine Fünf Fragen/.test(f1) : /Art des Auftrags: (\d+ [^,]+)(, \d+ [^,]+)*$/.test(f1) && !/\(fest, Rahmen/.test(f1))
    : /Art des Auftrags \(fest, Rahmen, angefragt, Hypothese\) nicht gelesen|keine Fünf Fragen/.test(f1);
  Z.push(`Lage Frage 1 : « ${f1.slice(0, 160)} » → ${okL}`); ok = ok && okL;
  // ④ hors Planspiel : Projekte › détail du premier projet
  await geh(page, "/projekte", ruhig); await page.waitForTimeout(1500);
  const geoeffnet = await page.evaluate(() => {
    const k = document.querySelector("[data-projekt-id], .pj-karte, .pj-liste button, .pj-zeile, [data-anker^=projekt]");
    if (k) { k.click(); return k.className || k.tagName; } return null;
  });
  await page.waitForTimeout(1500); await ruhig();
  const panel = await LESEN(page, "[data-projekt-auftrag]");
  let okJ;
  if (!an) okJ = panel.length === 0;
  else if (drole === "verwaltung") okJ = panel.length === 0 || /nicht gelesen|Nur wer Projekte/.test(panel[0]);
  else okJ = panel.length === 1 && /Art des Auftrags: (feste Bestellung|Vertragsrahmen|angefragt|Hypothese|nicht hinterlegt)/.test(panel[0]);
  Z.push(`Projekte : ouvert=${geoeffnet} · panneau ${panel.length} « ${(panel[0] || "").slice(0, 140)} » → ${okJ}`); ok = ok && okJ;
  if (an && gf && panel.length === 1) {
    const vorher = (panel[0].match(/Art des Auftrags: ([^:]+?) (Vertragspriorität|feste|Vertrags|angefragt|Hypothese|nicht)/) || [])[1] || "";
    await page.click('[data-projekt-auftrag] [data-art-knopf="hypothese"]'); await page.waitForTimeout(1500); await ruhig();
    const t1 = (await LESEN(page, "[data-projekt-auftrag]"))[0] || "";
    await page.click('[data-projekt-auftrag] [data-prio-knopf="2"]'); await page.waitForTimeout(1500); await ruhig();
    const t2 = (await LESEN(page, "[data-projekt-auftrag]"))[0] || "";
    const okG = /Art des Auftrags: Hypothese/.test(t1) && /Vertragspriorität: Priorität 2/.test(t2) && /Art des Auftrags: Hypothese/.test(t2) && /Gespeichert/.test(t2);
    Z.push(`Projekte geste : Hypothese → « ${t1.slice(0, 90)} » · priorité 2 → « ${t2.slice(0, 120)} » → ${okG}`); ok = ok && okG;
    void vorher;
  }
  page.off("request", mithoeren);
  const okA = an ? true : anfragen.length === 0;
  Z.push(`requêtes vers les deux tables / la lecture : ${anfragen.length} (${[...new Set(anfragen)].join(", ").slice(0, 200)}) → ${okA}`); ok = ok && okA;
  await planspielZurueck();
  return { ok, zeilen: Z };
}
