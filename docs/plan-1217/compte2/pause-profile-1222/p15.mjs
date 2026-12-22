const R="/home/user/kopf"; const { bankStarten, KONTEN } = await import(R+"/scripts/planspiel-abnahme-1222/bank.mjs"); const S=process.argv[2];
const b = await bankStarten({ karte: "/home/user/plan/docs/plan-1217/controle/CLES-CONTROLE-H94.tsv", an: ["planspiel:plan_konzept_1222"] });
const nur = process.argv[3] ? process.argv[3].split(",") : KONTEN.map((k) => k.drole).filter((d) => d !== "mitarbeiter");
for (const d of nur) { try { const s = await b.sitzung({ drole: d, breite: +(process.argv[4] || 1440), skala: 1 }), p = s.page; if (s.griff) { console.log("== " + d, "GRIFF", s.griff); await s.zu(); continue; }
  await p.waitForTimeout(6000); await p.evaluate(() => window.PL_SEITE && window.PL_SEITE.frage("platz", true)); await p.waitForTimeout(2500);
  const r = await p.evaluate(() => { const st = window.PL_APP.stunde || {}; const e = document.querySelector(".p22-stadt"); const F = window.PL_APP.faelleLesen ? window.PL_APP.faelleLesen() : null;
    return { ziele: e ? [...e.querySelectorAll('[aria-label="Ziele"] li')].map((x) => x.innerText.replace(/\n+/g, " | ")) : ["KEIN BLOCK"], fuss: e ? (e.innerText.match(/[^\n]*(gemessen|gelesen)[^\n]*/g) || []).slice(0, 3) : [],
      file: F ? F.filter((x) => !x.nichtGemessen).map((x) => `${x.regel}:${x.anzahl || 1}`) : "nicht gelesen", bed: (st.bedingungen || []).map((x) => `${x.key}:${x.nichtGelesen ? "?" : x.fehlt ?? x.anzahl ?? JSON.stringify(x.messung || {}).slice(0, 60)}`), offen: (st.schichten || []).filter((x) => x.stufen && x.stufen[3] !== "ja").length, leer: (st.schichten || []).filter((x) => !x.besetzt).length }; });
  console.log("== " + d); r.ziele.forEach((z) => console.log("  ", z)); console.log("   file", JSON.stringify(r.file)); console.log("   bed", JSON.stringify(r.bed), "offen", r.offen, "leer", r.leer, "fehler", JSON.stringify(s.konsole).slice(0, 160));
  await s.bild(`${S}/${d}.png`); await s.zu(); } catch (e) { console.log("== " + d, "FEHLER", e.message.slice(0, 200)); } }
process.exit(0);
