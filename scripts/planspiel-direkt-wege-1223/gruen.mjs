// C4-ABNAHME-3 · 23.12.2026 — « Alles in Ordnung. » / « Alles läuft » peut-il sortir quand une source de la maison n'est pas lue ?
//   KARTE=<clés.tsv> node …/gruen.mjs <dist>
// L'app montée lit en direct ; ses données (d1, monde inventé) sont rejouées à la page servie, chaque chose mise sur « ok ».
//  A · tout est lu (contre-épreuve : la phrase verte doit sortir) ; B · un manque dans `ng` (form/haeuser.js) ; C · une valeur gardée ; D · une source cachée. La phrase des Baustellen est jugée aussi. 0 vert, 1 rouge, 2 pas de verdict.
import { appStarten, inDerApp, sichtbareStadt } from "./in-der-app.mjs";
const bank = await appStarten(process.argv[2], process.env.KARTE), A = await inDerApp(bank, 1440, "chefin"); if (A.nein) { console.log("KEIN URTEIL:", A.nein.slice(0, 200)); await bank.zu(); process.exit(2); }
const { s } = A, p = s.page;
await s.ctx.addInitScript(() => { window.addEventListener("message", (e) => { const d = e.data; if (d && d.art === "stand") window.__stand = { ...(window.__stand || {}), ...d }; }); });
await p.reload({ waitUntil: "domcontentloaded" }); await p.waitForSelector("nav", { timeout: 60000 }); await s.ruhig(9000); await s.geh("/mein_zwilling");
const K = '[data-geste="planspiel-reiter-planspiel"]'; await p.waitForSelector(K, { timeout: 60000 }); await p.click(K); await p.waitForSelector('.pfh[data-phase="seite"]', { timeout: 60000 });
let direkt = false; for (let i = 0; i < 180 && !direkt; i++) { await p.waitForTimeout(500); direkt = await sichtbareStadt(p).then((f) => f.evaluate(() => window.parent.PSBUEHNE.meta(window).quelle === "direkt")).catch(() => false); }   // die Stadt wird ausgetauscht, wenn neue Daten kommen: jedes Mal neu fassen
if (!direkt) { console.log("KEIN URTEIL: keine direkte Lesung in 90 s"); await s.zu(); await bank.zu(); process.exit(2); }
const spiel = async (fall, min) => {
  const ging = await p.evaluate(({ fall, min }) => {
    const f = document.querySelector(".pfh iframe") || document.querySelector("iframe"), w = f.contentWindow, st = w.__stand; if (!st || !st.d1) return "keine Daten";
    const d = JSON.parse(st.d1); for (const o of d.o) if (o.z === "x" || o.z === "w") o.z = "ok";
    for (const h in d.h) { const H = d.h[h]; if (H.fehlt) continue; H.a = /geht es nicht weiter|noch offen|läuft/.test(H.a) ? "Alles läuft" : ""; H.ng = fall === "B" ? ["Probequelle"] : []; H.x = fall === "C" ? ["Probequelle: Stand von 05:10 Uhr. Neu lesen ging gerade nicht."] : fall === "D" ? ["Probequelle: für dein Profil nicht sichtbar."] : []; }
    d.h.baustelle.a = fall === "A" ? "Keine, 2 haben noch offene Punkte." : "Keine: alle stehen."; if (fall === "C") { d.h.baustelle.a = ""; for (const R of d.h.baustelle.r) R.d = []; }
    w.postMessage({ ...st, d1: JSON.stringify(d), gelesen: new Date(Date.now() + min * 60000).toISOString(), nichtGelesen: [] }, location.origin); return "";
  }, { fall, min }); if (ging) return { nein: ging }; await s.ruhig(4000); await p.waitForTimeout(5000);
  return (await sichtbareStadt(p)).evaluate(() => Object.fromEntries(Object.entries(HAUS).filter(([k, H]) => DATEN.h[k] && k !== "lohn" && !H.modul).map(([, H]) => [H.n, [H.a, (H.ng || []).join(), H.r.filter((r) => r[3].length).length]])));
};
let rot = 0, gruenA = 0; for (const [fall, min] of [["A", 1], ["B", 2], ["C", 3], ["D", 4]]) { const h = await spiel(fall, min); if (h.nein) { console.log("KEIN URTEIL:", h.nein); rot = -1; break; }
  const g = Object.entries(h).filter(([, x]) => /^Alles (in Ordnung|läuft)/.test(x[0])); if (fall === "A") gruenA = g.length; else rot += g.length; const bau = (h["Baustellen, diese Woche"] || [""])[0]; if (/^(Keine|Heute|Gelesen|Nicht|Alles).*(kann|können) diese Woche nicht wie geplant/.test(bau)) { rot += 1; console.log("   FALSCHER SATZ bei den Baustellen ↓"); }
  console.log(`${{ A: "A · alles gelesen", B: "B · in jedem Haus eine Quelle nicht gelesen", C: "C · in jedem Haus ein alter Stand gehalten", D: "D · in jedem Haus eine Quelle verdeckt" }[fall]}: ${g.length} von ${Object.keys(h).length} Häusern grün`); for (const [n, x] of Object.entries(h)) console.log(`   ${n}: „${x[0]}“ ; nicht gelesen: ${x[1] || "nichts"}`); }
await s.zu(); await bank.zu(); console.log(rot > 0 ? `ROT: ${rot} falsche Sätze (grün trotz Lücke, oder Baustellen)` : rot < 0 || !gruenA ? "KEIN URTEIL" : "GRÜN"); process.exit(rot > 0 ? 1 : rot < 0 || !gruenA ? 2 : 0);
