// S2-HANDELN · 23.12.2026 — L'EINSATZLEITUNG RÈGLE POUR DE VRAI DEPUIS LE LEITWERK (ordre du Chef, 14:53) : l'app entière montée, la vraie page, la base INVENTÉE.
// Maison → un délai changé → « In der App übernehmen » → la feuille montre avant et après → Ja → écrit au serveur → « Rückgängig » → l'ancienne valeur. Soll et Abläufe : non.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/einsatz-uebernehmen-live.mjs --karte <CLES.tsv> [--breiten 1440,390,360] [--bilder d]     rc 0 = tout vert
import fs from "node:fs"; import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs");
const warte = (ms) => new Promise((r) => setTimeout(r, ms)); let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${String(d).replace(/\s+/g, " ").slice(0, 420)}` : ""}`); if (!w) rot++; return w; };
const bis = async (f, max = 20000) => { const t = Date.now(); while (Date.now() - t < max) { const x = await f().catch(() => null); if (x) return x; await warte(80); } return null; };
const AN = ["planspiel:fassung_1223", "planspiel:fassung_einstellen_1223", "planspiel:fassung_alle_profile_1223", "planspiel:rechte_1223"];
try {
  const bank = await bankStarten({ karte: arg("karte"), an: AN, dist: arg("dist") }), db = bank.db;
  await db.exec("insert into public.role_permissions (rolle, permission) select r::public.rolle, 'planspiel.' || p from unnest(array['administrator', 'geschaeftsfuehrung', 'einsatzleiter']) r, unnest(array['lesen', 'simulieren', 'einstellen']) p on conflict do nothing");
  const fristen = async () => Object.fromEntries((await db.query("select art || '.' || element k, wert::float w from public.zwilling_frist where aktiv and portee = 'firma'")).rows.map((r) => [r.k, r.w]));
  const soll = async () => JSON.stringify((await db.query("select ziel, wert from public.zwilling_soll where aktiv order by 1")).rows);
  for (const breite of String(arg("breiten", "1440,390,360")).split(",").map(Number)) {
    const N = breite + " · ", s = await bank.sitzung({ drole: "einsatzleiter", breite, planspiel: false, skala: arg("bilder") ? 2 : 1 }), p = s.page, K = '[data-geste="planspiel-reiter-planspiel"]';
    await p.waitForSelector("nav", { timeout: 90000 }); await s.geh("/mein_zwilling"); await p.waitForSelector(K, { timeout: 60000 }); await s.ruhig(6000); await p.click(K);
    const stadt = async () => { for (const f of p.frames()) if (/\/stadt(\.html)?(\?|$)/.test(f.url())) try { if (await f.evaluate(() => window.FERTIG === 1 && window.frameElement.className === "")) return f; } catch { /* il part */ } return null; };
    if (!(await bis(stadt, 90000))) throw new Error("die Stadt steht nicht"); await s.ruhig(20000); await warte(3000);
    const js = async (f, a) => (await bis(stadt)).evaluate(f, a), bild = async (n) => { if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.screenshot({ path: path.join(arg("bilder"), `einsatz-${breite}-${n}.png`) }); } };
    const da = await bis(() => js(() => { const g = RE.ei.g || {}, z = []; for (const h of Object.keys(g)) (g[h].l || []).forEach((q, i) => z.push([h, i, q[18] || "", q[14], q[3], q[4], q[0], q[7], q[8]])); return z.length ? { z, geht: EINAPP.geht(), einst: EINST.da } : null; }), 60000);
    if (!ok(N + "die Häuser haben Einstellungen", !!da, da && `${da.z.length} Zeilen, ganze Liste ${da.einst}`)) continue;
    ok(N + "jede Zeile trägt ihre Kennung", da.z.every((q) => q[2]), da.z.filter((q) => !q[2]).slice(0, 3).join()); ok(N + "die Seite bietet „In der App übernehmen“ an", da.geht === true);
    const offen = da.z.filter((q) => q[3]), sorte = (q) => q[2].split(".")[0]; ok(N + "frei sind nur Fristen, Vertretung, Zuständigkeit und Verteilung", offen.length > 0 && offen.every((q) => ["frist", "vertretung", "traeger", "verteilung"].includes(sorte(q))), [...new Set(offen.map(sorte))].join());
    const ziel = offen.find((q) => sorte(q) === "frist" && typeof q[5] === "number"); if (!ok(N + "eine Frist zum Ändern", !!ziel, ziel && ziel[2])) continue;
    const [haus, i, id, , , alt, name, min] = ziel, neu = alt - 1 >= (min ?? 1) ? alt - 1 : alt + 1, k = id.slice(6), vor = await fristen(), sollVor = await soll();
    const kn = await bis(() => js(([haus, i, neu]) => { act("modus:0"); S.einst = haus; S.ein[haus] = { [i]: neu }; act("einstJa"); const f = document.getElementById("fenster"); return f.innerText.includes("In der App übernehmen") ? f.innerText : null; }, [haus, i, neu]), 8000);
    if (!ok(N + "der Knopf steht im Fenster", !!kn, kn || name)) continue; await bild("1-seite");
    const kb = await (await bis(stadt)).locator('[data-do="einApp:haus"]').boundingBox(); ok(N + "der Knopf ist groß genug", kb.height >= 40, kb.height);
    await (await bis(stadt)).locator('[data-do="einApp:haus"]').click(); const auf = await p.waitForSelector("[data-pfe] [data-e22-uebernehmen]", { timeout: 30000 }).catch(() => null), t = await p.locator("[data-pfe]").first().innerText().catch(() => "");
    if (!ok(N + "die App zeigt alt und neu, noch ist nichts geschrieben", !!auf && t.includes(String(alt)) && t.includes(String(neu)) && (await fristen())[k] === vor[k], t)) continue; await bild("2-app");
    ok(N + "nichts läuft quer", await p.evaluate(() => { const d = document.querySelector("[data-pfe]"); return d.scrollWidth <= d.clientWidth && document.documentElement.scrollWidth <= innerWidth; }));
    await p.locator("[data-e22-uebernehmen]").click(); ok(N + `Ja: am Server steht ${neu} statt ${alt}`, !!(await bis(async () => (await fristen())[k] === neu)), `${id}: ${(await fristen())[k]}`); await warte(800); await bild("3-fertig");
    const wer = (await db.query("select p.drole from public.zwilling_frist f join public.profiles p on p.id = f.geaendert_von where f.aktiv and f.portee = 'firma' and f.art || '.' || f.element = $1", [k])).rows[0]; ok(N + "gespeichert von der Einsatzleitung", (wer || {}).drole === "einsatzleiter", JSON.stringify(wer));
    await p.locator("[data-pfe] button", { hasText: "Rückgängig" }).first().click(); ok(N + "Rückgängig: der alte Wert gilt wieder", !!(await bis(async () => ((await fristen())[k] ?? null) === (vor[k] ?? null))), `${vor[k]} → ${(await fristen())[k]}`);
    ok(N + "alles andere ist unverändert", JSON.stringify(await fristen()) === JSON.stringify(vor) && (await soll()) === sollVor); await p.locator("[data-pfe] .psd-blatt-fuss button").last().click(); await bis(async () => (await p.locator("[data-pfe]").count()) === 0, 5000);
    // la page envoie quand même un Soll : l'app le dit, rien ne s'écrit
    await js(() => window.parent.eval("(m) => parent.postMessage(m, location.origin)")({ kanal: "josan-planspiel", v: 1, ruf: "t1", art: "einstellen", grund: "Übung", werte: [{ id: "soll.gesamt", wert: 90, vorher: 95, text: "90 %" }] }));
    const nein = await bis(async () => { const x = await p.locator("[data-pfe]").first().innerText(); return /nur der Administrator/.test(x) && x; }); ok(N + "Soll: nur der Administrator, kein Knopf", !!nein && !(await p.locator("[data-e22-uebernehmen]").count()) && (await soll()) === sollVor, nein); await bild("4-soll");
    await s.zu?.();
  }
  await bank.zu();
} catch (e) { rot++; console.log("ROT ", e.stack || e); }
console.log(`${rot} rot`); process.exit(rot ? 1 : 0);
