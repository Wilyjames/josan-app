#!/usr/bin/env node
// ============================================================
//  PROFILS 1111 · LOHN / BÜRO · axe L — SONDE 2 : L'ÉCRAN LOHN, GESTE PAR GESTE, SUR UN MOIS PLEIN.
//  Monde : welt.mjs + lohn-l-monde.mjs (60 personnes inventées, ≈ 1 300 Schichten par mois).
//  Rôle lohn, 1440×900 et 390×844 (CPU ×4), N passages (contexte neuf à chaque passage).
//  Gestes : ouvrir Lohn (automatisch) à froid ; changer de mois (‹ puis ›) ; taper 4 lettres dans
//  « Mitarbeiter suchen … » (commits React et ms de script PAR FRAPPE) ; ouvrir un Mitarbeiter ;
//  les 7 onglets (Verlauf, Nachweis, Büro, Abzüge, Klärung, Konditionen, AZK) ; les exports
//  (CSV, DATEV, Excel, PDF, Gesamt : chunks chargés, pdf.worker ?) ; Freigabe d'une ligne ;
//  Lohn-Monat (Zeiterfassung, Abschluss « abgerechnet ») ; Stundenlöhne (frappe dans le tableau) ;
//  recherche globale (Ctrl K) ; cloche ; puis Lohn rouvert à chaud.
//  Sortie : docs/PROFILS-1111/mesures/lohn-l-lohn.json.
//    TZ=UTC node scripts/profils-1111/lohn-l-lohn.mjs [--geraete 1440,390] [--laeufe 5] [--mois-plein 60] [--dist <dir>]
//  Code de sortie : 0 = mesuré ; 2 = banc cassé ; 3 = requête hors 127.0.0.1.
// ============================================================
import path from "node:path";
import { arg, bancOuvrir, zusammen, schreiben, kopf, mediane, pire, warten } from "./lohn-l-banc.mjs";

if (!process.argv.includes("--mois-plein")) process.argv.push("--mois-plein", "60");
const GER = String(arg("geraete", "1440,390")).split(",");
const LAEUFE = Number(arg("laeufe", 5));
const AUS = path.resolve(arg("aus", "docs/PROFILS-1111/mesures"));
const L = '[data-anker="lohnauto"]';

