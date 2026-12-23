const SEITEN = ["/projekte", "/schulungen", "/urlaubverw", "/unterkunft", "/matverfolgung", "/fzwartung", "/finanzen", "/abwesenheiten", "/stamm", "/ln"];
const s = await neu("off", "chefin", 1440), p = s.page; const geh = async (g) => { await p.evaluate((g) => { history.pushState({}, "", g); dispatchEvent(new PopStateEvent("popstate", { state: {} })); }, g); };
const lies = () => p.evaluate(() => { const m = document.querySelector("main") || document.body; return { ort: location.pathname, t: m.innerText.replace(/\n+/g, "\n") }; });
const on = {}; for (const g of SEITEN) { await geh(g); await p.waitForTimeout(2300); on[g] = await lies(); } await p.context().setOffline(true); await p.waitForTimeout(500);
const leer = /Noch keine|Keine [A-ZÄÖÜ][^\n]{0,60}|nicht gelesen|nicht geladen|Keine Verbindung|fehlgeschlagen/g;
for (const g of SEITEN) { await geh(g); await p.waitForTimeout(1700); const x = await lies(); const a = new Set(on[g].t.match(leer) || []), neuL = [...new Set(x.t.match(leer) || [])].filter((z) => !a.has(z)); log(g, x.ort, on[g].t.length + "→" + x.t.length, neuL.slice(0, 5).join(" ; ")); }
await p.context().setOffline(false);
