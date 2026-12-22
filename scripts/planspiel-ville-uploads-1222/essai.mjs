// ============================================================
//  K4 · 22.12.2026 — L'ESSAI des Belege dans l'app montée (clé planspiel:ville_uploads_1222) : vrais clics, base et pièces INVENTÉES
//  (scripts/planspiel-abnahme-1222/bank.mjs ; aucune requête hors 127.0.0.1).
//  node scripts/planspiel-ville-uploads-1222/essai.mjs --karte <CLES-PROD….tsv> [--aus <captures>] [--dist <dir>] [--breiten 1440,390]
//       [--orte bed.kraftstoff,bau] (« bau » : la première Baustelle) [--ohne]  (--ohne : clé AUS, rien ne doit apparaître)
// ============================================================
import path from "node:path";
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";

const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i > 0 ? process.argv[i + 1] : d; };
const AUSSEN = process.argv.includes("--ohne"), AUS = path.resolve(arg("aus", "/tmp/planspiel-abnahme/ville-uploads")), SCHALTER = "planspiel:ville_uploads_1222";
const ORTE = arg("orte", "bed.kraftstoff,g4,bed.fahrzeug,bed.material,prof.verwaltung,bau").split(","), BREITEN = arg("breiten", "1440,390").split(",").map(Number);
const bank = await bankStarten({ karte: arg("karte"), an: [...String(arg("an", "")).split(",").filter(Boolean), ...(AUSSEN ? [] : [SCHALTER])], dist: arg("dist"), bauen: !arg("dist") });

// des pièces inventées, dans la forme que l'app écrit
const T = (h) => new Date(Date.now() - h * 3600000).toISOString();
const lies = async (k) => { const v = ((await bank.db.query("select value from public.app_state where key=$1", [k])).rows[0] || {}).value; return typeof v === "string" ? JSON.parse(v) : v; };
const setze = async (k, w) => bank.db.query("insert into public.app_state (key, value, version) values ($1,$2,1) on conflict (key) do update set value=excluded.value, version=public.app_state.version+1", [k, JSON.stringify(w)]);
const F = await lies("state:fuelreq"), bst = ((await lies("state:unterkunft")).unterkuenfte || []).map((u) => u.baustelle);
const b = (id, x) => ({ id: `vu-${id}`, transaktionId: "pa-kt-3", status: "eingereicht", dateien: [`vu-f-${id}`], createdAt: T(30), belegBetrag: null, ...x });
F.belege.push(...Array.from({ length: 7 }, (_, i) => b(`t${i}`, { createdAt: T(24 * i + 3) })), b("g1", { status: "geprueft" }), b("d1", { direkt: true, transaktionId: null, dateien: undefined, dateiId: "vu-d1" }), b("d2", { direkt: true, transaktionId: null, dateien: undefined, dateiId: "vu-d2", createdAt: T(80) }));
F.anfragen.push({ ...F.anfragen[0], id: "vu-n1", nachtraeglich: { dateiIds: ["vu-n1"] }, createdAt: T(5) }, { ...F.anfragen[0], id: "vu-a1", status: "abgelehnt", dateiId: "vu-a1", createdAt: T(50) });
await setze("state:fuelreq", F); await setze("state:tankbelegzuordnung", { "vu-d1": { baustelle: bst[0], baustelleKey: "x|0" } });
const M = await lies("state:material"); M.rueckgaben.push({ ...M.rueckgaben[0], id: "vu-r1", fotoId: "vu-r1" }, { ...M.rueckgaben[0], id: "vu-r2", fotoId: "vu-r2", status: "akzeptiert" }, { ...M.rueckgaben[0], id: "vu-r3", fotoId: "vu-r3", status: "abgelehnt" });
M.miete = [{ id: "vu-m1", anhangId: "vu-m1", baustelle: "", status: "im_einsatz", createdAt: T(100) }]; await setze("state:material", M);
const P = await lies("state:fuhrpark"); P.ereignisse.push({ ...P.ereignisse[0], id: "vu-e1", fotoId: "vu-e1" }, { ...P.ereignisse[0], id: "vu-e2", typ: "schaden", schadenArt: "delle", fotoId: "vu-e2" }); P.protokolle = [{ id: "vu-p1", fahrzeugId: "pa-fz-1", kennzeichen: "XX-UE 100", fotoIds: ["vu-p1"], ts: T(40) }]; P.dokumente = [{ id: "vu-fd", fahrzeugId: "pa-fz-2", art: "tuev", dateiId: "vu-fd", ts: T(400) }]; await setze("state:fuhrpark", P);
const A = await lies("state:antraege"); await setze("state:antraege", A.map((a, i) => (i < 4 ? { ...a, fileId: `vu-au${i}` } : a)));

