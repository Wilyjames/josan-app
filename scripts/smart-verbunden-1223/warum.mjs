// S4-VERBUNDEN · 23.12.2026 — « WARUM? » DANS L'APP MONTÉE : Rentabilität et Zahlen-Cockpit, au bouton et à l'appui long (base inventée).
//   BANK_TMP=<d> node scripts/smart-verbunden-1223/warum.mjs --karte <CLES-PROD.tsv> --bilder <d> [--breite 360]
import path from "node:path"; import { bankStarten } from "../planspiel-abnahme-1222/bank.mjs";
const arg = (n, d) => { const i = process.argv.indexOf("--" + n); return i < 0 ? d : process.argv[i + 1]; }, breite = Number(arg("breite", 360));
let rot = 0; const ok = (n, w, m = "") => { if (!w) rot++; console.log(w ? "ok  " : "ROT ", n, m); };
const bank = await bankStarten({ karte: arg("karte"), an: ["josan:zwilling_eins_1223"] }), s = await bank.sitzung({ drole: "chefin", breite, planspiel: false }), p = s.page, F = []; p.on("pageerror", (e) => F.push(e.message.slice(0, 200)));
for (const [n, ort, sel] of [["gfcockpit", "/gfcockpit", '[data-anker="gf.gesamtlage"]'], ["rentab", "/rentab", ".tablewrap, table"]]) try {
  await s.geh(ort); await s.ruhig(12000); const k = p.locator('[data-anker="herkunft.knopf"]').filter({ visible: true });
  const da = p.locator(`${sel} >> xpath=ancestor-or-self::*[.//*[@data-anker="herkunft.knopf"]][1] >> [data-anker="herkunft.knopf"]`).first(); await da.waitFor({ timeout: 20000 }); await da.scrollIntoViewIfNeeded();
  const lang = await da.evaluate((b) => new Promise((gut) => { const w = b.closest(".hk-zeile"), el = w ? w.parentElement.querySelector(w.parentElement.querySelector("tfoot") ? "tfoot td:nth-last-child(2)" : ".koo-zahl") : b.closest(".hk-wrap").parentElement, o = { bubbles: true, pointerType: "touch", clientX: 5, clientY: 5 }; el.dispatchEvent(new PointerEvent("pointerdown", o)); setTimeout(() => { el.dispatchEvent(new PointerEvent("pointerup", o)); setTimeout(() => gut(!!document.querySelector('[data-anker="herkunft.blatt"]')), 200); }, 650); }));
  ok(`${n}: langer Druck öffnet`, lang, `${await k.count()} Knöpfe`); const bl = p.locator('[data-anker="herkunft.blatt"]').first(); ok(`${n}: Blatt`, true, (await bl.innerText()).replace(/\s+/g, " ").slice(0, 420));
  const r = await bl.evaluate((e) => { const q = e.getBoundingClientRect(); return { rechts: Math.round(q.right), breit: Math.round(q.width), fenster: innerWidth }; }); ok(`${n}: im Bild`, r.rechts <= r.fenster + 1 && r.breit > 200, JSON.stringify(r)); await bl.scrollIntoViewIfNeeded(); await p.screenshot({ path: path.join(arg("bilder", "/tmp"), `warum-${n}-${breite}.png`) });
} catch (e) { ok(n, false, e.message.split("\n")[0]); await p.screenshot({ path: path.join(arg("bilder", "/tmp"), `warum-${n}-FEHLER.png`) }); }
ok("keine Fehler in der Seite", !F.length, F.slice(0, 3).join(" | ")); await s.zu(); await bank.zu(); console.log(rot ? "ROT: " + rot : "GRÜN"); process.exit(rot ? 1 : 0);
