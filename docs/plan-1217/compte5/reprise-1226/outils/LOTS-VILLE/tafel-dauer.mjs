// LOTS-VILLE (25.12.2026) — La tafel se redessine pendant que le doigt est sur un bouton : l'appui compte quand même (page : seite/tafel-finger.js).
//   BANK_TMP=<dossier> node scripts/zwilling-loest-1224/tafel-finger.mjs --karte <CLES.tsv> --dist <d> [--breite 1440,390]. Base inventée.
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("/home/user/zugn/scripts/planspiel-abnahme-1222/bank.mjs"), { stadtFinden } = await import("/home/user/zugn/scripts/planspiel-direkt-abnahme-1223/stadt.mjs"), { weltFaelle } = await import("/home/user/zugn/scripts/planspiel-abnahme-1222/welt-faelle.mjs");
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false, welt: weltFaelle({}), an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", "zwilling:loest_alles_1224"] }), warte = (ms) => new Promise((r) => setTimeout(r, ms)); let rot = 0; const ja = (n, w, d = "") => { if (!w) rot++; console.log(`${w ? "OK  " : "ROT "} ${n}${d === "" ? "" : " · " + d}`); };
for (const breite of arg("breite", "1440,390").split(",").map(Number)) {
  const s = await bank.sitzung({ drole: "chefin", breite, planspiel: false }), p = s.page; await p.setViewportSize({ width: breite, height: breite < 700 ? 844 : 900 });
  await s.geh("/mein_zwilling"); const K = ':is([data-anker="zentrale.zwilling.mein_zwilling.stadt"], [data-geste="planspiel-reiter-planspiel"]):visible'; await p.waitForSelector(K, { timeout: 90000 }); await s.ruhig(8000); await p.click(K);
  let f = await stadtFinden(p, 240000); const js = async (g, a) => { for (let i = 0; i < 60; i++) { try { f = await stadtFinden(p, 20000); return await f.evaluate(g, a); } catch (e) { if (i > 40) throw e; await warte(150); } } };
  for (let i = 0; i < 90 && !(await js(() => !REST.wird && !!document.querySelector("#tafelR .smart [data-do^=smartZu]"))); i++) await warte(1000); await warte(4000);
  const W = "#tafelR .smart [data-do^=smartZu]", ort = () => f.cadre().locator(W).first().boundingBox(), zu = () => js(() => !!document.querySelector("#tafelR .smart.zu"));
  for (let m = 1; m <= 3; m++) {
    const vor = await zu(), b = await ort(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); const T0 = Date.now(); await p.mouse.down(); await js(() => { window.__k = document.querySelector("#tafelR .smart"); KURZ.neu(); });
    const steht = await js(() => window.__k.isConnected), dauer = Date.now() - T0; await p.mouse.up(); await warte(400); const nach = await zu(), neu = await js(() => !window.__k.isConnected); ja(`${breite} ${m}: der Knopf bleibt unter dem Finger, der Druck zählt, danach ist die Tafel neu`, steht && nach !== vor && neu, JSON.stringify({ steht, vor, nach, neu, dauer }));
  }
  /* Finger bleibt liegen: nach 0,7 s zeichnet sie trotzdem */
  const b = await ort(); await p.mouse.move(b.x + b.width / 2, b.y + b.height / 2); const T0 = Date.now(); await p.mouse.down(); await js(() => { window.__k = document.querySelector("#tafelR .smart"); KURZ.neu(); }); await warte(1000); ja(`${breite}: ein liegender Finger hält sie nicht auf`, await js(() => !window.__k.isConnected)); await p.mouse.up(); await s.zu?.();
}
await bank.zu?.(); console.log(rot ? "ROT: " + rot : "GRÜN"); process.exit(rot ? 1 : 0);
