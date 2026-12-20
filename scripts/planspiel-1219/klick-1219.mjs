// ============================================================
//  PLANSPIEL-3 · 19.12.2026 — A62 (TERRAIN : « un clic souris sur un bâtiment ouvre le bâtiment VOISIN »).
//  Banc du clic : Chromium sur la scène de l'audit visuel (carte prod + clés de 01:40), profil chefin, 390 et 1280.
//  Pour CHAQUE lieu de la ville (g.o du plan, hors étiquettes) : un point de son corps dessiné (zone .treffer) où rien
//  d'autre n'est par-dessus (ni l'étiquette d'un voisin, ni la barre HTML), un VRAI clic souris (page.mouse.click), puis
//  la fiche ouverte doit porter le nom du lieu (PL.info(id).name). Un lieu entièrement caché (sous la barre) est compté à part.
//  Usage : node scripts/planspiel-1219/klick-1219.mjs [--wurzel=<arbre>] [--breiten=390,1280] [--json] [--innen]  (--innen : couche des intérieurs AN → Klickzonen de PLANSPIEL-2)
// ============================================================
import { createServer } from "vite";
import { chromium } from "playwright";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ARG = Object.fromEntries(process.argv.slice(2).map((a) => { const m = /^--([a-z-]+)(?:=(.*))?$/.exec(a); return m ? [m[1], m[2] ?? true] : [a, true]; }));
const DEPOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const W = path.resolve(typeof ARG.wurzel === "string" ? ARG.wurzel : DEPOT);
const BREITEN = (typeof ARG.breiten === "string" ? ARG.breiten : "390,1280").split(",").map(Number);

const { paieAttrappe } = await import(path.join(W, "scripts/paie-attrappe/vite-plugin.mjs"));   // C3 K-BANCS-ATTRAPE 19.12 : la paie servie par son NOM, jamais lue (comme c3/rebase-planspiel-relais-boden)

