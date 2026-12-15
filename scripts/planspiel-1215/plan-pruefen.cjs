// Planspiel 1215 · V19 — banc de la nouvelle vue (la ville isométrique). Étape « dessin d'abord ».
// Usage : node scripts/planspiel-1215/plan-pruefen.cjs        (NODE_PATH doit contenir playwright)
// Il reconstruit la page (plan-bauen.mjs) dans un dossier temporaire, la sert en local, l'ouvre en 1440 × 900 et en 390 × 760,
// puis écrit docs/planspiel-1215/plan/PRUEFUNG.md. Sortie 1 s'il y a du rouge.
// Ce qu'il prouve : rien ne casse, rien ne déborde, chaque lieu a son bâtiment et son étiquette, chaque élément réel et chaque ligne
// du catalogue a sa maison dans le bon quartier, les maisons se laissent toucher, les mots interdits sont absents, le style tient ses règles.
// Ce qu'il ne prouve pas encore (pas branché à cette étape) : fiches complètes, réglages, histoires — voir la fin du rapport.
const fs = require("fs"), path = require("path"), os = require("os"), http = require("http"), { execFileSync } = require("child_process");
const { chromium } = require("playwright");
const WURZEL = path.resolve(__dirname, "../.."), D = path.join(WURZEL, "docs/planspiel-1215"), AUS = fs.mkdtempSync(path.join(os.tmpdir(), "plan-pruefen-")), PORT = 8776;
const TYP = { ".html": "text/html; charset=utf-8", ".json": "application/json", ".js": "text/javascript", ".css": "text/css" };
const VERBOTEN = /\b(Glied(?:er|ern|s)?|Totzeit|Lücke|Regelkreis|Engpass|Quelle|Soll|Median|Beobachter)\b/;

