// ============================================================
//  C2 22.12 · KONZEPT-DATEN (planspiel:konzept_auftrag_daten_1222) — ce que l'app montée montre (banc
//  scripts/planspiel-konzept-1221/echt.mjs --seed scripts/konzept-daten-1222/seed.sql). DONNÉES INVENTÉES.
//   Planspiel : PilotPult « Stand » des Lose (Geschäftsführung) ; fiche g3 « Vertragspriorität ».
//   Hors Planspiel (planspielVerlassen) : Lage › Fünf Fragen 1 « Art des Auftrags » ; Projekte › détail › Art + priorité
//   (Geschäftsführung : « Hypothese » et priorité 2, relues par la Lage depuis la base ; les autres profils : lecture).
//   Clé AUS : les textes d'hier (« nicht gelesen »), aucun panneau, aucune requête vers les deux tables.
// ============================================================
const LESEN = (page, sel) => page.evaluate((s) => [...document.querySelectorAll(s)].map((e) => (e.innerText || e.textContent || "").replace(/\s+/g, " ").trim()), sel);
const geh = async (page, pfad, ruhig) => {
  await page.evaluate((p) => { window.history.pushState({}, "", p); window.dispatchEvent(new PopStateEvent("popstate", { state: {} })); }, pfad);
  await page.waitForTimeout(600); await ruhig();
};
export async function pruefen(page, { an, drole, planspielVerlassen, planspielZurueck, ruhig, anfragen }) {
  const Z = []; let ok = true;
  const sagt = (name, text, gut) => { Z.push(`${name} : ${text} → ${gut}`); ok = ok && gut === true; };
  const gf = drole === "chefin", projekte = drole !== "verwaltung";   // projekte = le droit projekte.select (verwaltung : non)
  const sichtProjekte = ["chefin", "teamleiter"].includes(drole);   // la VUE Projekte (lib/roles.js) : Einsatzleitung et Verwaltung ne l'ont pas
  // ① Planspiel : PilotPult (Steuerpult sous la ville), lecture seule
  await page.waitForTimeout(2500);
  const lose = await LESEN(page, '[data-anker="planspiel-pilot-pult"] [data-los]');
  if (gf) {
    const l0 = lose.find((t) => t.startsWith("L0")) || "", l1 = lose.find((t) => t.startsWith("L1")) || "", l2 = lose.find((t) => t.startsWith("L2")) || "";
    sagt("PilotPult", `${lose.length} Lose · « ${l0.slice(0, 85)} » · « ${l2.slice(0, 45)} »`, lose.length === 8 && (an
      ? /Stand: geliefert · Sechs Versuche/.test(l0) && /Stand: in Arbeit/.test(l1) && /Stand: nicht hinterlegt/.test(l2) : lose.every((t) => /Stand: nicht gelesen/.test(t))));
    await page.click('[data-pilot-reiter="phasen"]'); await page.waitForTimeout(2500); await ruhig();
    const p = await page.evaluate(() => { const e = document.querySelector('[data-pilot-teil="phasen"]'), k = e && e.querySelector('[data-pilot="los-stand"]'); return { da: !!(e && e.querySelector('[data-anker="v2.pilot"]')), karte: !!k, griffe: k ? k.querySelectorAll("button,input,select,textarea").length : 0, text: k ? k.innerText.replace(/\s+/g, " ").slice(0, 300) : "" }; });
    sagt("PilotPult › Phasen (écran Pilot)", `écran=${p.da} · carte Lose=${p.karte} · boutons et champs=${p.griffe}`, p.da && p.karte === an && p.griffe === 0 && (!an || /Hier nur lesen/.test(p.text)));
  } else sagt("PilotPult", `${lose.length} Lose (profil sans Pilot)`, lose.length === 0);
  // ② Planspiel : fiche g3, ligne « Vertragspriorität »
  const fiche = await page.evaluate(async () => {
    window.PL_SEITE.oeffne("g3"); await new Promise((r) => setTimeout(r, 2500));
    const t = [...document.querySelectorAll(".pl-seite:not([hidden])")].map((e) => e.innerText || e.textContent || "").join(" ").replace(/\s+/g, " ");
    const i = t.indexOf("Vertragspriorität"); return i < 0 ? "(keine Zeile)" : t.slice(i, i + 140);
  });
  sagt("fiche g3", `« ${fiche} »`, !an ? /steht im Kundenvertrag \(Projekte\): nicht gelesen/.test(fiche)
    : projekte ? /im Kundenvertrag \(Projekte\) für einen Teil der Projekte hinterlegt, sonst nicht hinterlegt/.test(fiche) : /^Vertragspriorität:? nicht gelesen/.test(fiche));
  // ③ hors Planspiel : Lage › Fünf Fragen 1
  planspielVerlassen();
  await geh(page, "/plan", ruhig); await page.waitForTimeout(4000); await ruhig();   // la V2 reçoit le Wochenplan de l'écran Wochenplan (appStand)
  await geh(page, "/lage", ruhig); await page.waitForTimeout(3000); await ruhig();
  const fragen = await LESEN(page, "[data-v2l-fragen] dd[data-frage]"), f1 = fragen[0] || "(keine Fünf Fragen)";
  if (!gf && !fragen.length) sagt("Lage Frage 1", "profil sans la Lage V2 de la direction (sa Lage : « Heute » du bureau)", true);
  else sagt("Lage Frage 1", `« ${f1} »`, !an ? /Art des Auftrags \(fest, Rahmen, angefragt, Hypothese\) nicht gelesen/.test(f1)
    : projekte ? /Art des Auftrags: (\d+ (feste Bestellung|Hypothese)|keine Einsätze)/.test(f1) : /Art des Auftrags: nicht gelesen/.test(f1));
  // ④ hors Planspiel : Projekte › détail de Probe A
  await geh(page, "/projekte", ruhig); await page.waitForTimeout(2000); await ruhig();
  const offen = await page.evaluate(() => { const k = document.querySelector('[data-such-key="projekt:probe-a"]'); if (!k) return false; k.click(); return true; });
  await page.waitForTimeout(2000); await ruhig();
  const werte = () => page.evaluate(() => { const e = document.querySelector("[data-projekt-auftrag]"), t = (q) => { const x = e && e.querySelector(q); return x ? x.textContent.trim() : ""; }; return `${t("[data-auftrag-art]")} | ${t("[data-auftrag-prioritaet]")} | ${t("[role=status]")}`; });
  const panel = await LESEN(page, "[data-projekt-auftrag]"), w0 = await werte(), knoepfe = await page.evaluate(() => document.querySelectorAll("[data-projekt-auftrag] button").length);
  if (!sichtProjekte) sagt("Projekte", `vue refusée au profil : ouvert=${offen}, panneau ${panel.length}`, !offen && panel.length === 0);
  else sagt("Projekte › Probe A", `ouvert=${offen} · boutons ${knoepfe} · « ${w0} »`, offen && (an
    ? panel.length === 1 && /^(feste Bestellung \| Priorität 1 \(höchste\)|Hypothese \| Priorität 2) \|/.test(w0) && knoepfe === (gf ? 11 : 0)
    : panel.length === 0));
  if (an && gf && panel.length === 1) {
    await page.click('[data-projekt-auftrag] [data-art-knopf="hypothese"]'); await page.waitForTimeout(1500); await ruhig();
    await page.click('[data-projekt-auftrag] [data-prio-knopf="2"]'); await page.waitForTimeout(1500); await ruhig();
    const t = await werte();
    if (process.env.BILD) await page.locator("[data-projekt-auftrag]").screenshot({ path: `${process.env.BILD}-projekt-${page.viewportSize().width}.png` }).catch(() => {});
    await geh(page, "/lage", ruhig); await page.waitForTimeout(3000); await ruhig();   // relu DEPUIS LA BASE par un autre écran
    const l = (await LESEN(page, "[data-v2l-fragen] dd[data-frage]"))[0] || "";
    if (process.env.BILD) await page.locator("[data-v2l-fragen]").screenshot({ path: `${process.env.BILD}-lage-${page.viewportSize().width}.png` }).catch(() => {});
    sagt("geste Hypothese + priorité 2", `« ${t} » · Lage relue « ${l.slice(-90)} »`, /^Hypothese \| Priorität 2 \| Gespeichert\.$/.test(t) && /\d+ Hypothese|keine Einsätze/.test(l) && !/feste Bestellung/.test(l));
  }
  const unsere = anfragen.filter((x) => /projekt_auftrag|v2_los_stand|konzept_auftrag_je_projekt/.test(x));
  const schreib = unsere.filter((x) => !/^GET|\/rpc\/|^OPTIONS/.test(x));
  sagt("requêtes du paquet", `${unsere.length} (${[...new Set(unsere)].join(", ")})`, an ? unsere.length > 0 && schreib.length === (gf ? 2 : 0) : unsere.length === 0);
  await planspielZurueck();
  return { ok, zeilen: Z };
}
