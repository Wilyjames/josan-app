// C2-PLAN-EINSTELLEN · 22.12.2026 — LES MOTS D'EXPERT À L'ÉCRAN, dans l'app montée (base inventée) : chaque élément de la ville,
// ses quatre onglets, tout déplié ; chaque intérieur ; les questions ; la Liste. N'écrit rien, ne clique aucun geste.
// node scripts/planspiel-abnahme-1222/worte.mjs <CLES-PROD….tsv> [profil]      rc 1 si un mot reste, 3 si le relevé n'est pas complet
import { bankStarten } from "./bank.mjs";
import { SCHLUESSEL_1222 } from "./schluessel.mjs";
const [karte, drole = "chefin"] = process.argv.slice(2), bank = await bankStarten({ karte, an: SCHLUESSEL_1222 });
const vorbereiten = () => {
  window.__RE = /Schaltern? der App|in der Produktion|Stand Produktion|\bin Prod\b|[Hh]inter (?:einem|\d+) Schaltern?|[Hh]inter (?:einem )?Schlüssel/;
  window.__F = new Map(); window.__N = { teile: 0 };
  window.__SAMMLE = (el, wo) => { if (!el) return; window.__N.teile += 1; if (!window.__RE.test(el.textContent)) return;
    for (const e of el.querySelectorAll("*")) { if (["STYLE", "SCRIPT"].includes(e.tagName) || e.closest("[hidden]") || ![...e.childNodes].some((n) => n.nodeType === 3 && window.__RE.test(n.textContent))) continue; const t = e.textContent.replace(/\s+/g, " ").trim(), m = window.__RE.exec(t), k = t.slice(Math.max(0, m.index - 60), m.index + 80); if (!window.__F.has(k)) window.__F.set(k, []); window.__F.get(k).push(wo); } };
};
// trois pages à la fois : les fiches, et les intérieurs en deux moitiés (sinon plus de vingt minutes)
const S = []; for (let n = 0; n < 3; n++) { const s = await bank.sitzung({ drole, breite: 1440 }); if (s.griff) { console.log(s.griff); process.exit(2); } await s.page.evaluate(vorbereiten); S.push(s.page); }
const p = S[0], minuten = (t) => `${Math.round((Date.now() - t) / 6000) / 10} min`, t0 = Date.now(); let listeOffen = false;
const ids = await p.evaluate(() => window.PL.ids()), innen = await p.evaluate(() => window.PL.ids().filter((id) => { try { const w = window.PL_APP.innen.was(id); return w && w.art === "innen"; } catch { return false; } }));
console.log("Elemente", ids.length, "Innere", innen.length);
async function fichen(p, ids) {
  for (let i = 0; i < ids.length; i += 40) await p.evaluate((teil) => { for (const id of teil) for (const r of ["was", "passiert", "stellen", "wenn"]) { try { window.PL_SEITE.oeffne(id, r); const b = document.querySelector(".pl-seite"); for (let n = 0; n < 12; n++) { const x = b.querySelector('.pl-blatt [data-fach][aria-expanded="false"]'); if (!x) break; x.click(); } if (r === "stellen") for (const q of [...b.querySelectorAll("[data-stinfo]")].slice(0, 6)) { const y = b.querySelector(`[data-stinfo="${CSS.escape(q.dataset.stinfo)}"]`); if (y) y.click(); } window.__SAMMLE(b.querySelector(".pl-blatt"), `${id}/${r}`); window.__N.fichen = (window.__N.fichen || 0) + 1; } catch (e) { window.__N.fehler = `${id}/${r} ${e}`; } } }, ids.slice(i, i + 40));
  console.log("Fichen", ids.length, "fertig", minuten(t0));
}
async function rest(p) {
  for (const f of ["ueberblick", "laeuft", "platz", "wenn", "stellen"]) { await p.evaluate((x) => { try { window.PL_SEITE.frage(x); } catch { /* andere Namen */ } }, f); await p.waitForTimeout(400); await p.evaluate((x) => window.__SAMMLE(document.querySelector(".pl-seite"), `frage/${x}`), f); }
  await p.evaluate(() => window.__SAMMLE(document.querySelector(".ps1215"), "karte"));
  const L = p.getByRole("button", { name: "Liste", exact: true }).first(); if (await L.count()) { await L.click({ timeout: 5000, force: true }).catch((e) => console.log("Liste nicht offen", e.message.slice(0, 80))); listeOffen = await p.waitForFunction(() => { const t = document.querySelector('.ps-liste-tor[data-blick="liste"]'); return !!t && !t.querySelector(".ps-liste-laedt") && t.textContent.length > 500; }, null, { timeout: 30000 }).then(() => true, () => false); for (let n = 0; n < 4; n++) { await p.evaluate(() => { for (const b of [...document.querySelectorAll('.ps-liste [aria-expanded="false"], .ps1215l [aria-expanded="false"], details:not([open]) > summary')].slice(0, 400)) b.click(); }); await p.waitForTimeout(300); } await p.evaluate(() => window.__SAMMLE(document.querySelector("main") || document.body, "liste")); }
  console.log("Fragen, Karte, Liste fertig", minuten(t0), "Liste offen:", listeOffen);
}
async function innere(p, teil) {
  let auf = 0;
  for (const id of teil) { if (await p.evaluate((x) => { try { return window.PL_SEITE.innen(x); } catch { return false; } }, id)) { auf++; await p.waitForTimeout(220); await p.evaluate((x) => { const e = document.querySelector(".pli"); if (e) { for (const b of [...e.querySelectorAll('[aria-expanded="false"]')].slice(0, 8)) if (!b.closest("a")) b.click(); } window.__SAMMLE(e, `innen/${x}`); window.PL_APP.innen.schliessen && document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); }, id); } }
  console.log("Innere", auf, "von", teil.length, minuten(t0)); return auf;
}
const drittel = (l, n) => l.filter((_, i) => i % 3 === n);
const auf = (await Promise.all(S.map(async (q, n) => { await fichen(q, drittel(ids, n)); return innere(q, drittel(innen, n)); }))).reduce((x, y) => x + y, 0);
// la Liste sur une page NEUVE : recharger une des trois effacerait ce qu'elle a relevé
const neu = await bank.sitzung({ drole, breite: 1440 }); await neu.ruhig(20000); await neu.page.evaluate(vorbereiten); await rest(neu.page); S.push(neu.page);
const F = new Map(); const N = { fichen: 0, teile: 0, fehler: [] }; for (const q of S) { const [n, l] = await q.evaluate(() => [window.__N, [...window.__F]]); N.fichen += n.fichen || 0; N.teile += n.teile; if (n.fehler) N.fehler.push(n.fehler); for (const [t, wo] of l) F.set(t, [...(F.get(t) || []), ...wo]); }
const L = [...F].sort((x, y) => y[1].length - x[1].length), ganz = N.fichen === ids.length * 4 && !N.fehler.length && auf === innen.length && listeOffen;
console.log(JSON.stringify(N), "Fichen×Reiter", ids.length * 4, "vollständig:", ganz, "Fundstellen:", L.length); for (const [t, wo] of L.slice(0, 90)) console.log(`${wo.length}× ${t}   @ ${[...new Set(wo)].slice(0, 4).join(", ")}`);
await bank.zu(); process.exit(L.length ? 1 : ganz ? 0 : 3);