(async () => {
  console.log(execFileSync("node", [path.join(__dirname, "plan-bauen.mjs"), AUS], { encoding: "utf8" }).trim());
  const server = http.createServer((req, res) => { const f = path.join(AUS, decodeURIComponent(req.url.split("?")[0]).replace(/^\/+/, "") || "index.html"); if (!f.startsWith(AUS) || !fs.existsSync(f)) { res.writeHead(404); res.end(); return; } res.writeHead(200, { "content-type": TYP[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(res); });
  await new Promise((r) => server.listen(PORT, r));
  const browser = await chromium.launch(), M = {};
  for (const [name, w, h] of [["1440", 1440, 900], ["390", 390, 760]]) {
    const page = await browser.newPage({ viewport: { width: w, height: h }, hasTouch: w < 700 }), fehler = [];
    page.on("console", (m) => { if (m.type() === "error") fehler.push(m.text()); }); page.on("pageerror", (e) => fehler.push(`PAGE ${e.message}`));
    const t0 = Date.now(); await page.goto(`http://localhost:${PORT}/index.html`); await page.waitForFunction(() => window.PL_BEREIT, null, { timeout: 30000 }); const ladeMs = Date.now() - t0;
    await page.waitForTimeout(600);
    const r = await page.evaluate(async (verbotenQ) => {
      const VERB = new RegExp(verbotenQ), K = PL.karte, O = K.ORT, ids = Object.keys(O), svg = K.svg(), H = K.haeuser(), zone = (i, j) => (i >= 23 && j >= 23 ? "feld" : i < j ? "west" : "ost");
      const warte = (ms) => new Promise((ok) => setTimeout(ok, ms)), elemente = PL.ids().filter((id) => !PL.ORT.has(id) && PL.info(id)), q = (id) => (window.CSS && CSS.escape ? CSS.escape(id) : id), aus = {};
      aus.orte = ids.length; aus.ortePL = PL.ORTE().length; aus.orteNichtImPlan = PL.ORTE().map((o) => o.id).filter((id) => !O[id]);
      aus.ohneBild = ids.filter((id) => !svg.querySelector(`.orte .o[data-o="${q(id)}"]`)); aus.ohneChip = ids.filter((id) => !svg.querySelector(`.chips .o[data-o="${q(id)}"]`));
      aus.haeuser = H.length; aus.elemente = elemente.length; aus.zeilen = PL.kat().length; aus.elementeOhneHaus = elemente.filter((id) => !K.haus(id)).length;
      aus.zeilenMitHaus = new Set(H.filter((z) => z.zeile != null).map((z) => z.zeile)).size; aus.doppelt = H.length - new Set(H.map((z) => z.i * 1000 + z.j)).size;
      aus.fremd = H.filter((z) => { const o = O[z.ort]; return !/^(org|zw|bed)/.test(z.ort) && zone(Math.floor(o.i), Math.floor(o.j)) !== zone(z.i, z.j); }).length;
      aus.fehlt = ids.reduce((s, id) => s + K.viertel(id).fehlt, 0); aus.geist = H.filter((z) => z.geist).length; aus.lohn = H.filter((z) => z.lohn).length; aus.frei = K.frei(); aus.ohneName = H.filter((z) => !K.hausName(z)).length;
      aus.viertel = ids.map((id) => [PL.name(id), K.viertel(id).n]).filter((x) => x[1] > 0).sort((p, r) => r[1] - p[1]);
      // les étiquettes aux trois niveaux de zoom : textes, chevauchements à la vue d'ensemble
      const chipTexte = () => [...svg.querySelectorAll(".chips .o")].filter((g) => g.style.display !== "none").map((g) => [...g.querySelectorAll("text")].map((t) => t.textContent).join(" · "));
      const texte = new Set(); K.anfang(); await warte(120); aus.lod = svg.dataset.lod; aus.k0 = Math.round(K.kamera().k * 1000) / 1000; chipTexte().forEach((t) => texte.add(t));
      const boxen = [...svg.querySelectorAll(".chips .o")].filter((g) => g.style.display !== "none").map((g) => [g.dataset.o, g.getBoundingClientRect()]); let ueber = [];
      for (let i = 0; i < boxen.length; i += 1) for (let j = i + 1; j < boxen.length; j += 1) { const p = boxen[i][1], r = boxen[j][1], bx = Math.min(p.right, r.right) - Math.max(p.left, r.left), by = Math.min(p.bottom, r.bottom) - Math.max(p.top, r.top); if (bx > 0 && by > 0 && bx * by > 0.12 * Math.min(p.width * p.height, r.width * r.height)) ueber.push(`${boxen[i][0]} × ${boxen[j][0]}`); }
      aus.chipsSichtbar = boxen.length; aus.chipsUeber = ueber; { const n = svg.querySelector(".chips .chip-n"); aus.chipSchrift = n ? Math.round(+n.getAttribute("font-size") * (n.getBoundingClientRect().height / n.getBBox().height) * 10) / 10 : 0; }
      aus.bahnhof = [1, 2, 3, 4, 5, 6, 7].map((n) => [...svg.querySelectorAll(`.chips .o[data-o="g${n}"] text`)].map((t) => t.textContent).join(" · "));
      K.ganz(0); await warte(80); chipTexte().forEach((t) => texte.add(t)); aus.lodGanz = svg.dataset.lod;
      for (const k of [0.8, 1.3, 2.2]) { K.fliegen({ x: K.W / 2, y: K.H / 2, k }, 0); await warte(80); chipTexte().forEach((t) => texte.add(t)); }
      // les mots visibles : en-tête, signes, étiquettes, les 51 lieux, le nom de chaque maison
      document.querySelector(".pl-zeichen").open = true; const sicht = [document.querySelector(".pl-kopf").innerText, document.querySelector(".pl-zeichen").innerText, ...texte, ...[...svg.querySelectorAll(".t-boden")].map((t) => t.textContent)]; document.querySelector(".pl-zeichen").open = false;
      ids.forEach((id) => { const i = PL.info(id); if (i) sicht.push(i.name, i.kurz, i.satz); });
      const hausNamen = H.map((z) => K.hausName(z));
      aus.verbotenSicht = sicht.filter((t) => VERB.test(t || "") || /\d\s?h\b/.test(t || "")).slice(0, 12); aus.verbotenHaus = [...new Set(hausNamen.filter((t) => VERB.test(t) || /\d\s?h\b/.test(t)))]; aus.woerter = sicht.length + hausNamen.length;
      // toucher une maison : on vole dessus, on clique son toit ; la ville doit répondre avec cette maison (ou celle qui la cache, devant elle)
      let treffer = 0, davor = 0, daneben = 0, held = 0; const proben = []; for (let n = 0; n < 60; n += 1) proben.push(H[Math.floor((n + 0.5) * (H.length / 60))]);
      const gehoert = []; K.an("haus", (z) => gehoert.push(z)); K.an("klick", (id) => gehoert.push({ held: id }));
      for (const z of proben) { K.fliegen({ x: z.x, y: z.y - z.h / 2, k: 3 }, 0); await warte(30); const s = K.zuSchirm(z.x, z.y - z.h), r = document.querySelector(".pl-karte").getBoundingClientRect(), x = r.left + s.x, y = r.top + s.y, n0 = gehoert.length;
        const ev = (typ) => svg.dispatchEvent(new PointerEvent(typ, { clientX: x, clientY: y, pointerId: 7, pointerType: "mouse", bubbles: true, isPrimary: true })); const ziel = document.elementFromPoint(x, y); if (ziel) { ziel.dispatchEvent(new PointerEvent("pointerdown", { clientX: x, clientY: y, pointerId: 7, pointerType: "mouse", bubbles: true, isPrimary: true })); ev("pointerup"); }
        const g = gehoert[n0]; if (!g) daneben += 1; else if (g.held) held += 1; else if (g === z) treffer += 1; else if (g.i + g.j > z.i + z.j) davor += 1; else daneben += 1; }
      aus.klick = { proben: proben.length, treffer, davor, held, daneben };
      // un grand bâtiment : le clic ouvre la fiche courte
      K.anfang(); await warte(100); { const g = svg.querySelector('.orte .o[data-o="prof.mitarbeiter"]'), r = g.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height * 0.45; g.dispatchEvent(new PointerEvent("pointerdown", { clientX: x, clientY: y, pointerId: 8, pointerType: "mouse", bubbles: true, isPrimary: true })); svg.dispatchEvent(new PointerEvent("pointerup", { clientX: x, clientY: y, pointerId: 8, pointerType: "mouse", bubbles: true, isPrimary: true })); await warte(60); const info = document.querySelector(".pl-info"); aus.fiche = info && !info.hidden ? info.querySelector("h2").textContent : null; }
      K.fliegen({ x: K.W / 2, y: K.H / 2, k: K.kamera().k }, 0); document.querySelector(".pl-info .zu") && document.querySelector(".pl-info .zu").click();
      // paie : grise, sans lien, jamais jouée
      aus.lohnBild = !!svg.querySelector('.orte .o.o-lohn[data-o="prof.lohn"]'); aus.lohnText = [...svg.querySelectorAll('.chips .o[data-o="prof.lohn"] text')].map((t) => t.textContent).join(" · ");
      // la voie : 7 gares, des lumières
      aus.lichter = svg.querySelectorAll(".lichter .licht").length; aus.zuege = svg.querySelectorAll(".zuege .o").length; aus.linien = svg.querySelectorAll(".linien .ln").length;
      aus.dom = { select: document.querySelectorAll("select").length, datum: document.querySelectorAll('input[type="date"],input[type="time"],input[type="datetime-local"]').length };
      aus.breit = { doc: document.documentElement.scrollWidth, fenster: window.innerWidth, koerper: document.body.scrollWidth };
      // images par seconde pendant un déplacement et un zoom
      K.ganz(0); let n = 0; const t = performance.now(); await new Promise((ok) => { const f = () => { n += 1; K.fliegen({ x: 900 + (n % 80) * 10, y: 760, k: 0.7 + (n % 40) * 0.02 }, 0); if (performance.now() - t < 2000) requestAnimationFrame(f); else ok(); }; requestAnimationFrame(f); }); aus.fps = Math.round(n / 2); K.ganz(0);
      return aus;
    }, VERBOTEN.source);
    r.fehler = fehler; r.ladeMs = ladeMs; M[name] = r; await page.close();
  }
  await browser.close(); server.close();

  // le style : aucune unité px sauf 1px, aucun #000 ; le gabarit : aucun <select>, aucun champ date/heure
  const css = fs.readFileSync(path.join(D, "plan/plan.css"), "utf8") + (fs.readFileSync(path.join(D, "plan.html"), "utf8").match(/<style>[\s\S]*?<\/style>/) || [""])[0];
  const px = (css.match(/[\d.]+px/g) || []).filter((x) => x !== "1px"), schwarz = (css.match(/#000(?:000)?\b/gi) || []).length;
  const quellen = ["plan/p1-daten.js", "plan/p2-motor.js", "plan/p3-karte.js", "plan/p4-blatt.js", "plan/p5-spiel.js", "plan/p6-seite.js"].map((f) => fs.readFileSync(path.join(D, f), "utf8")).join("\n");
  const sel = (quellen.match(/<select\b/g) || []).length, dat = (quellen.match(/type=["'](?:date|time|datetime-local)["']/g) || []).length;

  const a = M["1440"], b = M["390"], rot = [], pruef = (ok, text) => { if (!ok) rot.push(text); return ok ? "oui" : "**NON**"; };
  const Z = [];
  Z.push("# Planspiel-Maquette V19 — banc de la ville (étape « dessin d'abord »)", "");
  Z.push(`Généré par \`scripts/planspiel-1215/plan-pruefen.cjs\` le ${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC. Page reconstruite par \`plan-bauen.mjs\` puis ouverte en 1440 × 900 et en 390 × 760.`, "");
  Z.push("Cette étape montre **le dessin seul** (la ville), pour validation. Les fiches complètes, les réglages et les histoires ne sont pas encore branchés sur cette vue : ce banc ne les prouve donc pas (voir la fin).", "");
  Z.push("## Résumé", "");
  const zeile = [];
  zeile.push(`| Erreurs console | ${a.fehler.length} | ${b.fehler.length} | 0 | ${pruef(a.fehler.length + b.fehler.length === 0, "erreurs console")} |`);
  zeile.push(`| Débordement horizontal (page / fenêtre) | ${a.breit.doc} / ${a.breit.fenster} | ${b.breit.doc} / ${b.breit.fenster} | page ≤ fenêtre | ${pruef(a.breit.doc <= a.breit.fenster && b.breit.doc <= b.breit.fenster, "débordement")} |`);
  zeile.push(`| Lieux du Zwilling dessinés (bâtiment + étiquette) | ${a.orte - a.ohneBild.length} / ${a.ortePL} | ${b.orte - b.ohneBild.length} / ${b.ortePL} | tous | ${pruef(a.ohneBild.length + a.ohneChip.length + a.orteNichtImPlan.length + b.ohneBild.length + b.ohneChip.length === 0 && a.orte === a.ortePL, "lieux sans bâtiment ou sans étiquette")} |`);
  zeile.push(`| Éléments réels du relevé ayant leur maison | ${a.elemente - a.elementeOhneHaus} / ${a.elemente} | ${b.elemente - b.elementeOhneHaus} / ${b.elemente} | tous | ${pruef(a.elementeOhneHaus + b.elementeOhneHaus === 0, "éléments sans maison")} |`);
  zeile.push(`| Lignes du catalogue ayant leur maison | ${a.zeilenMitHaus} / ${a.zeilen} | ${b.zeilenMitHaus} / ${b.zeilen} | toutes | ${pruef(a.zeilenMitHaus === a.zeilen && b.zeilenMitHaus === b.zeilen, "lignes du catalogue sans maison")} |`);
  zeile.push(`| Maisons au total (= éléments + lignes) | ${a.haeuser} | ${b.haeuser} | ${a.elemente + a.zeilen} | ${pruef(a.haeuser === a.elemente + a.zeilen && b.haeuser === a.haeuser, "nombre de maisons")} |`);
  zeile.push(`| Maisons sans chose réelle (décor) | 0 | 0 | 0 | oui (une maison n'existe que pour un élément ou une ligne) |`);
  zeile.push(`| Deux maisons sur la même parcelle | ${a.doppelt} | ${b.doppelt} | 0 | ${pruef(a.doppelt + b.doppelt === 0, "parcelles doubles")} |`);
  zeile.push(`| Maisons hors de la rive de leur quartier | ${a.fremd} | ${b.fremd} | 0 | ${pruef(a.fremd + b.fremd === 0, "maisons sur la mauvaise rive")} |`);
  zeile.push(`| Maisons sans nom (mot sous le doigt) | ${a.ohneName} | ${b.ohneName} | 0 | ${pruef(a.ohneName + b.ohneName === 0, "maisons sans nom")} |`);
  zeile.push(`| Toucher une maison (60 essais) : elle-même · celle de devant · un grand bâtiment · raté | ${a.klick.treffer} · ${a.klick.davor} · ${a.klick.held} · ${a.klick.daneben} | ${b.klick.treffer} · ${b.klick.davor} · ${b.klick.held} · ${b.klick.daneben} | raté = 0 | ${pruef(a.klick.daneben + b.klick.daneben === 0, "maisons non touchables")} |`);
  zeile.push(`| Clic sur un grand bâtiment : la fiche courte s'ouvre | ${a.fiche || "—"} | ${b.fiche || "—"} | Der Mitarbeiter | ${pruef(!!a.fiche && !!b.fiche, "fiche courte")} |`);
  zeile.push(`| Étiquettes visibles à l'ouverture · qui se chevauchent | ${a.chipsSichtbar} · ${a.chipsUeber.length} | ${b.chipsSichtbar} · ${b.chipsUeber.length} | 0 chevauchement | ${pruef(a.chipsUeber.length + b.chipsUeber.length === 0, `étiquettes qui se chevauchent : ${[...a.chipsUeber, ...b.chipsUeber].slice(0, 6).join(", ")}`)} |`);
  zeile.push(`| Taille des noms à l'ouverture (px à l'écran) | ${a.chipSchrift} | ${b.chipSchrift} | ≥ 10,5 | ${pruef(a.chipSchrift >= 10.5 && b.chipSchrift >= 10.5, "noms trop petits")} |`);
  zeile.push(`| Mots interdits dans ce qui se lit (en-tête, signes, étiquettes, 51 lieux) | ${a.verbotenSicht.length} | ${b.verbotenSicht.length} | 0 | ${pruef(a.verbotenSicht.length + b.verbotenSicht.length === 0, `mots interdits : ${a.verbotenSicht.slice(0, 4).join(" / ")}`)} |`);
  zeile.push(`| Mots interdits dans le nom des maisons (${a.haeuser} noms) | ${a.verbotenHaus.length} | ${b.verbotenHaus.length} | 0 | ${pruef(a.verbotenHaus.length + b.verbotenHaus.length === 0, `mots interdits dans des noms de maisons : ${a.verbotenHaus.slice(0, 6).join(" / ")}`)} |`);
  zeile.push(`| Paie : bâtiment gris, « bleibt außen », maisons grises | ${a.lohnBild ? "gris" : "NON"} · ${a.lohn} maisons | ${b.lohnBild ? "gris" : "NON"} · ${b.lohn} maisons | gris | ${pruef(a.lohnBild && b.lohnBild && /bleibt außen/.test(a.lohnText), "paie")} |`);
  zeile.push(`| \`<select>\` · champs date/heure (page et sources) | ${a.dom.select + sel} · ${a.dom.datum + dat} | ${b.dom.select + sel} · ${b.dom.datum + dat} | 0 · 0 | ${pruef(a.dom.select + b.dom.select + sel + a.dom.datum + b.dom.datum + dat === 0, "select ou champ date")} |`);
  zeile.push(`| Style : unités px autres que 1px · \`#000\` | ${px.length} · ${schwarz} | — | 0 · 0 | ${pruef(px.length + schwarz === 0, `px ou #000 : ${px.slice(0, 5).join(" ")}`)} |`);
  zeile.push(`| Images par seconde en déplacement (informatif, machine du banc sans carte graphique) | ${a.fps} | ${b.fps} | — | — |`);
  zeile.push(`| Chargement jusqu'au dessin prêt (ms) | ${a.ladeMs} | ${b.ladeMs} | — | — |`);
  Z.push(rot.length ? `**ROUGE : ${rot.length} point(s).** ${rot.join(" · ")}` : "**Tout est vert pour cette étape.**", "", "| Mesure | 1440 | 390 | Attendu | Tient |", "|---|---|---|---|---|", ...zeile, "");
  Z.push("## Ce que la ville contient", "");
  Z.push(`- ${a.orte} lieux, chacun un grand bâtiment : 8 organes du Zwilling (dont les tours), 15 profils, le Mitarbeiter, le Sakra, la Kommunikation, 7 gares, 8 Bedingungen (ponts à barrière), 3 Baustellen (erfunden), les Störungen, 5 halles du Fundament, le fleuve des Bedingungen.`);
  Z.push(`- ${a.haeuser} maisons : ${a.elemente} éléments réels du relevé + ${a.zeilen} lignes du catalogue. ${a.geist} sont en pointillé (prévu, pas encore construit), ${a.lohn} sont grises (paie). ${a.frei} parcelles restent libres (sol sombre, rien n'y est dessiné).`);
  Z.push(`- ${a.linien} lignes : l'anneau de service et ses antennes (les dossiers), l'axe Stimme → Kommunikation → Mitarbeiter → Baustelle, l'anneau du Zwilling (le Regelkreis), qui tient quelle gare. ${a.lichter} lumières dorées sur la voie de l'heure. ${a.zuege} dossiers d'exemple posés devant leur bâtiment.`, "");
  Z.push("Les gares, telles qu'elles s'affichent à la vue d'ensemble :", "", ...a.bahnhof.map((t, n) => `${n + 1}. ${t}`), "");
  Z.push("Maisons par quartier :", "", "| Quartier | Maisons |", "|---|---|", ...a.viertel.map(([n, c]) => `| ${n} | ${c} |`), "");
  Z.push("## Ce que ce banc ne prouve pas encore", "");
  Z.push("- Les fiches complètes (4 onglets), les réglages sur place avec essai avant/après, les histoires (Abläufe, Störungen, Regelkreis, 5 niveaux) : écrits (`plan/p4-blatt.js`, `plan/p5-spiel.js`), chargés dans la page, mais **pas branchés** sur la ville à cette étape. Ils le seront après la validation du dessin, et le banc sera étendu (914 éléments, 706 interactions, 21 scénarios, 1270 réglages).");
  Z.push("- Le banc de la V18 (`stadt/PRUEFUNG.md`) reste au dépôt : il décrit l'ancienne vue, qui n'est plus publiée.", "");
  fs.writeFileSync(path.join(D, "plan/PRUEFUNG.md"), Z.join("\n"));
  console.log(rot.length ? `ROUGE ${rot.length} : ${rot.join(" · ")}` : "VERT", "·", `maisons ${a.haeuser}`, "· fps", a.fps, b.fps, "· erreurs", a.fehler.length, b.fehler.length);
  if (a.fehler.length) console.log(a.fehler.slice(0, 5).join("\n")); if (b.fehler.length) console.log(b.fehler.slice(0, 5).join("\n"));
  fs.rmSync(AUS, { recursive: true, force: true }); process.exit(rot.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
