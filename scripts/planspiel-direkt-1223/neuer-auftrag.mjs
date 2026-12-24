// C4-LOTS-VILLE · 24.12.2026 — « Neuer Auftrag » dans la vraie app : qui prépare, qui voit le cas, comment les autres l'apprennent, et « 4 von n » quand la carte n'en montre que quatre. Monde inventé.
//   BANK_TMP=<d> node scripts/planspiel-direkt-1223/neuer-auftrag.mjs --dist <dist> --karte <CLES.tsv> [--breiten 1440,390] [--bilder d]     rc 0 = tout vert
import fs from "node:fs"; import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), warte = (ms) => new Promise((r) => setTimeout(r, ms));
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d !== "" ? ` · ${String(d).replace(/\s+/g, " ").slice(0, 700)}` : ""}`); if (!w) rot++; };
const bis = async (f, max = 90000) => { const t = Date.now(); while (Date.now() - t < max) { const x = await f().catch(() => null); if (x) return x; await warte(100); } return null; };
try {
  const bank = await bankStarten({ karte: arg("karte"), an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", "planspiel:neuer_auftrag_1223"], dist: arg("dist") });
  await bank.db.query("INSERT INTO public.zwilling_fakten (id, quelle, herkunft, regel, titel, daten, inhaber, offen, erste_am, letzte_am) VALUES ('ereignis:neuer_auftrag:projekt:0123456789abcdef', 'ereignis', 'neuer_auftrag', 'neuer_auftrag', 'Neuer Auftrag — Baustelle vorbereiten', '{}'::jsonb, ARRAY['projektmanager','fuhrpark'], true, now(), now())");
  for (const breite of String(arg("breiten", "1440,390")).split(",").map(Number)) {
    const N = breite + " · ", s = await bank.sitzung({ drole: "chefin", breite, planspiel: false, skala: arg("bilder") ? 2 : 1 }), p = s.page, K = ':is([data-anker="zentrale.zwilling.mein_zwilling.stadt"], [data-geste="planspiel-reiter-planspiel"]):visible', fehler = []; p.on("pageerror", (e) => fehler.push(String(e.message)));
    const stadt = async () => { for (const f of p.frames()) if (/\/stadt(\.html)?(\?|$)/.test(f.url())) try { if (await f.evaluate(() => window.FERTIG === 1 && window.frameElement.className === "" && !RE.wird)) return f; } catch { /* il part */ } return null; };
    await p.waitForSelector("nav", { timeout: 90000 }); await s.geh("/mein_zwilling"); await p.waitForSelector(K, { timeout: 60000 }); await s.ruhig(6000); await p.click(K);
    const da = await bis(async () => { const g = await stadt(); return g && (await g.evaluate(() => FALL.some((f) => f.id === "neuer-auftrag"))) && g; }); ok(N + "der Fall ist da", !!da); if (!da) { await p.context().close(); continue; }
    await warte(1500); const f = await bis(stadt); await f.evaluate(() => { S.mehr = 0; act("fallId:neuer-auftrag"); }); await warte(900);
    const x = await f.evaluate(() => { const e = document.querySelector("#tafelR .t-mittel"); return { h: e ? e.querySelector("h3").textContent : "", n: e ? e.querySelectorAll(".liste>*,.zeile").length : 0, alle: FALL.find((y) => y.id === "neuer-auftrag").f.fo.length, text: FALL.find((y) => y.id === "neuer-auftrag").f.x, tafel: document.getElementById("tafelR").textContent, quer: document.getElementById("tafelR").scrollWidth - document.getElementById("tafelR").clientWidth }; });
    ok(N + "die Karte sagt, dass sie vier von fünf zeigt", x.h === `Was daran hängt 4 von ${x.alle}` && x.alle === 5, JSON.stringify([x.h, x.n, x.alle])); const m = await f.evaluate(() => { const k = document.querySelector('#tafelR [data-do="mehr"].mehrk'); if (!k) return "kein Mehr dazu"; k.click(); return document.getElementById("tafelR").innerText; }); await warte(600); ok(N + "„Mehr dazu“: wer den Fall sieht, und wie die anderen es erfahren", /Diesen Fall sehen Geschäftsführung, Administrator, Projektleitung und Fuhrpark\. Nicht: Einsatzleitung, Materialwirtschaft und Unterkunft\./.test(m), (/Danach bereiten.*?Schritt bestätigt wird\./s.exec(m) || [m])[0]); ok(N + "nichts läuft quer", x.quer <= 1);
    if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.screenshot({ path: path.join(arg("bilder"), `auftrag-${breite}.png`) }); await f.evaluate(() => { const e = document.querySelector("#tafelR .t-mehr p"); if (e) e.scrollIntoView({ block: "center" }); }); await warte(500); await p.screenshot({ path: path.join(arg("bilder"), `auftrag-${breite}-b.png`) }); }
    // 24.12. : l'étape du Fuhrpark dans la Akte de la vraie app : la chaîne la montre, le oui la pose, la tâche arrive chez le Fuhrpark
    await s.geh("/postfach"); await warte(4000); const ak = p.locator('[data-anker="bau-postfach.akte"]').first(), kas = p.locator('[data-anker="postfach"] .ln-card, [data-anker="postfach"] .ln-item').first(); if (!(await ak.count()) && await kas.count()) { await kas.click(); await warte(1500); }
    if (!(await ak.count())) console.log("     ", p.url(), (await p.locator('[data-anker="postfach"]').first().innerHTML().catch(() => "kein Postfach")).slice(0, 2500));
    if (ok(N + "die Akte lässt sich öffnen", (await ak.count()) > 0) !== false && await ak.count()) {
      await ak.click(); await p.locator('[data-anker="kette.neuer_auftrag.oeffnen"]').click({ timeout: 30000 }); await warte(1500); const st = p.locator('[data-anker="kette.schritt-fahrzeug_bereitstellen"]');
      if (!(await st.count())) { const kn = p.getByRole("button", { name: "Kette vorbereiten" }).first(); if (await kn.count()) await kn.click(); await warte(2500); }
      ok(N + "Akte: der Schritt des Fuhrparks steht da", (await st.count()) > 0 && /7 · Fahrzeug bereitstellen/.test(await st.first().innerText()), (await st.count()) ? await st.first().innerText() : (await p.locator('[data-anker="akte.neuer-auftrag-schirm"]').innerText()));
      if (await st.count()) { await st.first().scrollIntoViewIfNeeded(); await warte(400); if (arg("bilder")) await p.screenshot({ path: path.join(arg("bilder"), `auftrag-${breite}-akte.png`) }); }
    }
    ok(N + "keine Fehler der Seite", !fehler.length, fehler.join(" | ")); await p.context().close();
  }
  await bank.zu();
} catch (e) { rot++; console.log("ROT  " + (e.stack || e)); }
console.log(rot ? `${rot} ROT` : "ALLES GRÜN"); process.exit(rot ? 1 : 0);
