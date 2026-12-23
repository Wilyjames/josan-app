// C4-ABNAHME-3 · 23.12.2026 — V1 dans l'app montée : au doigt (ou à la molette), atteint-on une chose de la pièce et son Handgriff, avec et sans plein écran ?
//   KARTE=<clés.tsv> [CSS="remède"] [PROFIL=chefin] node …/finger-app.mjs <dist> <dossier> [390|820x1180|1180x820|1440]
// Jamais scrollIntoView : lui bouge aussi ce qu'une personne ne peut pas bouger. 0 vert, 1 rouge, 2 pas de verdict.
import fs from "node:fs";
import path from "node:path";
import { appStarten, inDerApp, groesse, sichtbareStadt } from "./in-der-app.mjs";
const [dist, aus, breite = "390"] = process.argv.slice(2), G = groesse(breite), w = G.w; fs.mkdirSync(aus, { recursive: true });
const bank = await appStarten(dist, process.env.KARTE), A = await inDerApp(bank, w, process.env.PROFIL || "chefin", G);
if (A.nein) { console.log(A.nein); await bank.zu(); process.exit(2); }
const p = A.s.page, h = p.viewportSize().height, finger = G.finger, cdp = await A.s.ctx.newCDPSession(p), E = async (fn, x) => (await sichtbareStadt(p)).evaluate(fn, x); let rot = 0;
const da = (s) => E(([x, h]) => { const e = document.querySelector(x); if (!e) return null; const q = e.getBoundingClientRect(), a = q.x + q.width / 2, y = q.y + q.height / 2, z = document.elementFromPoint(a, y); return z && e.contains(z) && y > 0 && y < h ? { x: a, y } : null; }, [s, h]);
const druck = async (q) => { if (finger) await p.touchscreen.tap(q.x, q.y); else await p.mouse.click(q.x, q.y); await p.waitForTimeout(500); };
const zieh = async () => { const t = await E(() => { const q = document.getElementById("seite").getBoundingClientRect(); return { x: q.x + q.width / 2, y: (Math.max(q.y, 0) + Math.min(q.bottom, innerHeight - 170)) / 2 }; }), y0 = Math.max(200, Math.min(h - 60, t.y + 90));
  if (!finger) { await p.mouse.move(t.x, t.y); await p.mouse.wheel(0, 240); } else { const te = (type, y) => cdp.send("Input.dispatchTouchEvent", { type, touchPoints: y == null ? [] : [{ x: t.x, y }] }); await te("touchStart", y0); for (let k = 1; k <= 10; k += 1) { await te("touchMove", Math.max(6, y0 - 22 * k)); await p.waitForTimeout(16); } await te("touchEnd"); } await p.waitForTimeout(500); };
const holen = async (s) => { for (let i = 0; i < 14; i += 1) { const q = await da(s); if (q) return q; await zieh(); } return da(s); };
for (const voll of [false, true]) {
  await E(() => { S.spielt = false; if (S.haus) act("raus"); window.scrollTo(0, 0); }); await p.waitForTimeout(700);
  if (process.env.CSS) await E((c) => { const s = document.createElement("style"); s.textContent = c; document.head.append(s); }, process.env.CSS);
  if (voll) { const q = await da('#werkzeug [data-do="voll"]'); if (q) await druck(q); await p.waitForTimeout(700); if (!(await E(() => !!(top.document.fullscreenElement || parent.document.fullscreenElement || document.fullscreenElement)))) { rot += 1; console.log(`${w} Vollbild: ${q ? "gedrückt, kein echtes Vollbild" : "Knopf nicht zu treffen"}`); continue; } }
  const z = await E(() => { for (const k of ["fuhrpark", ...Object.keys(HAUS)]) { const h = HAUS[k]; if (!h || h.modul) continue; const i = h.r.findIndex((r) => r[3].some((d) => OBJ[d].h.length)); if (i < 0) continue; act("haus:" + k); return { i, j: h.r[i][3].findIndex((d) => OBJ[d].h.length) }; } return null; }); await p.waitForTimeout(800);
  await E((i) => { if (S.raum !== i) document.querySelector(`#raumtabs [data-raum="${i}"]`).click(); window.scrollTo(0, 0); }, z.i); await p.waitForTimeout(500);
  const sel = await E((x) => (document.querySelector(x) ? x : "#seite [data-ding]"), `#seite [data-ding="${z.i}:${z.j}"]`), d = await holen(sel); if (d) await druck(d); const g = d ? await holen('#seite [data-do^="geste:"]') : null; if (!g) rot += 1;
  await p.screenshot({ path: path.join(aus, `finger-${w}${voll ? "-voll" : ""}.png`) });
  console.log(`${w} × ${h}${voll ? " Vollbild" : ""}: Ding ${d ? "erreicht" : "NICHT erreichbar"}, Handgriff ${g ? "erreicht" : "NICHT erreichbar"}`);
}
await A.s.zu(); await bank.zu(); console.log(rot ? "ROT" : "GRÜN"); process.exit(rot ? 1 : 0);
