// K5, défaut vu par K10 (AU-5.16, AU-10.C11) : une note écrite, une note lue ou un retour dans une AUTRE session se voit sans recharger la page.
// Usage : node scripts/planspiel-ville-passation-1222/audit-frisch.mjs <clés.tsv> <dossier des images>
import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";

const [karte, aus = "."] = process.argv.slice(2), bank = await bankStarten({ karte, an: ["planspiel:ville_passation_1222"] });
const fehler = [], ok = (n, w, d = "") => { console.log(`${w ? "OK  " : "ROT "} ${n}${d ? ` — ${d}` : ""}`); if (!w) fehler.push(n); };
const auf = async (drole, breite = 1440) => { const s = await bank.sitzung({ drole, breite, skala: 2 }); s.page.setDefaultTimeout(20000); await s.page.emulateMedia({ reducedMotion: "reduce" }); return s; };
const rein = async (s, id) => { const k = await s.klick(id); if (k !== true) await s.page.evaluate((i) => window.PL_SEITE.innen(i), id); await s.page.waitForSelector(".pli .vp-lift", { timeout: 40000 }); return k; };
const text = async (s, w = ".pli .vp-oben") => (await s.text(w)).replace(/\s+/g, " ");
const foto = async (s, n) => { const v = s.page.viewportSize(); await s.page.setViewportSize({ ...v, height: 3200 }); await s.page.waitForTimeout(400); const clip = await s.page.evaluate(() => { const e = document.querySelector(".pli .vp-oben"); e.scrollIntoView({ block: "start" }); let r = e.getBoundingClientRect(), o = r.top, u = r.bottom; for (let q = e.parentElement; q; q = q.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(q).overflowY)) { const z = q.getBoundingClientRect(); o = Math.max(o, z.top); u = Math.min(u, z.bottom); } return { x: r.left, y: Math.max(0, o), width: r.width, height: Math.max(50, Math.min(innerHeight, u) - Math.max(0, o)) }; }); await s.page.screenshot({ path: `${aus}/${n}.png`, clip }); await s.page.setViewportSize(v); await s.page.waitForTimeout(200); };
const warten = async (s, r, ms) => { const t0 = Date.now(); while (Date.now() - t0 < ms) { if (r.test(await text(s))) return Math.round((Date.now() - t0) / 1000); await s.page.waitForTimeout(1000); } return null; };
try {
  const m = await auf("material"), f = await auf("fuhrpark"); await rein(m, "prof.fuhrpark"); await rein(f, "prof.fuhrpark");
  ok("départ : aucune note", /Noch keine Notiz geschrieben/.test(await text(m)), (await text(m)).slice(0, 300));
  await f.page.locator(".pli .vp-notiz textarea").first().fill("Bus 5 steht in der Werkstatt (Übung)."); await f.page.locator(".pli .vp-notiz [data-anker='tagesbericht.uebergabe.speichern']").first().click();
  let n = await warten(m, /1 Notiz geschrieben/, 60000); ok("la suppléante voit la note écrite ailleurs, bâtiment resté ouvert", n != null, `${n} s`);
  await m.page.locator(".pi-leiste .pi-knopf").first().click(); await m.page.waitForTimeout(600); await rein(m, "prof.material");
  await m.page.locator(".pli .vp-notiz [data-anker='tagesbericht.uebergabe.quittieren']").first().click();
  n = await warten(f, /Die Vertretung hat die Notiz gelesen/, 60000); ok("le titulaire voit « gelesen » écrit ailleurs", n != null, `${n} s`);
  // l'absence finit plus tôt ; la suppléante quitte la ville et y revient, sans recharger la page
  await bank.db.query("update public.tagesbericht_fenster set von = current_date - 4, bis = current_date - 1");
  n = await warten(f, /Zurück im Dienst/, 60000); ok("le titulaire voit son retour, bâtiment resté ouvert", n != null, `${n} s`); await foto(f, "frisch-zurueck-1440");
  await m.geh("/plan"); await m.page.waitForTimeout(1500); await m.geh("/mein_zwilling"); await m.page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]'); if (!(await m.page.locator(".ps1215").count())) await m.page.click('[data-geste="planspiel-reiter-planspiel"]');
  await m.page.waitForFunction(() => window.PL_BEREIT === true && window.PL_APP && window.PL_APP.lesen); await m.ruhig(20000); await rein(m, "prof.fuhrpark");
  await m.page.waitForTimeout(8000); const t = await text(m); ok("la suppléante, ville quittée puis rouverte : elle ne porte plus rien (plus « Läuft »)", t.length > 50 && !/Läuft|Jetzt trägt es Material/.test(t), t.slice(0, 400));
  for (const [s, w] of [[m, "suppléante"], [f, "titulaire"]]) { ok(`console ${w}`, !s.konsole.some((x) => /pageerror|React/i.test(x)), s.konsole.filter((x) => /pageerror|React/i.test(x)).join(" | ")); await s.zu(); }
} catch (e) { ok("déroulé complet", false, String((e && e.stack) || e).slice(0, 600)); } finally { await bank.zu(); }
console.log(fehler.length ? `${fehler.length} ROT` : "TOUT OK"); process.exit(fehler.length ? 1 : 0);
