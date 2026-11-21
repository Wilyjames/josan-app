// R9 LOCAL — material:miete_ende_projekt_abschluss, AUS puis AN. Monde de banc (PGlite + build + Chromium), rien d'autre.
import path from "node:path"; import fs from "node:fs";
const ROOT = process.cwd();
const { starten, materialWelt, warten } = await import(path.join(ROOT, "src/__tests__/parcours-084-1111/harnisch.mjs"));
const OUT = process.argv[2]; const DROLE = process.argv[3] || "material"; const NUR = process.argv[4] || "";
const KEY = "material:miete_ende_projekt_abschluss";
const MIETE = [
  { id: "m1", bezeichnung: "Minibagger", menge: 1, vermieter: { name: "Muster-Verleih" }, baustelle: "Baustelle Nord", beginn: "2026-10-20", rueckgabeGeplant: "2026-12-10", preisArt: "tag", preis: 45, nebenkosten: [], status: "im_einsatz" },
  { id: "m2", bezeichnung: "Lichtmast", menge: 2, vermieter: { name: "Muster-Verleih" }, baustelle: "Baustelle Süd", beginn: "2026-10-25", rueckgabeGeplant: "2026-12-15", preisArt: "tag", preis: 30, nebenkosten: [], status: "im_einsatz" },
];
const PROJEKTE = [{ id: "p1", pnr: "P-100", titel: "Muster-Projekt", baustellen: ["Baustelle Nord"], archiviert: true, archiviertAm: "2026-11-05T09:00:00+01:00", archiviertVon: "verwaltung" }];
const bericht = [];
for (const [vp, mobil] of [[{ width: 1280, height: 800 }, false], [{ width: 390, height: 844 }, true]]) {
  if (NUR && String(vp.width) !== NUR) continue;
  const h = await starten({ viewport: vp, mobil, drole: DROLE });
  await h.saeen(materialWelt({ miete: MIETE }));
  await h.db.query(`insert into public.app_state (key, value, version) values ('state:projekte', $1, 9500) on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify(PROJEKTE)]);
  for (const stand of (process.env.STAENDE || "aus,an").split(",")) {
    if (stand === "an") await h.db.query(`update public.app_config set value = value || $1::jsonb where key = 'read_from'`, [JSON.stringify({ [KEY]: "an" })]);
    const n0 = h.antworten.length;
    const page = await h.seite();
    const fehler = []; page.on("pageerror", (e) => fehler.push(String(e).slice(0, 160)));
    const oeffnen = async () => {
      await page.evaluate(() => { const b = [...document.querySelectorAll("button, [role=tab]")].find((x) => /^Mietmaterial/.test((x.innerText || "").trim())); if (!b) throw new Error("Reiter Mietmaterial fehlt"); b.click(); });
      await page.waitForSelector("[data-anker=material-miete]", { timeout: 30000 });
      await warten(2500);
    };
    const n1 = h.antworten.length;
    await oeffnen();
    const lesen = () => page.evaluate(() => {
      const t = (s) => [...document.querySelectorAll(s)].map((e) => e.innerText.replace(/\s+/g, " ").trim());
      const sec = document.querySelector("[data-anker=material-miete]");
      const klein = sec ? [...sec.querySelectorAll("button, a, input, select")].filter((e) => e.offsetParent && e.getBoundingClientRect().height < 48).map((e) => ((e.innerText || e.getAttribute("aria-label") || e.tagName).trim().slice(0, 24) + ":" + Math.round(e.getBoundingClientRect().height))) : [];
      return { karten: t("[data-anker=material-miete-karte]"), alarm: t("[data-anker=material-miete-alarm]"), nichtImPlan: t("[data-anker=material-miete-nicht-im-plan]"),
        kopf: t(".mat-mod-kopf, .mat-kopf, [data-anker='material.modul-kopf']").join(" | ").slice(0, 300),
        postfach: t("[data-anker='material.postfach'], [data-anker='material.postfach-eintrag']").join(" | ").slice(0, 400),
        hscroll: document.documentElement.scrollWidth - window.innerWidth, breit: window.innerWidth, klein };
    });
    const a = await lesen();
    const req1 = h.antworten.slice(n0); const abKlick = h.antworten.slice(n1).map((r) => r.status + " " + decodeURIComponent(r.url).slice(0, 90));
    // le geste fait deux fois : quitter l'onglet, y revenir
    await page.evaluate(() => { const b = [...document.querySelectorAll("button, [role=tab]")].find((x) => /^(Übersicht|Bestand|Lager)/.test((x.innerText || "").trim()) && !x.closest("[data-anker=material-miete]")); if (b) b.click(); });
    await warten(800); await oeffnen();
    const b = await lesen();
    const req2 = h.antworten.slice(n0);
    const proj = (l) => l.filter((r) => /projekte/.test(decodeURIComponent(r.url))).map((r) => r.status);
    for (const thema of process.env.OHNE_BILD ? [] : ["hell", "dunkel"]) {
      await page.evaluate((d) => { if (d) document.documentElement.setAttribute("data-theme", "dark"); else document.documentElement.removeAttribute("data-theme"); }, thema === "dunkel");
      await warten(400);
      const el = page.locator("[data-anker=material-miete]"); await el.scrollIntoViewIfNeeded();
      const f = path.join(OUT, `${DROLE}-${stand}-${vp.width}-${thema}.jpg`);
      await page.screenshot({ path: f, type: "jpeg", quality: 60, scale: "css" });
      const f2 = path.join(OUT, `${DROLE}-${stand}-${vp.width}-${thema}-karten.jpg`);
      await page.locator("[data-anker=material-miete-karte]").first().screenshot({ path: f2, type: "jpeg", quality: 60, scale: "css" }).catch(() => {});
    }
    await page.evaluate(() => document.documentElement.removeAttribute("data-theme"));
    bericht.push({ drole: DROLE, stand, breite: vp.width, erste: a, zweite: { karten: b.karten.length, alarm: b.alarm, nichtImPlan: b.nichtImPlan },
      abKlick, abKlickNachZweiter: h.antworten.length - n1, anfragen: { ersteOeffnung: req1.length, nachZweiter: req2.length, projekte: proj(req2), status5xx: req2.filter((r) => r.status >= 500).length, s4xx: req2.filter((r) => r.status >= 400 && r.status < 500).map((r) => r.status + " " + r.url.slice(0, 70)).slice(0, 6) },
      fremd: h.fremd.length, fehler });
    await page.close();
  }
  await h.schliessen();
}
fs.writeFileSync(path.join(OUT, "bericht-" + DROLE + (NUR ? "-" + NUR : "") + (process.env.STAENDE ? "-" + process.env.STAENDE : "") + ".json"), JSON.stringify(bericht, null, 1));
console.log("FERTIG", bericht.length);
