// LOTS-VILLE (25.12.2026) — Une question à Wily pendant que la ville est remplacée par une lecture plus neuve : la réponse arrive quand même, à sa place.
//   BANK_TMP=<dossier> node scripts/zwilling-loest-1224/wily-tausch.mjs --karte <CLES.tsv> --dist <d> [--breite 1440,390] [--male 3]. Base inventée.
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), { stadtFinden } = await import("../planspiel-direkt-abnahme-1223/stadt.mjs"), { weltFaelle } = await import("../planspiel-abnahme-1222/welt-faelle.mjs");
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false, welt: weltFaelle({}), an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", "zwilling:loest_alles_1224"] }), warte = (ms) => new Promise((r) => setTimeout(r, ms)); let rot = 0;
for (const breite of arg("breite", "1440,390").split(",").map(Number)) {
  const s = await bank.sitzung({ drole: "chefin", breite, planspiel: false }), p = s.page; await p.setViewportSize({ width: breite, height: breite < 700 ? 844 : 900 });
  await s.geh("/mein_zwilling"); const K = ':is([data-anker="zentrale.zwilling.mein_zwilling.stadt"], [data-geste="planspiel-reiter-planspiel"]):visible'; await p.waitForSelector(K, { timeout: 90000 }); await s.ruhig(8000); await p.click(K);
  let f = await stadtFinden(p, 240000); const js = async (g, a) => { for (let i = 0; i < 60; i++) { try { f = await stadtFinden(p, 20000); return await f.evaluate(g, a); } catch (e) { if (i > 40) throw e; await warte(150); } } };
  for (let i = 0; i < 90 && !(await js(() => LOESEN.da() && !REST.wird && !!document.querySelector(".sm-fragen button"))); i++) await warte(1000); await warte(3000);
  // La réponse de l'app est retenue jusqu'à ce que la ville neuve soit devant : c'est le cas qui se perdait, sans attendre le hasard.
  for (let m = 1; m <= +arg("male", 3); m++) {
    await js(() => { act("smartAntwZu"); window.__alt = 1; window.__halt = (e) => { if (e.data && e.data.art === "josan-hier-stand" && e.data.stand !== "liest") { e.stopImmediatePropagation(); (parent.__post = parent.__post || []).push(e.data); } }; addEventListener("message", window.__halt, true); });
    await js(() => act("smartFrage:1")); await warte(300); await s.klingel("state:antraege");
    let neu = false; for (let i = 0; i < 120 && !neu; i++) { await warte(500); neu = !(await js(() => window.__alt === 1)); }
    const vor = await js(() => ({ t: (document.getElementById("smartAntwort") || {}).innerText || "", z: JOSANHIER.stand && JOSANHIER.stand.stand })), gehalten = await p.evaluate(() => JSON.stringify([...document.querySelectorAll("iframe")].map((f) => { try { return [f.className, (f.contentWindow.parent.__post || []).map((d) => d.nr + d.stand)]; } catch { return 0; } }))); if (arg("laut")) console.log("   ", JSON.stringify(vor).slice(0, 200), gehalten);
    await p.evaluate(() => { for (const f of document.querySelectorAll("iframe")) { try { if (/\/stadt\.html/.test(f.contentWindow.location.pathname) && f.className === "") for (const d of window.__post || []) f.contentWindow.postMessage(d, location.origin); } catch { /* fremd */ } } window.__post = []; });
    let a = ""; for (let i = 0; i < 30; i++) { a = await js(() => (document.getElementById("smartAntwort") || {}).innerText || ""); if (/Quelle/.test(a)) break; await warte(500); }
    const gut = neu && /Quelle/.test(a); if (!gut) rot++; console.log(`${gut ? "OK  " : "ROT "} ${breite} ${m}: Stadt getauscht ${neu} · ${a.replace(/\s+/g, " ").slice(0, 160)}`);
  }
  await s.zu?.();
}
await bank.zu?.(); console.log(rot ? "ROT: " + rot : "GRÜN"); process.exit(rot ? 1 : 0);
