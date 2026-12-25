// LOTS-VILLE (25.12.2026, ordre du Chef 23:08) — les boutons « Jetzt lösen » sur la carte d'une chose, au cas ouvert et au Gebäude : là, visibles, un seul bouton plein ; l'un d'eux est pressé et l'état s'écrit à la même place.
//   BANK_TMP=<dossier> node scripts/zwilling-loest-1224/orte.mjs --karte <CLES.tsv> --dist <d> [--bilder d]      rc 0 = tout vert. Base inventée.
import fs from "node:fs"; import path from "node:path";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }; process.env.TZ = "Europe/Berlin";
const { bankStarten } = await import("../planspiel-abnahme-1222/bank.mjs"), { stadtFinden } = await import("../planspiel-direkt-abnahme-1223/stadt.mjs"), { weltFaelle } = await import("../planspiel-abnahme-1222/welt-faelle.mjs");
const bank = await bankStarten({ karte: arg("karte"), dist: arg("dist"), bauen: false, welt: weltFaelle({}), an: ["planspiel:fassung_1223", "planspiel:fassung_alle_profile_1223", "zwilling:loest_alles_1224"] });
let rot = 0; const ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` · ${String(d).slice(0, 300)}` : ""}`); if (!w) rot++; return w; }, warte = (ms) => new Promise((r) => setTimeout(r, ms));
for (const breite of [1440, 390]) {
  const s = await bank.sitzung({ drole: "chefin", breite, planspiel: false }), p = s.page; await p.setViewportSize({ width: breite, height: breite < 700 ? 844 : 900 });
  const bild = async (n) => { if (arg("bilder")) { fs.mkdirSync(arg("bilder"), { recursive: true }); await p.screenshot({ path: path.join(arg("bilder"), `loest-${breite}-${n}.png`) }); } };
  await s.geh("/mein_zwilling"); const K = ':is([data-anker="zentrale.zwilling.mein_zwilling.stadt"], [data-geste="planspiel-reiter-planspiel"]):visible'; await p.waitForSelector(K, { timeout: 90000 }); await s.ruhig(8000); await p.click(K);
  let f = await stadtFinden(p, 240000); const js = async (g, a) => { for (let i = 0; i < 60; i++) { try { f = await stadtFinden(p, 20000); return await f.evaluate(g, a); } catch (e) { if (i > 40) throw e; await warte(150); } } };
  for (let i = 0; i < 90 && !(await js(() => LOESEN.da() && !REST.wird)); i++) await warte(1000);
  const orte = await js(() => { const h = Object.keys(HAUS).find((x) => STAU.haus(x).u.some((q) => q.u === "beleg")), q = STAU.haus(h).u.find((x) => x.u === "beleg"); return { karte: "dingX:" + q.l[0], fall: "fallId:" + (faelle().find((x) => KLAR.sorte(x) === "nachweis") || faelle()[0]).id, haus: "haus:" + h }; });
  for (const [n, ruf] of Object.entries(orte)) {
    await js((r) => { const w = document.getElementById("fenster"); if (w.open) w.close(); act("modus:0"); act("ueberblick"); act(r); }, ruf); let z = null;
    for (let i = 0; i < 40; i++) { z = await js(() => { const t = document.getElementById("tafelR"), l = [...t.querySelectorAll(".loes:not([hidden])")].filter((e) => e.checkVisibility()), voll = [...t.querySelectorAll("button")].filter((b) => b.checkVisibility() && getComputedStyle(b).backgroundColor === "rgb(97, 235, 197)").map((b) => b.innerText.trim()); return { zonen: l.length, knoepfe: l.flatMap((e) => [...e.querySelectorAll("button")].map((b) => b.innerText.trim())), voll, breit: l.every((e) => { const a = e.getBoundingClientRect(); return a.left >= -1 && a.right <= innerWidth + 1; }) }; }); if (z.zonen === 1 && z.knoepfe.length && i > 2) break; await warte(300); }   /* erst wenn die alte Tafel ausgeblendet ist */
    ok(`${breite} ${n} : die Knöpfe stehen da, im Bild`, z.zonen === 1 && z.knoepfe.length > 0 && z.breit, JSON.stringify(z)); ok(`${breite} ${n} : höchstens ein voller Knopf in der Tafel`, z.voll.length <= 1, z.voll.join(" | "));
    await js(() => { const e = document.querySelector("#tafelR .loes:not([hidden])"); if (e) e.scrollIntoView({ block: "center" }); }); await warte(500); await bild(n);
  }
  if (breite === 1440) { await js((r) => { act("ueberblick"); act(r); }, orte.karte); await warte(1500); const vor = await js(() => { const b = document.querySelector("#tafelR .loes-ja"); if (b) b.click(); return b ? b.innerText : ""; }); await warte(1200); await js(() => { const j = document.querySelector('#tafelR [data-do="loesungJa"]'); if (j) j.click(); }); let t = ""; for (let i = 0; i < 40 && !t; i++) { await warte(500); t = await js(() => (document.querySelector("#tafelR .loes.fertig") || {}).innerText || ""); }
    ok("Karte : gedrückt, der Stand steht am selben Platz", !!vor && !!t, `${vor} → ${t.replace(/\s+/g, " ")}`); await bild("karte-getan"); }
  await s.zu?.();
}
await bank.zu?.(); console.log(rot ? "ROT: " + rot : "GRÜN"); process.exit(rot ? 1 : 0);
