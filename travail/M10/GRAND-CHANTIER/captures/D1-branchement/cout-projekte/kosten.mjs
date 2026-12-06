// M40-W2 (06.12) — coût de ["projekte"] parmi les lecteurs de state:dokumente : requêtes relancées par UNE écriture de dokumente.
// Monde Offenbach (PGlite, réseau bloqué). On retrouve le QueryClient de l'app par l'arbre React, puis on joue EXACTEMENT
// l'invalidation de App.jsx (invalidateQueries({queryKey}) pour chaque cible de invalidierungFuer({keys:["state:dokumente"]})),
// avec la carte régénérée (avec ["projekte"]) puis sans ["projekte"] ; on compte les requêtes réseau parties dans les 4 s.
import path from "node:path";
const WURZEL = process.cwd(); const REG = process.argv[process.argv.indexOf("--reg") + 1];
const H = path.join(WURZEL, "src/__tests__/offenbach-circuit-1204");
const { weltStarten, PROJEKTE, projektId, SCHLUESSEL_PROD } = await import(path.join(H, "offenbach-circuit-1204-browser-welt.mjs"));
const { invalidierungFuer } = await import(path.join(REG, "src/lib/echtzeitAbgleich.js"));
const MIT = invalidierungFuer({ keys: ["state:dokumente"] }).queryKeys;
const OHNE = MIT.filter((q) => q[0] !== "projekte");
const DIST = process.argv[process.argv.indexOf("--dist") + 1];
const warten = (ms) => new Promise((r) => setTimeout(r, ms));
const w = await weltStarten({ dist: DIST, schluessel: SCHLUESSEL_PROD });
const F = PROJEKTE.find((p) => p.buchstabe === "F"), K = PROJEKTE.find((p) => p.buchstabe === "K");
const liste = await w.kvLesen("state:projekte");
await w.kv("state:projekte", liste.map((p) => (p.id === projektId(K.pnr) ? { ...p, nachtragModell: true } : p)));
const D1 = "projekte:ln_abruf_vorschlag_1204";
const klick = (page, sel) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; e.scrollIntoView({ block: "center" }); e.click(); return true; }, sel);
const klickText = (page, text, tags, wurzel = "body") => page.evaluate(({ text, tags, wurzel }) => { const r0 = document.querySelector(wurzel) || document.body; const t = (e) => (e.innerText || "").replace(/\s+/g, " ").trim();
  const v = [...r0.querySelectorAll(tags)].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); const el = v.find((e) => t(e) === text) || v.find((e) => t(e).includes(text)); if (el) { el.click(); return true; } return false; }, { text, tags, wurzel });
const da = (page, sel) => page.evaluate((s) => !!document.querySelector(s), sel);
// le QueryClient de l'app : le premier `client` qui a getQueryCache dans l'arbre des fibres
const QC = `(() => { const root = document.getElementById("root") || document.body.firstElementChild; const k = Object.keys(root).find((x) => x.startsWith("__reactContainer$"));
  const st = [root[k]]; let n = 0; while (st.length && n++ < 200000) { const f = st.pop(); if (!f) continue; const c = f.memoizedProps && f.memoizedProps.client; if (c && typeof c.getQueryCache === "function") return c; if (f.sibling) st.push(f.sibling); if (f.child) st.push(f.child); } return null; })()`;
async function messen(page, ziele, fremd) {
  return page.evaluate(async ({ QC, ziele }) => {
    const qc = eval(QC); if (!qc) return { fehler: "QueryClient introuvable" };
    const alle = qc.getQueryCache().getAll();
    const aktiv = alle.filter((q) => q.getObserversCount() > 0);
    const proj = aktiv.filter((q) => q.queryKey[0] === "projekte").map((q) => JSON.stringify(q.queryKey));
    const vorher = performance.getEntriesByType("resource").length;
    let fetches = 0; const orig = qc.getQueryCache().config; 
    const sub = qc.getQueryCache().subscribe((e) => { if (e.type === "updated" && e.action && e.action.type === "fetch") fetches++; });
    await Promise.all(ziele.map((qk) => qc.invalidateQueries({ queryKey: qk })));
    await new Promise((r) => setTimeout(r, 4000)); sub();
    const res = performance.getEntriesByType("resource").slice(vorher).filter((r) => /\/rest\/v1\//.test(r.name)).map((r) => r.name.replace(/^.*\/rest\/v1\//, "").slice(0, 90));
    return { cache: alle.length, aktiv: aktiv.length, aktivProjekte: proj, abfragenNeu: fetches, rest: res.length, restListe: res };
  }, { QC, ziele });
}
const ERG = [];
for (const z of ["aus", "an"]) {
  if (z === "aus") await w.sqlLesen("update public.app_config set value = value - $1 where key = 'read_from'", [D1]);
  else await w.sqlLesen("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify({ [D1]: "an" })]);
  for (const ecran of ["projektliste", "heute-lv-lose", "modell-los", "personal"]) for (const variante of ["mit", "ohne"]) {
    const s = await w.anmelden("chefin", { breite: 1280, hoehe: 900 });
    const e = { zustand: z, ecran, variante };
    try {
      const sel = '[data-anker="menue-eintrag-' + (ecran === "personal" ? "personal" : "projekte") + '"]';
      for (let i = 0; i < 40 && !(await da(s.page, sel)); i++) await warten(500);
      await klick(s.page, sel); await warten(3000);
      if (ecran !== "personal") {
        if (await da(s.page, '[data-anker="projekte.zurueck"]')) { await klick(s.page, '[data-anker="projekte.zurueck"]'); await warten(1000); }
        if (ecran !== "projektliste") {
          const p = ecran === "heute-lv-lose" ? F : K;
          await klickText(s.page, p.titel, "[role=button],button"); await warten(2500);
          for (let i = 0; i < 4 && !(await da(s.page, '[data-testid="lv-lose"],[data-testid="nachtrag-modell"]')); i++) { await klickText(s.page, "LV & Lose", "button,[role=button],[role=tab],a,summary"); await warten(2000); }
          if (ecran === "heute-lv-lose") { await klick(s.page, '[data-testid="trk-reiter-lose"]'); await warten(2000); }
          else { await klickText(s.page, "Los ", "[role=tab],button", '[data-testid="nm-ansichten"]'); await warten(2000); }
          e.ankerOk = await da(s.page, '[data-testid="lv-ln-erfassen"]');
        }
      }
      await warten(3000);
      Object.assign(e, await messen(s.page, variante === "mit" ? MIT : OHNE));
    } catch (err) { e.fehler = String(err.message || err).slice(0, 200); }
    await s.ctx.close(); ERG.push(e); console.log(JSON.stringify(e));
  }
}
console.log("ZIELE_MIT", JSON.stringify(MIT));
await w.schliessen(); console.log("FINI");
