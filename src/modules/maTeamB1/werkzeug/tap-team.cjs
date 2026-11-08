#!/usr/bin/env node
// ============================================================
//  08.11.2026 · B1-r3 — LE VRAI TAP de l'onglet Team dans la COQUE (rejet C.rel-css sur e1e4eda742).
//  App réelle sur le serveur de dev LOCAL (?demo=ma), onglet Team par la barre, puis le CONTENEUR TeamMaB1
//  (__vorschau__/VTeamMaB1.jsx) monté dans .macontent (App.jsx n'est pas touché sans tête acceptée). 14 tailles.
//  Rouges :
//   kopf-verdeckt  (B1) le centre de « Für dich » (.mx-tseg) n'est pas ce bouton (sous .mahead / un calque fixe)
//   kopf-unter-mahead (B1) le haut de l'écran Team passe sous le bas de l'en-tête de la coque (header.mx-top, ou .mahead)
//   pille-chats / pille-fuerdich (B1-r7) une pilule .mx-tseg coupée, hors de sa rangée, défilante ou non touchable (320–430 et bureau)
//   fuerdich-tap   (B1) un vrai tap sur « Für dich » n'ouvre pas Für dich
//   fab-verdeckt   (M1) le centre de « Neue Nachricht » n'est pas ce bouton
//   fab-luecke     (C.rel-css ja61) J masqué : le FAB n'est pas à 12 px de la barre (téléphone) / 16 px du bas (bureau)
//   fab-ueber-tabbar / fab-ueber-j (M1) la boîte du bouton recoupe la barre du bas ou le bouton Josan
//   gesendet-tap / offen-tap / zurueck-tap / chats-tap (M2) le geste ne mène pas à l'écran attendu
//   fil-tap        (b) un tap sur la ligne Abteilung Lohn n'ouvre pas le fil PALETTE (TeamFil, .mx-comp)
//   thema-abt      (c) CH-03 : Disposition, Thema « Lohn », texte, ➤ → le fil a_lohn_* ne s'ouvre pas avec ce brouillon
//   ansicht-*      Nur-Ansicht (390×844 et 1440×900) : fil sans .mx-ro / avec saisie, Für dich sans le mot, ou une RPC partie
//   antraege-im-koerper / antraege-nicht-im-kopf / antraege-verdeckt / antraege-tap (B1-r4, C.rel-css fm7e) :
//                  « Anträge & Belege » doit être dans header.mx-top (MaKopfSlot), JAMAIS dans le corps, libre, et le tap
//                  doit demander l'onglet « antr » — en Chats ET en Für dich
//  B1-r4 : chaque taille en clair PUIS en sombre (data-theme sur <html>, tenu par un observateur) — THEMA=light|dark pour un seul.
//   zone-*         (B1-r5) cible tactile < 44 px : les 4 coins d'une boîte 44×44 centrée sur .mx-team-zurueck, le bouton du bandeau push et son
//                  .mx-ib0 doivent ATTERRIR sur l'élément (le ::after transparent étend la zone sans changer le visuel : la boîte visible
//                  garde sa taille, relevée dans `was`) ; zone-push-absent : le bandeau n'est pas rendu (rien n'est prouvé → rouge)
//  Usage : node tap-team.cjs [basis=http://localhost:5173] [sortie.json]   (NUR=1 : 390×844 seulement, pour déboguer)
// ============================================================
const { chromium } = require("playwright"); const { writeFileSync } = require("node:fs");
const BASIS = process.argv[2] || "http://localhost:5173"; const AUS = process.argv[3] || "tap-team.json";
const G = process.env.GR ? process.env.GR.split(",").map((x) => x.split("x").map(Number)) : process.env.NUR ? [[390,844]] : [[320,568],[568,320],[360,640],[375,667],[667,375],[390,844],[844,390],[414,896],[896,414],[768,1024],[1024,768],[1280,800],[1440,900],[1920,1080]];
const mitte = (p, sel) => p.evaluate((s) => { const e = document.querySelector(s); if (!e) return null; e.scrollIntoView({ block: "center", behavior: "instant" });
  const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2; const o = document.elementFromPoint(x, y);
  return { x, y, frei: !!o && (o === e || e.contains(o)), was: o ? String(o.className || o.tagName).slice(0, 60) : "rien" }; }, sel);
