const [baum, karte, name, fall] = process.argv.slice(2), S = process.env.BILD;
const { bankStarten } = await import(baum + "/scripts/planspiel-abnahme-1222/bank.mjs");
const { MONTAG } = await import(baum + "/scripts/planspiel-abnahme-1222/woche.mjs");
const { LNW_VORLAGE_ID } = await import(baum + "/src/lib/lnwVordruck.js");
const { PROJEKTE, projektEintrag, BAUSTELLEN: BST } = await import(baum + "/scripts/daten/offenbach-projekte-anlegen.mjs");
const plus = (i, n) => { const d = new Date(i + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const t2 = (i) => i.slice(8, 10) + "." + i.slice(5, 7), tag = (m) => `${t2(m)}-${t2(plus(m, 6))}.${plus(m, 6).slice(2, 4)}`;
let db0; const welt = async (db) => { db0 = db;
  const holen = async (k) => { const r = (await db.query("select value from public.app_state where key=$1", [k])).rows[0]; let v = r && r.value; if (typeof v === "string") v = JSON.parse(v); return v; };
  const setz = (k, w) => db.query("insert into public.app_state(key,value,version) values($1,$2,900001) on conflict(key) do update set value=excluded.value, version=public.app_state.version+1", [k, JSON.stringify(w)]);
  const B = ["F", "K", "L", "M"], P = ((await holen("state:projekte")) || []).filter((p) => !(p.baustellen || []).some((x) => /Musterstadt|Beispielhausen|Probeheim|Testdorf/.test(x)));
  await setz("state:projekte", [...P, ...PROJEKTE.map((p, i) => ({ ...projektEintrag(p, { jetzt: "2026-12-04T10:00:00.000Z" }), baustellen: [...BST[p.pnr]], ln_buchstabe: B[i], nachtragModell: true }))]);
  const D = ((await holen("state:dokumente")) || []).filter((d) => !/\|[0-3]$/.test(d.baustelle || ""));
  PROJEKTE.forEach((p, i) => { const m = plus(MONTAG, [0, -7, -14, 0][i]); const bi = fall === "verwaist" ? i + 20 : i;
    D.push({ id: `dok-off-${i}`, wurzel: `dok-off-${i}`, version: 1, vorlage: LNW_VORLAGE_ID("InfraGO"), baustelle: `${tag(m)}|${bi}`, zeitraum: { von: m, bis: plus(m, 6) }, zustand: "zu ergänzen", kunde: "Infrago",
      felder: { baustelle: { wert: p.name }, auftraggeber: { wert: "Infrago" }, projektNr: { wert: p.pnr } }, zuErgaenzen: [{ feld: "sakra", label: "Sakra", pflicht: true, grund: "kein Sakra im Plan" }], unterschriften: [], entscheidungen: [], erstelltAm: m + "T08:00:00.000Z", von: "Wochenplan (automatisch)", ...(fall === "mit" ? { lnProjekt: `offenbach-${p.pnr.toLowerCase()}`, lnNummer: `${B[i]}-2026-000${i + 1}` } : {}) }); });
  const G = JSON.parse((await import('node:fs')).readFileSync('/tmp/claude-0/s/648722311948/scratchpad/geburt.json','utf8')); const mv = plus(MONTAG, -7);
  PROJEKTE.forEach((p, i) => { const g = JSON.parse(JSON.stringify(G).replaceAll("Kaiserlei", p.name)); const zu = g.zuErgaenzen.filter((z) => i === 3 || z.feld !== "sakra");
    if (i < 3) { const z0 = g.tabellen.blatt1[0]; z0.von = null; z0.bis = null; z0.pause = null; z0.svs = null; zu.push({ feld: "zeit_s-0", label: "Arbeitszeit — P-Arbeiter Muster, 14.12.2026", pflicht: true, grund: "Im Wochenplan ist für diese Schicht keine Uhrzeit eingetragen." }); }
    if (i === 0) zu.push({ feld: "funktion_275", label: "Funktionscode 275 → infrago", pflicht: true, grund: "Keine anerkannte Zuordnung." });
    D[D.findIndex((d) => d.id === "dok-off-" + i)] = { ...g, zuErgaenzen: zu, id: "dok-off-" + i, wurzel: "dok-off-" + i, baustelle: tag(mv) + "|" + i, lnProjekt: "offenbach-" + p.pnr.toLowerCase(), lnNummer: B[i] + "-2026-000" + (i + 1) }; });
  await setz("state:dokumente", D); return `4 projets Offenbach (${fall}), ${D.length} documents`;
};
const bank = await bankStarten({ karte, welt, dist: process.env.DIST });
const aus = {};
for (const breite of (process.env.BREITEN || "1440,390").split(",").map(Number)) {
  const s = await bank.sitzung({ drole: process.env.DROLE || "chefin", breite, planspiel: false }), p = s.page, id = `off-${name}-${fall}-${breite}`;
  const warte = async (t = 900) => { await p.waitForTimeout(t); await s.ruhig(9000, 700); };
  const schau = async (ort) => {
    const r = await p.evaluate(() => { const main = document.querySelector("main") || document.body; const Z = main.innerText.split("\n").map((x) => x.trim()).filter(Boolean); const o = {};
      for (const [k, re] of [["Mühlberg", /Mühlberg|G011513010|F-2026-0001/], ["Kaiserlei", /Kaiserlei|G011513011|K-2026-0002/], ["Ledermuseum", /Ledermuseum|G011513012|L-2026-0003/], ["Marktplatz", /Marktplatz|G011513013|M-2026-0004/]]) { const t = Z.map((z, i) => [z, i]).filter(([z]) => re.test(z)); if (t.length) o[k] = [t.length, Z.slice(Math.max(0, t[0][1] - 1), t[0][1] + 5).join(" ¦ ").slice(0, 170)]; }
      return { namen: o, vorb: Z.filter((z) => /orbereitet|zu ergänzen|Zu ergänzen/.test(z)).slice(0, 6).map((z) => z.slice(0, 90)) }; });
    (aus[id] ||= {})[ort] = r; await p.screenshot({ path: `${S}/${id}-${ort.replace(/[^a-zA-Z0-9]+/g, "_")}.jpg`, type: "jpeg", quality: 55, fullPage: true }).catch(() => p.screenshot({ path: `${S}/${id}-${ort.replace(/[^a-zA-Z0-9]+/g, "_")}.jpg`, type: "jpeg", quality: 55 }));
    console.log(id, "·", ort, "·", Object.entries(r.namen).map(([k, v]) => k + ":" + v[0]).join(" ") || "—", "·", r.vorb.join(" / "));
  };
  const zone = (z) => p.evaluate((t) => { const v = (x) => x.getBoundingClientRect().width > 0; const b = [...document.querySelectorAll("main button, button")].filter((x) => !x.closest(".seg2") && !x.closest("nav.menu,aside") && x.innerText.trim().replace(/^\d+\s*/, "").startsWith(t) && v(x) && !/Archiviert|Protokoll/.test(x.innerText))[0]; if (b) b.click(); return !!b; }, z);
  const wege = process.env.WEGE.split(",");
  for (const weg of wege) { const [z, g] = weg.split("/");
    await s.geh("/start"); await s.geh("/ln"); await warte(1500); await zone(z); await warte();
    await p.evaluate((x) => { const b = [...document.querySelectorAll('[data-ln-seg="' + x + '"]')].find((y) => y.getBoundingClientRect().width > 0); if (b) b.click(); }, g); await warte(1500);
    if (g === "postfach") { await p.evaluate(() => document.querySelector('[data-testid="ln-postfach.sicht-projekte"]').click()); await warte(); }
    await p.screenshot({ path: S + "/geste-" + name + "-" + g + "-0.jpg", type: "jpeg", quality: 70 });
    const auf = await p.evaluate(() => { const v = (x) => x.getBoundingClientRect().width > 0; const b = [...document.querySelectorAll("main button")].filter((x) => v(x) && /^(Dokument öffnen|Öffnen)$/.test(x.innerText.trim())).find((x) => { let e = x; for (let i = 0; i < 6 && e; i++, e = e.parentElement) { const n = (e.querySelectorAll("button") || []).length; if (n <= 2 && /Mühlberg/.test(e.innerText) && true) return true; } return false; }); if (b) b.click(); return !!b; });
    await warte(2500); const k = () => p.evaluate(() => ({ url: location.pathname + location.search, k: [...new Set([...document.querySelectorAll("button")].filter((x) => x.getBoundingClientRect().width > 0).map((x) => x.innerText.trim().replace(/\s+/g, " ") + (x.disabled ? " [zu]" : "")))].filter((x) => /nterschr|reigeb|ergänz|enden|earbeit|peichern|usfüll|Sign|PDF|orrektur/i.test(x)) }));
    for (let n = 0; n < 20 && !(await p.getByRole("button", { name: "In der App unterschreiben" }).count()); n++) await p.waitForTimeout(1000);
    console.log(name, weg, "auf", auf, JSON.stringify(await k()));
    const bild = (n) => p.screenshot({ path: S + "/sig-" + name + "-" + n + ".jpg", type: "jpeg", quality: 70 }); await bild(1);
    const kl = async (re) => { const l = p.getByRole("button", { name: re }); for (let n = 0; n < await l.count(); n++) if (await l.nth(n).isVisible() && await l.nth(n).isEnabled()) { await l.nth(n).click({ timeout: 5000 }).catch((e) => console.log("KO", String(e).slice(0, 200))); await warte(1500); return true; } return false; };
    const karte = await p.evaluate(() => { const e = document.querySelector('[data-anker="ln-projekte-vorbereitet"]'); return e ? e.innerText.replace(/\n+/g, " ¦ ") : null; }); console.log("KARTE", karte);
    console.log("bearbeiten", await kl(/^Bearbeiten$/)); await bild(7);
    const f = await p.evaluate(() => [...document.querySelectorAll("input,select,textarea")].filter((x) => x.getBoundingClientRect().width > 0).map((x) => [x.getAttribute("aria-label") || x.name || x.placeholder, x.value, x.disabled])); console.log("FELDER", JSON.stringify(f).slice(0, 1800));
    const foto = async () => { const o = {}; for (const r of (await db0.query("select key, md5(value::text) h from public.app_state")).rows) o[r.key] = r.h; for (const x of ["plan_wochen", "tagesberichte", "ist_zeiten"]) { try { o["T:" + x] = (await db0.query("select md5(string_agg(t::text, '|' order by t::text)) h from public." + x + " t")).rows[0].h; } catch { o["T:" + x] = "—"; } } return o; }; const vorher = await foto();
    for (const [l, w] of [["von\nStd. / Min. · Zeile 1", "06:00"], ["bis\nStd. / Min. · Zeile 1", "14:30"], ["Pause\nMin. · Zeile 1", "30"], ["SVS · Zeile 1", "8"]]) { const h = await p.evaluateHandle((x) => [...document.querySelectorAll("input,textarea")].find((e) => e.getAttribute("aria-label") === x), l); await h.asElement().fill(w); await h.asElement().press("Tab"); await p.waitForTimeout(400); }
    console.log(JSON.stringify(await k())); await bild(8); console.log("speichern", await kl(/speichern|Übernehmen/i)); await warte(3000); await bild(9);
    const r0 = (await db0.query("select value from public.app_state where key='state:dokumente'")).rows[0].value; const v0 = (typeof r0 === "string" ? JSON.parse(r0) : r0).filter((d) => d.wurzel === "dok-off-0"); console.log("DOK", JSON.stringify(v0.map((d) => ({ id: d.id, v: d.version, z: d.zustand, von: d.tabellen.blatt1[0].von, bis: d.tabellen.blatt1[0].bis, zu: d.zuErgaenzen.filter((x) => x.pflicht) }))));
    console.log(JSON.stringify(await k()));
    const nach = await foto(); console.log("GEÄNDERT", Object.keys(nach).filter((x) => nach[x] !== vorher[x]).join(" "));
    console.log("BLOCK", JSON.stringify(await p.evaluate(() => { const z = document.body.innerText.split("\n"); return z.map((x, i) => [x, i]).filter(([x]) => /Funktionscode/.test(x)).map(([, i]) => z.slice(i - 1, i + 5).join(" ¦ ")).slice(-3); }))); console.log("ALLE", JSON.stringify(await p.evaluate(() => [...new Set([...document.querySelectorAll("button")].filter((x) => x.getBoundingClientRect().width > 0).map((x) => x.innerText.trim().slice(0, 40)))].filter((x) => /quitt|motiv|begründ|trotzdem|ergänz|klären|erledigt/i.test(x)))));
    console.log("offen lassen", await kl(/^Offen lassen und bestätigen$/)); await warte(800); await bild(11); { const f = p.locator("textarea:visible").last(); await f.fill("Funktion mit dem Kunden geklärt (Übung)"); await warte(400); console.log("ja", await p.mouse.click(797, 620).then(() => true)); await warte(2500); await bild(12); }
    console.log("unterschreiben", await kl(/^In der App unterschreiben$/)); const c = p.locator("canvas:visible").last(); if (await c.count()) { await c.scrollIntoViewIfNeeded(); const b = await c.boundingBox(); await p.mouse.move(b.x + 30, b.y + 40); await p.mouse.down(); for (let n = 0; n < 12; n++) await p.mouse.move(b.x + 30 + n * 14, b.y + 40 + (n % 2) * 30); await p.mouse.up(); await warte(600); }
    console.log("speichern", await kl(/^Unterschrift speichern$/)); await warte(2500); console.log("senden", await kl(/^Zur Unterschrift senden$/)); await warte(1500); console.log("freigeben", await kl(/^Jetzt freigeben$/)); await warte(3000); await bild(10);
    const r1 = (await db0.query("select value from public.app_state where key='state:dokumente'")).rows[0].value; console.log("ENDE", JSON.stringify((typeof r1 === "string" ? JSON.parse(r1) : r1).filter((d) => d.wurzel === "dok-off-0").map((d) => ({ v: d.version, z: d.zustand, u: d.unterschriften.map((u) => u.zone), e: d.entscheidungen.map((e) => e.art), zu: d.zuErgaenzen.filter((x) => x.pflicht).map((x) => x.feld) })))); console.log(JSON.stringify(await k()));
    const [w] = await Promise.all([p.waitForEvent("filechooser", { timeout: 6000 }).catch(() => null), kl(/^Unterschriebene Datei hinterlegen$/)]); console.log("dateiwahl", !!w);
    if (w) { await w.setFiles({ name: "unterschrieben.pdf", mimeType: "application/pdf", buffer: Buffer.from("%PDF-1.4\n1 0 obj<</Type/Catalog/Pages 2 0 R>>endobj 2 0 obj<</Type/Pages/Kids[3 0 R]/Count 1>>endobj 3 0 obj<</Type/Page/Parent 2 0 R/MediaBox[0 0 200 200]>>endobj\ntrailer<</Root 1 0 R>>\n%%EOF") }); await warte(4000); await bild(13);
      const r2 = (await db0.query("select value from public.app_state where key='state:dokumente'")).rows[0].value; console.log("RUECK", JSON.stringify((typeof r2 === "string" ? JSON.parse(r2) : r2).filter((d) => d.wurzel === "dok-off-0").map((d) => ({ z: d.zustand, r: d.rueckgaben || d.rueckgabe || d.dateien })))); console.log("4xx", s.http4.slice(-3).join(" || ").slice(0, 400), "fremd", s.fremd.slice(-2)); }
    await p.keyboard.press("Escape"); await warte(600); await kl(/^Schließen$/); for (const b of await p.locator("button:visible").all()) if (/^[×✕]$/.test((await b.innerText()).trim())) { await b.click({ timeout: 2000 }).catch(() => 0); break; } await warte();
    await zone("Zu prüfen"); await warte(); await p.evaluate(() => document.querySelector('[data-ln-seg="projekte"]').click()); await warte(1500); console.log("TAFEL", (await p.evaluate(() => document.querySelector("main").innerText.replace(/\n+/g, " ¦ "))).match(/BS FFM Mühlberg.{0,420}/)?.[0]);
    const tafel = () => p.evaluate(() => { const e = document.querySelector('[data-testid="ln-projekte"]') || document.querySelector("main"); return e.innerText.replace(/\n+/g, " ¦ ").match(/BS FFM Mühlberg.{0,200}/)?.[0]; });
    await p.evaluate(() => [...document.querySelectorAll("main summary")].find((x) => /Versendet, unterschrieben/i.test(x.innerText))?.click()); await warte();
    const auf2 = await p.evaluate(() => { const b = [...document.querySelectorAll("main button")].filter((x) => /^Öffnen$/.test(x.innerText.trim()) && x.getBoundingClientRect().width > 0).find((x) => { let e = x; for (let n = 0; n < 5 && e; n++, e = e.parentElement) if (/F-2026-0001/.test(e.innerText) && e.querySelectorAll("button").length <= 2) return true; return false; }); if (b) b.click(); return !!b; }); await warte(2500); console.log("AUF2", auf2); await bild(20);
    console.log("KNOEPFE", JSON.stringify(await p.evaluate(() => [...new Set([...document.querySelectorAll("button")].filter((x) => x.getBoundingClientRect().width > 0).map((x) => x.innerText.trim().replace(/\s+/g, " ") + (x.disabled ? " [zu]" : "")))].filter((x) => /kzept|nnehm|blehn|orrekt|rüf/i.test(x)))));
    console.log("AKZ", await kl(/^(✓ ?)?(Akzeptieren|Annehmen|LN akzeptieren)$/)); await warte(2500); await bild(21); console.log("JA", await kl(/^(Ja.*|Bestätigen|Jetzt akzeptieren)$/)); await warte(2500);
    const r3 = (await db0.query("select value from public.app_state where key='state:dokumente'")).rows[0].value; console.log("STAND", JSON.stringify((typeof r3 === "string" ? JSON.parse(r3) : r3).filter((d) => d.wurzel === "dok-off-0").map((d) => ({ z: d.zustand, e: d.entscheidungen.map((e) => e.art) })))); console.log("TAFEL2", await tafel()); await bild(22);
    console.log("schreiben", s.schreiben.slice(-4).map((x) => x.pfad)); break;
  }
   await s.zu();
}
(await import("node:fs")).writeFileSync(`${S}/off-${name}-${fall}.json`, JSON.stringify(aus, null, 1)); await bank.zu(); process.exit(0);
