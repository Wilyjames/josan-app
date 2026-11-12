// M1.ba-01 · BA06-B2 (M1 00:46Z) : Krank d'un MA sans Vertrag, confirmée → profil Lohn : la puce « 🤒 Krank / unbezahlt (kein Vertrag) »
// apparaît-elle TOUT DE SUITE ou seulement après rechargement ? Un seul essai. Personnes du monde de banc (inventées).
export async function lohnErkunden(c) {
  const { page, ctx } = await c.kontext("lohn", 1440, 900); await c.anmelden(page, "lohn"); await page.waitForTimeout(3000);
  const r = { knoepfe: await page.evaluate(() => [...document.querySelectorAll("button, a, [role=tab]")].filter((b) => b.getBoundingClientRect().width > 0).map((b) => (b.innerText || b.getAttribute("aria-label") || "").trim().replace(/\s+/g, " ").slice(0, 40)).filter(Boolean).slice(0, 80)) };
  r.text = (await c.texte(page)).replace(/\s+/g, " ").slice(0, 600); await c.bild(page, "g17-lohn-start");
  await ctx.close(); return r;
}

const zeile = (page) => page.evaluate(() => { const tr = [...document.querySelectorAll("tr, .lohn-zeile, [data-lbl]")].map((x) => x.closest("tr") || x).find((x) => /Hellmann/.test(x.innerText || "")); return tr ? tr.innerText.replace(/\s+/g, " ").slice(0, 260) : null; });
const zumMonat = async (c, page) => {
  await page.evaluate(() => { const b = [...document.querySelectorAll("button, a")].find((x) => x.getBoundingClientRect().width > 0 && /^Lohn & Gehalt/.test((x.innerText || "").trim())); if (b) b.click(); }); await page.waitForTimeout(2500);
  const tabs = await page.evaluate(() => [...document.querySelectorAll("button, a, [role=tab]")].filter((b) => b.getBoundingClientRect().width > 0).map((b) => (b.innerText || "").trim().replace(/\s+/g, " ").slice(0, 30)).filter((t) => /Monat|Lohn/.test(t)).slice(0, 15));
  await page.evaluate(() => { const b = [...document.querySelectorAll("button, a, [role=tab]")].find((x) => x.getBoundingClientRect().width > 0 && /^(Lohn-Monat|Monat)/.test((x.innerText || "").trim())); if (b) b.click(); }); await page.waitForTimeout(3000);
  return tabs;
};
export async function krankOhneVertrag(c) {
  const r = { lesen: [] };
  // 1. Lohn ouvre le Lohn-Monat
  const L = await c.kontext("lohn", 1440, 900); c.setSchritt("lohn-login"); await c.anmelden(L.page, "lohn");
  L.page.on("response", async (q) => { const u = q.url(), pd = String(q.request().postData() || ""); if (!/state%3Aantraege|state:antraege/.test(u + pd)) return; let t = ""; try { t = await q.text(); } catch { /* */ } let krank = "—"; try { const j = JSON.parse(t); const v = j && j["state:antraege"] ? j["state:antraege"].value : (Array.isArray(j) && j[0] ? j[0].value : null); const L2 = typeof v === "string" ? JSON.parse(v) : v; if (Array.isArray(L2)) { const kk = L2.filter((x) => x && x.typ === "krank" && x.von === "2026-11-12"); krank = kk.length ? kk.map((x) => x.status + "/" + (x.name || "?")).join(",") : "absent(" + L2.length + " Anträge)"; } } catch { /* */ }
    r.lesen.push(new Date().toISOString().slice(11, 19) + " " + q.status() + " " + u.replace(/^https?:\/\/[^/]+/, "").replace(/\?.*/, "").slice(0, 50) + " " + pd.slice(0, 50) + " krank1211=" + krank + " n=" + t.length); });
  r.tabs = await zumMonat(c, L.page); r.vorher = await zeile(L.page); r.monat = ((await c.texte(L.page)).match(/(Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember) 2026/) || [null])[0]; await c.bild(L.page, "g17-lohn-vorher");
  // 2. le MA envoie sa Krank (2 jours) avec AU
  const M = await c.kontext("ma"); c.setSchritt("ma-krank"); await c.anmelden(M.page, "mitarbeiter");
  await c.tab(M.page, "chat"); await M.page.waitForTimeout(800);
  await M.page.evaluate(() => { const b = document.querySelector('[data-anker="ma-team-b1.antraege-voll"]') || [...document.querySelectorAll("button")].find((x) => /Anträge\s*&\s*Belege/.test(x.innerText || "")); if (b) b.click(); }); await M.page.waitForTimeout(1300);
  await c.klickText(M.page, /^Krankmeldung/); await M.page.waitForTimeout(1200);
  await M.page.fill("#wf-von", "2026-11-12").catch(() => {}); await M.page.fill("#wf-bis", "2026-11-13").catch(() => {});
  const fs = await import("node:fs"); const au = c.SORTIE + "/au.pdf"; fs.writeFileSync(au, "%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 10 10]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF");
  const inp = await M.page.$("input[type=file]"); if (inp) { await inp.setInputFiles(au); r.au = true; } await M.page.waitForTimeout(1200);
  r.maSenden = await M.page.evaluate(() => { const b = [...document.querySelectorAll("button")].find((x) => x.getBoundingClientRect().width > 0 && (x.innerText || "").trim() === "Krankmeldung senden"); if (!b) return null; b.click(); return true; }); await M.page.waitForTimeout(2500);
  r.maToast = await c.toasts(M.page); await M.ctx.close();
  // 3. confirmation (statut « genehmigt », ce que pose la décision de la Verwaltung)
  c.setSchritt("bestaetigen");
  const a = (await c.db.query("select value from public.app_state where key = 'state:antraege'")).rows[0];
  const A = typeof a.value === "string" ? JSON.parse(a.value) : a.value;
  const k = A.find((x) => x && x.typ === "krank" && x.von === "2026-11-12" && /Hellmann/.test(x.name || ""));   // SA Krank (le monde porte déjà une Krank de Milan Alder aux mêmes dates) r.antragVorher = k ? { status: k.status, au: !!(k.datei || k.au || k.dok || k.anhang || k.fileId) } : null;
  if (k) { k.status = "genehmigt"; k.entschieden = new Date().toISOString(); }
  await c.db.query("update public.app_state set value = $1, version = version + 1 where key = 'state:antraege'", [JSON.stringify(A)]);
  r.bestaetigtUm = new Date().toISOString().slice(11, 19);
  // 4. Lohn, SANS recharger : quitte l'onglet et y revient
  c.setSchritt("lohn-ohne-reload");
  await L.page.evaluate(() => { const b = [...document.querySelectorAll("button, a")].find((x) => x.getBoundingClientRect().width > 0 && /^Personal/.test((x.innerText || "").trim())); if (b) b.click(); }); await L.page.waitForTimeout(2500);
  await zumMonat(c, L.page); await L.page.waitForTimeout(2000); r.ohneReload = await zeile(L.page); await c.bild(L.page, "g17-lohn-ohne-reload");
  await L.page.waitForTimeout(35000); r.nach35s = await zeile(L.page);
  // 5. rechargement
  c.setSchritt("lohn-reload"); await L.page.reload(); await L.page.waitForTimeout(4000); await zumMonat(c, L.page); r.nachReload = await zeile(L.page); await c.bild(L.page, "g17-lohn-reload");
  r.kons = L.page.kons; await L.ctx.close(); return r;
}