(async () => {
  const b = await chromium.launch(); const out = []; let rot = 0;
  const THEMEN = process.env.THEMA ? [process.env.THEMA] : ["light", "dark"];
  for (const thema of THEMEN) for (const [w, h] of G) {
    const mobil = w < 900; const R = [];
    const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: mobil, hasTouch: mobil });
    const p = await ctx.newPage();
    // l'avis passager de la cloche (.nbell-ruf, coque de A) est MASQUÉ avant chaque geste — jamais ôté : c'est un nœud de React,
    // l'ôter fait tomber la racine de l'app au rendu suivant (constaté : l'écran entier disparaissait)
    const tap = async (sel, art) => { await p.evaluate(() => { for (const x of document.querySelectorAll(".nbell-ruf")) x.style.display = "none"; }); const m = await mitte(p, sel); if (!m) { R.push({ art, was: "absent " + sel + (await p.locator("#b1-vue").count() ? "" : " (#b1-vue ôté par l'app)") }); return false; }
      if (!m.frei) R.push({ art: art === "fuerdich-tap" ? "kopf-verdeckt" : art + "-verdeckt", was: m.was });
      if (mobil) await p.touchscreen.tap(m.x, m.y); else await p.mouse.click(m.x, m.y); await p.waitForTimeout(500);
      if (!(await p.locator("#b1-vue").count()) && !R.some((x) => x.art === "weg")) R.push({ art: "weg", was: "après " + art + " · " + p.url().replace(BASIS, "") });
      return true; };
    // B1-r7 (C.rel-css) : pilules .mx-tseg (Chats | Für dich | Mitteilungen 20 ; Offen | Gesendet) — jamais coupées, jamais hors de leur rangée, rien n'y défile, et le centre de chacune reçoit le tap
    const pille = async (art) => {
      // pire cas MESURÉ sur une COPIE de chaque rangée (React ne la voit pas) : chaque pilule porte une pastille à deux chiffres (« Mitteilungen 20 ») ;
      // le tap (frei) se mesure sur les vraies pilules
      const l = await p.evaluate(() => [...document.querySelectorAll("#b1-vue .mx-tseg")].flatMap((c) => {
        const k = c.cloneNode(true); c.after(k);
        for (const bt of k.querySelectorAll("button")) { let i = bt.querySelector("i"); if (!i && !/·/.test(bt.textContent)) { i = document.createElement("i"); bt.append(i); } if (i) i.textContent = "20"; }
        const cr = k.getBoundingClientRect(); const echt = [...c.querySelectorAll("button")];
        const r = [...k.querySelectorAll("button")].map((bt, n) => { const b = bt.getBoundingClientRect(); const e = echt[n].getBoundingClientRect(); const o = document.elementFromPoint(e.left + e.width / 2, e.top + e.height / 2);
          return { t: bt.textContent.trim().slice(0, 16), cut: bt.scrollWidth > bt.clientWidth + 1, raus: b.left < cr.left - 0.5 || b.right > cr.right + 0.5, scroll: k.scrollWidth > k.clientWidth + 1, frei: !!o && (o === echt[n] || echt[n].contains(o)) }; });
        k.remove(); return r; }));
      if (process.env.DBGP) console.log(art, w, JSON.stringify(l));
      if (!l.length) R.push({ art, was: "aucune pilule" });
      for (const x of l) if (x.cut || x.raus || x.scroll || !x.frei) R.push({ art, was: JSON.stringify(x) });
    };
    const zone = async (sel, art) => {
      // balaie 80×80 autour du centre (pas 1 px) : la boîte englobante des points qui TOUCHENT l'élément doit faire ≥ 44×44
      const z = await p.evaluate((q) => { const e = document.querySelector(q); if (!e) return null; e.scrollIntoView({ block: "center", behavior: "instant" });
        const r = e.getBoundingClientRect(); const cx = r.left + r.width / 2, cy = r.top + r.height / 2; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
        for (let x = Math.round(cx) - 40; x <= cx + 40; x++) for (let y = Math.round(cy) - 40; y <= cy + 40; y++) { const o = document.elementFromPoint(x, y);
          if (o && (o === e || e.contains(o))) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } }
        return { w: Math.round(r.width), h: Math.round(r.height), zw: x1 - x0 + 1, zh: y1 - y0 + 1 }; }, sel);
      if (!z) { R.push({ art: art + "-absent", was: sel }); return; }
      if (z.zw < 44 || z.zh < 44) R.push({ art: "zone-" + art, was: `visible ${z.w}×${z.h}, zone de touche ${z.zw}×${z.zh}` });
    };
    const antraege = async (wo) => {
      if (await p.locator('#b1-vue [data-a="w-sheet"][data-v="menu"]').count()) R.push({ art: "antraege-im-koerper", was: wo });
      const sel = 'header.mx-top [data-anker="ma-team-b1.antraege"]';
      if (!(await p.locator(sel).count())) { R.push({ art: "antraege-nicht-im-kopf", was: wo }); return; }
      await p.evaluate(() => { window.__b1Ziel = null; window.scrollTo(0, 0); });
      const m = await p.evaluate((q) => { const e = document.querySelector(q); const r = e.getBoundingClientRect(); const x = r.left + r.width / 2, y = r.top + r.height / 2;
        const o = document.elementFromPoint(x, y); return { x, y, frei: r.width > 0 && !!o && (o === e || e.contains(o)), was: o ? String(o.className || o.tagName).slice(0, 60) : "rien" }; }, sel);
      if (!m.frei) { R.push({ art: "antraege-verdeckt", was: wo + " · " + m.was }); return; }
      if (mobil) await p.touchscreen.tap(m.x, m.y); else await p.mouse.click(m.x, m.y); await p.waitForTimeout(300);
      const z = await p.evaluate(() => window.__b1Ziel);
      // B1-r5 : App.jsx monte maintenant TeamMaB1 lui-même (L20012) : le créneau d'en-tête appartient à CETTE instance, le geste change donc
      // l'onglet réel de la coque (« antr ») au lieu d'appeler l'einreichen du conteneur du banc. Les deux preuves valent ; on revient ensuite sur Team.
      // (l'onglet « antr » n'a pas de bouton dans la barre : l'app est sur lui quand AUCUN bouton n'est aria-current=page)
      const real = !z && await p.evaluate(() => !document.querySelector('.maapp [data-anker^="ma-tab-"][aria-current="page"]') && !!document.querySelector('.maapp [data-anker^="ma-tab-"]'));
      if (real) { await p.locator('[data-anker="ma-tab-chat"]').first().click(); await p.waitForTimeout(800); await p.evaluate(() => { const n = window.__b1d, cc = document.querySelector(".maapp .macontent"); if (n && cc && n.parentNode !== cc) cc.appendChild(n); }); }
      else if (!z || z.tab !== "antr") R.push({ art: "antraege-tap", was: wo + " · " + JSON.stringify(z) });
    };
    try {
      await p.goto(BASIS + "/?demo=ma&mid=dorian-hellmann", { waitUntil: "domcontentloaded", timeout: 60000 });
      await p.waitForSelector(".maapp", { timeout: 60000 });
      await p.evaluate((t) => { const r = document.documentElement; const halt = () => { if (r.dataset.theme !== t) r.dataset.theme = t; };
        halt(); new MutationObserver(halt).observe(r, { attributes: true, attributeFilter: ["data-theme"] }); }, thema);
      await p.waitForTimeout(2500);
      const k = p.locator('[data-anker="ma-tab-chat"]'); if (await k.count()) await k.first().click(); await p.waitForTimeout(1500);
      await p.addScriptTag({ type: "module", content: `
        import { monteIn } from "${BASIS}/src/modules/maTeamB1/__vorschau__/monteIn.jsx";
        const c = document.querySelector(".maapp .macontent"); for (const k of c.children) k.style.display = "none";
        const d = document.createElement("div"); d.id = "b1-vue"; d.style.display = "contents"; /* B1-r6 : sans boîte propre, comme dans l app réelle (.mx-tdk est l enfant direct de .macontent) : le bureau borne la liste, pas la page */ c.appendChild(d); window.__b1d = d;
        // l'app remonte .macontent (minuteries de la coque) : le MÊME nœud est raccroché, la racine React garde son état
        const halte = () => { const n = window.__b1d, cc = document.querySelector(".maapp .macontent"); if (!n || !cc) return;
          if (n.parentNode !== cc) cc.appendChild(n); for (const k of cc.children) if (k !== n && k.style.display !== "none") k.style.display = "none"; };
        new MutationObserver(halte).observe(document.body, { childList: true, subtree: true });
        await monteIn(d, "${BASIS}/src/modules/maTeamB1/__vorschau__/VTeamMaB1.jsx"); window.__ok = 1;` });
      await p.waitForFunction(() => window.__ok === 1 && document.querySelector('#b1-vue [data-a="w-tab"]'), null, { timeout: 60000 });
      await p.evaluate(() => { for (const x of document.querySelectorAll(".nbell-ruf, .toast, .toasts")) x.style.display = "none"; window.scrollTo(0, 0); });
      await p.waitForTimeout(400);
      // B1 : l'en-tête Team et les onglets sont dans le flux, sous .mahead
      const g = await p.evaluate(() => { const hd = document.querySelector(".maapp .mx-top, .maapp .mahead"), v = document.querySelector("#b1-vue > *");
        return { hd: hd ? hd.getBoundingClientRect().bottom : 0, top: v ? v.getBoundingClientRect().top : -1, quer: document.documentElement.scrollWidth > innerWidth + 1 }; });
      if (g.top < g.hd - 1) R.push({ art: "kopf-unter-mahead", was: `${Math.round(g.top)} < ${Math.round(g.hd)}` });
      if (g.quer) R.push({ art: "quer" });
      // M1 : « Neue Nachricht » libre, hors de la barre et du J
      const f = await p.evaluate(() => { const fab = document.querySelector('#b1-vue [data-a="w-sheet"][data-v="neu"]'); if (!fab) return null;
        const q = (e) => e && getComputedStyle(e).display !== "none" && e.getBoundingClientRect().width > 0 ? e.getBoundingClientRect() : null;
        const r = fab.getBoundingClientRect(); const o = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2);
        const hit = (a, z) => !!a && !!z && a.left < z.right && z.left < a.right && a.top < z.bottom && z.top < a.bottom;
        const tb = q(document.querySelector('.maapp [data-anker="ma-tabbar"], .maapp .mx-tabbar, .maapp .tabbar')); const j = q(document.querySelector(".maapp .jd-knopf"));
        return { frei: !!o && (o === fab || fab.contains(o)), was: o ? String(o.className || o.tagName).slice(0, 60) : "rien", tb: hit(r, tb), j: hit(r, j),
          // B1-r4 (C.rel-css ja61) : sans J visible, le FAB se pose à 12 px au-dessus de la barre (téléphone) ou à 16 px du bas (bureau)
          luecke: j ? null : (tb && innerWidth < 1024 ? tb.top - r.bottom : innerHeight - r.bottom), breit: innerWidth >= 1024 }; });
      if (!f) R.push({ art: "fab-verdeckt", was: "absent" });
      else { if (!f.frei) R.push({ art: "fab-verdeckt", was: f.was }); if (f.tb) R.push({ art: "fab-ueber-tabbar" }); if (f.j) R.push({ art: "fab-ueber-j" });
        const soll = f.breit ? 16 : 17; /* B1-r5 : l image team.png fait foi (17 px de la barre au téléphone) */ if (f.luecke != null && Math.abs(f.luecke - soll) > 2) R.push({ art: "fab-luecke", was: `${Math.round(f.luecke)} px (attendu ${soll})` }); }
      // B1-r8 (css B1-m2) : le FAB contre les pastilles se prouve dans l'app réelle au seed de team.png (werkzeug/fab-pastille.cjs)
      await antraege("chats");
      await pille("pille-chats");
      // B1 : vrai tap sur « Für dich »
      await tap('#b1-vue [data-a="w-tab"][data-v="todo"]', "fuerdich-tap");
      if (!(await p.locator('#b1-vue [data-anker="ma-team-b1.fuer-dich"]').count())) R.push({ art: "fuerdich-tap" });
      else { await antraege("fuer-dich"); await pille("pille-fuerdich"); }
      // M2 : Offen | Gesendet | Zurück | Chats
      await tap('#b1-vue [data-a="w-seg2"][data-v="sent"]', "gesendet-tap");
      if (!(await p.locator('#b1-vue [data-a="w-seg2"][data-v="sent"][aria-pressed="true"]').count())) R.push({ art: "gesendet-tap" });
      await tap('#b1-vue [data-a="w-seg2"][data-v="open"]', "offen-tap");
      if (!(await p.locator('#b1-vue [data-anker="ma-team-b1.fuer-dich"] [data-a="w-seg2"][data-v="open"][aria-pressed="true"]').count())) R.push({ art: "offen-tap" });
      await zone('#b1-vue [data-a="w-back"].mx-team-zurueck', "zurueck");
      await tap('#b1-vue [data-a="w-back"]', "zurueck-tap");
      if (await p.locator('#b1-vue [data-anker="ma-team-b1.fuer-dich"]').count() || !(await p.locator('#b1-vue [data-a="w-sheet"][data-v="neu"]').count())) R.push({ art: "zurueck-tap" });
      await tap('#b1-vue [data-a="w-tab"][data-v="todo"]', "fuerdich-tap");
      await tap('#b1-vue [data-a="w-seg2"][data-v="sent"]', "gesendet-tap");
      await tap('#b1-vue [data-a="w-tab"][data-v="list"]', "chats-tap");
      if (!(await p.locator('#b1-vue [data-a="w-sheet"][data-v="neu"]').count())) R.push({ art: "chats-tap" });
      // (b) le fil ouvert sur la palette
      await tap('#b1-vue [data-a="w-open"][data-v="abt:lohn"]', "fil-tap");
      if (!(await p.locator('#b1-vue [data-anker="ma-team-b1.fil"] .mx-comp').count())) R.push({ art: "fil-tap" });
      // B1-r8 (charte premium) : le champ du fil a sa cible tactile (≥ 44 px)
      await zone('#b1-vue [data-anker="ma-team-b1.fil"] .mx-comp input:not([type=file])', "fil-eingabe");
      if (!mobil || w >= 1024) { /* bureau : le volet garde la liste */ } else await tap('#b1-vue [data-anker="ma-team-b1.fil"] [data-a="w-back"]', "fil-zurueck");
      // (c) CH-03 : Thema → fil d'Abteilung, brouillon prérempli
      await tap('#b1-vue [data-a="w-open"][data-v="dispo"]', "thema-abt");
      // B1-r8 (Wortlaut 459) : le Thema est un JosanWahl (bouton + feuille role=listbox), plus un <select> natif
      const sel = p.locator('#b1-vue [data-anker="ma-team-b1.dispo"] .mx-comp [aria-haspopup="listbox"]');
      await zone('#b1-vue [data-anker="ma-team-b1.dispo"] .mx-comp input', "dispo-eingabe");
      if (!(await sel.count())) R.push({ art: "thema-abt", was: "pas de Dispo" });
      else {
        await tap('#b1-vue [data-anker="ma-team-b1.dispo"] .mx-comp [aria-haspopup="listbox"]', "thema-abt"); await tap('[role="option"][data-wert="lohn"]', "thema-abt"); await p.locator('#b1-vue [data-anker="ma-team-b1.dispo"] .mx-comp input').fill("Frage zum Lohn");
        await tap('#b1-vue [data-anker="ma-team-b1.dispo"] .mx-sendb', "thema-abt");
        const v = await p.evaluate(() => { const f = document.querySelector('#b1-vue [data-anker="ma-team-b1.fil"]'); const i = f && f.querySelector(".mx-comp input:not([type=file])");
          return f ? { konv: f.getAttribute("data-konv"), text: i ? i.value : null } : null; });
        if (!v || !/^a_lohn_/.test(v.konv || "") || v.text !== "Frage zum Lohn") R.push({ art: "thema-abt", was: JSON.stringify(v) });
      }
      // Nur-Ansicht : remonté en vue empruntée, aucune RPC, aucun champ
      if (thema === THEMEN[0] && ((w === 390 && h === 844) || (w === 1440 && h === 900))) {
        const rpc = []; p.on("request", (q) => { if (/\/rest\/v1\/rpc\/|\/rest\/v1\//.test(q.url())) rpc.push(q.url().replace(/^.*\/rest\/v1\//, "")); });
        await p.evaluate(async (B) => { window.__b1 = { nurLesen: true }; const d0 = window.__b1d; const d = document.createElement("div"); d.id = "b1-vue";
          d0.replaceWith(d); window.__b1d = d; const { monteIn } = await import(B + "/src/modules/maTeamB1/__vorschau__/monteIn.jsx"); await monteIn(d, B + "/src/modules/maTeamB1/__vorschau__/VTeamMaB1.jsx?ansicht"); }, BASIS);
        await p.waitForSelector('#b1-vue [data-a="w-tab"]', { timeout: 30000 }); await p.waitForTimeout(800);
        await tap('#b1-vue [data-a="w-open"][data-v="abt:lohn"]', "ansicht-fil");
        if (!(await p.locator('#b1-vue [data-anker="ma-team-b1.fil"] .mx-ro').count()) || await p.locator('#b1-vue [data-anker="ma-team-b1.fil"] .mx-comp').count()) R.push({ art: "ansicht-fil" });
        if (mobil && w < 1024) await tap('#b1-vue [data-anker="ma-team-b1.fil"] [data-a="w-back"]', "ansicht-fil");
        await tap('#b1-vue [data-a="w-tab"][data-v="todo"]', "ansicht-fd");
        if (!(await p.getByText("In der Ansicht nicht verfügbar").count())) R.push({ art: "ansicht-fd" });
        await p.waitForTimeout(800);
        if (rpc.length) R.push({ art: "ansicht-rpc", was: [...new Set(rpc)].slice(0, 5).join(",") });
      }
      // B1-r8 (C.rel-css r1ic) : sous-écrans de B2 (VGruppeB, VBrettB, au seed) — Zurück, Info et « Gelesen & verstanden » : zone de touche réelle ≥ 44 px (--tap)
      for (const [vn, art] of [["VGruppeB", "gruppe"], ["VBrettB", "brett"], ["VSakraB", "sakra"]]) {
        await p.evaluate(() => { document.getElementById("b2-host")?.remove(); });
        await p.addScriptTag({ type: "module", content: `import { monteIn } from "${BASIS}/src/modules/maTeamB1/__vorschau__/monteIn.jsx";
          const w = document.createElement("div"); w.id = "b2-host"; w.style.cssText = "position:fixed;inset:0;z-index:99999;background:var(--grund,#fff)";
          const d = document.createElement("div"); d.className = "maapp"; d.style.height = "100%"; w.appendChild(d); document.body.appendChild(w);
          await monteIn(d, "${BASIS}/src/modules/maTeamB2/__vorschau__/${vn}.jsx?" + Date.now()); window.__b2Ok = "${vn}";` });
        await p.waitForFunction((n) => window.__b2Ok === n && document.querySelector("#b2-host .mx-ch-h"), vn, { timeout: 30000 });
        await zone('#b2-host .mx-ch-h [aria-label="Zurück"]', "b2-zurueck-" + art);
        if (art === "gruppe") await zone('#b2-host .mx-ch-h [data-a="w-ginfo"]', "b2-info-" + art);
        if (art !== "sakra") await zone('#b2-host [data-a="w-todo"]', "b2-gelesen-" + art);
        // B1-r8 (css B1-m1) : le champ Nachricht du Sakra-Kanal a sa cible tactile (≥ 44 px)
        else await zone('#b2-host .mx-comp input', "b2-nachricht-sakra");
      }
      await p.evaluate(() => { document.getElementById("b2-host")?.remove(); });
      // B1-r8 (C cdvt) : à < 1024 px, Sakra et Gruppe sont en plein écran FIXE — après défilement de la page, position fixed et en-tête à y=0 (mutant : la règle .maapp .mx-team{position:relative} gagne → ROUGE)
      if (w < 1024) for (const [vn, art] of [["VSakraB", "sakra"], ["VGruppeB", "gruppe"]]) {
        await p.evaluate(() => { document.getElementById("b2-pos")?.remove(); });
        await p.addScriptTag({ type: "module", content: `import { monteIn } from "${BASIS}/src/modules/maTeamB1/__vorschau__/monteIn.jsx";
          const d = document.createElement("div"); d.className = "maapp"; d.id = "b2-pos"; document.body.appendChild(d);
          await monteIn(d, "${BASIS}/src/modules/maTeamB2/__vorschau__/${vn}.jsx?" + Date.now()); window.__b2Pos = "${vn}";` });
        await p.waitForFunction((n) => window.__b2Pos === n && document.querySelector("#b2-pos .mx-ch-h"), vn, { timeout: 30000 });
        const ps = await p.evaluate(() => { document.documentElement.style.minHeight = "3000px"; window.scrollTo(0, 1500); const c = document.querySelector("#b2-pos .mx-chat"), h = document.querySelector("#b2-pos .mx-ch-h");
          const r = { pos: getComputedStyle(c).position, y: Math.round(h.getBoundingClientRect().top) }; window.scrollTo(0, 0); document.documentElement.style.minHeight = ""; return r; });
        if (ps.pos !== "fixed" || ps.y !== 0) R.push({ art: "b2-fix-" + art, was: `position ${ps.pos}, en-tête à y=${ps.y} après défilement` });
        await p.evaluate(() => { document.getElementById("b2-pos")?.remove(); });
      }
      // B1-r8 (A q8vn) : la recherche Team (champ + croix) a une zone de touche ≥ 44 px
      await p.evaluate(() => { document.getElementById("b2-host")?.remove(); });
      await p.addScriptTag({ type: "module", content: `import { monteIn } from "${BASIS}/src/modules/maTeamB1/__vorschau__/monteIn.jsx";
        const w = document.createElement("div"); w.id = "b2-host"; w.style.cssText = "position:fixed;top:140px;left:0;width:min(100vw,390px);z-index:99999;background:var(--grund,#fff)";
        const d = document.createElement("div"); d.className = "maapp"; w.appendChild(d); document.body.appendChild(w);
        await monteIn(d, "${BASIS}/src/modules/maTeamB1/__vorschau__/VTeamSuche.jsx?" + Date.now()); window.__sucheOk = 1;` });
      await p.waitForFunction(() => window.__sucheOk === 1 && document.querySelector("#b2-host .mth-suche input"), null, { timeout: 30000 });
      await zone("#b2-host .mth-suche input", "suche-input"); await zone("#b2-host .mth-suche button", "suche-leeren");
      await p.evaluate(() => { document.getElementById("b2-host")?.remove(); });
      // B1-r5 : le bandeau push seul, au-dessus de tout (la zone de touche se prouve sans la coque autour)
      await p.addScriptTag({ type: "module", content: `import { monteIn } from "${BASIS}/src/modules/maTeamB1/__vorschau__/monteIn.jsx";
        const w = document.createElement("div"); w.style.cssText = "position:fixed;top:140px;left:0;width:min(100vw,390px);z-index:99999;background:var(--grund,#fff)";
          const d = document.createElement("div"); d.className = "maapp"; d.id = "b1-push"; w.appendChild(d); document.body.appendChild(w);
        await monteIn(d, "${BASIS}/src/modules/maTeamB1/__vorschau__/VTeamPush.jsx"); window.__pushOk = 1;` });
      await p.waitForFunction(() => window.__pushOk === 1 && document.querySelector("#b1-push .mx-team-push .mx-btn"), null, { timeout: 30000 });
      await zone("#b1-push .mx-team-push .mx-btn", "push-btn"); await zone("#b1-push .mx-team-push .mx-ib0", "push-ib0");
    } catch (e) { R.push({ art: "fehler", was: String(e.message).slice(0, 120) }); }
    out.push({ thema, w, h, R }); rot += R.length; await ctx.close();
  }
  await b.close(); writeFileSync(AUS, JSON.stringify({ basis: BASIS, rot, out }, null, 1));
  console.log(`team vrai tap : ${out.length} tailles, ${rot} rouge(s)`); for (const e of out) if (e.R.length) console.log(e.thema, e.w + "x" + e.h, JSON.stringify(e.R));
  process.exit(rot ? 1 : 0);
})().catch((e) => { console.error(e.message); process.exit(2); });
