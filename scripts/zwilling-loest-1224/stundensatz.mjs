// LOTS-VILLE (25.12.2026) — Maison Lohn, « Prüfung » : deux taux l'un après l'autre dans la même fenêtre (le bouton reste tant qu'il en manque), puis « Rückgängig ». La base est relue.
//   BANK_TMP=<dossier> node scripts/zwilling-loest-1224/stundensatz.mjs --karte <CLES.tsv> --dist <d> [--bilder d] [--breite 1440,390]     rc 0 = tout vert.
import fs from "node:fs"; import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), { stadtFinden } = await import("../planspiel-direkt-abnahme-1223/stadt.mjs"), { weltFaelle } = await import("../planspiel-abnahme-1222/welt-faelle.mjs");
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${String(d).replace(/\s+/g, " ").slice(0, 420)}` : ""}`); if (!w) rot++; }, warte = (ms) => new Promise((r) => setTimeout(r, ms)), J = (v) => (typeof v === "string" ? JSON.parse(v) : v);
for (const breite of arg("breite", "1440,390").split(",").map(Number)) {
  const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false, welt: weltFaelle({}), an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", "zwilling:loest_alles_1224", "josan:wily_plattform_1224", "zwilling:dossier_1225", "zwilling:lohn_kette_1223"] });
  const s = await bank.sitzung({ drole: "chefin", breite, planspiel: false }), p = s.page, N = `${breite} `; await p.setViewportSize({ width: breite, height: breite < 700 ? 844 : 900 });
  const bild = async (n) => { if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.screenshot({ path: path.join(arg("bilder"), `satz-${breite}-${n}.png`) }); } };
  const saetze = async () => { const r = (await bank.db.query("select value from public.app_state where key = 'state:lohnkonditionen'")).rows[0]; return r ? J(r.value).filter((k) => k.art === "grundlohn" && !k.zurueckgenommen).length : 0; };   // zurückgenommen bleibt als Zeile stehen, mit Zeit und Name
  try {
    await s.geh("/mein_zwilling"); const K = ':is([data-anker="zentrale.zwilling.mein_zwilling.stadt"], [data-geste="planspiel-reiter-planspiel"]):visible'; await p.waitForSelector(K, { timeout: 90000 }); await s.ruhig(8000); await p.click(K);
    let f = await stadtFinden(p, 240000); const js = async (g, a) => { for (let i = 0; i < 80; i++) { try { f = await stadtFinden(p, 20000); return await f.evaluate(g, a); } catch (e) { if (i > 60) throw e; await warte(200); } } };
    for (let i = 0; i < 120 && !(await js(() => LOESEN.da() && !REST.wird && !!REST.lohn)); i++) await warte(1000);
    await js(() => act("lohnS:" + REST.lohn.s.findIndex((x) => x.id === "pruefung")));
    const lage = () => js(() => { const l = [...document.querySelectorAll("#fenster [data-loes]")].filter((e) => !e.hidden); return { t: l.map((e) => e.innerText.replace(/\s+/g, " ")).join(" || "), satz: l.some((e) => [...e.querySelectorAll("[data-do^='loesung:']")].some((b) => /Stundensatz/.test(b.innerText))), zurueck: l.some((e) => e.querySelector("[data-do^='loesungZurueck']")) }; }), bis = async (w, ms) => { let z = await lage(); for (const t = Date.now(); Date.now() - t < ms && !w(z);) { await warte(300); z = await lage(); } return z; };
    let z = await bis((x) => x.satz, 20000); await warte(1500); ok(N + "der Knopf ist da", z.satz, z.t); if (!z.satz) continue; const S0 = await saetze();
    for (const [i, wert] of [[1, 20], [2, 21]]) {
      await js(() => [...document.querySelectorAll("#fenster [data-do^='loesung:']")].find((b) => /Stundensatz/.test(b.innerText)).click()); for (let k = 0; k < 40 && await js(() => { const e = document.querySelector("#fenster [data-loes] select"); return !e || ![...e.options].some((o) => o.value); }); k++) await warte(250);
      await js((w) => { for (const e of document.querySelectorAll("#fenster [data-loes] select")) { e.value = [...e.options].find((x) => x.value && x.value !== "alle").value; e.dispatchEvent(new Event("change", { bubbles: true })); } for (const e of document.querySelectorAll("#fenster [data-loes] input")) { e.value = String(w); e.dispatchEvent(new Event("input", { bubbles: true })); } document.querySelector('#fenster [data-do="loesungJa"]').click(); }, wert);
      z = await bis((x) => x.zurueck && !/nachgelesen/.test(x.t), 40000); await warte(3000); z = await lage(); await bild(`${i}-getan`); const n = await saetze(); ok(N + `Satz ${i} steht in der Basis`, n === S0 + i, `${S0} → ${n}`); ok(N + `Satz ${i}: Ergebnis und Rückgängig stehen da`, z.zurueck && /1 Stundensatz eingetragen/.test(z.t), z.t); ok(N + `Satz ${i}: es fehlen noch welche, der Knopf ist wieder da`, z.satz, z.t); if (!z.satz) break;
    }
    const vor = await saetze(); await js(() => document.querySelector("#fenster [data-do^='loesungZurueck']").click()); z = await bis((x) => /wieder entfernt/.test(x.t), 30000); await warte(2500); z = await lage(); await bild("3-zurueck"); ok(N + "Rückgängig nimmt den letzten Satz weg", (await saetze()) === vor - 1, z.t); ok(N + "und der Knopf ist da", z.satz);
    const laut = s.konsole.filter((x) => x.startsWith("pageerror")); ok(N + "keine Fehler", !laut.length, laut.join(" | "));
  } catch (e) { ok(N + "läuft durch", false, e.message); } finally { await s.zu?.(); await bank.zu?.().catch(() => {}); }
}
console.log(rot ? "ROT: " + rot : "GRÜN"); process.exit(rot ? 1 : 0);
