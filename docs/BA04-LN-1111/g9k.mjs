// Geste 9k : Karlsruhe Gbf (Baustelle longue) sur a/l-refus-ln-zukunft-1111. AUSFALL=entschieden : la Dispo a tranché les Ausfall PASSÉES
// (statut « Ausfallschicht bezahlt », écrit au monde comme le ferait la Dispo) — sinon le monde tel quel.
export default async ({ neu, log, schreib, db }) => {
  const heute = "2026-11-12";
  const kv = async (k) => { const r = await db.query("select value from public.app_state where key=$1", [k]); let v = r.rows[0] && r.rows[0].value; return typeof v === "string" ? JSON.parse(v) : v; };
  const master = (await db.query("select id from public.profiles where email='p-rolle-master@bank.test'")).rows[0].id;
  if (process.env.AUSFALL === "entschieden") {
    const tags = await kv("plan:index"); let n = 0;
    for (const tag of tags) { const w = await kv("plan:week:" + tag); const mo = new Date(w.monday); let ch = false;
      w.blocks.forEach((b) => (b.d || []).forEach((d, i) => { const dat = new Date(mo.getTime() + i * 86400000 + 12 * 3600000).toISOString().slice(0, 10);
        if (d && d[6] === "Ausfallschicht" && dat <= heute) { d[6] = "Ausfallschicht bezahlt"; ch = true; n++; } }));
      if (!ch) continue;
      const v = (await db.query("select max(version) as v from public.app_state")).rows[0].v + 1;
      await db.query("update public.app_state set value=$2, version=$3 where key=$1", ["plan:week:" + tag, JSON.stringify(w), v]);
      await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: master, role: "authenticated" })]); await db.exec("set role authenticated");
      try { let x = (await db.query("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [tag, JSON.stringify(w)])).rows[0].r; if (typeof x === "string") x = JSON.parse(x);
        if (x && x.code === "erst_lesen") await db.query("select public.plan_woche_schreiben($1, $2::jsonb, $3::jsonb) as r", [tag, JSON.stringify(w), JSON.stringify(x.gelesen)]); } finally { await db.exec("reset role"); } }
    log("Ausfall passées tranchées", n);
  }
  await db.query("update public.profiles set mitarbeiter_id='arvid-brachfeld' where email='p-rolle-mitarbeiter@bank.test'");
  const go = async (pg, v) => { await pg.evaluate((v) => document.querySelector(`[data-view="${v}"]`)?.click(), v); await pg.waitForTimeout(3500); };
  const txt = (pg) => pg.evaluate(() => (document.querySelector("main") || document.body).innerText.replace(/\n/g, " | "));
  const knopf = async (pg, re, was) => { const b = pg.locator(":is(button,[role=button],[role=tab],[role=option],a):visible", { hasText: re }).first(); if (!(await b.count())) { log("PAS DE BOUTON", was); return false; } try { await b.tap({ timeout: 6000 }); } catch { const dis = await b.evaluate((x) => x.disabled ? "DÉSACTIVÉ : " + x.title.slice(0, 400) : "").catch(() => ""); if (dis) { log("BOUTON", was, dis); return false; } await b.evaluate((x) => x.click()); } log("tap", was); await pg.waitForTimeout(2500); return true; };
  const zeichne = async (pg) => { const c = pg.locator("canvas:visible").last(); await c.scrollIntoViewIfNeeded(); const bb = await c.boundingBox(); await pg.mouse.move(bb.x + 30, bb.y + bb.height / 2); await pg.mouse.down(); for (let i = 1; i <= 12; i++) await pg.mouse.move(bb.x + 30 + i * 20, bb.y + bb.height / 2 + (i % 2 ? -25 : 25), { steps: 3 }); await pg.mouse.up(); await pg.waitForTimeout(400); };
  const toasts = (pg) => pg.evaluate(() => [...document.querySelectorAll(".toast,[role=status],[role=alert]")].map((e) => e.innerText.replace(/\n/g, " ").slice(0, 160)).filter(Boolean).slice(-3));
  const el = await neu("einsatzleiter"); const e = el.page; await el.anmelden(); await go(e, "wa"); await knopf(e, /Plan an alle senden/, "EL Plan senden");
  await e.locator(".frage-bg button:visible", { hasText: /Senden/ }).last().tap(); await e.waitForTimeout(10000); await el.ctx.close();
  const tl = await neu("teamleiter"); const t = tl.page; await tl.anmelden(); await go(t, "ln");
  await knopf(t, /Vorbereitung & Versand/, "TL Vorbereitung"); await knopf(t, /^LNW-Vorbereitung$/, "TL LNW"); await knopf(t, /Baustelle wählen/, "TL Baustelle"); await knopf(t, /Karlsruhe Gbf/, "TL Karlsruhe");
  await knopf(t, /Akte anlegen/, "TL Akte"); await knopf(t, /^\s*Öffnen\s*$/, "TL Öffnen"); await knopf(t, /Zur Unterschrift freigeben/, "TL freigeben");
  log("dialog freigeben", (await t.evaluate(() => [...document.querySelectorAll("[role=dialog]")].map((x) => x.innerText.replace(/\n/g, " | ")).join(" ## "))).slice(0, 500));
  await knopf(t, /Jetzt freigeben/, "TL Jetzt freigeben"); await t.waitForTimeout(2000);
  log("après freigeben toast", JSON.stringify(await toasts(t)), "état", (await t.evaluate(() => [...document.querySelectorAll("[role=dialog]")].map((x) => x.innerText.slice(0, 120).replace(/\n/g, " | ")).join(" ## "))));
  await t.screenshot({ path: process.env.SHOT + "/g9k-freigabe.png" });
  if (process.env.NUR_UEBER) {
    const tabs = (await db.query("select table_name from information_schema.columns where table_schema='public' and data_type in ('jsonb','json','text') group by table_name")).rows.map((r) => r.table_name);
    for (const tb of tabs) { try { const r = await db.query(`select * from public.${tb}`); for (const row of r.rows) { const j = JSON.stringify(row); let i = j.indexOf("ueberlaeufe"); while (i >= 0) { const seg = j.slice(i, i + 700); if (!/ueberlaeufe\\?":\[\]/.test(seg)) log("ÜBERLAUF", tb, seg.replace(/\\"/g, '"').slice(0, 600)); i = j.indexOf("ueberlaeufe", i + 11); } } } catch { /* */ } }
    return;
  }
  const dlg = await t.evaluate(() => [...document.querySelectorAll("[role=dialog]")].map((x) => x.innerText).join(" "));
  const pf = dlg.match(/Pflichtangaben, die fehlen\s*\n?\s*(\d+)/); log("Pflichtangaben fehlen", pf ? pf[1] : "?");
  const daten = [...new Set((dlg.match(/Ausfallschicht — [A-Za-zä ]+, \d\d\.\d\d\.\d{4}/g) || []))]; log("Ausfall réclamées", daten.length, JSON.stringify(daten.map((x) => x.slice(-10))));
  const iso = (d) => d.slice(6) + "-" + d.slice(3, 5) + "-" + d.slice(0, 2); log("dont FUTURES (> 12.11.2026)", daten.filter((x) => iso(x.slice(-10)) > heute).length);
  log("Zeitraum", (dlg.match(/\d\d\.\d\d\.\d{2,4}\s*[–-]\s*\d\d\.\d\d\.\d{2,4}/) || [""])[0]);
  log("Senden an", (() => { const i = dlg.indexOf("Senden an"); return i < 0 ? "?" : dlg.slice(i, i + 400).replace(/\n/g, " | "); })());
  const ok = await knopf(t, /In der App senden/, "TL In der App senden");
  log("question", (await t.evaluate(() => document.querySelector(".frage-bg")?.innerText.replace(/\n/g, " | ") || "")).slice(0, 300));
  if (!ok) { await t.screenshot({ path: process.env.SHOT + "/g9k-tl.png" }); return; }
  await t.locator(".frage-bg button:visible", { hasText: /^Senden$/ }).first().tap(); await t.waitForTimeout(10000); log("TL toast", JSON.stringify(await toasts(t))); await tl.ctx.close();
  const fa = await neu("mitarbeiter"); const m = fa.page; await fa.anmelden(); await m.waitForTimeout(6000);
  await m.locator("button:visible", { hasText: /Später einrichten/ }).first().tap({ timeout: 4000 }).then(() => log("Sakra : Später einrichten")).catch(() => {}); await m.waitForTimeout(1500);
  await m.locator("button:visible", { hasText: /^Heute$/ }).first().tap().catch(() => {}); await m.waitForTimeout(4000);
  log("Sakra Zur Unterschrift", (await m.evaluate(() => { const x = document.body.innerText; const i = x.indexOf("Zur Unterschrift"); return i < 0 ? "(absent)" : x.slice(i, i + 500); })).replace(/\n/g, " | "));
  if (!(await m.locator("button:visible", { hasText: /Öffnen und unterschreiben/ }).count())) { log("Sakra écran", (await txt(m)).slice(0, 900)); await m.screenshot({ path: process.env.SHOT + "/g9k-sakra.png", fullPage: true });
    await m.locator('[data-anker="schale-glocke-knopf"]').first().tap().catch(() => {}); await m.waitForTimeout(2500); log("Sakra cloche", (await txt(m)).slice(0, 700)); return; }
  await knopf(m, /Öffnen und unterschreiben/, "Sakra Öffnen und unterschreiben");
  await knopf(m, /In der App unterschreiben/, "Sakra In der App unterschreiben"); await zeichne(m); await knopf(m, /Unterschrift speichern/, "Sakra speichern"); log("Sakra toast", JSON.stringify(await toasts(m)));
  await knopf(m, /Bauüberwacher unterschreiben lassen/, "Kunde"); const ins = await m.locator("input:visible").all(); if (ins[0]) await ins[0].fill("Herr Prüfer (erfunden)"); if (ins[1]) await ins[1].fill("InfraGo (erfunden)");
  await zeichne(m); await knopf(m, /^Fertig$/, "Kunde Fertig"); log("Kunde toast", JSON.stringify(await toasts(m))); await m.waitForTimeout(6000);
  const gf = await neu("chefin"); const g = gf.page; await gf.anmelden(); await go(g, "ln"); await knopf(g, /Eingang & Prüfung/, "GF Eingang");
  const bt = await txt(g); const i = bt.indexOf("📄 Karlsruhe Gbf"); log("GF Karlsruhe", i < 0 ? "(absent)" : bt.slice(i, i + 500), "occurrences", (bt.match(/📄 Karlsruhe Gbf/g) || []).length);
  const ligne = g.locator(":is(li,article,div)", { hasText: /📄 Karlsruhe Gbf/ }).last(); const ans = ligne.locator("button", { hasText: /PDF ansehen/ }).first();
  if (await ans.count()) { await ans.tap(); await g.waitForTimeout(5000); log("GF PDF", (await g.evaluate(() => (document.querySelector("[role=dialog]") || document.body).innerText.slice(0, 160).replace(/\n/g, " | ")))); await g.screenshot({ path: process.env.SHOT + "/g9k-gf-pdf.png" }); }
};
