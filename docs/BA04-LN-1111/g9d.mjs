// Geste 9d : LN — non-Sakra refusé, puis Sakra + client signent HORS LIGNE, retour réseau, pas de doublon, Büro lit le PDF.
import { weltLn } from "./welt-ln.mjs";
export default async (ctx) => {
  const { neu, log, schreib, db } = ctx; await weltLn(ctx);
  const go = async (pg, v) => { await pg.evaluate((v) => document.querySelector(`[data-view="${v}"]`)?.click(), v); await pg.waitForTimeout(3500); };
  const txt = (pg) => pg.evaluate(() => (document.querySelector("main") || document.body).innerText.replace(/\n/g, " | "));
  const knopf = async (pg, re, was) => { const b = pg.locator(":is(button,[role=button],[role=tab],[role=option],a):visible", { hasText: re }).first(); if (!(await b.count())) { log("PAS DE BOUTON", was); return false; } try { await b.tap({ timeout: 6000 }); } catch { const dis = await b.evaluate((x) => x.disabled ? "DÉSACTIVÉ : " + x.title.slice(0, 200) : "").catch(() => ""); if (dis) { log("BOUTON", was, dis); return false; } await b.evaluate((x) => x.click()); } log("tap", was); await pg.waitForTimeout(2500); return true; };
  const toasts = (pg) => pg.evaluate(() => [...document.querySelectorAll(".toast,[role=status],[role=alert]")].map((e) => e.innerText.replace(/\n/g, " ").slice(0, 160)).filter(Boolean).slice(-4));
  const zeichne = async (pg) => { const c = pg.locator("canvas:visible").last(); await c.scrollIntoViewIfNeeded(); const bb = await c.boundingBox(); await pg.mouse.move(bb.x + 30, bb.y + bb.height / 2); await pg.mouse.down(); for (let i = 1; i <= 12; i++) await pg.mouse.move(bb.x + 30 + i * 20, bb.y + bb.height / 2 + (i % 2 ? -25 : 25), { steps: 3 }); await pg.mouse.up(); await pg.waitForTimeout(400); };
  const zur = async (pg) => { await pg.locator("button:visible", { hasText: /^Heute$/ }).first().tap({ timeout: 5000 }).catch(() => {}); await pg.waitForTimeout(4000); return zurT(pg); };
  const zurT = (pg) => pg.evaluate(() => { const t = document.body.innerText; const i = t.indexOf("Zur Unterschrift"); return i < 0 ? "(pas de section Zur Unterschrift)" : t.slice(i, i + 400).replace(/\n/g, " | "); });
  // EL envoie le plan ; TL prépare et envoie le LN
  const el = await neu("einsatzleiter"); const e = el.page; await el.anmelden(); await go(e, "wa"); await knopf(e, /Plan an alle senden/, "EL Plan an alle senden");
  await e.locator(".frage-bg button:visible", { hasText: /Senden/ }).last().tap(); await e.waitForTimeout(10000); log("EL écritures", JSON.stringify(schreib.map((s) => s.m + " " + s.u.slice(0, 50) + " " + s.st).slice(-6))); await el.ctx.close();
  const tl = await neu("teamleiter"); const t = tl.page; await tl.anmelden(); await go(t, "ln");
  await knopf(t, /Vorbereitung & Versand/, "TL Vorbereitung"); await knopf(t, /^LNW-Vorbereitung$/, "TL LNW"); await knopf(t, /Baustelle wählen/, "TL Baustelle"); await knopf(t, /BA04 Bruchsal/, "TL Bruchsal");
  await knopf(t, /Akte anlegen/, "TL Akte"); await knopf(t, /^\s*Öffnen\s*$/, "TL Öffnen"); await knopf(t, /Zur Unterschrift freigeben/, "TL freigeben"); await knopf(t, /Jetzt freigeben/, "TL Jetzt freigeben");
  await knopf(t, /In der App senden/, "TL senden"); await t.locator(".frage-bg button:visible", { hasText: /^Senden$/ }).first().tap(); await t.waitForTimeout(10000); log("TL écritures", JSON.stringify(schreib.map((s) => s.m + " " + s.u.slice(0, 50) + " " + s.st).slice(-8))); await tl.ctx.close();
  // ⑤ non-Sakra : Sverre Morgental (100 SI sur la même Schicht)
  await db.query("update public.profiles set mitarbeiter_id='sverre-morgental' where email='p-rolle-mitarbeiter@bank.test'");
  const mi = await neu("mitarbeiter"); const q = mi.page; await mi.anmelden(); await q.waitForTimeout(7000);
  log("MILAN Zur Unterschrift", await zur(q));
  if (await q.locator("button:visible", { hasText: /Öffnen und unterschreiben/ }).count()) {
    await knopf(q, /Öffnen und unterschreiben/, "Milan Öffnen"); await knopf(q, /In der App unterschreiben/, "Milan In der App unterschreiben");
    log("MILAN zone", (await q.evaluate(() => document.body.innerText.replace(/\n/g, " | "))).match(/[^|]*(unterschreibt nur|nicht unterschreiben|kein Recht)[^|]*/g));
    log("MILAN canvas", await q.locator("canvas:visible").count());
  }
  const nMi = schreib.length; log("MILAN écritures dokument", JSON.stringify(schreib.slice(nMi).filter((s) => /dokument/.test(s.u)).length)); await mi.ctx.close();
  // ④ Sakra Fabian HORS LIGNE
  await db.query("update public.profiles set mitarbeiter_id='arvid-brachfeld' where email='p-rolle-mitarbeiter@bank.test'");
  const fa = await neu("mitarbeiter"); const m = fa.page; await fa.anmelden(); await m.waitForTimeout(7000);
  log("FABIAN en ligne", await zur(m));
  await knopf(m, /Öffnen und unterschreiben/, "Fabian Öffnen"); await m.waitForTimeout(1500);
  fa.zustand.offline = true; await fa.ctx.setOffline(true); log("— hors ligne —");
  await knopf(m, /In der App unterschreiben/, "Fabian In der App unterschreiben (hors ligne)");
  const n0 = schreib.length;
  if (await m.locator("canvas:visible").count()) { await zeichne(m); await knopf(m, /Unterschrift speichern/, "Fabian speichern (hors ligne)"); }
  log("FABIAN hors ligne toast", JSON.stringify(await toasts(m)));
  await knopf(m, /Bauüberwacher unterschreiben lassen/, "Kunde (hors ligne)");
  const ins = await m.locator("input:visible").all(); if (ins[0]) await ins[0].fill("Herr Prüfer (erfunden)"); if (ins[1]) await ins[1].fill("InfraGo (erfunden)");
  if (await m.locator("canvas:visible").count()) { await zeichne(m); await knopf(m, /^Fertig$/, "Kunde Fertig (hors ligne)"); }
  log("KUNDE hors ligne toast", JSON.stringify(await toasts(m)));
  log("hors ligne : refus réseau", JSON.stringify(fa.fehl.filter((x) => /OFFLINE/.test(x)).map((x) => x.slice(8, 90)).slice(0, 12)));
  await m.screenshot({ path: process.env.SHOT + "/g9d-offline.png" });
  fa.zustand.offline = false; await fa.ctx.setOffline(false); log("— retour réseau —"); await m.waitForTimeout(20000);
  log("retour : écritures", JSON.stringify(schreib.slice(n0).map((s) => s.m + " " + s.u.slice(0, 60) + " " + s.st)));
  log("retour : toast", JSON.stringify(await toasts(m)));
  await m.reload({ waitUntil: "commit" }); await m.waitForTimeout(9000); log("FABIAN après rechargement", await zur(m));
  // Büro
  const gf = await neu("chefin"); const g = gf.page; await gf.anmelden(); await go(g, "ln"); await knopf(g, /Eingang & Prüfung/, "GF Eingang");
  const bt = await txt(g); log("GF Bruchsal (occurrences)", (bt.match(/📄 BA04 Bruchsal/g) || []).length);
  const i = bt.indexOf("📄 BA04 Bruchsal"); log("GF ligne", i < 0 ? "(absent)" : bt.slice(i, i + 420));
  const ligne = g.locator(":is(li,article,div)", { hasText: /📄 BA04 Bruchsal/ }).last();
  const ans = ligne.locator("button", { hasText: /PDF ansehen/ }).first();
  if (await ans.count()) { await ans.tap(); await g.waitForTimeout(5000);
    log("GF PDF", JSON.stringify(await g.evaluate(() => ({ canvas: [...document.querySelectorAll("canvas")].filter((c) => c.offsetParent && c.width > 100).length, img: [...document.querySelectorAll("img")].filter((x) => x.offsetParent && x.naturalWidth > 200).length, iframe: document.querySelectorAll("iframe,embed,object").length, texte: (document.querySelector("[role=dialog]") || document.body).innerText.slice(0, 200).replace(/\n/g, " | ") }))));
    await g.screenshot({ path: process.env.SHOT + "/g9d-gf-pdf.png" }); }
  log("GF échecs", JSON.stringify(gf.fehl.slice(0, 4)), JSON.stringify(gf.cons.slice(0, 3)));
};