const bericht = [];
/** Fermer le bâtiment comme une personne : le bouton « Stadt » du haut. */
const zu = async (s) => { for (let i = 0; i < 4 && await s.page.$(".pli"); i += 1) { await s.page.evaluate(() => { const k = [...document.querySelectorAll(".pli button")].find((e) => /Stadt/.test(e.innerText || e.getAttribute("aria-label") || "")); if (k) k.click(); }); await s.page.waitForTimeout(300); if (await s.page.$(".pli")) { await s.page.keyboard.press("Escape"); await s.page.waitForTimeout(200); } } };
await Promise.all(BREITEN.map(async (breite) => {
  const s = await bank.sitzung({ drole: arg("profil", "chefin"), breite, skala: 2 }); if (s.griff) { bericht.push({ breite, griff: s.griff, konsole: s.konsole }); return; }
  const ids = await s.page.evaluate(() => [...new Set([...document.querySelectorAll(".ps1215 [data-o]")].map((e) => e.dataset.o))]); bericht.push({ breite, orte: ids.filter((i) => /^(bau|bed|g\d|prof)/.test(i)) });
  for (const o0 of ORTE) {
    const ort = o0 === "bau" ? ids.find((i) => i.startsWith("bau.") && i !== "bau.ohne-name") || "bau" : o0;
    const z = { breite, ort, klick: await s.klick(ort) }; bericht.push(z); if (z.klick !== true) continue;
    const da = await s.page.waitForSelector("[data-ville-uploads] .gb-plan", { timeout: AUSSEN ? 2500 : 15000 }).then(() => true, () => false); z.da = da;
    if (!da) { z.text = (await s.text(".pli")).slice(0, 200); await zu(s); continue; }
    await s.page.evaluate(() => document.querySelector("[data-ville-uploads]").scrollIntoView({ block: "start" })); await s.page.waitForTimeout(1100);
    z.kopf = await s.page.evaluate(() => [...document.querySelectorAll("[data-ville-uploads] h2, [data-ville-uploads] .gb-raum")].map((e) => e.innerText.replace(/\s+/g, " ")));
    z.schilder = await s.page.evaluate(() => [...document.querySelectorAll("[data-ville-uploads] .gb-schild")].map((e) => e.innerText.replace(/\s+/g, " ")));
    await s.bild(path.join(AUS, `${o0.replace(/\W/g, "-")}-${breite}.png`));
    // un vrai clic sur la première pièce qui attend ou est refusée, puis sa fiche
    const k = await s.page.$("[data-ville-uploads] .gb-schild[data-z=blockiert]") || await s.page.$("[data-ville-uploads] .gb-schild[data-z=offen]");
    if (k) { if (breite < 500) await k.tap(); else await k.click(); await s.page.waitForTimeout(500); z.fiche = await s.page.evaluate(() => { const f = document.querySelector("[data-ville-uploads] .el-fiche"); return f && f.innerText.replace(/\s+/g, " ").slice(0, 700); }); await s.bild(path.join(AUS, `${o0.replace(/\W/g, "-")}-${breite}-fiche.png`)); }
    z.breit = await s.page.evaluate(() => { const e = document.querySelector("[data-ville-uploads]"), r = e.getBoundingClientRect(); return Math.round(Math.max(0, r.right - innerWidth, e.scrollWidth - e.clientWidth)); });
    if (o0 === ORTE.at(-1)) { const g = await s.page.$("[data-ville-uploads] .el-gesten a.el-geste"); if (g) { await g.scrollIntoViewIfNeeded(); if (breite < 500) await g.tap(); else await g.click(); await s.page.waitForTimeout(1500); z.nachGeste = new URL(s.page.url()).pathname; const zr = await s.page.$("#ps-rueckweg-1222 button"); if (zr) { await zr.click(); await s.page.waitForTimeout(2500); z.zurueck = new URL(s.page.url()).pathname; } } }
    await zu(s);
  }
  bericht.push({ breite, konsole: [...new Set(s.konsole)], http4: [...new Set(s.http4)].slice(0, 8), fremd: [...new Set(s.fremd)], belegeGeschrieben: s.schreiben.filter((x) => /fuelreq|state:ln"|material|fuhrpark|antraege|dokumente"/.test(x.body)).map((x) => x.pfad) });
  await s.zu();
}));
console.log(JSON.stringify(bericht, null, 1)); await bank.zu(); process.exit(0);
