// S2-HANDELN · 24.12.2026 — LA PAGE DU DIGITALER ZWILLING (la ville) MONTÉE DANS L'APP : 360, 768, 1440, clair et sombre, Geschäftsführung, Einsatzleitung, Mitarbeiter. Base INVENTÉE, clés de la prod, aucun hôte réel.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/seite-ganz-live.mjs --karte <CLES.tsv> [--profile chefin,einsatzleiter,mitarbeiter] [--breiten 360,768,1440] [--farben hell,dunkel] [--bilder d]     rc 0 = tout vert
import fs from "node:fs"; import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, viele = (n, d) => String(arg(n, d)).split(","); process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs");
const warte = (ms) => new Promise((r) => setTimeout(r, ms)), bis = async (f, max = 20000) => { const t = Date.now(); while (Date.now() - t < max) { const x = await f().catch(() => null); if (x) return x; await warte(100); } return null; };
let rot = 0, gut = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${String(d).replace(/\s+/g, " ").slice(0, 300)}` : ""}`); if (w) gut++; else rot++; return w; };
const AN = ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", "planspiel:rechte_1223"], /* nav:zwilling_modul_1224 : der Reiter steht in der Zeile des Moduls, der alte ist versteckt ; gezählt und gedrückt wird, was man sieht */ TAB = ':is([data-anker="zentrale.zwilling.mein_zwilling.stadt"], [data-geste="planspiel-reiter-planspiel"]):visible';
const bank = await bankStarten({ karte: arg("karte"), an: AN, dist: arg("dist") });
await bank.db.exec("insert into public.role_permissions (rolle, permission) select r::public.rolle, 'planspiel.' || p from unnest(array['administrator', 'geschaeftsfuehrung', 'einsatzleiter']) r, unnest(array['lesen', 'simulieren', 'einstellen']) p on conflict do nothing");
for (const drole of viele("profile", "chefin,einsatzleiter,mitarbeiter")) for (const breite of viele("breiten", "360,768,1440").map(Number)) for (const farbe of viele("farben", "hell,dunkel")) {
  const N = `${drole} ${breite} ${farbe} · `; let s;
  try {
    s = await bank.sitzung({ drole, breite, hoehe: breite === 360 ? 780 : breite === 768 ? 1024 : 900, dunkel: farbe === "dunkel", planspiel: false, skala: arg("bilder") ? 2 : 1 }); const p = s.page;
    const bild = async (n) => { if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.screenshot({ path: path.join(arg("bilder"), `${drole}-${breite}-${farbe}-${n}.png`) }); } };
    const quer = () => p.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    await p.waitForSelector("nav", { timeout: 90000 });
    /* Hell oder dunkel: der eigene Knopf der App (Mond, Sonne) ; hat dieser Schirm ihn nicht, steht der Wert dort, wo die App ihn auf dem Gerät liest */
    const thema = () => p.evaluate(() => document.documentElement.dataset.theme || "light"), will = farbe === "dunkel" ? "dark" : "light"; let weg = "schon so";
    if ((await thema()) !== will) { weg = "Knopf"; const k = await p.evaluate(() => { const b = document.querySelector('button[title="Hell / Dunkel"]'); if (b) b.click(); return !!b; }); await warte(400);
      if (!k || (await thema()) !== will) { weg = "Gerät"; await p.evaluate((t) => { for (const k of ["josan:anzeige"]) { let o = {}; try { o = JSON.parse(localStorage.getItem(k) || "{}") || {}; } catch { /* leer */ } o.theme = t; if (o.konten) for (const x of Object.values(o.konten)) if (x) x.theme = t; localStorage.setItem(k, JSON.stringify(o)); } }, farbe); await p.reload({ waitUntil: "domcontentloaded" }); await p.waitForSelector("nav", { timeout: 90000 }); await s.ruhig(15000); } }
    ok(N + "die App ist " + farbe, !!(await bis(async () => (await thema()) === will, 10000)), weg);   /* das Thema steht erst, wenn das Programm der App läuft */ await s.geh("/mein_zwilling");
    const da = await p.waitForSelector(TAB, { timeout: drole === "mitarbeiter" ? 8000 : 60000 }).then(() => true, () => false);
    if (drole === "mitarbeiter") { await s.ruhig(8000); await bild("app"); ok(N + "der Mitarbeiter sieht seine App, der Digitale Zwilling wird ihm nicht angeboten", !da && (await p.evaluate(() => document.body.innerText.trim().length)) > 60); ok(N + "nichts ragt hinaus, kein Fehler, kein fremder Rechner", (await quer()) <= 0 && !s.fremd.length && !s.konsole.some((x) => x.startsWith("pageerror")), s.konsole.filter((x) => x.startsWith("pageerror")).join(" | ")); await s.zu(); continue; }
    if (!ok(N + "der Digitale Zwilling ist im Menü", da)) { await bild("rot"); await s.zu(); continue; }
    await s.ruhig(6000); const t0 = Date.now(); await p.click(TAB);
    const stadt = async () => { for (const f of p.frames()) if (/\/stadt(\.html)?(\?|$)/.test(f.url())) try { if (await f.evaluate(() => window.FERTIG === 1 && window.frameElement.className === "")) return f; } catch { /* il part */ } return null; };
    if (!ok(N + "die Stadt steht", !!(await bis(stadt, 90000)), `${Date.now() - t0} ms`)) { await bild("rot"); await s.zu(); continue; }
    await s.ruhig(20000); await warte(2500); const js = async (f, a) => { for (let i = 0; ; i++) try { return await (await bis(stadt)).evaluate(f, a); } catch (e) { if (i > 8 || !/detached|destroyed|navigation|null/i.test(String(e.message))) throw e; await warte(300); } }, klein = breite <= 700;
    await bild("1-stadt");
    const kopf = await js(() => ({ fassung: window.VERSION, kurz: !!window.KURZ, offen: !!window.KURZ_OFFEN, breit: document.documentElement.scrollWidth - innerWidth, w: innerWidth, faelle: FALL.length, obj: OBJ.length })); ok(N + "die neue Seite ist da und passt in die Breite", kopf.kurz && !kopf.offen && kopf.breit <= 0 && kopf.obj > 50, JSON.stringify(kopf));
    /* Überblick */
    const ue = await js(async () => { act("raus"); act("ueberblick"); await new Promise((r) => setTimeout(r, 900)); const t = document.getElementById("tafelR"); return { gr: t.querySelectorAll("details.kuz").length, zu: t.querySelectorAll("details.kuz:not([open])").length, h: t.scrollHeight, leer: innerWidth <= 700 && [...t.querySelectorAll(".uebers>.teil,.uebs")].some((e) => getComputedStyle(e).contentVisibility === "auto"), text: t.innerText.length, mist: /undefined|NaN|\[object/.test(t.innerText) }; });
    ok(N + "Überblick", ue.text > 200 && !ue.mist && !ue.leer && (klein ? ue.gr > 1 && ue.zu === ue.gr : ue.gr === 0), JSON.stringify(ue)); await bild("2-ueberblick");
    if (klein && ue.gr) { let f; /* genau beim Tausch gegen die frischen Daten ist die Zeile weg : noch einmal zielen, wie eine Person ; danach zählt es */ for (let k = 0; ; k++) { f = await bis(stadt); const z = f.locator("#tafelR details.kuz>summary").first(); try { await z.scrollIntoViewIfNeeded({ timeout: 5000 }); await z.tap({ timeout: 5000 }); break; } catch (e) { if (k > 2 || !/not attached|detached|Timeout/.test(e.message)) throw e; await warte(700); } } await warte(300); ok(N + "ein Finger öffnet eine Zeile", (await f.locator("#tafelR details.kuz[open]").count()) === 1); await bild("3-offen"); }
    /* eine Karte, darunter das Gebäude */
    const ka = await js(async () => { act("raus"); S.dt = ""; const d = OBJ.findIndex((o, i) => o.a === "schicht" && WOLIEGT.has(i)); if (d < 0) return null; zumDing(d); await new Promise((r) => setTimeout(r, 700)); const t = document.getElementById("tafelR"), g = t.querySelector('[data-dt="kz-gebaeude"]'); return { karte: !!t.querySelector(".dkarte"), geb: g ? !g.open : null, h: t.scrollHeight, mist: /undefined|NaN|\[object/.test(t.innerText) }; });
    ok(N + "Karte einer Schicht", !!ka && ka.karte && !ka.mist && (klein ? ka.geb === true : ka.geb === null), JSON.stringify(ka)); await bild("4-karte");
    /* Alles finden */
    const f = await bis(stadt); await js(() => act("suche")); await warte(400); await bild("5-suche"); const g0 = await f.locator("#treffer details.kuz").count(); await f.locator("#suche").fill("fuhrpark"); await warte(500); const tr = f.locator("#treffer button", { hasText: "Fuhrpark" }).first(), sicht = await tr.isVisible().catch(() => false); if (sicht) await (klein ? tr.tap() : tr.click()); await warte(800); const wo = await js(() => S.haus);
    ok(N + "„Alles finden“ führt in den Fuhrpark", (klein ? g0 >= 2 : g0 === 0) && sicht && /fuhrpark/.test(wo || ""), `${g0} Gruppen, ${wo}`); await bild("6-fuhrpark");
    /* Vorschau, Simulation, Verlauf, Legende: jede steht und passt */
    for (const [n, b] of [["7-verlauf", "modus:1"], ["8-simulation", "modus:2"], ["9-vorschau", "modus:3"], ["10-legende", "legende"]]) { const r = await js(async (b) => { try { act("zu"); } catch { /* zu */ } act(b); await new Promise((x) => setTimeout(x, 900)); const w = document.getElementById("fenster"), t = w.open ? w : document.getElementById("tafelR"); return { l: t.innerText.length, breit: t.scrollWidth - t.clientWidth, h: t.scrollHeight, mist: /undefined|NaN|\[object/.test(t.innerText) }; }, b); ok(N + n, r.l > 80 && r.breit <= 1 && !r.mist, JSON.stringify(r)); await bild(n); }
    ok(N + "nichts ragt aus der App, kein Fehler, kein fremder Rechner", (await quer()) <= 0 && !s.fremd.length && !s.konsole.some((x) => x.startsWith("pageerror")), [...s.fremd, ...s.konsole.filter((x) => x.startsWith("pageerror"))].join(" | "));
  } catch (e) { rot++; console.log("ROT ", N, String(e.stack || e).slice(0, 600)); }
  await s?.zu?.();
}
await bank.zu(); console.log(`${gut} OK, ${rot} rot`); process.exit(rot ? 1 : 0);