let b;
try { b = await bancOuvrir(); } catch (e) { console.error("BANC CASSÉ : " + e.message); process.exit(2); }
const erg = { ...kopf(), sonde: "lohn-l-lohn", rolle: "lohn", monde: b.monde, geraete: {} };
let fremd = 0;
for (const g of GER) {
  const laeufe = [];
  for (let i = 0; i < LAEUFE; i++) {
    const s = await b.sitzung("lohn", g);
    const p = s.page; const A = {};
    await s.ruhig(20000, 1500);
    const mess = async (name, geste, fertig, o) => { A[name] = await s.aktion(name, geste, fertig, o); return A[name]; };
    const ev = (fn, a) => p.evaluate(fn, a);
    const oeffne = (v, gruppe = "lohn") => ev(async ([v, gruppe]) => { const el = document.querySelector(`nav.side-nav [data-view="${v}"], .side [data-view="${v}"]`); if (!el) return false; el.click();
      await new Promise((r) => requestAnimationFrame(() => r())); const gl = document.querySelector(`[data-anker="zentrale.${gruppe}.${v}"]`); if (gl && !gl.classList.contains("an")) gl.click(); return true; }, [v, gruppe]);
    const knopf = (scope, text) => ev(([scope, text]) => { const el = [...document.querySelectorAll(scope + " button")].find((x) => (x.innerText || "").trim().replace(/\s+/g, " ").startsWith(text) && !x.disabled); if (!el) return false; el.click(); return true; }, [scope, text]);
    const tippen = async (name, sel, text) => { const f = p.locator(sel).first(); if (!(await f.count())) { A[name] = { fehlt: true }; return; }
      await f.scrollIntoViewIfNeeded().catch(() => {}); await f.click({ force: true }).catch(() => {}); const je = [];
      for (const z of text) je.push(await s.aktion(name, async () => { await p.keyboard.type(z); }, "true", { still: 350 }));
      A[name] = { ...zusammen(je), frappes: je.length, commits_par_frappe: mediane(je.map((x) => x.commits)), commits_par_frappe_pire: pire(je.map((x) => x.commits)), script_ms_par_frappe: mediane(je.map((x) => x.script_ms)), script_ms_par_frappe_pire: pire(je.map((x) => x.script_ms)), req_par_frappe: pire(je.map((x) => x.req)) };
      await f.fill("").catch(() => {}); await s.ruhig(5000, 400); };

    // --- Lohn (automatisch) ---
    await mess("lohn_ouvrir_froid", () => oeffne("lohnauto"), `!!document.querySelector('${L} .mp-l') && !!document.querySelector('${L} table')`);
    const zeilen = await ev((L) => ({ lignes_paie: document.querySelectorAll(L + " tr.lm-row").length, noeuds: document.getElementsByTagName("*").length }), L);
    await mess("mois_precedent", () => ev((L) => { const x = document.querySelector(L + " .mp button"); if (!x) return false; window.__mp = document.querySelector(L + " .mp-l").title; x.click(); return true; }, L), `document.querySelector('${L} .mp-l').title !== window.__mp`);
    await mess("mois_suivant", () => ev((L) => { const x = [...document.querySelectorAll(L + " .mp button")].pop(); if (!x) return false; window.__mp = document.querySelector(L + " .mp-l").title; x.click(); return true; }, L), `document.querySelector('${L} .mp-l').title !== window.__mp`);
    await tippen("recherche_frappe", `${L} input[data-anker="lohn-suche-globale"]`, "Bank");
    await mess("mitarbeiter_ouvrir", () => ev((L) => { const x = document.querySelector(L + " tr.lm-row"); if (!x) return false; window.__n = document.querySelectorAll(L + " tr").length; x.click(); return true; }, L), `document.querySelectorAll('${L} tr').length !== window.__n`);
    await ev((L) => { const x = document.querySelector(L + " tr.lm-row"); if (x) x.click(); }, L);
    for (const [k, t] of [["onglet_verlauf", "Mitarbeiter-Verlauf"], ["onglet_nachweis", "Nachweis"], ["onglet_buero", "Büro"], ["onglet_abzuege", "Abzüge"], ["onglet_klaerung", "Klärung"], ["onglet_konditionen", "Konditionen"], ["onglet_azk", "AZK-Einstellungen"], ["onglet_retour_monat", "Lohn-Monat"]])
      await mess(k, () => knopf(L + " .seg2", t), `[...document.querySelectorAll('${L} .seg2 button.on')].some((x) => x.innerText.trim() === ${JSON.stringify(t)})`);
    // --- exports : le fichier part-il, et quels chunks arrivent ? ---
    for (const [k, t] of [["export_csv", "CSV"], ["export_datev", "DATEV"], ["export_excel", "Excel"], ["export_pdf", "PDF"], ["export_gesamt", "Gesamt"]]) {
      let geladen = null; const warteDl = p.waitForEvent("download", { timeout: 15000 }).then((d) => { geladen = performance.now(); return d.cancel().catch(() => {}); }).catch(() => {});
      const t0 = performance.now();
      const r = await mess(k, () => knopf(L + " .sec-act", t), "true", { still: 800 });
      // une boîte de question (DATEV, mois non fermé …) : on l'accepte, elle fait partie du geste
      const boite = await ev(() => { const x = [...document.querySelectorAll('[role="dialog"] button, .modal button, .frage button')].find((y) => /Trotzdem|Exportieren|Ja|OK|Weiter|Fortfahren/i.test(y.innerText || "")); if (x) { x.click(); return true; } return false; }).catch(() => false);
      await Promise.race([warteDl, warten(boite ? 15000 : 6000)]);
      if (r && !r.fehlt) { r.fichier_ms = geladen ? Math.round(geladen - t0) : null; r.boite = boite; }
      await p.keyboard.press("Escape").catch(() => {}); await s.ruhig(8000, 400);
    }
    // --- Freigabe d'une ligne (écrit state:lohnfreigabe) ---
    await mess("freigabe_ligne", async () => { const ok = await ev((L) => { const x = document.querySelector(L + ' [data-anker="lohn-freigeben"]:not([disabled])'); if (!x) return false; window.__f = document.querySelectorAll(L + ' [data-anker="lohn-freigeben"]').length; x.click(); return true; }, L); if (!ok) return false;
      await warten(150); await ev(() => { const x = [...document.querySelectorAll('[role="dialog"] button, .modal button, .frage button')].find((y) => /freigeben|Ja|OK|Trotzdem/i.test(y.innerText || "")); if (x) x.click(); }); return true; },
    `document.querySelectorAll('${L} [data-anker="lohn-freigeben"]').length !== window.__f`, { max: 12000, still: 800 });
    // --- Lohn-Monat : Zeiterfassung, Abschluss ---
    await mess("lohnmonat_ouvrir", () => oeffne("lohnmonat"), `!!document.querySelector('[data-anker="zentrale.lohn.lohnmonat"].an') && !!document.querySelector("main table, .main table, .content table")`);
    await mess("lohnmonat_zeiterfassung", () => knopf("main, .main, .content", "🕐 Zeiterfassung").then((ok) => ok || knopf("main, .main, .content", "Zeiterfassung")), "true");
    await mess("lohnmonat_alle", () => knopf("main, .main, .content", "Alle Mitarbeiter"), "true");
    await mess("abschluss_abgerechnet", () => ev(() => { const x = document.querySelector('main table input[type="checkbox"]:not([disabled]), .content table input[type="checkbox"]:not([disabled])'); if (!x) return false; x.click(); return true; }), "true", { still: 1200 });
    // --- Stundenlöhne : frappe dans la recherche du tableau ---
    await mess("loehne_ouvrir", () => oeffne("loehne"), `!!document.querySelector("table.loehne")`);
    await ev(() => { window.scrollTo(0, document.body.scrollHeight); const m = document.querySelector("main, .main, .content"); if (m) m.scrollTop = m.scrollHeight; }); await s.ruhig(5000, 500);
    await tippen("loehne_recherche_frappe", `input.inp.search[placeholder*="Mitarbeiter suchen"]`, "Bank");
    // --- recherche globale, cloche ---
    await mess("recherche_globale_ouvrir", async () => { await p.keyboard.press("Control+k"); return true; }, `!!document.querySelector('[data-anker="schale-suche-feld"]')`, { max: 8000 });
    { const je = []; for (const z of "Bank") je.push(await s.aktion("gs", async () => { await p.keyboard.type(z); }, "true", { still: 450 }));
      A.recherche_globale_frappe = { ...zusammen(je), commits_par_frappe: mediane(je.map((x) => x.commits)), commits_par_frappe_pire: pire(je.map((x) => x.commits)), script_ms_par_frappe: mediane(je.map((x) => x.script_ms)), script_ms_par_frappe_pire: pire(je.map((x) => x.script_ms)), req_par_frappe: pire(je.map((x) => x.req)) }; }
    await p.keyboard.press("Escape").catch(() => {}); await s.ruhig(5000, 400);
    await mess("cloche_ouvrir", () => ev(() => { const x = document.querySelector('[data-anker="schale-glocke-knopf"]'); if (!x) return false; x.click(); return true; }), `document.querySelector('[data-anker="schale-glocke-knopf"]').getAttribute("aria-expanded") === "true"`, { max: 8000 });
    await p.keyboard.press("Escape").catch(() => {});
    // --- Lohn rouvert à chaud ---
    await oeffne("lohn"); await s.ruhig(5000, 400);
    await mess("lohn_ouvrir_chaud", () => oeffne("lohnauto"), `!!document.querySelector('${L} .mp-l') && !!document.querySelector('${L} table')`);
    const worker = b.banc.statisch.filter((x) => /pdf\.worker/.test(x.k)).map((x) => x.k);
    laeufe.push({ A, zeilen, worker, konsole: s.konsole.slice(0, 8) }); fremd += s.fremd.length;
    await s.schliessen();
    console.error(`lohn ${g} passage ${i + 1}/${LAEUFE} : ouvrir ${A.lohn_ouvrir_froid.ms} ms (script ${A.lohn_ouvrir_froid.script_ms}), frappe ${A.recherche_frappe.commits_par_frappe} commits / ${A.recherche_frappe.script_ms_par_frappe} ms, pdf.worker : ${worker.length ? "chargé" : "non"}`);
  }
  const namen = Object.keys(laeufe[0].A);
  erg.geraete[g] = { tableau: laeufe[0].zeilen, pdf_worker_charge: laeufe[0].worker, gestes: Object.fromEntries(namen.map((n) => [n, { ...zusammen(laeufe.map((l) => l.A[n])),
    ...(laeufe[0].A[n].commits_par_frappe != null ? { commits_par_frappe: mediane(laeufe.map((l) => l.A[n].commits_par_frappe)), commits_par_frappe_pire: pire(laeufe.map((l) => l.A[n].commits_par_frappe_pire)), script_ms_par_frappe: mediane(laeufe.map((l) => l.A[n].script_ms_par_frappe)), script_ms_par_frappe_pire: pire(laeufe.map((l) => l.A[n].script_ms_par_frappe_pire)) } : {}),
    ...("fichier_ms" in laeufe[0].A[n] ? { fichier_ms: mediane(laeufe.map((l) => l.A[n].fichier_ms)), fichier_ms_pire: pire(laeufe.map((l) => l.A[n].fichier_ms)), boite: laeufe[0].A[n].boite } : {}) }])),
    console_erreurs: [...new Set(laeufe.flatMap((l) => l.konsole))].slice(0, 10) };
  console.log(`\nlohn · ${g} — tableau : ${JSON.stringify(laeufe[0].zeilen)} · pdf.worker : ${laeufe[0].worker.join(", ") || "jamais chargé"}`);
  console.log("geste".padEnd(26), "ms".padStart(6), "pire".padStart(6), "calme".padStart(6), "req".padStart(4), "dbl".padStart(4), "chunks".padStart(7), "Ko gz".padStart(7), "commits".padStart(8), "script".padStart(7), "LT n".padStart(5), "LT max".padStart(7), "fichier".padStart(8));
  for (const [n, k] of Object.entries(erg.geraete[g].gestes)) console.log(n.padEnd(26), String(k.ms).padStart(6), String(k.ms_pire).padStart(6), String(k.ruhig).padStart(6), String(k.req).padStart(4), String(k.doppelt).padStart(4), String(k.chunks).padStart(7), String(k.chunks_kb_gz).padStart(7), String(k.commits_par_frappe ?? k.commits).padStart(8), String(k.script_ms_par_frappe ?? k.script_ms).padStart(7), String(k.lt_n).padStart(5), String(k.lt_max_pire).padStart(7), String(k.fichier_ms ?? (k.fehlt ? "absent" : "")).padStart(8));
}
schreiben(path.join(AUS, "lohn-l-lohn.json"), erg);
await b.schliessen();
if (fremd) { console.error(`HORS LOCAL : ${fremd}`); process.exit(3); }
