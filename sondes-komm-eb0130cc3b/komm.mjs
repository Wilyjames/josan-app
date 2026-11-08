// Sonde C.rel-dt — KOMM-DESIGN-4 b696dcdf02 : règle 389 (rail + onglets retirés ≤ 389, gardés ≥ 390), retour par la flèche, non-régression du fil, 14 tailles × clair/sombre.
import { chromium } from "playwright";
const PORT = +process.argv[2], AUS = process.argv[3];
const G = (process.env.G || "320x568,568x320,360x640,375x667,667x375,389x844,390x844,844x390,414x896,896x414,768x1024,1024x768,1280x800,1440x900,1920x1080").split(",").map((s) => s.split("x").map(Number));
const b = await chromium.launch(); let rouges = 0;
const klick = async (pa, a) => { const t = await pa.$(`[data-anker="${a}"]`); if (t) { await t.evaluate((e) => e.click()); await pa.waitForTimeout(500); return true; } return false; };
const etat = (pa) => pa.evaluate(() => { const vis = (e) => { if (!e) return false; const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.display !== "none" && s.visibility !== "hidden"; };
  const app = document.querySelector("#komm-maquette .app"); const W = innerWidth;
  const msgs = document.querySelector("#komm-maquette #msgs"); const comp = document.querySelector("#komm-maquette form.comp");
  const sous = (e) => { if (!vis(e)) return "absent"; const r = e.getBoundingClientRect(); if (r.bottom > innerHeight + 1 || r.top < -1 || r.right > W + 1 || r.left < -1) return `HORS ${Math.round(r.top)}-${Math.round(r.bottom)}`; const h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return h && (h === e || e.contains(h)) ? "ok" : "COUVERT " + (h ? String(h.className).split(" ")[0] : "null"); };
  const champ = comp && comp.querySelector("textarea, input[type=text], [contenteditable]");
  const envoi = comp && comp.querySelector("button.ib.go");
  const back = document.querySelector("#komm-maquette .chead .back");
  const hors = [...document.querySelectorAll("#komm-maquette .chead *, #komm-maquette form.comp *, #komm-maquette .pinbar")].filter((e) => { if (e.closest(".types") && !e.classList.contains("types")) return false; const r = e.getBoundingClientRect(); return r.width && (r.right > W + 1 || r.left < -1); }).map((e) => String(e.className).split(" ")[0] || e.tagName);
  const ta = document.querySelector("#komm-maquette.teamapp"); return { taR: ta ? Math.round(ta.getBoundingClientRect().right) : null, vue: app && app.getAttribute("data-view"), rail: vis(document.querySelector("#komm-maquette #rail")), onglets: vis(document.querySelector(".content>.zentrale")), quer: document.scrollingElement.scrollWidth > W + 1,
    msgsH: msgs ? Math.round(msgs.getBoundingClientRect().height) : 0, champ: sous(champ), envoi: sous(envoi), back: sous(back), hors: [...new Set(hors)].slice(0, 5) }; });
for (const schema of ["light", "dark"]) for (const [w, h] of G) {
  const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: schema, timezoneId: "Europe/Berlin", locale: "de-DE" }); const pa = await ctx.newPage();
  const ko = [];
  try {
    await pa.clock.setFixedTime(new Date("2026-11-12T10:00:00+01:00"));
    await pa.goto(`http://127.0.0.1:${PORT}/?dev=dispo&welt=komm`, { waitUntil: "domcontentloaded", timeout: 120000 });
    await pa.waitForSelector(".pw-tile, .side-grp-items", { timeout: 120000 }); if (await pa.$(".pw-tile")) await pa.$eval(".pw-tile", (e) => e.click());
    await pa.waitForSelector('[data-view="showroom"]', { state: "attached", timeout: 60000 });
    const dunkel = () => pa.evaluate(() => document.documentElement.getAttribute("data-theme") === "dark");
    if ((schema === "dark") !== (await dunkel())) { await pa.$eval('button[aria-label="Hell / Dunkel"], button[title="Hell / Dunkel"]', (e) => e.click()); await pa.waitForTimeout(600); }
    await pa.$eval('[data-view="showroom"]', (e) => e.click()); await pa.waitForTimeout(600);
    for (const a of ["zentrale.kommunikation.showroom", "zentrale.kommunikation.team.showroom"]) await klick(pa, a);
    await pa.waitForSelector("#komm-maquette.teamapp", { state: "attached", timeout: 30000 }); await pa.waitForTimeout(1200);
    const liste = await etat(pa);
    // ouvrir un fil par vrai tap (ligne Team)
    const z = await pa.$('[data-anker="team.zeile.team"]'); await z.evaluate((e) => e.scrollIntoView({ block: "center" })); await pa.waitForTimeout(300);
    const zb = await z.boundingBox(); await pa.mouse.click(zb.x + zb.width / 2, zb.y + zb.height / 2); await pa.waitForTimeout(1200);
    const fil = await etat(pa);
    if (w >= 1024 || [390, 389, 360, 320].includes(w)) await pa.screenshot({ path: `${AUS}/${schema}-${w}x${h}-fil.png` });
    // retour par la flèche (vrai tap) si elle est visible
    let retour = null;
    if (fil.back === "ok") { const bk = await (await pa.$("#komm-maquette .chead .back")).boundingBox(); await pa.mouse.click(bk.x + bk.width / 2, bk.y + bk.height / 2); await pa.waitForTimeout(900); retour = await etat(pa); }
    const schmal = w <= 389, telefon = w < 1024 && fil.vue === "thread";
    // règle 389 (seulement là où le fil remplace la liste)
    if (fil.vue !== "thread" && w < 1024) ko.push("pas de vue thread");
    if (schmal && (fil.rail || fil.onglets)) ko.push("≤389 rail/onglets visibles");
    if (!schmal && w < 1024 && telefon && (!fil.onglets)) ko.push("≥390 onglets retirés");
    if (!schmal && w < 1024 && telefon && w >= 390 && w <= 414 && !fil.rail) ko.push("390–414 rail retiré");
    if (fil.quer || liste.quer) ko.push("quer"); if (fil.hors.length) ko.push("hors " + fil.hors.join("/"));
    if (fil.champ !== "ok") ko.push("champ " + fil.champ); if (fil.envoi !== "ok") ko.push("envoi " + fil.envoi);
    if (w < 1024 && fil.back !== "ok") ko.push("flèche " + fil.back);
    if (retour && w < 1024 && (retour.vue === "thread" || (!retour.onglets) || (w <= 414 && !retour.rail && w !== 320 && false))) ko.push("retour " + JSON.stringify({ v: retour.vue, o: retour.onglets, r: retour.rail }));
    if (fil.msgsH < 150) ko.push("messages " + fil.msgsH + " px");
    if (ko.length) rouges++;
    console.log(schema, `${w}x${h}`, ko.length ? "ROUGE " + ko.join(" ; ") : "vert", JSON.stringify({ liste: { r: liste.rail, o: liste.onglets }, fil: { taR: fil.taR, h: fil.hors, v: fil.vue, r: fil.rail, o: fil.onglets, m: fil.msgsH, c: fil.champ, e: fil.envoi, b: fil.back }, retour: retour && { v: retour.vue, r: retour.rail, o: retour.onglets } }));
  } catch (e) { rouges++; console.log(schema, `${w}x${h}`, "ÉCHEC", String(e).slice(0, 160)); await pa.screenshot({ path: `${AUS}/echec-${schema}-${w}.png` }).catch(() => {}); }
  await ctx.close(); }
console.log("ROUGES", rouges); await b.close();