const server = await createServer({ root: W, plugins: [paieAttrappe()], configFile: path.join(W, "vite.config.js"), server: { port: 0, host: "127.0.0.1" }, logLevel: "error", clearScreen: false });
await server.listen();
const basis = `http://127.0.0.1:${server.httpServer.address().port}`;
const browser = await chromium.launch();
const bericht = { breiten: {} };
try {
  for (const breite of BREITEN) {
    const page = await (await browser.newContext({ viewport: { width: breite, height: breite <= 414 ? 844 : 900 }, timezoneId: "Europe/Berlin", locale: "de-DE" })).newPage();
    await page.route("**/*", (r) => { const u = new URL(r.request().url()); return u.hostname === "127.0.0.1" || u.protocol === "data:" || u.protocol === "blob:" ? r.continue() : r.abort(); });
    await page.goto(`${basis}/scripts/planspiel-1219/szene/visuel.html?p=chefin${ARG.innen ? "&innen=1" : ""}`, { timeout: 180000 });
    await page.waitForSelector('[data-geste="planspiel-reiter-planspiel"]', { timeout: 180000 });
    await page.click('[data-geste="planspiel-reiter-planspiel"]');
    await page.waitForFunction(() => window.PL_BEREIT === true, null, { timeout: 180000 });
    await page.waitForTimeout(1500);
    const st = await page.$(".pl-start:not([hidden]) .pl-zu"); if (st) { await st.click(); await page.waitForTimeout(300); }
    // la VÉRITÉ d'un point : le lieu dont le corps est PEINT en haut sous le pointeur (zones .treffer transparentes, anneaux,
    // halos, ombres et tiges ignorés ; une étiquette par-dessus = point écarté). Puis on retire ce regard et on clique vraiment.
    // Deux points par lieu : le premier et le dernier du balayage de sa boîte (les coins sont là où le rectangle débordait).
    const punkteVon = (id) => page.evaluate((id) => {
      const svg = document.querySelector(".pl-svg"), sr = svg.getBoundingClientRect(), g = svg.querySelector(`g.o[data-o="${CSS.escape(id)}"]:not(.chip)`);
      const name = (window.PL.info(id) || {}).name || id; if (!g || g.style.display === "none") return { name, punkte: [], versteckt: true };
      const blick = document.createElement("style"); blick.textContent = ".pl-svg *{pointer-events:visiblePainted!important}.pl-svg .treffer,.pl-svg .stiel,.pl-svg g.o ellipse,.pl-svg g.o [fill-opacity^='.0'],.pl-svg g.o [fill-opacity^='.1']{pointer-events:none!important}";   // le même regard que plan-app.css A62 document.head.appendChild(blick);
      const b = g.getBoundingClientRect(), seite = document.querySelector(".pl-seite:not([hidden])"), sb = seite ? seite.getBoundingClientRect() : null, gut = []; let versteckt = true;
      try {
        for (let j = 1; j < 12; j++) for (let i = 1; i < 12; i++) {
          const x = b.left + (b.width * i) / 12, y = b.top + (b.height * j) / 12;
          if (x < sr.left + 2 || x > sr.right - 2 || y < sr.top + 2 || y > sr.bottom - 2) continue;
          if (sb && x >= sb.left && x <= sb.right && y >= sb.top && y <= sb.bottom) continue;
          const oben = document.elementFromPoint(x, y); if (!oben || !svg.contains(oben)) continue;
          const og = oben.closest("g.o"); if (og === g || (og && og.dataset.o === id && !og.classList.contains("chip"))) { versteckt = false; gut.push({ x, y }); }
        }
      } finally { blick.remove(); }
      // la mesure complète, sans clic : pour CHAQUE point peint du lieu, le lieu que le navigateur toucherait vraiment.
      // « voisin » = un AUTRE lieu (ou son étiquette) ; « jour » = aucun lieu (la ville décide alors : repli ou maison)
      let voisin = 0, jour = 0; const wer = new Set();
      for (const pk of gut) { const t = document.elementFromPoint(pk.x, pk.y), o = t && t.closest ? t.closest(".o") : null; if (!o) jour += 1; else if (o.dataset.o !== id) { voisin += 1; wer.add(o.dataset.o); } }
      return { name, punkte: gut.length ? [gut[0], gut[gut.length - 1]] : [], versteckt, alle: gut.length, voisin, jour, wer: [...wer].slice(0, 4) };
    }, id);
    const zu = async () => { for (let n = 0; n < 3; n++) { const b = await page.$(".pl-seite:not([hidden]) .pl-blatt .pl-zu, .pl-seite:not([hidden]) .pl-zu"); if (!b) break; await b.click().catch(() => {}); await page.waitForTimeout(250); } await page.waitForTimeout(900); };
    const ids = await page.evaluate(() => [...document.querySelectorAll(".pl-svg g.o:not(.chip):not(.bau-name):not(.zug-o):not(.o-bau)")].filter((g) => g.dataset.o && g.querySelector(":scope > .treffer")).map((g) => g.dataset.o));
    // les MAISONS de la ville (dessinées sur le canvas, sous le SVG ; un clic ouvre leur élément ou leur intérieur) : pour chaque
    // maison dont le toit est visible (aucun lieu PEINT par-dessus), ce que le navigateur toucherait vraiment. « volé » = un lieu
    // du SVG (sa zone transparente, son anneau, son halo) prend le clic à la place de la maison — le « voisin » de TERRAIN.
    const haeuser = await page.evaluate(() => {
      const svg = document.querySelector(".pl-svg"), host = svg.parentNode, hr = svg.getBoundingClientRect(), K = window.PL.karte, Z = K.haeuser ? K.haeuser() : [];
      const blick = document.createElement("style"); blick.textContent = ".pl-svg *{pointer-events:visiblePainted!important}.pl-svg .treffer,.pl-svg .stiel,.pl-svg g.o ellipse,.pl-svg g.o [fill-opacity^='.0'],.pl-svg g.o [fill-opacity^='.1']{pointer-events:none!important}";
      const seite = document.querySelector(".pl-seite:not([hidden])"), sb = seite ? seite.getBoundingClientRect() : null, frage = document.querySelector(".pl-fragen"), fb = frage ? frage.getBoundingClientRect() : null;
      const pts = [];
      for (const z of Z) { if (!z.id && z.zeile == null) continue; const p = K.zuSchirm(z.x, z.y - z.h); const x = hr.left + p.x, y = hr.top + p.y;
        if (x < hr.left + 4 || x > hr.right - 4 || y < hr.top + 4 || y > hr.bottom - 4) continue; if (sb && x >= sb.left && x <= sb.right && y >= sb.top && y <= sb.bottom) continue; if (fb && x >= fb.left && x <= fb.right && y >= fb.top && y <= fb.bottom) continue;
        pts.push({ x, y, id: z.id || `zeile ${z.zeile}` }); }
      document.head.appendChild(blick); const frei = pts.map((q) => { const t = document.elementFromPoint(q.x, q.y); return !(t && svg.contains(t) && t.closest(".o")) && (!t || svg.contains(t) || t === host || host.contains(t)); }); blick.remove();
      let sicht = 0, gestohlen = 0; const wer = {};
      pts.forEach((q, i) => { if (!frei[i]) return; sicht += 1; const t = document.elementFromPoint(q.x, q.y), o = t && t.closest ? t.closest(".o") : null; if (o) { gestohlen += 1; wer[o.dataset.o] = (wer[o.dataset.o] || 0) + 1; } });
      return { gesamt: pts.length, sicht, gestohlen, wer };
    });
    bericht.haeuser = bericht.haeuser || {}; bericht.haeuser[breite] = haeuser;
    const zeilen = [];
    for (const id of ARG["nur-haeuser"] ? [] : ids) {   // --nur-haeuser : la mesure des maisons seule (rapide)
      await zu();
      await page.evaluate((id) => { try { window.PL.karte.zeigen([id], { ms: 0, kMax: 1.1 }); } catch { /* */ } }, id); await page.waitForTimeout(400);   // le lieu dans le cadre
      const z = { id, ...(await punkteVon(id)) };
      if (!z.punkte.length) { zeilen.push({ ...z, ergebnis: z.versteckt ? "hors cadre" : "couvert" }); continue; }
      let schlecht;
      for (const pk of z.punkte) {
        await zu(); await page.evaluate((id) => { try { window.PL.karte.zeigen([id], { ms: 0, kMax: 1.1 }); } catch { /* */ } }, id); await page.waitForTimeout(300);
        await page.mouse.click(pk.x, pk.y);
        // le lieu ouvert : celui que la ville marque « gewaehlt » (le nom de la fiche peut être le nom lu dans l'app)
        const offen = await page.waitForFunction(() => { const g = document.querySelector(".pl-svg g.o.gewaehlt:not(.chip)"); return g && document.querySelector(".pl-seite:not([hidden]) .pl-blatt h2") ? g.dataset.o : null; }, null, { timeout: 4000 }).then((h) => h.jsonValue(), () => null);
        if (offen !== id) { schlecht = offen || ""; break; }
      }
      zeilen.push({ ...z, offen: schlecht, ergebnis: schlecht === undefined ? "ok" : schlecht ? "VOISIN" : "rien" });
    }
    bericht.breiten[breite] = zeilen;
    await page.close();
  }
} finally { await browser.close(); await server.close(); }
if (ARG.json) process.stdout.write(`KLICK-JSON ${JSON.stringify(bericht)}\n`);
for (const [b, z] of Object.entries(bericht.breiten)) {
  const n = (e) => z.filter((x) => x.ergebnis === e).length;
  const H = (bericht.haeuser || {})[b]; if (H) console.log(`== ${b} · maisons au toit visible ${H.sicht} · clic VOLÉ par un lieu ${H.gestohlen}${H.gestohlen ? ` (${Object.entries(H.wer).sort((x, y) => y[1] - x[1]).slice(0, 6).map(([k, v]) => `${k} ${v}`).join(", ")})` : ""}`);
  const P = z.reduce((m, x) => ({ alle: m.alle + (x.alle || 0), voisin: m.voisin + (x.voisin || 0), jour: m.jour + (x.jour || 0) }), { alle: 0, voisin: 0, jour: 0 });
  console.log(`== ${b} · points peints ${P.alle} · touchent un VOISIN ${P.voisin} · touchent un jour ${P.jour}`);
  for (const x of z.filter((y) => y.voisin)) console.log(`   points voisins ${x.id} ${x.voisin}/${x.alle} → ${x.wer.join(", ")}`);
  console.log(`== ${b} : ${z.length} lieux · ok ${n("ok")} · voisin ${n("VOISIN")} · rien ${n("rien")} · couverts ${n("couvert")} · hors cadre ${n("hors cadre")}`);
  for (const x of z.filter((y) => y.ergebnis !== "ok")) console.log(`   ${x.ergebnis} ${x.id} (${x.name})${x.offen ? ` → ${x.offen}` : ""}`);
}
