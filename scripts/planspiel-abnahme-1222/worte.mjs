// C2-PLAN-EINSTELLEN · 22.12.2026 — LES MOTS D'EXPERT À L'ÉCRAN, dans l'app montée (base inventée) : chaque élément de la ville,
// ses quatre onglets, tout déplié ; chaque intérieur ; les questions ; la Liste. N'écrit rien, ne clique aucun geste.
// node scripts/planspiel-abnahme-1222/worte.mjs <CLES-PROD….tsv> [profil]      rc 1 si un mot reste
import { bankStarten } from "./bank.mjs";
const [karte, drole = "chefin"] = process.argv.slice(2), bank = await bankStarten({ karte, an: ["planspiel:plan_konzept_1222"] });
const s = await bank.sitzung({ drole, breite: 1440 }), p = s.page; if (s.griff) { console.log(s.griff); process.exit(2); }
await p.evaluate(() => {
  window.__RE = /Schaltern? der App|in der Produktion|Stand Produktion|\bin Prod\b|[Hh]inter (?:einem|\d+) Schaltern?|[Hh]inter (?:einem )?Schlüssel/;
  window.__F = new Map(); window.__N = { teile: 0 };
  window.__SAMMLE = (el, wo) => { if (!el) return; window.__N.teile += 1; if (!window.__RE.test(el.textContent)) return;
    for (const e of el.querySelectorAll("*")) { if (["STYLE", "SCRIPT"].includes(e.tagName) || e.closest("[hidden]") || ![...e.childNodes].some((n) => n.nodeType === 3 && window.__RE.test(n.textContent))) continue; const t = e.textContent.replace(/\s+/g, " ").trim(), m = window.__RE.exec(t), k = t.slice(Math.max(0, m.index - 60), m.index + 80); if (!window.__F.has(k)) window.__F.set(k, []); window.__F.get(k).push(wo); } };
});
const ids = await p.evaluate(() => window.PL.ids()); console.log("Elemente", ids.length);
const t0 = Date.now(); let i = 0;
for (; i < ids.length && Date.now() - t0 < 400000; i += 40) await p.evaluate((teil) => { for (const id of teil) for (const r of ["was", "passiert", "stellen", "wenn"]) { try { window.PL_SEITE.oeffne(id, r); const b = document.querySelector(".pl-seite"); for (let n = 0; n < 12; n++) { const x = b.querySelector('.pl-blatt [data-fach][aria-expanded="false"]'); if (!x) break; x.click(); } if (r === "stellen") for (const q of [...b.querySelectorAll("[data-stinfo]")].slice(0, 6)) { const y = b.querySelector(`[data-stinfo="${CSS.escape(q.dataset.stinfo)}"]`); if (y) y.click(); } window.__SAMMLE(b.querySelector(".pl-blatt"), `${id}/${r}`); } catch (e) { window.__N.fehler = String(e); } } }, ids.slice(i, i + 40));
console.log("Fichen geprüft", Math.min(i, ids.length), "in", Math.round((Date.now() - t0) / 1000), "s");
for (const f of ["ueberblick", "laeuft", "platz", "wenn", "stellen"]) { await p.evaluate((x) => { try { window.PL_SEITE.frage(x); } catch { /* andere Namen */ } }, f); await p.waitForTimeout(400); await p.evaluate((x) => window.__SAMMLE(document.querySelector(".pl-seite"), `frage/${x}`), f); }
await p.evaluate(() => window.__SAMMLE(document.querySelector(".ps1215"), "karte"));
const innen = await p.evaluate(() => window.PL.ids().filter((id) => { try { const w = window.PL_APP.innen.was(id); return w && w.art === "innen"; } catch { return false; } })); let auf = 0; const t1 = Date.now();
for (const id of innen) { if (Date.now() - t1 > 240000) break; if (await p.evaluate((x) => { try { return window.PL_SEITE.innen(x); } catch { return false; } }, id)) { auf++; await p.waitForTimeout(220); await p.evaluate((x) => { const e = document.querySelector(".pli"); if (e) { for (const b of [...e.querySelectorAll('[aria-expanded="false"]')].slice(0, 8)) if (!b.closest("a")) b.click(); } window.__SAMMLE(e, `innen/${x}`); window.PL_APP.innen.schliessen && document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); }, id); } }
console.log("Innere", auf, "von", innen.length);
const L = p.getByRole("button", { name: "Liste", exact: true }).first(); if (await L.count()) { await L.click({ timeout: 5000, force: true }).catch((e) => console.log("Liste nicht offen", e.message.slice(0, 80))); await p.waitForTimeout(1500); for (let n = 0; n < 4; n++) { await p.evaluate(() => { for (const b of [...document.querySelectorAll('.ps-liste [aria-expanded="false"], .ps1215l [aria-expanded="false"], details:not([open]) > summary')].slice(0, 400)) b.click(); }); await p.waitForTimeout(300); } await p.evaluate(() => window.__SAMMLE(document.querySelector("main") || document.body, "liste")); }
const f = await p.evaluate(() => [window.__N, [...window.__F].sort((a, b) => b[1].length - a[1].length)]);
console.log(JSON.stringify(f[0]), "Fundstellen:", f[1].length); for (const [t, wo] of f[1].slice(0, 90)) console.log(`${wo.length}× ${t}   @ ${[...new Set(wo)].slice(0, 4).join(", ")}`);
await bank.zu(); process.exit(f[1].length ? 1 : 0);
