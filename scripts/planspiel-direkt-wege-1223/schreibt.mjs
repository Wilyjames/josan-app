// C4-ABNAHME-3 · 23.12.2026 — un Handgriff écrit-il quelque chose ? Chaque requête d'écriture est attribuée au moment où elle part.
//   KARTE=<clés.tsv> NUR="Leistung abrechnen" node …/schreibt.mjs <dist> [1440|390]
// Vingt secondes la ville ouverte sans rien toucher, puis vingt après le Handgriff. Avec OHNE=1 ORT=/ln/kw52-2026 : le même écran, SANS le Planspiel, dans un autre lancement ; VORHER=/mein_zwilling : en passant d'abord par là.
import { appStarten, inDerApp, sichtbareStadt } from "./in-der-app.mjs";
const [dist, breite = "390"] = process.argv.slice(2), w = +breite, bank = await appStarten(dist, process.env.KARTE);
const zeige = (l) => l.map((x) => `       ${x.methode} ${x.pfad.slice(9)} ${x.body.slice(0, 260)}`).join("\n") || "       nichts";
const toasts = (p) => p.evaluate(() => { window.__t = window.__t || []; if (!window.__o) { window.__o = new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach((n) => { const t = (n.innerText || n.data || "").trim(); if (/angefordert|gesendet|erinnert|gespeichert/i.test(t) && t.length < 200) window.__t.push(t.replace(/\s+/g, " ")); }))); window.__o.observe(document.body, { childList: true, subtree: true, characterData: true }); } return window.__t; });
let ort = process.env.ORT || "";   // OHNE=1 : seulement l'écran ORT sans le Planspiel, sur une base neuve (sinon la première session a déjà tout déclenché)
if (process.env.OHNE) {
const s = await bank.sitzung({ drole: "chefin", breite: w, planspiel: false }); await s.ruhig(15000); await toasts(s.page); await s.page.mouse.click(2, 2); await s.page.waitForTimeout(9000); for (const v of (process.env.VORHER || "").split(",").filter(Boolean)) { await s.geh(v); await s.page.waitForTimeout(20000); } const n = s.schreiben.length; await s.geh(ort); await s.page.waitForTimeout(20000);
console.log(`Ohne Planspiel, ${ort} direkt:\n` + zeige(s.schreiben.slice(n).filter((x) => !/_lesen|_stand|rpc\/(netz|v2|tagesbericht|verlauf_(gez|seite))/.test(x.pfad))), "\n     Meldungen seit der Anmeldung:", (await toasts(s.page)).join(" | ") || "keine");
await s.zu();
} else {
const A = await inDerApp(bank, w, "chefin"), p = A.s.page; let n = A.s.schreiben.length; await toasts(p); await p.waitForTimeout(20000);
console.log("Mit Planspiel, Stadt offen, nichts berührt:\n" + zeige(A.s.schreiben.slice(n).filter((x) => !/_lesen|_stand|rpc\/(netz|v2|tagesbericht|verlauf_(gez|seite))/.test(x.pfad))), "\n     Meldungen:", (await toasts(p)).join(" | ") || "keine");
const st = await sichtbareStadt(p), z = await st.evaluate((r) => { const d = OBJ.findIndex((o) => o.h.some((g) => new RegExp(r).test(g))), q = OBJ[d].h.findIndex((g) => new RegExp(r).test(g)); act(`geste:${d}:${q}`); return OBJ[d].h[q] + " · " + OBJ[d].n; }, process.env.NUR);
n = A.s.schreiben.length; await p.waitForTimeout(20000); ort = await p.evaluate(() => location.pathname);
console.log(`Mit Planspiel, Handgriff „${z}“ → ${ort}:\n` + zeige(A.s.schreiben.slice(n).filter((x) => !/_lesen|_stand|rpc\/(netz|v2|tagesbericht|verlauf_(gez|seite))/.test(x.pfad))), "\n     Meldungen:", (await toasts(p)).join(" | ") || "keine"); await A.s.zu();

}
await bank.zu(); process.exit(0);
