// C4-ABNAHME-3 · 23.12.2026 — dans l'app montée : un Handgriff ouvre-t-il son écran, et retrouve-t-on sa place au retour ?
//   KARTE=<clés.tsv> [PROFIL=chefin] node …/handgriff.mjs <dist> <dossier> [maisons,séparées] [1440|390]
// Une chose ouverte par maison, vrai clic. Rien n'est validé dans l'écran ouvert : on regarde, on revient.
import fs from "node:fs";
import path from "node:path";
import { appStarten, inDerApp, sichtbareStadt } from "./in-der-app.mjs";
const [dist, aus, nur, breite = "1440"] = process.argv.slice(2), PROFIL = process.env.PROFIL || "chefin", w = +breite;
if (!dist || !aus) { console.error("Aufruf: handgriff.mjs <dist> <ordner> [maisons] [breite]"); process.exit(2); }
fs.mkdirSync(aus, { recursive: true });
const bank = await appStarten(dist, process.env.KARTE), A = await inDerApp(bank, w, PROFIL);
if (A.nein) { console.log(A.nein); await bank.zu(); process.exit(2); }
const p = A.s.page, E = async (fn, x) => (await sichtbareStadt(p)).evaluate(fn, x); let rot = 0;
await E(() => { S.spielt = false; });
const haeuser = nur ? nur.split(",") : await E(() => Object.keys(HAUS).filter((k) => !HAUS[k].modul && !/^(ma|bs)\.|^g\d$|^bed\.|^ort\.|^netz$|^kat$/.test(k) && k !== "lohn"));
for (const k of haeuser) {
  const z = await E((h) => { for (const [i, r] of HAUS[h].r.entries()) for (const [j, d] of r[3].entries()) if (OBJ[d].z !== "ok" && OBJ[d].h.length) return { i, j, n: OBJ[d].n, g: OBJ[d].h[0] }; return null; }, k);
  if (!z) { console.log(`     ${k}: kein offenes Ding mit Handgriff`); continue; }
  await E(({ k }) => { act("haus:" + k); }, { k, ...z }); await p.waitForTimeout(800);
  const klick = async (sel) => { const q = await E((s) => { const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: "center", behavior: "instant" }); const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; }, sel); if (!q) return false; if (w < 700) await p.touchscreen.tap(q.x, q.y); else await p.mouse.click(q.x, q.y); return true; };
  await klick(`#raumtabs [data-raum="${z.i}"]`); await p.waitForTimeout(400);
  await klick(`#seite [data-ding="${z.i}:${z.j}"]`); await p.waitForTimeout(400);
  const vorher = await p.evaluate(() => location.pathname + location.search), t = Date.now();
  if (!(await klick('#seite [data-do^="geste:"]'))) { rot += 1; console.log(`ROT  ${k}: „${z.g}“ ist nicht zu treffen`); continue; }
  let weg = false; while (Date.now() - t < 6000 && !weg) { await p.waitForTimeout(100); weg = await p.evaluate((v) => !document.querySelector(".pfh") || location.pathname + location.search !== v, vorher); }
  if (!weg) { const m = await E(() => (document.getElementById("toast") || {}).innerText || ""); rot += 1; console.log(`ROT  ${k}: „${z.g}“ öffnet nichts. Die Seite sagt: „${m.replace(/\s+/g, " ")}“`); if (rot === 1) await p.screenshot({ path: path.join(aus, `${k}-${w}-nichts.png`) }); continue; }
  await A.s.ruhig(8000); const da = await p.evaluate(() => ({ ort: location.pathname + location.search, rahmen: !!document.querySelector(".pfh"), titel: (document.querySelector("main h1,main h2,h1,h2") || {}).innerText || "" })), ms = Date.now() - t;
  await p.screenshot({ path: path.join(aus, `${k}-${w}-offen.png`) });
  if (da.rahmen) { rot += 1; console.log(`ROT  ${k}: „${z.g}“ → ${da.ort}, aber das Planspiel liegt noch darüber`); }
  let retour = 0; for (; retour < 5; retour += 1) { if (retour && await p.evaluate(() => location.pathname.startsWith("/mein_zwilling"))) break; await p.evaluate(() => history.back()); await p.waitForTimeout(1200); }   // une case ouverte se ferme d'abord, puis l'écran
  let wieder = await p.$(".pfh"); const vonSelbst = !!wieder; if (!wieder) { const K = '[data-geste="planspiel-reiter-planspiel"]'; if (await p.waitForSelector(K, { timeout: 15000 }).then(() => true, () => false)) { await p.click(K); wieder = true; } }
  if (!wieder || !(await p.waitForSelector('.pfh[data-phase="seite"]', { timeout: 60000 }).then(() => true, () => false))) { rot += 1; const r = await p.evaluate(() => ({ ort: location.pathname + location.search, phase: (document.querySelector(".pfh") || { dataset: {} }).dataset.phase || "kein Rahmen", text: document.body.innerText.replace(/\s+/g, " ").slice(0, 200) })); await p.screenshot({ path: path.join(aus, `${k}-${w}-zurueck.png`) }); console.log(`ROT  ${k}: → ${da.ort} ; zurück: das Planspiel kommt nicht wieder (${r.ort}, ${r.phase}, von selbst: ${vonSelbst}) ${r.text}`); break; }
  await p.waitForTimeout(1200); const ort = await E(() => ({ h: S.haus || "", r: S.raum }));
  const gut = ort.h === k && ort.r === z.i; if (!gut) rot += 1;
  console.log(`${gut && !da.rahmen ? "ok  " : "ROT "} ${k}: „${z.g}“ → ${da.ort} (${da.titel.replace(/\s+/g, " ").slice(0, 50)}, ${ms} ms) ; zurück mit ${retour} Schritt(en), ${vonSelbst ? "von selbst" : "über den Reiter"}: ${ort.h || "Stadt"}, Raum ${ort.r + 1}${gut ? "" : ` statt ${k}, Raum ${z.i + 1}`}`);
}
await A.s.zu(); await bank.zu(); console.log(rot ? `ROT: ${rot}` : "GRÜN"); process.exit(rot ? 1 : 0);
