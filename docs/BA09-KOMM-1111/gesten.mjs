// M1.ba-09 — GESTES DU TERRAIN (communication), local, téléphone 390 d'abord.
import fs from "node:fs";
import path from "node:path";
const K = await import(new URL("./kopf.mjs", import.meta.url).href);
const { db, login, klick, zaehle, L, log, OUT } = K;
const VP = Number(process.argv[2] || 390);
const tabs = (await db.query("select table_name from information_schema.tables where table_schema='public' and table_type='BASE TABLE'")).rows.map((r) => r.table_name);
async function ueberall(t) {   // où le texte est-il rangé ? (KV + tables)
  const o = [];
  for (const tb of tabs) { try { const r = await db.query(`select count(*)::int n from public."${tb}" x where x::text like $1`, ["%" + t + "%"]); if (r.rows[0].n) o.push(`${tb}×${r.rows[0].n}`); } catch { /* */ } }
  const kv = await db.query("select key, value::text v from public.app_state where value::text like $1", ["%" + t + "%"]);
  return o.concat(kv.rows.map((x) => `kv:${x.key}×${(x.v.match(new RegExp(t, "g")) || []).length}`)).join(" ");
}
const id = Date.now() % 100000;
const shot = (p, n) => p.screenshot({ path: path.join(OUT, `${VP}-${n}.png`) }).catch(() => {});
const PNG = path.join(OUT, "beleg.png");
fs.writeFileSync(PNG, Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==", "base64"));
const ergebnis = {};
const geste = (n, v, d) => { ergebnis[n] = v; L(`GESTE ${n}: ${v} — ${d}`); };

// ---------- MA : chat d'équipe (texte, photo, vocal, 1:1, hors ligne) ----------
const ma = await login("mitarbeiter", VP);
const p = ma.page;
await klick(p, "nav.tabbar button, nav button", "^Team"); await p.waitForTimeout(1200);
await klick(p, "button", "^Chats"); await p.waitForTimeout(800);
const bauOffen = await p.evaluate(() => { const el = [...document.querySelectorAll("button, [role=button], li, a")].find((x) => /^Karlsruhe Gbf/.test((x.innerText || "").trim()) && !/Nächster|Heute/.test(x.innerText)); if (el) { el.click(); return true; } return false; });
await p.waitForTimeout(1500); await shot(p, "G1-fil");
const nachricht = p.locator("input[aria-label='Nachricht']");
L(`fil Baustelle ouvert ${bauOffen}, saisie ${await nachricht.count()}`);
const T = `BA09-Bau-${id}`;
if (await nachricht.count()) {
  const box = await nachricht.boundingBox(); const sb = await p.locator(".mx-sendb[data-a=w-senden]").boundingBox().catch(() => null);
  await nachricht.fill(T); await p.locator(".mx-sendb[data-a=w-senden]").click(); await p.waitForTimeout(2000);
  const wo = await ueberall(T);
  geste("G1 texte chat Baustelle (MA)", wo ? "MARCHE" : "BLOQUÉ", `saisie y=${box && Math.round(box.y)} senden ${sb ? Math.round(sb.x) + "," + Math.round(sb.y) : "absent"} ; DOM ${await zaehle(p, T)} ; rangé ${wo || "NULLE PART"}`);
  // photo
  await p.locator("input[data-a=w-kamera-datei]").setInputFiles(PNG).catch((e) => L("kamera " + e));
  await p.waitForTimeout(500); await shot(p, "G2-anhang");
  const anh = await p.locator(".mx-team-anhang").count();
  await p.locator(".mx-sendb[data-a=w-senden]").click().catch(() => {}); await p.waitForTimeout(2500);
  const wo2 = await ueberall("beleg.png");
  geste("G2 photo chat Baustelle (MA)", wo2 ? "MARCHE" : "BLOQUÉ", `pièce affichée ${anh} ; rangée ${wo2 || "NULLE PART"} ; konsole ${JSON.stringify(ma.st.konsole.slice(-2))}`);
  await shot(p, "G2-nach");
  // vocal
  const mic = p.locator("[aria-label='Sprachnachricht aufnehmen']");
  L(`micro ${await mic.count()}`);
  if (await mic.count()) {
    const vorher = ma.st.schreib.length;
    await mic.first().click(); await p.waitForTimeout(2500); await shot(p, "G3-aufnahme");
    const send = p.locator("[aria-label='Sprachnachricht senden']");
    const n = await send.count();
    if (n) { await send.first().click(); await p.waitForTimeout(3000); }
    await shot(p, "G3-nach");
    const neu = ma.st.schreib.slice(vorher);
    const sprache = neu.filter((x) => /sprach|audio|storage|datei|chat|nachricht/i.test(x));
    geste("G3 vocal chat Baustelle (MA)", n && sprache.length ? "MARCHE?" : "BLOQUÉ", `bouton envoyer ${n} ; écritures ${JSON.stringify(sprache.slice(0, 4))} ; toast/alerte « ${await p.evaluate(() => [...document.querySelectorAll("[role=alert], .toast, .mx-sysm")].map((x) => x.innerText).join(" | ").slice(0, 200))} » ; konsole ${JSON.stringify(ma.st.konsole.slice(-3))}`);
  } else geste("G3 vocal chat Baustelle (MA)", "BLOQUÉ", "pas de bouton micro");
  // 1:1
  const privat = await p.evaluate(() => { const el = [...document.querySelectorAll("button")].find((x) => /✉/.test(x.innerText || "")); if (el) { el.click(); return el.innerText.replace(/\n/g, " "); } return null; });
  await p.waitForTimeout(1800); await shot(p, "G4-privat");
  const T4 = `BA09-Privat-${id}`;
  const e4 = p.locator("input[aria-label='Nachricht']");
  if (privat && await e4.count()) { await e4.fill(T4); await p.locator(".mx-sendb[data-a=w-senden]").click().catch(() => {}); await p.waitForTimeout(2500); }
  const wo4 = await ueberall(T4);
  geste("G4 1:1 privé (MA → collègue)", wo4 ? "MARCHE" : "BLOQUÉ", `bouton ${privat} ; saisie ${await e4.count()} ; rangé ${wo4 || "NULLE PART"} ; fehl ${JSON.stringify(ma.st.fehl.slice(-3))}`);
  // hors ligne
  await klick(p, "button", "^(Zurück|‹|←)"); await p.waitForTimeout(500);
  await klick(p, "nav.tabbar button, nav button", "^Team"); await p.waitForTimeout(800);
  await p.evaluate(() => { const el = [...document.querySelectorAll("button, [role=button], li, a")].find((x) => /^Karlsruhe Gbf/.test((x.innerText || "").trim())); if (el) el.click(); }); await p.waitForTimeout(1200);
  const T5 = `BA09-Offline-${id}`;
  await ma.ctx.setOffline(true);
  const e5 = p.locator("input[aria-label='Nachricht']");
  if (await e5.count()) { await e5.fill(T5); await p.locator(".mx-sendb[data-a=w-senden]").click().catch(() => {}); }
  await p.waitForTimeout(2500);
  const offTxt = await p.evaluate(() => [...document.querySelectorAll("[role=alert], .toast, .mx-sysm, [class*=toast]")].map((x) => x.innerText).join(" | ").slice(0, 200));
  await shot(p, "G5-offline");
  await ma.ctx.setOffline(false); await p.waitForTimeout(8000);
  const wo5 = await ueberall(T5);
  geste("G5 hors ligne puis reconnexion (MA)", /×1(\s|$)/.test(wo5) ? "MARCHE" : wo5 ? "DOUBLON?" : "BLOQUÉ", `message pendant hors ligne « ${offTxt} » ; DOM après ${await zaehle(p, T5)} ; rangé ${wo5 || "NULLE PART"}`);
}
// relu après rechargement
await p.reload(); await p.waitForTimeout(4000);
await klick(p, "nav.tabbar button, nav button", "^Team"); await p.waitForTimeout(1000);
await p.evaluate(() => { const el = [...document.querySelectorAll("button, [role=button], li, a")].find((x) => /^Karlsruhe Gbf/.test((x.innerText || "").trim())); if (el) el.click(); }); await p.waitForTimeout(1500);
L(`relu après rechargement : ${T} ×${await zaehle(p, T)}`); await shot(p, "G1-reload");
L("MA konsole " + JSON.stringify(ma.st.konsole) + " fehl " + JSON.stringify(ma.st.fehl));
await ma.ctx.close();

// ---------- Dispo : voit le message de chantier, répond ; publie au Schwarzes Brett ----------
const el = await login("chefin", VP);
const q = el.page;
await klick(q, "nav.side-nav button, nav button, button", "^Kommunikation$"); await q.waitForTimeout(1000);
await klick(q, "button", "^Team$"); await q.waitForTimeout(1800);
await q.evaluate(() => { const e = [...document.querySelectorAll("button, [role=button], li, .row, div")].filter((x) => /Karlsruhe Gbf/.test(x.innerText || "") && x.children.length < 12).pop(); if (e) e.click(); }); await q.waitForTimeout(1800);
await shot(q, "G6-dispo-bau");
const sieht = await zaehle(q, T);
const R = `BA09-Dispo-${id}`;
const eq = q.locator("textarea:visible, input[placeholder*='Nachricht' i]:visible").last();
if (await eq.count()) { await eq.fill(R); await eq.press("Enter"); await q.waitForTimeout(2500); }
geste("G6 Dispo lit et répond sur le fil Baustelle (GF)", sieht && (await ueberall(R)) ? "MARCHE" : "BLOQUÉ", `voit ${sieht} ; réponse rangée ${await ueberall(R) || "NULLE PART"}`);
// Schwarzes Brett : publier
await q.evaluate(() => { const e = [...document.querySelectorAll("button, [role=button], li, .row, div")].filter((x) => /^Schwarzes Brett/.test((x.innerText || "").trim()) && x.children.length < 12).pop(); if (e) e.click(); }); await q.waitForTimeout(1800);
await shot(q, "G7-brett");
const B = `BA09-Aushang-${id}`;
const eb = q.locator("textarea:visible, input[placeholder*='Nachricht' i]:visible, input[placeholder*='Aushang' i]:visible").last();
const ebn = await eb.count();
if (ebn) { await eb.fill(B); await eb.press("Enter"); await q.waitForTimeout(800); await klick(q, "button", "^(Senden|Veröffentlichen|Aushängen|Posten|➤)"); await q.waitForTimeout(2500); }
await shot(q, "G7-brett-nach");
const wob = await ueberall(B);
geste("G7a publier au Schwarzes Brett (GF)", wob ? "MARCHE" : "BLOQUÉ", `saisie ${ebn} ; rangé ${wob || "NULLE PART"} ; konsole ${JSON.stringify(el.st.konsole.slice(-2))} fehl ${JSON.stringify(el.st.fehl.slice(-2))}`);
await el.ctx.close();

// ---------- MA : cloche, Aushang lu + quittiert, Mitteilung ----------
const ma2 = await login("mitarbeiter", VP);
const r = ma2.page;
await klick(r, "nav.tabbar button, nav button", "^Heute"); await r.waitForTimeout(1500);
await shot(r, "G8-heute");
let aush = await zaehle(r, B); let wo8 = "Heute";
if (!aush) { await klick(r, "nav.tabbar button, nav button", "^Team"); await r.waitForTimeout(1200); await klick(r, "button", "^Chats"); await r.waitForTimeout(600);
  await r.evaluate(() => { const e = [...document.querySelectorAll("button, [role=button], li, a")].find((x) => /^Schwarzes Brett/.test((x.innerText || "").trim())); if (e) e.click(); }); await r.waitForTimeout(1500);
  aush = await zaehle(r, B); wo8 = "Team › Schwarzes Brett"; await shot(r, "G8-team-brett"); }
await r.evaluate((B) => { const e = [...document.querySelectorAll("button, [role=button], li, a")].filter((x) => (x.innerText || "").includes(B)).pop(); if (e) e.click(); }, B); await r.waitForTimeout(1500);
await shot(r, "G7b-offen");
const nachLesen = await r.evaluate(() => document.body.innerText.slice(0, 60).replace(/\n/g, " "));
L("après « Lesen » sur Heute : " + nachLesen);
await r.evaluate(() => { const e = [...document.querySelectorAll("button, [role=button], li, a")].find((x) => /^Schwarzes Brett/.test((x.innerText || "").trim())); if (e) e.click(); }); await r.waitForTimeout(1800);
await shot(r, "G7b-brett");
const knoepfe = await r.evaluate(() => [...document.querySelectorAll("button")].filter((x) => x.offsetParent).map((x) => (x.innerText || x.getAttribute("aria-label") || "").trim().split("\n")[0]).filter(Boolean).slice(0, 30));
L("boutons Aushang ouvert : " + JSON.stringify(knoepfe));
const vorL = (await db.query("select value::text v from public.app_state where key='state:anschlaege_lesungen' or key='state:brettack'")).rows.map((x) => x.v.length).join(",");
const quitt = await r.evaluate(() => { const b = [...document.querySelectorAll("button")].filter((x) => x.offsetParent).find((x) => /^Gelesen & verstanden/.test((x.innerText || "").trim())); if (b) { const t = b.innerText; b.click(); return t; } return null; });
await r.waitForTimeout(2500); await shot(r, "G7b-quittiert");
const lesRows = await db.query("select count(*)::int n from public.anschlag_lesungen"); const lz = (await db.query("select key, left(value::text,400) v from public.app_state where key like '%lesung%' or key like '%brettack%' or key like '%anschl%'")).rows.map((x) => x.key + "=" + (x.v.includes("BA09") || x.v.length)); L("lesungen " + JSON.stringify(lz)); L("LESUNGEN-KV " + (await db.query("select value::text v from public.app_state where key='state:anschlag_lesungen'")).rows.map((x) => x.v).join("")); L("ANSCHLAEGE-IDS " + (await db.query("select value::text v from public.app_state where key='state:anschlaege'")).rows.map((x) => { try { const v = JSON.parse(x.v); const a = Array.isArray(v) ? v : (v.liste || v.anschlaege || Object.values(v)); return a.map((y) => y && (y.id + ":" + y.titel + ":" + (y.ts || y.am || "") + ":" + (y.geaendertAm || y.inhaltStand || ""))).join(" | "); } catch (e) { return "parse " + e; } }).join("")); { const A = await import(path.join(process.cwd(), "src/modules/anschlaege/logic.js"));
  const roh = (await db.query("select value::text v from public.app_state where key='state:anschlaege'")).rows[0]; const les = JSON.parse((await db.query("select value::text v from public.app_state where key='state:anschlag_lesungen'")).rows[0].v);
  L("ANSCHLAEGE-ROH " + (roh ? roh.v.slice(0, 900) : "—"));
  try { const v = JSON.parse(roh.v); const liste = A.alleAnschlaege ? A.alleAnschlaege(v) : v; const a = (Array.isArray(liste) ? liste : []).find((x) => x && String(x.titel || "").includes("BA09")); L("BILANZ " + JSON.stringify(a && A.lesungenBilanz(les, a.id, 5, a)) + " stand " + (a && A.inhaltStandVon ? A.inhaltStandVon(a) : "?")); } catch (e) { L("BILANZ-FEHLER " + e); } }
L("MA2 schreib alle " + JSON.stringify(ma2.st.schreib.filter((x) => /lesung|anschl|brett/i.test(x))));
L("anschlag_lesungen " + lesRows.rows[0].n + " ; KV vorher " + vorL + " nachher " + (await db.query("select value::text v from public.app_state where key='state:anschlaege_lesungen' or key='state:brettack'")).rows.map((x) => x.v.length).join(",") + " ; schreib " + JSON.stringify(ma2.st.schreib.slice(-4)));
await r.waitForTimeout(2000);
const lesung = await ueberall("brettack") ;
const lq = (await db.query("select count(*)::int n from public.app_state where key in ('state:brettack','state:anschlaege_lesungen') and value::text like $1", ["%" + "dorian" + "%"])).rows[0].n;
geste("G7b MA lit et accuse l'Aushang (Heute)", aush ? (quitt ? "MARCHE?" : "PARTIEL") : "BLOQUÉ", `Aushang visible (${wo8}) ${aush} ; bouton ${quitt} ; ${lesung} ${lq}`);
await shot(r, "G7b-nach");
// cloche
await r.evaluate(() => { const b = document.querySelector("[aria-label*='Benachrichtig' i]"); if (b) b.click(); }); await r.waitForTimeout(1500);
await klick(r, "button", "^Alle$"); await r.waitForTimeout(800);
await shot(r, "G9-glocke");
const glockeTxt = await r.evaluate(() => document.body.innerText.replace(/\n/g, " ").slice(0, 600));
geste("G9 cloche du MA après réponse sur le fil", /BA09|Nachricht|Karlsruhe|Chat/.test(glockeTxt) ? "MARCHE?" : "PARTIEL", glockeTxt.slice(0, 300));
L("MA2 konsole " + JSON.stringify(ma2.st.konsole) + " fehl " + JSON.stringify(ma2.st.fehl));
await ma2.ctx.close();
// ---------- Dispo : voit la lecture de l'Aushang ; écrit une Mitteilung au MA ----------
const gf = await login("chefin", VP); const g = gf.page;
await klick(g, "nav.side-nav button, nav button, button", "^Kommunikation$"); await g.waitForTimeout(1000);
await klick(g, "button", "^Team$"); await g.waitForTimeout(1800);
await g.evaluate(() => { const e = [...document.querySelectorAll("button, [role=button], li, .row, div")].filter((x) => /^Schwarzes Brett/.test((x.innerText || "").trim()) && x.children.length < 12).pop(); if (e) e.click(); }); await g.waitForTimeout(1800);
const stand = await g.evaluate((B) => { const k = [...document.querySelectorAll("*")].filter((x) => (x.innerText || "").includes(B) && /gelesen/.test(x.innerText || "")).pop(); return k ? (k.innerText.match(/\d+\/\d+ gelesen[^\n]*/) || [""])[0] : null; }, B);
L("GF-LES " + JSON.stringify(gf.st.les || []));
geste("G7c la Dispo voit qui a lu l'Aushang (GF)", /^[1-9]/.test(stand || "") ? "MARCHE" : "BLOQUÉ", `compteur « ${stand} »`);
await shot(g, "G7c-dispo");
// Mitteilung au MA
await gf.ctx.close();
const gfb = await login("chefin", VP); const gb = gfb.page;
await klick(gb, "nav.side-nav button, nav button, button", "^Kommunikation$"); await gb.waitForTimeout(1000); await klick(gb, "button", "^Team$"); await gb.waitForTimeout(1500); await shot(gb, "G10-liste");
await gb.evaluate(() => { const e = [...document.querySelectorAll("button, [role=button], li, .row, div")].filter((x) => /^Dorian Hellmann/.test((x.innerText || "").trim()) && x.children.length < 12).pop(); if (e) e.click(); }); await gb.waitForTimeout(1500);
const M = `BA09-Mitteilung-${id}`;
const em = gb.locator("textarea:visible, input[placeholder*='Nachricht' i]:visible").last();
if (await em.count()) { await em.fill(M); await em.press("Enter"); await gb.waitForTimeout(2500); }
const wom = await ueberall(M);
geste("G10a Dispo écrit une Mitteilung au MA (GF)", wom ? "MARCHE" : "BLOQUÉ", `rangée ${wom || "NULLE PART"}`);
await gfb.ctx.close();
const ma3 = await login("mitarbeiter", VP); const h = ma3.page;
const glocke3 = await h.evaluate(() => (document.querySelector("[aria-label*='Benachrichtig' i]") || {}).getAttribute?.("aria-label") || "");
await klick(h, "nav.tabbar button, nav button", "^Team"); await h.waitForTimeout(1200);
const liste = await zaehle(h, M);
await klick(h, "button, [role=button], a", "^Disposition|Chat Disposition"); await h.waitForTimeout(2000);
const faden = await zaehle(h, M);
const rm = (await db.query("select value::text v from public.app_state where key='state:msgs'")).rows.map((x) => { try { const a = JSON.parse(x.v); const m = a.find((y) => String(y.text || "").includes("BA09-Mitteilung")); return m ? JSON.stringify({ from: m.from, rm: m.rm, gelesen: m.gelesen || m.gelesenAm || null }) : "absent"; } catch { return "?"; } }).join(" ");
await shot(h, "G10-ma-mitteilung");
geste("G10b MA reçoit, lit la Mitteilung, lecture enregistrée", liste && faden && /"rm":(true|"[^"]+")/.test(rm) ? "MARCHE" : "PARTIEL", `cloche « ${glocke3} » ; liste ${liste} ; fil ${faden} ; DB ${rm}`);
await ma3.ctx.close();
const gf2 = await login("chefin", VP); const g2 = gf2.page;
await klick(g2, "nav.side-nav button, nav button, button", "^Kommunikation$"); await g2.waitForTimeout(1000); await klick(g2, "button", "^Team$"); await g2.waitForTimeout(1500);
await g2.evaluate(() => { const e = [...document.querySelectorAll("button, [role=button], li, .row, div")].filter((x) => /^Dorian Hellmann/.test((x.innerText || "").trim()) && x.children.length < 12).pop(); if (e) e.click(); }); await g2.waitForTimeout(1500);
await shot(g2, "G10c-dispo-gelesen");
const quit = await g2.evaluate((M) => { const k = [...document.querySelectorAll("*")].filter((x) => (x.innerText || "").includes(M) && x.children.length < 10).pop(); const b = k && (k.closest("[class*=bubble], [class*=msg], li, .row") || k); return b ? (b.innerText + " " + [...b.querySelectorAll("[aria-label],[title]")].map((x) => x.getAttribute("aria-label") || x.title).join(",")).replace(/\n/g, " ").slice(0, 160) : null; }, M);
geste("G10c la Dispo voit l'accusé de lecture", /gelesen|✓✓|Gelesen/.test(quit || "") ? "MARCHE" : "PARTIEL", `bulle « ${quit} »`);
await gf2.ctx.close();
fs.writeFileSync(path.join(OUT, `log-${VP}.txt`), log.join("\n"));
fs.writeFileSync(path.join(OUT, `ergebnis-${VP}.json`), JSON.stringify(ergebnis, null, 1));
await K.browser.close(); K.server.close(); process.exit(0);
