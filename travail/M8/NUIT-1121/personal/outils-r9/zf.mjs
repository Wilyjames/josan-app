// R9 local abwesenheit:zurueck_frisch — MA › Anträge › « ↩ Antrag zurückziehen », refus simulé dans le monde de banc (PGlite local).
import fs from "node:fs";
export default async function ({ lauf, warten, OUT, db, konto }) {
  const etat = process.env.R9_ETAT, szen = process.env.R9_SZEN || "trocken", nurSzen = szen;
  const prof = (await db.query("select mitarbeiter_id from public.profiles where id = $1", [konto.id])).rows[0];
  const maId = prof && prof.mitarbeiter_id;
  const lies = async (k) => { const r = (await db.query("select value from public.app_state where key=$1", [k])).rows[0]; return r ? (typeof r.value === "string" ? JSON.parse(r.value) : r.value) : null; };
  const schreib = (k, v) => db.query("update public.app_state set value=$2, version=version+1, updated_at=now() where key=$1", [k, JSON.stringify(v)]);
  const original = await lies("state:antraege");
  const n0 = (await lies("state:notifv2")) || [];
  const glocke = { id: "r9-zf:ma:" + maId, an: "ma:" + maId, typ: "antrag_status", prioritaet: "wichtig", titel: "Dein Antrag", text: "Urlaubsantrag ansehen", ziel: { tab: "antr" }, created_at: new Date().toISOString() };
  const bilan = [];
  const faelle = process.env.R9_FAELLE ? JSON.parse(process.env.R9_FAELLE) : [[390, 844, false], [390, 844, true], [1280, 800, false], [1280, 800, true]];
  for (const [breite, hoehe, dunkel] of faelle) {
    await schreib("state:antraege", original);
    if (!(await lies("state:notifv2"))) await db.query("insert into public.app_state (key, value, version) values ('state:notifv2', $1, 1)", [JSON.stringify([glocke])]); else await schreib("state:notifv2", [...n0.filter((n) => n.id !== glocke.id), glocke]);
    let scharf = false, n = 0; const log = [];
    const haken = async ({ url, methode, koerper }) => {
      if (!scharf || !(decodeURIComponent(url) + koerper).includes("state:antraege")) return null;
      if (nurSzen === "server" && url.includes("app_state_eigen_schreiben")) { log.push("X " + methode + " schreiben → 500"); return { status: 500, body: JSON.stringify({ message: "bank: Schreiben verweigert" }) }; }
      n++; log.push(`${n} ${methode} ${url.replace("https://bank.supabase.co", "").slice(0, 60)}`);
      if (n === 2 && nurSzen !== "trocken") {   // entre la lecture de la porte (1) et celle de l'écrivain (2)
        const l = await lies("state:antraege");
        if (nurSzen === "rueckfrage") await schreib("state:antraege", l.map((a) => (a.id === "demo5" ? { ...a, status: "in_pruefung" } : a)));
        if (nurSzen === "entschieden") await schreib("state:antraege", l.map((a) => (a.id === "demo5" ? { ...a, status: "genehmigt" } : a)));
      }
      // « weg » : le serveur garde la ligne (garde schrumpfen_verboten) ; on simule une part qui ne la rend plus, dès la lecture de l'écrivain
      if (nurSzen === "weg" && n >= 2 && url.includes("eigen_lesen")) return { umschreiben: (body) => { if (process.env.R9_ZEIG) console.log("BODY:", String(body).slice(0, 400)); return String(body).split("demo5").join("demo5-anderswo"); } };
      return null;
    };
    const { page, ctx, zaehl, fehler } = await lauf({ breite, hoehe, dunkel, faellt: false, haken });
    // la cloche → l'onglet « antr » (MaAntraege), seul écran qui porte le bouton
    await page.click("[data-anker='schale-glocke-knopf']"); await warten(1200);
    const geklickt = await page.evaluate(() => { const z = [...document.querySelectorAll("[role=dialog] *, .glocke-panel *, [data-anker*='glocke'] *")].filter((e) => /Urlaubsantrag ansehen/.test(e.textContent || "") && e.children.length === 0).pop(); if (!z) return false; (z.closest("button, [role=button], li, .notif-item") || z).click(); return true; });
    await warten(2500);
    const knopf = await page.$("[data-anker='ma-antrag-zurueckziehen']");
    if (!knopf) { bilan.push({ etat, szen, breite, dunkel, erreicht: false, geklickt, text: (await page.evaluate(() => document.body.innerText)).slice(0, 300).replace(/\n+/g, " | ") }); await page.screenshot({ path: `${OUT}/zf-nicht-erreicht-${breite}.png` }); await ctx.close(); continue; }
    const geste = async () => {
      await page.click("[data-anker='ma-antrag-zurueckziehen']"); await warten(500);
      await page.evaluate(() => { const b = [...document.querySelectorAll("[role=dialog] button, [role=alertdialog] button")].find((x) => /^Weiter$/.test(x.innerText.trim())); if (b) b.click(); }); await warten(500);
      const feld = await page.$("[role=dialog] textarea, [role=alertdialog] textarea, [role=dialog] input[type=text]"); if (feld) await feld.fill("R9 Probe");
      scharf = true; n = 0;
      await page.evaluate(() => { const b = [...document.querySelectorAll("[role=dialog] button, [role=alertdialog] button")].find((x) => /Ja, zurücknehmen/.test(x.innerText.trim())); if (b) b.click(); });
      await page.waitForFunction(() => document.querySelector(".toast") || document.querySelector("[data-anker='ma-antrag-zurueckgezogen']"), null, { timeout: 15000 }).catch(() => {});
      await warten(600); scharf = false;
      return page.evaluate(() => ({ toast: [...document.querySelectorAll(".toast")].map((t) => t.innerText.trim()).join(" || "), knopf: !!document.querySelector("[data-anker='ma-antrag-zurueckziehen']"), weg: !!document.querySelector("[data-anker='ma-antrag-zurueckgezogen']"),
        hscroll: document.documentElement.scrollWidth - document.documentElement.clientWidth, knopfH: (() => { const b = document.querySelector("[data-anker='ma-antrag-zurueckziehen']"); return b ? Math.round(b.getBoundingClientRect().height) : null; })() }));
    };
    const r0 = { ...zaehl }; const eins = await geste();
    const nom = `${etat}-${szen}-${breite}-${dunkel ? "dunkel" : "hell"}.png`;
    await page.screenshot({ path: `${OUT}/${nom}`, clip: breite > 500 ? { x: 0, y: 0, width: 1280, height: 640 } : { x: 0, y: 0, width: breite, height: 760 } });
    const dbNach1 = ((await lies("state:antraege")) || []).filter((a) => a.id === "demo5").map((a) => a.status).join(",") || "(weg)";
    const r1 = { ...zaehl }; const logEins = log.slice();
    await page.waitForFunction(() => !document.querySelector(".toast"), null, { timeout: 12000 }).catch(() => {});
    const zwei = eins.knopf ? await geste() : null;   // le geste fait 2 fois
    const dbNach2 = ((await lies("state:antraege")) || []).filter((a) => a.id === "demo5").map((a) => a.status).join(",") || "(weg)";
    bilan.push({ etat, szen, breite, dunkel, erreicht: true, eins, zwei, dbNach1, dbNach2, reqGeste1: r1.alle - r0.alle, reqGeste2: zaehl.alle - r1.alle, antraegeReq: logEins, fehler: fehler.slice(0, 2), ko: Math.round(fs.statSync(`${OUT}/${nom}`).size / 1024) });
    await ctx.close();
  }
  for (const b of bilan) console.log(JSON.stringify(b));
}
